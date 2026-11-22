"use client";

import { Link2 } from "lucide-react";
import { PLATFORM_ORDER, PLATFORMS, priceOut } from "../platforms";
import { useStore } from "../state/store";
import { money, SITE_NAME } from "./format";

export function TopBar() {
  const build = useStore((s) => s.build);
  const setPlatform = useStore((s) => s.setPlatform);
  const setPanel = useStore((s) => s.setPanel);
  const share = useStore((s) => s.share);
  const canShare = useStore((s) => s.canShare);
  const { total } = priceOut(PLATFORMS[build.platform], build);
  return (
    <header className="ab-top">
      <div className="ab-brand">
        <svg className="ab-brand-mark" viewBox="0 0 24 24" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="8.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <circle cx="12" cy="12" r="1.7" fill="currentColor" />
        </svg>
        <span className="ab-brand-name">{SITE_NAME}</span>
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: a two-button switch, not a form fieldset */}
      <div className="ab-seg" role="group" aria-label="Firearm">
        {PLATFORM_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            className={`ab-seg-btn${build.platform === id ? " is-on" : ""}`}
            aria-pressed={build.platform === id}
            onClick={() => setPlatform(id)}
          >
            {PLATFORMS[id].short}
          </button>
        ))}
      </div>

      <div className="ab-top-right">
        <button
          type="button"
          className="ab-total-chip"
          onClick={() => setPanel("sheet")}
        >
          <span className="ab-total-chip-label">Est. total</span>
          <span className="ab-total-chip-num">{money(total)}</span>
        </button>
        {canShare ? (
          <button type="button" className="ab-btn ab-share" onClick={share}>
            <Link2 size={16} />
            <span>Share</span>
          </button>
        ) : null}
      </div>
    </header>
  );
}
