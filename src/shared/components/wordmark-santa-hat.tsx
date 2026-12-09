import Image from "next/image";
import { preload } from "react-dom";

import { SANTA_HAT_SRC } from "@/shared/lib/santa-hat-season";

import "./wordmark-santa-hat.css";

/**
 * A Santa hat on the "a" of the "astryss*" wordmark, Dec 1 through Jan 6 (Asia/Manila).
 *
 * Render it as the last child of the wordmark's heading, which must be `position: relative` and hug
 * the word. It is placed against the heading, not a letter, so it holds still while letters animate.
 * Whether it shows is settled before first paint by `santaHatSeasonScript` in the root layout's `<head>`.
 */
export default function WordmarkSantaHat() {
  return (
    <Image
      src={SANTA_HAT_SRC}
      alt=""
      aria-hidden
      width={440}
      height={340}
      loading="eager"
      draggable={false}
      className="wordmark-hat"
    />
  );
}

/**
 * Starts loading the hat from the page's `<head>`. Call it before a page awaits data: the wordmark
 * then streams in after the hat has loaded, instead of showing a beat before it.
 */
export function preloadWordmarkSantaHat() {
  preload(SANTA_HAT_SRC, { as: "image", fetchPriority: "high" });
}
