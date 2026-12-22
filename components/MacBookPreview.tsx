"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type React from "react";
import { GlassDock } from "./LiquidGlass";
import { LinuxPolybar } from "./preview/LinuxPolybar";
import { LinuxTerminal } from "./preview/LinuxTerminal";
import { MacOSMenuBar } from "./preview/MacOSMenuBar";
import { MacOSTerminal } from "./preview/MacOSTerminal";
import { Windows11Taskbar } from "./preview/Windows11Taskbar";
import { Windows11PowerShell } from "./preview/Windows11PowerShell";
import { PhoneLockScreen } from "./preview/PhoneLockScreen";
import { useDragBehavior } from "./preview/hooks/useDragBehavior";
import type { TerminalPalette } from "./preview/types";
import type { OSMode } from "../lib/reducers";

// The desktop mock is laid out for a screen at least this wide. On a smaller
// one the whole mock is scaled down, so its windows never run into each other.
const DESKTOP_WIDTH = 800;

interface MacBookPreviewProps {
  wallpaperUrl: string;
  // The colorized wallpaper, drawn over the plain one once it is ready.
  renderedPreview: ImageData | null;
  originalWallpaperUrl?: string;
  terminalPalette?: TerminalPalette;
  terminalPaletteName?: string;
  uiHidden: boolean;
  // Portrait wallpapers are shown on a phone.
  isPortrait: boolean;
  osMode: OSMode;
  compare: boolean;
}

