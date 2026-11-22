"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { BRAND_DOT, LETTERS, RETICLE } from "../kit/brand";
import { introDone } from "../tutorial/ready";

/**
 * Startup animation: the dot of a reflex sight racks into focus, the sight
 * draws itself around it, and the word spells out. Plays once per browser
 * session (and again on `replayIntro()`), never blocks the page underneath,
 * and always removes itself.
 *
 * First paint: the server and the first client render both produce the same
 * plain graphite cover (no logo), so the page never shows and then gets
 * covered. A layout effect then either starts the show or removes the cover
 * before the browser paints the hydrated page. If scripts never run, a CSS
 * fail-safe fades the cover away on its own.
 */

const FLAG = "gunsemble:intro-seen";
const REPLAY_EVENT = "gunsemble:replay-intro";
/** Length of the show and of the fade at its end, in ms. */
const SHOW_MS = 3150;
const REDUCED_MS = 1000;
const HARD_LIMIT_MS = 5000;
/** Where the dot sits before the camera pulls back to the whole logo, in logo units. */
const DOT_X = 60;
const WORD_CENTRE = 1033 / 2;

type Phase = "pending" | "play" | "leaving" | "gone";

/** Play the startup animation again (for example from a menu item). */
export function replayIntro(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(REPLAY_EVENT));
}

function readSeen(): boolean {
  try {
    return window.sessionStorage.getItem(FLAG) === "1";
  } catch {
    return false;
  }
}

function markSeen(): void {
  try {
    window.sessionStorage.setItem(FLAG, "1");
  } catch {
    /* storage blocked: the component only plays once per page load anyway */
  }
}

/** Timings in seconds. */
const LETTER_START = 1.2;
const LETTER_STEP = 0.075;

const CSS = `
.gsi-root{position:fixed;inset:0;z-index:1000;background:var(--color-ink-950,#06080b);
  display:flex;align-items:center;justify-content:center;
  padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
  color:var(--color-fog-50,#f4f7fb);overflow:hidden;touch-action:manipulation}
.gsi-skip{display:none}
.gsi-pending{animation:gsi-failsafe .3s 4s both}
.gsi-play{animation:gsi-out .45s ${(SHOW_MS - 450) / 1000}s cubic-bezier(.4,0,.2,1) both}
.gsi-leaving{animation:gsi-out .18s linear both}
.gsi-stage{display:flex;flex-direction:column;align-items:center;width:100%;padding:0 16px;box-sizing:border-box}
.gsi-svg{display:block;width:min(92vw,1180px);height:auto;overflow:visible}
.gsi-tag{margin:clamp(20px,4.5vw,44px) 0 0;font-family:var(--font-display,sans-serif);font-weight:500;
  text-transform:uppercase;letter-spacing:.34em;padding-left:.34em;text-align:center;
  font-size:clamp(10px,1.7vw,15px);color:var(--color-fog-300,#b4bfcd);
  animation:gsi-fade .5s 2s cubic-bezier(.3,0,.2,1) both}
.gsi-cam{transform-origin:${DOT_X}px ${DOT_X}px;animation:gsi-cam 1.9s cubic-bezier(.62,0,.22,1) both}
.gsi-bloom{transform-box:fill-box;transform-origin:center;animation:gsi-bloom 1.4s .2s linear both}
.gsi-dot{transform-box:fill-box;transform-origin:center;animation:gsi-dot .95s .2s cubic-bezier(.3,0,.2,1) both}
.gsi-ring{stroke-dasharray:1;animation:gsi-ring .75s .95s linear both}
.gsi-tick{stroke-dasharray:1;animation:gsi-draw .24s cubic-bezier(.3,0,.2,1) both}
.gsi-draw{stroke-dasharray:1;animation:gsi-draw .42s cubic-bezier(.45,0,.15,1) both}
.gsi-wipe{transform-box:fill-box;transform-origin:0 50%;animation:gsi-wipe .36s cubic-bezier(.45,0,.15,1) both}
.gsi-fill{animation:gsi-fade .16s linear both}
@keyframes gsi-cam{
  0%,50%{transform:translate(${WORD_CENTRE - DOT_X}px,0) scale(1.9)}
  100%{transform:translate(0,0) scale(1)}}
@keyframes gsi-bloom{
  0%{opacity:0;transform:translate(-26px,-14px) scale(3.4)}
  34%{opacity:.85}
  68%{opacity:.6;transform:translate(0,0) scale(1)}
  78%{opacity:.62}
  82%{opacity:.3}
  88%{opacity:.7}
  100%{opacity:0;transform:translate(0,0) scale(1.5)}}
@keyframes gsi-dot{
  0%{opacity:0;transform:translate(-12px,-7px) scale(5.5);filter:blur(16px)}
  20%{opacity:.8}
  62%{opacity:1;transform:translate(0,0) scale(.86);filter:blur(0)}
  80%{transform:scale(1.04)}
  86%{opacity:.45;transform:scale(1)}
  92%{opacity:1}
  100%{opacity:1;transform:scale(1);filter:blur(0)}}
@keyframes gsi-ring{
  0%{stroke-dashoffset:1;opacity:0}
  1%{opacity:1}
  80%{stroke-dashoffset:.13;animation-timing-function:cubic-bezier(.3,0,.2,1)}
  100%{stroke-dashoffset:0;opacity:1}}
@keyframes gsi-draw{
  0%{stroke-dashoffset:1;opacity:0}
  1%{opacity:1}
  100%{stroke-dashoffset:0;opacity:1}}
@keyframes gsi-wipe{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes gsi-fade{from{opacity:0}to{opacity:1}}
@keyframes gsi-out{from{opacity:1}to{opacity:0;visibility:hidden;pointer-events:none}}
@keyframes gsi-failsafe{from{opacity:1}to{opacity:0;visibility:hidden;pointer-events:none}}
@media (prefers-reduced-motion:reduce){
  .gsi-root *{animation:none!important}
  .gsi-play{animation:gsi-out .4s .5s linear both!important}
}
`;

