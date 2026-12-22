// Run with: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";

const { readThemeLink, withThemeLink } = await import("./themeLink.ts");
const { colorPalettes, DEFAULT_PALETTE } = await import("./colorPalettes.ts");
const { COLORIZE_MODES } = await import("./imageColorizer.ts");

const customPalette = {
  background: "#101010",
  foreground: "#f0f0f0",
  primary: "#ff0055",
  secondary: "#00aaff",
  accent: "#ffaa00",
  muted: "#555555",
};

test("every palette and mode survives a round trip through a link", () => {
  for (const palette of Object.keys(colorPalettes)) {
    for (const mode of COLORIZE_MODES) {
      const href = withThemeLink("https://wallrice.xyz/", palette, mode);
      assert.deepEqual(readThemeLink(new URL(href).search), {
        palette,
        mode,
        customPalette: null,
      });
    }
  }
});

test("a custom palette and its mode survive a round trip through a link", () => {
  for (const mode of COLORIZE_MODES) {
    const href = withThemeLink(
      "https://wallrice.xyz/",
      "custom",
      mode,
      customPalette
    );
    const url = new URL(href);

    assert.equal(
      url.searchParams.get("colors"),
      "101010,f0f0f0,ff0055,00aaff,ffaa00,555555"
    );
    assert.deepEqual(readThemeLink(url.search), {
      palette: "custom",
      mode,
      customPalette,
    });
  }
});

test("custom colors in a link are case-insensitive and may keep the #", () => {
  const search =
    "?palette=custom&mode=poster&colors=" +
    encodeURIComponent("#101010,#F0F0F0,#FF0055,#00AAFF,#FFAA00,#555555");

  assert.deepEqual(readThemeLink(search), {
    palette: "custom",
    mode: "poster",
    customPalette,
  });
});

test("empty custom fields survive a round trip through a link", () => {
  const partial = { background: "#102030", accent: "#ff8800" };
  const href = withThemeLink("https://wallrice.xyz/", "custom", "toneMap", partial);
  const url = new URL(href);

  assert.equal(url.searchParams.get("colors"), "102030,,,,ff8800,");
  assert.deepEqual(readThemeLink(url.search), {
    palette: "custom",
    mode: "toneMap",
    customPalette: partial,
  });

  // A completely blank custom palette stays short in the address.
  assert.equal(
    withThemeLink("https://wallrice.xyz/", "custom", "toneMap", {}),
    "https://wallrice.xyz/?palette=custom"
  );
  assert.deepEqual(readThemeLink("?palette=custom"), {
    palette: "custom",
    mode: "toneMap",
    customPalette: {},
  });
  assert.deepEqual(readThemeLink("?palette=custom&colors="), {
    palette: "custom",
    mode: "toneMap",
    customPalette: {},
  });
});

test("an invalid custom color list falls back to the default palette", () => {
  const defaults = {
    palette: DEFAULT_PALETTE,
    mode: "toneMap",
    customPalette: null,
  };

  for (const search of [
    "?palette=custom&colors=101010,f0f0f0",
    "?palette=custom&colors=zzzzzz,f0f0f0,ff0055,00aaff,ffaa00,555555",
    "?palette=custom&colors=101010,f0f0f0,ff0055,00aaff,ffaa00,555555,123456",
  ]) {
    assert.deepEqual(readThemeLink(search), defaults, search);
  }
});

test("moving from custom to a preset drops the custom colors from the link", () => {
  assert.equal(
    withThemeLink(
      "https://wallrice.xyz/?palette=custom&colors=101010,f0f0f0,ff0055,00aaff,ffaa00,555555",
      "nord",
      "toneMap"
    ),
    "https://wallrice.xyz/?palette=nord"
  );
});

test("missing or unknown values fall back to the defaults", () => {
  const defaults = {
    palette: DEFAULT_PALETTE,
    mode: "toneMap",
    customPalette: null,
  };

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
