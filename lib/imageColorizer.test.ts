// Run with: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";

// Minimal stand-in for the browser ImageData.
class FakeImageData {
  data: Uint8ClampedArray;
  width: number;
  height: number;

  constructor(data: Uint8ClampedArray, width: number, height: number) {
    this.data = data;
    this.width = width;
    this.height = height;
  }
}
(globalThis as { ImageData?: unknown }).ImageData = FakeImageData;

const { colorize, DEFAULT_COLORIZE_OPTIONS } = await import(
  "./imageColorizer.ts"
);
const {
  colorPalettes,
  inkOn,
  paletteFamilies,
  parseHexColors,
  DEFAULT_PALETTE,
} = await import("./colorPalettes.ts");

const pixels = [
  [200, 30, 30, 255],
  [30, 200, 30, 255],
  [128, 128, 128, 255],
  [10, 20, 30, 0], // fully transparent: must be left alone
];
const source = new FakeImageData(
  new Uint8ClampedArray(pixels.flat()),
  2,
  2
) as unknown as ImageData;
const run = (colors: string[], options = {}) =>
  colorize(source, colors, {
    ...DEFAULT_COLORIZE_OPTIONS,
    mode: "toneMap",
    ...options,
  });
const luma = (d: Uint8ClampedArray, i: number) =>
  0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];

for (const mode of ["toneMap", "paletteMap", "poster"] as const) {
  test(`${mode}: strength 0 returns the original`, async () => {
    const out = await run(["#1e1e2e", "#cba6f7"], { mode, strength: 0 });
    assert.deepEqual([...out.data], [...source.data]);
  });

  test(`${mode}: transparent pixels and alpha are untouched`, async () => {
    const out = await run(["#1e1e2e", "#cba6f7"], { mode });
    assert.deepEqual([...out.data.slice(12)], pixels[3]);
    assert.deepEqual([out.data[3], out.data[7], out.data[11]], [255, 255, 255]);
    assert.notDeepEqual([...out.data.slice(0, 3)], pixels[0].slice(0, 3));
  });
}

test("toneMap with a black-to-white palette yields neutral grays", async () => {
  const out = await run(["#000000", "#ffffff"]);
  for (const i of [0, 4, 8]) {
    const [r, g, b] = out.data.slice(i, i + 3);
    assert.ok(Math.max(r, g, b) - Math.min(r, g, b) <= 1, `pixel ${i / 4}`);
  }
  // Black and white already span every tone, so mid gray barely moves.
  assert.ok(Math.abs(out.data[8] - 128) <= 8);
});

test("toneMap pulls hue toward the palette and keeps light/dark order", async () => {
  const out = await run(["#1e1e2e", "#cba6f7"]);
  // Green source pixel becomes purple-ish: blue channel above green.
  assert.ok(out.data[6] > out.data[5]);
  assert.ok(luma(out.data, 4) > luma(out.data, 0));
});

test("contrast is continuous around 1", async () => {
  const a = await run(["#1e1e2e", "#cba6f7"], { contrast: 1 });
  const b = await run(["#1e1e2e", "#cba6f7"], { contrast: 1.05 });
  for (let i = 0; i < 12; i++) {
    assert.ok(Math.abs(a.data[i] - b.data[i]) <= 8);
  }
});

test("paletteMap with a gray palette yields neutral grays", async () => {
  const out = await run(["#000000", "#ffffff"], { mode: "paletteMap" });
  for (const i of [0, 4, 8]) {
    const [r, g, b] = out.data.slice(i, i + 3);
    assert.ok(Math.max(r, g, b) - Math.min(r, g, b) <= 1, `pixel ${i / 4}`);
  }
});

test("toneMap with all of a theme's colors is smooth and ends on its darkest and lightest", async () => {
  const ramp = new FakeImageData(new Uint8ClampedArray(256 * 4), 256, 1);
  for (let v = 0; v < 256; v++) ramp.data.set([v, v, v, 255], v * 4);

  for (const [key, palette] of Object.entries(colorPalettes)) {
    const colors = Object.values(palette.colors);
    const { data } = await colorize(ramp as unknown as ImageData, colors, {
      ...DEFAULT_COLORIZE_OPTIONS,
      mode: "toneMap",
    });

    // Steps this size only happen in a channel close to 0, where they are too
    // small to see. A visible band is a jump of 30 or more.
    for (let i = 4; i < data.length; i++) {
      if (i % 4 !== 3) assert.ok(Math.abs(data[i] - data[i - 4]) <= 24, key);
    }

    const lumas = colors.map((hex) =>
      luma(
        Uint8ClampedArray.from([1, 3, 5], (at) => parseInt(hex.slice(at, at + 2), 16)),
        0
      )
    );
    assert.ok(Math.abs(luma(data, 0) - Math.min(...lumas)) <= 40, key);
    assert.ok(Math.abs(luma(data, 255 * 4) - Math.max(...lumas)) <= 40, key);
  }
});

