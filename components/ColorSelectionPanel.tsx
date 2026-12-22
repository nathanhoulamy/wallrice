import { Check, Plus, X } from "lucide-react";
import {
  colorPalettes,
  CUSTOM_PALETTE,
  inkOn,
  PALETTE_COLOR_ROLES,
  paletteFamilies,
  type CustomPaletteColors,
  type PaletteColorRole,
  type PaletteColors,
} from "../lib/colorPalettes";
import { CustomPaletteEditor } from "./CustomPaletteEditor";

interface ColorSelectionPanelProps {
  selectedPalette: string;
  selectedColors: PaletteColors;
  customPalette: CustomPaletteColors | null;
  isCustomPalette: boolean;
  activeColors: string[];
  customColors: string[];
  customColorInput: string;
  showCustomColorInput: boolean;
  customColorInputError: string | null;
  customColorPickerValue: string;
  canAddCustomColor: boolean;
  onPaletteChange: (palette: string) => void;
  onCustomPaletteColorChange: (role: PaletteColorRole, color: string) => void;
  onColorSelection: (colorHex: string) => void;
  onAddCustomColor: () => void;
  onRemoveCustomColor: (color: string) => void;
  onCustomColorInputChange: (color: string) => void;
  onToggleCustomColorInput: () => void;
  // Which quick selection, if any, matches the colors in use.
  usesSuggestedColors: boolean;
  usesAllColors: boolean;
  onSelectDefaultColors: () => void;
  onSelectAllColors: () => void;
}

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
      className={`flex h-7 w-7 items-center justify-center rounded ${
        isSelected
          ? "ring-2 ring-fg ring-offset-2 ring-offset-bg"
          : "ring-1 ring-line hover:ring-muted"
      }`}
      style={{ backgroundColor: color, color: inkOn(color) }}
    >
      {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
    </button>
  );
}

export function ColorSelectionPanel({
  selectedPalette,
  selectedColors,
  customPalette,
  isCustomPalette,
  activeColors,
  customColors,
  customColorInput,
  showCustomColorInput,
  customColorInputError,
  customColorPickerValue,
  canAddCustomColor,
  onPaletteChange,
  onCustomPaletteColorChange,
  onColorSelection,
  onAddCustomColor,
  onRemoveCustomColor,
  onCustomColorInputChange,
  onToggleCustomColorInput,
  usesSuggestedColors,
  usesAllColors,
  onSelectDefaultColors,
  onSelectAllColors,
}: ColorSelectionPanelProps) {
  const selected = isCustomPalette ? null : colorPalettes[selectedPalette];
  const variants = selected
    ? paletteFamilies.find(({ name }) => name === selected.family)?.keys ?? []
    : [];
  // Only real custom colors preview in the tile; the placeholder gradient
  // stays until the first field is filled in, before and after selecting it.
  const filledCustomColors = customPalette
    ? PALETTE_COLOR_ROLES.map((role) => customPalette[role]).filter(
        (color): color is string => Boolean(color)
      )
    : [];

  return (
    <>
      <section className="py-5">
        <h2 className="mb-3 text-sm font-semibold">Palette</h2>
        <div className="grid grid-cols-3 gap-2">
          {paletteFamilies.map(({ name, keys }) => {
            const isSelected = selected?.family === name;
            // A theme's tile shows the variant in use, or its first one.
            const shown =
              selected && isSelected ? selected : colorPalettes[keys[0]];

            return (
              <button
                key={name}
                onClick={() => {
                  if (!isSelected) onPaletteChange(keys[0]);
                }}
                aria-pressed={isSelected}
                className={`rounded-md border p-2 text-left transition-colors ${
                  isSelected
                    ? "border-fg bg-panel"
                    : "border-line hover:border-muted"
                }`}
              >
                <span className="flex h-3 overflow-hidden rounded-sm ring-1 ring-line">
                  {Object.values(shown.colors).map((color, index) => (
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
                  {name}
                </span>
              </button>
            );
          })}
          <button
            onClick={() => {
              if (!isCustomPalette) onPaletteChange(CUSTOM_PALETTE);
            }}
            aria-pressed={isCustomPalette}
            className={`rounded-md border p-2 text-left transition-colors ${
              isCustomPalette
                ? "border-fg bg-panel"
                : "border-line hover:border-muted"
            }`}
          >
            <span className="flex h-3 overflow-hidden rounded-sm ring-1 ring-line">
              {filledCustomColors.length > 0 ? (
                filledCustomColors.map((color, index) => (
                  <span
                    key={index}
                    className="flex-1"
                    style={{ backgroundColor: color }}
                  />
                ))
              ) : (
                <span
                  className="h-full flex-1"
                  style={{
                    background:
                      "linear-gradient(90deg, #ef4444, #eab308, #22c55e, #3b82f6, #a855f7)",
                  }}
                />
              )}
            </span>
            <span
              className={`mt-1.5 block truncate text-xs ${
                isCustomPalette ? "text-fg" : "text-muted"
              }`}
            >
              Custom
            </span>
          </button>
        </div>

        {isCustomPalette ? (
          <CustomPaletteEditor
            colors={customPalette ?? {}}
            onChangeColor={onCustomPaletteColorChange}
          />
        ) : (
          variants.length > 1 && (
            <div
              role="group"
              aria-label={`${selected?.family} variant`}
              className="mt-3 flex rounded-md border border-line p-0.5"
            >
              {variants.map((key) => (
                <button
                  key={key}
                  onClick={() => onPaletteChange(key)}
                  aria-pressed={key === selectedPalette}
                  className={`h-8 flex-1 rounded text-xs font-medium transition-colors ${
                    key === selectedPalette
                      ? "bg-fg text-bg"
                      : "text-muted hover:text-fg"
                  }`}
                >
                  {colorPalettes[key].variant}
                </button>
              ))}
            </div>
          )
        )}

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
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">
            Colors in use{" "}
            <span className="font-normal text-muted">
              {activeColors.length}
            </span>
          </h2>
          {/* Highlighted when it matches the colors in use: both in Poster,
              which suggests all six, and neither after a change by hand. */}
          <div
            role="group"
            aria-label="Quick color selection"
            className="flex rounded-md border border-line p-0.5"
          >
            {(
              [
                ["Default", "The suggested colors for this mode", usesSuggestedColors, onSelectDefaultColors],
                ["All", "All six of the theme's colors", usesAllColors, onSelectAllColors],
              ] as const
            ).map(([label, title, isActive, onClick]) => (
              <button
                key={label}
                onClick={onClick}
                aria-pressed={isActive}
                title={title}
                className={`h-6 rounded px-2.5 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-fg text-bg"
                    : "text-muted hover:text-fg"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {PALETTE_COLOR_ROLES.map((role) => {
            const color = selectedColors[role];

            return (
              <Swatch
                key={role}
                color={color}
                label={`${role} ${color}`}
                isSelected={activeColors.includes(color)}
                onClick={() => onColorSelection(color)}
              />
            );
          })}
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
                className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-fg text-bg"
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
            className="flex h-7 w-7 items-center justify-center rounded border border-dashed border-muted/60 text-muted hover:border-fg hover:text-fg"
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
            <p className="mt-2 text-xs text-muted">
              Have a whole palette? Paste its hex codes anywhere on the page.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
