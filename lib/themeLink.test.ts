// Run with: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";

const { readThemeLink, withThemeLink } = await import("./themeLink.ts");
const { colorPalettes, DEFAULT_PALETTE } = await import("./colorPalettes.ts");
const { COLORIZE_MODES } = await import("./imageColorizer.ts");

test("every palette and mode survives a round trip through a link", () => {
  for (const palette of Object.keys(colorPalettes)) {
    for (const mode of COLORIZE_MODES) {
      const href = withThemeLink("https://wallrice.xyz/", palette, mode);
      assert.deepEqual(readThemeLink(new URL(href).search), { palette, mode });
    }
  }
});

test("missing or unknown values fall back to the defaults", () => {
  const defaults = { palette: DEFAULT_PALETTE, mode: "toneMap" };

  for (const search of [
    "",
    "?palette=nope&mode=nope",
    "?palette=&mode=",
    // Names every object inherits are not palettes.
    "?palette=constructor",
    "?palette=__proto__",
  ]) {
    assert.deepEqual(readThemeLink(search), defaults, search);
  }
});

test("a bare theme name opens its first variant", () => {
  for (const [name, palette] of [
    ["dracula", "dracula-dracula"],
    ["gruvbox", "gruvbox-dark"],
    ["gruvbox-material", "gruvbox-material-dark"],
    ["tokyo-night", "tokyo-night-night"],
  ]) {
    assert.equal(readThemeLink(`?palette=${name}`).palette, palette);
  }
});

test("links keep other parameters and drop a stale mode", () => {
  assert.equal(
    withThemeLink("https://wallrice.xyz/?ref=a&mode=poster#x", "nord", "toneMap"),
    "https://wallrice.xyz/?ref=a&palette=nord#x"
  );
});