export function SplashIntro() {
  const [phase, setPhase] = useState<Phase>("pending");
  const [run, setRun] = useState(0);
  const decided = useRef(false);
  const clipBase = useId().replace(/[^a-zA-Z0-9]/g, "");

  // Decide before the first hydrated paint: play, or remove the cover.
  useLayoutEffect(() => {
    if (decided.current) return;
    decided.current = true;
    if (readSeen()) {
      setPhase("gone");
    } else {
      markSeen();
      setPhase("play");
    }
  }, []);

  // Replay on request.
  useEffect(() => {
    const onReplay = () => {
      setRun((n) => n + 1);
      setPhase("play");
    };
    window.addEventListener(REPLAY_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_EVENT, onReplay);
  }, []);

  // Tell the tutorial the moment the cover is gone, so the two never overlap.
  useEffect(() => {
    if (phase === "gone") introDone();
  }, [phase]);

  // While playing: skip on any input, and always finish.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `run` restarts the timers on replay
  useEffect(() => {
    if (phase !== "play") return;
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const skip = () => setPhase("leaving");
    const events = ["pointerdown", "keydown", "touchstart", "wheel"] as const;
    for (const e of events)
      window.addEventListener(e, skip, { passive: true, capture: true });
    const end = window.setTimeout(
      () => setPhase("gone"),
      reduced ? REDUCED_MS : SHOW_MS + 100
    );
    const hard = window.setTimeout(() => setPhase("gone"), HARD_LIMIT_MS);
    return () => {
      for (const e of events)
        window.removeEventListener(e, skip, { capture: true });
      window.clearTimeout(end);
      window.clearTimeout(hard);
    };
  }, [phase, run]);

  useEffect(() => {
    if (phase !== "leaving") return;
    const t = window.setTimeout(() => setPhase("gone"), 220);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === "gone") return null;

  const playing = phase === "play" || phase === "leaving";
  const cls =
    phase === "pending"
      ? "gsi-pending"
      : phase === "leaving"
        ? "gsi-leaving"
        : "gsi-play";

  return (
    <div className={`gsi-root ${cls}`} key={run} suppressHydrationWarning>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static keyframes, no user input */}
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {phase === "pending" ? (
        // Runs while the page is parsed, before hydration: a returning visitor
        // never sees the cover. The class mismatch is intended (suppressed above).
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static script, no user input
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem(${JSON.stringify(FLAG)})==="1")document.currentScript.parentNode.classList.add("gsi-skip")}catch(e){}`,
          }}
        />
      ) : null}
      <span className="sr-only">Gunsemble</span>
      {playing ? (
        <div className="gsi-stage" aria-hidden="true">
          <svg
            className="gsi-svg"
            viewBox="0 0 1033 120"
            focusable="false"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id={`${clipBase}-glow`}>
                <stop offset="0" stopColor={BRAND_DOT} stopOpacity="0.95" />
                <stop offset="0.18" stopColor={BRAND_DOT} stopOpacity="0.5" />
                <stop offset="0.5" stopColor={BRAND_DOT} stopOpacity="0.12" />
                <stop offset="1" stopColor={BRAND_DOT} stopOpacity="0" />
              </radialGradient>
              {LETTERS.filter((l) => l.points).map((l) => (
                <clipPath key={l.x} id={`${clipBase}-c${l.x}`}>
                  <rect
                    className="gsi-wipe"
                    x="-14"
                    y="-14"
                    width="130"
                    height="128"
                    style={{
                      animationDelay: `${LETTER_START + LETTERS.indexOf(l) * LETTER_STEP}s`,
                    }}
                  />
                </clipPath>
              ))}
            </defs>
            <g className="gsi-cam">
              <g transform="translate(10 10)">
                <circle
                  className="gsi-bloom"
                  cx={RETICLE.dot.cx}
                  cy={RETICLE.dot.cy}
                  r="62"
                  fill={`url(#${clipBase}-glow)`}
                />
                <path
                  className="gsi-ring"
                  d={RETICLE.ring}
                  pathLength={1}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinejoin="miter"
                />
                {RETICLE.hashes.map((d, i) => (
                  <path
                    key={d}
                    className="gsi-tick"
                    d={d}
                    pathLength={1}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    style={{ animationDelay: `${1.05 + i * 0.07}s` }}
                  />
                ))}
                <circle
                  className="gsi-dot"
                  cx={RETICLE.dot.cx}
                  cy={RETICLE.dot.cy}
                  r={RETICLE.dot.r}
                  fill={BRAND_DOT}
                />
              </g>
              {LETTERS.map((l, i) => {
                const delay = `${LETTER_START + i * LETTER_STEP}s`;
                const transform = `translate(${l.x + 10} 10)`;
                return l.d ? (
                  <path
                    key={l.x}
                    className="gsi-draw"
                    d={l.d}
                    pathLength={1}
                    transform={transform}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="20"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    style={{ animationDelay: delay }}
                  />
                ) : (
                  <polygon
                    key={l.x}
                    className="gsi-fill"
                    points={l.points}
                    transform={transform}
                    fill="currentColor"
                    clipPath={`url(#${clipBase}-c${l.x})`}
                    style={{ animationDelay: delay }}
                  />
                );
              })}
            </g>
          </svg>
          <p className="gsi-tag">Build It. See It. Own It.</p>
        </div>
      ) : null}
    </div>
  );
}
