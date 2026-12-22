export type OSMode = "macos" | "linux" | "windows11";

export interface ColorSelectionState {
  selectedPalette: string;
  activeColors: string[];
  customColors: string[];
  customColorInput: string;
  showCustomColorInput: boolean;
}

export type ColorSelectionAction =
  | { type: "SET_PALETTE"; palette: string; defaultColors: string[] }
  | { type: "TOGGLE_COLOR"; color: string }
  | { type: "ADD_CUSTOM_COLOR"; color: string }
  | { type: "SET_CUSTOM_PALETTE"; colors: string[] }
  | { type: "REMOVE_CUSTOM_COLOR"; color: string }
  | { type: "SET_CUSTOM_COLOR_INPUT"; input: string }
  | { type: "TOGGLE_CUSTOM_COLOR_INPUT" }
  | { type: "SELECT_COLORS"; colors: string[] };

export const colorSelectionReducer = (
  state: ColorSelectionState,
  action: ColorSelectionAction
): ColorSelectionState => {
  switch (action.type) {
    case "SET_PALETTE": {
      // Custom colors added to a theme survive a switch to another one. When
      // only custom colors are in use they are the palette, so the theme takes
      // over; they stay in the list, unselected.
      const activeCustomColors = state.activeColors.filter((c) =>
        state.customColors.includes(c)
      );
      const replacesTheme =
        activeCustomColors.length === state.activeColors.length;

      return {
        ...state,
        selectedPalette: action.palette,
        activeColors: [
          ...action.defaultColors,
          ...(replacesTheme ? [] : activeCustomColors),
        ],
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
    case "SET_CUSTOM_PALETTE":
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
