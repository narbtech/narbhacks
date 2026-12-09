/**
 * 1911, traced against a Springfield 1911-A1 side view (Wikimedia Commons,
 * CC BY-SA 4.0). Measured there: a round-top crown about 6.8 mm tall over
 * flat sides; the slide's lower front wraps the recoil spring plug and
 * reaches almost to the dust cover's bottom line; the trigger guard is a
 * flat strap about 3 mm thick in side view; the dust cover's bottom edges
 * are well rounded. Same parts, options, sizes and mounting faces as the
 * plain models; only the shapes change.
 */
import {
  box,
  cut,
  cylX,
  cylZ,
  Kit,
  loft,
  merge,
  mirrorZ,
  type PartGeo,
  picatinny,
  THREE,
  type Vec3,
} from "../kit";
import {
  COS,
  type FrameSize,
  G0,
  GOVT,
  gripPt,
  gripS,
  SIN,
  type SlideStyle,
  sawTooth,
  vGroove,
  wellMouth,
} from "../m1911";
import { outline, part, sm } from "./core";
import * as S from "./sdf";

/* slide -------------------------------------------------------------- */

const HW = 11.5;
const RC = 13.12;

/**
 * One cross-section ring of the slide in (z, y): a crown arc over flat
 * sides, the sides down to ys, then a superellipse bottom (exponent pw)
 * reaching yb at the centre. c insets the ring (end chamfers).
 */
function slideRing(
  x: number,
  ys0: number,
  yb0: number,
  pw: number,
  c = 0
): Vec3[] {
  const hw = HW - c;
  const R = RC - c;
  const cy = GOVT.SLIDE_TOP - RC;
  const yc = cy + Math.sqrt(Math.max(R * R - hw * hw, 0));
  const ys = Math.min(ys0, yc - 1.5);
  const yb = yb0 + c;
  const K1 = 12;
  const K2 = 6;
  const K3 = 30;
  const pts: number[][] = [];
  const e2 = 2 / pw;
  const th0 = Math.acos(hw / R);
  const bot = (phi: number, sg: number) => {
    const s = Math.sin(phi);
    const co = Math.cos(phi);
    return [sg * hw * s ** e2, ys - (ys - yb) * co ** e2];
  };
  for (let k = 0; k <= K1; k++) pts.push(bot(((k / K1) * Math.PI) / 2, 1));
  for (let j = 1; j < K2; j++) pts.push([hw, ys + ((yc - ys) * j) / K2]);
  for (let i = 0; i <= K3; i++) {
    const a = th0 + ((Math.PI - 2 * th0) * i) / K3;
    pts.push([R * Math.cos(a), cy + R * Math.sin(a)]);
  }
  for (let j = K2 - 1; j >= 1; j--) pts.push([-hw, ys + ((yc - ys) * j) / K2]);
  for (let k = K1; k >= 1; k--) pts.push(bot(((k / K1) * Math.PI) / 2, -1));
  return pts.map((p) => [x, p[1], p[0]]);
}

/** The slide's outer body: round top, and a nose that wraps the spring plug. */
function slideBody(L: number) {
  const yB = GOVT.SLIDE_BOTTOM;
  const xN = Math.min(L, 207) - 23 + 0.6;
  const xs = L - 22.4;
  const nb = -29.5;
  const ch = 0.7;
  const main = (x: number, c: number) => slideRing(x, yB + 0.55, yB, 7, c);
  const nose = (x: number, c: number) => {
    const u = Math.max(0, Math.min(1, (x - xs) / (L - xs)));
    return slideRing(x, yB + (-8 - yB) * (1 - (1 - u) ** 1.6), nb, 2.3, c);
  };
  const rings = [
    main(0, ch),
    main(ch * 0.35, ch * 0.18),
    main(ch, 0),
    main(xN, 0),
    nose(xN + 0.02, 0),
  ];
  if (xs > xN + 0.5) rings.push(nose(xs, 0));
  for (let s = 1; s <= 12; s++) {
    const x = xs + ((L - ch - xs) * s) / 12;
    if (x > xN + 0.3) rings.push(nose(x, 0));
  }
  rings.push(nose(L - ch * 0.35, ch * 0.18), nose(L, ch));
  return loft(rings);
}

