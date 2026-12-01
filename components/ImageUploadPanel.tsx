import type React from "react";
import { useRef, useState } from "react";
import { Upload, Download, LoaderCircle, RotateCcw, Settings } from "lucide-react";
import { colorPalettes } from "../lib/colorPalettes";
import {
  getConstrainedDimensions,
  type ColorizeMode,
  type ColorizeOptions,
} from "../lib/imageColorizer";

interface ImageUploadPanelProps {
  selectedFile: File | null;
  imageSize: { width: number; height: number } | null;
  selectedPalette: string;
  hasColors: boolean;
  isExporting: boolean;
  fullResolution: boolean;
  errorMessage: string | null;
  showAdvancedSettings: boolean;
  options: ColorizeOptions;
  onFileSelect: (file: File | null) => void;
  onDownloadImage: () => void;
  onStartOver: () => void;
  onFullResolutionChange: (enabled: boolean) => void;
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

const secondaryButtonClass =
  "w-full bg-white justify-center hover:bg-slate-50 text-slate-700 font-medium border border-slate-200 px-6 py-3 rounded-lg text-base flex items-center gap-2 whitespace-nowrap transition-colors";
const sliderClass =
  "w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer";

function Slider({
  id,
  label,
  valueLabel,
  labelClass = "text-sm text-slate-600",
  ...inputProps
}: {
  id: string;
  label: string;
  valueLabel: string;
  labelClass?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        <span className="text-sm text-slate-500">{valueLabel}</span>
      </div>
      <input id={id} type="range" className={sliderClass} {...inputProps} />
    </div>
  );
}

export function ImageUploadPanel({
  selectedFile,
  imageSize,
  selectedPalette,
  hasColors,
  isExporting,
  fullResolution,
  errorMessage,
  showAdvancedSettings,
  options,
  onFileSelect,
  onDownloadImage,
  onStartOver,
  onFullResolutionChange,
  onToggleAdvancedSettings,
  onUpdateOptions,
  onResetOptions,
}: ImageUploadPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEvent = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    handleDragEvent(e);

    // Moving onto a child element also fires dragleave; ignore those.
    if (!dropZoneRef.current?.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    handleDragEvent(e);
    setIsDragging(false);
    // The controller validates the file and reports a problem to the user.
    onFileSelect(e.dataTransfer.files?.[0] ?? null);
  };

  const handleStartOver = () => {
    onStartOver();

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const canDownload = !!selectedFile && hasColors && !isExporting;
  const exportSize = imageSize
    ? getConstrainedDimensions(imageSize.width, imageSize.height)
    : null;
  const palette = colorPalettes[selectedPalette].colors;
  const selectedMode = colorizeModes.find((mode) => mode.value === options.mode);

  return (
    <div className="space-y-6 self-start">
      <div>
        <h2 className="text-lg font-semibold text-slate-800 mb-3 block">
          Image Upload
        </h2>
        <div
          ref={dropZoneRef}
          className={`w-full h-16 border-2 border-dashed transition-all flex items-center gap-3 rounded-lg text-lg font-medium px-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
            isDragging
              ? "border-blue-500 bg-blue-50 text-blue-700"
              : "border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-700"
          }`}
          onClick={() => fileInputRef.current?.click()}
          onDragEnter={(e) => {
            handleDragEvent(e);
            setIsDragging(true);
          }}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragEvent}
          onDrop={handleDrop}
          tabIndex={0}
          role="button"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
        >
          <Upload className="w-6 h-6 mr-3" />
          <span className="truncate flex-1 text-sm text-left">
            {isDragging
              ? "Drop image here..."
              : selectedFile
              ? selectedFile.name
              : "Click or drag image to upload"}
          </span>
          <span className="ml-auto text-slate-500 text-base font-normal">
            {selectedFile && !isDragging ? "Change" : ""}
          </span>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => onFileSelect(e.target.files?.[0] ?? null)}
          className="hidden"
        />

        {errorMessage && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          >
            {errorMessage}
          </p>
        )}

