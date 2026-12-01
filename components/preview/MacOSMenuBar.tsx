import type React from "react";
import { Clock } from "./Clock";

interface MacOSMenuBarProps {
  uiHidden: boolean;
}

export const MacOSMenuBar: React.FC<MacOSMenuBarProps> = ({ uiHidden }) => (
  <div
    className={`absolute top-0 left-0 right-0 h-6 flex items-center justify-between px-4 z-10 ${
      uiHidden ? "opacity-0 pointer-events-none" : "opacity-100"
    }`}
    style={{ zIndex: 10, position: "absolute" }}
  >
    <div
      className="absolute inset-0 z-10"
      style={{ background: "rgba(255,255,255,0.15)" }}
    />
    <div className="relative z-30 flex w-full items-center justify-between">
      <div className="flex items-center space-x-6 select-none">
        <span className="text-white text-sm font-bold flex items-center">
          <svg className="w-3 h-3 mr-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
          </svg>
        </span>
        <span className="text-white text-xs font-medium">File</span>
        <span className="text-white text-xs font-medium">Edit</span>
        <span className="text-white text-xs font-medium">View</span>
        <span className="text-white text-xs font-medium">Go</span>
        <span className="text-white text-xs font-medium">Window</span>
        <span className="text-white text-xs font-medium">Help</span>
      </div>
      <div className="text-white text-xs font-medium">
        <Clock
          format={(now) =>
            now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          }
        />
      </div>
    </div>
  </div>
);
