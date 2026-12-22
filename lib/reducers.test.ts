// Run with: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";

const { colorSelectionReducer } = await import("./reducers.ts");

const nordColors = {
  background: "#2e3440",
  foreground: "#d8dee9",
  primary: "#88c0d0",
  secondary: "#81a1c1",
  accent: "#b48ead",
  muted: "#4c566a",
};

const start = {
  selectedPalette: "nord",
  customPalette: null,
  activeColors: ["#2e3440", "#88c0d0"],
  customColors: [] as string[],
  customColorInput: "",
  showCustomColorInput: false,
};
const toGruvbox = {
  type: "SET_PALETTE" as const,
  palette: "gruvbox-dark",
  defaultColors: ["#282828", "#fabd2f"],
};
const catppuccinDefaults = ["#1e1e2e", "#cba6f7", "#89b4fa", "#cdd6f4"];

test("a pasted palette is used on its own until a theme is picked", () => {
  const pasted = ["#111111", "#eeeeee", "#ff0000"];
  const custom = colorSelectionReducer(start, {
    type: "SET_PASTED_PALETTE",
    colors: pasted,
  });
  assert.deepEqual(custom.activeColors, pasted);
  assert.deepEqual(custom.customColors, pasted);

  const themed = colorSelectionReducer(custom, toGruvbox);
  assert.deepEqual(themed.activeColors, toGruvbox.defaultColors);
  // Still there to be picked again.
  assert.deepEqual(themed.customColors, pasted);
});

test("a color added to a theme survives a theme switch", () => {
  const added = colorSelectionReducer(start, {
    type: "ADD_CUSTOM_COLOR",
    color: "#ff0000",
  });
  assert.deepEqual(colorSelectionReducer(added, toGruvbox).activeColors, [
    ...toGruvbox.defaultColors,
    "#ff0000",
  ]);
});

test("custom starts blank instead of copying the current palette", () => {
  const custom = colorSelectionReducer(start, {
    type: "USE_CUSTOM_PALETTE",
    defaultColors: catppuccinDefaults,
  });

  assert.equal(custom.selectedPalette, "custom");
  assert.deepEqual(custom.customPalette, {});
  assert.deepEqual(custom.activeColors, catppuccinDefaults);
});

test("filling an empty field with its fallback color marks it as filled", () => {
  const custom = colorSelectionReducer(start, {
    type: "USE_CUSTOM_PALETTE",
    defaultColors: catppuccinDefaults,
  });
  const filled = colorSelectionReducer(custom, {
    type: "UPDATE_CUSTOM_PALETTE_COLOR",
    role: "background",
    color: "#1e1e2e",
  });

  assert.deepEqual(filled.customPalette, { background: "#1e1e2e" });
  assert.deepEqual(filled.activeColors, catppuccinDefaults);
});

test("editing a color shared with another role keeps that role active", () => {
  const custom = colorSelectionReducer(start, {
    type: "USE_CUSTOM_PALETTE",
    defaultColors: catppuccinDefaults,
  });
  // Use the secondary color for the background; both roles now share it.
  const shared = colorSelectionReducer(custom, {
    type: "UPDATE_CUSTOM_PALETTE_COLOR",
    role: "background",
    color: "#89b4fa",
  });
  assert.deepEqual(shared.activeColors, ["#89b4fa", "#cba6f7", "#cdd6f4"]);

  // Changing the background again must not drop the secondary's color.
  const edited = colorSelectionReducer(shared, {
    type: "UPDATE_CUSTOM_PALETTE_COLOR",
    role: "background",
    color: "#101010",
  });
  assert.deepEqual(edited.activeColors, [
    "#89b4fa",
    "#cba6f7",
    "#cdd6f4",
    "#101010",
  ]);
});

test("editing a custom palette color updates the selection only when active", () => {
  const custom = colorSelectionReducer(start, {
    type: "USE_CUSTOM_PALETTE",
    defaultColors: catppuccinDefaults,
  });

  const edited = colorSelectionReducer(custom, {
    type: "UPDATE_CUSTOM_PALETTE_COLOR",
    role: "background",
    color: "#101010",
  });
  assert.deepEqual(edited.customPalette, { background: "#101010" });
  assert.deepEqual(edited.activeColors, [
    "#101010",
    "#cba6f7",
    "#89b4fa",
    "#cdd6f4",
  ]);

  // Muted is not active in this mode, so setting it does not select it.
  const inactive = colorSelectionReducer(edited, {
    type: "UPDATE_CUSTOM_PALETTE_COLOR",
    role: "muted",
    color: "#555555",
  });
  assert.equal(inactive.customPalette?.muted, "#555555");
  assert.deepEqual(inactive.activeColors, [
    "#101010",
    "#cba6f7",
    "#89b4fa",
    "#cdd6f4",
  ]);
});

test("the custom palette survives a preset switch and comes back edited", () => {
  const custom = colorSelectionReducer(start, {
    type: "SET_CUSTOM_PALETTE_COLORS",
    colors: nordColors,
    defaultColors: ["#2e3440", "#88c0d0"],
  });
  const edited = colorSelectionReducer(custom, {
    type: "UPDATE_CUSTOM_PALETTE_COLOR",
    role: "background",
    color: "#101010",
  });
  const themed = colorSelectionReducer(edited, toGruvbox);

  assert.equal(themed.selectedPalette, "gruvbox-dark");
  assert.equal(themed.customPalette?.background, "#101010");

  const back = colorSelectionReducer(themed, {
    type: "USE_CUSTOM_PALETTE",
    defaultColors: ["#101010", "#88c0d0"],
  });
  assert.equal(back.selectedPalette, "custom");
  // The existing custom palette is kept, not reset to blank.
  assert.equal(back.customPalette?.background, "#101010");
  assert.deepEqual(back.activeColors, ["#101010", "#88c0d0"]);
});

test("a custom palette from a link keeps empty fields empty", () => {
  const partial = { background: "#101010", accent: "#ff8800" };
  const loaded = colorSelectionReducer(start, {
    type: "SET_CUSTOM_PALETTE_COLORS",
    colors: partial,
    defaultColors: catppuccinDefaults,
  });

  assert.equal(loaded.selectedPalette, "custom");
  assert.deepEqual(loaded.customPalette, partial);
  assert.deepEqual(loaded.activeColors, catppuccinDefaults);
});

test("a blank custom link opens an empty custom palette", () => {
  const loaded = colorSelectionReducer(start, {
    type: "SET_CUSTOM_PALETTE_COLORS",
    colors: {},
    defaultColors: catppuccinDefaults,
  });

  assert.equal(loaded.selectedPalette, "custom");
  assert.deepEqual(loaded.customPalette, {});
  assert.deepEqual(loaded.activeColors, catppuccinDefaults);
});
