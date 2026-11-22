"use client";

import { Eye, EyeOff, Focus, Layers, SlidersHorizontal } from "lucide-react";
import { useMemo } from "react";
import { PLATFORMS } from "../platforms";
import { useStore } from "../state/store";
import type { PartInstance } from "../types";
import { money } from "./format";

function SelectedCard({ part }: { part: PartInstance }) {
  const isolate = useStore((s) => s.isolate);
  const hidden = useStore((s) => !!s.hidden[part.key]);
  const { setIsolate, focusOn, toggleHidden, editSlot } = useStore.getState();
  const product = part.product;
  // slot-driven parts (optic, light…) carry the product's own description
  const about = product && product.blurb !== part.blurb ? product.blurb : null;
  return (
    <div className="ab-card">
      <p className="ab-kicker ab-kicker-accent">{part.group}</p>
      <h2 className="ab-card-title">{part.name}</h2>
      {product ? (
        <p className="ab-card-product">
          <span>
            {product.brand} {product.name}
          </span>
          <span className="ab-num">{money(product.price)}</span>
        </p>
      ) : null}
      <p className="ab-card-text">{part.blurb}</p>
      {about ? <p className="ab-card-text">{about}</p> : null}
      {product?.specs?.length ? (
        <dl className="ab-specs">
          {product.specs.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div className="ab-card-actions">
        <button
          type="button"
          className={`ab-btn${isolate ? " is-on" : ""}`}
          aria-pressed={isolate}
          onClick={() => setIsolate(!isolate)}
        >
          <Layers size={15} />
          {isolate ? "Show all" : "Isolate"}
        </button>
        <button
          type="button"
          className="ab-btn"
          onClick={() => focusOn(part.key)}
        >
          <Focus size={15} />
          Zoom to
        </button>
        <button
          type="button"
          className="ab-btn"
          onClick={() => toggleHidden(part.key)}
        >
          {hidden ? <Eye size={15} /> : <EyeOff size={15} />}
          {hidden ? "Unhide" : "Hide"}
        </button>
        {part.slot ? (
          <button
            type="button"
            className="ab-btn ab-btn-accent"
            onClick={() => editSlot(part.slot as string)}
          >
            <SlidersHorizontal size={15} />
            Change
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function PartsPanel() {
  const parts = useStore((s) => s.assembly.parts);
  const platform = useStore((s) => s.build.platform);
  const selected = useStore((s) => s.selected);
  const hidden = useStore((s) => s.hidden);
  const isolate = useStore((s) => s.isolate);
  const def = PLATFORMS[platform];
  const { select, focusOn, toggleHidden, showAll, hover } = useStore.getState();

  const grouped = useMemo(
    () =>
      def.groups
        .map((g) => [g, parts.filter((p) => p.group === g)] as const)
        .filter(([, list]) => list.length),
    [def, parts]
  );
  const current = parts.find((p) => p.key === selected);
  const anyHidden = isolate || Object.keys(hidden).length > 0;

  return (
    <div className="ab-panel-body">
      {current ? (
        <SelectedCard part={current} />
      ) : (
        <div className="ab-card ab-card-quiet">
          <p className="ab-card-text">
            Tap any part on the model, or in the list below, to see what it is
            and what it does. Drag the <strong>Exploded</strong> slider to pull
            the whole thing apart.
          </p>
        </div>
      )}

      <div className="ab-parts-bar">
        <span className="ab-kicker">{parts.length} parts</span>
        {anyHidden ? (
          <button type="button" className="ab-link" onClick={showAll}>
            Show everything
          </button>
        ) : null}
      </div>

      {grouped.map(([group, list]) => (
        <section key={group} className="ab-section">
          <h3 className="ab-kicker">
            {group}
            <span className="ab-count">{list.length}</span>
          </h3>
          <ul className="ab-parts">
            {list.map((p) => (
              <li
                key={p.key}
                className={`ab-part${selected === p.key ? " is-on" : ""}${hidden[p.key] ? " is-hidden" : ""}`}
              >
                <button
                  type="button"
                  className="ab-part-main"
                  aria-pressed={selected === p.key}
                  onClick={() => select(selected === p.key ? null : p.key)}
                  onDoubleClick={() => focusOn(p.key)}
                  onPointerEnter={(e) =>
                    e.pointerType === "mouse" && hover(p.key)
                  }
                  onPointerLeave={(e) =>
                    e.pointerType === "mouse" && hover(null)
                  }
                >
                  <span className="ab-part-name">{p.name}</span>
                  {p.product ? (
                    <span className="ab-part-product">
                      {p.product.brand} {p.product.name}
                    </span>
                  ) : null}
                </button>
                <button
                  type="button"
                  className="ab-icon-btn ab-icon-btn-ghost"
                  aria-label={
                    hidden[p.key] ? `Show ${p.name}` : `Hide ${p.name}`
                  }
                  aria-pressed={!!hidden[p.key]}
                  onClick={() => toggleHidden(p.key)}
                >
                  {hidden[p.key] ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
