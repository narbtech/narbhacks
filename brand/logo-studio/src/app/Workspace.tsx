import { useEffect, useRef, useState } from "react";
import { CATEGORIES, type LogoConcept } from "../logos";
import type { LogoKind } from "../logos/LogoSvg";
import {
  contrast,
  INK_DARK,
  INK_LIGHT,
  isHex,
  isLight,
  normHex,
} from "./color";
import {
  onSaveMode,
  pngBlob,
  type SaveMode,
  saveFile,
  saveMode,
  svgFor,
} from "./exporter";
import { Icon } from "./icons";
import { LogoFit } from "./Logo";
import { Mockups } from "./Mockups";
import {
  PRESETS,
  type Settings,
  STAGE_DARK,
  STAGE_LIGHT,
  slug,
  toParams,
} from "./store";

interface Props {
  concept: LogoConcept;
  concepts: LogoConcept[];
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
  applyAll: () => void;
  fav: boolean;
  inCompare: boolean;
  toggleFav: () => void;
  toggleCompare: () => void;
}

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div className="field color-field">
      <label htmlFor={id}>{label}</label>
      <div className="color-row">
        <input
          type="color"
          id={id}
          value={isHex(value) ? normHex(value) : "#000000"}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          type="text"
          id={`${id}-hex`}
          className="hex num"
          aria-label={`${label}, hex value`}
          value={text}
          spellCheck={false}
          maxLength={7}
          onChange={(e) => {
            const v = e.target.value.trim();
            setText(v);
            if (
              isHex(v) &&
              (v.length === 7 ||
                v.length === 4 ||
                v.length === 6 ||
                v.length === 3)
            )
              onChange(normHex(v.startsWith("#") ? v : `#${v}`));
          }}
          onBlur={() => setText(value)}
        />
      </div>
    </div>
  );
}

