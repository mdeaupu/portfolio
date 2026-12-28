"use client";

import Image from "next/image";
import { useRef } from "react";
import { cn } from "@/lib/utils";

interface AvatarFrameProps {
  src?: string | null;
  alt: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  fallback?: string;
  showStatus?: boolean;
}

const sizeMap = {
  sm: { container: "w-20 h-20", image: 64, padding: "p-2" },
  md: { container: "w-32 h-32", image: 96, padding: "p-3" },
  lg: { container: "w-40 h-40", image: 120, padding: "p-4" },
};

export function AvatarFrame({
  src,
  alt,
  size = "md",
  className,
  fallback,
  showStatus = false,
}: AvatarFrameProps) {
  const { container, image, padding } = sizeMap[size];
  const frameRef = useRef<HTMLDivElement>(null);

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
      className={cn("avatar-frame-wrapper", className)}
      style={{ perspective: "800px" }}
    >
      <div
        ref={frameRef}
        className={cn(
          "avatar-frame pixel-plate flex items-center justify-center relative",
          container,
          padding
        )}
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
