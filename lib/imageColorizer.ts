// Palette-driven image colorization in OKLab/OKLCH, which keeps perceived
// lightness and chroma steadier than CIE Lab or HSL.

const PROCESSING_TIME_BUDGET_MS = 12;
const YIELD_CHECK_ROW_INTERVAL = 8;
const EDGE_DETECTION_THRESHOLD = 30; // Sobel magnitude on 0-255 luminance
const RANGE_SAMPLE_COUNT = 50000;
// Tone Map and Mood Match output depends only on source lightness, so the
// whole color pipeline is precomputed per lightness step.
const LUT_SIZE = 4096;

export const MAX_PROCESSING_DIMENSION = 4096;
export const PREVIEW_DIMENSION = 1280;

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
type OklchColor = [number, number, number];
type PaletteEntry = { oklab: OklabColor; oklch: OklchColor };
type LightnessRange = { min: number; max: number };

export type ColorizeMode = "toneMap" | "paletteMap" | "moodMatch";

export interface ColorizeOptions {
  mode: ColorizeMode;
  strength: number; // 0-1, blend with the original (1 = full colorization)
  saturation: number; // 0-2, chroma multiplier (1 = no change)
  contrast: number; // 0-2, contrast multiplier (1 = no change)
  brightness: number; // -100 to 100
  preserveEdges: boolean; // halve the strength on detected edges
}

export const DEFAULT_COLORIZE_OPTIONS: ColorizeOptions = {
  mode: "toneMap",
  strength: 1,
  saturation: 1,
  contrast: 1,
  brightness: 0,
  preserveEdges: true,
};

interface ProcessingOptions {
  edges?: Uint8Array | null;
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

const oklabToOklch = ([L, a, b]: OklabColor): OklchColor => {
  const hue = (Math.atan2(b, a) * 180) / Math.PI;

  return [L, Math.sqrt(a * a + b * b), hue < 0 ? hue + 360 : hue];
};

const interpolateHue = (startHue: number, endHue: number, amount: number) => {
  const delta = ((((endHue - startHue) % 360) + 540) % 360) - 180;

  return (((startHue + delta * amount) % 360) + 360) % 360;
};

// Palette entries sorted from darkest to lightest.
const createPalette = (selectedColors: string[]): PaletteEntry[] =>
  selectedColors
    .map((hex) => {
      const oklab = rgbToOklab(...hexToRgb(hex));

      return { oklab, oklch: oklabToOklch(oklab) };
    })
    .sort((a, b) => a.oklch[0] - b.oklch[0]);

// Chroma and hue come from the palette stops around this lightness; the
// lightness itself is kept.
const mapByTone = (lightness: number, palette: PaletteEntry[]): OklchColor => {
  if (palette.length === 1) {
    const [targetL, targetChroma, targetHue] = palette[0].oklch;
    const lightnessRatio = Math.min(lightness / Math.max(targetL, 0.01), 1);

    return [lightness, targetChroma * lightnessRatio, targetHue];
  }

  const clampedLightness = clamp(
    lightness,
    palette[0].oklch[0],
    palette[palette.length - 1].oklch[0]
  );
  let lower = palette[0].oklch;
  let upper = palette[1].oklch;

  for (let j = 0; j < palette.length - 1; j++) {
    lower = palette[j].oklch;
    upper = palette[j + 1].oklch;

    if (clampedLightness <= upper[0]) break;
  }

  const range = upper[0] - lower[0];
  const amount = range === 0 ? 0 : (clampedLightness - lower[0]) / range;

  return [
    lightness,
    lower[1] + (upper[1] - lower[1]) * amount,
    interpolateHue(lower[2], upper[2], amount),
  ];
};

const getLightnessRange = (data: Uint8ClampedArray): LightnessRange => {
  const pixelStep = Math.max(
    1,
    Math.ceil(data.length / 4 / RANGE_SAMPLE_COUNT)
  );
  let min = 1;
  let max = 0;

  for (let i = 0; i < data.length; i += pixelStep * 4) {
    if (data[i + 3] === 0) continue;

    const [lightness] = rgbToOklab(data[i], data[i + 1], data[i + 2]);
    min = Math.min(min, lightness);
    max = Math.max(max, lightness);
  }

  return max <= min ? { min: 0, max: 1 } : { min, max };
};

// Give the browser a turn (input, paint, timers) without waiting a full
// frame the way requestAnimationFrame would.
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

// Sobel edge mask (1 = edge) on BT.709 luminance.
export const detectEdges = async (
  { width, height, data }: ImageData,
  shouldAbort?: () => boolean
): Promise<Uint8Array> => {
  const luminance = new Float32Array(width * height);

  for (let p = 0, i = 0; p < luminance.length; p++, i += 4) {
    luminance[p] =
      0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  }

  const edges = new Uint8Array(width * height);

  await forEachRow(1, height - 1, shouldAbort, (y) => {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      const tl = luminance[p - width - 1];
      const tr = luminance[p - width + 1];
      const bl = luminance[p + width - 1];
      const br = luminance[p + width + 1];
      const gx =
        tr - tl + 2 * (luminance[p + 1] - luminance[p - 1]) + br - bl;
      const gy =
        bl - tl + 2 * (luminance[p + width] - luminance[p - width]) + br - tr;

      if (gx * gx + gy * gy > EDGE_DETECTION_THRESHOLD ** 2) {
        edges[p] = 1;
      }
    }
  });

