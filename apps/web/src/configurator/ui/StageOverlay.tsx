"use client";

import { Flashlight, RefreshCw, Tags, X } from "lucide-react";
import { useEffect, useState } from "react";
import { PLATFORMS, priceOut } from "../platforms";
import { useStore, type ViewName } from "../state/store";
import { money } from "./format";
import { PartLabels } from "./PartLabels";

const VIEW_BUTTONS: { id: ViewName; label: string }[] = [
  { id: "hero", label: "3/4" },
  { id: "right", label: "Right" },
  { id: "left", label: "Left" },
  { id: "top", label: "Top" },
  { id: "front", label: "Muzzle" },
  { id: "shooter", label: "Sights" },
];

/** Top-left caption: what you are pointing at, or the build as a whole. */
function Caption() {
  const build = useStore((s) => s.build);
  const parts = useStore((s) => s.assembly.parts);
  const key = useStore((s) => s.selected ?? s.hovered);
  const isSelected = useStore((s) => s.selected !== null && s.selected === key);
  const def = PLATFORMS[build.platform];
  const part = parts.find((p) => p.key === key);
  const { setPanel, editSlot, select } = useStore.getState();

  if (!part) {
    return (
      <div className="ab-caption">
        <p className="ab-kicker ab-kicker-accent">{def.name}</p>
        <p className="ab-caption-title">Your build</p>
        <p className="ab-caption-sub">
          {parts.length} parts · {money(priceOut(def, build).total)}
        </p>
      </div>
    );
  }
  const product = part.product;
  return (
    <div className="ab-caption">
      <p className="ab-kicker ab-kicker-accent">
        {product ? part.name : part.group}
      </p>
      <p className="ab-caption-title">
        {product ? `${product.brand} ${product.name}` : part.name}
      </p>
      {product ? (
        <p className="ab-caption-sub">{money(product.price)}</p>
      ) : null}
      {isSelected ? (
        <div className="ab-caption-actions">
          <button
            type="button"
            className="ab-chip"
            onClick={() => setPanel("parts")}
          >
            Details
          </button>
          {part.slot ? (
            <button
              type="button"
              className="ab-chip ab-chip-accent"
              onClick={() => editSlot(part.slot as string)}
            >
              Change
            </button>
          ) : null}
          <button
            type="button"
            className="ab-chip ab-chip-icon"
            aria-label="Clear selection"
            onClick={() => select(null)}
          >
            <X size={14} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Toggles() {
  const labels = useStore((s) => s.labels);
  const spin = useStore((s) => s.spin);
  const beams = useStore((s) => s.beams);
  const hasEmitters = useStore((s) =>
    s.assembly.parts.some((p) => p.emitters?.length)
  );
  const toggle = useStore((s) => s.toggle);
  return (
    <div className="ab-toggles">
      <button
        type="button"
        className={`ab-tool${labels ? " is-on" : ""}`}
        aria-pressed={labels}
        onClick={() => toggle("labels")}
      >
        <Tags size={16} />
        <span>Labels</span>
      </button>
      <button
        type="button"
        className={`ab-tool${spin ? " is-on" : ""}`}
        aria-pressed={spin}
        onClick={() => toggle("spin")}
      >
        <RefreshCw size={16} />
        <span>Spin</span>
      </button>
      {hasEmitters ? (
        <button
          type="button"
          className={`ab-tool${beams ? " is-on" : ""}`}
          aria-pressed={beams}
          onClick={() => toggle("beams")}
        >
          <Flashlight size={16} />
          <span>Lights on</span>
        </button>
      ) : null}
    </div>
  );
}

function Dock() {
  const explode = useStore((s) => s.explode);
  const setExplode = useStore((s) => s.setExplode);
  const view = useStore((s) => s.view.name);
  const setView = useStore((s) => s.setView);
  const pct = Math.round(explode * 100);
  return (
    <div className="ab-dock">
      {/* biome-ignore lint/a11y/useSemanticElements: a row of buttons, not a form fieldset */}
      <div className="ab-views" role="group" aria-label="Camera view">
        {VIEW_BUTTONS.map((v) => (
          <button
            key={v.id}
            type="button"
            className={`ab-view${view === v.id ? " is-on" : ""}`}
            onClick={() => setView(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>
      <label className="ab-explode">
        <span className="ab-explode-end">Assembled</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={pct}
          aria-label="Exploded view"
          aria-valuetext={pct === 0 ? "Assembled" : `${pct}% exploded`}
          style={{ ["--fill" as string]: `${pct}%` }}
          onChange={(e) => setExplode(Number(e.target.value) / 100)}
        />
        <span className="ab-explode-end">Exploded</span>
      </label>
    </div>
  );
}

function Toasts() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);
  const latest = toasts[toasts.length - 1]?.id;
  useEffect(() => {
    if (latest === undefined) return;
    const t = window.setTimeout(() => dismiss(latest), 5200);
    return () => window.clearTimeout(t);
  }, [latest, dismiss]);
  return (
    <div className="ab-toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="ab-toast">
          <span>{t.text}</span>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => dismiss(t.id)}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

export function StageOverlay() {
  // one-time gesture hint, gone as soon as the model is touched
  const [hint, setHint] = useState(true);
  useEffect(() => {
    if (!hint) return;
    const off = () => setHint(false);
    window.addEventListener("pointerdown", off, { once: true });
    return () => window.removeEventListener("pointerdown", off);
  }, [hint]);

  return (
    <div className="ab-overlay">
      <PartLabels />
      <Caption />
      <Toggles />
      <Toasts />
      {hint ? (
        <p className="ab-gesture">
          Drag to rotate · pinch or scroll to zoom · tap a part
        </p>
      ) : null}
      <Dock />
    </div>
  );
}