test("paletteMap moves a color toward the nearest palette color", async () => {
  const out = await run(["#1e1e2e", "#a6e3a1", "#f38ba8"], { mode: "paletteMap" });
  // The green pixel stays green-dominant; the red pixel stays red-dominant.
  assert.ok(out.data[5] > out.data[4] && out.data[5] > out.data[6]);
  assert.ok(out.data[0] > out.data[1] && out.data[0] > out.data[2]);
});

test("palette data is well formed", () => {
  const hex = /^#[0-9a-f]{6}$/;

  assert.ok(colorPalettes[DEFAULT_PALETTE]);

  for (const [key, palette] of Object.entries(colorPalettes)) {
    const colors = Object.values(palette.colors);

    for (const color of colors) assert.match(color, hex, key);
    assert.equal(new Set(colors).size, 6, `${key} repeats a color`);
  }

  // Only themes with several variants need variant names.
  for (const { name, keys } of paletteFamilies) {
    for (const key of keys) {
      assert.equal(colorPalettes[key].variant !== "", keys.length > 1, name);
    }
  }
});

test("ink is readable on every palette color", () => {
  const luminance = (hex: string) =>
    [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
      const v = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
      return sum + weight * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    }, 0);
  const contrast = (a: string, b: string) => {
    const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (light + 0.05) / (dark + 0.05);
  };

  // 4.2 is the best either ink can do on the least helpful mid-tones.
  for (const [key, { colors }] of Object.entries(colorPalettes)) {
    for (const color of Object.values(colors)) {
      assert.ok(contrast(inkOn(color), color) >= 4.2, `${key} ${color}`);
    }
  }
});

test("hex colors are read from common palette formats", () => {
  const two = ["#1e1e2e", "#cba6f7"];

  for (const text of [
    "#1e1e2e #cba6f7",
    "#1E1E2E,#CBA6F7,#1e1e2e",
    '{ "background": "#1e1e2e", "color1": "#cba6f7" }',
    "background = '0x1e1e2e'\nmagenta = '0xcba6f7'",
    'base00: "1e1e2e"\nbase0E: "cba6f7"',
    "1e1e2e\ncba6f7",
  ]) {
    assert.deepEqual(parseHexColors(text), two, text);
  }

  assert.deepEqual(parseHexColors("#cba6f7"), ["#cba6f7"]);
  // Ordinary text, a wrong length, and a lone bare word are not colors.
  assert.deepEqual(parseHexColors("The facade of issue #12, #abc, #1e1e2eff"), []);
});

test("poster outputs only the selected colors", async () => {
  const colors = ["#1e1e2e", "#cba6f7", "#f38ba8", "#cdd6f4"];
  const out = await run(colors, { mode: "poster" });
  const hex = (i: number) =>
    "#" + [...out.data.slice(i, i + 3)].map((v) => v.toString(16).padStart(2, "0")).join("");
  for (const i of [0, 4, 8]) assert.ok(colors.includes(hex(i)), hex(i));
  // The red pixel lands on the palette's red.
  assert.equal(hex(0), "#f38ba8");
});

test("toneMap gives each selected color its own share of the tones", async () => {
  // Blue and red on a gray ramp: the dark end goes red, the light end blue.
  const ramp = new FakeImageData(new Uint8ClampedArray(256 * 4), 256, 1);
  for (let v = 0; v < 256; v++) ramp.data.set([v, v, v, 255], v * 4);
  const out = await colorize(ramp as unknown as ImageData, ["#89b4fa", "#f38ba8"], {
    ...DEFAULT_COLORIZE_OPTIONS,
    mode: "toneMap",
  });
  const at = (v: number) => [...out.data.slice(v * 4, v * 4 + 3)];
  const [darkR, , darkB] = at(60);
  const [lightR, , lightB] = at(220);
  assert.ok(darkR > darkB, "dark tones lean red");
  assert.ok(lightB > lightR, "light tones lean blue");
});
