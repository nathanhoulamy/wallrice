// Run with: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";

const { colorSelectionReducer } = await import("./reducers.ts");

const start = {
  selectedPalette: "nord",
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

test("a pasted palette is used on its own until a theme is picked", () => {
  const pasted = ["#111111", "#eeeeee", "#ff0000"];
  const custom = colorSelectionReducer(start, {
    type: "SET_CUSTOM_PALETTE",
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
