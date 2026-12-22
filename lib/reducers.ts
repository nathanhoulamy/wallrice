import {
  CUSTOM_PALETTE,
  CUSTOM_PALETTE_FALLBACK,
  PALETTE_COLOR_ROLES,
  type CustomPaletteColors,
  type PaletteColorRole,
} from "./colorPalettes.ts";

export type OSMode = "macos" | "linux" | "windows11";

export interface ColorSelectionState {
  selectedPalette: string;
  // The user's own palette, kept when switching to preset themes. An empty
  // object means Custom was opened but no field has been filled in yet.
  customPalette: CustomPaletteColors | null;
  activeColors: string[];
  customColors: string[];
  customColorInput: string;
  showCustomColorInput: boolean;
}

export type ColorSelectionAction =
  | { type: "SET_PALETTE"; palette: string; defaultColors: string[] }
  | {
      type: "USE_CUSTOM_PALETTE";
      defaultColors: string[];
    }
  | {
      type: "SET_CUSTOM_PALETTE_COLORS";
      colors: CustomPaletteColors;
      defaultColors: string[];
    }
  | {
      type: "UPDATE_CUSTOM_PALETTE_COLOR";
      role: PaletteColorRole;
      color: string;
    }
  | { type: "TOGGLE_COLOR"; color: string }
  | { type: "ADD_CUSTOM_COLOR"; color: string }
  | { type: "SET_PASTED_PALETTE"; colors: string[] }
  | { type: "REMOVE_CUSTOM_COLOR"; color: string }
  | { type: "SET_CUSTOM_COLOR_INPUT"; input: string }
  | { type: "TOGGLE_CUSTOM_COLOR_INPUT" }
  | { type: "SELECT_COLORS"; colors: string[] };

// Custom colors added to a theme survive a switch to another one. When only
// custom colors are in use they are the palette, so the theme takes over;
// they stay in the list, unselected.
const withPalette = (
  state: ColorSelectionState,
  palette: string,
  customPalette: CustomPaletteColors | null,
  defaultColors: string[]
): ColorSelectionState => {
  const activeCustomColors = state.activeColors.filter((c) =>
    state.customColors.includes(c)
  );
  const replacesTheme = activeCustomColors.length === state.activeColors.length;

  return {
    ...state,
    selectedPalette: palette,
    customPalette,
    activeColors: [
      ...defaultColors,
      ...(replacesTheme ? [] : activeCustomColors),
    ],
  };
};

export const colorSelectionReducer = (
  state: ColorSelectionState,
  action: ColorSelectionAction
): ColorSelectionState => {
  switch (action.type) {
    case "SET_PALETTE":
      return withPalette(
        state,
        action.palette,
        state.customPalette,
        action.defaultColors
      );
    case "USE_CUSTOM_PALETTE":
      // Custom starts blank: no preset colors are copied into its fields.
      return withPalette(
        state,
        CUSTOM_PALETTE,
        state.customPalette ?? {},
        action.defaultColors
      );
    case "SET_CUSTOM_PALETTE_COLORS":
      return withPalette(
        state,
        CUSTOM_PALETTE,
        action.colors,
        action.defaultColors
      );
    case "UPDATE_CUSTOM_PALETTE_COLOR": {
      const { customPalette } = state;

      if (!customPalette) return state;
      if (customPalette[action.role] === action.color) return state;

      const nextPalette = { ...customPalette, [action.role]: action.color };
      const previous =
        customPalette[action.role] ?? CUSTOM_PALETTE_FALLBACK[action.role];

      // Writing the fallback color into an empty field only marks the field
      // as filled; the colors in use do not change.
      if (previous === action.color) {
        return { ...state, customPalette: nextPalette };
      }

      if (!state.activeColors.includes(previous)) {
        return { ...state, customPalette: nextPalette };
      }

      // A color still used by another role or an added custom color stays
      // selected; the edited slot's share moves to its new color.
      const previousStillUsed =
        state.customColors.includes(previous) ||
        PALETTE_COLOR_ROLES.some(
          (role) =>
            role !== action.role &&
            (customPalette[role] ?? CUSTOM_PALETTE_FALLBACK[role]) === previous
        );
      const activeColors = state.activeColors.map((color) =>
        color === previous && !previousStillUsed ? action.color : color
      );

      if (previousStillUsed) activeColors.push(action.color);

      return {
        ...state,
        customPalette: nextPalette,
        activeColors: [...new Set(activeColors)],
      };
    }
    case "TOGGLE_COLOR":
      return {
        ...state,
        activeColors: state.activeColors.includes(action.color)
          ? state.activeColors.filter((c) => c !== action.color)
          : [...state.activeColors, action.color],
      };
    case "ADD_CUSTOM_COLOR":
      if (state.customColors.includes(action.color)) return state;

      return {
        ...state,
        customColors: [...state.customColors, action.color],
        activeColors: [...state.activeColors, action.color],
      };
    case "SET_PASTED_PALETTE":
      return {
        ...state,
        customColors: action.colors,
        activeColors: action.colors,
      };
    case "REMOVE_CUSTOM_COLOR":
      return {
        ...state,
        customColors: state.customColors.filter((c) => c !== action.color),
        activeColors: state.activeColors.filter((c) => c !== action.color),
      };
    case "SET_CUSTOM_COLOR_INPUT":
      return { ...state, customColorInput: action.input };
    case "TOGGLE_CUSTOM_COLOR_INPUT":
      return { ...state, showCustomColorInput: !state.showCustomColorInput };
    case "SELECT_COLORS":
      return { ...state, activeColors: action.colors };
    default:
      return state;
  }
};