export const MacBookPreview: React.FC<MacBookPreviewProps> = ({
  wallpaperUrl,
  renderedPreview,
  originalWallpaperUrl,
  terminalPalette,
  terminalPaletteName,
  uiHidden,
  isPortrait,
  osMode,
  compare,
}) => {
  // Position of the before/after divider, in percent from the left.
  const [split, setSplit] = useState(50);
  const showSplit = compare && !!originalWallpaperUrl;

  const screenRef = useRef<HTMLDivElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!screenRef.current) return;

    const observer = new ResizeObserver(([entry]) =>
      setScale(Math.min(1, entry.contentRect.width / DESKTOP_WIDTH))
    );
    observer.observe(screenRef.current);

    return () => observer.disconnect();
  }, []);

  // Pixels go straight to a canvas. Encoding them to an image first is slow
  // while the page is busy: browsers put that work off until they are idle.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || !renderedPreview) return;

    canvas.width = renderedPreview.width;
    canvas.height = renderedPreview.height;
    canvas.getContext("2d")?.putImageData(renderedPreview, 0, 0);
  }, [renderedPreview]);

  // Use drag behavior hooks for all terminal types
  const linuxDragBehavior = useDragBehavior({
    screenRef: desktopRef,
    terminalType: "linux",
  });

  const macDragBehavior = useDragBehavior({
    screenRef: desktopRef,
    terminalType: "macos",
  });

  const windows11DragBehavior = useDragBehavior({
    screenRef: desktopRef,
    terminalType: "windows11",
  });

  return (
    // Never taller than the viewport, so the controls beside it stay in view.
    // The rem values are the height of everything else in the column.
    <div
      className={`relative mx-auto ${
        isPortrait
          ? "w-fit"
          : "w-full lg:max-w-[calc((100vh-26rem)*16/9)] lg:short:max-w-[max(24rem,calc((100vh-18rem)*16/9))]"
      }`}
    >
      {/* MacBook or phone frame */}
      <div
        className={`relative bg-gradient-to-b from-gray-300 to-gray-400 shadow-2xl ${
          isPortrait ? "rounded-[1.75rem] p-0.5" : "rounded-t-xl p-1"
        }`}
      >
        {/* Screen Bezel */}
        <div
          className={`bg-black relative overflow-hidden ${
            isPortrait ? "rounded-[1.625rem] p-1.5" : "rounded-lg p-2"
          }`}
        >
          {/* Screen Content */}
          <div
            className={`relative overflow-hidden ${
              isPortrait
                ? "aspect-[9/19.5] h-[45vh] rounded-[1.25rem] max-lg:landscape:h-[80vh] lg:h-[calc(100vh-27rem)] lg:max-h-[45rem] lg:short:h-[max(13rem,calc(100vh-19rem))]"
                : "aspect-[16/9] w-full rounded-md"
            }`}
            ref={screenRef}
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${wallpaperUrl})` }}
            />
            {renderedPreview && (
              <canvas
                ref={canvasRef}
                aria-hidden
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            {showSplit && (
              <>
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage: `url(${originalWallpaperUrl})`,
                    clipPath: `inset(0 ${100 - split}% 0 0)`,
                  }}
                />
                <div
                  className="pointer-events-none absolute inset-y-0 z-40 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
                  style={{ left: `${split}%` }}
                />
                <span className="pointer-events-none absolute left-3 top-3 z-40 rounded bg-black/60 px-2 py-1 text-xs text-white">
                  Original
                </span>
                <span className="pointer-events-none absolute right-3 top-3 z-40 rounded bg-black/60 px-2 py-1 text-xs text-white">
                  Colorized
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="0.5"
                  value={split}
                  onChange={(e) => setSplit(parseFloat(e.target.value))}
                  aria-label="Before and after divider"
                  className="absolute inset-0 z-50 h-full w-full cursor-ew-resize opacity-0"
                />
              </>
            )}

            {isPortrait && !uiHidden && <PhoneLockScreen />}

            <div
              ref={desktopRef}
              className={`absolute left-0 top-0 origin-top-left ${
                isPortrait ? "hidden" : ""
              }`}
              style={{
                width: `${100 / scale}%`,
                height: `${100 / scale}%`,
                transform: `scale(${scale})`,
              }}
            >
              {/* Render different UI based on mode */}
              {osMode === "linux" ? (
                <>
                  <LinuxPolybar
                    terminalPalette={terminalPalette}
                    uiHidden={uiHidden}
                  />
                  <LinuxTerminal
                    terminalPalette={terminalPalette}
                    uiHidden={uiHidden}
                    positionsInitialized={linuxDragBehavior.positionsInitialized}
                    position={linuxDragBehavior.position}
                    isDragging={linuxDragBehavior.isDragging}
                    onMouseDown={linuxDragBehavior.handleMouseDown}
                    terminalRef={linuxDragBehavior.terminalRef}
                  />
                </>
              ) : osMode === "windows11" ? (
                <>
                  <Windows11Taskbar
                    terminalPalette={terminalPalette}
                    uiHidden={uiHidden}
                  />
                  <Windows11PowerShell
                    terminalPalette={terminalPalette}
                    uiHidden={uiHidden}
                    positionsInitialized={
                      windows11DragBehavior.positionsInitialized
                    }
                    position={windows11DragBehavior.position}
                    isDragging={windows11DragBehavior.isDragging}
                    onMouseDown={windows11DragBehavior.handleMouseDown}
                    terminalRef={windows11DragBehavior.terminalRef}
                  />
                </>
              ) : (
                <>
                  <MacOSMenuBar uiHidden={uiHidden} />
                  <MacOSTerminal
                    terminalPalette={terminalPalette}
                    terminalPaletteName={terminalPaletteName}
                    uiHidden={uiHidden}
                    positionsInitialized={macDragBehavior.positionsInitialized}
                    position={macDragBehavior.position}
                    isDragging={macDragBehavior.isDragging}
                    onMouseDown={macDragBehavior.handleMouseDown}
                    terminalRef={macDragBehavior.terminalRef}
                  />
                </>
              )}

              {/* Content Area */}
              <div className="absolute inset-0 flex items-end justify-center pb-8">
                {osMode === "macos" && (
                  <div
                    className={`${
                      uiHidden ? "opacity-0 pointer-events-none" : "opacity-100"
                    }`}
                  >
                    <GlassDock
                      icons={[
                        { src: "/finder.png", alt: "Finder" },
                        { src: "/safari.png", alt: "Safari" },
                        { src: "/music.png", alt: "Music" },
                        { src: "/maps.png", alt: "Maps" },
                      ]}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MacBook Base */}
      {!isPortrait && (
        <div className="bg-gradient-to-b from-gray-400 to-gray-500 h-3 rounded-b-3xl shadow-lg"></div>
      )}
    </div>
  );
};
