import type React from "react";
import { useEffect, useRef, useState } from "react";
import {
  Upload,
  Download,
  Sparkles,
  RotateCcw,
  Settings,
  CheckCircle2,
} from "lucide-react";
import { colorPalettes } from "../lib/colorPalettes";
import {
  ColorizeOptions,
  ColorizeMode,
  ColorizeOptionValue,
  getConstrainedDimensions,
} from "../lib/imageColorizer";

interface ImageUploadPanelProps {
  selectedFile: File | null;
  processedImage: string | null;
  selectedPalette: string;
  isProcessing: boolean;
  canProcess: boolean;
  processFullResolution: boolean;
  errorMessage: string | null;
  showAdvancedSettings: boolean;
  colorizationOptions: ColorizeOptions;
  validationResult: {
    averageError: number;
    maxError: number;
    isAccurate: boolean;
  } | null;
  onFileSelect: (file: File | null) => void;
  onProcessImage: () => void;
  onDownloadImage: () => void;
  onStartOver: () => void;
  onProcessFullResolutionChange: (enabled: boolean) => void;
  onToggleAdvancedSettings: () => void;
  onUpdateOption: (
    key: keyof ColorizeOptions,
    value: ColorizeOptionValue
  ) => void;
  onResetOptions: () => void;
}

const colorizeModes: Array<{
  value: ColorizeMode;
  label: string;
  title: string;
}> = [
  {
    value: "toneMap",
    label: "Tone Map",
    title: "Preserve source lightness and map tones through the palette",
  },
  {
    value: "paletteMap",
    label: "Palette Map",
    title: "Softly blend toward the nearest selected palette colors",
  },
  {
    value: "moodMatch",
    label: "Mood Match",
    title: "Remap the image lightness range into the selected palette range",
  },
];

