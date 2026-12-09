import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import type { Rive } from "@rive-app/canvas";

import { observeSize, observeVisibility } from "@/shared/lib/element-observers";
import { loadRiveFile, loadRiveRuntime, type RiveRuntime } from "@/shared/lib/rive";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";

export interface RiveSource {
  /** Path of the `.riv` file, as served from `public/`. */
  src: string;
  artboard: string;
  stateMachine: string;
}

/**
 * Runs once the animation has loaded, before its first frame, with the runtime it was made from.
 * What it returns runs before the animation is torn down.
 */
export type RiveLoadHandler = (rive: Rive, runtime: RiveRuntime) => (() => void) | void;

/** The one view model property code sets. Every interaction lives in the files' own listeners. */
const REDUCED_MOTION_PROPERTY = "reducedMotion";

/**
 * Plays a Rive state machine in the canvas and returns whether its first frame is ready.
 *
 * The file loads once the canvas first scrolls into view, and drawing pauses whenever it scrolls
 * back out. The file's `reducedMotion` boolean follows the visitor's reduced motion setting.
 */
export function useRive(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  { src, artboard, stateMachine }: RiveSource,
  onLoad?: RiveLoadHandler,
): boolean {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isPreferenceKnown = prefersReducedMotion !== null;
  const [hasBeenVisible, setHasBeenVisible] = useState(false);
  const [readySource, setReadySource] = useState<string | null>(null);
  const riveRef = useRef<Rive | null>(null);
  const isVisibleRef = useRef(false);
  const sourceKey = `${src}#${artboard}#${stateMachine}`;

  const applyReducedMotion = useEffectEvent((rive: Rive) => {
    setReducedMotion(rive, prefersReducedMotion === true);
  });
  const handleLoad = useEffectEvent((rive: Rive, runtime: RiveRuntime) => onLoad?.(rive, runtime));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    return observeVisibility(canvas, (isVisible) => {
      isVisibleRef.current = isVisible;
      if (isVisible) setHasBeenVisible(true);

      const rive = riveRef.current;
      if (!rive) return;
      if (isVisible) {
        rive.startRendering();
      } else {
        rive.stopRendering();
      }
    });
  }, [canvasRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    // Waiting for the preference means the first frame is already the right one.
    if (!canvas || !isPreferenceKnown || !hasBeenVisible) return;

    let rive: Rive | null = null;
    let stopObservingSize: (() => void) | undefined;
    let undoLoad: (() => void) | void;
    let isCancelled = false;

    Promise.all([loadRiveRuntime(), loadRiveFile(src)])
      .then(([runtime, riveFile]) => {
        if (isCancelled) return;
        const { Rive, Layout, Fit, Alignment } = runtime;

        rive = new Rive({
          canvas,
          riveFile,
          artboard,
          stateMachine,
          autoplay: true,
          autoBind: true,
          layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
          // A finger dragging across the canvas still scrolls the page.
          isTouchScrollEnabled: true,
          // Stops drawing once nothing is moving.
          enableSettling: true,
          onLoad: () => {
            const instance = rive;
            if (isCancelled || !instance) return;

            // Load fires before the first advance, so reduced motion is in place before anything moves.
            applyReducedMotion(instance);
            instance.resizeDrawingSurfaceToCanvas();
            stopObservingSize = observeSize(canvas, () => instance.resizeDrawingSurfaceToCanvas());
            if (!isVisibleRef.current) instance.stopRendering();
            undoLoad = handleLoad(instance, runtime);

            riveRef.current = instance;
            setReadySource(sourceKey);
          },
        });
      })
      .catch((error: unknown) => console.error(`Couldn't load ${src}:`, error));

    return () => {
      isCancelled = true;
      stopObservingSize?.();
      undoLoad?.();
      if (riveRef.current === rive) riveRef.current = null;
      rive?.cleanup();
    };
  }, [canvasRef, src, artboard, stateMachine, sourceKey, isPreferenceKnown, hasBeenVisible]);

  useEffect(() => {
    const rive = riveRef.current;
    if (rive && prefersReducedMotion !== null) setReducedMotion(rive, prefersReducedMotion);
  }, [prefersReducedMotion]);

  return readySource === sourceKey;
}

function setReducedMotion(rive: Rive, isReduced: boolean): void {
  const property = rive.viewModelInstance?.boolean(REDUCED_MOTION_PROPERTY);
  if (property) property.value = isReduced;
}

