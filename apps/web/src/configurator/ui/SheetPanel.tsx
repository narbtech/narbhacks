"use client";

import { Info, Link2, RotateCcw, TriangleAlert } from "lucide-react";
import { PLATFORMS, priceOut } from "../platforms";
import { useStore } from "../state/store";
import { money } from "./format";

export function SheetPanel() {
  const build = useStore((s) => s.build);
  const notes = useStore((s) => s.assembly.notes);
  const def = PLATFORMS[build.platform];
  const { lines, total } = priceOut(def, build);
  const shareLink = useStore((s) => s.shareLink);
  const canShare = useStore((s) => s.canShare);
  const { editSlot, resetBuild, share } = useStore.getState();

  return (
    <div className="ab-panel-body">
      <section className="ab-section">
        <h3 className="ab-kicker">Build sheet · {def.short}</h3>
        <ul className="ab-lines">
          <li className="ab-line">
            <span className="ab-line-main">
              <span className="ab-line-label">Base</span>
              <span className="ab-line-name">{def.base.label}</span>
              {def.base.detail ? (
                <span className="ab-line-detail">{def.base.detail}</span>
              ) : null}
            </span>
            <span className="ab-num">{money(def.base.price)}</span>
          </li>
          {lines.map(({ slot, label, product }) => (
            <li key={slot} className="ab-line">
              <button
                type="button"
                className="ab-line-main"
                onClick={() => editSlot(slot)}
              >
                <span className="ab-line-label">{label}</span>
                <span className="ab-line-name">
                  {product.brand} {product.name}
                </span>
              </button>
              <span className="ab-num">{money(product.price)}</span>
            </li>
          ))}
        </ul>
        <div className="ab-total">
          <span>Estimated total</span>
          <span className="ab-total-num">{money(total)}</span>
        </div>
        <p className="ab-fineprint">
          Prices are ballpark street prices for planning, not quotes. Models are
          representative shapes, not manufacturer CAD.
        </p>
      </section>

      {notes.length ? (
        <section className="ab-section">
          <h3 className="ab-kicker">Before you buy</h3>
          <ul className="ab-notes">
            {notes.map((n) => (
              <li key={n.text} className={`ab-note ab-note-${n.level}`}>
                {n.level === "warn" ? (
                  <TriangleAlert size={16} />
                ) : (
                  <Info size={16} />
                )}
                <span>{n.text}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="ab-sheet-actions">
        {canShare ? (
          <button
            type="button"
            className="ab-btn ab-btn-accent ab-btn-wide"
            onClick={share}
          >
            <Link2 size={16} />
            Copy link to this build
          </button>
        ) : null}
        {shareLink ? (
          <label className="ab-sharelink">
            <span className="ab-line-label">Select and copy this link</span>
            <input
              id="ab-share-link"
              type="text"
              readOnly
              value={shareLink}
              ref={(el) => el?.select()}
              onFocus={(e) => e.currentTarget.select()}
            />
          </label>
        ) : null}
        <button
          type="button"
          className="ab-btn ab-btn-wide"
          onClick={resetBuild}
        >
          <RotateCcw size={15} />
          Reset to stock
        </button>
      </div>
    </div>
  );
}
