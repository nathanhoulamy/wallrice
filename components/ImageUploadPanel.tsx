import type React from "react";
import { useRef } from "react";
import { Upload } from "lucide-react";
import { getConstrainedDimensions } from "../lib/imageColorizer";

interface ImageUploadPanelProps {
  // Null while the built-in sample image is showing.
  selectedFile: File | null;
  imageSize: { width: number; height: number } | null;
  fullResolution: boolean;
  errorMessage: string | null;
  onFileSelect: (file: File | null) => void;
  onRemove: () => void;
  onFullResolutionChange: (enabled: boolean) => void;
}

export function ImageUploadPanel({
  selectedFile,
  imageSize,
  fullResolution,
  errorMessage,
  onFileSelect,
  onRemove,
  onFullResolutionChange,
}: ImageUploadPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const exportSize = imageSize
    ? getConstrainedDimensions(imageSize.width, imageSize.height)
    : null;

  return (
    <section className="py-5">
      <h2 className="mb-3 text-sm font-semibold">Wallpaper</h2>
      <div
        className={`flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-muted/60 px-4 text-muted transition-colors hover:border-fg hover:text-fg ${
          selectedFile ? "h-14" : "h-20"
        }`}
        onClick={() => fileInputRef.current?.click()}
        tabIndex={0}
        role="button"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
      >
        <Upload className="h-5 w-5 shrink-0" />
        {selectedFile ? (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-fg">
                {selectedFile.name}
              </span>
              {imageSize && (
                <span className="block text-xs">
                  {imageSize.width} x {imageSize.height}
                </span>
              )}
            </span>
            <span className="text-sm">Replace</span>
          </>
        ) : (
          <span className="text-sm">
            <span className="block text-fg">
              Drop your wallpaper anywhere, or click to browse
            </span>
            <span className="block text-xs">
              The preview shows a sample until then.
            </span>
          </span>
        )}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => onFileSelect(e.target.files?.[0] ?? null)}
        className="hidden"
      />

      {selectedFile && (
        <button
          onClick={() => {
            onRemove();
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
          className="mt-2 text-xs text-muted underline underline-offset-4 hover:text-fg"
        >
          Remove and go back to the sample
        </button>
      )}

      {errorMessage && (
        <p
          role="alert"
          className="mt-3 rounded-md border border-red-500/50 bg-red-500/10 p-3 text-sm"
        >
          {errorMessage}
        </p>
      )}

      {exportSize?.isConstrained && imageSize && (
        <label className="mt-3 flex items-start gap-3 rounded-md bg-panel p-3 text-sm">
          <input
            type="checkbox"
            checked={fullResolution}
            onChange={(e) => onFullResolutionChange(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-accent"
          />
          <span>
            Download at full resolution
            <span className="block text-xs text-muted">
              {fullResolution
                ? "Keeps the original size. Rendering can take a while."
                : `Large image: the download is resized to ${exportSize.width} x ${exportSize.height}.`}
            </span>
          </span>
        </label>
      )}
    </section>
  );
}
