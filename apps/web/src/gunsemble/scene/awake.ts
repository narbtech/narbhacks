/**
 * The viewer draws only while something is happening.
 *
 * A WebGL view that redraws sixty times a second while nothing moves keeps a
 * phone's graphics chip busy, which makes the menus over it stutter and
 * drains the battery. So the viewer notes the last time anything asked for
 * frames and stops drawing a moment after; any touch on the model, any change
 * to the build and any camera command wakes it at once.
 *
 * Code that animates over several frames calls `keepAwake()` each frame until
 * it has settled. Code that starts a change from outside the render loop (a
 * button that moves the camera) calls it once. A change that needs exactly
 * one new picture and no animation (a texture arriving, a label toggled)
 * calls `requestFrame()`, which draws once without waking the loop.
 */

let last = 0;
let wake: (() => void) | null = null;
let once: (() => void) | null = null;
let holds = 0;
let onHold: ((held: boolean) => void) | null = null;

/** Ask for frames from now until the viewer has been idle again. */
export function keepAwake(): void {
  last = typeof performance === "undefined" ? 0 : performance.now();
  wake?.();
}

/** Ask for a single frame; does nothing to a loop that is already running. */
export function requestFrame(): void {
  once?.();
}

/** When frames were last asked for (`performance.now()` time). */
export function lastActivity(): number {
  return last;
}

/** The mounted viewer supplies how to resume drawing; `null` when it unmounts. */
export function setWakeHandler(fn: (() => void) | null): void {
  wake = fn;
}

/** The mounted viewer supplies how to draw one frame; `null` when it unmounts. */
export function setFrameHandler(fn: (() => void) | null): void {
  once = fn;
}

/**
 * Stop drawing until the returned function is called, keeping the last frame
 * on screen. Used while new shaders compile, so a part swap shows the old
 * picture for a moment instead of freezing the page.
 */
export function holdFrames(): () => void {
  holds += 1;
  if (holds === 1) onHold?.(true);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    holds -= 1;
    if (holds === 0) onHold?.(false);
  };
}

/** True while something has asked to hold the frames. */
export function framesHeld(): boolean {
  return holds > 0;
}

/** The mounted viewer listens for holds starting and ending. */
export function setHoldHandler(fn: ((held: boolean) => void) | null): void {
  onHold = fn;
}
