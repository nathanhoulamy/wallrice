// The palette and mode live in the page address, so a look can be shared as a
// link (?palette=nord&mode=poster) and survives a refresh. The custom palette
// travels in the same link as a comma-separated list of its six color slots;
// empty slots are fields the user has not filled in yet.
import {
  colorPalettes,
  CUSTOM_PALETTE,
  DEFAULT_PALETTE,
  PALETTE_COLOR_ROLES,
  parseCustomPalette,
  type CustomPaletteColors,
} from "./colorPalettes.ts";
import {
  COLORIZE_MODES,
  DEFAULT_COLORIZE_OPTIONS,
  type ColorizeMode,
} from "./imageColorizer.ts";

// The palette with this key, or the first variant of a theme given by its bare
// name (gruvbox opens gruvbox-dark).
const findPalette = (name: string) =>
  Object.hasOwn(colorPalettes, name)
    ? name
    : Object.keys(colorPalettes).find((key) => key.startsWith(`${name}-`));

export interface ThemeLink {
  palette: string;
  mode: ColorizeMode;
  // Null unless the link opens the user's own palette.
  customPalette: CustomPaletteColors | null;
}

// A link can hold any text, so anything unknown falls back to the default.
export const readThemeLink = (search: string): ThemeLink => {
  const params = new URLSearchParams(search);
  const mode = params.get("mode");
  const paletteName = params.get("palette") ?? "";
  const parsedMode =
    COLORIZE_MODES.find((known) => known === mode) ??
    DEFAULT_COLORIZE_OPTIONS.mode;

  if (paletteName === CUSTOM_PALETTE) {
    const colorsParam = params.get("colors");
    const customPalette =
      colorsParam === null || colorsParam === ""
        ? {}
        : parseCustomPalette(colorsParam.split(","));

    // A custom link with an invalid color list has nothing to show.
    if (customPalette) {
      return { palette: CUSTOM_PALETTE, mode: parsedMode, customPalette };
    }
  }

  const palette =
    paletteName === CUSTOM_PALETTE ? null : findPalette(paletteName);

  return {
    palette: palette ?? DEFAULT_PALETTE,
    mode: parsedMode,
    customPalette: null,
  };
};

// The same address with the palette and mode filled in; the default mode is
// left out to keep links short.
export const withThemeLink = (
  href: string,
  palette: string,
  mode: ColorizeMode,
  customPalette: CustomPaletteColors | null = null
) => {
  const url = new URL(href);
  url.searchParams.set("palette", palette);

  if (palette === CUSTOM_PALETTE && customPalette) {
    const slots = PALETTE_COLOR_ROLES.map((role) =>
      (customPalette[role] ?? "").replace(/^#/, "")
    );

    // A completely blank palette stays short: just ?palette=custom.
    if (slots.some((slot) => slot !== "")) {
      url.searchParams.set("colors", slots.join(","));
    } else {
      url.searchParams.delete("colors");
    }
  } else {
    url.searchParams.delete("colors");
  }

  if (mode === DEFAULT_COLORIZE_OPTIONS.mode) {
    url.searchParams.delete("mode");
  } else {
    url.searchParams.set("mode", mode);
  }

  return url.href;
};
