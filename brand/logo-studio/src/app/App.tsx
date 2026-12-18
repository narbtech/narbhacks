import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type CategoryId, CONCEPTS, type LogoConcept } from "../logos";
import { Compare } from "./Compare";
import { initDownloads } from "./exporter";
import { Gallery } from "./Gallery";
import { Icon } from "./icons";
import { load, type Saved, type Settings, save, settingsFor } from "./store";
import { Workspace } from "./Workspace";

type Route =
  | { view: "gallery" }
  | { view: "compare" }
  | { view: "logo"; id: string };

function parseHash(h: string): Route | null {
  const name = h.replace(/^#/, "").toLowerCase();
  if (name === "gallery") return { view: "gallery" };
  if (name === "compare") return { view: "compare" };
  const m = /^logo-([a-z0-9]+)$/.exec(name);
  if (m) {
    const c = CONCEPTS.find((x) => x.id.toLowerCase() === m[1]);
    if (c) return { view: "logo", id: c.id };
  }
  return null;
}

const hashOf = (r: Route) =>
  r.view === "logo" ? `#logo-${r.id.toLowerCase()}` : `#${r.view}`;

const MAX_COMPARE = 4;

export function App() {
  const [saved, setSaved] = useState<Saved>(() => {
    const s = load();
    const known = new Set(CONCEPTS.map((c) => c.id));
    return { ...s, compare: s.compare.filter((id) => known.has(id)) };
  });
  const [route, setRoute] = useState<Route>(
    () =>
      parseHash(window.location.hash) ??
      parseHash(`#${saved.view}`) ?? { view: "gallery" }
  );
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [favOnly, setFavOnly] = useState(false);
  const [toast, setToast] = useState<{ text: string; n: number } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    initDownloads();
  }, []);

  useEffect(() => {
    const on = () => {
      const r = parseHash(window.location.hash);
      if (r) setRoute(r);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  // keep the address and the remembered view in step with the route
  useEffect(() => {
    const h = hashOf(route);
    if (window.location.hash !== h) {
      try {
        history.replaceState(null, "", h);
      } catch {
        /* sandboxed frames may refuse; the route still works in memory */
      }
    }
    setSaved((s) => (s.view === h.slice(1) ? s : { ...s, view: h.slice(1) }));
    window.scrollTo({ top: 0 });
  }, [route]);

  useEffect(() => save(saved), [saved]);

  const notify = useCallback((text: string) => {
    setToast((t) => ({ text, n: (t?.n ?? 0) + 1 }));
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4200);
  }, []);

  const settingsOf = useCallback(
    (c: LogoConcept) => settingsFor(saved.settings, c),
    [saved.settings]
  );

  const toggleFav = (id: string) =>
    setSaved((s) => ({
      ...s,
      favourites: s.favourites.includes(id)
        ? s.favourites.filter((x) => x !== id)
        : [...s.favourites, id],
    }));

  const toggleCompare = (id: string) => {
    if (saved.compare.includes(id)) {
      setSaved((s) => ({ ...s, compare: s.compare.filter((x) => x !== id) }));
      return;
    }
    if (saved.compare.length >= MAX_COMPARE) {
      notify(
        "The comparison holds four designs. Remove one before adding another."
      );
      return;
    }
    const c = CONCEPTS.find((x) => x.id === id);
    setSaved((s) => ({ ...s, compare: [...s.compare, id] }));
    if (c)
      notify(
        `${c.name} added to the comparison (${saved.compare.length + 1} of 4).`
      );
  };

  const open =
    route.view === "logo" ? CONCEPTS.find((c) => c.id === route.id) : undefined;

  const update = (patch: Partial<Settings>) => {
    if (!open) return;
    setSaved((s) => ({
      ...s,
      settings: {
        ...s.settings,
        [open.id]: { ...settingsFor(s.settings, open), ...patch },
      },
    }));
  };

  const view = open ? "logo" : route.view === "compare" ? "compare" : "gallery";
  const favCount = saved.favourites.length;
  const total = useMemo(() => CONCEPTS.length, []);

  return (
    <div className="app">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="topbar">
        <div className="topbar-in">
          <a
            href="#gallery"
            className="brand"
            id="brand-home"
            aria-label="Gunsemble Logo Studio, gallery"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <rect
                x="1"
                y="1"
                width="22"
                height="22"
                rx="6"
                fill="var(--accent)"
              />
              <path
                d="M16.5 8.2A6 6 0 1 0 18 12h-5"
                fill="none"
                stroke="#fff"
                strokeWidth="2.4"
                strokeLinecap="square"
              />
            </svg>
            <span className="brand-name">
              Gunsemble <span>Logo Studio</span>
            </span>
          </a>
          <nav className="switch" aria-label="Views">
            <a
              href="#gallery"
              id="nav-gallery"
              className="switch-btn"
              aria-current={
                view === "gallery" || view === "logo" ? "page" : undefined
              }
            >
              <Icon name="grid" /> Gallery{" "}
              <span className="badge num">{total}</span>
            </a>
            <a
              href="#compare"
              id="nav-compare"
              className="switch-btn"
              aria-current={view === "compare" ? "page" : undefined}
            >
              <Icon name="columns" /> Compare{" "}
              <span
                className={`badge num ${saved.compare.length ? "is-on" : ""}`}
              >
                {saved.compare.length}/4
              </span>
            </a>
          </nav>
          <button
            type="button"
            id="nav-favourites"
            className="icon-btn topbar-fav"
            aria-pressed={favOnly && view === "gallery"}
            aria-label={`Show favourites only (${favCount})`}
            title="Show favourites only"
            onClick={() => {
              if (view !== "gallery") {
                setFavOnly(true);
                setRoute({ view: "gallery" });
              } else setFavOnly(!favOnly);
            }}
          >
            <Icon name={favOnly && view === "gallery" ? "star-fill" : "star"} />
            <span className="num">{favCount}</span>
          </button>
        </div>
      </header>

      <div className="content" id="content">
        {view === "logo" && open ? (
          <Workspace
            key="ws"
            concept={open}
            concepts={CONCEPTS}
            settings={settingsOf(open)}
            update={update}
            reset={() => {
              setSaved((s) => {
                const next = { ...s.settings };
                delete next[open.id];
                return { ...s, settings: next };
              });
              notify(`${open.name} reset to its designed settings.`);
            }}
            applyAll={() => {
              const cur = settingsOf(open);
              setSaved((s) => {
                const next: Record<string, Partial<Settings>> = {};
                for (const c of CONCEPTS) next[c.id] = { ...cur };
                return { ...s, settings: next };
              });
              notify(
                CONCEPTS.length === 1
                  ? "Settings saved."
                  : `Settings applied to all ${CONCEPTS.length} concepts.`
              );
            }}
            fav={saved.favourites.includes(open.id)}
            inCompare={saved.compare.includes(open.id)}
            toggleFav={() => toggleFav(open.id)}
            toggleCompare={() => toggleCompare(open.id)}
          />
        ) : view === "compare" ? (
          <Compare
            concepts={CONCEPTS}
            compare={saved.compare}
            settingsOf={settingsOf}
            toggleCompare={toggleCompare}
            clear={() => setSaved((s) => ({ ...s, compare: [] }))}
          />
        ) : (
          <Gallery
            concepts={CONCEPTS}
            settingsOf={settingsOf}
            category={category}
            setCategory={setCategory}
            favOnly={favOnly}
            setFavOnly={setFavOnly}
            favourites={saved.favourites}
            compare={saved.compare}
            toggleFav={toggleFav}
            toggleCompare={toggleCompare}
          />
        )}
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: a live region that holds a toast */}
      <div className="toast-zone" role="status" aria-live="polite">
        {toast ? (
          <div className="toast" key={toast.n} id="toast">
            {toast.text}
          </div>
        ) : null}
      </div>
    </div>
  );
}
