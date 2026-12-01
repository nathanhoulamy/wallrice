import type React from "react";
import { Plus, X, Palette, RotateCcw } from "lucide-react";
import { colorPalettes } from "../lib/colorPalettes";

interface ColorSelectionPanelProps {
  selectedPalette: string;
  activeColors: string[];
  customColors: string[];
  customColorInput: string;
  showCustomColorInput: boolean;
  customColorInputError: string | null;
  customColorPickerValue: string;
  canAddCustomColor: boolean;
  MAX_COLORS: number;
  onPaletteChange: (palette: string) => void;
  onColorSelection: (colorHex: string) => void;
  onAddCustomColor: () => void;
  onRemoveCustomColor: (color: string) => void;
  onCustomColorInputChange: (color: string) => void;
  onToggleCustomColorInput: () => void;
  onResetColors: () => void;
  onSelectAllColors: () => void;
}

export function ColorSelectionPanel({
  selectedPalette,
  activeColors,
  customColors,
  customColorInput,
  showCustomColorInput,
  customColorInputError,
  customColorPickerValue,
  canAddCustomColor,
  MAX_COLORS,
  onPaletteChange,
  onColorSelection,
  onAddCustomColor,
  onRemoveCustomColor,
  onCustomColorInputChange,
  onToggleCustomColorInput,
  onResetColors,
  onSelectAllColors,
}: ColorSelectionPanelProps) {
  return (
    <div className="lg:col-span-2 space-y-8 self-start">
      <div className="flex items-start md:items-center justify-between flex-col md:flex-row">
        <h2 className="text-lg font-semibold text-slate-800 mb-4 md:mb-0 ">
          Color Selection ({activeColors.length}/{MAX_COLORS})
        </h2>

        <div className="flex gap-2">
          <button
            onClick={onToggleCustomColorInput}
            aria-expanded={showCustomColorInput}
            className={`text-xs px-3 py-1 border rounded-lg flex items-center gap-1 transition-colors ${
              showCustomColorInput
                ? "bg-slate-900 text-white border-slate-900"
                : "border-slate-300 bg-white hover:bg-slate-50 text-slate-700"
            }`}
            title={
              showCustomColorInput ? "Hide custom colors" : "Add custom colors"
            }
          >
            <Plus
              className={`w-3 h-3 transition-transform ${
                showCustomColorInput ? "rotate-45" : ""
              }`}
            />
            Custom
          </button>
          <button
            onClick={onSelectAllColors}
            className="text-xs text-black px-3 py-1 border border-slate-300 rounded-lg bg-white hover:bg-slate-50 flex items-center gap-1"
            title="Select all available colors"
          >
            <Palette className="w-3 h-3" /> Select All
          </button>
          <button
            onClick={onResetColors}
            className="text-xs text-black px-3 py-1 border border-slate-300 rounded-lg bg-white hover:bg-slate-50 flex items-center gap-1"
            title="Reset to default colors and clear custom colors"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      {/* Palette Selection */}
      <div>
        <select
          aria-label="Color palette"
          value={selectedPalette}
          onChange={(e) => onPaletteChange(e.target.value)}
          className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
        >
          {Object.entries(colorPalettes).map(([key, palette]) => (
            <option key={key} value={key}>
              {palette.name}
            </option>
          ))}
        </select>
      </div>

      {/* Palette Colors */}
      <div>
        <h3 className="text-sm font-medium text-slate-700 mb-3">
          Palette Colors
        </h3>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
          {Object.entries(colorPalettes[selectedPalette].colors).map(
            ([name, colorHex]) => {
              const isSelected = activeColors.includes(colorHex);
              return (
                <div key={name} className="text-center">
                  <button
                    onClick={() => onColorSelection(colorHex)}
                    aria-label={`${name} ${colorHex}`}
                    aria-pressed={isSelected}
                    className={`w-12 h-12 rounded-lg border-2 transition-all relative ${
                      isSelected
                        ? "border-slate-900 ring-2 ring-slate-900/20 ring-offset-2"
                        : "border-slate-200 hover:border-slate-400 hover:ring-2 hover:ring-slate-400/20 hover:ring-offset-2"
                    }`}
                    style={{ backgroundColor: colorHex }}
                    title={colorHex}
                    disabled={!isSelected && activeColors.length >= MAX_COLORS}
                  >
                    {isSelected && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-slate-800 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full" />
                      </div>
                    )}
                  </button>
                  <div className="mt-2 text-xs text-slate-600 font-medium capitalize">
                    {name}
                  </div>
                </div>
              );
            },
          )}
        </div>
      </div>

      {/* Tips Section */}
      <div className="px-1">
        <div className="text-xs text-slate-600 leading-relaxed">
          <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
            <li>
              Adjust the strength slider to find the perfect balance between
              original and colorized tones.
            </li>
            <li>
              Disable &quot;Preserve Edges&quot; in advanced settings for more
              widespread coloring.
            </li>
          </ul>
          <span className="block mt-4 text-xs text-slate-500">
            Don&apos;t see your favorite palette? Create a pull request on{" "}
            <a
              href="https://github.com/nathanhoulamy/wallrice"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-slate-800 hover:text-slate-950 transition-colors"
              style={{
                textDecorationColor:
                  colorPalettes[selectedPalette].colors.primary,
              }}
            >
              GitHub
            </a>{" "}
            to add your color scheme!
          </span>
        </div>
      </div>

      {/* Custom Color Input - Only show when toggled */}
      {showCustomColorInput && (
        <div className="bg-slate-50/50 border border-slate-200 rounded-lg p-3">
          <div className="flex gap-2">
            <input
              type="color"
              aria-label="Pick a custom color"
              value={customColorPickerValue}
              onChange={(e) => onCustomColorInputChange(e.target.value)}
              className="w-8 h-8 border border-slate-300 rounded cursor-pointer"
            />
            <input
              type="text"
              value={customColorInput}
              onChange={(e) => onCustomColorInputChange(e.target.value)}
              placeholder="#ffffff"
              aria-label="Custom color hex value"
              aria-invalid={!!customColorInputError}
              className="flex-1 bg-white border border-slate-300 rounded px-2 py-1 text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-transparent font-mono text-sm"
            />
            <button
              onClick={onAddCustomColor}
              disabled={!canAddCustomColor}
              className="bg-slate-900 hover:bg-slate-800 text-white px-2 py-1 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Add
            </button>
          </div>
          {customColorInputError && (
            <p role="alert" className="mt-2 text-sm text-red-600">
              {customColorInputError}
            </p>
          )}
        </div>
      )}

      {/* Custom Colors */}
      {customColors.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-700 mb-3">
            Custom Colors
          </h3>
          <div className="grid grid-cols-6 sm:grid-cols-8 gap-3">
            {customColors.map((color) => {
              const isSelected = activeColors.includes(color);
              return (
                <div key={color} className="text-center relative">
                  <button
                    onClick={() => onColorSelection(color)}
                    aria-label={`Custom color ${color}`}
                    aria-pressed={isSelected}
                    className={`w-12 h-12 rounded-lg border-2 transition-all relative ${
                      isSelected
                        ? "border-slate-900 ring-2 ring-slate-900/20 ring-offset-2"
                        : "border-slate-200 hover:border-slate-400 hover:ring-2 hover:ring-slate-400/20 hover:ring-offset-2"
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                    disabled={!isSelected && activeColors.length >= MAX_COLORS}
                  >
                    {isSelected && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-slate-800 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full" />
                      </div>
                    )}
                  </button>
                  <button
                    onClick={() => onRemoveCustomColor(color)}
                    aria-label={`Remove custom color ${color}`}
                    title="Remove"
                    className="absolute -top-2 -left-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs transition-colors z-10"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <div className="mt-2 text-xs text-slate-600 font-medium">
                    {color.substring(0, 7)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
