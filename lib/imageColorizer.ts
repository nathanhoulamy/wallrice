// Palette-driven image colorization in OKLab/OKLCH, which keeps perceived
// lightness and chroma steadier than CIE Lab or HSL.

const PROCESSING_TIME_BUDGET_MS = 12;
const YIELD_CHECK_ROW_INTERVAL = 8;
// Tone Map output depends only on source lightness, so the whole color
// pipeline is precomputed per lightness step.
const LUT_SIZE = 4096;
const RANGE_SAMPLE_COUNT = 50000;
// Tone Map: how far lightness moves from the photo's own to the theme's. The
// rest keeps some of the photo's depth.
const TONE_PULL = 0.8;
// Below this lightness difference between the selected colors the pull fades
// out, or a pick of two similar accents would flatten the photo.
const FULL_PULL_SPAN = 0.35;
// A hazy photo gets at most this much more contrast when it is fitted to the
// theme; more would bring out noise and banding.
const MAX_STRETCH = 1.5;
// Palette Map: how much lightness counts when matching a pixel to palette
// colors, and how far the result's lightness moves toward the match. The
// pull is what makes shadows take on the theme's background tone.
const LIGHTNESS_MATCH_WEIGHT = 0.6;
const LIGHTNESS_PULL = 0.4;
// Palette Map and Poster grid: one node every 5 sRGB levels, so nodes land on
// whole channel values (0, 5, ... 255).
const GRID_STEP = 5;
const GRID_SIZE = 255 / GRID_STEP + 1;

export const MAX_PROCESSING_DIMENSION = 4096;
export const PREVIEW_DIMENSION = 1280;
export const THUMBNAIL_DIMENSION = 320;

export const getConstrainedDimensions = (
  width: number,
  height: number,
  maxDimension: number = MAX_PROCESSING_DIMENSION
) => {
  const largestDimension = Math.max(width, height);

  if (largestDimension <= maxDimension) {
    return { width, height, isConstrained: false };
  }

  const scale = maxDimension / largestDimension;

  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    isConstrained: true,
  };
};

type Rgb = [number, number, number];
type OklabColor = [number, number, number];

export const COLORIZE_MODES = ["toneMap", "paletteMap", "poster"] as const;
export type ColorizeMode = (typeof COLORIZE_MODES)[number];

export interface ColorizeOptions {
  mode: ColorizeMode;
  strength: number; // 0-1, blend with the original (1 = full colorization)
  saturation: number; // 0-2, chroma multiplier (1 = no change)
  contrast: number; // 0-2, contrast multiplier (1 = no change)
  brightness: number; // -100 to 100
}

export const DEFAULT_COLORIZE_OPTIONS: ColorizeOptions = {
  mode: "toneMap",
  strength: 1,
  saturation: 1,
  contrast: 1,
  brightness: 0,
};

interface ProcessingOptions {
  shouldAbort?: () => boolean;
}

export class ProcessingAbortedError extends Error {
  constructor() {
    super("Image processing was aborted.");
    this.name = "ProcessingAbortedError";
  }
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const SRGB_TO_LINEAR = Float64Array.from({ length: 256 }, (_, channel) => {
  const value = channel / 255;

  return value > 0.04045
    ? Math.pow((value + 0.055) / 1.055, 2.4)
    : value / 12.92;
});

// Linear-light channel (0-1) to an sRGB byte, as a lookup table.
const LINEAR_STEPS = 8192;
const LINEAR_TO_SRGB = Uint8Array.from({ length: LINEAR_STEPS + 1 }, (_, i) => {
  const channel = i / LINEAR_STEPS;

  return Math.round(
    (channel > 0.0031308
      ? 1.055 * Math.pow(channel, 1 / 2.4) - 0.055
      : 12.92 * channel) * 255
  );
});

const hexToRgb = (hex: string): Rgb => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);

  if (!result) {
    throw new Error(`Invalid hex color format: ${hex}`);
  }

  return [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16),
  ];
};

