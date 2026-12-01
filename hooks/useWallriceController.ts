"use client";

import {
  useEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { colorPalettes } from "../lib/colorPalettes";
import {
  colorize,
  detectEdges,
  drawToImageData,
  imageDataToBlob,
  imageDataToDataUrl,
  DEFAULT_COLORIZE_OPTIONS,
  MAX_PROCESSING_DIMENSION,
  PREVIEW_DIMENSION,
  THUMBNAIL_DIMENSION,
  ProcessingAbortedError,
  type ColorizeMode,
  type ColorizeOptions,
  type ExportFormat,
} from "../lib/imageColorizer";
import { colorSelectionReducer, type OSMode } from "../lib/reducers";

// Photo by Andrew Ridley on Unsplash (https://unsplash.com/photos/Kt5hRENuotI).
const DEFAULT_WALLPAPER = "/wallpaper.jpg";
const DEFAULT_PALETTE = "catppuccin";
const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/;
const MOBILE_QUERY = "(max-width: 767px)";

const READ_ERROR =
  "This image could not be read. Your browser may not support the format; try a PNG, JPEG, or WebP file.";

// Every palette color starts selected: Palette Map needs the whole palette
// to find a close match for each area of the image.
const getDefaultPaletteColors = (paletteName: string) =>
  Object.values(colorPalettes[paletteName].colors);

const subscribeToMobileQuery = (onChange: () => void) => {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
};

// A decoded upload: the full image for export, a downscaled copy for the
// live preview.
interface LoadedImage {
  file: File;
  url: string;
  image: HTMLImageElement;
  preview: ImageData;
  thumbnail: ImageData;
}

// Edge masks are reused across re-renders of the same preview pixels.
const previewEdges = new WeakMap<ImageData, Promise<Uint8Array>>();

const getPreviewEdges = (preview: ImageData) => {
  let edges = previewEdges.get(preview);

  if (!edges) {
    edges = detectEdges(preview);
    previewEdges.set(preview, edges);
  }

  return edges;
};

export const useWallriceController = () => {
  // The built-in sample is colorized like any upload, so the page is a live
  // demo before the user adds their own wallpaper.
  const [sampleFile, setSampleFile] = useState<File | null>(null);
  const [userFile, setUserFile] = useState<File | null>(null);
  const file = userFile ?? sampleFile;
  const [compare, setCompare] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("png");
  const [modeThumbnails, setModeThumbnails] = useState<
    Partial<Record<ColorizeMode, string>>
  >({});
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const [rendered, setRendered] = useState<{
    source: LoadedImage;
    url: string;
  } | null>(null);
  const [options, setOptions] = useState(DEFAULT_COLORIZE_OPTIONS);
  const [fullResolution, setFullResolution] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [osMode, setOsMode] = useState<OSMode>("macos");
  const [desktopUiHidden, setDesktopUiHidden] = useState(false);
  const isMobile = useSyncExternalStore(
    subscribeToMobileQuery,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => true
  );

  const [colors, dispatchColors] = useReducer(colorSelectionReducer, {
    selectedPalette: DEFAULT_PALETTE,
    activeColors: getDefaultPaletteColors(DEFAULT_PALETTE),
    customColors: [],
    customColorInput: "#ffffff",
    showCustomColorInput: false,
  });
  const { selectedPalette, activeColors, customColors } = colors;

  // State from a previous file is ignored until the new one catches up.
  const image = loaded?.file === file ? loaded : null;
  const renderedUrl =
    image && rendered?.source === image && activeColors.length > 0
      ? rendered.url
      : null;

  useEffect(() => {
    let cancelled = false;

    fetch(DEFAULT_WALLPAPER)
      .then((response) => response.blob())
      .then((blob) => {
        if (!cancelled) {
          setSampleFile(
            new File([blob], "wallrice-sample.jpg", { type: blob.type })
          );
        }
      })
      .catch(() => {
        // Without the sample the static default wallpaper stays up.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Decode the selected file once.
  useEffect(() => {
    if (!file) return;

    let cancelled = false;
    const url = URL.createObjectURL(file);
    const element = new Image();
    element.src = url;

    element
      .decode()
      .then(() => {
        if (cancelled) return;

        setLoaded({
          file,
          url,
          image: element,
          preview: drawToImageData(element, PREVIEW_DIMENSION),
          thumbnail: drawToImageData(element, THUMBNAIL_DIMENSION),
        });
      })
      .catch(() => {
        if (!cancelled) setErrorMessage(READ_ERROR);
      });

    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  // Re-render the preview whenever the image, colors, or options change.
  // One render runs at a time; when it finishes it picks up the latest
  // inputs, so a slider drag keeps updating without piling up work.
  const latestInputs = useRef({ image, activeColors, options });
  const isRendering = useRef(false);

  useEffect(() => {
    latestInputs.current = { image, activeColors, options };

    if (isRendering.current) return;

    isRendering.current = true;

    (async () => {
      let job;

      do {
        job = latestInputs.current;

        const { image: source, activeColors: jobColors, options: jobOptions } =
          job;

        if (!source || jobColors.length === 0) continue;

        try {
          const edges = jobOptions.preserveEdges
            ? await getPreviewEdges(source.preview)
            : null;
          const result = await colorize(source.preview, jobColors, jobOptions, {
            edges,
            shouldAbort: () => latestInputs.current.image !== source,
          });
          const url = URL.createObjectURL(await imageDataToBlob(result));

          // Decode before showing so the preview swaps without a blank frame.
          const element = new Image();
          element.src = url;
          await element.decode();
          setRendered({ source, url });
        } catch (error) {
          if (error instanceof ProcessingAbortedError) continue;

          console.error("Error processing image:", error);
          setErrorMessage(
            "Processing failed. The image may be too large for this browser."
          );
        }
      } while (job !== latestInputs.current);

      isRendering.current = false;
    })();
  }, [image, activeColors, options]);

  // A small render of the wallpaper in each mode, for the mode picker.
  const { strength, saturation, contrast, brightness } = options;

  useEffect(() => {
    if (!image || activeColors.length === 0) return;

    let cancelled = false;

    (async () => {
      const thumbnails: Partial<Record<ColorizeMode, string>> = {};

      for (const mode of ["toneMap", "paletteMap", "moodMatch"] as const) {
        // ponytail: thumbnails ignore Preserve Edges; at this size the
        // difference is not visible.
        const result = await colorize(image.thumbnail, activeColors, {
          mode,
          strength,
          saturation,
          contrast,
          brightness,
          preserveEdges: false,
        });
        thumbnails[mode] = imageDataToDataUrl(result);
      }

      if (!cancelled) setModeThumbnails(thumbnails);
    })();

    return () => {
      cancelled = true;
    };
  }, [image, activeColors, strength, saturation, contrast, brightness]);

  // Release a preview URL shortly after it has been replaced.
  useEffect(() => {
    if (!rendered) return;

    return () => {
      window.setTimeout(() => URL.revokeObjectURL(rendered.url), 1000);
    };
  }, [rendered]);

  const selectFile = (nextFile: File | null) => {
    if (!nextFile) return;

    if (!nextFile.type.startsWith("image/")) {
      setErrorMessage(
        `"${nextFile.name}" is not an image. Try a PNG, JPEG, or WebP file.`
      );
      return;
    }

    setErrorMessage(null);
    setFullResolution(false);
    setUserFile(nextFile);
  };

  const startOver = () => {
    setErrorMessage(null);
    setFullResolution(false);
    setUserFile(null);
  };

  // Render at export size and save. Only this step touches the full image.
  const downloadImage = async () => {
    if (!image || activeColors.length === 0 || isExporting) return;

    setIsExporting(true);
    setErrorMessage(null);

    try {
      const source = drawToImageData(
        image.image,
        fullResolution ? null : MAX_PROCESSING_DIMENSION
      );
      const edges = options.preserveEdges ? await detectEdges(source) : null;
      const result = await colorize(source, activeColors, options, { edges });
      const url = URL.createObjectURL(
        await imageDataToBlob(result, exportFormat)
      );
      const link = document.createElement("a");

      link.href = url;
      link.download = `${image.file.name.replace(/\.[^/.]+$/, "")}-colorized.${
        exportFormat === "jpeg" ? "jpg" : "png"
      }`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error("Error exporting image:", error);
      setErrorMessage(
        fullResolution
          ? "Export failed. The image may be too large for this browser at full resolution; try again with full resolution turned off."
          : "Export failed. The image may be too large for this browser."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const customColorInput = colors.customColorInput.trim().toLowerCase();
  const isCustomColorInputValid = HEX_COLOR_PATTERN.test(customColorInput);
  const isDuplicateCustomColor = customColors.includes(customColorInput);
  const customColorInputError = isDuplicateCustomColor
    ? "This custom color has already been added."
    : customColorInput.length === 0 || isCustomColorInputValid
    ? null
    : "Enter a full 6-digit hex color like #aabbcc.";
  const canAddCustomColor = isCustomColorInputValid && !isDuplicateCustomColor;

  return {
    selectedPalette,
    previewProps: {
      wallpaperUrl: renderedUrl ?? image?.url ?? DEFAULT_WALLPAPER,
      originalWallpaperUrl: image?.url,
      terminalPalette: colorPalettes[selectedPalette].colors,
      terminalPaletteName: selectedPalette,
      uiHidden: isMobile || desktopUiHidden || compare,
      osMode,
      compare,
    },
    toolbarProps: {
      osMode,
      desktopUiHidden,
      compare,
      canDownload: !!image && activeColors.length > 0 && !isExporting,
      isExporting,
      onOSChange: setOsMode,
      onToggleDesktopUi: () => setDesktopUiHidden((hidden) => !hidden),
      onToggleCompare: () => setCompare((on) => !on),
      exportFormat,
      onExportFormatChange: setExportFormat,
      onDownload: downloadImage,
    },
    uploadPanelProps: {
      selectedFile: userFile,
      imageSize:
        userFile && image
          ? {
              width: image.image.naturalWidth,
              height: image.image.naturalHeight,
            }
          : null,
      fullResolution,
      errorMessage,
      onFileSelect: selectFile,
      onRemove: startOver,
      onFullResolutionChange: setFullResolution,
    },
    modePickerProps: {
      mode: options.mode,
      thumbnails: modeThumbnails,
      onChange: (mode: ColorizeMode) =>
        setOptions((current) => ({ ...current, mode })),
    },
    adjustmentsPanelProps: {
      options,
      showAdvancedSettings,
      onToggleAdvancedSettings: () => setShowAdvancedSettings((shown) => !shown),
      onUpdateOptions: (changes: Partial<ColorizeOptions>) =>
        setOptions((current) => ({ ...current, ...changes })),
      onResetOptions: () =>
        // Mode and strength sit outside the collapsible group; keep them.
        setOptions((current) => ({
          ...DEFAULT_COLORIZE_OPTIONS,
          mode: current.mode,
          strength: current.strength,
        })),
    },
    colorSelectionPanelProps: {
      selectedPalette,
      activeColors,
      customColors,
      customColorInput: colors.customColorInput,
      showCustomColorInput: colors.showCustomColorInput,
      customColorInputError,
      customColorPickerValue: isCustomColorInputValid
        ? customColorInput
        : "#ffffff",
      canAddCustomColor,
      onPaletteChange: (palette: string) =>
        dispatchColors({
          type: "SET_PALETTE",
          palette,
          defaultColors: getDefaultPaletteColors(palette),
        }),
      onColorSelection: (color: string) =>
        dispatchColors({ type: "TOGGLE_COLOR", color }),
      onAddCustomColor: () => {
        if (canAddCustomColor) {
          dispatchColors({ type: "ADD_CUSTOM_COLOR", color: customColorInput });
        }
      },
      onRemoveCustomColor: (color: string) =>
        dispatchColors({ type: "REMOVE_CUSTOM_COLOR", color }),
      onCustomColorInputChange: (input: string) =>
        dispatchColors({ type: "SET_CUSTOM_COLOR_INPUT", input }),
      onToggleCustomColorInput: () =>
        dispatchColors({ type: "TOGGLE_CUSTOM_COLOR_INPUT" }),
      onResetColors: () =>
        dispatchColors({
          type: "RESET_COLORS",
          defaultColors: getDefaultPaletteColors(selectedPalette),
        }),
      onSelectAllColors: () =>
        dispatchColors({
          type: "SELECT_ALL_COLORS",
          allColors: [
            ...Object.values(colorPalettes[selectedPalette].colors),
            ...customColors,
          ],
        }),
    },
  };
};
