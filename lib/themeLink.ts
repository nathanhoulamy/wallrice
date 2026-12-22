// The palette and mode live in the page address, so a look can be shared as a
// link (?palette=nord&mode=poster) and survives a refresh.
import { colorPalettes, DEFAULT_PALETTE } from "./colorPalettes.ts";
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

// A link can hold any text, so anything unknown falls back to the default.
export const readThemeLink = (search: string) => {
  const params = new URLSearchParams(search);
  const mode = params.get("mode");

  return {
    palette: findPalette(params.get("palette") ?? "") ?? DEFAULT_PALETTE,
    mode:
      COLORIZE_MODES.find((known) => known === mode) ??
      DEFAULT_COLORIZE_OPTIONS.mode,
  };
};

// The same address with the palette and mode filled in; the default mode is
// left out to keep links short.
export const withThemeLink = (
  href: string,
  palette: string,
  mode: ColorizeMode
) => {
  const url = new URL(href);
  url.searchParams.set("palette", palette);

  if (mode === DEFAULT_COLORIZE_OPTIONS.mode) {
    url.searchParams.delete("mode");
  } else {
    url.searchParams.set("mode", mode);
  }

  return url.href;
};
