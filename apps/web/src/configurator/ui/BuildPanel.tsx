"use client";

import { Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { FINISHES } from "../materials";
import { PLATFORMS, productFor } from "../platforms";
import { useStore } from "../state/store";
import type { Product, SlotDef } from "../types";
import { money } from "./format";

function Option({
  label,
  brand,
  detail,
  price,
  active,
  reason,
  onPick,
}: {
  label: string;
  brand?: string;
  detail?: string;
  price?: number;
  active: boolean;
  reason?: string | null;
  onPick(): void;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a styled button reads better here than a native radio
    <button
      type="button"
      role="radio"
      aria-checked={active}
      disabled={!!reason}
      className={`ab-opt${active ? " is-on" : ""}`}
      onClick={onPick}
    >
      <span className="ab-opt-mark" aria-hidden="true">
        {active ? <Check size={13} strokeWidth={3} /> : null}
      </span>
      <span className="ab-opt-main">
        {brand ? <span className="ab-opt-brand">{brand}</span> : null}
        <span className="ab-opt-name">{label}</span>
        {reason ? (
          <span className="ab-opt-reason">{reason}</span>
        ) : active && detail ? (
          <span className="ab-opt-detail">{detail}</span>
        ) : null}
      </span>
      {price !== undefined ? (
        <span className="ab-opt-price">{money(price)}</span>
      ) : null}
    </button>
  );
}

/** Stepper that slides a rail-mounted part forward or back one Picatinny slot at a time. */
function RailPosition({ slot }: { slot: string }) {
  const part = useStore((s) =>
    s.assembly.parts.find((p) => p.slot === slot && p.travel)
  );
  const offset = useStore((s) => s.build.offsets[slot] ?? 0);
  const nudge = useStore((s) => s.nudge);
  if (!part?.travel || part.travel.max <= part.travel.min) return null;
  const n = Math.max(part.travel.min, Math.min(part.travel.max, offset));
  const where =
    n === 0
      ? "Standard position"
      : `${Math.abs(n)} slot${Math.abs(n) === 1 ? "" : "s"} ${n > 0 ? "forward" : "back"}`;
  return (
    <div className="ab-rail">
      <span className="ab-rail-label">Rail position</span>
      <button
        type="button"
        className="ab-icon-btn"
        aria-label="Move back one slot"
        disabled={n <= part.travel.min}
        onClick={() => nudge(slot, -1)}
      >
        <ChevronLeft size={16} />
      </button>
      <span className="ab-rail-value" aria-live="polite">
        {where}
      </span>
      <button
        type="button"
        className="ab-icon-btn"
        aria-label="Move forward one slot"
        disabled={n >= part.travel.max}
        onClick={() => nudge(slot, 1)}
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

function SlotRow({ slot }: { slot: SlotDef }) {
  const build = useStore((s) => s.build);
  const open = useStore((s) => s.openSlot === slot.id);
  const def = PLATFORMS[build.platform];
  const current = productFor(def, build, slot.id);
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open)
      row.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open]);

  const highlight = () => {
    const { assembly, select } = useStore.getState();
    const part = assembly.parts.find((p) => p.slot === slot.id);
    if (part) select(part.key);
  };
  const toggle = () => {
    useStore.getState().setOpenSlot(open ? null : slot.id);
    if (!open) highlight();
  };
  const pick = (product: Product | null) => {
    useStore.getState().setPick(slot.id, product?.id ?? null);
    highlight();
  };

  return (
    <div ref={row} className={`ab-slot${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="ab-slot-head"
        aria-expanded={open}
        onClick={toggle}
      >
        <span className="ab-slot-text">
          <span className="ab-slot-label">{slot.label}</span>
          <span className={`ab-slot-value${current ? "" : " is-empty"}`}>
            {current ? `${current.brand} ${current.name}` : "None fitted"}
          </span>
        </span>
        <span className="ab-slot-price">
          {current ? money(current.price) : ""}
        </span>
        <ChevronDown size={16} className="ab-slot-chev" aria-hidden="true" />
      </button>
      {open ? (
        <div className="ab-options" role="radiogroup" aria-label={slot.label}>
          {slot.hint ? <p className="ab-hint">{slot.hint}</p> : null}
          {slot.optional ? (
            <Option label="None" active={!current} onPick={() => pick(null)} />
          ) : null}
          {slot.options.map((o) => (
            <Option
              key={o.id}
              label={o.name}
              brand={o.brand}
              detail={o.blurb}
              price={o.price}
              active={current?.id === o.id}
              reason={
                current?.id === o.id ? null : def.blocked(build, slot.id, o)
              }
              onPick={() => pick(o)}
            />
          ))}
          <RailPosition slot={slot.id} />
        </div>
      ) : null}
    </div>
  );
}

function FinishRow({
  zone,
}: {
  zone: { id: string; label: string; options: string[] };
}) {
  const current = useStore((s) => s.build.finishes[zone.id]);
  const setFinish = useStore((s) => s.setFinish);
  return (
    <div className="ab-finish">
      <div className="ab-finish-head">
        <span className="ab-slot-label">{zone.label}</span>
        <span className="ab-finish-name">{FINISHES[current]?.label}</span>
      </div>
      <div className="ab-swatches">
        {zone.options.map((id) => {
          const f = FINISHES[id];
          if (!f) return null;
          return (
            <button
              key={id}
              type="button"
              className={`ab-swatch${current === id ? " is-on" : ""}`}
              style={{ ["--swatch" as string]: f.color }}
              aria-label={f.label}
              aria-pressed={current === id}
              title={f.label}
              onClick={() => setFinish(zone.id, id)}
            />
          );
        })}
      </div>
    </div>
  );
}

export function BuildPanel() {
  const platform = useStore((s) => s.build.platform);
  const def = PLATFORMS[platform];
  const sections = useMemo(() => {
    const out: [string, SlotDef[]][] = [];
    for (const slot of def.slots) {
      const hit = out.find(([title]) => title === slot.section);
      if (hit) hit[1].push(slot);
      else out.push([slot.section, [slot]]);
    }
    return out;
  }, [def]);

  return (
    <div className="ab-panel-body">
      {sections.map(([title, slots]) => (
        <section key={title} className="ab-section">
          <h3 className="ab-kicker">{title}</h3>
          <div className="ab-slots">
            {slots.map((slot) => (
              <SlotRow key={`${platform}/${slot.id}`} slot={slot} />
            ))}
          </div>
        </section>
      ))}
      {def.finishZones.length ? (
        <section className="ab-section">
          <h3 className="ab-kicker">Finish</h3>
          <div className="ab-finishes">
            {def.finishZones.map((z) => (
              <FinishRow key={`${platform}/${z.id}`} zone={z} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
