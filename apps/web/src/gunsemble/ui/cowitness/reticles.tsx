import type { ReactElement } from "react";
import type { Reticle } from "../../catalog/research/top-optics";

/**
 * An illuminated red-dot or holographic reticle at C. k = pixels per MOA, so
 * the reticle is drawn to scale with the target behind it.
 */
export function dotReticle(
  r: Reticle,
  hex: string,
  k: number,
  C: [number, number]
): ReactElement {
  const out: ReactElement[] = [];
  const cx = C[0];
  const cy = C[1];
  const dot = (s: number, key?: string) => (
    <circle
      key={key || "d"}
      cx={cx}
      cy={cy}
      r={Math.max(2, (s * k) / 2)}
      fill={hex}
    />
  );
  const ring = (c: number, w: number, key?: string) => (
    <circle
      key={key || "c"}
      cx={cx}
      cy={cy}
      r={(c * k) / 2}
      fill="none"
      stroke={hex}
      strokeWidth={Math.max(1.4, w * k)}
    />
  );
  switch (r.k) {
    case "dot":
      out.push(dot(r.s || 2));
      break;
    case "circle":
      out.push(ring(r.c || 32, 1));
      out.push(dot(0.6, "cdot"));
      break;
    case "cdot":
    case "ring":
      out.push(ring(r.c || 32, r.k === "ring" ? 0.9 : 1));
      out.push(dot(r.s || 2, "d2"));
      if (r.k === "ring")
        for (const a of [0, 90, 180, 270]) {
          const rad = (a * Math.PI) / 180;
          const R0 = ((r.c || 65) * k) / 2;
          out.push(
            <line
              key={`t${a}`}
              x1={cx + Math.cos(rad) * R0}
              y1={cy + Math.sin(rad) * R0}
              x2={cx + Math.cos(rad) * (R0 - 4 * k)}
              y2={cy + Math.sin(rad) * (R0 - 4 * k)}
              stroke={hex}
              strokeWidth={Math.max(1.4, 0.9 * k)}
            />
          );
        }
      break;
    case "tri": {
      const s = (r.s || 7.5) * k;
      out.push(
        <path
          key="tri"
          d={`M${cx} ${cy} l${s / 2} ${s * 0.95} h${-s} z`}
          fill={hex}
        />
      );
      break;
    }
    case "cross": {
      const L = 14 * k;
      out.push(
        <path
          key="x"
          d={`M${cx - L} ${cy}h${L * 2}M${cx} ${cy - L}v${L * 2}`}
          stroke={hex}
          strokeWidth={Math.max(1.5, 0.8 * k)}
        />
      );
      out.push(dot(1, "xd"));
      break;
    }
    default:
      out.push(dot(2));
  }
  return <g filter="url(#gsx-glow)">{out}</g>;
}

/**
 * Reticle of a magnified optic, drawn in eyepiece space. R0 = eyepiece
 * radius, kz = pixels per MOA at the current zoom; ffp: first focal plane,
 * so the marks scale with the zoom.
 */
