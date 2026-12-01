// Full palettes for each theme, taken from the themes' own repositories.
// To add one: give it a family, a variant name (empty when the theme has only
// one), the six role colors the interface and terminal mocks use, the core
// selection, and every named color. Roles and core colors must be swatches.

export interface ColorPalette {
  family: string;
  variant: string;
  colors: {
    background: string;
    foreground: string;
    primary: string;
    secondary: string;
    accent: string;
    muted: string;
  };
  // The colors selected by default: background, text, a gray, and one of
  // each hue the theme has. Enough for every mode without the near
  // duplicates of the full palette.
  core: string[];
  // Every named color: name to hex, in display order.
  swatches: Record<string, string>;
}

export const DEFAULT_PALETTE = "catppuccin-mocha";

// prettier-ignore
export const colorPalettes: Record<string, ColorPalette> = {
  "catppuccin-mocha": {
    family: "Catppuccin",
    variant: "Mocha",
    colors: {
      background: "#1e1e2e", foreground: "#cdd6f4", primary: "#cba6f7",
      secondary: "#89b4fa", accent: "#f38ba8", muted: "#6c7086",
    },
    core: ["#1e1e2e", "#cdd6f4", "#6c7086", "#f38ba8", "#fab387", "#f9e2af", "#a6e3a1", "#94e2d5", "#89b4fa", "#cba6f7", "#f5c2e7"],
    swatches: {
      rosewater: "#f5e0dc", flamingo: "#f2cdcd", pink: "#f5c2e7",
      mauve: "#cba6f7", red: "#f38ba8", maroon: "#eba0ac", peach: "#fab387",
      yellow: "#f9e2af", green: "#a6e3a1", teal: "#94e2d5", sky: "#89dceb",
      sapphire: "#74c7ec", blue: "#89b4fa", lavender: "#b4befe", text: "#cdd6f4",
      subtext1: "#bac2de", subtext0: "#a6adc8", overlay2: "#9399b2",
      overlay1: "#7f849c", overlay0: "#6c7086", surface2: "#585b70",
      surface1: "#45475a", surface0: "#313244", base: "#1e1e2e",
      mantle: "#181825", crust: "#11111b",
    },
  },
  "catppuccin-macchiato": {
    family: "Catppuccin",
    variant: "Macchiato",
    colors: {
      background: "#24273a", foreground: "#cad3f5", primary: "#c6a0f6",
      secondary: "#8aadf4", accent: "#ed8796", muted: "#6e738d",
    },
    core: ["#24273a", "#cad3f5", "#6e738d", "#ed8796", "#f5a97f", "#eed49f", "#a6da95", "#8bd5ca", "#8aadf4", "#c6a0f6", "#f5bde6"],
    swatches: {
      rosewater: "#f4dbd6", flamingo: "#f0c6c6", pink: "#f5bde6",
      mauve: "#c6a0f6", red: "#ed8796", maroon: "#ee99a0", peach: "#f5a97f",
      yellow: "#eed49f", green: "#a6da95", teal: "#8bd5ca", sky: "#91d7e3",
      sapphire: "#7dc4e4", blue: "#8aadf4", lavender: "#b7bdf8", text: "#cad3f5",
      subtext1: "#b8c0e0", subtext0: "#a5adcb", overlay2: "#939ab7",
      overlay1: "#8087a2", overlay0: "#6e738d", surface2: "#5b6078",
      surface1: "#494d64", surface0: "#363a4f", base: "#24273a",
      mantle: "#1e2030", crust: "#181926",
    },
  },
  "catppuccin-frappe": {
    family: "Catppuccin",
    variant: "Frappé",
    colors: {
      background: "#303446", foreground: "#c6d0f5", primary: "#ca9ee6",
      secondary: "#8caaee", accent: "#e78284", muted: "#737994",
    },
    core: ["#303446", "#c6d0f5", "#737994", "#e78284", "#ef9f76", "#e5c890", "#a6d189", "#81c8be", "#8caaee", "#ca9ee6", "#f4b8e4"],
    swatches: {
      rosewater: "#f2d5cf", flamingo: "#eebebe", pink: "#f4b8e4",
      mauve: "#ca9ee6", red: "#e78284", maroon: "#ea999c", peach: "#ef9f76",
      yellow: "#e5c890", green: "#a6d189", teal: "#81c8be", sky: "#99d1db",
      sapphire: "#85c1dc", blue: "#8caaee", lavender: "#babbf1", text: "#c6d0f5",
      subtext1: "#b5bfe2", subtext0: "#a5adce", overlay2: "#949cbb",
      overlay1: "#838ba7", overlay0: "#737994", surface2: "#626880",
      surface1: "#51576d", surface0: "#414559", base: "#303446",
      mantle: "#292c3c", crust: "#232634",
    },
  },
  "catppuccin-latte": {
    family: "Catppuccin",
    variant: "Latte",
    colors: {
      background: "#eff1f5", foreground: "#4c4f69", primary: "#8839ef",
      secondary: "#1e66f5", accent: "#d20f39", muted: "#9ca0b0",
    },
    core: ["#eff1f5", "#4c4f69", "#9ca0b0", "#d20f39", "#fe640b", "#df8e1d", "#40a02b", "#179299", "#1e66f5", "#8839ef", "#ea76cb"],
    swatches: {
      rosewater: "#dc8a78", flamingo: "#dd7878", pink: "#ea76cb",
      mauve: "#8839ef", red: "#d20f39", maroon: "#e64553", peach: "#fe640b",
      yellow: "#df8e1d", green: "#40a02b", teal: "#179299", sky: "#04a5e5",
      sapphire: "#209fb5", blue: "#1e66f5", lavender: "#7287fd", text: "#4c4f69",
      subtext1: "#5c5f77", subtext0: "#6c6f85", overlay2: "#7c7f93",
      overlay1: "#8c8fa1", overlay0: "#9ca0b0", surface2: "#acb0be",
      surface1: "#bcc0cc", surface0: "#ccd0da", base: "#eff1f5",
      mantle: "#e6e9ef", crust: "#dce0e8",
    },
  },
  "gruvbox-dark": {
    family: "Gruvbox",
    variant: "Dark",
    colors: {
      background: "#282828", foreground: "#ebdbb2", primary: "#fabd2f",
      secondary: "#83a598", accent: "#fe8019", muted: "#928374",
    },
    core: ["#282828", "#ebdbb2", "#928374", "#fb4934", "#fe8019", "#fabd2f", "#b8bb26", "#8ec07c", "#83a598", "#d3869b"],
    swatches: {
      bg0: "#282828", bg1: "#3c3836", bg2: "#504945", bg3: "#665c54",
      bg4: "#7c6f64", gray: "#928374", fg4: "#a89984", fg3: "#bdae93",
      fg2: "#d5c4a1", fg1: "#ebdbb2", fg0: "#fbf1c7", red: "#fb4934",
      green: "#b8bb26", yellow: "#fabd2f", blue: "#83a598", purple: "#d3869b",
      aqua: "#8ec07c", orange: "#fe8019", "red dim": "#cc241d",
      "green dim": "#98971a", "yellow dim": "#d79921", "blue dim": "#458588",
      "purple dim": "#b16286", "aqua dim": "#689d6a", "orange dim": "#d65d0e",
    },
  },
  "gruvbox-light": {
    family: "Gruvbox",
    variant: "Light",
    colors: {
      background: "#fbf1c7", foreground: "#3c3836", primary: "#b57614",
      secondary: "#076678", accent: "#af3a03", muted: "#928374",
    },
    core: ["#fbf1c7", "#3c3836", "#928374", "#9d0006", "#af3a03", "#b57614", "#79740e", "#427b58", "#076678", "#8f3f71"],
    swatches: {
      bg0: "#fbf1c7", bg1: "#ebdbb2", bg2: "#d5c4a1", bg3: "#bdae93",
      bg4: "#a89984", gray: "#928374", fg4: "#7c6f64", fg3: "#665c54",
      fg2: "#504945", fg1: "#3c3836", fg0: "#282828", red: "#9d0006",
      green: "#79740e", yellow: "#b57614", blue: "#076678", purple: "#8f3f71",
      aqua: "#427b58", orange: "#af3a03", "red dim": "#cc241d",
      "green dim": "#98971a", "yellow dim": "#d79921", "blue dim": "#458588",
      "purple dim": "#b16286", "aqua dim": "#689d6a", "orange dim": "#d65d0e",
    },
  },
  "dracula-dracula": {
    family: "Dracula",
    variant: "Dracula",
    colors: {
      background: "#282a36", foreground: "#f8f8f2", primary: "#bd93f9",
      secondary: "#8be9fd", accent: "#ff79c6", muted: "#6272a4",
    },
    core: ["#282a36", "#f8f8f2", "#6272a4", "#ff5555", "#ffb86c", "#f1fa8c", "#50fa7b", "#8be9fd", "#bd93f9", "#ff79c6"],
    swatches: {
      background: "#282a36", "current line": "#44475a", foreground: "#f8f8f2",
      comment: "#6272a4", cyan: "#8be9fd", green: "#50fa7b", orange: "#ffb86c",
      pink: "#ff79c6", purple: "#bd93f9", red: "#ff5555", yellow: "#f1fa8c",
    },
  },
  "dracula-alucard": {
    family: "Dracula",
    variant: "Alucard",
    colors: {
      background: "#fffbeb", foreground: "#1f1f1f", primary: "#644ac9",
      secondary: "#036a96", accent: "#a3144d", muted: "#6c664b",
    },
    core: ["#fffbeb", "#1f1f1f", "#6c664b", "#cb3a2a", "#a34d14", "#846e15", "#14710a", "#036a96", "#644ac9", "#a3144d"],
    swatches: {
      background: "#fffbeb", "current line": "#6c664b", selection: "#cfcfde",
      foreground: "#1f1f1f", comment: "#6c664b", cyan: "#036a96",
      green: "#14710a", orange: "#a34d14", pink: "#a3144d", purple: "#644ac9",
      red: "#cb3a2a", yellow: "#846e15",
    },
  },
  "everforest-dark": {
    family: "Everforest",
    variant: "Dark",
    colors: {
      background: "#2d353b", foreground: "#d3c6aa", primary: "#a7c080",
      secondary: "#7fbbb3", accent: "#e67e80", muted: "#859289",
    },
    core: ["#2d353b", "#d3c6aa", "#859289", "#e67e80", "#e69875", "#dbbc7f", "#a7c080", "#83c092", "#7fbbb3", "#d699b6"],
    swatches: {
      "bg dim": "#232a2e", bg0: "#2d353b", bg1: "#343f44", bg2: "#3d484d",
      bg3: "#475258", bg4: "#4f585e", bg5: "#56635f", fg: "#d3c6aa",
      red: "#e67e80", orange: "#e69875", yellow: "#dbbc7f", green: "#a7c080",
      aqua: "#83c092", blue: "#7fbbb3", purple: "#d699b6", grey0: "#7a8478",
      grey1: "#859289", grey2: "#9da9a0",
    },
  },
  "everforest-light": {
    family: "Everforest",
    variant: "Light",
    colors: {
      background: "#fdf6e3", foreground: "#5c6a72", primary: "#8da101",
      secondary: "#3a94c5", accent: "#f85552", muted: "#939f91",
    },
    core: ["#fdf6e3", "#5c6a72", "#939f91", "#f85552", "#f57d26", "#dfa000", "#8da101", "#35a77c", "#3a94c5", "#df69ba"],
    swatches: {
      "bg dim": "#efebd4", bg0: "#fdf6e3", bg1: "#f4f0d9", bg3: "#e6e2cc",
      bg4: "#e0dcc7", bg5: "#bdc3af", fg: "#5c6a72", red: "#f85552",
      orange: "#f57d26", yellow: "#dfa000", green: "#8da101", aqua: "#35a77c",
      blue: "#3a94c5", purple: "#df69ba", grey0: "#a6b0a0", grey1: "#939f91",
      grey2: "#829181",
    },
  },
  "tokyo-night-night": {
    family: "Tokyo Night",
    variant: "Night",
    colors: {
      background: "#1a1b26", foreground: "#a9b1d6", primary: "#7aa2f7",
      secondary: "#bb9af7", accent: "#f7768e", muted: "#737aa2",
    },
    core: ["#1a1b26", "#a9b1d6", "#737aa2", "#f7768e", "#ff9e64", "#e0af68", "#9ece6a", "#7dcfff", "#7aa2f7", "#bb9af7"],
    swatches: {
      bg: "#1a1b26", "bg dark": "#16161e", "bg highlight": "#292e42",
      "terminal black": "#414868", "fg gutter": "#3b4261", dark3: "#545c7e",
      comment: "#565f89", dark5: "#737aa2", "fg dark": "#a9b1d6", fg: "#c0caf5",
      blue: "#7aa2f7", blue0: "#3d59a1", blue1: "#2ac3de", blue2: "#0db9d7",
      blue5: "#89ddff", blue6: "#b4f9f8", blue7: "#394b70", cyan: "#7dcfff",
      magenta: "#bb9af7", magenta2: "#ff007c", purple: "#9d7cd8",
      orange: "#ff9e64", yellow: "#e0af68", green: "#9ece6a", green1: "#73daca",
      green2: "#41a6b5", teal: "#1abc9c", red: "#f7768e", red1: "#db4b4b",
    },
  },
  "tokyo-night-storm": {
    family: "Tokyo Night",
    variant: "Storm",
    colors: {
      background: "#24283b", foreground: "#a9b1d6", primary: "#7aa2f7",
      secondary: "#bb9af7", accent: "#f7768e", muted: "#737aa2",
    },
    core: ["#24283b", "#a9b1d6", "#737aa2", "#f7768e", "#ff9e64", "#e0af68", "#9ece6a", "#7dcfff", "#7aa2f7", "#bb9af7"],
    swatches: {
      bg: "#24283b", "bg dark": "#1f2335", "bg highlight": "#292e42",
      "terminal black": "#414868", "fg gutter": "#3b4261", dark3: "#545c7e",
      comment: "#565f89", dark5: "#737aa2", "fg dark": "#a9b1d6", fg: "#c0caf5",
      blue: "#7aa2f7", blue0: "#3d59a1", blue1: "#2ac3de", blue2: "#0db9d7",
      blue5: "#89ddff", blue6: "#b4f9f8", blue7: "#394b70", cyan: "#7dcfff",
      magenta: "#bb9af7", magenta2: "#ff007c", purple: "#9d7cd8",
      orange: "#ff9e64", yellow: "#e0af68", green: "#9ece6a", green1: "#73daca",
      green2: "#41a6b5", teal: "#1abc9c", red: "#f7768e", red1: "#db4b4b",
    },
  },
  "tokyo-night-moon": {
    family: "Tokyo Night",
    variant: "Moon",
    colors: {
      background: "#222436", foreground: "#828bb8", primary: "#82aaff",
      secondary: "#c099ff", accent: "#ff757f", muted: "#737aa2",
    },
    core: ["#222436", "#828bb8", "#737aa2", "#ff757f", "#ff966c", "#ffc777", "#c3e88d", "#86e1fc", "#82aaff", "#c099ff"],
    swatches: {
      bg: "#222436", "bg dark": "#1e2030", "bg highlight": "#2f334d",
      "terminal black": "#444a73", "fg gutter": "#3b4261", dark3: "#545c7e",
      comment: "#636da6", dark5: "#737aa2", "fg dark": "#828bb8", fg: "#c8d3f5",
      blue: "#82aaff", blue0: "#3e68d7", blue1: "#65bcff", blue2: "#0db9d7",
      blue5: "#89ddff", blue6: "#b4f9f8", blue7: "#394b70", cyan: "#86e1fc",
      magenta: "#c099ff", magenta2: "#ff007c", purple: "#fca7ea",
      orange: "#ff966c", yellow: "#ffc777", green: "#c3e88d", green1: "#4fd6be",
      green2: "#41a6b5", red: "#ff757f", red1: "#c53b53",
    },
  },
  "tokyo-night-day": {
    family: "Tokyo Night",
    variant: "Day",
    colors: {
      background: "#e1e2e7", foreground: "#3760bf", primary: "#2e7de9",
      secondary: "#9854f1", accent: "#f52a65", muted: "#6172b0",
    },
    core: ["#e1e2e7", "#3760bf", "#6172b0", "#f52a65", "#b15c00", "#8c6c3e", "#587539", "#007197", "#2e7de9", "#9854f1"],
    swatches: {
      bg: "#e1e2e7", "terminal black": "#b4b5b9", comment: "#a1a6c5",
      "fg dark": "#6172b0", fg: "#3760bf", blue: "#2e7de9", cyan: "#007197",
      magenta: "#9854f1", orange: "#b15c00", yellow: "#8c6c3e", green: "#587539",
      red: "#f52a65", red1: "#c64343",
    },
  },
  "night-owl": {
    family: "Night Owl",
    variant: "",
    colors: {
      background: "#011627", foreground: "#d6deeb", primary: "#c792ea",
      secondary: "#82aaff", accent: "#f78c6c", muted: "#637777",
    },
    core: ["#011627", "#d6deeb", "#637777", "#ef5350", "#f78c6c", "#ecc48d", "#c5e478", "#7fdbca", "#82aaff", "#c792ea"],
    swatches: {
      bg: "#011627", selection: "#1d3b53", "line number": "#4b6479",
      comment: "#637777", fg: "#d6deeb", purple: "#c792ea", blue: "#82aaff",
      cyan: "#7fdbca", teal: "#21c7a8", aqua: "#80cbc4", steel: "#5f7e97",
      green: "#c5e478", "bright green": "#22da6e", yellow: "#ecc48d",
      "pale yellow": "#ffeb95", peach: "#ffcb8b", orange: "#f78c6c",
      red: "#ef5350", pink: "#ff5874",
    },
  },
  "nord": {
    family: "Nord",
    variant: "",
    colors: {
      background: "#2e3440", foreground: "#d8dee9", primary: "#88c0d0",
      secondary: "#a3be8c", accent: "#b48ead", muted: "#4c566a",
    },
    core: ["#2e3440", "#d8dee9", "#4c566a", "#bf616a", "#d08770", "#ebcb8b", "#a3be8c", "#88c0d0", "#5e81ac", "#b48ead"],
    swatches: {
      nord0: "#2e3440", nord1: "#3b4252", nord2: "#434c5e", nord3: "#4c566a",
      nord4: "#d8dee9", nord5: "#e5e9f0", nord6: "#eceff4", nord7: "#8fbcbb",
      nord8: "#88c0d0", nord9: "#81a1c1", nord10: "#5e81ac", nord11: "#bf616a",
      nord12: "#d08770", nord13: "#ebcb8b", nord14: "#a3be8c", nord15: "#b48ead",
    },
  },
  "rose-pine-main": {
    family: "Rosé Pine",
    variant: "Main",
    colors: {
      background: "#191724", foreground: "#e0def4", primary: "#eb6f92",
      secondary: "#f6c177", accent: "#31748f", muted: "#6e6a86",
    },
    core: ["#191724", "#e0def4", "#6e6a86", "#eb6f92", "#f6c177", "#ebbcba", "#31748f", "#9ccfd8", "#c4a7e7"],
    swatches: {
      base: "#191724", surface: "#1f1d2e", overlay: "#26233a", muted: "#6e6a86",
      subtle: "#908caa", text: "#e0def4", love: "#eb6f92", gold: "#f6c177",
      rose: "#ebbcba", pine: "#31748f", foam: "#9ccfd8", iris: "#c4a7e7",
      "highlight low": "#21202e", "highlight med": "#403d52",
      "highlight high": "#524f67",
    },
  },
  "rose-pine-moon": {
    family: "Rosé Pine",
    variant: "Moon",
    colors: {
      background: "#232136", foreground: "#e0def4", primary: "#eb6f92",
      secondary: "#f6c177", accent: "#3e8fb0", muted: "#6e6a86",
    },
    core: ["#232136", "#e0def4", "#6e6a86", "#eb6f92", "#f6c177", "#ea9a97", "#3e8fb0", "#9ccfd8", "#c4a7e7"],
    swatches: {
      base: "#232136", surface: "#2a273f", overlay: "#393552", muted: "#6e6a86",
      subtle: "#908caa", text: "#e0def4", love: "#eb6f92", gold: "#f6c177",
      rose: "#ea9a97", pine: "#3e8fb0", foam: "#9ccfd8", iris: "#c4a7e7",
      "highlight low": "#2a283e", "highlight med": "#44415a",
      "highlight high": "#56526e",
    },
  },
  "rose-pine-dawn": {
    family: "Rosé Pine",
    variant: "Dawn",
    colors: {
      background: "#faf4ed", foreground: "#464261", primary: "#b4637a",
      secondary: "#ea9d34", accent: "#286983", muted: "#9893a5",
    },
    core: ["#faf4ed", "#464261", "#9893a5", "#b4637a", "#ea9d34", "#d7827e", "#286983", "#56949f", "#907aa9"],
    swatches: {
      base: "#faf4ed", surface: "#fffaf3", overlay: "#f2e9e1", muted: "#9893a5",
      subtle: "#797593", text: "#464261", love: "#b4637a", gold: "#ea9d34",
      rose: "#d7827e", pine: "#286983", foam: "#56949f", iris: "#907aa9",
      "highlight low": "#f4ede8", "highlight med": "#dfdad9",
      "highlight high": "#cecacd",
    },
  },
  "ayu-dark": {
    family: "Ayu",
    variant: "Dark",
    colors: {
      background: "#0b0e14", foreground: "#bfbdb6", primary: "#ffb454",
      secondary: "#39bae6", accent: "#f07178", muted: "#636a72",
    },
    core: ["#0b0e14", "#bfbdb6", "#636a72", "#f07178", "#ff8f40", "#ffb454", "#aad94c", "#95e6cb", "#39bae6", "#d2a6ff"],
    swatches: {
      bg: "#0b0e14", line: "#11151c", "panel bg": "#0f131a",
      "selection bg": "#1b3a5b", "gutter normal": "#454b55", ui: "#565b66",
      comment: "#636a72", fg: "#bfbdb6", accent: "#e6b450", tag: "#39bae6",
      func: "#ffb454", entity: "#59c2ff", string: "#aad94c", regexp: "#95e6cb",
      markup: "#f07178", keyword: "#ff8f40", special: "#e6b673",
      constant: "#d2a6ff", operator: "#f29668", error: "#d95757",
    },
  },
  "ayu-mirage": {
    family: "Ayu",
    variant: "Mirage",
    colors: {
      background: "#1f2430", foreground: "#cccac2", primary: "#ffd173",
      secondary: "#5ccfe6", accent: "#f28779", muted: "#6c7a8b",
    },
    core: ["#1f2430", "#cccac2", "#6c7a8b", "#f28779", "#ffad66", "#ffd173", "#d5ff80", "#95e6cb", "#5ccfe6", "#dfbfff"],
    swatches: {
      bg: "#1f2430", line: "#171b24", "panel bg": "#1c212b",
      "selection bg": "#274364", "gutter normal": "#4a505a", ui: "#707a8c",
      comment: "#6c7a8b", fg: "#cccac2", accent: "#ffcc66", tag: "#5ccfe6",
      func: "#ffd173", entity: "#73d0ff", string: "#d5ff80", regexp: "#95e6cb",
      markup: "#f28779", keyword: "#ffad66", special: "#ffdfb3",
      constant: "#dfbfff", operator: "#f29e74", error: "#ff6666",
    },
  },
  "ayu-light": {
    family: "Ayu",
    variant: "Light",
    colors: {
      background: "#f8f9fa", foreground: "#5c6166", primary: "#f2ae49",
      secondary: "#55b4d4", accent: "#f07171", muted: "#abadb1",
    },
    core: ["#f8f9fa", "#5c6166", "#abadb1", "#f07171", "#fa8d3e", "#f2ae49", "#86b300", "#4cbf99", "#55b4d4", "#a37acc"],
    swatches: {
      bg: "#f8f9fa", line: "#e7eaed", "panel bg": "#f3f4f5",
      "selection bg": "#d3e1f5", "gutter normal": "#cccfd3", ui: "#8a9199",
      comment: "#abadb1", fg: "#5c6166", accent: "#ffaa33", tag: "#55b4d4",
      func: "#f2ae49", entity: "#399ee6", string: "#86b300", regexp: "#4cbf99",
      markup: "#f07171", keyword: "#fa8d3e", special: "#e6ba7e",
      constant: "#a37acc", operator: "#ed9366", error: "#e65050",
    },
  },
  "flexoki-dark": {
    family: "Flexoki",
    variant: "Dark",
    colors: {
      background: "#100f0f", foreground: "#cecdc3", primary: "#4385be",
      secondary: "#879a39", accent: "#d14d41", muted: "#575653",
    },
    core: ["#100f0f", "#cecdc3", "#575653", "#d14d41", "#da702c", "#d0a215", "#879a39", "#3aa99f", "#4385be", "#8b7ec8", "#ce5d97"],
    swatches: {
      black: "#100f0f", "base 950": "#1c1b1a", "base 900": "#282726",
      "base 850": "#343331", "base 800": "#403e3c", "base 700": "#575653",
      "base 500": "#878580", "base 300": "#b7b5ac", "base 200": "#cecdc3",
      "red 400": "#d14d41", "orange 400": "#da702c", "yellow 400": "#d0a215",
      "green 400": "#879a39", "cyan 400": "#3aa99f", "blue 400": "#4385be",
      "purple 400": "#8b7ec8", "magenta 400": "#ce5d97", "red 600": "#af3029",
      "orange 600": "#bc5215", "yellow 600": "#ad8301", "green 600": "#66800b",
      "cyan 600": "#24837b", "blue 600": "#205ea6", "purple 600": "#5e409d",
      "magenta 600": "#a02f6f",
    },
  },
  "flexoki-light": {
    family: "Flexoki",
    variant: "Light",
    colors: {
      background: "#fffcf0", foreground: "#100f0f", primary: "#205ea6",
      secondary: "#66800b", accent: "#af3029", muted: "#b7b5ac",
    },
    core: ["#fffcf0", "#100f0f", "#b7b5ac", "#af3029", "#bc5215", "#ad8301", "#66800b", "#24837b", "#205ea6", "#5e409d", "#a02f6f"],
    swatches: {
      paper: "#fffcf0", "base 50": "#f2f0e5", "base 100": "#e6e4d9",
      "base 150": "#dad8ce", "base 200": "#cecdc3", "base 300": "#b7b5ac",
      "base 500": "#878580", "base 600": "#6f6e69", black: "#100f0f",
      "red 600": "#af3029", "orange 600": "#bc5215", "yellow 600": "#ad8301",
      "green 600": "#66800b", "cyan 600": "#24837b", "blue 600": "#205ea6",
      "purple 600": "#5e409d", "magenta 600": "#a02f6f", "red 400": "#d14d41",
      "orange 400": "#da702c", "yellow 400": "#d0a215", "green 400": "#879a39",
      "cyan 400": "#3aa99f", "blue 400": "#4385be", "purple 400": "#8b7ec8",
      "magenta 400": "#ce5d97",
    },
  },
  "gruvbox-material-dark": {
    family: "Gruvbox Material",
    variant: "Dark",
    colors: {
      background: "#1d2021", foreground: "#d4be98", primary: "#d8a657",
      secondary: "#7daea3", accent: "#ea6962", muted: "#928374",
    },
    core: ["#1d2021", "#d4be98", "#928374", "#ea6962", "#e78a4e", "#d8a657", "#a9b665", "#89b482", "#7daea3", "#d3869b"],
    swatches: {
      "bg dim": "#141617", bg0: "#1d2021", bg1: "#282828", bg3: "#3c3836",
      bg5: "#504945", grey0: "#7c6f64", grey1: "#928374", grey2: "#a89984",
      fg0: "#d4be98", fg1: "#ddc7a1", red: "#ea6962", orange: "#e78a4e",
      yellow: "#d8a657", green: "#a9b665", aqua: "#89b482", blue: "#7daea3",
      purple: "#d3869b",
    },
  },
  "gruvbox-material-light": {
    family: "Gruvbox Material",
    variant: "Light",
    colors: {
      background: "#f9f5d7", foreground: "#654735", primary: "#b47109",
      secondary: "#45707a", accent: "#c14a4a", muted: "#928374",
    },
    core: ["#f9f5d7", "#654735", "#928374", "#c14a4a", "#c35e0a", "#b47109", "#6c782e", "#4c7a5d", "#45707a", "#945e80"],
    swatches: {
      "bg dim": "#f3eac7", bg0: "#f9f5d7", bg1: "#f5edca", bg3: "#f2e5bc",
      bg5: "#ebdbb2", grey0: "#a89984", grey1: "#928374", grey2: "#7c6f64",
      fg0: "#654735", fg1: "#4f3829", red: "#c14a4a", orange: "#c35e0a",
      yellow: "#b47109", green: "#6c782e", aqua: "#4c7a5d", blue: "#45707a",
      purple: "#945e80",
    },
  },
  "solarized-dark": {
    family: "Solarized",
    variant: "Dark",
    colors: {
      background: "#002b36", foreground: "#eee8d5", primary: "#268bd2",
      secondary: "#859900", accent: "#dc322f", muted: "#586e75",
    },
    core: ["#002b36", "#eee8d5", "#586e75", "#dc322f", "#cb4b16", "#b58900", "#859900", "#2aa198", "#268bd2", "#6c71c4", "#d33682"],
    swatches: {
      base03: "#002b36", base02: "#073642", base01: "#586e75", base00: "#657b83",
      base0: "#839496", base1: "#93a1a1", base2: "#eee8d5", base3: "#fdf6e3",
      yellow: "#b58900", orange: "#cb4b16", red: "#dc322f", magenta: "#d33682",
      violet: "#6c71c4", blue: "#268bd2", cyan: "#2aa198", green: "#859900",
    },
  },
  "solarized-light": {
    family: "Solarized",
    variant: "Light",
    colors: {
      background: "#fdf6e3", foreground: "#586e75", primary: "#268bd2",
      secondary: "#859900", accent: "#dc322f", muted: "#93a1a1",
    },
    core: ["#fdf6e3", "#586e75", "#93a1a1", "#dc322f", "#cb4b16", "#b58900", "#859900", "#2aa198", "#268bd2", "#6c71c4", "#d33682"],
    swatches: {
      base3: "#fdf6e3", base2: "#eee8d5", base1: "#93a1a1", base0: "#839496",
      base00: "#657b83", base01: "#586e75", base02: "#073642", base03: "#002b36",
      yellow: "#b58900", orange: "#cb4b16", red: "#dc322f", magenta: "#d33682",
      violet: "#6c71c4", blue: "#268bd2", cyan: "#2aa198", green: "#859900",
    },
  },
  "one-dark": {
    family: "One",
    variant: "Dark",
    colors: {
      background: "#282c34", foreground: "#abb2bf", primary: "#c678dd",
      secondary: "#61afef", accent: "#e06c75", muted: "#5c6370",
    },
    core: ["#282c34", "#abb2bf", "#5c6370", "#e06c75", "#d19a66", "#e5c07b", "#98c379", "#56b6c2", "#61afef", "#c678dd"],
    swatches: {
      black: "#181a1f", "bg dark": "#21252b", bg: "#282c34", bg1: "#31353f",
      bg2: "#393f4a", grey: "#5c6370", "light grey": "#828997", fg: "#abb2bf",
      red: "#e06c75", "dark red": "#be5046", orange: "#d19a66",
      yellow: "#e5c07b", green: "#98c379", cyan: "#56b6c2", blue: "#61afef",
      purple: "#c678dd",
    },
  },
  "one-light": {
    family: "One",
    variant: "Light",
    colors: {
      background: "#fafafa", foreground: "#383a42", primary: "#a626a4",
      secondary: "#4078f2", accent: "#e45649", muted: "#a0a1a7",
    },
    core: ["#fafafa", "#383a42", "#a0a1a7", "#e45649", "#c18401", "#986801", "#50a14f", "#0184bc", "#4078f2", "#a626a4"],
    swatches: {
      bg: "#fafafa", bg1: "#f0f0f0", bg2: "#e6e6e6", bg3: "#dcdcdc",
      grey: "#a0a1a7", "dark grey": "#696c77", fg: "#383a42", red: "#e45649",
      "dark red": "#ca1243", orange: "#c18401", yellow: "#986801",
      green: "#50a14f", cyan: "#0184bc", blue: "#4078f2", purple: "#a626a4",
    },
  },
  "kanagawa-wave": {
    family: "Kanagawa",
    variant: "Wave",
    colors: {
      background: "#1f1f28", foreground: "#dcd7ba", primary: "#7e9cd8",
      secondary: "#98bb6c", accent: "#938aa9", muted: "#727169",
    },
    core: ["#1f1f28", "#dcd7ba", "#727169", "#e46876", "#ffa066", "#e6c384", "#98bb6c", "#7aa89f", "#7e9cd8", "#938aa9", "#d27e99"],
    swatches: {
      sumiInk0: "#16161d", sumiInk1: "#181820", sumiInk2: "#1a1a22",
      sumiInk3: "#1f1f28", sumiInk4: "#2a2a37", sumiInk5: "#363646",
      sumiInk6: "#54546d", waveBlue1: "#223249", waveBlue2: "#2d4f67",
      winterGreen: "#2b3328", winterYellow: "#49443c", winterRed: "#43242b",
      winterBlue: "#252535", autumnGreen: "#76946a", autumnRed: "#c34043",
      autumnYellow: "#dca561", samuraiRed: "#e82424", roninYellow: "#ff9e3b",
      waveAqua1: "#6a9589", dragonBlue: "#658594", oldWhite: "#c8c093",
      fujiWhite: "#dcd7ba", fujiGray: "#727169", oniViolet: "#957fb8",
      oniViolet2: "#b8b4d0", crystalBlue: "#7e9cd8", springViolet1: "#938aa9",
      springViolet2: "#9cabca", springBlue: "#7fb4ca", lightBlue: "#a3d4d5",
      waveAqua2: "#7aa89f", springGreen: "#98bb6c", boatYellow1: "#938056",
      boatYellow2: "#c0a36e", carpYellow: "#e6c384", sakuraPink: "#d27e99",
      waveRed: "#e46876", peachRed: "#ff5d62", surimiOrange: "#ffa066",
      katanaGray: "#717c7c",
    },
  },
  "kanagawa-dragon": {
    family: "Kanagawa",
    variant: "Dragon",
    colors: {
      background: "#181616", foreground: "#c5c9c5", primary: "#8ba4b0",
      secondary: "#8a9a7b", accent: "#8992a7", muted: "#737c73",
    },
    core: ["#181616", "#c5c9c5", "#737c73", "#c4746e", "#b6927b", "#c4b28a", "#8a9a7b", "#8ea4a2", "#8ba4b0", "#8992a7", "#a292a3"],
    swatches: {
      dragonBlack0: "#0d0c0c", dragonBlack1: "#12120f", dragonBlack2: "#1d1c19",
      dragonBlack3: "#181616", dragonBlack4: "#282727", dragonBlack5: "#393836",
      dragonBlack6: "#625e5a", dragonWhite: "#c5c9c5", dragonGreen: "#87a987",
      dragonGreen2: "#8a9a7b", dragonPink: "#a292a3", dragonOrange: "#b6927b",
      dragonOrange2: "#b98d7b", dragonGray: "#a6a69c", dragonGray2: "#9e9b93",
      dragonGray3: "#7a8382", dragonBlue2: "#8ba4b0", dragonViolet: "#8992a7",
      dragonRed: "#c4746e", dragonAqua: "#8ea4a2", dragonAsh: "#737c73",
      dragonTeal: "#949fb5", dragonYellow: "#c4b28a",
    },
  },
  "kanagawa-lotus": {
    family: "Kanagawa",
    variant: "Lotus",
    colors: {
      background: "#f2ecbc", foreground: "#545464", primary: "#4d699b",
      secondary: "#6f894e", accent: "#624c83", muted: "#8a8980",
    },
    core: ["#f2ecbc", "#545464", "#8a8980", "#c84053", "#cc6d00", "#de9800", "#6f894e", "#597b75", "#4d699b", "#624c83", "#b35b79"],
    swatches: {
      lotusInk1: "#545464", lotusInk2: "#43436c", lotusGray: "#dcd7ba",
      lotusGray2: "#716e61", lotusGray3: "#8a8980", lotusWhite0: "#d5cea3",
      lotusWhite1: "#dcd5ac", lotusWhite2: "#e5ddb0", lotusWhite3: "#f2ecbc",
      lotusWhite4: "#e7dba0", lotusWhite5: "#e4d794", lotusViolet1: "#a09cac",
      lotusViolet2: "#766b90", lotusViolet3: "#c9cbd1", lotusViolet4: "#624c83",
      lotusBlue1: "#c7d7e0", lotusBlue2: "#b5cbd2", lotusBlue3: "#9fb5c9",
      lotusBlue4: "#4d699b", lotusBlue5: "#5d57a3", lotusGreen: "#6f894e",
      lotusGreen2: "#6e915f", lotusGreen3: "#b7d0ae", lotusPink: "#b35b79",
      lotusOrange: "#cc6d00", lotusOrange2: "#e98a00", lotusYellow: "#77713f",
      lotusYellow2: "#836f4a", lotusYellow3: "#de9800", lotusYellow4: "#f9d791",
      lotusRed: "#c84053", lotusRed2: "#d7474b", lotusRed3: "#e82424",
      lotusRed4: "#d9a594", lotusAqua: "#597b75", lotusAqua2: "#5e857a",
      lotusTeal1: "#4e8ca2", lotusTeal2: "#6693bf", lotusTeal3: "#5a7785",
      lotusCyan: "#d7e3d8",
    },
  },
};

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

// Dark or light ink, whichever reads better on the given color.
export const inkOn = (hex: string) =>
  relativeLuminance(hex) > 0.4 ? "#111827" : "#ffffff";
