// The core of each theme, taken from the themes' own repositories. To add one:
// give it a family, a variant name (empty when the theme has only one), and the
// six colors people know it by. Themes have many more, but recoloring with all
// of them blurs what makes one theme different from another.

export const PALETTE_COLOR_ROLES = [
  "background",
  "foreground",
  "primary",
  "secondary",
  "accent",
  "muted",
] as const;

export type PaletteColorRole = (typeof PALETTE_COLOR_ROLES)[number];

export type PaletteColors = Record<PaletteColorRole, string>;

// A custom palette may still have empty fields the user has not filled in.
export type CustomPaletteColors = Partial<PaletteColors>;

export interface ColorPalette {
  family: string;
  variant: string;
  // These recolor the wallpaper and style the interface and terminal mocks.
  // The background and foreground also set how dark and light a recolored
  // wallpaper gets.
  colors: PaletteColors;
}

export const DEFAULT_PALETTE = "catppuccin-mocha";
// Key for the user's own palette in the selection state and page address.
export const CUSTOM_PALETTE = "custom";

// prettier-ignore
export const colorPalettes: Record<string, ColorPalette> = {
  "catppuccin-mocha": {
    family: "Catppuccin",
    variant: "Mocha",
    colors: {
      background: "#1e1e2e", foreground: "#cdd6f4", primary: "#cba6f7",
      secondary: "#89b4fa", accent: "#f38ba8", muted: "#6c7086",
    },
  },
  "catppuccin-macchiato": {
    family: "Catppuccin",
    variant: "Macchiato",
    colors: {
      background: "#24273a", foreground: "#cad3f5", primary: "#c6a0f6",
      secondary: "#8aadf4", accent: "#ed8796", muted: "#6e738d",
    },
  },
  "catppuccin-frappe": {
    family: "Catppuccin",
    variant: "Frappé",
    colors: {
      background: "#303446", foreground: "#c6d0f5", primary: "#ca9ee6",
      secondary: "#8caaee", accent: "#e78284", muted: "#737994",
    },
  },
  "catppuccin-latte": {
    family: "Catppuccin",
    variant: "Latte",
    colors: {
      background: "#eff1f5", foreground: "#4c4f69", primary: "#8839ef",
      secondary: "#1e66f5", accent: "#d20f39", muted: "#9ca0b0",
    },
  },
  "gruvbox-dark": {
    family: "Gruvbox",
    variant: "Dark",
    colors: {
      background: "#282828", foreground: "#ebdbb2", primary: "#fabd2f",
      secondary: "#83a598", accent: "#fe8019", muted: "#928374",
    },
  },
  "gruvbox-light": {
    family: "Gruvbox",
    variant: "Light",
    colors: {
      background: "#fbf1c7", foreground: "#3c3836", primary: "#b57614",
      secondary: "#076678", accent: "#af3a03", muted: "#928374",
    },
  },
  "dracula-dracula": {
    family: "Dracula",
    variant: "Dracula",
    colors: {
      background: "#282a36", foreground: "#f8f8f2", primary: "#bd93f9",
      secondary: "#8be9fd", accent: "#ff79c6", muted: "#6272a4",
    },
  },
  "dracula-alucard": {
    family: "Dracula",
    variant: "Alucard",
    colors: {
      background: "#fffbeb", foreground: "#1f1f1f", primary: "#644ac9",
      secondary: "#036a96", accent: "#a3144d", muted: "#6c664b",
    },
  },
  "everforest-dark": {
    family: "Everforest",
    variant: "Dark",
    colors: {
      background: "#2d353b", foreground: "#d3c6aa", primary: "#a7c080",
      secondary: "#7fbbb3", accent: "#e67e80", muted: "#859289",
    },
  },
  "everforest-light": {
    family: "Everforest",
    variant: "Light",
    colors: {
      background: "#fdf6e3", foreground: "#5c6a72", primary: "#8da101",
      secondary: "#3a94c5", accent: "#f85552", muted: "#939f91",
    },
  },
  "tokyo-night-night": {
    family: "Tokyo Night",
    variant: "Night",
    colors: {
      background: "#1a1b26", foreground: "#c0caf5", primary: "#7aa2f7",
      secondary: "#bb9af7", accent: "#f7768e", muted: "#737aa2",
    },
  },
  "tokyo-night-storm": {
    family: "Tokyo Night",
    variant: "Storm",
    colors: {
      background: "#24283b", foreground: "#c0caf5", primary: "#7aa2f7",
      secondary: "#bb9af7", accent: "#f7768e", muted: "#737aa2",
    },
  },
  "tokyo-night-moon": {
    family: "Tokyo Night",
    variant: "Moon",
    colors: {
      background: "#222436", foreground: "#c8d3f5", primary: "#82aaff",
      secondary: "#c099ff", accent: "#ff757f", muted: "#737aa2",
    },
  },
  "tokyo-night-day": {
    family: "Tokyo Night",
    variant: "Day",
    colors: {
      background: "#e1e2e7", foreground: "#3760bf", primary: "#2e7de9",
      secondary: "#9854f1", accent: "#f52a65", muted: "#6172b0",
    },
  },
  "night-owl": {
    family: "Night Owl",
    variant: "",
    colors: {
      background: "#011627", foreground: "#d6deeb", primary: "#c792ea",
      secondary: "#82aaff", accent: "#f78c6c", muted: "#637777",
    },
  },
  "nord": {
    family: "Nord",
    variant: "",
    colors: {
      background: "#2e3440", foreground: "#d8dee9", primary: "#88c0d0",
      secondary: "#81a1c1", accent: "#b48ead", muted: "#4c566a",
    },
  },
  "rose-pine-main": {
    family: "Rosé Pine",
    variant: "Main",
    colors: {
      background: "#191724", foreground: "#e0def4", primary: "#eb6f92",
      secondary: "#f6c177", accent: "#31748f", muted: "#6e6a86",
    },
  },
  "rose-pine-moon": {
    family: "Rosé Pine",
    variant: "Moon",
    colors: {
      background: "#232136", foreground: "#e0def4", primary: "#eb6f92",
      secondary: "#f6c177", accent: "#3e8fb0", muted: "#6e6a86",
    },
  },
  "rose-pine-dawn": {
    family: "Rosé Pine",
    variant: "Dawn",
    colors: {
      background: "#faf4ed", foreground: "#464261", primary: "#b4637a",
      secondary: "#ea9d34", accent: "#286983", muted: "#9893a5",
    },
  },
  "ayu-dark": {
    family: "Ayu",
    variant: "Dark",
    colors: {
      background: "#0b0e14", foreground: "#bfbdb6", primary: "#ffb454",
      secondary: "#39bae6", accent: "#f07178", muted: "#636a72",
    },
  },
  "ayu-mirage": {
    family: "Ayu",
    variant: "Mirage",
    colors: {
      background: "#1f2430", foreground: "#cccac2", primary: "#ffd173",
      secondary: "#5ccfe6", accent: "#f28779", muted: "#6c7a8b",
    },
  },
  "ayu-light": {
    family: "Ayu",
    variant: "Light",
    colors: {
      background: "#f8f9fa", foreground: "#5c6166", primary: "#f2ae49",
      secondary: "#55b4d4", accent: "#f07171", muted: "#abadb1",
    },
  },
  "flexoki-dark": {
    family: "Flexoki",
    variant: "Dark",
    colors: {
      background: "#100f0f", foreground: "#cecdc3", primary: "#4385be",
      secondary: "#879a39", accent: "#d14d41", muted: "#575653",
    },
  },
  "flexoki-light": {
    family: "Flexoki",
    variant: "Light",
    colors: {
      background: "#fffcf0", foreground: "#100f0f", primary: "#205ea6",
      secondary: "#66800b", accent: "#af3029", muted: "#b7b5ac",
    },
  },
  "gruvbox-material-dark": {
    family: "Gruvbox Material",
    variant: "Dark",
    colors: {
      background: "#1d2021", foreground: "#d4be98", primary: "#d8a657",
      secondary: "#7daea3", accent: "#ea6962", muted: "#928374",
    },
  },
  "gruvbox-material-light": {
    family: "Gruvbox Material",
    variant: "Light",
    colors: {
      background: "#f9f5d7", foreground: "#654735", primary: "#b47109",
      secondary: "#45707a", accent: "#c14a4a", muted: "#928374",
    },
  },
  "solarized-dark": {
    family: "Solarized",
    variant: "Dark",
    colors: {
      background: "#002b36", foreground: "#eee8d5", primary: "#268bd2",
      secondary: "#859900", accent: "#dc322f", muted: "#586e75",
    },
  },
  "solarized-light": {
    family: "Solarized",
    variant: "Light",
    colors: {
      background: "#fdf6e3", foreground: "#586e75", primary: "#268bd2",
      secondary: "#859900", accent: "#dc322f", muted: "#93a1a1",
    },
  },
  "one-dark": {
    family: "One",
    variant: "Dark",
    colors: {
      background: "#282c34", foreground: "#abb2bf", primary: "#c678dd",
      secondary: "#61afef", accent: "#e06c75", muted: "#5c6370",
    },
  },
  "one-light": {
    family: "One",
    variant: "Light",
    colors: {
      background: "#fafafa", foreground: "#383a42", primary: "#a626a4",
      secondary: "#4078f2", accent: "#e45649", muted: "#a0a1a7",
    },
  },
  "kanagawa-wave": {
    family: "Kanagawa",
    variant: "Wave",
    colors: {
      background: "#1f1f28", foreground: "#dcd7ba", primary: "#7e9cd8",
      secondary: "#98bb6c", accent: "#938aa9", muted: "#727169",
    },
  },
  "kanagawa-dragon": {
    family: "Kanagawa",
    variant: "Dragon",
    colors: {
      background: "#181616", foreground: "#c5c9c5", primary: "#8ba4b0",
      secondary: "#8a9a7b", accent: "#8992a7", muted: "#737c73",
    },
  },
  "kanagawa-lotus": {
    family: "Kanagawa",
    variant: "Lotus",
    colors: {
      background: "#f2ecbc", foreground: "#545464", primary: "#4d699b",
      secondary: "#6f894e", accent: "#624c83", muted: "#8a8980",
    },
  },
};