  return edges;
};

// Returns a colorized copy of the source; the source is left untouched.
export const colorize = async (
  source: ImageData,
  selectedColors: string[],
  options: ColorizeOptions,
  { edges, shouldAbort }: ProcessingOptions = {}
): Promise<ImageData> => {
  const { mode, strength, saturation, contrast, brightness } = options;
  const { width, height, data: src } = source;
  const out = new Uint8ClampedArray(src);
  const palette = createPalette(selectedColors);
  const brightnessOffset = (brightness / 100) * 255;

  // Everything after the palette mapping: saturation, gamut, contrast,
  // brightness. Leaves the result in `rgb`.
  const finish = (L: number, a: number, b: number) => {
    oklabToSrgb(L, a * saturation, b * saturation);

    for (let c = 0; c < 3; c++) {
      rgb[c] = clamp(
        (rgb[c] - 128) * contrast + 128 + brightnessOffset,
        0,
        255
      );
    }
  };

  let lut: Uint8ClampedArray | null = null;

  if (mode !== "paletteMap") {
    const sourceRange = mode === "moodMatch" ? getLightnessRange(src) : null;
    const paletteMin = palette[0].oklch[0];
    const paletteMax = palette[palette.length - 1].oklch[0];

    lut = new Uint8ClampedArray(LUT_SIZE * 3);

    for (let step = 0; step < LUT_SIZE; step++) {
      let lightness = step / (LUT_SIZE - 1);

      if (sourceRange) {
        // Mood Match: squeeze the image's lightness range into the palette's.
        const amount = clamp(
          (lightness - sourceRange.min) / (sourceRange.max - sourceRange.min),
          0,
          1
        );
        lightness = paletteMin + (paletteMax - paletteMin) * amount;
      }

      const [L, chroma, hue] = mapByTone(lightness, palette);
      const hueRadians = (hue * Math.PI) / 180;

      finish(L, chroma * Math.cos(hueRadians), chroma * Math.sin(hueRadians));
      lut.set(rgb, step * 3);
    }
  }

  const paletteL = palette.map(({ oklab }) => oklab[0]);
  const paletteA = palette.map(({ oklab }) => oklab[1]);
  const paletteB = palette.map(({ oklab }) => oklab[2]);

  await forEachRow(0, height, shouldAbort, (y) => {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const i = p * 4;

      if (src[i + 3] === 0) continue;

      const r = src[i];
      const g = src[i + 1];
      const b = src[i + 2];
      let newR: number;
      let newG: number;
      let newB: number;

      // Inlined OKLab conversion of the source pixel.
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
      const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;

      if (lut) {
        const step =
          clamp(Math.round(lightness * (LUT_SIZE - 1)), 0, LUT_SIZE - 1) * 3;

        newR = lut[step];
        newG = lut[step + 1];
        newB = lut[step + 2];
      } else {
        // Palette Map: keep the lightness and blend chroma toward nearby
        // palette colors, weighted by perceptual distance.
        const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
        const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
        let totalWeight = 0;
        let weightedA = 0;
        let weightedB = 0;

        for (let c = 0; c < paletteL.length; c++) {
          const deltaL = (lightness - paletteL[c]) * 1.5;
          const deltaA = a - paletteA[c];
          const deltaB = bAxis - paletteB[c];
          const weight =
            1 / (deltaL * deltaL + deltaA * deltaA + deltaB * deltaB + 0.0004);

          totalWeight += weight;
          weightedA += paletteA[c] * weight;
          weightedB += paletteB[c] * weight;
        }

        finish(lightness, weightedA / totalWeight, weightedB / totalWeight);
        newR = rgb[0];
        newG = rgb[1];
        newB = rgb[2];
      }

      const pixelStrength = edges?.[p] ? strength * 0.5 : strength;

      if (pixelStrength < 1) {
        newR = r + (newR - r) * pixelStrength;
        newG = g + (newG - g) * pixelStrength;
        newB = b + (newB - b) * pixelStrength;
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

export const imageDataToBlob = (imageData: ImageData): Promise<Blob> => {
  const canvas = document.createElement("canvas");
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  canvas.getContext("2d")?.putImageData(imageData, 0, 0);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Failed to export image.")),
      "image/png"
    );
  });
};
