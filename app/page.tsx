"use client";

import type React from "react";
import { useEffect } from "react";
import { MacBookPreview } from "../components/MacBookPreview";
import { Header } from "../components/Header";
import { PreviewToolbar } from "../components/PreviewToolbar";
import { ImageUploadPanel } from "../components/ImageUploadPanel";
import { ColorSelectionPanel } from "../components/ColorSelectionPanel";
import { AdjustmentsPanel } from "../components/AdjustmentsPanel";
import { ModePicker } from "../components/ModePicker";
import { Footer } from "../components/Footer";
import { useWallriceController } from "../hooks/useWallriceController";
import { colorPalettes, inkOn } from "../lib/colorPalettes";

// The page takes its colors from the selected palette: the tool is riced
// with the same theme it applies to the wallpaper.
const chromeVariables = (paletteName: string) => {
  const { background, foreground, primary } = colorPalettes[paletteName].colors;
  const mix = (amount: number) =>
    `color-mix(in oklab, ${foreground} ${amount}%, ${background})`;

  return {
    "--bg": background,
    "--fg": foreground,
    "--muted": mix(80),
    "--line": mix(16),
    "--panel": mix(7),
    "--accent": primary,
    "--accent-ink": inkOn(primary),
  } as React.CSSProperties;
};

export default function WallRice() {
  const {
    selectedPalette,
    isDraggingFile,
    previewProps,
    toolbarProps,
    uploadPanelProps,
    colorSelectionPanelProps,
    adjustmentsPanelProps,
    modePickerProps,
  } = useWallriceController();

  // Match the area outside the page (overscroll, scrollbar gutter) too.
  useEffect(() => {
    document.documentElement.style.backgroundColor =
      colorPalettes[selectedPalette].colors.background;
  }, [selectedPalette]);

  return (
    <div
      className="min-h-screen bg-bg text-fg"
      style={chromeVariables(selectedPalette)}
    >
      <Header />
      <main className="mx-auto max-w-[1500px] lg:grid lg:grid-cols-[minmax(0,1fr)_400px]">
        {/* The preview stays in view while the controls scroll, except on a
            landscape phone, where it would cover them. */}
        <div className="top-0 z-30 border-b border-line bg-bg px-4 py-4 portrait:sticky lg:sticky lg:self-start lg:border-b-0 lg:px-10 lg:py-8 lg:short:py-4">
          <MacBookPreview {...previewProps} />
          <PreviewToolbar {...toolbarProps} />
          <ModePicker {...modePickerProps} className="mt-4 hidden lg:grid" />
        </div>
        <aside className="divide-y divide-line px-4 lg:border-l lg:border-line lg:px-8">
          <ImageUploadPanel {...uploadPanelProps} />
          <ColorSelectionPanel {...colorSelectionPanelProps} />
          <AdjustmentsPanel
            {...adjustmentsPanelProps}
            modePickerProps={modePickerProps}
          />
        </aside>
      </main>
      <Footer />
      {isDraggingFile && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-bg/85 p-6">
          <div className="flex h-full w-full items-center justify-center rounded-xl border-2 border-dashed border-accent text-lg font-medium">
            Drop your wallpaper to recolor it
          </div>
        </div>
      )}
    </div>
  );
}
