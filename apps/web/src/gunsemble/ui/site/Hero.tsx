"use client";

import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  Hand,
  LoaderCircle,
} from "lucide-react";
import {
  lazy,
  Suspense,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { firearms, getFirearm } from "../../catalog";
import { typeLabel } from "../../catalog/search";
import type { Firearm, FirearmTypeId, PlatformId } from "../../contracts";
import { loadPlatform } from "../../platforms";
import { bridge } from "../../scene/bridge";
import { useStore } from "../../state/store";
import {
  ExplodePlayButton,
  stopExplodePlay,
} from "../configurator/ExplodePlay";
import { Badge } from "../kit/badge";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { AppLink } from "../nav";
import { tour } from "../tour";
import { HeroSearch } from "./HeroSearch";
import { CropMarks, Wrap } from "./parts";
import { useIsPhone } from "./Sheet";

const Viewer = lazy(() => import("../../scene/Viewer"));

/**
 * Hero firearms, one per platform. The first four are always offered (greyed
 * out if their platform will not load); the rest appear once their platform
 * loads. Each is a researched catalog firearm picked at run time.
 */
const HERO_SLOTS: {
  label: string;
  type: FirearmTypeId;
  prefer?: string;
  always?: boolean;
}[] = [
  {
    label: "AR-15",
    type: "rifle.ar",
    prefer: "bcm-recce-16-mcmr",
    always: true,
  },
  {
    label: "Pistol",
    type: "handgun.striker",
    prefer: "glock-19-gen5-mos",
    always: true,
  },
  {
    label: "AK",
    type: "rifle.ak",
    prefer: "psa-psak-47-gf3-classic",
    always: true,
  },
  {
    label: "Shotgun",
    type: "shotgun.pump",
    prefer: "mossberg-590a1-9-shot",
    always: true,
  },
  { label: "1911", type: "handgun.1911" },
  { label: "Revolver", type: "handgun.revolver" },
  { label: "Bolt action", type: "rifle.bolt" },
  { label: "Lever action", type: "rifle.lever" },
  { label: "Rimfire", type: "rifle.rimfire" },
  { label: "PCC", type: "rifle.pcc" },
];

interface HeroPick {
  label: string;
  always: boolean;
  firearm: Firearm;
}

function resolveSlots(): HeroPick[] {
  const out: HeroPick[] = [];
  for (const slot of HERO_SLOTS) {
    const preferred = getFirearm(slot.prefer);
    const firearm =
      preferred && preferred.status === "researched"
        ? preferred
        : firearms.find(
            (f) => f.type === slot.type && f.status === "researched"
          );
    if (firearm)
      out.push({ label: slot.label, always: !!slot.always, firearm });
  }
  return out;
}

type Availability = "checking" | "ready" | "missing";

export function Hero() {
  const phone = useIsPhone();
  return phone ? <PhoneHero /> : <DesktopHero />;
}

function LaunchButton({ className }: { className?: string }) {
  return (
    <Button asChild variant="primary" size="lg" className={className}>
      <AppLink to="configurator" {...tour("home-launch")}>
        Launch Configurator
        <ArrowRight size={18} aria-hidden="true" />
      </AppLink>
    </Button>
  );
}

/** Phone: promise, then search under the thumb, a big Launch button, then a smaller model. */
function PhoneHero() {
  return (
    <section aria-labelledby="hero-title" className="relative">
      <Wrap className="pb-8 pt-5">
        <h1
          id="hero-title"
          className="gs-rise text-balance font-display text-[1.9rem] font-semibold leading-[1.05] tracking-tight text-fog-50"
        >
          Build It. See It. <span className="text-accent">Own It.</span>
        </h1>
        <div
          className="gs-rise relative z-20 mt-5"
          style={{ ["--d" as string]: "80ms" }}
        >
          <HeroSearch phone />
        </div>
        <div className="gs-rise mt-3" style={{ ["--d" as string]: "140ms" }}>
          <LaunchButton className="h-14 w-full text-[17px]" />
        </div>
        <div className="mt-6">
          <HeroStage phone />
        </div>
      </Wrap>
    </section>
  );
}

function DesktopHero() {
  return (
    <section aria-labelledby="hero-title" className="relative">
      <Wrap className="grid gap-8 pb-12 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-x-12 lg:pb-16">
        <div className="min-w-0">
          <h1
            id="hero-title"
            className="gs-rise font-display text-[2.9rem] font-semibold leading-[0.95] tracking-tight text-fog-50 sm:text-6xl xl:text-[4.6rem]"
            style={{ ["--d" as string]: "60ms" }}
          >
            Build It.
            <br />
            See It.
            <br />
            <span className="text-accent">Own It.</span>
          </h1>
          <p
            className="gs-rise mt-5 max-w-[30rem] text-pretty text-base leading-relaxed text-fog-300 sm:text-lg"
            style={{ ["--d" as string]: "160ms" }}
          >
            Find any firearm, fit real accessories in 3D, and see what is
            documented to fit.
          </p>
          <div
            className="gs-rise relative z-20 mt-7"
            style={{ ["--d" as string]: "240ms" }}
          >
            <HeroSearch />
          </div>
          <div className="gs-rise mt-5" style={{ ["--d" as string]: "300ms" }}>
            <LaunchButton />
          </div>
        </div>
        <div className="min-w-0">
          <HeroStage />
        </div>
      </Wrap>
    </section>
  );
}

/**
 * True once the stage has come near the viewport, and from then on. The WebGL
 * view is created then and kept: unmounting it on scroll threw away the GPU
 * context and every upload, and rebuilt them on the way back. The viewer
 * itself stops drawing while its canvas is off screen.
 */
function useSeenNearViewport(ref: React.RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        setSeen(true);
        io.disconnect();
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return seen;
}

/**
 * The turntable runs for one slow turn and then stops (it restarts when
 * another firearm is picked): an endless spin keeps a phone drawing, and so
 * warm, for as long as the page is open. Not at all for people who ask for
 * less motion.
 */
const SPIN_MS = 24000;

function useCappedSpin() {
  useEffect(() => {
    const still = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let timer = 0;
    const arm = (spin: boolean) => {
      window.clearTimeout(timer);
      if (!spin) return;
      timer = window.setTimeout(
        () => useStore.setState({ spin: false }),
        still ? 0 : SPIN_MS
      );
    };
    arm(useStore.getState().spin);
    const off = useStore.subscribe((s, p) => {
      if (s.spin !== p.spin) arm(s.spin);
    });
    return () => {
      off();
      window.clearTimeout(timer);
    };
  }, []);
}

function HeroStage({ phone }: { phone?: boolean }) {
  const status = useStore((s) => s.status);
  const explode = useStore((s) => s.explode);
  const firearmId = useStore((s) => s.build?.firearmId ?? null);
  const shownPlatform = useStore((s) => s.def?.id ?? null);
  const [mounted, setMounted] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [avail, setAvail] = useState<Partial<Record<PlatformId, Availability>>>(
    {}
  );
  const picks = useMemo(resolveSlots, []);
  const stageRef = useRef<HTMLDivElement>(null);
  const seen = useSeenNearViewport(stageRef);
  useCappedSpin();

  // Nothing overlays this stage, so the model may use the whole canvas. (The
  // viewer's default insets leave room for the configurator's toolbars, which
  // on a stage this small squeezed the model into a third of its height.)
  useEffect(() => {
    const before = bridge.insets;
    bridge.setInsets({ top: 0, right: 0, bottom: 0, left: 0 });
    return () => bridge.setInsets(before);
  }, []);

  useEffect(() => {
    setMounted(true);
    let alive = true;
    const store = useStore.getState();
    store
      .boot({ firearmId: "bcm-recce-16-mcmr", platform: "ar15" })
      .finally(() => {
        if (!alive) return;
        useStore.setState({ spin: true, markers: false });
        // find out which hero platforms have a model yet, after the first one is up
        const platforms = [...new Set(picks.map((p) => p.firearm.platform))];
        for (const platform of platforms) {
          setAvail((a) => (a[platform] ? a : { ...a, [platform]: "checking" }));
          loadPlatform(platform).then(
            () => alive && setAvail((a) => ({ ...a, [platform]: "ready" })),
            () => alive && setAvail((a) => ({ ...a, [platform]: "missing" }))
          );
        }
      });
    useStore.setState({ spin: true, markers: false, labels: false });
    return () => {
      alive = false;
      // leave the configurator as it expects to start
      useStore.setState({ spin: false, markers: true, explode: 0 });
    };
  }, [picks]);

  const pick = async (f: Firearm) => {
    if (pending || f.id === firearmId) return;
    const prev = firearmId;
    setPending(f.id);
    await useStore.getState().openFirearm(f.id);
    if (useStore.getState().status === "error") {
      setAvail((a) => ({ ...a, [f.platform]: "missing" }));
      if (prev) await useStore.getState().openFirearm(prev);
      else await useStore.getState().openPlatform("ar15");
    }
    useStore.setState({ spin: true, markers: false });
    setPending(null);
  };

  const shown = getFirearm(firearmId);
  const pct = Math.round(explode * 100);

  return (
    <section
      className="gs-rise min-w-0"
      style={{ ["--d" as string]: "120ms" }}
      aria-label="Interactive 3D model"
    >
      <div
        ref={stageRef}
        {...tour("home-model")}
        className={cn(
          "gs-grid relative overflow-hidden rounded-panel border border-ink-600",
          phone ? "h-[280px]" : "h-[440px] lg:h-[460px] xl:h-[480px]"
        )}
      >
        {/* centre lines, drawn in on load */}
        <span
          aria-hidden="true"
          className="gs-draw-x absolute left-0 right-0 top-1/2 h-px bg-accent/20"
          style={{ ["--d" as string]: "400ms" }}
        />
        <span
          aria-hidden="true"
          className="gs-draw-y absolute bottom-0 left-1/2 top-0 w-px bg-accent/15"
          style={{ ["--d" as string]: "520ms" }}
        />
        <CropMarks />

        {/* Canvas sits inside a margin so a finger on the stage edge still scrolls the page */}
        <div
          className={cn(
            "absolute overflow-hidden rounded-[6px] border border-ink-600",
            phone ? "inset-x-10 bottom-10 top-10" : "inset-x-8 bottom-12 top-12"
          )}
        >
          {mounted && seen ? (
            <Suspense fallback={<StageLoading text="Loading the 3D viewer" />}>
              <Viewer />
            </Suspense>
          ) : null}
        </div>

        {status === "loading" ? (
          <StageLoading text="Loading illustrative model" />
        ) : null}
        {status === "error" ? (
          <div className="absolute inset-0 grid place-items-center p-8 text-center">
            <p className="max-w-xs text-sm text-fog-300">
              This model could not be loaded here. The configurator has the full
              catalog.
            </p>
          </div>
        ) : null}

        {/* annotations */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
          <p className="min-w-0 truncate font-mono text-[11px] uppercase leading-snug tracking-wider text-fog-400">
            <span className="text-fog-500">Fig. A</span>{" "}
            {shown ? (
              <span className="text-fog-300">
                {shown.brand} {shown.model}
              </span>
            ) : null}
          </p>
          <Badge className="shrink-0 bg-ink-900/70">Illustrative model</Badge>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 sm:p-4">
          <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-fog-500">
            <Hand size={12} aria-hidden="true" />
            {phone
              ? "Drag the model · swipe the edges to scroll"
              : "Drag the model to turn it"}
          </p>
        </div>
      </div>
      {phone ? (
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById("after-hero");
            if (!el) return;
            const top = el.getBoundingClientRect().top + window.scrollY - 64;
            const reduce = window.matchMedia(
              "(prefers-reduced-motion: reduce)"
            ).matches;
            window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
          }}
          className="mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-md text-sm text-fog-400 active:bg-ink-800"
        >
          <ArrowDown size={16} aria-hidden="true" />
          Scroll past the model
        </button>
      ) : null}
      {/* controls sit under the stage so the stage stays free to drag */}
      <div className="mt-3">
        <StageControls
          picks={picks}
          pick={pick}
          pending={pending}
          current={firearmId}
          shownPlatform={shownPlatform}
          avail={avail}
          pct={pct}
          phone={phone}
        />
      </div>
    </section>
  );
}

