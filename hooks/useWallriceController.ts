"use client";

import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  colorPalettes,
  CUSTOM_PALETTE,
  CUSTOM_PALETTE_FALLBACK,
  DEFAULT_PALETTE,
  paletteColorsToHexList,
  parseHexColors,
  type CustomPaletteColors,
  type PaletteColorRole,
  type PaletteColors,
} from "../lib/colorPalettes";
import {
  colorize,
  drawToImageData,
  imageDataToBlob,
  imageDataToDataUrl,
  COLORIZE_MODES,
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
import { readThemeLink, withThemeLink } from "../lib/themeLink";

// Photo by Paul E. Harrer on Unsplash (https://unsplash.com/photos/TI-B-TNYJMU).
const DEFAULT_WALLPAPER = "/wallpaper.jpg";
const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/;
const MOBILE_QUERY = "(max-width: 767px)";

const READ_ERROR =
  "This image could not be read. Your browser may not support the format; try a PNG, JPEG, or WebP file.";

// The suggested colors for each mode, so a theme looks right without any
// picking. Tone Map reads best with the background, two accents, and the
// text color: shadows and highlights stay in the theme's own dark and light,
// and the accents color the tones between. Palette Map also uses the third
// accent, but not the grey: it is near most photo colors and takes over.
// Poster uses all six, since its flat areas need the grey for the midtones.
const getModeColors = (colors: PaletteColors, mode: ColorizeMode) => {
  const { background, primary, secondary, accent, foreground, muted } = colors;
  const selected = {
    toneMap: [background, primary, secondary, foreground],
    paletteMap: [background, primary, secondary, accent, foreground],
    poster: [background, primary, secondary, accent, foreground, muted],
  }[mode];

  // A custom palette may repeat a color; each color only counts once.
  return [...new Set(selected)];
};

// How long the inputs must hold still before the mode thumbnails re-render, so
// a slider drag spends its time on the preview.
const THUMBNAIL_DELAY_MS = 150;

const sameColors = (a: string[], b: string[]) =>
  a.length === b.length && a.every((color) => b.includes(color));

const getAllPaletteColors = (colors: PaletteColors) => [
  ...new Set(paletteColorsToHexList(colors)),
];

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
    result: ImageData;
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
    customPalette: null,
    activeColors: getModeColors(
      colorPalettes[DEFAULT_PALETTE].colors,
      DEFAULT_COLORIZE_OPTIONS.mode
    ),
    customColors: [],
    customColorInput: "#ffffff",
    showCustomColorInput: false,
  });
  const { selectedPalette, customPalette, activeColors, customColors } = colors;
  const isCustomPalette = selectedPalette === CUSTOM_PALETTE;
  // The six colors of whichever palette is in use, preset or custom. Empty
  // custom fields fall back to the default Catppuccin palette.
  const selectedColors: PaletteColors = isCustomPalette
    ? { ...CUSTOM_PALETTE_FALLBACK, ...(customPalette ?? {}) }
    : colorPalettes[selectedPalette]?.colors ??
      colorPalettes[DEFAULT_PALETTE].colors;

  // State from a previous file is ignored until the new one catches up.
  const image = loaded?.file === file ? loaded : null;
  const renderedPreview =
    image && rendered?.source === image && activeColors.length > 0
      ? rendered.result
      : null;

  // Shown on a phone instead of a desktop. Follows the last loaded image, so
  // the frame does not flip back and forth while the next one decodes.
  const isPortrait =
    !!loaded && loaded.image.naturalHeight > loaded.image.naturalWidth;

  // Open with the look the link asks for. The page is prerendered with the
  // default palette, so this has to wait until it is running in the browser.
  useEffect(() => {
    const { palette, mode, customPalette: linkedCustomPalette } =
      readThemeLink(window.location.search);

    // eslint-disable-next-line react-hooks/set-state-in-effect -- runs once; the address is not known while prerendering
    setOptions((current) => ({ ...current, mode }));

    if (palette === CUSTOM_PALETTE && linkedCustomPalette) {
      dispatchColors({
        type: "SET_CUSTOM_PALETTE_COLORS",
        colors: linkedCustomPalette,
        defaultColors: getModeColors(
          { ...CUSTOM_PALETTE_FALLBACK, ...linkedCustomPalette },
          mode
        ),
      });
    } else {
      dispatchColors({
        type: "SET_PALETTE",
        palette,
        defaultColors: getModeColors(colorPalettes[palette].colors, mode),
      });
    }
  }, []);

  const updateThemeLink = (
    palette: string,
    mode: ColorizeMode,
    linkedColors: CustomPaletteColors | null = isCustomPalette
      ? customPalette
      : null
  ) =>
    window.history.replaceState(
      null,
      "",
      withThemeLink(window.location.href, palette, mode, linkedColors)
    );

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
          const result = await colorize(source.preview, jobColors, jobOptions, {
            shouldAbort: () => latestInputs.current.image !== source,
          });
          setRendered({ source, result });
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

  // Whether the palette part of the selection is still the current mode's
  // suggestion. Custom colors are the user's own and do not count.
  const activeCustomColors = activeColors.filter((color) =>
    customColors.includes(color)
  );
  const usesOnlyCustomColors =
    activeCustomColors.length === activeColors.length;
  const usesSuggestedColors = sameColors(
    activeColors.filter((color) => !customColors.includes(color)),
    getModeColors(selectedColors, options.mode)
  );
  const usesAllColors = sameColors(
    activeColors.filter((color) => !customColors.includes(color)),
    getAllPaletteColors(selectedColors)
  );
  // What a mode would render with if it were chosen now.
  const colorsForMode = (mode: ColorizeMode) =>
    usesSuggestedColors
      ? [...getModeColors(selectedColors, mode), ...activeCustomColors]
      : activeColors;

  // A small render of the wallpaper in each mode, for the mode picker.
  const { strength, saturation, contrast, brightness } = options;
  // As a string, so the effect below reruns only when the colors change.
  const thumbnailColors = JSON.stringify(COLORIZE_MODES.map(colorsForMode));

  useEffect(() => {
    if (!image) return;

    let cancelled = false;

    const timer = window.setTimeout(async () => {
      const thumbnails: Partial<Record<ColorizeMode, string>> = {};

      const colorsByMode: string[][] = JSON.parse(thumbnailColors);

      for (const [index, mode] of COLORIZE_MODES.entries()) {
        if (colorsByMode[index].length === 0) continue;

        const result = await colorize(image.thumbnail, colorsByMode[index], {
          mode,
          strength,
          saturation,
          contrast,
          brightness,
        });
        thumbnails[mode] = imageDataToDataUrl(result);
      }

      if (!cancelled) setModeThumbnails(thumbnails);
    }, THUMBNAIL_DELAY_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [image, thumbnailColors, strength, saturation, contrast, brightness]);

  // Only calls state setters, so it never changes between renders.
  const selectFile = useCallback((nextFile: File | null) => {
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
  }, []);

  // A file can be dropped anywhere on the page.
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  useEffect(() => {
    const carriesFiles = (event: DragEvent) =>
      event.dataTransfer?.types.includes("Files") ?? false;
    const handleDragOver = (event: DragEvent) => {
      if (!carriesFiles(event)) return;

      // Without this the browser opens the file instead of dropping it.
      event.preventDefault();
      setIsDraggingFile(true);
    };
    const handleDragLeave = (event: DragEvent) => {
      // Only when the pointer leaves the window, not when it crosses elements.
      if (event.relatedTarget === null) setIsDraggingFile(false);
    };
    const handleDrop = (event: DragEvent) => {
      if (!carriesFiles(event)) return;

      event.preventDefault();
      setIsDraggingFile(false);
      selectFile(event.dataTransfer?.files[0] ?? null);
    };

    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("drop", handleDrop);

    return () => {
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("drop", handleDrop);
    };
  }, [selectFile]);

  // Paste an image to use it as the wallpaper, or a list of hex colors to use
  // it as the palette.
  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const pastedFile = event.clipboardData?.files[0];

      if (pastedFile) {
        event.preventDefault();
        selectFile(pastedFile);
        return;
      }

      const pastedColors = parseHexColors(
        event.clipboardData?.getData("text") ?? ""
      );

      if (pastedColors.length > 1) {
        event.preventDefault();
        dispatchColors({ type: "SET_PASTED_PALETTE", colors: pastedColors });
      } else if (
        pastedColors.length === 1 &&
        // A single color pasted into the hex field belongs there.
        !(event.target instanceof HTMLInputElement)
      ) {
        dispatchColors({ type: "ADD_CUSTOM_COLOR", color: pastedColors[0] });
      }
    };

    window.addEventListener("paste", handlePaste);

    return () => window.removeEventListener("paste", handlePaste);
  }, [selectFile]);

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
      const result = await colorize(source, activeColors, options);
      const url = URL.createObjectURL(
        await imageDataToBlob(result, exportFormat)
      );
      const link = document.createElement("a");

      link.href = url;
      link.download = `${image.file.name.replace(
        /\.[^/.]+$/,
        ""
      )}-${usesOnlyCustomColors ? "custom" : selectedPalette}.${exportFormat === "jpeg" ? "jpg" : "png"}`;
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
    selectedColors,
    isDraggingFile,
    previewProps: {
      wallpaperUrl: image?.url ?? DEFAULT_WALLPAPER,
      renderedPreview,
      originalWallpaperUrl: image?.url,
      terminalPalette: selectedColors,
      terminalPaletteName: isCustomPalette ? "custom" : selectedPalette,
      uiHidden: isMobile || desktopUiHidden || compare,
      isPortrait,
      osMode,
      compare,
    },
    toolbarProps: {
      isPortrait,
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
      onChange: (mode: ColorizeMode) => {
        setOptions((current) => ({ ...current, mode }));
        updateThemeLink(selectedPalette, mode);

        // Bring in the new mode's suggested colors, unless the selection
        // has been customized.
        if (usesSuggestedColors) {
          dispatchColors({
            type: "SELECT_COLORS",
            colors: [...getModeColors(selectedColors, mode), ...activeCustomColors],
          });
        }
      },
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
      selectedColors,
      customPalette,
      isCustomPalette,
      activeColors,
      customColors,
      customColorInput: colors.customColorInput,
      showCustomColorInput: colors.showCustomColorInput,
      customColorInputError,
      customColorPickerValue: isCustomColorInputValid
        ? customColorInput
        : "#ffffff",
      canAddCustomColor,
      onPaletteChange: (palette: string) => {
        if (palette === CUSTOM_PALETTE) {
          const nextPalette = customPalette ?? {};
          const nextColors = {
            ...CUSTOM_PALETTE_FALLBACK,
            ...nextPalette,
          };

          dispatchColors({
            type: "USE_CUSTOM_PALETTE",
            defaultColors: getModeColors(nextColors, options.mode),
          });
          updateThemeLink(CUSTOM_PALETTE, options.mode, nextPalette);
          return;
        }

        dispatchColors({
          type: "SET_PALETTE",
          palette,
          defaultColors: getModeColors(
            colorPalettes[palette].colors,
            options.mode
          ),
        });
        updateThemeLink(palette, options.mode, null);
      },
      onCustomPaletteColorChange: (role: PaletteColorRole, color: string) => {
        if (!customPalette) return;

        dispatchColors({ type: "UPDATE_CUSTOM_PALETTE_COLOR", role, color });
        updateThemeLink(CUSTOM_PALETTE, options.mode, {
          ...customPalette,
          [role]: color,
        });
      },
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
      usesSuggestedColors,
      usesAllColors,
      onSelectDefaultColors: () =>
        dispatchColors({
          type: "SELECT_COLORS",
          colors: getModeColors(selectedColors, options.mode),
        }),
      onSelectAllColors: () =>
        dispatchColors({
          type: "SELECT_COLORS",
          colors: [
            ...new Set([
              ...getAllPaletteColors(selectedColors),
              ...customColors,
            ]),
          ],
        }),
    },
  };
};
