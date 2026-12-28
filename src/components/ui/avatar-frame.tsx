"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface AvatarFrameProps {
  src?: string | null;
  alt: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  fallback?: string;
  showStatus?: boolean;
  interactive?: boolean;
}

const sizeMap = {
  sm: { container: "w-20 h-20", image: 64, padding: "p-2" },
  md: { container: "w-32 h-32", image: 96, padding: "p-3" },
  lg: { container: "w-40 h-40", image: 120, padding: "p-4" },
};

const BUBBLE_MESSAGES = [
  "hi, I'm dezan",
  "building cool CLI tools",
  "tip: press Ctrl+K for shell",
];

export function AvatarFrame({
  src,
  alt,
  size = "md",
  className,
  fallback,
  showStatus = false,
  interactive = false,
}: AvatarFrameProps) {
  const { container, image, padding } = sizeMap[size];
  const frameRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);
  const bubbleKeyRef = useRef(0);
  const [clickCount, setClickCount] = useState(0);
  const [bubble, setBubble] = useState<{ message: string; key: number } | null>(
    null
  );

  const hideBubble = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setBubble(null);
    setClickCount(0);
  }, []);

  useEffect(() => {
    if (!interactive || !bubble) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        hideBubble();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [bubble, hideBubble, interactive]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleAvatarClick = () => {
    if (!interactive) return;

    const nextCount = clickCount + 1;
    const message =
      BUBBLE_MESSAGES[Math.min(nextCount - 1, BUBBLE_MESSAGES.length - 1)];

    bubbleKeyRef.current += 1;
    setClickCount(nextCount);
    setBubble({ message, key: bubbleKeyRef.current });

    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null;
      setBubble(null);
      setClickCount(0);
    }, 3500);
  };

  const handleAvatarKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleAvatarClick();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = (x / rect.width) * 100;
    const py = (y / rect.height) * 100;
    // Tilt: ±8deg
    const tiltX = ((py / 100) - 0.5) * -16;
    const tiltY = ((px / 100) - 0.5) * 16;
    el.style.setProperty("--mouse-x", `${px}%`);
    el.style.setProperty("--mouse-y", `${py}%`);
    el.style.setProperty("--tilt-x", `${Math.max(-8, Math.min(8, tiltX))}deg`);
    el.style.setProperty("--tilt-y", `${Math.max(-8, Math.min(8, tiltY))}deg`);
    el.dataset.hover = "true";
  };

  const handlePointerLeave = () => {
    const el = frameRef.current;
    if (!el) return;
    el.style.setProperty("--mouse-x", "50%");
    el.style.setProperty("--mouse-y", "50%");
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
    delete el.dataset.hover;
  };

  return (
    <div
      ref={wrapperRef}
      className={cn("avatar-frame-wrapper relative", className)}
      style={{ perspective: "800px" }}
    >
      {bubble && (
        <span
          key={bubble.key}
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 w-max max-w-[200px] rounded-lg border border-accent/40 bg-surface-elevated px-3 py-1.5 font-mono text-[11px] leading-snug text-foreground shadow-sm sm:left-1/2 sm:max-w-[240px] sm:-translate-x-1/2 motion-safe:animate-[avatar-bubble-enter_160ms_ease-out]"
        >
          {bubble.message}
        </span>
      )}

      <div
        ref={frameRef}
        className={cn(
          "avatar-frame pixel-plate flex items-center justify-center relative",
          container,
          padding,
          interactive &&
            "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        )}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={interactive ? "Avatar — click for a message" : undefined}
        onClick={interactive ? handleAvatarClick : undefined}
        onKeyDown={interactive ? handleAvatarKeyDown : undefined}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {src ? (
          <div className="relative w-full h-full">
            <Image
              src={src}
              alt={alt}
              width={image}
              height={image}
              className="avatar-image rounded pixel-art w-full h-full"
            />
          </div>
        ) : (
          <div className="w-full h-full rounded-full bg-accent-soft flex items-center justify-center text-2xl font-bold text-accent">
            {fallback || alt.charAt(0).toUpperCase()}
          </div>
        )}

        {showStatus && (
          <span
            className="avatar-status-dot"
            role="status"
            aria-label="Available"
          />
        )}
      </div>
    </div>
  );
}
