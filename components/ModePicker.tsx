import type { ColorizeMode } from "../lib/imageColorizer";

interface ModePickerProps {
  mode: ColorizeMode;
  // Small renders of the current wallpaper in each mode.
  thumbnails: Partial<Record<ColorizeMode, string>>;
  onChange: (mode: ColorizeMode) => void;
  className?: string;
}

const modes: Array<{ value: ColorizeMode; label: string; description: string }> =
  [
    {
      value: "paletteMap",
      label: "Palette Map",
      description: "Each area shifts to its nearest color. Most natural.",
    },
    {
      value: "toneMap",
      label: "Tone Map",
      description: "Lightness picks the color. Best with two or three colors.",
    },
    {
      value: "moodMatch",
      label: "Mood Match",
      description: "Tone Map, kept within the palette's light and dark.",
    },
  ];

export function ModePicker({
  mode,
  thumbnails,
  onChange,
  className = "",
}: ModePickerProps) {
  return (
    <div
      role="group"
      aria-label="Colorization mode"
      className={`grid grid-cols-3 gap-3 ${className}`}
    >
      {modes.map(({ value, label, description }) => {
        const isSelected = mode === value;

        return (
          <button
            key={value}
            onClick={() => onChange(value)}
            aria-pressed={isSelected}
            className={`flex flex-col justify-start overflow-hidden rounded-md border text-left transition-colors ${
              isSelected ? "border-fg bg-panel" : "border-line hover:border-muted"
            }`}
          >
            <span
              className="block h-16 w-full shrink-0 bg-panel bg-cover bg-center lg:h-24"
              style={{
                backgroundImage: thumbnails[value]
                  ? `url(${thumbnails[value]})`
                  : undefined,
              }}
            />
            <span className="block px-2.5 py-2">
              <span
                className={`block text-sm font-medium ${
                  isSelected ? "text-fg" : "text-muted"
                }`}
              >
                {label}
              </span>
              <span className="hidden text-xs text-muted lg:block">
                {description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
