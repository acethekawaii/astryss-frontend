import type { Event as RiveEvent, Rive } from "@rive-app/canvas";

import type { RiveRuntime } from "@/shared/lib/rive";

/** What one advance of the astronaut's state machine reported. */
type Advance = {
  stateChanges: number;
  /** A press or release on the canvas advanced it, with no time passing. */
  isClick: boolean;
  hoverStarted: boolean;
  greetEnded: boolean;
  bounceStarted: boolean;
  readingAskedFor: boolean;
  readingStarted: boolean;
  readingEnded: boolean;
};

/**
 * Follows whether the astronaut is in a pose that carries his head away: flying (a click on his
 * helmet), reading (a click on his body) or the bounce when the pointer leaves his hand. Calls
 * `onChange` when that changes, and returns a function that stops following. It only reads the
 * `Astryss controls` view model.
 *
 * Reading shows in the view model (`readFinished` is false through it), and so does the bounce
 * starting (the `releaseHover` trigger). Fly and the bounce ending show only as state changes, and
 * the file's states are unnamed. So each advance's state changes are matched with the view model
 * changes it reported. A pose counts as started only with a state change to match: under reduced
 * motion the triggers still fire, but no pose plays. State changes left over are read by how the
 * advance came about:
 * - A press or release on the canvas advances the state machine at once, with no time passing.
 *   Left over there, a state change is that click starting a Fly.
 * - Left over in an advance where time passed, it is a pose running its course: the bounce if one
 *   is going, as it is the shorter, otherwise the Fly. With both going, either order leaves the
 *   hat off until both are over.
 *
 * `pointerArea` is an element around the canvas, where presses are noticed before the canvas
 * handles them.
 */
export function followAstronautPose(
  rive: Rive,
  { EventType, Rive: RiveClass }: RiveRuntime,
  pointerArea: HTMLElement,
  onChange: (isPosing: boolean) => void,
): () => void {
  const viewModel = rive.viewModelInstance;
  const hover = viewModel?.boolean("hover");
  const greetFinished = viewModel?.boolean("greetFinished");
  const readHover = viewModel?.boolean("readHover");
  const readFinished = viewModel?.boolean("readFinished");
  const releaseHover = viewModel?.trigger("releaseHover");
  if (!hover || !greetFinished || !readHover || !readFinished || !releaseHover) return () => {};

  let isFlying = false;
  let isBouncing = false;
  // Reading starts with the click that asks for it, and readFinished follows an advance later.
  let isReadingUnderway = false;
  let isPressing = false;
  let isPosing = false;
  let current: Advance | null = null;

  const isReading = () => isReadingUnderway || !readFinished.value;

  const settle = () => {
    const advance = current;
    current = null;
    if (!advance) return;

    let unmatched = advance.stateChanges;
    /** Matches a state change of this advance, if one is left, and says whether it did. */
    const match = () => {
      if (unmatched === 0) return false;
      unmatched -= 1;
      return true;
    };

    if (advance.bounceStarted && match()) isBouncing = true;
    // He starts a greet only from rest: hovering his hand mid-flight or mid-read changes nothing.
    if (advance.hoverStarted && !isFlying && !isReading()) match();
    if (advance.greetEnded) match();
    if (advance.readingAskedFor && !isFlying && readFinished.value && match()) isReadingUnderway = true;
    if (advance.readingStarted) {
      // Asked for mid-flight, reading starts as the Fly ends, in one state change.
      if (!isReadingUnderway) match();
      isReadingUnderway = false;
      isFlying = false;
    }
    if (advance.readingEnded) {
      isReadingUnderway = false;
      // Put down, reading ends with a state change of its own. Cut short by a Fly, its state change
      // came with the click, and was read as the Fly starting.
      if (!readHover.value) match();
    }

    if (advance.isClick) {
      if (unmatched > 0) isFlying = true;
    } else {
      for (; unmatched > 0; unmatched -= 1) {
        if (isBouncing) {
          isBouncing = false;
        } else {
          isFlying = false;
        }
      }
    }

    const nowPosing = isFlying || isBouncing || isReading();
    if (nowPosing !== isPosing) {
      isPosing = nowPosing;
      onChange(nowPosing);
    }
  };

  const currentAdvance = (): Advance => {
    if (!current) {
      current = {
        stateChanges: 0,
        isClick: false,
        hoverStarted: false,
        greetEnded: false,
        bounceStarted: false,
        readingAskedFor: false,
        readingStarted: false,
        readingEnded: false,
      };
      // An advance reports its state changes, then itself, then its view model changes, all in one
      // synchronous run, so a microtask sees the whole advance.
      queueMicrotask(settle);
    }
    return current;
  };

  const onStateChange = (event: RiveEvent) => {
    currentAdvance().stateChanges += Array.isArray(event.data) ? event.data.length : 1;
  };
  const onAdvance = (event: RiveEvent) => {
    const elapsed = typeof event.data === "number" ? event.data : 0;
    if (current) current.isClick = elapsed === 0 && isPressing;
    if (elapsed > 0) isPressing = false;
  };
  const onPress = () => {
    isPressing = true;
  };
  const onHover = () => {
    if (hover.value) currentAdvance().hoverStarted = true;
  };
  const onGreetFinished = () => {
    if (greetFinished.value) currentAdvance().greetEnded = true;
  };
  const onReadHover = () => {
    if (readHover.value) currentAdvance().readingAskedFor = true;
  };
  const onReadFinished = () => {
    if (readFinished.value) {
      currentAdvance().readingEnded = true;
    } else {
      currentAdvance().readingStarted = true;
    }
  };
  const onReleaseHover = () => {
    currentAdvance().bounceStarted = true;
  };

  // State change events are deprecated in favour of the view model, which doesn't report Fly.
  RiveClass.suppressDeprecationWarnings = [...RiveClass.suppressDeprecationWarnings, "state-change-events"];
  rive.on(EventType.StateChange, onStateChange);
  rive.on(EventType.Advance, onAdvance);
  hover.on(onHover);
  greetFinished.on(onGreetFinished);
  readHover.on(onReadHover);
  readFinished.on(onReadFinished);
  releaseHover.on(onReleaseHover);
  for (const type of ["pointerdown", "pointerup"]) {
    pointerArea.addEventListener(type, onPress, { capture: true });
  }

  return () => {
    current = null;
    rive.off(EventType.StateChange, onStateChange);
    rive.off(EventType.Advance, onAdvance);
    hover.off(onHover);
    greetFinished.off(onGreetFinished);
    readHover.off(onReadHover);
    readFinished.off(onReadFinished);
    releaseHover.off(onReleaseHover);
    for (const type of ["pointerdown", "pointerup"]) {
      pointerArea.removeEventListener(type, onPress, { capture: true });
    }
  };
}
