"use client";

import { ArrowRight, Hand, LayoutDashboard, LoaderCircle } from "lucide-react";
import { lazy, Suspense, useEffect, useId, useMemo, useState } from "react";
import { firearms, getFirearm } from "../../catalog";
import { makers, typeLabel } from "../../catalog/search";
import type { Firearm, FirearmTypeId, PlatformId } from "../../contracts";
import { loadPlatform } from "../../platforms";
import { useStore } from "../../state/store";
import { Badge } from "../kit/badge";
import { Wordmark } from "../kit/brand";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { AppLink } from "../nav";
import { HeroSearch } from "./HeroSearch";
import { CropMarks, Wrap } from "./parts";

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
  const total = firearms.length;
  const researched = firearms.filter((f) => f.status === "researched").length;
  const makerCount = makers().length;

  return (
    <section aria-labelledby="hero-title" className="relative">
      <Wrap className="grid gap-8 pb-12 pt-6 sm:pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_auto] lg:gap-x-10 lg:gap-y-7 lg:pb-16">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:self-end">
          <div
            className="gs-rise hidden sm:block"
            style={{ ["--d" as string]: "0ms" }}
          >
            <Wordmark size="lg" />
          </div>
          <p
            className="gs-eyebrow gs-rise text-fog-400 sm:mt-6"
            style={{ ["--d" as string]: "80ms" }}
          >
            3D visualization for firearm retailers
          </p>
          <h1
            id="hero-title"
            className="gs-rise mt-3 font-display text-[2.9rem] font-semibold leading-[0.95] tracking-tight text-fog-50 sm:text-6xl xl:text-[4.4rem]"
            style={{ ["--d" as string]: "140ms" }}
          >
            Build It.
            <br />
            See It.
            <br />
            <span className="text-accent">Own It.</span>
          </h1>
          <p
            className="gs-rise mt-5 max-w-[34rem] text-pretty text-base leading-relaxed text-fog-300 sm:text-[17px]"
            style={{ ["--d" as string]: "220ms" }}
          >
            Your customers find a firearm, turn it in 3D, fit real accessories
            to it, see what the manufacturer documents as a fit, and get taken
            to where the exact item is sold.
          </p>
          <div
            className="gs-rise relative z-20 mt-6"
            style={{ ["--d" as string]: "260ms" }}
          >
            <HeroSearch />
          </div>
          <div
            className="gs-rise mt-5 flex flex-wrap items-center gap-x-3 gap-y-1"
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
        </div>
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <HeroStage />
        </div>
        <div className="min-w-0 lg:col-start-1 lg:row-start-2 lg:self-start">
          <dl
            className="gs-rise grid max-w-md grid-cols-3 gap-4 border-t border-ink-600 pt-5"
            style={{ ["--d" as string]: "380ms" }}
          >
            <Fact value={total} label="Firearms on file" />
            <Fact value={researched} label="Researched, with sources" />
            <Fact value={makerCount} label="Makers" />
          </dl>
        </div>
      </Wrap>
    </section>
  );
}

function Fact({ value, label }: { value: number; label: string }) {
  return (
    <div className="min-w-0">
      <dt className="sr-only">{label}</dt>
      <dd className="gs-num text-3xl font-semibold text-fog-50">{value}</dd>
      <dd aria-hidden="true" className="mt-1 text-xs leading-snug text-fog-400">
        {label}
      </dd>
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
  const picks = useMemo(resolveSlots, []);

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
      <div className="gs-grid relative h-[360px] overflow-hidden rounded-panel border border-ink-600 sm:h-[440px] lg:h-[460px] xl:h-[480px]">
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
        <div className="absolute inset-x-7 bottom-11 top-11 overflow-hidden rounded-[6px] border border-ink-600 sm:inset-x-8 sm:bottom-12 sm:top-12">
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
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
          <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-fog-500">
            <Hand size={12} aria-hidden="true" />
            Drag the model to turn it
          </p>
          <p className="gs-num text-[11px] text-fog-500">EXPLODE {pct}%</p>
        </div>
      </div>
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
}: {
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
  return (
    <div className="flex flex-col gap-3 rounded-panel border border-ink-600 bg-ink-900 p-3">
      <fieldset className="min-w-0 flex-1">
        <legend className="gs-eyebrow mb-2 px-1">Show another firearm</legend>
        <div className="gs-scroll flex snap-x gap-1.5 overflow-x-auto overscroll-x-contain pb-1.5">
          {picks.map(({ label, always, firearm: f }) => {
            const a = avail[f.platform];
            const missing = a === "missing";
            if (!always && a !== "ready") return null;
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
                    : `${f.brand} ${f.model} (${typeLabel(f)})`
                }
                className={cn(
                  "flex min-h-[58px] w-[156px] min-w-0 shrink-0 snap-start flex-col items-start justify-center gap-0.5 rounded-md border px-2.5 py-1.5 text-left transition-colors",
                  active
                    ? "border-accent bg-accent/10"
                    : "border-ink-600 bg-ink-850/60 hover:border-fog-500",
                  missing &&
                    "cursor-not-allowed opacity-45 hover:border-ink-600"
                )}
              >
                <span
                  className={cn(
                    "w-full truncate font-display text-[11px] font-semibold uppercase tracking-[0.12em]",
                    active ? "text-accent" : "text-fog-400"
                  )}
                >
                  {label}
                </span>
                <span className="line-clamp-2 w-full text-[12.5px] leading-tight text-fog-100">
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
      <div className="flex min-w-0 flex-col gap-1 px-1">
        <div className="flex items-center justify-between">
          <label htmlFor={sliderId} className="gs-eyebrow">
            Break it down
          </label>
          <span className="gs-num text-sm text-fog-100">{pct}%</span>
        </div>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(explode * 100)}
          onChange={(e) => setExplode(Number(e.target.value) / 100)}
          className="gs-range h-10 w-full cursor-pointer"
          aria-valuetext={`${pct}% exploded`}
        />
      </div>
    </div>
  );
}
