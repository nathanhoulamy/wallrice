"use client";

import { MacBookPreview } from "../components/MacBookPreview";
import { HeroSection } from "../components/HeroSection";
import { ImageUploadPanel } from "../components/ImageUploadPanel";
import { ColorSelectionPanel } from "../components/ColorSelectionPanel";
import { Footer } from "../components/Footer";
import { ComparisonPreview } from "../components/ComparisonPreview";
import { useWallriceController } from "../hooks/useWallriceController";

export default function ModernImageColorizer() {
  const {
    heroSectionProps,
    previewProps,
    uploadPanelProps,
    colorSelectionPanelProps,
    comparisonProps,
  } = useWallriceController();

  return (
    <div className="min-h-screen bg-background">
      <main>
      <HeroSection {...heroSectionProps} />

      {/* MacBook Preview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 relative">
        <div className="relative">
          <MacBookPreview {...previewProps} />
        </div>
      </div>

      {/* Main Control Panel */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 pt-8 border-t border-slate-200 mt-8">
        <div className="grid lg:grid-cols-3 gap-12 lg:gap-16">
          <ImageUploadPanel {...uploadPanelProps} />
          <div className="lg:col-span-2 space-y-8">
            <ColorSelectionPanel {...colorSelectionPanelProps} />
            {comparisonProps && <ComparisonPreview {...comparisonProps} />}
          </div>
        </div>
      </div>

      </main>
      <Footer />
    </div>
  );
}
