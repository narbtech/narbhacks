import { CATEGORIES, type CategoryId, type LogoConcept } from "../logos";
import { Icon } from "./icons";
import { LogoFit } from "./Logo";
import { type Settings, toParams } from "./store";

interface Props {
  concepts: LogoConcept[];
  settingsOf: (c: LogoConcept) => Settings;
  category: CategoryId | "all";
  setCategory: (c: CategoryId | "all") => void;
  favOnly: boolean;
  setFavOnly: (v: boolean) => void;
  favourites: string[];
  compare: string[];
  toggleFav: (id: string) => void;
  toggleCompare: (id: string) => void;
}

export function Gallery(p: Props) {
  const cats = Object.keys(CATEGORIES) as CategoryId[];
  const shown = p.concepts.filter(
    (c) =>
      (p.category === "all" || c.category === p.category) &&
      (!p.favOnly || p.favourites.includes(c.id))
  );
  return (
    <main className="gallery" id="gallery-view">
      <div className="g-intro">
        <div className="g-title">
          <h1>Logo concepts</h1>
          <p>
            <span className="num">{p.concepts.length}</span> original{" "}
            {p.concepts.length === 1 ? "direction" : "directions"} for
            Gunsemble. Open one to customise it, see it in use and export it.
          </p>
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a button group, not a form fieldset */}
        <div className="chips" role="group" aria-label="Filter by category">
          <button
            type="button"
            id="filter-all"
            className="chip"
            aria-pressed={p.category === "all"}
            onClick={() => p.setCategory("all")}
          >
            All <span className="num">{p.concepts.length}</span>
          </button>
          {cats.map((k) => {
            const n = p.concepts.filter((c) => c.category === k).length;
            return (
              <button
                type="button"
                key={k}
                id={`filter-${k.toLowerCase()}`}
                className="chip"
                aria-pressed={p.category === k}
                onClick={() => p.setCategory(k)}
                title={CATEGORIES[k].blurb}
              >
                <span className="chip-k">{k}</span> {CATEGORIES[k].name}{" "}
                <span className="num">{n}</span>
              </button>
            );
          })}
          <span className="chips-sep" aria-hidden="true" />
          <button
            type="button"
            id="filter-favourites"
            className="chip is-fav"
            aria-pressed={p.favOnly}
            onClick={() => p.setFavOnly(!p.favOnly)}
          >
            <Icon name={p.favOnly ? "star-fill" : "star"} /> Favourites{" "}
            <span className="num">{p.favourites.length}</span>
          </button>
        </div>
        {p.category !== "all" ? (
          <p className="g-blurb">{CATEGORIES[p.category].blurb}</p>
        ) : null}
      </div>

      {shown.length === 0 ? (
        <div className="empty">
          <p>
            {p.favOnly
              ? "No favourites here yet. Star a concept to keep it on your shortlist."
              : "The designers are still drawing this category. Concepts appear here as soon as they land."}
          </p>
          {p.favOnly ? (
            <button
              type="button"
              className="btn"
              onClick={() => p.setFavOnly(false)}
            >
              Show all concepts
            </button>
          ) : null}
        </div>
      ) : (
        <ul className="grid">
          {shown.map((c) => {
            const s = p.settingsOf(c);
            const fav = p.favourites.includes(c.id);
            const cmp = p.compare.includes(c.id);
            const id = c.id.toLowerCase();
            return (
              <li key={c.id} className="tile" id={`tile-${id}`}>
                <a
                  className="tile-stage"
                  href={`#logo-${id}`}
                  id={`open-${id}`}
                  style={{ background: s.background }}
                  aria-label={`Open ${c.id} ${c.name}`}
                >
                  <span className="tile-art">
                    <LogoFit
                      concept={c}
                      params={toParams(s, `g-${c.id}`)}
                      decorative
                    />
                  </span>
                  <span className="tile-open" aria-hidden="true">
                    <Icon name="expand" /> Open
                  </span>
                </a>
                <div className="tile-meta">
                  <div className="tile-id">
                    <span className="tile-num num">
                      {String(c.number).padStart(2, "0")}
                    </span>
                    <span className="tile-code">{c.id}</span>
                    <span className="tile-cat">
                      {CATEGORIES[c.category].name}
                    </span>
                    {c.chosen ? (
                      <span className="chosen">Current site logo</span>
                    ) : null}
                  </div>
                  <h2 className="tile-name">{c.name}</h2>
                  <p className="tile-phil">{c.philosophy}</p>
                  <div className="tile-actions">
                    <button
                      type="button"
                      id={`fav-${id}`}
                      className="icon-btn"
                      aria-pressed={fav}
                      aria-label={
                        fav
                          ? `Remove ${c.name} from favourites`
                          : `Add ${c.name} to favourites`
                      }
                      title={
                        fav ? "Remove from favourites" : "Add to favourites"
                      }
                      onClick={() => p.toggleFav(c.id)}
                    >
                      <Icon name={fav ? "star-fill" : "star"} />
                    </button>
                    <button
                      type="button"
                      id={`cmp-${id}`}
                      className="btn btn-sm"
                      aria-pressed={cmp}
                      onClick={() => p.toggleCompare(c.id)}
                    >
                      <Icon name={cmp ? "check" : "plus"} />{" "}
                      {cmp ? "In comparison" : "Compare"}
                    </button>
                    <span
                      className="tile-mark"
                      aria-hidden="true"
                      style={{ background: s.background }}
                    >
                      <LogoFit
                        concept={c}
                        params={toParams(s, `gm-${c.id}`)}
                        kind="mark"
                        pad={0.12}
                        decorative
                      />
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