function Range({
  id,
  label,
  min,
  max,
  step,
  value,
  onChange,
  left,
  right,
  shown,
}: {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  left: string;
  right: string;
  shown: string;
}) {
  return (
    <div className="field">
      <div className="field-top">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="num">
          {shown}
        </output>
      </div>
      <input
        type="range"
        id={id}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={
          {
            "--fill": `${((value - min) / (max - min)) * 100}%`,
          } as React.CSSProperties
        }
      />
      <div className="range-ends" aria-hidden="true">
        <span>{left}</span>
        <span>{right}</span>
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="field">
      <span className="field-label" id={`${id}-label`}>
        {label}
      </span>
      {/* biome-ignore lint/a11y/useSemanticElements: a button group, not a form fieldset */}
      <div className="seg" role="group" aria-labelledby={`${id}-label`}>
        {options.map((o) => (
          <button
            type="button"
            key={o.value}
            id={`${id}-${o.value}`}
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Workspace(p: Props) {
  const { concept: c, settings: s, update } = p;
  const [stageKind, setStageKind] = useState<LogoKind>("full");
  const [confirmAll, setConfirmAll] = useState(false);
  const [exportKind, setExportKind] = useState<LogoKind>("full");
  const [width, setWidth] = useState(2048);
  const [svgBg, setSvgBg] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<{ text: string; ok: boolean } | null>(
    null
  );
  const [code, setCode] = useState<string | null>(null);
  const [mode, setMode] = useState<SaveMode>(saveMode());
  const codeRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => onSaveMode(setMode), []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset transient UI when the concept changes
  useEffect(() => {
    setConfirmAll(false);
    setStatus(null);
    setCode(null);
  }, [c.id]);
  useEffect(() => {
    if (code && codeRef.current) {
      codeRef.current.focus();
      codeRef.current.select();
    }
  }, [code]);

  const idx = p.concepts.findIndex((x) => x.id === c.id);
  const prev = p.concepts[(idx - 1 + p.concepts.length) % p.concepts.length];
  const next = p.concepts[(idx + 1) % p.concepts.length];
  const lightStage = isLight(s.background);
  const preset = PRESETS.find(
    (x) =>
      x.primary === s.primary.toLowerCase() &&
      x.secondary === s.secondary.toLowerCase() &&
      x.background === s.background.toLowerCase()
  );

  const setTheme = (t: "dark" | "light") => {
    const bg = t === "light" ? STAGE_LIGHT : STAGE_DARK;
    const patch: Partial<Settings> = { background: bg };
    if (contrast(s.primary, bg) < 2.2)
      patch.primary = t === "light" ? INK_DARK : INK_LIGHT;
    update(patch);
  };

  const safeWidth = Math.min(8192, Math.max(16, Math.round(width) || 1024));
  const base = `gunsemble-${c.id.toLowerCase()}-${slug(c.name)}${exportKind === "mark" ? "-mark" : ""}`;
  const job = {
    concept: c,
    params: toParams(s, `x-${c.id}`),
    kind: exportKind,
    width: safeWidth,
  };
  const exportReady = mode === "host" || mode === "anchor";

  const report = (text: string, ok: boolean) => {
    setStatus({ text, ok });
  };

  async function doExport(format: "svg" | "png" | "png-transparent") {
    setBusy(format);
    try {
      if (format === "svg") {
        const out = svgFor(job, svgBg ? s.background : undefined);
        if (!out)
          return report("This concept could not be drawn for export.", false);
        const r = await saveFile(`${base}.svg`, out.svg);
        report(r.text, r.ok);
      } else {
        const transparent = format === "png-transparent";
        const out = svgFor(job, transparent ? undefined : s.background);
        if (!out)
          return report("This concept could not be drawn for export.", false);
        // rendering takes a few milliseconds, well inside the click's activation window
        const blob = await pngBlob(
          out.svg,
          out.width,
          out.height,
          transparent ? undefined : s.background
        );
        const r = await saveFile(
          `${base}${transparent ? "-transparent" : ""}-${out.width}.png`,
          blob
        );
        report(r.text, r.ok);
      }
    } catch {
      report(
        "Export is not available in this view. Copy the SVG code instead.",
        false
      );
    } finally {
      setBusy(null);
    }
  }

  function copySvg() {
    const out = svgFor(job, svgBg ? s.background : undefined);
    if (!out)
      return report("This concept could not be drawn for export.", false);
    const fallback = () => {
      setCode(out.svg);
      report(
        "Copying is blocked here. The SVG code is selected below: copy it with your keyboard.",
        false
      );
    };
    try {
      if (!navigator.clipboard?.writeText) return fallback();
      navigator.clipboard.writeText(out.svg).then(() => {
        setCode(null);
        report("SVG code copied to the clipboard.", true);
      }, fallback);
    } catch {
      fallback();
    }
  }

  return (
    <main className="ws" id="workspace-view">
      <div className="ws-head">
        <a href="#gallery" className="btn btn-ghost" id="back-to-gallery">
          <Icon name="left" /> Gallery
        </a>
        <div className="ws-title">
          <span className="tile-num num">
            {String(c.number).padStart(2, "0")}
          </span>
          <span className="tile-code">{c.id}</span>
          <h1>{c.name}</h1>
          <span className="tile-cat">{CATEGORIES[c.category].name}</span>
          {c.chosen ? <span className="chosen">Current site logo</span> : null}
        </div>
        <div className="ws-head-actions">
          <button
            type="button"
            id="ws-fav"
            className="icon-btn"
            aria-pressed={p.fav}
            aria-label={p.fav ? "Remove from favourites" : "Add to favourites"}
            title={p.fav ? "Remove from favourites" : "Add to favourites"}
            onClick={p.toggleFav}
          >
            <Icon name={p.fav ? "star-fill" : "star"} />
          </button>
          <button
            type="button"
            id="ws-compare"
            className="btn btn-sm"
            aria-pressed={p.inCompare}
            onClick={p.toggleCompare}
          >
            <Icon name={p.inCompare ? "check" : "plus"} />{" "}
            {p.inCompare ? "In comparison" : "Compare"}
          </button>
          {p.concepts.length > 1 ? (
            <span className="pager">
              <a
                className="icon-btn"
                id="ws-prev"
                href={`#logo-${prev.id.toLowerCase()}`}
                aria-label={`Previous: ${prev.name}`}
              >
                <Icon name="left" />
              </a>
              <span className="num pager-n">
                {idx + 1}/{p.concepts.length}
              </span>
              <a
                className="icon-btn"
                id="ws-next"
                href={`#logo-${next.id.toLowerCase()}`}
                aria-label={`Next: ${next.name}`}
              >
                <Icon name="right" />
              </a>
            </span>
          ) : null}
        </div>
      </div>

      <div className="ws-body">
        <div className="ws-stage-col">
          <div
            className={`stage ${lightStage ? "is-light" : ""}`}
            style={{ background: s.background }}
            id="stage"
          >
            <div
              className="stage-art"
              style={
                stageKind === "mark"
                  ? { width: `${s.scale * 52}%`, height: `${s.scale * 80}%` }
                  : { width: `${s.scale * 100}%`, height: `${s.scale * 86}%` }
              }
            >
              <LogoFit
                concept={c}
                params={toParams(s, `stage-${c.id}`)}
                kind={stageKind}
              />
            </div>
            <div className="stage-bar">
              {/* biome-ignore lint/a11y/useSemanticElements: a button group, not a form fieldset */}
              <div
                className="seg seg-sm"
                role="group"
                aria-label="Show on stage"
              >
                <button
                  type="button"
                  id="stage-full"
                  aria-pressed={stageKind === "full"}
                  onClick={() => setStageKind("full")}
                >
                  Full logo
                </button>
                <button
                  type="button"
                  id="stage-mark"
                  aria-pressed={stageKind === "mark"}
                  onClick={() => setStageKind("mark")}
                >
                  Mark
                </button>
              </div>
            </div>
          </div>
          <p className="ws-phil">{c.philosophy}</p>
        </div>

        <aside className="panel" aria-label="Customise">
          <section className="panel-sec">
            <h2 className="panel-h">Colourways</h2>
            {/* biome-ignore lint/a11y/useSemanticElements: a button group, not a form fieldset */}
            <div className="presets" role="group" aria-label="Colour presets">
              {PRESETS.map((x) => (
                <button
                  type="button"
                  key={x.id}
                  id={`preset-${x.id}`}
                  className="preset"
                  aria-pressed={preset?.id === x.id}
                  onClick={() =>
                    update({
                      primary: x.primary,
                      secondary: x.secondary,
                      background: x.background,
                    })
                  }
                >
                  <span
                    className="preset-sw"
                    style={{ background: x.background }}
                    aria-hidden="true"
                  >
                    <i style={{ background: x.primary }} />
                    <i style={{ background: x.secondary }} />
                  </span>
                  <span>{x.name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="panel-sec">
            <h2 className="panel-h">Colour</h2>
            <div className="color-grid">
              <ColorField
                id="ctl-primary"
                label="Main colour"
                value={s.primary}
                onChange={(v) => update({ primary: v })}
              />
              <ColorField
                id="ctl-secondary"
                label="Accent colour"
                value={s.secondary}
                onChange={(v) => update({ secondary: v })}
              />
              <ColorField
                id="ctl-background"
                label="Background"
                value={s.background}
                onChange={(v) => update({ background: v })}
              />
            </div>
            <Segmented
              id="ctl-theme"
              label="Stage theme"
              value={lightStage ? "light" : "dark"}
              options={[
                { value: "dark", label: "Dark" },
                { value: "light", label: "Light" },
              ]}
              onChange={setTheme}
            />
          </section>

          <section className="panel-sec">
            <h2 className="panel-h">Type and layout</h2>
            <Range
              id="ctl-weight"
              label="Letter weight"
              min={0}
              max={1}
              step={0.01}
              value={s.weight}
              onChange={(v) => update({ weight: v })}
              left="Light"
              right="Heavy"
              shown={
                s.weight === 0.5 ? "Designed" : `${Math.round(s.weight * 100)}`
              }
            />
            <Range
              id="ctl-spacing"
              label="Letter spacing"
              min={-1}
              max={1}
              step={0.01}
              value={s.spacing}
              onChange={(v) => update({ spacing: v })}
              left="Tight"
              right="Wide"
              shown={
                s.spacing === 0
                  ? "Designed"
                  : `${s.spacing > 0 ? "+" : ""}${Math.round(s.spacing * 100)}`
              }
            />
            <Range
              id="ctl-scale"
              label="Logo size on stage"
              min={0.3}
              max={1}
              step={0.01}
              value={s.scale}
              onChange={(v) => update({ scale: v })}
              left="30%"
              right="100%"
              shown={`${Math.round(s.scale * 100)}%`}
            />
            <Segmented
              id="ctl-layout"
              label="Arrangement"
              value={s.layout}
              options={[
                { value: "horizontal", label: "Horizontal" },
                { value: "stacked", label: "Stacked" },
              ]}
              onChange={(v) => update({ layout: v })}
            />
            {c.hasIcon ? (
              <Segmented
                id="ctl-icon"
                label="Symbol"
                value={s.showIcon ? "on" : "off"}
                options={[
                  { value: "on", label: "Shown" },
                  { value: "off", label: "Hidden" },
                ]}
                onChange={(v) => update({ showIcon: v === "on" })}
              />
            ) : (
              <p className="field-note">
                This concept is pure lettering: there is no separate symbol to
                hide.
              </p>
            )}
          </section>

          <section className="panel-sec panel-actions">
            <button
              type="button"
              className="btn"
              id="ctl-reset"
              onClick={p.reset}
            >
              <Icon name="reset" /> Reset
            </button>
            {confirmAll ? (
              // biome-ignore lint/a11y/useSemanticElements: a button group, not a form fieldset
              <span
                className="confirm"
                role="group"
                aria-label="Confirm applying settings to every concept"
              >
                <span>Apply to all {p.concepts.length}?</span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  id="ctl-apply-all-yes"
                  onClick={() => {
                    p.applyAll();
                    setConfirmAll(false);
                  }}
                >
                  Apply
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  id="ctl-apply-all-no"
                  onClick={() => setConfirmAll(false)}
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="btn"
                id="ctl-apply-all"
                onClick={() => setConfirmAll(true)}
              >
                <Icon name="layers" /> Apply to every concept
              </button>
            )}
          </section>
        </aside>
      </div>

      <section className="export" id="export" aria-labelledby="export-title">
        <div className="export-head">
          <h2 id="export-title">Export</h2>
          <span className="export-sub">
            {mode === "pending"
              ? "Preparing downloads…"
              : mode === "none"
                ? "File downloads are not available in this view. Copy SVG code still works."
                : "Vector SVG or PNG, with your current settings."}
          </span>
        </div>
        <div className="export-row">
          <Segmented
            id="exp-kind"
            label="Artwork"
            value={exportKind}
            options={[
              { value: "full", label: "Full logo" },
              { value: "mark", label: "Mark" },
            ]}
            onChange={setExportKind}
          />
          <div className="field">
            <label htmlFor="exp-width">Width in pixels</label>
            <div className="width-row">
              <input
                type="number"
                id="exp-width"
                className="num"
                min={16}
                max={8192}
                step={1}
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
              />
              {[512, 1024, 2048, 4096].map((w) => (
                <button
                  type="button"
                  key={w}
                  className="chip chip-sm num"
                  id={`exp-w-${w}`}
                  aria-pressed={safeWidth === w}
                  onClick={() => setWidth(w)}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
          <label className="check" htmlFor="exp-svg-bg">
            <input
              type="checkbox"
              id="exp-svg-bg"
              checked={svgBg}
              onChange={(e) => setSvgBg(e.target.checked)}
            />
            Background in SVG
          </label>
        </div>
        <div className="export-btns">
          <button
            type="button"
            className="btn btn-primary"
            id="exp-svg"
            disabled={!exportReady || busy !== null}
            onClick={() => doExport("svg")}
          >
            <Icon name="download" /> SVG
          </button>
          <button
            type="button"
            className="btn"
            id="exp-png"
            disabled={!exportReady || busy !== null}
            onClick={() => doExport("png")}
          >
            <Icon name="download" /> PNG
            <span
              className="sw"
              style={{ background: s.background }}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            className="btn"
            id="exp-png-t"
            disabled={!exportReady || busy !== null}
            onClick={() => doExport("png-transparent")}
          >
            <Icon name="download" /> Transparent PNG
            <span className="sw sw-check" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            id="exp-copy"
            onClick={copySvg}
          >
            <Icon name="copy" /> Copy SVG code
          </button>
          <output
            className={`export-status ${status && !status.ok ? "is-warn" : ""}`}
            aria-live="polite"
          >
            {busy ? "Preparing file…" : (status?.text ?? "")}
          </output>
        </div>
        {code ? (
          <textarea
            ref={codeRef}
            id="exp-code"
            className="code"
            readOnly
            value={code}
            aria-label="SVG code"
            rows={6}
          />
        ) : null}
      </section>

      <section className="ws-mocks" aria-labelledby="mocks-title">
        <div className="section-head">
          <h2 id="mocks-title">In use</h2>
          <span>
            Live with {c.name} and your settings. Ink switches to a readable
            colour where a surface needs it.
          </span>
        </div>
        <Mockups concept={c} settings={s} />
      </section>
    </main>
  );
}