export function realSlide(style: SlideStyle, L = GOVT.SLIDE_LEN): PartGeo {
  const G = GOVT;
  const n = L - 21;
  let a = slideBody(L);
  // rear top corner rounded like the GI slide
  a = cut(
    a,
    cut(box(-1, 4.6, 6.6, 13, -14, 14), cylZ(4.6, -14, 14, 4.6, 6.6, 32))
  );
  a = cut(
    a,
    merge([
      box(G.BREECH_X, n, -19.8, 9.8, -9.8, 9.8),
      box(-1, 12, -19.8, -14, -4.5, 4.5),
    ])
  );
  a = cut(a, box(11.5, 80.5, -19.8, -6.3, -8, 8));
  a = cut(
    a,
    merge([
      cylX(9.68, n - 1, L + 2, 0, 0, 40),
      cylX(4.4, n - 1, L + 2, G.SPRING_Y, 0, 20),
      cylX(3.2, -1, 81, 0, 0, 16),
      cylX(2.3, -1, 77, 4, 5.6, 12),
    ])
  );
  const cs: THREE.BufferGeometry[] = [];
  const both = (g: THREE.BufferGeometry) => {
    cs.push(g, mirrorZ(g));
  };
  cs.push(
    style === "gi"
      ? box(79, 116.5, -1, 20, 4.6, 20)
      : box(77.5, 117, -5, 20, 4.6, 20)
  );
  cs.push(box(5, 15, 8.4, 14, -14, 14));
  cs.push(box(L - 21, L - 11, 9.6, 14, -7.4, 7.4));
  cs.push(box(-1, 4.2, -13, 3.5, -6.4, 6.4));
  cs.push(box(80.5, 93, -19.8, -16.8, -13, -9.4));
  if (style === "gi") {
    for (let s = 0; s < 18; s++) both(vGroove(6 + s * 1.75, 1.2, 0.85));
  } else {
    for (let s = 0; s < 9; s++) both(sawTooth(7 + s * 3.4, 2.9));
    for (let s = 0; s < 8; s++) {
      const x = L - 57 + s * 3.4;
      if (x >= 121) both(sawTooth(x, 2.9));
    }
  }
  if (style === "optic")
    cs.push(box(G.DECK_X0, G.DECK_X1, G.DECK_Y, 14, -14, 14));
  a = cut(a, merge(cs));
  return new Kit().add("slide", a).build();
}

/* frame -------------------------------------------------------------- */

/** Distance down the grip axis of (x, y). */
const gT = (x: number, y: number) => -(x - G0[0]) * SIN - (y - G0[1]) * COS;
/** Distance back from the front strap of (x, y). */
const gE = (x: number, y: number) => -(x - G0[0]) * COS + (y - G0[1]) * SIN;

