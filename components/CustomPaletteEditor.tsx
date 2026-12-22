import { useState } from "react";
import { Plus } from "lucide-react";
import {
  PALETTE_COLOR_ROLES,
  type CustomPaletteColors,
  type PaletteColorRole,
} from "../lib/colorPalettes";

const ROLE_LABELS: Record<PaletteColorRole, string> = {
  background: "Background",
  foreground: "Foreground",
  primary: "Primary",
  secondary: "Secondary",
  accent: "Accent",
  muted: "Muted",
};

const HEX_COLOR_PATTERN = /^#?[0-9a-f]{6}$/i;

const normalizeHex = (text: string) => {
  const trimmed = text.trim().toLowerCase();

  return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
};

function ColorField({
  role,
  label,
  value,
  onChange,
}: {
  role: PaletteColorRole;
  label: string;
  // Undefined until the user fills this field in.
  value: string | undefined;
  onChange: (color: string) => void;
}) {
  const id = `custom-palette-${role}`;
  // While typing, the field shows its own draft; otherwise it shows the
  // filled-in value, or stays empty with a placeholder.
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <div className="flex items-center gap-2">
      {/* Empty fields show a neutral dashed picker instead of a fake color. */}
      <span
        className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-md border focus-within:border-fg ${
          value ? "border-line" : "border-dashed border-muted/60"
        }`}
        style={value ? { backgroundColor: value } : undefined}
      >
        <input
          type="color"
          // Unset fields are hidden; start their picker at black so choosing
          // the fallback color still fires a change event.
          value={value ?? "#000000"}
          aria-label={`${label} color`}
          onChange={(event) => onChange(event.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
        {!value && (
          <Plus
            className="pointer-events-none h-3.5 w-3.5 text-muted"
            aria-hidden="true"
          />
        )}
      </span>
      <label htmlFor={id} className="w-20 shrink-0 text-xs text-muted">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={draft ?? value ?? ""}
        spellCheck={false}
        autoComplete="off"
        placeholder="#rrggbb"
        onChange={(event) => {
          const next = event.target.value;

          setDraft(next);

          if (HEX_COLOR_PATTERN.test(next.trim())) {
            onChange(normalizeHex(next));
          }
        }}
        // An incomplete or invalid value snaps back to the last valid color,
        // or to an empty field when this role has not been filled in yet.
        onBlur={() => setDraft(null)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        className="h-8 min-w-0 flex-1 rounded-md border border-line bg-transparent px-2 font-mono text-xs"
      />
    </div>
  );
}

interface CustomPaletteEditorProps {
  colors: CustomPaletteColors;
  onChangeColor: (role: PaletteColorRole, color: string) => void;
}

export function CustomPaletteEditor({
  colors,
  onChangeColor,
}: CustomPaletteEditorProps) {
  return (
    <div className="mt-3 rounded-md border border-line bg-panel p-3">
      <p className="mb-2 text-xs text-muted">
        Pick your own six colors. Background and foreground also style the
        page.
      </p>
      <div className="space-y-1.5">
        {PALETTE_COLOR_ROLES.map((role) => (
          <ColorField
            key={role}
            role={role}
            label={ROLE_LABELS[role]}
            value={colors[role]}
            onChange={(color) => onChangeColor(role, color)}
          />
        ))}
      </div>
    </div>
  );
}
