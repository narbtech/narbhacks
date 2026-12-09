import type { TrajectoryRow } from "../../catalog/ballistics";
import { inches, num0, num1, num2, signed1 } from "../../catalog/owner";
import type { AmmoLoad } from "../../catalog/research/owner-data";

export interface ZeroCardInput {
  title: string;
  /** Cartridge name. */
  cart: string;
  L: AmmoLoad;
  v0: number | null;
  /** Zero distance, yd. */
  z: number;
  /** Sight height, in. */
  h: number;
  unit: string;
  rows: TrajectoryRow[];
  bbl: number | null;
  /** The optic or sights. */
  optic: string;
  alt: number;
  temp: number;
  wind: number;
}

/** Draws the zero card on a 1080 x 1350 canvas (a phone-friendly picture) and returns the canvas. */
export function drawZeroCard(
  c: HTMLCanvasElement | null,
  o: ZeroCardInput
): HTMLCanvasElement | null {
  if (!c) return null;
  const g = c.getContext("2d");
  if (!g) return null;
  const W = c.width;
  const H = c.height;
  let y = 70;
  const unitLbl = o.unit === "moa" ? "MOA" : o.unit === "mil" ? "mil" : "in";
  g.fillStyle = "#0a0d11";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#2e9bff";
  g.fillRect(0, 0, W, 10);
  g.fillStyle = "#f4f7fb";
  g.font = "600 46px sans-serif";
  g.fillText("Zero card", 60, y + 20);
  g.font = "400 30px sans-serif";
  g.fillStyle = "#b4bfcd";
  g.fillText((o.title || "").slice(0, 52), 60, y + 70);
  const line2 = `${o.cart}${o.bbl != null ? ` · ${inches(o.bbl)} in barrel` : ""} · ${o.optic}`;
  g.font = "400 24px sans-serif";
  g.fillText(line2.slice(0, 70), 60, y + 110);
  const line3 = `${o.L.l} · ${num0(o.v0)} fps · zero ${o.z} yd · sight height ${num2(o.h)} in`;
  g.fillText(line3.slice(0, 74), 60, y + 148);
  g.fillText(
    `Air: ${o.alt ? `${o.alt.toLocaleString("en-US")} ft` : "sea level"}, ${o.temp}°F · wind column: ${o.wind} mph full value`.slice(
      0,
      74
    ),
    60,
    y + 184
  );
  y += 240;
  const cols: [string, number][] = [
    ["Yards", 60],
    ["Path in", 230],
    [`Hold ${unitLbl}`, 420],
    ["fps", 620],
    ["ft-lb", 770],
    ["Wind in", 920],
  ];
  g.fillStyle = "#12171e";
  g.fillRect(40, y - 40, W - 80, 58);
  g.font = "600 24px sans-serif";
  g.fillStyle = "#8a97a8";
  for (const k of cols) g.fillText(k[0], k[1], y);
  y += 56;
  g.font = "500 30px monospace";
  for (const r of o.rows) {
    if (Math.abs(r.x - o.z) < 0.01) {
      g.fillStyle = "rgba(61,220,151,.12)";
      g.fillRect(40, y - 36, W - 80, 52);
    }
    const hold =
      o.unit === "moa"
        ? signed1(r.moa)
        : o.unit === "mil"
          ? signed1(r.mil)
          : signed1(-r.y);
    const vals = [
      num0(r.x),
      signed1(r.y),
      r.x ? hold : "-",
      num0(r.v),
      num0(r.e),
      num1(r.w),
    ];
    g.fillStyle = "#f4f7fb";
    vals.forEach((v, j) => {
      g.fillText(v.replace("−", "-"), cols[j][1], y);
    });
    y += 64;
  }
  y = Math.max(y + 10, H - 190);
  g.font = "400 22px sans-serif";
  g.fillStyle = "#8a97a8";
  const notes = [
    "Estimate from published data in the stated air. Confirm on paper before relying on it.",
    "Hold: + aim over, - aim under (or dial the same amount). Path: - is below the line of sight.",
    `Made with Gunsemble · ${new Date().toISOString().slice(0, 10)}`,
  ];
  for (const t of notes) {
    g.fillText(t, 60, y);
    y += 36;
  }
  return c;
}