const rgbToOklab = (r: number, g: number, b: number): OklabColor => {
  const linearR = SRGB_TO_LINEAR[r];
  const linearG = SRGB_TO_LINEAR[g];
  const linearB = SRGB_TO_LINEAR[b];

  const l = Math.cbrt(
    0.4122214708 * linearR + 0.5363325363 * linearG + 0.0514459929 * linearB
  );
  const m = Math.cbrt(
    0.2119034982 * linearR + 0.6806995451 * linearG + 0.1073969566 * linearB
  );
  const s = Math.cbrt(
    0.0883024619 * linearR + 0.2817188376 * linearG + 0.6299787005 * linearB
  );

  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

// Scratch buffers reused for every pixel so the hot loop allocates nothing.
const linear = new Float64Array(3);
const rgb = new Float64Array(3);

const oklabToLinear = (L: number, a: number, b: number) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;

  linear[0] = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  linear[1] = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  linear[2] = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
};

const isLinearInGamut = () =>
  linear[0] >= -0.000001 &&
  linear[0] <= 1.000001 &&
  linear[1] >= -0.000001 &&
  linear[1] <= 1.000001 &&
  linear[2] >= -0.000001 &&
  linear[2] <= 1.000001;

// Writes the sRGB bytes for an OKLab color into `rgb`, reducing chroma (at
// constant hue and lightness) until the color fits the sRGB gamut.
const oklabToSrgb = (L: number, a: number, b: number) => {
  oklabToLinear(L, a, b);

  if (!isLinearInGamut()) {
    let low = 0;
    let high = 1;

    for (let i = 0; i < 12; i++) {
      const mid = (low + high) / 2;
      oklabToLinear(L, a * mid, b * mid);

      if (isLinearInGamut()) {
        low = mid;
      } else {
        high = mid;
      }
    }

    oklabToLinear(L, a * low, b * low);
  }

  for (let c = 0; c < 3; c++) {
    rgb[c] =
      LINEAR_TO_SRGB[clamp(Math.round(linear[c] * LINEAR_STEPS), 0, LINEAR_STEPS)];
  }
};

// Palette entries sorted from darkest to lightest.
const createPalette = (selectedColors: string[]): OklabColor[] =>
  selectedColors
    .map((hex) => rgbToOklab(...hexToRgb(hex)))
    .sort((a, b) => a[0] - b[0]);

type LightnessRange = { min: number; max: number };

// The lightness range the image actually uses, ignoring the darkest and
// lightest 2% of pixels so a few stray pixels do not stretch it.
const getLightnessRange = (data: Uint8ClampedArray): LightnessRange => {
  const histogram = new Uint32Array(256);
  const pixelStep = Math.max(1, Math.ceil(data.length / 4 / RANGE_SAMPLE_COUNT));
  let count = 0;

  for (let i = 0; i < data.length; i += pixelStep * 4) {
    if (data[i + 3] === 0) continue;

    const [lightness] = rgbToOklab(data[i], data[i + 1], data[i + 2]);
    histogram[clamp(Math.round(lightness * 255), 0, 255)]++;
    count++;
  }

  const percentile = (fraction: number) => {
    let seen = 0;

    for (let bin = 0; bin < 256; bin++) {
      seen += histogram[bin];
      if (seen >= count * fraction) return bin / 255;
    }

    return 1;
  };
  const min = percentile(0.02);
  const max = percentile(0.98);

  return max - min < 0.05 ? { min: 0, max: 1 } : { min, max };
};

// Fits a lightness to the palette: the photo's darkest tones land on the
// darkest color and its lightest on the lightest, so shadows match the theme's
// background instead of going black.
const fitLightness = (
  lightness: number,
  palette: OklabColor[],
  range: LightnessRange
) => {
  const dark = palette[0][0];
  const light = palette[palette.length - 1][0];
  const used = range.max - range.min;
  const width = Math.min(light - dark, used * MAX_STRETCH);
  const center = clamp(
    (range.min + range.max) / 2,
    dark + width / 2,
    light - width / 2
  );

  return center + (clamp((lightness - range.min) / used, 0, 1) - 0.5) * width;
};

