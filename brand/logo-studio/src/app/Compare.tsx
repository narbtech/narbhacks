import {
  CATEGORIES,
  type LogoConcept,
  type LogoScores,
  SCORE_LABELS,
} from "../logos";
import { Icon } from "./icons";
import { LogoFit } from "./Logo";
import { type Settings, toParams } from "./store";

interface Props {
  concepts: LogoConcept[];
  compare: string[];
  settingsOf: (c: LogoConcept) => Settings;
  toggleCompare: (id: string) => void;
  clear: () => void;
}

const AXES = Object.keys(SCORE_LABELS) as (keyof LogoScores)[];
const total = (c: LogoConcept) =>
  AXES.reduce((n, k) => n + (Number(c.scores[k]) || 0), 0);

export function Compare(p: Props) {
  const chosen = p.compare
    .map((id) => p.concepts.find((c) => c.id === id))
    .filter((c): c is LogoConcept => Boolean(c));
  const best: Partial<Record<keyof LogoScores, number>> = {};
  for (const k of AXES)
    best[k] = Math.max(0, ...chosen.map((c) => c.scores[k]));
  const bestTotal = Math.max(0, ...chosen.map(total));
  const slots = Math.max(0, 4 - chosen.length);

  return (
    <main className="cmp" id="compare-view">
      <div className="cmp-head">
        <div className="g-title">
          <h1>Compare finalists</h1>
          <p>
            Up to four designs side by side at the same scale.{" "}
            <span className="num">{chosen.length}</span> of{" "}
            <span className="num">4</span> selected.
          </p>
        </div>
        {chosen.length ? (
          <button
            type="button"
            className="btn btn-ghost"
            id="cmp-clear"
            onClick={p.clear}
          >
            <Icon name="x" /> Clear all
          </button>
        ) : null}
      </div>

      <p className="disclaimer" id="score-note">
        <strong>About the scores.</strong> Each concept is rated 1 to 10 on six
        axes by the designer who drew it. These are subjective design
        evaluations, not market research or user testing.
      </p>

      <div
        className="cmp-grid"
        style={{ "--cols": Math.max(chosen.length, 1) } as React.CSSProperties}
      >
        {chosen.map((c) => {
          const s = p.settingsOf(c);
          const t = total(c);
          return (
            <article
              className="cmp-col"
              key={c.id}
              id={`cmp-col-${c.id.toLowerCase()}`}
            >
              <div className="cmp-stage" style={{ background: s.background }}>
                <div className="cmp-art">
                  <LogoFit concept={c} params={toParams(s, `c-${c.id}`)} />
                </div>
              </div>
              <div className="cmp-mark-row">
                <span className="cmp-mark" style={{ background: s.background }}>
                  <LogoFit
                    concept={c}
                    params={toParams(s, `cm-${c.id}`)}
                    kind="mark"
                    pad={0.12}
                    decorative
                  />
                </span>
                <span
                  className="cmp-mark is-sm"
                  style={{ background: s.background }}
                >
                  <LogoFit
                    concept={c}
                    params={toParams(s, `cs-${c.id}`)}
                    kind="mark"
                    pad={0.12}
                    decorative
                  />
                </span>
                <div className="cmp-name">
                  <span className="tile-id">
                    <span className="tile-num num">
                      {String(c.number).padStart(2, "0")}
                    </span>
                    <span className="tile-code">{c.id}</span>
                  </span>
                  <h2>
                    <a href={`#logo-${c.id.toLowerCase()}`}>{c.name}</a>
                  </h2>
                  <span className="tile-cat">
                    {CATEGORIES[c.category].name}
                  </span>
                  {c.chosen ? (
                    <span className="chosen">Current site logo</span>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  id={`cmp-remove-${c.id.toLowerCase()}`}
                  aria-label={`Remove ${c.name} from the comparison`}
                  title="Remove from comparison"
                  onClick={() => p.toggleCompare(c.id)}
                >
                  <Icon name="x" />
                </button>
              </div>
              <dl
                className="scores"
                aria-label={`Design evaluation scores for ${c.name}`}
              >
                {AXES.map((k) => {
                  const v = c.scores[k];
                  const top = chosen.length > 1 && v === best[k];
                  return (
                    <div
                      className={`score ${top ? "is-top" : ""}`}
                      key={k}
                      title={`${SCORE_LABELS[k]}: ${v} of 10`}
                    >
                      <dt>{SCORE_LABELS[k]}</dt>
                      <dd>
                        <span className="bar" aria-hidden="true">
                          <span style={{ width: `${(v / 10) * 100}%` }} />
                        </span>
                        <span className="num score-v">{v}</span>
                      </dd>
                    </div>
                  );
                })}
                <div
                  className={`score is-total ${chosen.length > 1 && t === bestTotal ? "is-top" : ""}`}
                >
                  <dt>Total</dt>
                  <dd>
                    <span className="num score-v">{t}</span>
                    <span className="num score-of">/ 60</span>
                  </dd>
                </div>
              </dl>
            </article>
          );
        })}
        {chosen.length === 0 ? (
          <div className="empty cmp-empty">
            <p>
              Nothing to compare yet. Add up to four concepts from the gallery
              or the list below.
            </p>
            <a className="btn btn-primary" href="#gallery">
              <Icon name="grid" /> Go to the gallery
            </a>
          </div>
        ) : null}
      </div>

      <section className="cmp-picker" aria-labelledby="cmp-picker-title">
        <div className="section-head">
          <h2 id="cmp-picker-title">Add a concept</h2>
          <span>
            {slots > 0 ? (
              <>
                <span className="num">{slots}</span>{" "}
                {slots === 1 ? "slot" : "slots"} left
              </>
            ) : (
              "The comparison is full. Remove a design to add another."
            )}
          </span>
        </div>
        <div className="picker">
          {p.concepts.map((c) => {
            const on = p.compare.includes(c.id);
            const s = p.settingsOf(c);
            return (
              <button
                type="button"
                key={c.id}
                id={`pick-${c.id.toLowerCase()}`}
                className="pick"
                aria-pressed={on}
                onClick={() => p.toggleCompare(c.id)}
              >
                <span
                  className="pick-mark"
                  style={{ background: s.background }}
                >
                  <LogoFit
                    concept={c}
                    params={toParams(s, `p-${c.id}`)}
                    kind="mark"
                    pad={0.14}
                    decorative
                  />
                </span>
                <span className="pick-text">
                  <span className="num">{c.id}</span> {c.name}
                </span>
                <Icon name={on ? "check" : "plus"} />
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
