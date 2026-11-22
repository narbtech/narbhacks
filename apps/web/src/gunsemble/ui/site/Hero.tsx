"use client";

import { ArrowRight, Hand, LayoutDashboard, LoaderCircle } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { browseTree, firearms, getFirearm } from "../../catalog";
import { FIREARM_TAXONOMY, type Firearm, type PlatformId } from "../../contracts";
import { loadPlatform } from "../../platforms";
import { useStore } from "../../state/store";
import { Badge } from "../kit/badge";
import { Wordmark } from "../kit/brand";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { AppLink } from "../nav";
import { CropMarks, Wrap } from "./parts";

const Viewer = lazy(() => import("../../scene/Viewer"));

/** Hero firearms, one per platform. Platforms still being modelled are greyed out. */
const HERO_IDS = [
  "bcm-recce-16-mcmr",
  "glock-19-gen5-mos",
  "psa-psak-47-gf3-classic",
  "mossberg-590a1-9-shot",
] as const;

const TYPE_LABEL = new Map<string, string>(
  FIREARM_TAXONOMY.flatMap((c) => c.types.map((t) => [t.id, t.label] as const))
);

const HERO_FIREARMS: Firearm[] = HERO_IDS.map((id) => getFirearm(id)).filter(
  (f): f is Firearm => !!f
);

type Availability = "checking" | "ready" | "missing";

export function Hero() {
  const tree = browseTree();
  const typeCount = tree.reduce((n, c) => n + c.types.length, 0);

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <Wrap className="grid items-center gap-8 pb-14 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 lg:pb-16">
        <div className="min-w-0">
          <div className="gs-rise" style={{ ["--d" as string]: "0ms" }}>
            <Wordmark size="lg" />
          </div>
          <p
            className="gs-eyebrow gs-rise mt-8 text-fog-400"
            style={{ ["--d" as string]: "80ms" }}
          >
            3D visualization for firearm retailers
          </p>
          <h1
            id="hero-title"
            className="gs-rise mt-3 font-display text-[2.9rem] font-semibold leading-[0.95] tracking-tight text-fog-50 sm:text-6xl xl:text-[4.6rem]"
            style={{ ["--d" as string]: "140ms" }}
          >
            Build It.
            <br />
            See It.
            <br />
            <span className="text-accent">Own It.</span>
          </h1>
          <p
            className="gs-rise mt-6 max-w-[34rem] text-pretty text-[17px] leading-relaxed text-fog-300"
            style={{ ["--d" as string]: "220ms" }}
          >
            Your customers turn a firearm in 3D, fit real accessories to it, see
            what the manufacturer documents as a fit, and get taken to where the
            exact item is sold.
          </p>
          <div
            className="gs-rise mt-8 flex flex-wrap items-center gap-3"
            style={{ ["--d" as string]: "300ms" }}
          >
            <Button asChild variant="primary" size="lg">
              <AppLink to="configurator">
                Launch Configurator
                <ArrowRight size={18} aria-hidden="true" />
              </AppLink>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <AppLink to="dashboard">
                <LayoutDashboard size={18} aria-hidden="true" />
                See the retailer dashboard
              </AppLink>
            </Button>
          </div>
          <dl
            className="gs-rise mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-ink-600 pt-5"
            style={{ ["--d" as string]: "380ms" }}
          >
            <Fact value={firearms.length} label="Firearm models in the catalog" />
            <Fact value={typeCount} label="Firearm types to browse" />
            <Fact value={3} label="Fit states, never blurred" />
          </dl>
        </div>
        <HeroStage />
      </Wrap>
    </section>
  );
}

function Fact({ value, label }: { value: number; label: string }) {
  return (
    <div className="min-w-0">
      <dt className="sr-only">{label}</dt>
      <dd className="gs-num text-3xl font-semibold text-fog-50">{value}</dd>
      <dd className="mt-1 text-xs leading-snug text-fog-400">{label}</dd>
    </div>
  );
}