// The palette as a gradient over lightness: the selected colors, ordered
// from dark to light, are spread evenly across the image's lightness range.
// Every color gets its own share of the tones (shadows one color, midtones
// another, highlights a third), and because the stops are evenly spaced no
// two sit close enough together to band. Each pixel takes the gradient's hue
// and chroma, and its lightness moves most of the way to the theme's range.
const mapByTone = (
  lightness: number,
  palette: OklabColor[],
  range: LightnessRange
): OklabColor => {
  const position =
    clamp((lightness - range.min) / (range.max - range.min), 0, 1) *
    (palette.length - 1);
  const lower = palette[Math.floor(position)];
  const upper = palette[Math.min(Math.floor(position) + 1, palette.length - 1)];
  const amount = position - Math.floor(position);
  const span = palette[palette.length - 1][0] - palette[0][0];
  const pull = TONE_PULL * Math.min(1, span / FULL_PULL_SPAN);

  return [
    lightness + (fitLightness(lightness, palette, range) - lightness) * pull,
    lower[1] + (upper[1] - lower[1]) * amount,
    lower[2] + (upper[2] - lower[2]) * amount,
  ];
};

const yieldToBrowser = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 0));

// Calls the row handler for every row, yielding to the browser when a time
// budget runs out so long jobs do not freeze the page.
const forEachRow = async (
  startRow: number,
  endRow: number,
  shouldAbort: (() => boolean) | undefined,
  handleRow: (y: number) => void
) => {
  let lastYieldTime = performance.now();

  for (let y = startRow; y < endRow; y++) {
    handleRow(y);

    if (
      y % YIELD_CHECK_ROW_INTERVAL === 0 &&
      performance.now() - lastYieldTime >= PROCESSING_TIME_BUDGET_MS
    ) {
      await yieldToBrowser();
      lastYieldTime = performance.now();

      if (shouldAbort?.()) {
        throw new ProcessingAbortedError();
      }
    }
  }
};

// The most recent Palette Map grid. The preview, the thumbnails, and the
// export usually ask for the same one in a row.
let lastGrid: { key: string; grid: Float32Array } | null = null;

