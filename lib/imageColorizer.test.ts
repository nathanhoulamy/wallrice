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
    preserveEdges: false,
    ...options,
  });
const luma = (d: Uint8ClampedArray, i: number) =>
  0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];

for (const mode of ["toneMap", "paletteMap", "moodMatch"] as const) {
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
  // Mid gray keeps its lightness.
  assert.ok(Math.abs(out.data[8] - 128) <= 1);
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
