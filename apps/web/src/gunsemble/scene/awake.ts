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
 * button that moves the camera) calls it once.
 */

let last = 0;
let wake: (() => void) | null = null;

/** Ask for frames from now until the viewer has been idle again. */
export function keepAwake(): void {
  last = typeof performance === "undefined" ? 0 : performance.now();
  wake?.();
}

/** When frames were last asked for (`performance.now()` time). */
export function lastActivity(): number {
  return last;
}

/** The mounted viewer supplies how to resume drawing; `null` when it unmounts. */
export function setWakeHandler(fn: (() => void) | null): void {
  wake = fn;
}