// Fields left empty in a custom palette fall back to the default palette
// (Catppuccin Mocha), the same look a blank link opens with.
export const CUSTOM_PALETTE_FALLBACK: PaletteColors =
  colorPalettes[DEFAULT_PALETTE].colors;

// Themes in display order, each with the keys of its variants.
export const paletteFamilies = Object.entries(colorPalettes).reduce<
  Array<{ name: string; keys: string[] }>
>((families, [key, palette]) => {
  const family = families.find(({ name }) => name === palette.family);

  if (family) {
    family.keys.push(key);
  } else {
    families.push({ name: palette.family, keys: [key] });
  }

  return families;
}, []);

const relativeLuminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;

    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// Dark or light ink, whichever reads better on the given color. Both have the
// same contrast at a luminance of about 0.2.
export const inkOn = (hex: string) =>
  relativeLuminance(hex) > 0.2 ? "#111827" : "#ffffff";

// Far more than any color scheme has; keeps a pasted stylesheet from flooding
// the swatches.
const MAX_PASTED_COLORS = 64;

// The hex colors in a piece of text, in order and without repeats. Reads
// #aabbcc and 0xaabbcc anywhere, so a list, a terminal config, or a pywal file
// all work. Bare aabbcc (as in base16 files) counts only when nothing is
// prefixed and there are several, since "facade" is also a word.
export const parseHexColors = (text: string) => {
  const find = (pattern: RegExp) => [
    ...new Set(
      Array.from(text.matchAll(pattern), ([, hex]) => `#${hex.toLowerCase()}`)
    ),
  ];
  const prefixed = find(/(?:#|0x)([0-9a-f]{6})\b/gi);
  const bare = prefixed.length > 0 ? [] : find(/\b([0-9a-f]{6})\b/gi);

  return (bare.length > 1 ? bare : prefixed).slice(0, MAX_PASTED_COLORS);
};

// The colors of a palette in role order, with the # included for styles.
export const paletteColorsToHexList = (colors: PaletteColors) =>
  PALETTE_COLOR_ROLES.map((role) => colors[role]);

const PALETTE_HEX_PATTERN = /^#?([0-9a-f]{6})$/i;

// Reads six slots in role order for a custom palette; an empty slot is a field
// the user has not filled in yet. Returns null when any slot is invalid.
export const parseCustomPalette = (
  values: string[]
): CustomPaletteColors | null => {
  if (values.length !== PALETTE_COLOR_ROLES.length) return null;

  const colors: CustomPaletteColors = {};

  for (const [index, value] of values.entries()) {
    const trimmed = value.trim();

    if (trimmed === "") continue;

    const match = PALETTE_HEX_PATTERN.exec(trimmed);

    if (!match) return null;

    colors[PALETTE_COLOR_ROLES[index]] = `#${match[1].toLowerCase()}`;
  }

  return colors;
};
