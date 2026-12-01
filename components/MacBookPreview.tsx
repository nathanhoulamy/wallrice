"use client";

import { useState, useRef } from "react";
import type React from "react";
import { GlassDock } from "./LiquidGlass";
import { LinuxPolybar } from "./preview/LinuxPolybar";
import { LinuxTerminal } from "./preview/LinuxTerminal";
import { MacOSMenuBar } from "./preview/MacOSMenuBar";
import { MacOSTerminal } from "./preview/MacOSTerminal";
import { Windows11Taskbar } from "./preview/Windows11Taskbar";
import { Windows11PowerShell } from "./preview/Windows11PowerShell";
import { useDragBehavior } from "./preview/hooks/useDragBehavior";
import type { TerminalPalette } from "./preview/types";
import type { OSMode } from "../lib/reducers";

interface MacBookPreviewProps {
  wallpaperUrl: string;
  originalWallpaperUrl?: string;
  terminalPalette?: TerminalPalette;
  terminalPaletteName?: string;
  uiHidden: boolean;
  osMode: OSMode;
  compare: boolean;
}

export const MacBookPreview: React.FC<MacBookPreviewProps> = ({
  wallpaperUrl,
  originalWallpaperUrl,
  terminalPalette,
  terminalPaletteName,
  uiHidden,
  osMode,
  compare,
}) => {
  // Position of the before/after divider, in percent from the left.
  const [split, setSplit] = useState(50);
  const showSplit = compare && !!originalWallpaperUrl;

  const screenRef = useRef<HTMLDivElement>(null);

  // Use drag behavior hooks for all terminal types
  const linuxDragBehavior = useDragBehavior({
    screenRef,
    terminalType: "linux",
  });

  const macDragBehavior = useDragBehavior({
    screenRef,
    terminalType: "macos",
  });

  const windows11DragBehavior = useDragBehavior({
    screenRef,
    terminalType: "windows11",
  });

  return (
    // Never taller than the viewport, so the controls beside it stay in view.
    <div className="relative mx-auto w-full lg:max-w-[calc((100vh-15rem)*16/9)]">
      {/* MacBook Frame */}
      <div className="relative bg-gradient-to-b from-gray-300 to-gray-400 rounded-t-xl p-1 shadow-2xl">
        {/* Screen Bezel */}
        <div className="bg-black rounded-lg p-2 relative overflow-hidden">
          {/* Screen Content */}
          <div
            className="w-full aspect-[16/9] rounded-md relative overflow-hidden"
            ref={screenRef}
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${wallpaperUrl})` }}
            />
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

      {/* MacBook Base */}
      <div className="bg-gradient-to-b from-gray-400 to-gray-500 h-3 rounded-b-3xl shadow-lg"></div>
    </div>
  );
};
