"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useStore } from "../../state/store";
import { useBrandStyle } from "../kit/brand";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { useNav } from "../nav";
import {
  hasSeenTutorial,
  markTutorialSeen,
  onTutorialRequest,
  type TourId,
} from "./control";
import { whenIntroDone } from "./ready";
import { type Side, type StepDef, TOURS } from "./steps";

export { resetTutorial, startTutorial } from "./control";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const PAD = 6;
const MARGIN = 12;
const GAP = 14;
const CARD_W = 340;
const PHONE_MAX = 640;
/** How long a missing target is waited for before its step is skipped. */
const GRACE_MS = 1500;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const needsTarget = (s: StepDef) => s.anchors.length > 0 || !!s.selectors;

function isShown(el: Element, needInView: boolean): boolean {
  if (!el.isConnected || el.closest("[inert]")) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const cs = getComputedStyle(el);
  if (cs.visibility === "hidden" || cs.display === "none") return false;
  if (needInView) {
    if (
      r.right <= 0 ||
      r.bottom <= 0 ||
      r.left >= window.innerWidth ||
      r.top >= window.innerHeight
    )
      return false;
  }
  return true;
}

/** The first visible element for a step: its `data-tour` names, then the plain selectors. */
function findTarget(step: StepDef): Element | null {
  const needInView = !step.scroll;
  const lists: string[] = [
    ...step.anchors.map((a) => `[data-tour="${a}"]`),
    ...(step.selectors ?? []),
  ];
  for (const sel of lists) {
    let found: NodeListOf<Element>;
    try {
      found = document.querySelectorAll(sel);
    } catch {
      continue;
    }
    for (const el of found) if (isShown(el, needInView)) return el;
  }
  return null;
}

function holeOf(r: DOMRect): Box {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const x = Math.max(0, r.left - PAD);
  const y = Math.max(0, r.top - PAD);
  const right = Math.min(vw, r.right + PAD);
  const bottom = Math.min(vh, r.bottom + PAD);
  return { x, y, w: Math.max(0, right - x), h: Math.max(0, bottom - y) };
}

const sameBox = (a: Box | null, b: Box) =>
  !!a &&
  Math.abs(a.x - b.x) < 0.5 &&
  Math.abs(a.y - b.y) < 0.5 &&
  Math.abs(a.w - b.w) < 0.5 &&
  Math.abs(a.h - b.h) < 0.5;

function overlap(a: Box, b: Box): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/** Card position beside the target on a wide screen: first side that fits, else the least overlap. */
function placeFloat(
  box: Box,
  size: { w: number; h: number },
  vw: number,
  vh: number,
  order: Side[]
): { left: number; top: number } {
  const cx = (x: number) =>
    Math.min(Math.max(MARGIN, x), Math.max(MARGIN, vw - size.w - MARGIN));
  const cy = (y: number) =>
    Math.min(Math.max(MARGIN, y), Math.max(MARGIN, vh - size.h - MARGIN));
  const cand: Record<Side, { left: number; top: number; fits: boolean }> = {
    right: {
      left: box.x + box.w + GAP,
      top: cy(box.y + box.h / 2 - size.h / 2),
      fits: box.x + box.w + GAP + size.w <= vw - MARGIN,
    },
    left: {
      left: box.x - GAP - size.w,
      top: cy(box.y + box.h / 2 - size.h / 2),
      fits: box.x - GAP - size.w >= MARGIN,
    },
    below: {
      left: cx(box.x + box.w / 2 - size.w / 2),
      top: box.y + box.h + GAP,
      fits: box.y + box.h + GAP + size.h <= vh - MARGIN,
    },
    above: {
      left: cx(box.x + box.w / 2 - size.w / 2),
      top: box.y - GAP - size.h,
      fits: box.y - GAP - size.h >= MARGIN,
    },
  };
  for (const side of order) if (cand[side].fits) return cand[side];
  // nothing fits cleanly (a very large target): take the corner it covers least
  const options = [
    { left: cx(vw), top: cy(vh) },
    { left: MARGIN, top: cy(vh) },
    { left: cx(vw), top: MARGIN },
    { left: MARGIN, top: MARGIN },
    ...order.map((s) => ({ left: cx(cand[s].left), top: cy(cand[s].top) })),
  ];
  let best = options[0];
  let bestArea = Number.POSITIVE_INFINITY;
  for (const o of options) {
    const area = overlap(box, { x: o.left, y: o.top, w: size.w, h: size.h });
    if (area < bestArea) {
      best = o;
      bestArea = area;
    }
  }
  return best;
}

