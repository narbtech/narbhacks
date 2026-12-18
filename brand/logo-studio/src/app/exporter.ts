import type { LogoConcept, LogoParams } from "../logos";
import { type LogoKind, logoSvgString } from "../logos/LogoSvg";

type Downloads = {
  save(req: {
    filename: string;
    data: string | Blob;
  }): Promise<{ status: "saved" | "delivered" }>;
};
type ClaudeHost = { use(name: string): Promise<unknown> };

const host = () => (window as unknown as { claude?: ClaudeHost }).claude;

export type SaveMode = "pending" | "host" | "anchor" | "none";

let downloads: Downloads | null = null;
let mode: SaveMode = host() ? "pending" : "anchor";
const listeners = new Set<(m: SaveMode) => void>();

/** Ask the host for its downloads capability once; resolves later, never during the first render. */
export function initDownloads() {
  const claude = host();
  if (!claude) return;
  let settled = false;
  const done = (d: Downloads | null) => {
    if (settled) return;
    settled = true;
    downloads = d && typeof d.save === "function" ? d : null;
    mode = downloads ? "host" : "none";
    for (const l of listeners) l(mode);
  };
  try {
    claude.use("downloads").then(
      (d) => done(d as Downloads | null),
      () => done(null)
    );
  } catch {
    done(null);
  }
  window.setTimeout(() => done(null), 12000);
}

export function saveMode() {
  return mode;
}

export function onSaveMode(fn: (m: SaveMode) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export interface ExportJob {
  concept: LogoConcept;
  params: LogoParams;
  kind: LogoKind;
  width: number;
  background: string;
  format: "svg" | "png" | "png-transparent";
}

export function svgFor(
  job: Pick<ExportJob, "concept" | "params" | "kind" | "width">,
  background?: string
) {
  return logoSvgString(job.concept, job.params, {
    kind: job.kind,
    width: job.width,
    background,
    pad: job.kind === "mark" ? 0.1 : 0.08,
  });
}

export function pngBlob(
  svg: string,
  width: number,
  height: number,
  background?: string
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("no canvas");
        ctx.clearRect(0, 0, width, height);
        if (background) {
          // solid under the artwork so anti-aliased edges of the background rect stay opaque
          ctx.fillStyle = background;
          ctx.fillRect(0, 0, width, height);
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("PNG encoding failed"))),
          "image/png"
        );
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = () => reject(new Error("Could not render the artwork"));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

export type SaveResult =
  | { ok: true; text: string }
  | { ok: false; text: string; quiet?: boolean };

/** Run from a click handler only. */
export async function saveFile(
  filename: string,
  data: string | Blob
): Promise<SaveResult> {
  if (mode === "anchor") {
    const blob =
      typeof data === "string"
        ? new Blob([data], { type: "image/svg+xml" })
        : data;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    return { ok: true, text: `Saved ${filename}` };
  }
  if (mode === "pending")
    return {
      ok: false,
      text: "Export is still getting ready. Try again in a moment.",
    };
  if (!downloads)
    return {
      ok: false,
      text: "Export is not available in this view. Copy the SVG code instead.",
    };
  try {
    const r = await downloads.save({ filename, data });
    return {
      ok: true,
      text: r.status === "delivered" ? `Sent ${filename}` : `Saved ${filename}`,
    };
  } catch (e) {
    const code = (e as { code?: string } | null)?.code;
    if (code === "declined")
      return { ok: false, text: "Export cancelled.", quiet: true };
    if (code === "rate_limited")
      return {
        ok: false,
        text: "A save prompt is already open. Try again in a moment.",
      };
    if (code === "extension_not_enabled" || code === "rejected_extension")
      return {
        ok: false,
        text: "That file format is not available in this view.",
      };
    return {
      ok: false,
      text: "Export is not available in this view. Copy the SVG code instead.",
    };
  }
}
