import { createElement, type ReactElement } from "react";
import type { IronColour, IronSight } from "../../catalog/research/iron-sights";
import { IRON_HEX, LAMP_HEX } from "./irons";

/** Screen position of a point x across, y up, d inches in front of the eye. */
export type Project = (x: number, y: number, d: number) => [number, number];
/** Rounds a screen coordinate to 0.1 px. */
export type Round = (v: number) => number;

/** Distances from the eye, inches: rear sight, front sight, slide rear and hands (pistol). */
export interface SightDistances {
  rs: number;
  fs: number;
  slideR?: number;
  hand?: number;
}

type Attrs = Record<string, unknown>;

/** A closed outline through points at one distance. */
export function polyPath(
  P: Project,
  pts: [number, number][],
  d: number,
  n1: Round
): string {
  return `M${pts
    .map((p) => {
      const q = P(p[0], p[1], d);
      return `${n1(q[0])} ${n1(q[1])}`;
    })
    .join(" L")} Z`;
}

/**
 * The front and rear sight for the sight picture, to scale. Sizes in inches,
 * placed with the view's projection P. alpha is the angle of the iron line
 * below the dot (0 = absolute co-witness). Either part may be null.
 */
export function ironParts(a: {
  iron: IronSight;
  colId?: string | null;
  rcolId?: string | null;
  which: string;
  low: boolean;
  plat: string;
  P: Project;
  /** pixels per radian */
  A: number;
  alpha: number;
  D: SightDistances;
  /** height of the sight base (slide top or rail), inches */
  base: number;
  fFront?: string;
  fRear?: string;
  n1: Round;
}): { front: ReactElement | null; rear: ReactElement | null } {
  const { iron, low, P, A, n1, D, base } = a;
  const pistol = a.plat === "pistol";
  const col: Partial<IronColour> =
    iron.cols.find((c) => c.id === a.colId) || iron.cols[0] || {};
  const rcol: Partial<IronColour> = iron.rcols
    ? iron.rcols.find((c) => c.id === a.rcolId) || iron.rcols[0]
    : col;
  const glow = "url(#gsx-glow)";
  const pal = low
    ? { body: "#060708", face: "#0a0b0d", edge: "#15181c", serr: "#030304" }
    : { body: "#111418", face: "#171a1f", edge: "#4a525d", serr: "#0a0c0e" };
  const px = (v: number, d: number) => (v / d) * A;
  const dot = (
    key: string,
    x: number,
    y: number,
    d: number,
    r: number,
    fill: string,
    ex?: Attrs
  ) => {
    const c = P(x, y, d);
    return createElement("circle", {
      key,
      cx: n1(c[0]),
      cy: n1(c[1]),
      r: Math.max(0.6, px(r, d)),
      fill,
      ...ex,
    });
  };
  const box = (
    key: string,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    d: number,
    r: number,
    fill: string,
    ex?: Attrs
  ) => {
    const p0 = P(x0, y1, d);
    const p1 = P(x1, y0, d);
    const w = p1[0] - p0[0];
    const h = p1[1] - p0[1];
    const rr = Math.min(px(r || 0, d), w / 2, h / 2);
    return createElement("rect", {
      key,
      x: n1(p0[0]),
      y: n1(p0[1]),
      width: n1(Math.max(0.5, w)),
      height: n1(Math.max(0.5, h)),
      rx: n1(rr),
      fill,
      ...ex,
    });
  };
  const lamp = (
    key: string,
    x: number,
    y: number,
    d: number,
    r: number,
    lk?: string
  ) => {
    const hx = (lk && LAMP_HEX[lk]) || LAMP_HEX.green;
    return low
      ? dot(key, x, y, d, r * 1.1, hx, { filter: glow })
      : dot(key, x, y, d, r, "#cfd8cb", { opacity: 0.85 });
  };
  const ring = (
    key: string,
    x: number,
    y: number,
    d: number,
    r: number,
    rk?: string,
    pl?: boolean
  ) => {
    if (!rk) return null;
    return dot(key, x, y, d, r, IRON_HEX[rk] || IRON_HEX.white, {
      opacity: !low ? 1 : pl ? 0.55 : 0.12,
      filter: low && pl ? glow : undefined,
    });
  };
  const fiber = (
    key: string,
    x: number,
    y: number,
    d: number,
    r: number,
    fk?: string
  ) =>
    dot(key, x, y, d, r, (fk && IRON_HEX[fk]) || IRON_HEX.red, {
      opacity: low ? 0.25 : 1,
      filter: low ? undefined : glow,
    });
  let front: ReactElement | null = null;
  let rear: ReactElement | null = null;

  if (a.which !== "rear") {
    const d = D.fs;
    const tip = a.alpha * d;
    const fk: (ReactElement | null)[] = [];
    const pw = pistol ? 0.07 : 0.04; // half width of the post
    if (pistol) {
      fk.push(box("pb", -pw, base, pw, tip, d, 0.02, pal.body));
      fk.push(
        box("pt", -pw, tip - 0.012, pw, tip, d, 0, pal.edge, { opacity: 0.5 })
      );
    } else if (iron.h === "fixed") {
      // A2-style front sight base on the barrel: a tapered tower with protective ears around the post
      const tb = polyPath(
        P,
        [
          [-0.5, base - 0.9],
          [0.5, base - 0.9],
          [0.24, tip - 0.4],
          [-0.24, tip - 0.4],
        ],
        d,
        n1
      );
      fk.push(<path key="tw" d={tb} fill={pal.body} />);
      fk.push(
        box("el", -0.27, tip - 0.5, -0.15, tip + 0.03, d, 0.05, pal.body),
        box("er", 0.15, tip - 0.5, 0.27, tip + 0.03, d, 0.05, pal.body)
      );
      fk.push(box("pb", -pw, tip - 0.45, pw, tip, d, 0.012, pal.face));
    } else {
      // flip-up front sight on the rail: clamp, tower and ears around the post
      fk.push(box("cl", -0.42, base, 0.42, base + 0.32, d, 0.03, pal.body));
      fk.push(
        <path
          key="tw"
          d={polyPath(
            P,
            [
              [-0.36, base + 0.3],
              [0.36, base + 0.3],
              [0.3, tip - 0.34],
              [-0.3, tip - 0.34],
            ],
            d,
            n1
          )}
          fill={pal.body}
        />
      );
      fk.push(
        box("el", -0.36, tip - 0.42, -0.2, tip + 0.03, d, 0.07, pal.body),
        box("er", 0.2, tip - 0.42, 0.36, tip + 0.03, d, 0.07, pal.body)
      );
      fk.push(box("pb", -pw, tip - 0.4, pw, tip, d, 0.012, pal.face));
    }
    const fy = tip - (pistol ? 0.075 : 0.06);
    const sc = pistol ? 1 : 0.6;
    switch (iron.f) {
      case "ring":
        fk.push(
          ring("fr", 0, fy, d, 0.058 * sc, col.ring, col.pl),
          lamp("fl", 0, fy, d, 0.026 * sc, col.lamp)
        );
        break;
      case "trifiber":
        fk.push(
          ring("fr", 0, fy, d, 0.058, col.ring, true),
          low
            ? lamp("fl", 0, fy, d, 0.027, col.lamp)
            : fiber("ff", 0, fy, d, 0.03, col.fiber)
        );
        break;
      case "fiber":
        fk.push(fiber("ff", 0, fy, d, 0.045, col.fiber));
        break;
      case "lamp":
        fk.push(
          dot("fo", 0, fy, d, 0.038 * sc, "#2a2f35"),
          lamp("fl", 0, fy, d, 0.026 * sc, col.lamp)
        );
        break;
      case "stripe": {
        const paint = (col.ring && IRON_HEX[col.ring]) || IRON_HEX.white;
        fk.push(
          box(
            "fs",
            -0.022,
            tip - 0.27,
            0.022,
            tip - 0.02,
            d,
            0.022,
            low ? "none" : paint,
            { stroke: paint, strokeOpacity: low ? 0.2 : 1, strokeWidth: 1 }
          )
        );
        fk.push(
          box(
            "fsl",
            -0.011,
            tip - 0.25,
            0.011,
            tip - 0.04,
            d,
            0.011,
            low
              ? (col.lamp && LAMP_HEX[col.lamp]) || LAMP_HEX.green
              : "#cfd8cb",
            { filter: low ? glow : undefined }
          )
        );
        break;
      }
      case "white":
        fk.push(
          dot("fw", 0, fy, d, 0.045, IRON_HEX.white, {
            opacity: low ? 0.15 : 1,
          })
        );
        break;
      default:
        break;
    }
    front = (
      <g key="fs" filter={a.fFront}>
        {fk.filter(Boolean)}
      </g>
    );
  }

  if (a.which !== "front") {
    const dr = D.rs;
    const top = a.alpha * dr;
    const rk: (ReactElement | null)[] = [];
    if (pistol) {
      const L = P(-0.44, top, dr);
      const R = P(0.44, top, dr);
      const Yb = P(0, base, dr)[1];
      const Y0 = L[1];
      const cx = P(0, 0, dr)[0];
      const nw = px(0.075, dr);
      const Yn = P(0, top - 0.11, dr)[1];
      const rc = px(0.05, dr);
      const u = iron.notch === "u" || iron.r === "u";
      const notch = u
        ? ` V${n1(Yn - nw)} Q${n1(cx - nw)} ${n1(Yn)} ${n1(cx)} ${n1(Yn)} Q${n1(cx + nw)} ${n1(Yn)} ${n1(cx + nw)} ${n1(Yn - nw)}`
        : ` V${n1(Yn)} H${n1(cx + nw)}`;
      const body = `M${n1(L[0])} ${n1(Yb)} V${n1(Y0 + rc)} Q${n1(L[0])} ${n1(Y0)} ${n1(L[0] + rc)} ${n1(Y0)} H${n1(cx - nw)}${notch} V${n1(Y0)} H${n1(R[0] - rc)} Q${n1(R[0])} ${n1(Y0)} ${n1(R[0])} ${n1(Y0 + rc)} V${n1(Yb)} Z`;
      rk.push(<path key="rb" d={body} fill={pal.face} />);
      // serrations on the rear face cut glare
      for (let i = 1; i <= 6; i++) {
        const yy = P(0, top - 0.13 - i * 0.045, dr)[1];
        if (yy < Yb - 1)
          rk.push(
            <line
              key={`se${i}`}
              x1={n1(L[0] + 2)}
              y1={n1(yy)}
              x2={n1(R[0] - 2)}
              y2={n1(yy)}
              stroke={pal.serr}
              strokeWidth={Math.max(0.6, px(0.012, dr))}
              opacity={0.8}
            />
          );
      }
      rk.push(
        <line
          key="re"
          x1={n1(L[0] + rc)}
          y1={n1(Y0 + 0.6)}
          x2={n1(cx - nw - 1)}
          y2={n1(Y0 + 0.6)}
          stroke={pal.edge}
          strokeWidth={1}
          opacity={0.6}
        />,
        <line
          key="re2"
          x1={n1(cx + nw + 1)}
          y1={n1(Y0 + 0.6)}
          x2={n1(R[0] - rc)}
          y2={n1(Y0 + 0.6)}
          stroke={pal.edge}
          strokeWidth={1}
          opacity={0.6}
        />
      );
      const ry = top - 0.1;
      if (iron.r === "u") {
        const e = px(0.02, dr);
        rk.push(
          <path
            key="ru"
            d={`M${n1(cx - nw - e)} ${n1(Y0)} V${n1(Yn - nw)} Q${n1(cx - nw - e)} ${n1(Yn + e)} ${n1(cx)} ${n1(Yn + e)} Q${n1(cx + nw + e)} ${n1(Yn + e)} ${n1(cx + nw + e)} ${n1(Yn - nw)} V${n1(Y0)}`}
            fill="none"
            stroke={IRON_HEX.white}
            strokeWidth={Math.max(1, px(0.025, dr))}
            opacity={low ? 0.12 : 0.92}
          />
        );
      }
      if (iron.r === "lamps" && rcol?.rlamp)
        for (const sg of [-1, 1])
          rk.push(
            ring(`rr${sg}`, sg * 0.21, ry, dr, 0.055, rcol.rring, false),
            lamp(`rl${sg}`, sg * 0.21, ry, dr, 0.024, rcol.rlamp)
          );
      if (iron.r === "fiber2")
        for (const sg of [-1, 1])
          rk.push(
            low
              ? lamp(`rl${sg}`, sg * 0.21, ry, dr, 0.024, rcol.rlamp || "green")
              : fiber(
                  `rf${sg}`,
                  sg * 0.21,
                  ry,
                  dr,
                  0.032,
                  rcol.rfiber || "green"
                )
          );
    } else {
      // rear aperture close to the eye: the plate blurs into a soft ring around the hole
      const hole = 0.095;
      const cyA = top;
      const c0 = P(0, cyA, dr);
      const hr = px(hole, dr);
      rk.push(
        <path
          key="pl"
          fillRule="evenodd"
          fill={pal.face}
          d={`${polyPath(
            P,
            [
              [-0.42, base],
              [0.42, base],
              [0.42, cyA + 0.12],
              [0.24, cyA + 0.27],
              [-0.24, cyA + 0.27],
              [-0.42, cyA + 0.12],
            ],
            dr,
            n1
          )} M${n1(c0[0] - hr)} ${n1(c0[1])} a${n1(hr)} ${n1(hr)} 0 1 0 ${n1(2 * hr)} 0 a${n1(hr)} ${n1(hr)} 0 1 0 ${n1(-2 * hr)} 0 Z`}
        />
      );
    }
    rear = (
      <g key="rs" filter={a.fRear}>
        {rk.filter(Boolean)}
      </g>
    );
  }
  return { front, rear };
}