/** `--gs-bottom-bar` may be a calc() with a safe-area term, so let the browser resolve it. */
function makeBarProbe(): HTMLDivElement {
  const probe = document.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;height:var(--gs-bottom-bar, 0px)";
  document.body.appendChild(probe);
  return probe;
}

function useMedia(query: string): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia(query);
    const update = () => setOn(mql.matches);
    update();
    mql.addEventListener?.("change", update);
    window.addEventListener("resize", update);
    return () => {
      mql.removeEventListener?.("change", update);
      window.removeEventListener("resize", update);
    };
  }, [query]);
  return on;
}

const tourFor = (route: string): TourId | null =>
  route === "home" ? "home" : route === "configurator" ? "configurator" : null;

interface Session {
  id: TourId;
  steps: StepDef[];
}

export function TutorialHost() {
  const nav = useNav();
  const navRef = useRef(nav);
  navRef.current = nav;
  const brand = useBrandStyle();
  const touch = useMedia("(pointer: coarse)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");

  const [session, setSession] = useState<Session | null>(null);
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [bar, setBar] = useState(0);
  const [vp, setVp] = useState({ w: 1280, h: 800 });
  const [size, setSize] = useState({ w: CARD_W, h: 220 });
  const [anim, setAnim] = useState(false);

  const tokenRef = useRef(0);
  const queued = useRef<TourId | null>(null);
  const dirRef = useRef<1 | -1>(1);
  const returnFocus = useRef<HTMLElement | null>(null);
  const scrollAtStart = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const bodyId = useId();

  const finish = useCallback(() => {
    setSession(null);
    setBox(null);
    setAnim(false);
    const y = scrollAtStart.current;
    scrollAtStart.current = null;
    if (y !== null && Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
    const back = returnFocus.current;
    returnFocus.current = null;
    if (back?.isConnected) back.focus({ preventScroll: true });
  }, []);

  const launch = useCallback(async (id: TourId, forced: boolean) => {
    const token = ++tokenRef.current;
    const alive = () => tokenRef.current === token;
    if (!forced) await whenIntroDone();
    if (!alive()) return;
    const t0 = Date.now();
    const cap = id === "configurator" ? 25000 : 6000;
    while (alive()) {
      if (useStore.getState().status === "ready") break;
      if (Date.now() - t0 > cap) {
        if (id === "configurator") return;
        break;
      }
      await sleep(150);
    }
    if (!alive()) return;
    await sleep(400);
    if (!alive()) return;
    if (!forced && hasSeenTutorial(id)) return;
    const steps = TOURS[id].filter((s) => !needsTarget(s) || findTarget(s));
    if (!steps.some(needsTarget)) return;
    markTutorialSeen(id);
    returnFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    scrollAtStart.current = window.scrollY;
    dirRef.current = 1;
    setAnim(false);
    setBox(null);
    setIndex(0);
    setSession({ id, steps });
  }, []);

  // first visit to a screen, and the screen changing under a running tour
  const route = nav.current;
  useEffect(() => {
    setSession(null);
    const id = tourFor(route);
    if (!id) return;
    const forced = queued.current === id;
    if (forced) queued.current = null;
    else if (hasSeenTutorial(id)) return;
    void launch(id, forced);
    return () => {
      tokenRef.current++;
    };
  }, [route, launch]);

  // `startTutorial()` from menus
  useEffect(
    () =>
      onTutorialRequest((req) => {
        const here = tourFor(navRef.current.current);
        const id = req.which ?? here;
        if (!id) return;
        if (id !== here) {
          queued.current = id;
          navRef.current.go(id);
          return;
        }
        setSession(null);
        void launch(id, true);
      }),
    [launch]
  );

  const steps = session?.steps ?? [];
  const closing = !!session && index >= steps.length;
  const step: StepDef | null = session && !closing ? steps[index] : null;
  const targeted = !!step && needsTarget(step);

  const stepAway = useCallback(() => {
    setIndex((i) => {
      const n = dirRef.current < 0 ? i - 1 : i + 1;
      if (n < 0) {
        dirRef.current = 1;
        return i + 1;
      }
      return n;
    });
  }, []);

  const total = steps.length;
  const next = useCallback(() => {
    dirRef.current = 1;
    if (index >= total) finish();
    else setIndex(index + 1);
  }, [index, total, finish]);
  const back = useCallback(() => {
    dirRef.current = -1;
    setIndex(Math.max(0, index - 1));
  }, [index]);

  // follow the target: look it up, keep its box current, skip the step if it is gone
  useEffect(() => {
    if (!session) return;
    const measureViewport = () =>
      setVp((v) =>
        v.w === window.innerWidth && v.h === window.innerHeight
          ? v
          : { w: window.innerWidth, h: window.innerHeight }
      );
    measureViewport();
    if (!step || !targeted) {
      setBox(null);
      window.addEventListener("resize", measureViewport);
      return () => window.removeEventListener("resize", measureViewport);
    }
    const probe = makeBarProbe();
    let el: Element | null = null;
    let scrolled = false;
    let lostAt = performance.now();
    setBox(null);
    const measure = () => {
      measureViewport();
      if (!el || !isShown(el, !step.scroll)) {
        el = findTarget(step);
        if (el && step.scroll && !scrolled) {
          scrolled = true;
          el.scrollIntoView({ block: "center", inline: "nearest" });
        }
      }
      if (!el) {
        if (performance.now() - lostAt > GRACE_MS) stepAway();
        return;
      }
      lostAt = performance.now();
      const b = holeOf(el.getBoundingClientRect());
      setBox((prev) => (sameBox(prev, b) ? prev : b));
      setBar(probe.offsetHeight);
    };
    measure();
    const iv = window.setInterval(measure, 100);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    window.visualViewport?.addEventListener("resize", measure);
    return () => {
      window.clearInterval(iv);
      probe.remove();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, [session, step, targeted, stepAway]);

  const placed = !!session && (!targeted || box !== null);

  // moving spotlight only after the first placement, and never with reduced motion
  useEffect(() => {
    if (!placed) return;
    const r = requestAnimationFrame(() => setAnim(true));
    return () => cancelAnimationFrame(r);
  }, [placed]);

  // card size
  useEffect(() => {
    const el = cardRef.current;
    if (!el || !placed) return;
    const read = () =>
      setSize((s) =>
        Math.abs(s.w - el.offsetWidth) < 1 &&
        Math.abs(s.h - el.offsetHeight) < 1
          ? s
          : { w: el.offsetWidth, h: el.offsetHeight }
      );
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [placed]);

  // focus the card on every step so it is read out and the keyboard starts there
  // biome-ignore lint/correctness/useExhaustiveDependencies: refocus when the step changes
  useEffect(() => {
    if (!placed) return;
    const r = requestAnimationFrame(() =>
      cardRef.current?.focus({ preventScroll: true })
    );
    return () => cancelAnimationFrame(r);
  }, [placed, index]);

  // keyboard
  useEffect(() => {
    if (!session) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Escape") {
        e.preventDefault();
        finish();
        return;
      }
      const t = e.target instanceof Element ? e.target : null;
      const inCard = !!t && !!cardRef.current?.contains(t);
      const free = !t || t === document.body || t === document.documentElement;
      if (!(inCard || free)) return;
      const onButton = !!t?.closest("button, a");
      if (e.key === "ArrowRight" || (e.key === "Enter" && !onButton)) {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        back();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [session, next, back, finish]);

  if (!session || typeof document === "undefined") return null;

  const phone = vp.w < PHONE_MAX;
  const motion = anim && !reduced;
  const ease = "220ms cubic-bezier(0.2, 0, 0, 1)";
  const move = (props: string): CSSProperties =>
    motion
      ? {
          transition: props
            .split(",")
            .map((p) => `${p} ${ease}`)
            .join(", "),
        }
      : {};

  const dim = "pointer-events-auto absolute bg-ink-950/70";
  const px = (n: number) => `${Math.max(0, n)}px`;
  const rects: { l: number; t: number; w: number; h: number }[] = box
    ? [
        { l: 0, t: 0, w: vp.w, h: box.y },
        { l: 0, t: box.y + box.h, w: vp.w, h: vp.h - box.y - box.h },
        { l: 0, t: box.y, w: box.x, h: box.h },
        { l: box.x + box.w, t: box.y, w: vp.w - box.x - box.w, h: box.h },
      ]
    : [{ l: 0, t: 0, w: vp.w, h: vp.h }];

  // card placement
  const floating = !phone && box !== null && !closing;
  const docked = phone && box !== null && !closing;
  let cardStyle: CSSProperties;
  if (floating && box && step) {
    const pos = placeFloat(
      box,
      size,
      vp.w,
      vp.h,
      step.prefer ?? ["right", "left", "below", "above"]
    );
    cardStyle = {
      left: pos.left,
      top: pos.top,
      width: `min(${CARD_W}px, calc(100vw - ${MARGIN * 2}px))`,
      ...move("left,top"),
    };
  } else if (docked && box) {
    const freeTop = box.y;
    const freeBottom = vp.h - (box.y + box.h) - bar;
    const atTop = freeTop > freeBottom;
    cardStyle = {
      left: MARGIN,
      right: MARGIN,
      marginInline: "auto",
      maxWidth: 440,
      ...(atTop
        ? { top: "max(12px, env(safe-area-inset-top))" }
        : {
            bottom: `calc(${bar}px + max(12px, env(safe-area-inset-bottom)))`,
          }),
    };
  } else {
    cardStyle = {
      left: MARGIN,
      right: MARGIN,
      top: "50%",
      transform: "translateY(-50%)",
      marginInline: "auto",
      width: `min(${CARD_W + 40}px, calc(100vw - ${MARGIN * 2}px))`,
    };
  }

  const title = closing ? "That is the tour" : (step?.title ?? "");
  const eyebrow = closing ? "Tour complete" : `Step ${index + 1} of ${total}`;

  return createPortal(
    <div
      className="gs-tour fixed inset-0 z-[900] font-sans"
      style={{ ...brand, pointerEvents: "none" }}
      data-tutorial="host"
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {placed ? `${eyebrow}: ${title}` : ""}
      </div>

      {/* dimmed page: four panels around the target, so the target stays clear */}
      {rects.map((r, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed set of four panels
          key={i}
          aria-hidden="true"
          className={dim}
          style={{
            left: px(r.l),
            top: px(r.t),
            width: px(r.w),
            height: px(r.h),
            ...move("left,top,width,height"),
          }}
        />
      ))}
      {box ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute rounded-[10px] border-2 border-accent"
            style={{
              left: box.x,
              top: box.y,
              width: box.w,
              height: box.h,
              ...move("left,top,width,height"),
            }}
          />
          {step?.interactive ? null : (
            <div
              aria-hidden="true"
              className="pointer-events-auto absolute"
              style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
            />
          )}
        </>
      ) : null}

      {placed ? (
        <div
          ref={cardRef}
          role="dialog"
          aria-labelledby={titleId}
          aria-describedby={bodyId}
          tabIndex={-1}
          className={cn(
            "pointer-events-auto absolute max-h-[calc(100dvh-24px)] overflow-y-auto rounded-panel border border-ink-500 bg-ink-850 p-4 shadow-panel outline-none"
          )}
          style={cardStyle}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="gs-eyebrow">
              {closing ? (
                eyebrow
              ) : (
                <>
                  Step <span className="gs-num text-accent">{index + 1}</span>{" "}
                  of <span className="gs-num">{total}</span>
                </>
              )}
            </p>
            {closing ? null : (
              <div
                className="flex min-w-0 flex-1 justify-end gap-1"
                aria-hidden="true"
              >
                {steps.map((s, i) => (
                  <span
                    key={s.id}
                    className={cn(
                      "h-1 w-4 max-w-full rounded-full",
                      i <= index ? "bg-accent" : "bg-ink-600"
                    )}
                  />
                ))}
              </div>
            )}
          </div>
          <h2
            id={titleId}
            className="mt-2 font-display text-xl font-semibold leading-tight text-fog-50"
          >
            {title}
          </h2>
          <div
            id={bodyId}
            className="mt-1.5 text-[14px] leading-relaxed text-fog-300"
          >
            {closing ? (
              <p>
                You can replay this tour any time from the More menu or your
                profile menu.
              </p>
            ) : step ? (
              step.id === "fit" ? (
                step.body(touch)
              ) : (
                <p>{step.body(touch)}</p>
              )
            ) : null}
          </div>
          <div className="mt-4 flex items-center justify-between gap-2">
            {closing ? (
              <span />
            ) : (
              <Button variant="ghost" onClick={finish}>
                Skip tour
              </Button>
            )}
            <div className="flex items-center gap-2">
              {index > 0 ? (
                <Button variant="secondary" onClick={back}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back
                </Button>
              ) : null}
              <Button variant="primary" onClick={next}>
                {closing ? "Done" : "Next"}
                {closing ? null : <ArrowRight size={16} aria-hidden="true" />}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>,
    document.body
  );
}