// Returns a colorized copy of the source; the source is left untouched.
export const colorize = async (
  source: ImageData,
  selectedColors: string[],
  options: ColorizeOptions,
  { shouldAbort }: ProcessingOptions = {}
): Promise<ImageData> => {
  const { mode, strength, saturation, contrast, brightness } = options;
  const { width, height, data: src } = source;
  const out = new Uint8ClampedArray(src);
  const palette = createPalette(selectedColors);
  const brightnessOffset = (brightness / 100) * 255;

  // Contrast and brightness, applied to the color in `rgb`.
  const adjust = () => {
    for (let c = 0; c < 3; c++) {
      rgb[c] = clamp(
        (rgb[c] - 128) * contrast + 128 + brightnessOffset,
        0,
        255
      );
    }
  };

  // Everything after the palette mapping: saturation, gamut, contrast,
  // brightness. Leaves the result in `rgb`.
  const finish = (L: number, a: number, b: number) => {
    oklabToSrgb(L, a * saturation, b * saturation);
    adjust();
  };

  let lut: Uint8ClampedArray | null = null;

  if (mode === "toneMap") {
    const range = getLightnessRange(src);

    lut = new Uint8ClampedArray(LUT_SIZE * 3);

    for (let step = 0; step < LUT_SIZE; step++) {
      finish(...mapByTone(step / (LUT_SIZE - 1), palette, range));
      lut.set(rgb, step * 3);
    }
  }

  // Palette Map and Poster both depend on the pixel's own color, so they
  // are precomputed on a grid over sRGB; the cost does not grow with the
  // palette size. Palette Map blends toward nearby palette colors, weighted
  // by perceptual distance, and is read back with trilinear interpolation.
  // Poster takes the single nearest palette color and is read back from the
  // nearest node, so every pixel is exactly one of the selected colors.
  const isPoster = mode === "poster";
  const posterRgb = selectedColors.map(hexToRgb);
  const posterLab = posterRgb.map((color) => rgbToOklab(...color));
  let grid: Float32Array | null = null;
  // Strength is applied after the lookup, so it is not part of the key.
  const gridKey = [mode, selectedColors, saturation, contrast, brightness].join();

  if (!lut && lastGrid?.key === gridKey) {
    grid = lastGrid.grid;
  } else if (!lut) {
    grid = new Float32Array(GRID_SIZE ** 3 * 3);
    lastGrid = { key: gridKey, grid };
    let offset = 0;

    for (let ri = 0; ri < GRID_SIZE; ri++) {
      for (let gi = 0; gi < GRID_SIZE; gi++) {
        for (let bi = 0; bi < GRID_SIZE; bi++) {
          const [L, a, b] = rgbToOklab(
            ri * GRID_STEP,
            gi * GRID_STEP,
            bi * GRID_STEP
          );
          if (isPoster) {
            let nearest = 0;
            let nearestDistance = Infinity;

            for (let c = 0; c < posterLab.length; c++) {
              const distance =
                (L - posterLab[c][0]) ** 2 +
                (a - posterLab[c][1]) ** 2 +
                (b - posterLab[c][2]) ** 2;

              if (distance < nearestDistance) {
                nearest = c;
                nearestDistance = distance;
              }
            }

            if (saturation === 1) {
              // Use the selected hex as is, so the output color is exact.
              rgb.set(posterRgb[nearest]);
              adjust();
            } else {
              finish(...posterLab[nearest]);
            }

            grid.set(rgb, offset);
            offset += 3;
            continue;
          }

          let totalWeight = 0;
          let weightedA = 0;
          let weightedB = 0;
          let weightedL = 0;

          for (const color of palette) {
            const deltaL = (L - color[0]) * LIGHTNESS_MATCH_WEIGHT;
            const deltaA = a - color[1];
            const deltaB = b - color[2];
            // Squared once more, so the nearest color clearly leads. With a
            // softer falloff opposite hues average out to grey.
            const weight =
              1 /
              (deltaL * deltaL + deltaA * deltaA + deltaB * deltaB + 0.0004) **
                2;

            totalWeight += weight;
            weightedA += color[1] * weight;
            weightedB += color[2] * weight;
            weightedL += color[0] * weight;
          }

          finish(
            L + (weightedL / totalWeight - L) * LIGHTNESS_PULL,
            weightedA / totalWeight,
            weightedB / totalWeight
          );
          grid.set(rgb, offset);
          offset += 3;
        }
      }
    }
  }

  await forEachRow(0, height, shouldAbort, (y) => {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;

      if (src[i + 3] === 0) continue;

      const r = src[i];
      const g = src[i + 1];
      const b = src[i + 2];
      let newR: number;
      let newG: number;
      let newB: number;

      if (lut) {
        // Inlined OKLab lightness of the source pixel.
        const linearR = SRGB_TO_LINEAR[r];
        const linearG = SRGB_TO_LINEAR[g];
        const linearB = SRGB_TO_LINEAR[b];
        const lightness =
          0.2104542553 *
            Math.cbrt(
              0.4122214708 * linearR +
                0.5363325363 * linearG +
                0.0514459929 * linearB
            ) +
          0.793617785 *
            Math.cbrt(
              0.2119034982 * linearR +
                0.6806995451 * linearG +
                0.1073969566 * linearB
            ) -
          0.0040720468 *
            Math.cbrt(
              0.0883024619 * linearR +
                0.2817188376 * linearG +
                0.6299787005 * linearB
            );
        const step =
          clamp(Math.round(lightness * (LUT_SIZE - 1)), 0, LUT_SIZE - 1) * 3;

        newR = lut[step];
        newG = lut[step + 1];
        newB = lut[step + 2];
      } else if (isPoster) {
        const node =
          ((Math.round(r / GRID_STEP) * GRID_SIZE + Math.round(g / GRID_STEP)) *
            GRID_SIZE +
            Math.round(b / GRID_STEP)) *
          3;

        newR = grid![node];
        newG = grid![node + 1];
        newB = grid![node + 2];
      } else {
        // Trilinear interpolation between the eight surrounding grid nodes.
        const table = grid!;
        const r0 = Math.min((r / GRID_STEP) | 0, GRID_SIZE - 2);
        const g0 = Math.min((g / GRID_STEP) | 0, GRID_SIZE - 2);
        const b0 = Math.min((b / GRID_STEP) | 0, GRID_SIZE - 2);
        const tr = r / GRID_STEP - r0;
        const tg = g / GRID_STEP - g0;
        const tb = b / GRID_STEP - b0;
        const base = ((r0 * GRID_SIZE + g0) * GRID_SIZE + b0) * 3;
        const stepG = GRID_SIZE * 3;
        const stepR = GRID_SIZE * stepG;
        const w000 = (1 - tr) * (1 - tg) * (1 - tb);
        const w001 = (1 - tr) * (1 - tg) * tb;
        const w010 = (1 - tr) * tg * (1 - tb);
        const w011 = (1 - tr) * tg * tb;
        const w100 = tr * (1 - tg) * (1 - tb);
        const w101 = tr * (1 - tg) * tb;
        const w110 = tr * tg * (1 - tb);
        const w111 = tr * tg * tb;
        const at = (channel: number) =>
          table[base + channel] * w000 +
          table[base + 3 + channel] * w001 +
          table[base + stepG + channel] * w010 +
          table[base + stepG + 3 + channel] * w011 +
          table[base + stepR + channel] * w100 +
          table[base + stepR + 3 + channel] * w101 +
          table[base + stepR + stepG + channel] * w110 +
          table[base + stepR + stepG + 3 + channel] * w111;

        newR = at(0);
        newG = at(1);
        newB = at(2);
      }

      if (strength < 1) {
        newR = r + (newR - r) * strength;
        newG = g + (newG - g) * strength;
        newB = b + (newB - b) * strength;
      }

      out[i] = newR;
      out[i + 1] = newG;
      out[i + 2] = newB;
    }
  });

  return new ImageData(out, width, height);
};