        {exportSize?.isConstrained && imageSize && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-3">
            <p className="text-sm text-amber-900">
              Large image ({imageSize.width} x {imageSize.height}).
              {fullResolution
                ? " The download will keep the original size."
                : ` The download will be resized to ${exportSize.width} x ${exportSize.height}.`}
            </p>
            <label className="flex items-start gap-3 text-sm text-amber-950">
              <input
                type="checkbox"
                checked={fullResolution}
                onChange={(event) =>
                  onFullResolutionChange(event.target.checked)
                }
                className="mt-0.5 h-4 w-4 rounded border-amber-300 text-amber-700 focus:ring-amber-500"
              />
              <span>
                Download at full resolution
                <span className="block text-xs text-amber-800">
                  Rendering can take a while on very large images.
                </span>
              </span>
            </label>
          </div>
        )}

        <div className="flex gap-3 flex-col pt-4">
          <button
            onClick={onDownloadImage}
            disabled={!canDownload}
            className="flex-1 text-white font-medium py-3 px-6 rounded-lg text-base flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
            style={{
              backgroundColor: canDownload ? palette.primary : palette.muted,
            }}
          >
            {isExporting ? (
              <>
                <LoaderCircle className="w-4 h-4 animate-spin" />
                Rendering...
              </>
            ) : !selectedFile ? (
              "Upload an image first"
            ) : !hasColors ? (
              "Select at least one color"
            ) : (
              <>
                <Download className="w-4 h-4" />
                Download
              </>
            )}
          </button>

          {selectedFile && !isExporting && (
            <button onClick={handleStartOver} className={secondaryButtonClass}>
              <RotateCcw className="w-4 h-4" />
              Start over
            </button>
          )}
        </div>

        <div className="pt-4 mt-4 border-t border-slate-200 space-y-4">
          <div className="space-y-2">
            <span
              id="colorize-mode-label"
              className="text-sm font-medium text-slate-700"
            >
              Mode
            </span>
            <div
              role="group"
              aria-labelledby="colorize-mode-label"
              className="grid grid-cols-3 rounded-lg border border-slate-200 bg-slate-100 p-1"
            >
              {colorizeModes.map((mode) => {
                const isSelected = options.mode === mode.value;

                return (
                  <button
                    key={mode.value}
                    type="button"
                    onClick={() => onUpdateOptions({ mode: mode.value })}
                    aria-pressed={isSelected}
                    className={`min-h-9 rounded-md px-2 text-xs font-medium transition-colors ${
                      isSelected
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500">{selectedMode?.description}</p>
          </div>

          <Slider
            id="option-strength"
            label="Colorization Strength"
            labelClass="text-sm font-medium text-slate-700"
            valueLabel={`${Math.round(options.strength * 100)}%`}
            min="0"
            max="1"
            step="0.05"
            value={options.strength}
            onChange={(e) =>
              onUpdateOptions({ strength: parseFloat(e.target.value) })
            }
          />
        </div>

        <div className="pt-4">
          <button
            onClick={onToggleAdvancedSettings}
            aria-expanded={showAdvancedSettings}
            className={`w-full flex items-center justify-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${
              showAdvancedSettings
                ? "bg-slate-900 text-white border-slate-900"
                : "border-slate-300 bg-white hover:bg-slate-50 text-slate-700"
            }`}
          >
            <Settings className="w-4 h-4" />
            Advanced Settings
          </button>
        </div>

        {showAdvancedSettings && (
          <div className="space-y-4 pt-4 border-t border-slate-200 mt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                Colorization Settings
              </span>
              <button
                onClick={onResetOptions}
                className="text-xs text-slate-600 hover:text-slate-800 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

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

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="option-preserveEdges"
                  className="text-sm text-slate-600"
                >
                  Preserve Edges
                </label>
                <input
                  id="option-preserveEdges"
                  type="checkbox"
                  checked={options.preserveEdges}
                  onChange={(e) =>
                    onUpdateOptions({ preserveEdges: e.target.checked })
                  }
                  className="w-4 h-4 text-slate-900 focus:ring-slate-900 border-slate-300 rounded"
                />
              </div>
              <p className="text-xs text-slate-500">
                Reduces color bleeding across object boundaries
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
