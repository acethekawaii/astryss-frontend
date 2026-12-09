"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { Rive } from "@rive-app/canvas";

import RiveCanvas from "@/shared/components/rive-canvas";
import type { RiveRuntime } from "@/shared/lib/rive";
import { SANTA_HAT_SRC } from "@/shared/lib/santa-hat-season";
import { followAstronautPose } from "./astronaut-pose";

import "./hero-astronaut.css";

/**
 * Astryss, the homepage astronaut, as wide as his parent at the artboard's 600 × 560 aspect ratio. In
 * season he wears the Santa hat: it turns with his gaze, and comes off while he flies, reads or
 * bounces. The hat reaches above his box, and below md, where he sits under the text, room is left
 * above him for it.
 */
export default function HeroAstronaut() {
  const boxRef = useRef<HTMLDivElement>(null);
  const hatRef = useRef<HTMLDivElement>(null);
  const [isWearingHat, setIsWearingHat] = useState(false);
  const [isPosing, setIsPosing] = useState(false);

  const putOnHat = (rive: Rive, runtime: RiveRuntime) => {
    const box = boxRef.current;
    const hat = hatRef.current;
    // Out of season the hat has no box, so there is nothing to keep on his head.
    if (!box || !hat || getComputedStyle(hat).display === "none") return;

    const viewModel = rive.viewModelInstance;
    const gazeX = viewModel?.number("gazeX");
    const gazeY = viewModel?.number("gazeY");
    // Straight to the element: gaze changes every frame while the pointer is over him.
    const followGaze = () => {
      if (gazeX) hat.style.setProperty("--gaze-x", String(gazeX.value));
      if (gazeY) hat.style.setProperty("--gaze-y", String(gazeY.value));
    };
    followGaze();
    gazeX?.on(followGaze);
    gazeY?.on(followGaze);
    const stopFollowingPose = followAstronautPose(rive, runtime, box, setIsPosing);
    setIsWearingHat(true);

    return () => {
      gazeX?.off(followGaze);
      gazeY?.off(followGaze);
      stopFollowingPose();
    };
  };

  return (
    <>
      <div className="astronaut-hat-room" />
      <div ref={boxRef} className="relative aspect-600/560">
        <RiveCanvas
          src="/assets/rive/astronaut.riv"
          artboard="Astryss-Idle"
          stateMachine="Astryss Idle"
          label="Astryss the astronaut"
          onLoad={putOnHat}
        />
        <div
          ref={hatRef}
          aria-hidden
          className="astronaut-hat"
          data-worn={isWearingHat || undefined}
          data-posing={isPosing || undefined}
        >
          <Image src={SANTA_HAT_SRC} alt="" width={440} height={340} loading="eager" draggable={false} />
        </div>
      </div>
    </>
  );
}
