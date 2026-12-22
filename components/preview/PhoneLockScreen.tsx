import type React from "react";
import { Clock } from "./Clock";

// Sizes are relative to the phone's width (cqw), so it looks the same at any
// preview size.
export const PhoneLockScreen: React.FC = () => (
  <div className="@container pointer-events-none absolute inset-0 select-none text-center text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.35)]">
    <div className="pt-[18cqw] text-[6cqw] font-medium">
      <Clock
        format={(now) =>
          now.toLocaleDateString([], {
            weekday: "long",
            month: "long",
            day: "numeric",
          })
        }
      />
    </div>
    <div className="text-[25cqw] font-semibold leading-none tabular-nums">
      <Clock
        format={(now) =>
          now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
          })
        }
      />
    </div>
    <div className="absolute bottom-[2.5cqw] left-1/2 h-[1.4cqw] w-[36cqw] -translate-x-1/2 rounded-full bg-white/90" />
  </div>
);