export function realFrame(
  railed: boolean,
  size: FrameSize = "full",
  front = GOVT.FRAME_FRONT
): PartGeo {
  const G = GOVT;
  const gEnd = size === "compact" ? G.GRIP_END_COMPACT : G.GRIP_END;
  const dc = railed ? -33.5 : -32.5;
  const top = G.FRAME_TOP;
  const a = G.GUARD_FRONT;
  // upper frame: tang, rails, the band over the trigger guard and the dust
  // cover, as one side profile
  const up = [
    [front, top, 0.8],
    [-3, top, 1],
    [-4.9, top - 0.5, 0.3],
    [-4.9, -21.3, 0.4],
    [-3, -23, 1.2],
    [2, -24.6, 2],
    [8, -25.6, 2],
    [14, -27.6, 1.5],
    [18, -30.2, 1.4],
    [22, -32.4, 1],
    [26, -32.6, 0],
    [a - 2, -32.6, 2],
    [a + 0.8, dc, 1.6],
    [front, dc, 2.2],
  ];
  const side = outline(up, 0, 0.25);
  const wf = (x: number) => (x < -3 ? 8 + 3 * sm((x + 4.9) / 1.9) : 11);
  const rf = (x: number, y: number) => {
    if (y > top - 1.6) return 0.6;
    if (x > a + 0.5 && y < dc + 7) return railed ? 1.4 : 4.6;
    if (x < 21) return 1;
    return 1.8;
  };
  const upper = S.extrude(side, wf, rf);
  // grip frame: rounded front strap (radius 6.8), square backstrap edge,
  // flat sides for the grip panels
  const gq = [gripPt(-2, 0), gripPt(-2, 41), gripPt(gEnd, 0), gripPt(gEnd, 41)];
  const grip: S.Sdf = {
    f: (x, y, z) => {
      const tt = gT(x, y);
      const ee = gE(x, y);
      const rc = ee < 20.5 ? 6.8 : 1.2;
      const qe = Math.abs(ee - 20.5) - 20.5 + rc;
      const qz = Math.abs(z) - 11 + rc;
      const d2 =
        Math.min(Math.max(qe, qz), 0) +
        Math.sqrt(
          Math.max(qe, 0) * Math.max(qe, 0) + Math.max(qz, 0) * Math.max(qz, 0)
        ) -
        rc;
      const dt = Math.max(-2 + (2.4 * ee) / 41 - tt, tt - gEnd);
      const rb = 1.1;
      const a1 = d2 + rb;
      const a2 = dt + rb;
      return (
        Math.min(Math.max(a1, a2), 0) +
        Math.sqrt(
          Math.max(a1, 0) * Math.max(a1, 0) + Math.max(a2, 0) * Math.max(a2, 0)
        ) -
        rb
      );
    },
    b: [
      Math.min(gq[0][0], gq[1][0], gq[2][0], gq[3][0]) - 1,
      Math.min(gq[0][1], gq[1][1], gq[2][1], gq[3][1]) - 1,
      -11,
      Math.max(gq[0][0], gq[1][0], gq[2][0], gq[3][0]) + 1,
      Math.max(gq[0][1], gq[1][1], gq[2][1], gq[3][1]) + 1,
      11,
    ],
  };
  // trigger guard: the plain model's centreline, moved inward so the opening
  // keeps its size with a 3.2 mm strap
  const ge0 = gripPt(gripS(-53.5, 0), 3);
  const cpts = [
    [111.6, -30.6],
    [111.7, -40],
    [111.3, -50.5],
    [108.8, -56.9],
    [102.5, -59.3],
    [86, -59.5],
    [70, -59.3],
    [62.5, -58.7],
    [57.8, -56.6],
    ge0,
  ];
  const cv = new THREE.CatmullRomCurve3(
    cpts.map((p) => new THREE.Vector3(p[0], p[1], 0)),
    false,
    "centripetal"
  );
  const outer: number[][] = [];
  const inner: number[][] = [];
  for (let k = 0; k <= 48; k++) {
    const s = k / 48;
    const P = cv.getPoint(s);
    const T = cv.getTangent(s);
    const cx = P.x + T.y * 1.4;
    const cy = P.y - T.x * 1.4;
    outer.push([cx - T.y * 1.6, cy + T.x * 1.6]);
    inner.push([cx + T.y * 1.6, cy - T.x * 1.6]);
  }
  // run the strap's ends into the frame and the front strap so the joints are hidden
  outer.unshift([outer[0][0], outer[0][1] + 3]);
  inner.unshift([inner[0][0], inner[0][1] + 3]);
  const eT = gripPt(17.5, 8);
  outer.push(eT);
  inner.push(eT);
  const guard = S.extrude(
    S.shape(outer.concat(inner.reverse()), 0.22),
    5.2,
    0.7
  );
  let frame = S.blend(2, upper, grip, guard);
  // magwell with a bevelled mouth, and the hammer slot between the frame's rear ears
  const mq = [
    gripPt(gEnd - 19, 4),
    gripPt(gEnd - 19, 42),
    gripPt(gEnd + 2, 4),
    gripPt(gEnd + 2, 42),
  ];
  const well: S.Sdf = {
    f: (x, y, z) => {
      const tt = gT(x, y);
      const ee = gE(x, y);
      const fl = sm((tt - (gEnd - 3)) / 3);
      const dt = Math.max(gEnd - 18 - tt, tt - (gEnd + 1));
      const de = Math.max(5.4 - 1.4 * fl - ee, ee - (40.6 + 0.4 * fl));
      const dz = Math.abs(z) - (7.9 + 1.3 * fl);
      const ox = Math.max(dt, 0);
      const oy = Math.max(de, 0);
      const oz = Math.max(dz, 0);
      return (
        Math.sqrt(ox * ox + oy * oy + oz * oz) +
        Math.min(Math.max(dt, de, dz), 0)
      );
    },
    b: [
      Math.min(mq[0][0], mq[1][0], mq[2][0], mq[3][0]),
      Math.min(mq[0][1], mq[1][1], mq[2][1], mq[3][1]),
      -9.5,
      Math.max(mq[0][0], mq[1][0], mq[2][0], mq[3][0]),
      Math.max(mq[0][1], mq[1][1], mq[2][1], mq[3][1]),
      9.5,
    ],
  };
  frame = S.sub(frame, 0.6, well, S.box(-7, 12, -26.5, -18, -4.6, 4.6, 0.5));
  const P = part().sdf("metal", frame, 0.6, { lip: 1.3 });
  P.kit("rubber", wellMouth(gEnd - 16));
  if (railed)
    P.kit(
      "metal",
      picatinny(G.RAIL_X0, front - 2, -G.RAIL_Y, {
        roll: 180,
        phase: 3,
        neck: 6.6,
      })
    );
  return P.out();
}