export function scopeReticle(
  r: Reticle,
  hex: string,
  R0: number,
  kz: number,
  C: [number, number],
  ffp: boolean
): ReactElement {
  const cx = C[0];
  const cy = C[1];
  const blk = "#07090c";
  const out: ReactElement[] = [];
  const thin = 1.3;
  const thick = 7;
  const line = (
    key: string,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    w?: number,
    c?: string
  ) => (
    <line
      key={key}
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={c || blk}
      strokeWidth={w || thin}
    />
  );
  const cross = (gap: number) => {
    out.push(
      line("h1", cx - R0, cy, cx - gap, cy, thick),
      line("h2", cx + gap, cy, cx + R0, cy, thick),
      line("v1", cx, cy - R0, cx, cy - gap, thick),
      line("v2", cx, cy + gap, cx, cy + R0, thick),
      line("hc", cx - gap, cy, cx + gap, cy),
      line("vc", cx, cy - gap, cx, cy + gap)
    );
  };
  switch (r.k) {
    case "duplex":
      cross(R0 * 0.45);
      out.push(
        <circle
          key="il"
          cx={cx}
          cy={cy}
          r={2.2}
          fill={hex}
          filter="url(#gsx-glow)"
        />
      );
      break;
    case "bdc":
      cross(R0 * 0.5);
      for (let i = 1; i <= 5; i++)
        out.push(
          line(
            `b${i}`,
            cx - (14 - i * 1.6),
            cy + i * R0 * 0.07,
            cx + (14 - i * 1.6),
            cy + i * R0 * 0.07
          )
        );
      out.push(
        <circle
          key="il"
          cx={cx}
          cy={cy}
          r={2.6}
          fill={hex}
          filter="url(#gsx-glow)"
        />
      );
      break;
    case "ffp": {
      const mil = 3.438 * kz;
      cross(R0 * 0.55);
      if (mil > 3)
        for (let j = -10; j <= 10; j++) {
          if (!j) continue;
          const x = cx + j * mil;
          const y = cy + j * mil;
          if (Math.abs(j * mil) < R0 * 0.55) {
            out.push(
              line(`tx${j}`, x, cy - (j % 5 ? 4 : 7), x, cy + (j % 5 ? 4 : 7))
            );
            out.push(
              line(`ty${j}`, cx - (j % 5 ? 4 : 7), y, cx + (j % 5 ? 4 : 7), y)
            );
          }
        }
      out.push(
        <circle
          key="il"
          cx={cx}
          cy={cy}
          r={Math.max(2, 0.1 * mil)}
          fill={hex}
          filter="url(#gsx-glow)"
        />
      );
      break;
    }
    case "chev": {
      const w = 2.2 * kz;
      out.push(
        <path
          key="ch"
          d={`M${cx - w} ${cy + w * 1.1} L${cx} ${cy} L${cx + w} ${cy + w * 1.1}`}
          fill="none"
          stroke={hex}
          strokeWidth={Math.max(2, 0.45 * kz)}
          filter="url(#gsx-glow)"
        />
      );
      out.push(line("cv", cx, cy + w * 1.4, cx, cy + R0 * 0.6, 1.4));
      for (let q = 1; q <= 5; q++) {
        // half width of a 19 in target at the range of each stadia mark
        const hw = ((((19 / (1.047 * (4 + q))) * kz) / 2) * 100) / 100;
        out.push(
          line(
            `s${q}`,
            cx - hw,
            cy + w * 1.4 + q * kz * 2.6,
            cx + hw,
            cy + w * 1.4 + q * kz * 2.6,
            1.4
          )
        );
      }
      break;
    }
    case "acss": {
      const u = ffp ? kz : 4.5;
      out.push(
        <path
          key="hs"
          d={`M${cx - 10 * u} ${cy + 6 * u} A${12 * u} ${12 * u} 0 1 1 ${cx + 10 * u} ${cy + 6 * u}`}
          fill="none"
          stroke={hex}
          strokeWidth={Math.max(2, 0.8 * u)}
          filter="url(#gsx-glow)"
        />
      );
      out.push(
        <path
          key="cv"
          d={`M${cx - 2 * u} ${cy + 2 * u} L${cx} ${cy} L${cx + 2 * u} ${cy + 2 * u}`}
          fill="none"
          stroke={hex}
          strokeWidth={Math.max(2, 0.6 * u)}
          filter="url(#gsx-glow)"
        />
      );
      out.push(line("st", cx, cy + 3 * u, cx, cy + 20 * u));
      for (let b = 1; b <= 4; b++)
        out.push(
          line(
            `d${b}`,
            cx - (5 - b * 0.7) * u,
            cy + (4 + b * 3.6) * u,
            cx + (5 - b * 0.7) * u,
            cy + (4 + b * 3.6) * u
          )
        );
      break;
    }
    default:
      cross(R0 * 0.45);
  }
  return <g>{out}</g>;
}
