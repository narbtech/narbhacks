/**
 * Remembering, replaying and resetting the tutorial. Free of React so menus
 * (More, profile) can import it without pulling in the tour itself.
 */
export type TourId = "home" | "configurator";

const KEY = "gunsemble.tutorial.v1";

/** Used when storage is unavailable: show each tour at most once per page load. */
const memory: Record<TourId, boolean> = { home: false, configurator: false };

function readStore(): Partial<Record<TourId, boolean>> {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Partial<Record<TourId, boolean>>)
      : {};
  } catch {
    return {};
  }
}

export function hasSeenTutorial(id: TourId): boolean {
  if (memory[id]) return true;
  if (typeof window === "undefined") return true;
  return readStore()[id] === true;
}

export function markTutorialSeen(id: TourId): void {
  memory[id] = true;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ ...readStore(), [id]: true })
    );
  } catch {
    // storage blocked: the in-memory flag still stops a repeat on this page load
  }
}

/** Forget that the tutorial was shown, so each screen offers it again on the next visit. */
export function resetTutorial(): void {
  memory.home = false;
  memory.configurator = false;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // nothing stored, nothing to forget
  }
}

type Request = { which?: TourId };
type Listener = (req: Request) => void;
const listeners = new Set<Listener>();
let pending: Request | null = null;

/**
 * Run the tour now. Without an argument it is the tour for the screen that is
 * showing; with one for the other screen, the app moves there first.
 */
export function startTutorial(which?: TourId): void {
  const req: Request = { which };
  if (listeners.size === 0) {
    pending = req;
    return;
  }
  for (const fn of listeners) fn(req);
}

/** For the host: listen for `startTutorial` calls, and receive one made before it mounted. */
export function onTutorialRequest(fn: Listener): () => void {
  listeners.add(fn);
  if (pending) {
    const req = pending;
    pending = null;
    queueMicrotask(() => fn(req));
  }
  return () => {
    listeners.delete(fn);
  };
}

// TEMP-TEST-HOOK
if (typeof window !== "undefined") {
  (window as unknown as Record<string, unknown>).__gsTutorial = {
    startTutorial,
    resetTutorial,
  };
}
