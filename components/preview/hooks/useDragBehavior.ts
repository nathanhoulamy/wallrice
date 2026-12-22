"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { Position } from "../types";
import { DIMENSIONS } from "../types";

interface UseDragBehaviorProps {
  // The area the terminal moves in. It may be scaled with a CSS transform, so
  // positions are in its own layout pixels, not in pixels on the page.
  screenRef: React.RefObject<HTMLDivElement | null>;
  terminalType: "linux" | "macos" | "windows11";
}

export const useDragBehavior = ({
  screenRef,
  terminalType,
}: UseDragBehaviorProps) => {
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState<Position>({ x: 0, y: 0 });
  const [positionsInitialized, setPositionsInitialized] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  // Set initial position based on terminal type and screen size
  useEffect(() => {
    const setInitialPosition = () => {
      if (!screenRef.current) return;

      const screenWidth = screenRef.current.clientWidth;
      const screenHeight = screenRef.current.clientHeight;

      if (terminalType === "linux") {
        const terminalWidth = DIMENSIONS.LINUX_TERMINAL.WIDTH;
        const terminalHeight = DIMENSIONS.LINUX_TERMINAL.HEIGHT;
        const x = Math.max(0, (screenWidth - terminalWidth) * 0.5);
        const y = Math.max(
          DIMENSIONS.SPACING.TOP_MARGIN,
          (screenHeight - terminalHeight) * 0.4
        );
        setPosition({ x, y });
      } else if (terminalType === "windows11") {
        const terminalWidth = DIMENSIONS.WINDOWS11_TERMINAL.WIDTH;
        const terminalHeight = DIMENSIONS.WINDOWS11_TERMINAL.HEIGHT;
        const x = Math.max(0, (screenWidth - terminalWidth) * 0.5);
        const y = Math.max(
          DIMENSIONS.SPACING.TOP_MARGIN,
          (screenHeight - terminalHeight - DIMENSIONS.SPACING.TASKBAR_MARGIN) *
            0.5
        );
        setPosition({ x, y });
      } else {
        const terminalWidth = DIMENSIONS.MAC_TERMINAL.WIDTH;
        const terminalHeight = DIMENSIONS.MAC_TERMINAL.HEIGHT;
        const x = Math.max(
          0,
          screenWidth - terminalWidth - DIMENSIONS.SPACING.SCREEN_EDGE
        );
        const y = Math.max(
          DIMENSIONS.SPACING.TOP_MARGIN,
          Math.min(
            DIMENSIONS.SPACING.DOCK_MARGIN,
            (screenHeight - terminalHeight - DIMENSIONS.SPACING.DOCK_MARGIN) *
              0.15
          )
        );
        setPosition({ x, y });
      }
      setPositionsInitialized(true);
    };

    if (!screenRef.current) return;

    // Also runs once right away.
    const observer = new ResizeObserver(setInitialPosition);
    observer.observe(screenRef.current);

    return () => observer.disconnect();
  }, [screenRef, terminalType]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!terminalRef.current || !screenRef.current) return;

    const terminalRect = terminalRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - terminalRect.left,
      y: e.clientY - terminalRect.top,
    });
    setIsDragging(true);
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || !screenRef.current) return;

      const screenRect = screenRef.current.getBoundingClientRect();
      const screenWidth = screenRef.current.clientWidth;
      const screenHeight = screenRef.current.clientHeight;
      const scale = screenRect.width / screenWidth;

      let terminalWidth: number;
      let terminalHeight: number;

      if (terminalType === "linux") {
        terminalWidth = DIMENSIONS.LINUX_TERMINAL.WIDTH;
        terminalHeight = DIMENSIONS.LINUX_TERMINAL.HEIGHT;
      } else if (terminalType === "windows11") {
        terminalWidth = DIMENSIONS.WINDOWS11_TERMINAL.WIDTH;
        terminalHeight = DIMENSIONS.WINDOWS11_TERMINAL.HEIGHT;
      } else {
        if (terminalRef.current) {
          terminalWidth = terminalRef.current.offsetWidth;
          terminalHeight = terminalRef.current.offsetHeight;
        } else {
          terminalWidth = DIMENSIONS.MAC_TERMINAL.WIDTH;
          terminalHeight = DIMENSIONS.MAC_TERMINAL.HEIGHT;
        }
      }

      let newX = (e.clientX - screenRect.left - dragOffset.x) / scale;
      let newY = (e.clientY - screenRect.top - dragOffset.y) / scale;

      // Constrain to screen bounds
      newX = Math.max(0, Math.min(newX, screenWidth - terminalWidth));

      if (terminalType === "linux") {
        newY = Math.max(
          DIMENSIONS.SPACING.TOP_MARGIN,
          Math.min(newY, screenHeight - terminalHeight)
        );
      } else if (terminalType === "windows11") {
        newY = Math.max(
          0,
          Math.min(
            newY,
            screenHeight - terminalHeight - DIMENSIONS.TASKBAR.HEIGHT
          )
        );
      } else {
        newY = Math.max(
          DIMENSIONS.SPACING.TOP_MARGIN,
          Math.min(
            newY,
            screenHeight - terminalHeight - DIMENSIONS.SPACING.DOCK_MARGIN
          )
        );
      }

      setPosition({ x: newX, y: newY });
    },
    [isDragging, screenRef, terminalType, dragOffset.x, dragOffset.y]
  );

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Add global mouse event listeners
  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove]);

  return {
    position,
    isDragging,
    positionsInitialized,
    terminalRef,
    handleMouseDown,
  };
};
