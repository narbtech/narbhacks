"use client";

import { useStore } from "../../state/store";

/**
 * The play button beside the explode sliders: it runs the explode from
 * where the slider is to the other end, like the breakdown in a studio
 * product video, and back again. Moving the slider stops it; with reduced
 * motion it jumps straight to the end.
 */

let raf = 0;
/** Direction of the last run, for a slider left part-way. */
let direction = 1;

/** Which way the button goes next: out from assembled, back from fully exploded, else onward. */
function nextDirection(explode: number): number {
  return explode <= 0.02 ? 1 : explode >= 0.98 ? -1 : direction;
}

/** Stop a running animation (the slider calls this when it is moved). */
export function stopExplodePlay(): void {
  if (raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  if (useStore.getState().explodePlaying)
    useStore.setState({ explodePlaying: false });
}

/** Start the animation, or stop it if it is running. */
export function playExplode(): void {
  if (raf) {
    stopExplodePlay();
    return;
  }
  const s = useStore.getState();
  const from = s.explode;
  const to = nextDirection(from) > 0 ? 1 : 0;
  direction = to > from ? 1 : -1;
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    s.setExplode(to);
    return;
  }
  const duration = 2900 * Math.abs(to - from) + 150;
  const t0 = performance.now();
  let last = from;
  useStore.setState({ explodePlaying: true });
  const step = (now: number) => {
    // something else moved the explode (a slider, a reset): give way to it
    if (Math.abs(useStore.getState().explode - last) > 0.002) {
      raf = 0;
      useStore.setState({ explodePlaying: false });
      return;
    }
    const k = Math.min(1, (now - t0) / duration);
    useStore.getState().setExplode(from + (to - from) * k);
    last = useStore.getState().explode;
    if (k < 1) raf = requestAnimationFrame(step);
    else {
      raf = 0;
      useStore.setState({ explodePlaying: false });
    }
  };
  raf = requestAnimationFrame(step);
}

/** Play or stop the explode animation. `small` for the compact toolbar slider. */
export function ExplodePlayButton({ small }: { small?: boolean }) {
  const explode = useStore((s) => s.explode);
  const playing = useStore((s) => s.explodePlaying);
  const label = playing
    ? "Stop the animation"
    : nextDirection(explode) < 0
      ? "Animate it back together"
      : "Animate the breakdown";
  return (
    <button
      type="button"
      onClick={() => playExplode()}
      aria-label={label}
      title={label}
      aria-pressed={playing}
      data-small={small ? "" : undefined}
      className="gs-explay"
    >
      <svg
        viewBox="0 0 24 24"
        width={13}
        height={13}
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          d={
            playing
              ? "M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"
              : "M8 5.2v13.6L18.6 12z"
          }
        />
      </svg>
    </button>
  );
}