export function ImageUploadPanel({
  selectedFile,
  processedImage,
  selectedPalette,
  isProcessing,
  canProcess,
  processFullResolution,
  errorMessage,
  showAdvancedSettings,
  colorizationOptions,
  validationResult,
  onFileSelect,
  onProcessImage,
  onDownloadImage,
  onStartOver,
  onProcessFullResolutionChange,
  onToggleAdvancedSettings,
  onUpdateOption,
  onResetOptions,
}: ImageUploadPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [measuredImage, setMeasuredImage] = useState<{
    file: File;
    width: number;
    height: number;
  } | null>(null);
  // Ignore a measurement that belongs to a previously selected file.
  const selectedImageSize =
    measuredImage?.file === selectedFile ? measuredImage : null;

  const handleDragEvent = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    handleDragEvent(e);
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    handleDragEvent(e);

    // Only set isDragging to false if we're actually leaving the drop zone
    // (not just moving to a child element within it)
    const relatedTarget = e.relatedTarget as Node;
    if (!dropZoneRef.current?.contains(relatedTarget)) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    handleDragEvent(e);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    handleDragEvent(e);
    setIsDragging(false);

    // The controller validates the file and reports a problem to the user.
    onFileSelect(e.dataTransfer.files?.[0] ?? null);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onFileSelect(event.target.files?.[0] ?? null);
  };

  useEffect(() => {
    if (!selectedFile) {
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    const image = new Image();

    image.onload = () => {
      setMeasuredImage({
        file: selectedFile,
        width: image.naturalWidth || image.width,
        height: image.naturalHeight || image.height,
      });
      URL.revokeObjectURL(objectUrl);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
    };

    image.src = objectUrl;

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const handleStartOver = () => {
    onStartOver();
    setIsDragging(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const processButtonContent = isProcessing ? (
    <>
      <Sparkles className="w-4 h-4 animate-spin" />
      Processing...
    </>
  ) : !selectedFile ? (
    "Upload an image first"
  ) : !canProcess ? (
    "Select at least one color"
  ) : processedImage ? (
    <>
      <Sparkles className="w-4 h-4" />
      Update Colorization
    </>
  ) : (
    <>
      <Sparkles className="w-4 h-4" />
      Colorize
    </>
  );
  const processingSize = selectedImageSize
    ? getConstrainedDimensions(selectedImageSize.width, selectedImageSize.height)
    : null;
  const shouldShowResizeNotice = processingSize?.isConstrained;

  return (
    <div className="space-y-6 self-start">
      <div>
        <h2 className="text-lg font-semibold text-slate-800 mb-3 block">
          Image Upload
        </h2>
        <div className="space-y-4">
          <div
            ref={dropZoneRef}
            className={`w-full h-16 border-2 border-dashed transition-all flex items-center gap-3 rounded-lg text-lg font-medium px-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
              isDragging
                ? "border-blue-500 bg-blue-50 text-blue-700"
                : "border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-700"
            }`}
            onClick={() => fileInputRef.current?.click()}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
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
            onChange={handleInputChange}
            className="hidden"
          />
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          >
            {errorMessage}
          </p>
        )}

        {shouldShowResizeNotice && selectedImageSize && processingSize && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-3">
            <p className="text-sm text-amber-900">
              Large image detected ({selectedImageSize.width} x{" "}
              {selectedImageSize.height}).
              {processFullResolution
                ? " Full-resolution processing will keep the original size."
                : ` Processing will resize it to ${processingSize.width} x ${processingSize.height} for speed.`}
            </p>
            <label className="flex items-start gap-3 text-sm text-amber-950">
              <input
                type="checkbox"
                checked={processFullResolution}
                onChange={(event) =>
                  onProcessFullResolutionChange(event.target.checked)
                }
                className="mt-0.5 h-4 w-4 rounded border-amber-300 text-amber-700 focus:ring-amber-500"
              />
              <span>
                Process full resolution
                <span className="block text-xs text-amber-800">
                  This can take a while, and the tab may briefly look like it
                  stopped working while the browser is busy.
                </span>
              </span>
            </label>
          </div>
        )}

        {/* Action Buttons Container */}
        <div className="flex gap-3 flex-col pt-4">
          {/* Main action button: Upload -> Process -> Update Colorization */}
          <button
            onClick={onProcessImage}
            disabled={!canProcess}
            className="flex-1 text-white font-medium py-3 px-6 rounded-lg text-base flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
            style={{
              backgroundColor:
                canProcess
                  ? colorPalettes[selectedPalette].colors.primary
                  : colorPalettes[selectedPalette].colors.muted,
            }}
          >
            {processButtonContent}
          </button>

          {selectedFile && !isProcessing && !canProcess && (
            <p className="text-sm text-slate-500">
              Select at least one color to start colorizing.
            </p>
          )}

          {selectedFile && !isProcessing && !processedImage && (
            <button
              onClick={handleStartOver}
              className="w-full bg-white justify-center hover:bg-slate-50 text-slate-700 font-medium border border-slate-200 px-6 py-3 rounded-lg text-base flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Start over
            </button>
          )}

          {/* This block appears after success, containing all subsequent actions. */}
          {processedImage && !isProcessing && (
            <div className="space-y-3 pt-4 border-t border-slate-200 mt-3 animate-in fade-in">
              <div
                className="bg-green-50 text-green-800 p-3 rounded-lg text-sm flex items-center gap-3"
                role="status"
              >
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <span>Image successfully colorized.</span>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  onClick={onDownloadImage}
                  className="w-full bg-white justify-center hover:bg-slate-50 text-slate-700 font-medium border border-slate-200 px-6 py-3 rounded-lg text-base flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
                <button
                  onClick={handleStartOver}
                  className="w-full bg-white justify-center hover:bg-slate-50 text-slate-700 font-medium border border-slate-200 px-6 py-3 rounded-lg text-base flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Start over
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Strength Slider - Always Visible */}
        <div className="pt-4 mt-4 border-t border-slate-200">
          <div className="space-y-2">
            <div className="flex justify-between">
              <label htmlFor="option-strength" className="text-sm font-medium text-slate-700">
                Colorization Strength
              </label>
              <span className="text-sm text-slate-500">
                {Math.round(colorizationOptions.strength! * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              id="option-strength"
                value={colorizationOptions.strength}
              onChange={(e) =>
                onUpdateOption("strength", parseFloat(e.target.value))
              }
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Advanced Settings Toggle */}
        <div className="pt-4 border-slate-200">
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

        {/* Advanced Settings Panel */}
        {showAdvancedSettings && (
          <div className="space-y-4 pt-4 border-t border-slate-200">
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

            {/* Processing Mode */}
            <div className="space-y-2">
              <span id="colorize-mode-label" className="text-sm text-slate-600">
                Mode
              </span>
              <div
                role="group"
                aria-labelledby="colorize-mode-label"
                className="grid grid-cols-3 rounded-lg border border-slate-200 bg-slate-100 p-1"
              >
                {colorizeModes.map((mode) => {
                  const isSelected =
                    (colorizationOptions.mode ?? "toneMap") === mode.value;

                  return (
                    <button
                      key={mode.value}
                      type="button"
                      onClick={() => onUpdateOption("mode", mode.value)}
                      aria-pressed={isSelected}
                      title={mode.title}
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
            </div>

            {/* Saturation */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <label
                  htmlFor="option-saturation"
                  className="text-sm text-slate-600"
                >
                  Saturation
                </label>
                <span className="text-sm text-slate-500">
                  {Math.round(colorizationOptions.saturation! * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                id="option-saturation"
                value={colorizationOptions.saturation}
                onChange={(e) =>
                  onUpdateOption("saturation", parseFloat(e.target.value))
                }
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Contrast */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <label
                  htmlFor="option-contrast"
                  className="text-sm text-slate-600"
                >
                  Contrast
                </label>
                <span className="text-sm text-slate-500">
                  {Math.round(colorizationOptions.contrast! * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                id="option-contrast"
                value={colorizationOptions.contrast}
                onChange={(e) =>
                  onUpdateOption("contrast", parseFloat(e.target.value))
                }
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Brightness */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <label
                  htmlFor="option-brightness"
                  className="text-sm text-slate-600"
                >
                  Brightness
                </label>
                <span className="text-sm text-slate-500">
                  {colorizationOptions.brightness! > 0 ? "+" : ""}
                  {colorizationOptions.brightness}
                </span>
              </div>
              <input
                type="range"
                min="-100"
                max="100"
                step="5"
                id="option-brightness"
                value={colorizationOptions.brightness}
                onChange={(e) =>
                  onUpdateOption("brightness", parseInt(e.target.value))
                }
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Preserve Edges Toggle */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="option-preserveEdges"
                  className="text-sm text-slate-600"
                >
                  Preserve Edges
                </label>
                <input
                  type="checkbox"
                  id="option-preserveEdges"
                  checked={colorizationOptions.preserveEdges}
                  onChange={(e) =>
                    onUpdateOption("preserveEdges", e.target.checked)
                  }
                  className="w-4 h-4 text-slate-900 focus:ring-slate-900 border-slate-300 rounded"
                  title="Prevent colors from bleeding across object boundaries"
                />
              </div>
              <p className="text-xs text-slate-500">
                Reduces color bleeding across object boundaries
              </p>
            </div>

            {/* Color Accuracy Validation Results */}
            {validationResult && processedImage && (
              <div className="pt-4 border-t border-slate-200">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-600">
                      Color Accuracy
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        validationResult.isAccurate
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {validationResult.isAccurate ? "Excellent" : "Good"}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 space-y-1">
                    <div>
                      Avg Error: {validationResult.averageError.toFixed(3)}
                    </div>
                    <div>
                      Max Error: {validationResult.maxError.toFixed(3)}
                    </div>
                    <div className="text-xs text-slate-400">
                      OKLab distance
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
