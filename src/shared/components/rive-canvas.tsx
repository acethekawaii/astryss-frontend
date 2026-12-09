"use client";

import { useRef } from "react";

import { cn } from "@/lib/utils";
import { useRive, type RiveLoadHandler, type RiveSource } from "@/shared/hooks/use-rive";

type Props = RiveSource & {
  className?: string;
  /** What the animation shows, for screen readers. Without one, the canvas is hidden from them. */
  label?: string;
  /** Called once the animation has loaded; see {@link RiveLoadHandler}. */
  onLoad?: RiveLoadHandler;
};

/**
 * A Rive animation filling its parent, which should give it a size. The canvas stays empty and
 * transparent until the animation is ready, then fades in.
 */
export default function RiveCanvas({ className, label, onLoad, ...source }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isReady = useRive(canvasRef, source, onLoad);

  return (
    <canvas
      ref={canvasRef}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "block size-full transition-opacity duration-500 ease-out motion-reduce:transition-none",
        isReady ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
