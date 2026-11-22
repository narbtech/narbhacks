import type { ReactNode } from "react";
import type { LogoConcept } from "../logos";
import {
  accentOn,
  contrast,
  INK_DARK,
  INK_LIGHT,
  inkOn,
  isLight,
} from "./color";
import { LogoFit, LogoIn } from "./Logo";
import { type Settings, toParams } from "./store";

interface MockProps {
  concept: LogoConcept;
  settings: Settings;
}

/** Params for a logo printed on `surface`, inks swapped when the owner's colours would vanish. */
function paramsOn(
  concept: LogoConcept,
  s: Settings,
  surface: string,
  uid: string,
  layout?: Settings["layout"]
) {
  const primary = inkOn(surface, s.primary);
  const secondary = accentOn(surface, s.secondary, primary);
  return toParams(
    { ...s, primary, secondary, layout: layout ?? s.layout },
    `${concept.id}-${uid}`
  );
}

function textOn(bg: string) {
  return contrast(INK_DARK, bg) >= contrast(INK_LIGHT, bg)
    ? INK_DARK
    : INK_LIGHT;
}

function Panel({
  id,
  title,
  note,
  children,
}: {
  id: string;
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <section className="mock" id={id} aria-labelledby={`${id}-title`}>
      <header className="mock-head">
        <h3 id={`${id}-title`}>{title}</h3>
        <span className="mock-note">{note}</span>
      </header>
      <div className="mock-body">{children}</div>
    </section>
  );
}