function StageLoading({ text }: { text: string }) {
  return (
    <output
      className="pointer-events-none absolute inset-0 grid place-items-center"
      aria-live="polite"
    >
      <span className="flex w-56 flex-col items-center gap-3">
        <LoaderCircle
          size={22}
          className="gs-live text-accent"
          aria-hidden="true"
        />
        <span className="gs-eyebrow">{text}</span>
        <span className="relative h-px w-full overflow-hidden bg-ink-600">
          <span className="gs-sweep absolute inset-y-0 left-0 w-1/2 bg-accent" />
        </span>
      </span>
    </output>
  );
}

function StageControls({
  picks,
  pick,
  pending,
  current,
  shownPlatform,
  avail,
  pct,
  phone,
}: {
  phone?: boolean;
  picks: HeroPick[];
  pick: (f: Firearm) => void;
  pending: string | null;
  current: string | null;
  shownPlatform: PlatformId | null;
  avail: Partial<Record<PlatformId, Availability>>;
  pct: number;
}) {
  const explode = useStore((s) => s.explode);
  const setExplode = useStore((s) => s.setExplode);
  const sliderId = useId();
  const [more, setMore] = useState(false);
  const offered = picks.filter(
    (p) => p.always || avail[p.firearm.platform] === "ready"
  );
  const MAX = 6;
  const shown = more ? offered : offered.slice(0, MAX);
  const extra = offered.length - MAX;
  return (
    <div className="flex flex-col gap-2 rounded-panel border border-ink-600 bg-ink-900 px-3 py-2.5">
      <fieldset className="min-w-0">
        <legend className="sr-only">Show another firearm</legend>
        <div
          className={cn(
            phone
              ? "grid grid-cols-3 gap-2"
              : more
                ? "flex flex-wrap gap-1.5"
                : "gs-scroll flex gap-1.5 overflow-x-auto overscroll-x-contain"
          )}
        >
          {shown.map(({ label, always, firearm: f }) => {
            const missing = always && avail[f.platform] === "missing";
            const active =
              current === f.id || (!current && shownPlatform === f.platform);
            const loading = pending === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                aria-label={`${label}: ${f.brand} ${f.model}${missing ? " (3D model still being built)" : ""}`}
                disabled={missing || (!!pending && !loading)}
                onClick={() => pick(f)}
                title={
                  missing
                    ? "This platform's 3D model is still being built"
                    : `${f.brand} ${f.model} (${typeLabel(f)})`
                }
                className={cn(
                  phone
                    ? "inline-flex h-12 min-w-0 items-center justify-center gap-1.5 rounded-md border px-2 font-display text-[15px] font-semibold"
                    : "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border px-3 font-display text-[13px] font-semibold tracking-wide transition-colors",
                  active
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-ink-600 text-fog-300 hover:border-fog-500 hover:text-fog-50",
                  missing && "cursor-not-allowed opacity-45"
                )}
              >
                {loading ? (
                  <LoaderCircle
                    size={13}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                {label}
              </button>
            );
          })}
          {extra > 0 ? (
            <button
              type="button"
              aria-expanded={more}
              onClick={() => setMore((v) => !v)}
              className={cn(
                "inline-flex shrink-0 items-center justify-center gap-1 rounded-md px-2.5 text-fog-400 hover:text-fog-50",
                phone
                  ? "h-12 border border-ink-700 text-[15px]"
                  : "h-10 text-[13px]"
              )}
            >
              {more ? "Fewer" : `${extra} more`}
              <ChevronDown
                size={14}
                className={cn("transition-transform", more && "rotate-180")}
                aria-hidden="true"
              />
            </button>
          ) : null}
        </div>
      </fieldset>
      <div className="flex min-w-0 items-center gap-3 px-1">
        <label htmlFor={sliderId} className="gs-eyebrow shrink-0">
          Break it down
        </label>
        <ExplodePlayButton />
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(explode * 100)}
          onChange={(e) => {
            stopExplodePlay();
            setExplode(Number(e.target.value) / 100);
          }}
          className="gs-range h-11 min-w-0 flex-1 cursor-pointer"
          aria-valuetext={`${pct}% exploded`}
        />
        <span className="gs-num w-10 shrink-0 text-right text-sm text-fog-100">
          {pct}%
        </span>
      </div>
    </div>
  );
}