function HeroStage() {
  const status = useStore((s) => s.status);
  const explode = useStore((s) => s.explode);
  const firearmId = useStore((s) => s.build?.firearmId ?? null);
  const shownPlatform = useStore((s) => s.def?.id ?? null);
  const [mounted, setMounted] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [avail, setAvail] = useState<Partial<Record<PlatformId, Availability>>>(
    {}
  );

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
        for (const f of HERO_FIREARMS) {
          setAvail((a) => (a[f.platform] ? a : { ...a, [f.platform]: "checking" }));
          loadPlatform(f.platform).then(
            () => alive && setAvail((a) => ({ ...a, [f.platform]: "ready" })),
            () => alive && setAvail((a) => ({ ...a, [f.platform]: "missing" }))
          );
        }
      });
    useStore.setState({ spin: true, markers: false, labels: false });
    return () => {
      alive = false;
      // leave the configurator as it expects to start
      useStore.setState({ spin: false, markers: true, explode: 0 });
    };
  }, []);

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
    <div
      className="gs-rise min-w-0"
      style={{ ["--d" as string]: "120ms" }}
      aria-label="Interactive 3D model"
      role="region"
    >
      <div className="gs-grid relative h-[360px] overflow-hidden rounded-panel border border-ink-600 sm:h-[460px] lg:h-[560px] xl:h-[600px]">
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
        <div className="absolute inset-x-7 bottom-11 top-11 overflow-hidden rounded-[6px] border border-ink-600 lg:inset-x-8 lg:bottom-[164px] lg:top-12 xl:bottom-[112px]">
          {mounted ? (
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
              This model could not be loaded here. The configurator has the
              full catalog.
            </p>
          </div>
        ) : null}

        {/* annotations */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
          <p className="min-w-0 font-mono text-[11px] uppercase leading-snug tracking-wider text-fog-400">
            <span className="text-fog-500">Fig. A</span>{" "}
            {shown ? (
              <span className="text-fog-300">
                {shown.brand} {shown.model}
              </span>
            ) : null}
          </p>
          <Badge className="shrink-0 bg-ink-900/70">Illustrative model</Badge>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 lg:hidden">
          <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-fog-500">
            <Hand size={12} aria-hidden="true" />
            Drag the model to turn it
          </p>
          <p className="gs-num text-[11px] text-fog-500">EXPLODE {pct}%</p>
        </div>

        {/* desktop: controls float over the stage */}
        <div className="absolute inset-x-4 bottom-4 hidden lg:block">
          <StageControls
            pick={pick}
            pending={pending}
            current={firearmId}
            shownPlatform={shownPlatform}
            avail={avail}
            pct={pct}
            glass
          />
        </div>
      </div>
      {/* phone and tablet: controls sit under the stage so the stage stays free to drag */}
      <div className="mt-3 lg:hidden">
        <StageControls
          pick={pick}
          pending={pending}
          current={firearmId}
          shownPlatform={shownPlatform}
          avail={avail}
          pct={pct}
        />
      </div>
    </div>
  );
}

function StageLoading({ text }: { text: string }) {
  return (
    <div
      className="absolute inset-0 grid place-items-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex w-56 flex-col items-center gap-3">
        <LoaderCircle
          size={22}
          className="gs-live text-accent"
          aria-hidden="true"
        />
        <p className="gs-eyebrow">{text}</p>
        <span className="relative h-px w-full overflow-hidden bg-ink-600">
          <span className="gs-sweep absolute inset-y-0 left-0 w-1/2 bg-accent" />
        </span>
      </div>
    </div>
  );
}

function StageControls({
  pick,
  pending,
  current,
  shownPlatform,
  avail,
  pct,
  glass,
}: {
  pick: (f: Firearm) => void;
  pending: string | null;
  current: string | null;
  shownPlatform: PlatformId | null;
  avail: Partial<Record<PlatformId, Availability>>;
  pct: number;
  glass?: boolean;
}) {
  const explode = useStore((s) => s.explode);
  const setExplode = useStore((s) => s.setExplode);
  const ready = useStore((s) => s.status === "ready");
  return (
    <div
      className={cn(
        "flex flex-col gap-3 p-3 xl:flex-row xl:items-center",
        glass ? "gs-glass shadow-panel" : "rounded-panel border border-ink-600 bg-ink-900"
      )}
    >
      <fieldset className="min-w-0 flex-1">
        <legend className="gs-eyebrow mb-2 px-1">Show another firearm</legend>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {HERO_FIREARMS.map((f) => {
            const a = avail[f.platform];
            const missing = a === "missing";
            const active =
              current === f.id || (!current && shownPlatform === f.platform);
            const loading = pending === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                disabled={missing || (!!pending && !loading)}
                onClick={() => pick(f)}
                title={
                  missing
                    ? "This platform's 3D model is still being built"
                    : `${f.brand} ${f.model}`
                }
                className={cn(
                  "flex min-h-[52px] min-w-0 flex-col items-start justify-center rounded-md border px-2.5 py-1.5 text-left transition-colors",
                  active
                    ? "border-accent bg-accent/10"
                    : "border-ink-600 bg-ink-850/60 hover:border-fog-500",
                  missing && "cursor-not-allowed opacity-45 hover:border-ink-600"
                )}
              >
                <span
                  className={cn(
                    "w-full truncate font-display text-[11px] font-semibold uppercase tracking-[0.12em]",
                    active ? "text-accent" : "text-fog-400"
                  )}
                >
                  {TYPE_LABEL.get(f.type) ?? f.type}
                </span>
                <span className="w-full truncate text-[13px] text-fog-100">
                  {missing
                    ? "Being modelled"
                    : loading
                      ? "Loading..."
                      : `${f.brand} ${f.model}`}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="flex min-w-0 flex-col gap-1.5 px-1 xl:w-56">
        <div className="flex items-center justify-between">
          <label htmlFor="hero-explode" className="gs-eyebrow">
            Break it down
          </label>
          <span className="gs-num text-sm text-fog-100">{pct}%</span>
        </div>
        <input
          id="hero-explode"
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(explode * 100)}
          disabled={!ready}
          onChange={(e) => setExplode(Number(e.target.value) / 100)}
          className="gs-range h-10 w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
          aria-valuetext={`${pct}% exploded`}
        />
      </div>
    </div>
  );
}
