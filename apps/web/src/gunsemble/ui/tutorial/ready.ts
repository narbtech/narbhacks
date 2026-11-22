/**
 * A small shared signal between the startup animation and the tutorial.
 *
 * The animation (`ui/intro/SplashIntro.tsx`) calls `introDone()` when it has
 * finished or been skipped, or when it decides not to play at all. The
 * tutorial waits for it so the two never overlap. If nothing calls it, the
 * wait ends by itself four seconds after the tutorial first asks, so the
 * tutorial can never be held up for good.
 */
const FALLBACK_MS = 4000;

let done = false;
let timer: ReturnType<typeof setTimeout> | null = null;
const waiting = new Set<() => void>();

function release(): void {
  done = true;
  if (timer) clearTimeout(timer);
  timer = null;
  for (const fn of waiting) fn();
  waiting.clear();
}

/** Call when the startup animation is over (or will not play). Safe to call twice. */
export function introDone(): void {
  release();
}

export function isIntroDone(): boolean {
  return done;
}

/** Resolves once the intro is over, or after four seconds at the latest. */
export function whenIntroDone(): Promise<void> {
  if (done) return Promise.resolve();
  if (typeof window === "undefined") return Promise.resolve();
  if (!timer) timer = setTimeout(release, FALLBACK_MS);
  return new Promise((resolve) => {
    waiting.add(resolve);
  });
}
