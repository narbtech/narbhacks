/**
 * Contact sheet for designers: every concept of one category at its default
 * setting, at the extremes of each control, and as a mark at small sizes.
 *
 *   node build.mjs sheet b      writes dist/sheet-b.html (only category B is compiled)
 *   node build.mjs sheet        writes dist/sheet.html with every category
 *
 * Add #B3 to the address to show one concept.
 */
import { createRoot } from "react-dom/client";
import { LogoSvg } from "./logos/LogoSvg";
import { DEFAULT_PARAMS, type LogoConcept, type LogoParams } from "./logos/types";

const DARK = "#0b0e13";
const LIGHT = "#f3f1ec";

function Cell({
  c,
  p,
  label,
  bg = DARK,
  width = 420,
  kind = "full" as "full" | "mark",
}: {
  c: LogoConcept;
  p: Partial<LogoParams>;
  label: string;
  bg?: string;
  width?: number;
  kind?: "full" | "mark";
}) {
  const params = { ...DEFAULT_PARAMS, ...p, uid: `${c.id}-${label.replace(/\+/g, "p").replace(/-/g, "m").replace(/\W+/g, "")}` };
  return (
    <figure style={{ margin: 0, display: "grid", gap: 6 }}>
      <div
        style={{
          background: bg,
          padding: kind === "mark" ? 8 : 22,
          width,
          boxSizing: "border-box",
          display: "grid",
          placeItems: "center",
          minHeight: kind === "mark" ? undefined : 120,
          border: "1px solid #232a35",
        }}
      >
        <LogoSvg concept={c} params={params} kind={kind} pad={kind === "mark" ? 0.06 : 0} />
      </div>
      <figcaption style={{ font: "11px ui-monospace, monospace", color: "#8d9aab" }}>{label}</figcaption>
    </figure>
  );
}

function Sheet({ concepts }: { concepts: LogoConcept[] }) {
  const want = (window.location.hash.replace("#", "") || "all").toUpperCase();
  const list = concepts.filter((c) => want === "ALL" || c.category === want || c.id === want);
  const onLight = { primary: "#12161c", secondary: "#0b6bd6" };
  return (
    <div style={{ background: "#06080b", color: "#e6ebf2", padding: 24, font: "14px system-ui", display: "grid", gap: 40 }}>
      {list.length === 0 ? <p>No concepts for “{want}”.</p> : null}
      {list.map((c) => (
        <section key={c.id} style={{ display: "grid", gap: 14 }}>
          <h2 style={{ margin: 0, font: "600 18px system-ui" }}>
            {c.id} · {String(c.number).padStart(2, "0")} · {c.name}
            <span style={{ fontWeight: 400, color: "#8d9aab" }}> — {c.philosophy}</span>
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "flex-start" }}>
            <Cell c={c} p={{}} label="default" width={860} />
            <Cell c={c} p={onLight} label="on light" bg={LIGHT} width={420} />
            <Cell c={c} p={{ layout: "stacked" }} label="stacked" />
            <Cell c={c} p={{ showIcon: false }} label="icon off" />
            <Cell c={c} p={{ weight: 0 }} label="weight 0" />
            <Cell c={c} p={{ weight: 1 }} label="weight 1" />
            <Cell c={c} p={{ spacing: -1 }} label="spacing -1" />
            <Cell c={c} p={{ spacing: 1 }} label="spacing +1" />
            <Cell c={c} p={{ layout: "stacked", weight: 1, spacing: 1 }} label="stacked, heavy, wide" />
            <Cell c={c} p={{}} label="small (180 px)" width={180} />
            <Cell c={c} p={{}} label="mark 180" width={180} kind="mark" />
            <Cell c={c} p={{}} label="mark 64" width={64} kind="mark" />
            <Cell c={c} p={{}} label="mark 32" width={32} kind="mark" />
            <Cell c={c} p={onLight} label="mark, light" width={120} bg={LIGHT} kind="mark" />
          </div>
        </section>
      ))}
    </div>
  );
}

/** Called by the generated entry (see build.mjs) with one category's concepts, or all of them. */
export function mountSheet(concepts: LogoConcept[]) {
  const mount = document.getElementById("root");
  if (mount) createRoot(mount).render(<Sheet concepts={concepts} />);
  window.addEventListener("hashchange", () => window.location.reload());
}