// Draws an image at up to maxDimension on its longest side (null = original
// size) and returns its pixels.
export const drawToImageData = (
  image: HTMLImageElement,
  maxDimension: number | null
): ImageData => {
  const { width, height } =
    maxDimension == null
      ? { width: image.naturalWidth, height: image.naturalHeight }
      : getConstrainedDimensions(
          image.naturalWidth,
          image.naturalHeight,
          maxDimension
        );
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", { willReadFrequently: true });

  if (!context) {
    throw new Error("Canvas is not available.");
  }

  context.drawImage(image, 0, 0, width, height);

  return context.getImageData(0, 0, width, height);
};

export type ExportFormat = "png" | "jpeg";

const toCanvas = (imageData: ImageData) => {
  const canvas = document.createElement("canvas");
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  canvas.getContext("2d")?.putImageData(imageData, 0, 0);

  return canvas;
};

export const imageDataToBlob = (
  imageData: ImageData,
  format: ExportFormat = "png"
): Promise<Blob> =>
  new Promise((resolve, reject) => {
    toCanvas(imageData).toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Failed to export image.")),
      `image/${format}`,
      0.95 // JPEG quality; ignored for PNG
    );
  });

// For small thumbnails only: a data URL needs no cleanup.
export const imageDataToDataUrl = (imageData: ImageData) =>
  toCanvas(imageData).toDataURL("image/jpeg", 0.85);
