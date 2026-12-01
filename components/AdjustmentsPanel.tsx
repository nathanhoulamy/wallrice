import type React from "react";
import { ChevronDown } from "lucide-react";
import type { ColorizeMode, ColorizeOptions } from "../lib/imageColorizer";

interface AdjustmentsPanelProps {
  options: ColorizeOptions;
  showAdvancedSettings: boolean;
  onToggleAdvancedSettings: () => void;
  onUpdateOptions: (changes: Partial<ColorizeOptions>) => void;
  onResetOptions: () => void;
}

const colorizeModes: Array<{
  value: ColorizeMode;
  label: string;
  description: string;
}> = [
  {
    value: "toneMap",
    label: "Tone Map",
    description: "Keeps the image's lightness and maps tones through the palette.",
  },
  {
    value: "paletteMap",
    label: "Palette Map",
    description: "Softly blends each area toward the nearest selected colors.",
  },
  {
    value: "moodMatch",
    label: "Mood Match",
    description: "Remaps the image's lightness range into the palette's range.",
  },
];

function Slider({
  id,
  label,
  valueLabel,
  ...inputProps
}: {
  id: string;
  label: string;
  valueLabel: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <label htmlFor={id}>{label}</label>
        <span className="tabular-nums text-muted">{valueLabel}</span>
      </div>
      <input
        id={id}
        type="range"
        className="block w-full accent-accent"
        {...inputProps}
      />
    </div>
  );
}

export function AdjustmentsPanel({
  options,
  showAdvancedSettings,
  onToggleAdvancedSettings,
  onUpdateOptions,
  onResetOptions,
}: AdjustmentsPanelProps) {
  const selectedMode = colorizeModes.find((mode) => mode.value === options.mode);

  return (
    <section className="space-y-5 py-5">
      <div>
        <h2 id="colorize-mode-label" className="mb-3 text-sm font-semibold">
          Mode
        </h2>
        <div
          role="group"
          aria-labelledby="colorize-mode-label"
          className="grid grid-cols-3 rounded-md border border-line p-0.5"
        >
          {colorizeModes.map((mode) => (
            <button
              key={mode.value}
              onClick={() => onUpdateOptions({ mode: mode.value })}
              aria-pressed={options.mode === mode.value}
              className={`h-8 rounded text-xs font-medium transition-colors ${
                options.mode === mode.value
                  ? "bg-fg text-bg"
                  : "text-muted hover:text-fg"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">{selectedMode?.description}</p>
      </div>

      <Slider
        id="option-strength"
        label="Strength"
        valueLabel={`${Math.round(options.strength * 100)}%`}
        min="0"
        max="1"
        step="0.05"
        value={options.strength}
        onChange={(e) =>
          onUpdateOptions({ strength: parseFloat(e.target.value) })
        }
      />

      <div>
        <button
          onClick={onToggleAdvancedSettings}
          aria-expanded={showAdvancedSettings}
          className="flex w-full items-center justify-between text-sm text-muted hover:text-fg"
        >
          More adjustments
          <ChevronDown
            className={`h-4 w-4 transition-transform ${
              showAdvancedSettings ? "rotate-180" : ""
            }`}
          />
        </button>

        {showAdvancedSettings && (
          <div className="mt-4 space-y-4">
            <Slider
              id="option-saturation"
              label="Saturation"
              valueLabel={`${Math.round(options.saturation * 100)}%`}
              min="0"
              max="2"
              step="0.05"
              value={options.saturation}
              onChange={(e) =>
                onUpdateOptions({ saturation: parseFloat(e.target.value) })
              }
            />
            <Slider
              id="option-contrast"
              label="Contrast"
              valueLabel={`${Math.round(options.contrast * 100)}%`}
              min="0"
              max="2"
              step="0.05"
              value={options.contrast}
              onChange={(e) =>
                onUpdateOptions({ contrast: parseFloat(e.target.value) })
              }
            />
            <Slider
              id="option-brightness"
              label="Brightness"
              valueLabel={`${options.brightness > 0 ? "+" : ""}${options.brightness}`}
              min="-100"
              max="100"
              step="5"
              value={options.brightness}
              onChange={(e) =>
                onUpdateOptions({ brightness: parseInt(e.target.value) })
              }
            />
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={options.preserveEdges}
                onChange={(e) =>
                  onUpdateOptions({ preserveEdges: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 accent-accent"
              />
              <span>
                Preserve edges
                <span className="block text-xs text-muted">
                  Reduces color bleeding across object boundaries.
                </span>
              </span>
            </label>
            <button
              onClick={onResetOptions}
              className="text-xs text-muted underline underline-offset-4 hover:text-fg"
            >
              Reset adjustments
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
