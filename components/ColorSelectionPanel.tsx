import { Check, Plus, X } from "lucide-react";
import { colorPalettes, inkOn } from "../lib/colorPalettes";

interface ColorSelectionPanelProps {
  selectedPalette: string;
  activeColors: string[];
  customColors: string[];
  customColorInput: string;
  showCustomColorInput: boolean;
  customColorInputError: string | null;
  customColorPickerValue: string;
  canAddCustomColor: boolean;
  onPaletteChange: (palette: string) => void;
  onColorSelection: (colorHex: string) => void;
  onAddCustomColor: () => void;
  onRemoveCustomColor: (color: string) => void;
  onCustomColorInputChange: (color: string) => void;
  onToggleCustomColorInput: () => void;
  onResetColors: () => void;
  onSelectAllColors: () => void;
}

const textButtonClass =
  "text-xs text-muted underline underline-offset-4 hover:text-fg";

function Swatch({
  color,
  label,
  isSelected,
  onClick,
}: {
  color: string;
  label: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={isSelected}
      title={label}
      className={`flex h-9 w-9 items-center justify-center rounded-md ${
        isSelected
          ? "ring-2 ring-fg ring-offset-2 ring-offset-bg"
          : "ring-1 ring-line hover:ring-muted"
      }`}
      style={{ backgroundColor: color, color: inkOn(color) }}
    >
      {isSelected && <Check className="h-4 w-4" strokeWidth={3} />}
    </button>
  );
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
    <>
      <section className="py-5">
        <h2 className="mb-3 text-sm font-semibold">Palette</h2>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(colorPalettes).map(([key, palette]) => {
            const isSelected = key === selectedPalette;

            return (
              <button
                key={key}
                onClick={() => onPaletteChange(key)}
                aria-pressed={isSelected}
                className={`rounded-md border p-2 text-left transition-colors ${
                  isSelected
                    ? "border-fg bg-panel"
                    : "border-line hover:border-muted"
                }`}
              >
                <span className="flex h-3 overflow-hidden rounded-sm ring-1 ring-line">
                  {Object.values(palette.colors).map((color, index) => (
                    <span
                      key={index}
                      className="flex-1"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </span>
                <span
                  className={`mt-1.5 block truncate text-xs ${
                    isSelected ? "text-fg" : "text-muted"
                  }`}
                >
                  {palette.name}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted">
          Missing yours?{" "}
          <a
            href="https://github.com/nathanhoulamy/wallrice"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-fg"
          >
            Add it on GitHub
          </a>
          .
        </p>
      </section>

      <section className="py-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold">
            Colors in use{" "}
            <span className="font-normal text-muted">
              {activeColors.length}
            </span>
          </h2>
          <div className="flex gap-3">
            <button onClick={onSelectAllColors} className={textButtonClass}>
              All
            </button>
            <button
              onClick={onResetColors}
              className={textButtonClass}
              title="Select every palette color and clear custom colors"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {Object.entries(colorPalettes[selectedPalette].colors).map(
            ([name, color]) => (
              <Swatch
                key={name}
                color={color}
                label={`${name} ${color}`}
                isSelected={activeColors.includes(color)}
                onClick={() => onColorSelection(color)}
              />
            )
          )}
          {customColors.map((color) => (
            <span key={color} className="relative">
              <Swatch
                color={color}
                label={`Custom color ${color}`}
                isSelected={activeColors.includes(color)}
                onClick={() => onColorSelection(color)}
              />
              <button
                onClick={() => onRemoveCustomColor(color)}
                aria-label={`Remove custom color ${color}`}
                title="Remove"
                className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-fg text-bg"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          <button
            onClick={onToggleCustomColorInput}
            aria-expanded={showCustomColorInput}
            aria-label="Add a custom color"
            title="Add a custom color"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-dashed border-muted/60 text-muted hover:border-fg hover:text-fg"
          >
            <Plus
              className={`h-4 w-4 transition-transform ${
                showCustomColorInput ? "rotate-45" : ""
              }`}
            />
          </button>
        </div>

        {activeColors.length === 0 && (
          <p className="mt-3 text-xs text-muted">
            Pick at least one color to recolor the wallpaper.
          </p>
        )}

        {showCustomColorInput && (
          <div className="mt-4">
            <div className="flex gap-2">
              <input
                type="color"
                aria-label="Pick a custom color"
                value={customColorPickerValue}
                onChange={(e) => onCustomColorInputChange(e.target.value)}
                className="h-9 w-9 cursor-pointer rounded-md border border-line bg-transparent"
              />
              <input
                type="text"
                value={customColorInput}
                onChange={(e) => onCustomColorInputChange(e.target.value)}
                placeholder="#ffffff"
                aria-label="Custom color hex value"
                aria-invalid={!!customColorInputError}
                className="h-9 min-w-0 flex-1 rounded-md border border-line bg-transparent px-3 font-mono text-sm"
              />
              <button
                onClick={onAddCustomColor}
                disabled={!canAddCustomColor}
                className="h-9 rounded-md bg-fg px-4 text-sm text-bg disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add
              </button>
            </div>
            {customColorInputError && (
              <p role="alert" className="mt-2 text-xs">
                {customColorInputError}
              </p>
            )}
          </div>
        )}
      </section>
    </>
  );
}