/* 1. Website navigation header */
function Website({ concept, settings: s }: MockProps) {
  const bg = s.background;
  const fg = textOn(bg);
  const cta = s.secondary;
  return (
    <div className="m-browser">
      <div className="m-browser-bar">
        <span className="m-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="m-url">
          <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
            <path
              d="M3 5V4a3 3 0 0 1 6 0v1M2 5h8v6H2z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
            />
          </svg>
          gunsemble.com
        </span>
      </div>
      <div className="m-site" style={{ background: bg, color: fg }}>
        <nav className="m-nav" style={{ borderColor: `${fg}1f` }}>
          <div className="m-nav-logo">
            <LogoFit
              concept={concept}
              params={paramsOn(concept, s, bg, "web", "horizontal")}
              align="xMinYMid"
              decorative
            />
          </div>
          <ul className="m-nav-links">
            <li>Platform</li>
            <li>Solutions</li>
            <li>Docs</li>
            <li>Pricing</li>
          </ul>
          <span className="m-nav-actions">
            <span className="m-nav-sign">Sign in</span>
            <span
              className="m-nav-cta"
              style={{ background: cta, color: textOn(cta) }}
            >
              Get started
            </span>
          </span>
        </nav>
        <div className="m-hero">
          <span
            className="m-eyebrow"
            style={{ color: accentOn(bg, s.secondary, fg) }}
          >
            Release 3.2 is live
          </span>
          <p className="m-hero-h">Software, assembled with precision.</p>
          <p className="m-hero-p">
            One platform to build, test and ship the tools your team relies on,
            engineered to the tolerances of the trade.
          </p>
          <span className="m-hero-row">
            <span
              className="m-nav-cta"
              style={{ background: cta, color: textOn(cta) }}
            >
              Start free trial
            </span>
            <span className="m-ghost" style={{ borderColor: `${fg}40` }}>
              Book a demo
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

/* 2. Phone home screen */
const APPS: { name: string; bg: string; glyph: ReactNode }[] = [
  {
    name: "Messages",
    bg: "linear-gradient(#5ff777,#1fc63c)",
    glyph: (
      <path d="M6 9a6 5 0 1 1 3 4.3L6 15l1-3a5 5 0 0 1-1-3z" fill="#fff" />
    ),
  },
  {
    name: "Calendar",
    bg: "#fff",
    glyph: (
      <text
        x="12"
        y="16"
        fontSize="10"
        textAnchor="middle"
        fill="#111"
        fontFamily="system-ui,sans-serif"
        fontWeight="300"
      >
        22
      </text>
    ),
  },
  {
    name: "Photos",
    bg: "#fff",
    glyph: (
      <g>
        {[0, 60, 120, 180, 240, 300].map((r, i) => (
          <ellipse
            key={r}
            cx="12"
            cy="7.5"
            rx="2.4"
            ry="4.5"
            transform={`rotate(${r} 12 12)`}
            fill={
              [
                "#f9b234",
                "#f36d3a",
                "#d9407f",
                "#7d54d8",
                "#3fa0f0",
                "#5cc55e",
              ][i]
            }
            opacity="0.85"
          />
        ))}
      </g>
    ),
  },
  {
    name: "Camera",
    bg: "linear-gradient(#d8dbe0,#9ea4ad)",
    glyph: (
      <g>
        <rect x="4" y="8" width="16" height="10" rx="2" fill="#2b2f36" />
        <circle
          cx="12"
          cy="13"
          r="3.2"
          fill="#8d96a3"
          stroke="#2b2f36"
          strokeWidth="1.2"
        />
      </g>
    ),
  },
  {
    name: "Maps",
    bg: "linear-gradient(135deg,#bfe8a8,#f3efe2 60%,#9dd3f5)",
    glyph: (
      <path
        d="M5 19l14-14M12 4v6"
        stroke="#3a86f0"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
    ),
  },
  {
    name: "Mail",
    bg: "linear-gradient(#5ac8ff,#1f7ef3)",
    glyph: (
      <path
        d="M5 8h14v9H5zM5 8l7 5 7-5"
        stroke="#fff"
        strokeWidth="1.4"
        fill="none"
        strokeLinejoin="round"
      />
    ),
  },
  {
    name: "Notes",
    bg: "linear-gradient(#fff 32%,#fbfbf7 32%)",
    glyph: (
      <path d="M6 12h12M6 15h12M6 18h8" stroke="#c9c6bb" strokeWidth="1" />
    ),
  },
  {
    name: "Weather",
    bg: "linear-gradient(#3e9bf2,#1d5fd1)",
    glyph: (
      <g>
        <circle cx="10" cy="10" r="3.5" fill="#ffd43b" />
        <path
          d="M8 17a3 3 0 0 1 1-5.8 4 4 0 0 1 7.6 1.3A2.3 2.3 0 0 1 16.4 17z"
          fill="#fff"
        />
      </g>
    ),
  },
  {
    name: "Music",
    bg: "linear-gradient(#fd5b72,#f8314e)",
    glyph: (
      <path
        d="M10 16V6l7-1.5v10M10 16a2 2 0 1 1-2-2 2 2 0 0 1 2 2zM17 14.5a2 2 0 1 1-2-2"
        stroke="#fff"
        strokeWidth="1.5"
        fill="none"
      />
    ),
  },
  {
    name: "Files",
    bg: "#fff",
    glyph: <path d="M5 8h5l1.5 1.5H19V18H5z" fill="#2f86f6" />,
  },
  {
    name: "Wallet",
    bg: "#111",
    glyph: (
      <g>
        <rect x="5" y="7" width="14" height="4" rx="1" fill="#ffb800" />
        <rect x="5" y="10" width="14" height="4" rx="1" fill="#ff5a4c" />
        <rect x="5" y="13" width="14" height="5" rx="1" fill="#2a9df4" />
      </g>
    ),
  },
];

function Phone({ concept, settings: s }: MockProps) {
  const tile = s.background;
  const grid = [...APPS.slice(0, 5), null, ...APPS.slice(5)];
  return (
    <div className="m-phone-wrap">
      <div className="m-phone">
        <div className="m-phone-screen">
          <div className="m-status">
            <span>9:41</span>
            <span className="m-island" aria-hidden="true" />
            <span className="m-status-icons" aria-hidden="true">
              <svg viewBox="0 0 18 10" width="16" height="9" aria-hidden="true">
                <rect x="0" y="6" width="3" height="4" rx="0.6" fill="#fff" />
                <rect x="5" y="4" width="3" height="6" rx="0.6" fill="#fff" />
                <rect x="10" y="2" width="3" height="8" rx="0.6" fill="#fff" />
                <rect x="15" y="0" width="3" height="10" rx="0.6" fill="#fff" />
              </svg>
              <svg
                viewBox="0 0 26 12"
                width="22"
                height="10"
                aria-hidden="true"
              >
                <rect
                  x="0.5"
                  y="0.5"
                  width="22"
                  height="11"
                  rx="3"
                  fill="none"
                  stroke="#fff"
                  opacity="0.5"
                />
                <rect x="2" y="2" width="16" height="8" rx="1.6" fill="#fff" />
                <rect
                  x="23.5"
                  y="4"
                  width="1.8"
                  height="4"
                  rx="0.8"
                  fill="#fff"
                  opacity="0.5"
                />
              </svg>
            </span>
          </div>
          <div className="m-apps">
            {grid.map((a) =>
              a ? (
                <span className="m-app" key={a.name}>
                  <span className="m-icon" style={{ background: a.bg }}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      {a.glyph}
                    </svg>
                  </span>
                  <span className="m-app-name">{a.name}</span>
                </span>
              ) : (
                <span className="m-app is-brand" key="brand">
                  <span className="m-icon" style={{ background: tile }}>
                    <span className="m-icon-mark">
                      <LogoFit
                        concept={concept}
                        params={paramsOn(concept, s, tile, "app")}
                        kind="mark"
                        decorative
                      />
                    </span>
                  </span>
                  <span className="m-app-name">Gunsemble</span>
                </span>
              )
            )}
          </div>
          <div className="m-search">Search</div>
          <div className="m-dock">
            {[APPS[0], APPS[5], APPS[8], APPS[3]].map((a) => (
              <span
                className="m-icon"
                key={a.name}
                style={{ background: a.bg }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {a.glyph}
                </svg>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="m-icon-sizes">
        {[64, 40, 24].map((px) => (
          <span key={px} className="m-size">
            <span
              className="m-icon"
              style={{
                background: tile,
                width: px,
                height: px,
                borderRadius: px * 0.225,
              }}
            >
              <span className="m-icon-mark">
                <LogoFit
                  concept={concept}
                  params={paramsOn(concept, s, tile, `sz${px}`)}
                  kind="mark"
                  decorative
                />
              </span>
            </span>
            <span className="num">{px}px</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* 3. Desktop splash */
function Splash({ concept, settings: s }: MockProps) {
  const bg = s.background;
  const fg = textOn(bg);
  return (
    <div className="m-desk">
      <div className="m-window">
        <div className="m-titlebar">
          <span className="m-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="m-title">Gunsemble</span>
        </div>
        <div className="m-splash" style={{ background: bg, color: fg }}>
          <div className="m-splash-logo">
            <LogoFit
              concept={concept}
              params={paramsOn(concept, s, bg, "splash")}
              decorative
            />
          </div>
          <div className="m-progress" style={{ background: `${fg}1a` }}>
            <span style={{ background: accentOn(bg, s.secondary, fg) }} />
          </div>
          <span className="m-splash-msg">Loading workspace and plugins…</span>
          <span className="m-splash-foot">
            <span>Version 3.2.0 (build 4187)</span>
            <span>© 2026 Gunsemble, Inc.</span>
          </span>
        </div>
      </div>
    </div>
  );
}

/* 4. Merchandise */
function Merch({ concept, settings: s }: MockProps) {
  const shirt = "#25282e";
  const cap = isLight(s.background) ? "#1d2633" : s.background;
  const mug = "#f1f0ec";
  const uid = `${concept.id}-merch`;
  return (
    <div className="m-merch">
      <svg
        viewBox="0 0 300 330"
        className="m-item"
        role="img"
        aria-label="T-shirt with the full logo on the chest"
      >
        <defs>
          <linearGradient id={`${uid}-tee`} x1="0" x2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0.28" />
            <stop offset="0.25" stopColor="#000" stopOpacity="0" />
            <stop offset="0.75" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        <ellipse cx="150" cy="316" rx="110" ry="9" fill="#000" opacity="0.35" />
        <path
          d="M104 22L44 46L6 118L56 146L74 118L72 300Q150 310 228 300L226 118L244 146L294 118L256 46L196 22Q150 62 104 22Z"
          fill={shirt}
        />
        <path
          d="M104 22L44 46L6 118L56 146L74 118L72 300Q150 310 228 300L226 118L244 146L294 118L256 46L196 22Q150 62 104 22Z"
          fill={`url(#${uid}-tee)`}
        />
        <path
          d="M104 22Q150 62 196 22"
          fill="none"
          stroke="#3a3e46"
          strokeWidth="7"
        />
        <path
          d="M74 118L72 300M226 118L228 300"
          stroke="#000"
          strokeOpacity="0.2"
        />
        <LogoIn
          concept={concept}
          params={paramsOn(concept, s, shirt, "tee")}
          x={102}
          y={82}
          width={96}
          height={56}
        />
      </svg>
      <svg
        viewBox="0 0 300 330"
        className="m-item"
        role="img"
        aria-label="Cap with the mark on the front panel"
      >
        <defs>
          <radialGradient id={`${uid}-cap`} cx="0.4" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="1" stopColor="#000" stopOpacity="0.3" />
          </radialGradient>
        </defs>
        <ellipse
          cx="150"
          cy="282"
          rx="120"
          ry="10"
          fill="#000"
          opacity="0.35"
        />
        <path d="M40 200Q36 70 150 64Q264 70 260 200Z" fill={cap} />
        <path
          d="M40 200Q36 70 150 64Q264 70 260 200Z"
          fill={`url(#${uid}-cap)`}
        />
        <path
          d="M150 64Q120 130 112 200M150 64Q180 130 188 200"
          fill="none"
          stroke="#000"
          strokeOpacity="0.25"
        />
        <path
          d="M24 204Q150 176 276 204Q290 246 150 262Q10 246 24 204Z"
          fill={cap}
        />
        <path
          d="M24 204Q150 176 276 204Q290 246 150 262Q10 246 24 204Z"
          fill="#000"
          opacity="0.28"
        />
        <path
          d="M30 206Q150 182 270 206"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.12"
          strokeWidth="2"
        />
        <circle
          cx="150"
          cy="66"
          r="6"
          fill={cap}
          stroke="#000"
          strokeOpacity="0.3"
        />
        <LogoIn
          concept={concept}
          params={paramsOn(concept, s, cap, "cap")}
          kind="mark"
          x={118}
          y={110}
          width={64}
          height={64}
        />
      </svg>
      <svg
        viewBox="0 0 300 330"
        className="m-item"
        role="img"
        aria-label="Ceramic mug printed with the full logo"
      >
        <defs>
          <linearGradient id={`${uid}-mug`} x1="0" x2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0.22" />
            <stop offset="0.3" stopColor="#fff" stopOpacity="0.2" />
            <stop offset="0.6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        <ellipse
          cx="140"
          cy="292"
          rx="104"
          ry="10"
          fill="#000"
          opacity="0.35"
        />
        <path
          d="M206 120q66 0 62 60q-4 58-66 60"
          fill="none"
          stroke={mug}
          strokeWidth="18"
        />
        <path
          d="M206 120q66 0 62 60q-4 58-66 60"
          fill="none"
          stroke="#000"
          strokeOpacity="0.15"
          strokeWidth="18"
        />
        <path
          d="M46 80L46 268Q46 288 70 288L192 288Q214 288 214 268L214 80Z"
          fill={mug}
        />
        <path
          d="M46 80L46 268Q46 288 70 288L192 288Q214 288 214 268L214 80Z"
          fill={`url(#${uid}-mug)`}
        />
        <ellipse cx="130" cy="80" rx="84" ry="14" fill="#d9d7d0" />
        <ellipse cx="130" cy="82" rx="76" ry="10" fill="#2a1a10" />
        <LogoIn
          concept={concept}
          params={paramsOn(concept, s, mug, "mug")}
          x={64}
          y={140}
          width={132}
          height={86}
        />
      </svg>
    </div>
  );
}

/* 5. Business card */
function Card({ concept, settings: s }: MockProps) {
  const front = s.background;
  const back = isLight(front) ? "#16191f" : "#f6f5f1";
  const backInk = textOn(back);
  return (
    <div className="m-cards">
      <div className="m-card is-front" style={{ background: front }}>
        <div className="m-card-logo">
          <LogoFit
            concept={concept}
            params={paramsOn(concept, s, front, "card-f")}
            decorative
          />
        </div>
      </div>
      <div
        className="m-card is-back"
        style={{ background: back, color: backInk }}
      >
        <div className="m-card-mark">
          <LogoFit
            concept={concept}
            params={paramsOn(concept, s, back, "card-b")}
            kind="mark"
            decorative
          />
        </div>
        <div className="m-card-who">
          <strong>Jordan Reyes</strong>
          <span>Founder and Chief Executive</span>
        </div>
        <div className="m-card-contact">
          <span>jordan@gunsemble.com</span>
          <span className="num">+1 (415) 555 0142</span>
          <span>gunsemble.com</span>
        </div>
        <span
          className="m-card-rule"
          style={{ background: accentOn(back, s.secondary, backInk) }}
        />
      </div>
    </div>
  );
}

/* 6. Social profile */
function Social({ concept, settings: s }: MockProps) {
  const tile = s.background;
  return (
    <div className="m-social">
      <div
        className="m-banner"
        style={{
          background: `radial-gradient(120% 140% at 85% 0%, ${s.secondary}55, transparent 60%), ${tile}`,
        }}
      >
        <div className="m-banner-logo">
          <LogoFit
            concept={concept}
            params={paramsOn(concept, s, tile, "banner", "horizontal")}
            align="xMaxYMid"
            decorative
          />
        </div>
      </div>
      <div className="m-profile">
        <span className="m-avatar" style={{ background: tile }}>
          <span className="m-avatar-mark">
            <LogoFit
              concept={concept}
              params={paramsOn(concept, s, tile, "avatar")}
              kind="mark"
              decorative
            />
          </span>
        </span>
        <span className="m-follow">Follow</span>
        <strong className="m-name">Gunsemble</strong>
        <span className="m-handle">@gunsemble</span>
        <p className="m-bio">
          Developer platform for teams that build with precision. Docs, status
          and careers at gunsemble.com
        </p>
        <span className="m-stats num">
          <span>
            <b>1,284</b> posts
          </span>
          <span>
            <b>48.2K</b> followers
          </span>
          <span>
            <b>312</b> following
          </span>
        </span>
        <div className="m-post">
          <span className="m-avatar is-small" style={{ background: tile }}>
            <span className="m-avatar-mark">
              <LogoFit
                concept={concept}
                params={paramsOn(concept, s, tile, "avatar-s")}
                kind="mark"
                decorative
              />
            </span>
          </span>
          <span className="m-post-text">
            <b>Gunsemble</b> <span className="m-handle">@gunsemble · 2h</span>
            <br />
            Release 3.2 ships today: faster builds and a new plugin API.
          </span>
        </div>
      </div>
    </div>
  );
}

export function Mockups(p: MockProps) {
  return (
    <div className="mocks">
      <Panel
        id="mock-website"
        title="Website header"
        note="Full logo · navigation bar"
      >
        <Website {...p} />
      </Panel>
      <Panel id="mock-phone" title="App icon" note="Mark · home screen grid">
        <Phone {...p} />
      </Panel>
      <Panel
        id="mock-splash"
        title="Desktop splash screen"
        note="Full logo · application window"
      >
        <Splash {...p} />
      </Panel>
      <Panel id="mock-merch" title="Merchandise" note="T-shirt, cap and mug">
        <Merch {...p} />
      </Panel>
      <Panel
        id="mock-card"
        title="Business card"
        note="3.5 × 2 in · front and back"
      >
        <Card {...p} />
      </Panel>
      <Panel
        id="mock-social"
        title="Social profile"
        note="Mark as avatar · 32 px in the feed"
      >
        <Social {...p} />
      </Panel>
    </div>
  );
}
