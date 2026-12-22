import { Columns2, Download, Eye, EyeOff, LoaderCircle } from "lucide-react";
import type { ExportFormat } from "../lib/imageColorizer";
import type { OSMode } from "../lib/reducers";

interface PreviewToolbarProps {
  // A portrait wallpaper is previewed on a phone, where the desktop systems do
  // not apply.
  isPortrait: boolean;
  osMode: OSMode;
  desktopUiHidden: boolean;
  compare: boolean;
  canDownload: boolean;
  isExporting: boolean;
  exportFormat: ExportFormat;
  onExportFormatChange: (format: ExportFormat) => void;
  onOSChange: (osMode: OSMode) => void;
  onToggleDesktopUi: () => void;
  onToggleCompare: () => void;
  onDownload: () => void;
}

const systems: Array<{ value: OSMode; label: string }> = [
  { value: "macos", label: "macOS" },
  { value: "linux", label: "Linux" },
  { value: "windows11", label: "Windows 11" },
];

const toggleClass = (active: boolean) =>
  `flex h-9 items-center gap-2 rounded-md border px-3 text-sm transition-colors ${
    active
      ? "border-fg bg-fg text-bg"
      : "border-line text-muted hover:border-muted hover:text-fg"
  }`;

export function PreviewToolbar({
  isPortrait,
  osMode,
  desktopUiHidden,
  compare,
  canDownload,
  isExporting,
  exportFormat,
  onExportFormatChange,
  onOSChange,
  onToggleDesktopUi,
  onToggleCompare,
  onDownload,
}: PreviewToolbarProps) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {/* The desktop mock is hidden on small screens, so are its controls. */}
      <div
        role="group"
        aria-label="Preview operating system"
        className={`hidden h-9 items-center rounded-md border border-line p-0.5 ${
          isPortrait ? "" : "md:flex"
        }`}
      >
        {systems.map((system) => (
          <button
            key={system.value}
            onClick={() => onOSChange(system.value)}
            aria-pressed={osMode === system.value}
            className={`flex h-full items-center rounded px-3 text-sm transition-colors ${
              osMode === system.value
                ? "bg-panel text-fg"
                : "text-muted hover:text-fg"
            }`}
          >
            {system.label}
          </button>
        ))}
      </div>
      <button
        onClick={onToggleDesktopUi}
        aria-pressed={!desktopUiHidden}
        disabled={compare}
        className={`hidden md:flex disabled:opacity-40 ${toggleClass(false)}`}
      >
        {desktopUiHidden ? (
          <EyeOff className="h-4 w-4" />
        ) : (
          <Eye className="h-4 w-4" />
        )}
        {isPortrait ? "Lock screen" : "Desktop"}
      </button>
      <button
        onClick={onToggleCompare}
        aria-pressed={compare}
        className={toggleClass(compare)}
      >
        <Columns2 className="h-4 w-4" />
        Compare
      </button>

      <select
        aria-label="Download format"
        value={exportFormat}
        onChange={(e) => onExportFormatChange(e.target.value as ExportFormat)}
        className="ml-auto h-9 rounded-md border border-line bg-bg px-2 text-sm text-fg"
      >
        <option value="png">PNG</option>
        <option value="jpeg">JPEG</option>
      </select>
      <button
        onClick={onDownload}
        disabled={!canDownload}
        className="flex h-9 items-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isExporting ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Rendering...
          </>
        ) : (
          <>
            <Download className="h-4 w-4" />
            Download
          </>
        )}
      </button>
    </div>
  );
}
