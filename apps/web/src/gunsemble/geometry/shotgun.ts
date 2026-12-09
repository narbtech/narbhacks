/**
 * 12 gauge repeating shotgun (Mossberg 500/590 pattern) part geometry, pump
 * and semi-automatic.
 *
 * Datum: x = 0 is the front face of the receiver and +X points at the muzzle;
 * the bore is y = 0 / z = 0 and +Z is the shooter's right. The breech face
 * (rear of the barrel, where the bolt closes) sits inside the receiver at
 * x = SG.BREECH, so a barrel of L inches ends at SG.BREECH + L * 25.4. The
 * magazine tube runs under the barrel on the axis y = SG.TUBE_Y. Every part is
 * modelled in gun space at its assembled position (forends in the closed,
 * forward position) unless its builder says otherwise. Proportions follow the
 * real pattern; these are stand-in models, not CAD.
 */
import {
  arc,
  bothSides,
  box,
  circle,
  cut,
  cylX,
  cylY,
  cylZ,
  extrudeXY,
  extrudeXZ,
  extrudeZY,
  flipWinding,
  helixX,
  Kit,
  latheX,
  type MatKey,
  merge,
  mirrorZ,
  type PartGeo,
  type Pt,
  picatinny,
  poly,
  prismZ,
  rbox,
  rect,
  rotX,
  rotZ,
  slot,
  sphere,
  THREE,
  tr,
  tubeX,
  withHoles,
} from "./kit";

export const SG = {
  REC_X0: -228,
  REC_TOP: 20,
  REC_BOTTOM: -44,
  REC_HALF: 18,
  /** Inside face of the slab sides. */
  REC_INNER: 15.3,
  BREECH: -30,
  TUBE_Y: -27,
  TUBE_R: 12.7,
  /** Ejection port on the right wall. */
  PORT: { x0: -108, x1: -40, y0: -9, y1: 14 },
  /** Short Picatinny rail on the receiver top, fitted with an optic. */
  RAIL_X0: -158,
  RAIL_X1: -48,
  RAIL_TOP: 27,
  RAIL_PHASE: 5,
  /** Rear of the stock body / front of the recoil pad. */
  BUTT_X: -497,
  SHELL_LEN: 64,
  /** Pump forend extent in the closed position. */
  PUMP_X0: 45,
  /** Fixed semi-automatic forend extent. */
  SEMI_X0: 8,
  SEMI_X1: 300,
  /** Gas piston on the magazine tube (semi-automatic only). */
  PISTON_X0: 200,
  PISTON_X1: 236,
};

export const muzzleX = (lenIn: number) => SG.BREECH + lenIn * 25.4;
/** Front end of the magazine tube; each extra 2¾-inch shell adds about 40 mm. */
export const tubeEnd = (rounds: number) =>
  Math.round(345 + (rounds - 5) * 40.33);
/** Where the factory 5-shot tube ends and a screw-on extension takes over. */
export const STD_TUBE_END = 345;

export type BarrelStyle =
  | "plain"
  | "shield"
  | "vent"
  | "slug"
  | "cantilever"
  | "turkey";
export type ForendStyle =
  | "corncob"
  | "moe"
  | "wood"
  | "slim"
  | "alu"
  | "moe870"
  | "dsf"
  | "hogue"
  | "ribbed"
  | "m4"
  | "semiwood";
export type StockStyle =
  | "field"
  | "sga"
  | "leo"
  | "walnut"
  | "urbino"
  | "hogue"
  | "m4tele"
  | "cruiser"
  | "youth"
  | "thumbhole"
  | "sporting"
  | "m4fixed";
export type Action = "pump" | "semi";
export type ChokeStyle = "flush" | "extended" | "ported" | "turkey";
export type HandleKind = "std" | "big" | "red";

/** Barrels with a ventilated rib (and Accu-Choke threads). */
export const hasRib = (s: BarrelStyle) => s === "vent" || s === "turkey";

/** Integral cantilever scope rail of the rifled slug barrel. */
export const CANT = { x0: -140, x1: 40, top: 34 };

/** Barrel outer radius at x (chamber swell tapering to the tube). */
export function barrelR(x: number): number {
  if (x < 60) return 14.6;
  if (x > 150) return 11;
  return 14.6 - ((x - 60) / 90) * 3.6;
}

/** Scale z by f(x): tapers a slab-extruded stock without re-modelling it. */
function taperZ(geo: THREE.BufferGeometry, f: (x: number) => number) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * f(p.getX(i)));
  p.needsUpdate = true;
  return geo;
}

/**
 * One station of a loft: a rounded section centred on `c` in the side view.
 * The section spans `a1` towards `dir` (degrees in the X-Y plane) and `a0` the
 * other way, with half-widths `b1` / `b0` (in Z) on those two sides; `n` is the
 * superellipse exponent (2 = ellipse, larger = squarer).
 */
interface Station {
  c: Pt;
  dir: number;
  a0: number;
  a1: number;
  b0: number;
  b1: number;
  n?: number;
}

/**
 * Skin a list of stations into a closed solid. Stocks, grips and pads are
 * organic shapes whose sections swell and taper, which an extrusion cannot do.
 */
function loft(st: Station[], N = 28): THREE.BufferGeometry {
  const rings: THREE.Vector3[][] = st.map((s) => {
    const d = (s.dir * Math.PI) / 180;
    const ax = Math.cos(d);
    const ay = Math.sin(d);
    const e = 2 / (s.n ?? 2.6);
    const ring: THREE.Vector3[] = [];
    for (let k = 0; k < N; k++) {
      const t = (k / N) * Math.PI * 2;
      const sn = Math.sin(t);
      const cs = Math.cos(t);
      const along = (sn >= 0 ? s.a1 : s.a0) * Math.sign(sn) * Math.abs(sn) ** e;
      const half = s.b0 + (s.b1 - s.b0) * ((sn + 1) / 2);
      const z = half * Math.sign(cs) * Math.abs(cs) ** e;
      ring.push(new THREE.Vector3(s.c[0] + ax * along, s.c[1] + ay * along, z));
    }
    return ring;
  });
  const pos: number[] = [];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) =>
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  for (let i = 0; i + 1 < rings.length; i++) {
    for (let k = 0; k < N; k++) {
      const a = rings[i][k];
      const b = rings[i + 1][k];
      const c = rings[i + 1][(k + 1) % N];
      const d = rings[i][(k + 1) % N];
      tri(a, b, c);
      tri(a, c, d);
    }
  }
  // which way the sides face: compare a side normal with the way out of the axis
  const centre = (r: THREE.Vector3[]) =>
    r.reduce((m, v) => m.add(v), new THREE.Vector3()).divideScalar(r.length);
  const c0 = centre(rings[0]);
  const c1 = centre(rings[1]);
  const n = new THREE.Vector3()
    .subVectors(rings[1][0], rings[0][0])
    .cross(new THREE.Vector3().subVectors(rings[1][1], rings[0][0]));
  const out = new THREE.Vector3().subVectors(
    rings[0][0],
    c0.clone().lerp(c1, 0.5)
  );
  const flip = n.dot(out) < 0;
  const cap = (r: THREE.Vector3[], c: THREE.Vector3, away: THREE.Vector3) => {
    const m = new THREE.Vector3()
      .subVectors(r[0], c)
      .cross(new THREE.Vector3().subVectors(r[1], c));
    const same = m.dot(away) > 0 !== flip;
    for (let k = 0; k < N; k++) {
      const a = r[k];
      const b = r[(k + 1) % N];
      if (same) tri(c, a, b);
      else tri(c, b, a);
    }
  };
  const last = rings.length - 1;
  const cl = centre(rings[last]);
  cap(rings[0], c0, c0.clone().sub(c1));
  cap(rings[last], cl, cl.clone().sub(centre(rings[last - 1])));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  if (flip) flipWinding(g);
  g.computeVertexNormals();
  return g;
}

/** Piecewise-linear y(x) through points sorted by x (either direction). */
function interp(pts: Pt[], x: number): number {
  const p = [...pts].sort((a, b) => a[0] - b[0]);
  if (x <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) {
    if (x <= p[i][0]) {
      const t = (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
      return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t;
    }
  }
  return p[p.length - 1][1];
}

/** Round off a polyline's corners (two Chaikin passes). */
function smooth(pts: Pt[], passes = 2): Pt[] {
  let p = pts;
  for (let k = 0; k < passes; k++) {
    const q: Pt[] = [p[0]];
    for (let i = 0; i + 1 < p.length; i++) {
      const [ax, ay] = p[i];
      const [bx, by] = p[i + 1];
      q.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25]);
      q.push([ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    q.push(p[p.length - 1]);
    p = q;
  }
  return p;
}

/** Side-view profile and widths of a buttstock, for `loft`. */
interface StockSpec {
  x0: number;
  x1: number;
  top: Pt[];
  bot: Pt[];
  /** half-widths at the comb and at the belly, front and rear */
  wTop: [number, number];
  wBot: [number, number];
  /** extra belly width (palm swell) centred on x */
  swell?: [x: number, w: number];
}

function stockStations(s: StockSpec, n = 30): Station[] {
  const top = smooth(s.top);
  const bot = smooth(s.bot);
  const out: Station[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = s.x0 + (s.x1 - s.x0) * t;
    const yt = interp(top, x);
    const yb = interp(bot, x);
    let wb = s.wBot[0] + (s.wBot[1] - s.wBot[0]) * t;
    if (s.swell) wb += s.swell[1] * Math.exp(-(((x - s.swell[0]) / 30) ** 2));
    out.push({
      c: [x, (yt + yb) / 2],
      dir: 90,
      a0: (yt - yb) / 2,
      a1: (yt - yb) / 2,
      b0: wb,
      b1: s.wTop[0] + (s.wTop[1] - s.wTop[0]) * t,
      n: 2.8,
    });
  }
  return out;
}

/** A grip lofted down its own axis from `top` for `len` mm, raked `rake` degrees. */
function gripLoft(
  top: Pt,
  len: number,
  rake: number,
  fore: [number, number],
  half: [number, number]
): THREE.BufferGeometry {
  const dir = -90 - rake; // pointing down and back
  const d = (dir * Math.PI) / 180;
  const st: Station[] = [];
  const n = 12;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    // round the bottom off over the last few stations
    const end = t > 0.85 ? Math.sqrt(1 - ((t - 0.85) / 0.15) ** 2 * 0.75) : 1;
    const swell = 1 + 0.08 * Math.sin(Math.PI * t);
    const c: Pt = [
      top[0] + Math.cos(d) * len * t,
      top[1] + Math.sin(d) * len * t,
    ];
    const a = (fore[0] + (fore[1] - fore[0]) * t) * swell * end;
    st.push({
      c,
      dir: dir + 90, // the section spans fore and aft of the axis
      a0: a,
      a1: a * 1.05,
      b0: (half[0] + (half[1] - half[0]) * t) * swell * end,
      b1: (half[0] + (half[1] - half[0]) * t) * swell * end,
      n: 2.4,
    });
  }
  return loft(st, 24);
}

function ngon(inradius: number, sides: number, cy = 0): Pt[] {
  const R = inradius / Math.cos(Math.PI / sides);
  const out: Pt[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (Math.PI * 2 * (i + 0.5)) / sides;
    out.push([R * Math.cos(a), cy + R * Math.sin(a)]);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* receiver                                                            */
/* ------------------------------------------------------------------ */

/** Receiver section (drawn as [z, y]): flat sides, a rounded top, chamfered feet. */
function recSection(hollow: boolean): Pt[] {
  const { REC_BOTTOM: B, REC_HALF: H, REC_INNER: I } = SG;
  const pts: Pt[] = [
    [-H + 1.2, B],
    [-H, B + 1.2],
    [-H, 11],
  ];
  for (const [z, y] of arc(0, 0, 1, 180, 0, 16)) pts.push([z * H, 11 + y * 9]);
  pts.push([H, B + 1.2], [H - 1.2, B]);
  if (hollow) {
    // open underneath: the loading port and the trigger housing pocket
    pts.push([I, B], [I, 10]);
    for (const [z, y] of arc(0, 0, 1, 0, 180, 10))
      pts.push([z * I, 10 + y * 6.5]);
    pts.push([-I, B]);
  }
  return pts;
}

export function receiver(): PartGeo {
  const { REC_TOP: T, PORT } = SG;
  // one extrusion of the open-bottomed section: slab sides and a rounded top
  let body = extrudeZY(poly(recSection(true), 0), -212, -6, 0.6, 1);
  body = cut(
    body,
    merge([
      extrudeXY(
        poly(
          [
            [PORT.x0, PORT.y0],
            [PORT.x1, PORT.y0],
            [PORT.x1, PORT.y1],
            [PORT.x0, PORT.y1],
          ],
          3.5
        ),
        10,
        24
      ),
      cylZ(2.6, -24, 24, -135, -34, 16),
    ])
  );
  // ejection port edge relief: a shallow chamfered step around the opening
  const relief = extrudeXY(
    withHoles(
      poly(
        [
          [PORT.x0 - 2, PORT.y0 - 2],
          [PORT.x1 + 2, PORT.y0 - 2],
          [PORT.x1 + 2, PORT.y1 + 1.2],
          [PORT.x0 - 2, PORT.y1 + 1.2],
        ],
        5
      ),
      poly(
        [
          [PORT.x0, PORT.y0],
          [PORT.x1, PORT.y0],
          [PORT.x1, PORT.y1],
          [PORT.x0, PORT.y1],
        ],
        3.5
      )
    ),
    SG.REC_HALF - 0.5,
    SG.REC_HALF + 0.35,
    0.3
  );
  // solid rear: tang for the safety on top, stock seat behind
  let rear = extrudeZY(poly(recSection(false), 0), SG.REC_X0, -205, 0.8, 1);
  rear = cut(
    rear,
    merge([
      rotZ(box(-300, -214, 20.5, 90, -30, 30), 44, [-214, 20.5, 0]),
      rotZ(box(-300, -220, -100, -44.5, -30, 30), -71, [-220, -44.5, 0]),
      box(-216, -198, T - 3, T + 3, -3, 3),
    ])
  );
  // front wall the barrel extension and magazine tube pass through
  const front = extrudeZY(
    withHoles(
      poly(recSection(false), 0),
      circle(0, 0, 14.8),
      circle(0, SG.TUBE_Y, SG.TUBE_R + 0.2)
    ),
    -8,
    0,
    0.8,
    2
  );
  return (
    new Kit()
      .add("metal", body, relief, rear, front)
      // pin heads for the receiver's front cross pin, proud of the slab sides
      .add(
        "steel",
        cylZ(2.2, -SG.REC_HALF - 0.4, SG.REC_HALF + 0.4, -16, -38, 14)
      )
      .build()
  );
}

export function safetyButton(kind: "std" | "big" | "red" = "std"): PartGeo {
  const mat: MatKey =
    kind === "std" ? "polymer" : kind === "big" ? "aluminum" : "redAnodized";
  // the oversized buttons stand taller and wider for a gloved thumb
  const h = kind === "std" ? 5 : 8;
  const w = kind === "std" ? 7 : 9;
  const k = new Kit().add(
    mat,
    rbox(-215, -199, SG.REC_TOP - 1, SG.REC_TOP + h, -w, w, 2.2, 2)
  );
  // grip serrations across the thumb face
  for (let i = 0; i < 5; i++) {
    const x = -212 + i * 2.6;
    k.add(
      mat,
      box(x, x + 1.1, SG.REC_TOP + h, SG.REC_TOP + h + 0.8, -w + 1, w - 1)
    );
  }
  k.add("steel", box(-209, -205, SG.REC_TOP - 10, SG.REC_TOP - 1, -2.5, 2.5));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* barrel and magazine                                                 */
/* ------------------------------------------------------------------ */

export function barrel(
  lenIn: number,
  style: BarrelStyle,
  te: number,
  gas: boolean,
  chokeFitted = false
): PartGeo {
  const mx = muzzleX(lenIn);
  const BORE = 9.2;
  const k = new Kit();
  k.add(
    "metal",
    latheX(
      [
        [SG.BREECH, BORE],
        [SG.BREECH, 13.4],
        [SG.BREECH + 2, 14.6],
        // collar where the barrel seats against the receiver face
        [-0.5, 14.6],
        [0, 15.4],
        [5, 15.4],
        [5.6, 14.6],
        [60, 14.6],
        [90, 13.2],
        [150, 11],
        [mx - 1.6, 11],
        // crowned muzzle: outer chamfer and a recessed, radiused crown
        [mx - 0.4, 10.6],
        [mx, 10.1],
        [mx, 9.9],
        [mx - 0.7, 9.4],
        [mx - 1.4, BORE],
        [SG.BREECH, BORE],
      ],
      0,
      0,
      40
    ),
    // barrel extension locking recess shoulder on top
    box(SG.BREECH + 4, -10, 12, 15.6, -6, 6)
  );
  // lug that slips over the magazine tube and is held by the magazine cap
  const lug = (x0: number, x1: number) => [
    tubeX(15.6, SG.TUBE_R + 0.15, x0, x1, SG.TUBE_Y, 0, 32),
    box(x0, x1, SG.TUBE_Y + 13, -9, -5.5, 5.5),
  ];
  k.add("metal", lug(te - 30, te - 8));
  if (gas) {
    // gas block hanger: bleeds gas down to the piston on the tube
    k.add("metal", lug(SG.PISTON_X1 + 2, SG.PISTON_X1 + 26));
    for (const dx of [8, 16]) {
      k.add("steel", cylY(1.2, -12, -10.5, SG.PISTON_X1 + 2 + dx, 0, 8));
    }
  }

  if (hasRib(style)) {
    // ventilated sighting rib on slender posts, with a mid bead
    const x0 = 40;
    const x1 = mx - 4;
    k.add(
      "metal",
      extrudeZY(
        poly([
          [-3.8, 15.2],
          [3.8, 15.2],
          [3.8, 16.9],
          [3.2, 17.5],
          [-3.2, 17.5],
          [-3.8, 16.9],
        ]),
        x0 + 6,
        x1,
        0.4
      ),
      // the rib's rear ramp down onto the barrel
      extrudeXY(
        poly([
          [x0, 13.6],
          [x0 + 7, 15.2],
          [x0 + 7, 17.5],
          [x0 + 2, 15.6],
        ]),
        -3.6,
        3.6,
        0.3
      )
    );
    for (let x = x0 + 18; x < x1 - 14; x += 30) {
      k.add(
        "metal",
        extrudeXY(
          poly([
            [x - 3, 10.4],
            [x + 3, 10.4],
            [x + 1.6, 15.4],
            [x - 1.6, 15.4],
          ]),
          -2.2,
          2.2,
          0.3
        )
      );
    }
    k.add(
      "metal",
      extrudeXY(
        poly([
          [x1 - 9, 10.4],
          [x1, 10.4],
          [x1, 15.4],
          [x1 - 6, 15.4],
        ]),
        -2.6,
        2.6,
        0.3
      )
    );
    if (style === "turkey") {
      // fibre-optic mid sight on a turkey barrel
      k.add(
        "green",
        cylX(1.3, (x0 + x1) / 2 - 4, (x0 + x1) / 2 + 4, 19, 0, 10)
      );
      k.add(
        "metal",
        box((x0 + x1) / 2 - 5, (x0 + x1) / 2 + 5, 17.4, 18, -2.5, 2.5)
      );
    } else {
      k.add("brass", sphere(1.4, (x0 + x1) / 2, 18.4, 0, 10));
    }
    // factory Accu-Choke tube visible inside the muzzle
    if (!chokeFitted) {
      k.add("steelBright", tubeX(BORE, 8.3, mx - 50, mx + 0.6, 0, 0, 32));
    }
  }

  if (style === "cantilever") {
    // scope rail cantilevered back over the receiver from a block on the barrel
    k.add(
      "metal",
      rbox(-4, 62, 9, CANT.top - 8.5, -8.5, 8.5, 2),
      picatinny(CANT.x0, CANT.x1, CANT.top, { phase: SG.RAIL_PHASE, neck: 9 })
    );
    k.add(
      "steel",
      cylZ(2.2, -9, 9, 14, CANT.top - 14, 10),
      cylZ(2.2, -9, 9, 48, CANT.top - 14, 10)
    );
  }

  if (style === "shield") {
    // perforated heat shield: seven narrow facets curving over the barrel,
    // with rows of round holes (octagons read as round at this size)
    const R = 16.2;
    const step = 22.5;
    const half = R * Math.tan(((step / 2) * Math.PI) / 180) + 0.15;
    const x0 = 40;
    const x1 = Math.min(mx - 70, 340);
    const hole = (cx: number, cz: number) =>
      poly(
        arc(cx, cz, 2.3, 0, 315, 7).map(([u, v]) => [u, v] as Pt),
        0
      );
    for (let i = -3; i <= 3; i++) {
      const plate = rect(x0, x1, -half, half, 0);
      if (Math.abs(i) < 3) {
        const stagger = Math.abs(i) % 2 ? 6 : 0;
        for (let cx = x0 + 14 + stagger; cx + 8 < x1; cx += 12) {
          plate.holes.push(hole(cx, 0));
        }
      }
      k.add("black", rotX(extrudeXZ(plate, R - 1.2, R, 0.2), i * step));
    }
    // mounting bands with their clamp screws
    for (const x of [x0 + 4, x1 - 8]) {
      k.add(
        "black",
        latheX(
          [
            [x, 11],
            [x, 16.4],
            [x + 6, 16.4],
            [x + 6, 11],
            [x, 11],
          ],
          0,
          0,
          32
        )
      );
      k.add("steel", cylY(2, 16, 17.4, x + 3, 0, 10));
    }
  }
  return k.build();
}

/** `ext` names the material of a screw-on extension; null is a one-piece tube. */
export function magazineTube(te: number, ext: MatKey | null = null): PartGeo {
  const k = new Kit();
  const Y = SG.TUBE_Y;
  if (!ext || te <= STD_TUBE_END) {
    return k
      .add(
        "metal",
        tubeX(SG.TUBE_R, SG.TUBE_R - 0.9, -22, te, Y, 0, 32),
        // threads for the magazine cap
        tubeX(SG.TUBE_R + 0.3, SG.TUBE_R - 0.9, te - 8, te, Y, 0, 32)
      )
      .build();
  }
  const j = STD_TUBE_END;
  return k
    .add("metal", tubeX(SG.TUBE_R, SG.TUBE_R - 0.9, -22, j, Y, 0, 32))
    .add(
      ext,
      // coupling that screws onto the factory cap threads, then the extension
      tubeX(SG.TUBE_R + 2.4, SG.TUBE_R - 0.9, j - 8, j + 14, Y, 0, 32),
      tubeX(SG.TUBE_R + 0.2, SG.TUBE_R - 0.9, j + 14, te, Y, 0, 32),
      tubeX(SG.TUBE_R + 0.5, SG.TUBE_R - 0.9, te - 8, te, Y, 0, 32)
    )
    .build();
}

export function magazineSpring(te: number): PartGeo {
  const x0 = 14;
  const x1 = te - 6;
  return new Kit()
    .add(
      "steelBright",
      helixX(10.6, 1.05, x0, x1, Math.round((x1 - x0) / 10), SG.TUBE_Y, 0)
    )
    .build();
}

export function follower(mat: MatKey = "aluminum", long = false): PartGeo {
  // anti-tilt followers are longer so they cannot cock sideways in the tube
  const L = long ? 34 : 17;
  return new Kit()
    .add(
      mat,
      latheX(
        [
          [0, 0],
          [0, 8],
          [2, 10.6],
          [4, 11.4],
          [L - 1, 11.4],
          [L, 9],
          [L, 0],
        ],
        SG.TUBE_Y,
        0,
        28
      )
    )
    .build();
}

export function magazineCap(te: number): PartGeo {
  const x0 = te - 8;
  const x1 = te + 16;
  const k = new Kit().add(
    "metal",
    latheX(
      [
        [x0, 0],
        [x0, 14.6],
        [x0 + 0.8, 15.4],
        [x0 + 4, 15.4],
        // groove between the skirt and the knurled band
        [x0 + 4.6, 14.6],
        [x0 + 6, 14.6],
        [x0 + 6.6, 15.4],
        [x1 - 6, 15.4],
        [x1 - 4.5, 14.6],
        [x1 - 1.6, 13.4],
        [x1, 10.5],
        [x1 + 0.6, 6],
        [x1 + 0.6, 0],
      ],
      SG.TUBE_Y,
      0,
      36
    )
  );
  // knurled grip ribs
  for (let i = 0; i < 24; i++) {
    k.add(
      "metal",
      rotX(
        box(x0 + 7.4, x1 - 6.6, SG.TUBE_Y + 15, SG.TUBE_Y + 16, -0.8, 0.8),
        i * 15,
        [0, SG.TUBE_Y, 0]
      )
    );
  }
  return k.build();
}

/** Clamp tying the end of an extended tube to the barrel. */
export function barrelClamp(x: number): PartGeo {
  const ring = withHoles(
    slot(0, SG.TUBE_Y / 2, -SG.TUBE_Y + 32, 31, 90),
    circle(0, 0, 11.2),
    circle(0, SG.TUBE_Y, SG.TUBE_R + 0.2)
  );
  // two halves split between the bores, so the split line shows
  const body = cut(
    extrudeZY(ring, x - 10, x + 10, 1.2, 2),
    box(x - 12, x + 12, SG.TUBE_Y / 2 - 0.35, SG.TUBE_Y / 2 + 0.35, -20, 20)
  );
  return new Kit()
    .add("black", body)
    .add(
      "steel",
      cylZ(2.4, -17.5, 17.5, x, SG.TUBE_Y / 2, 12),
      prismZ(3.8, 15.2, 17.8, 6, x, SG.TUBE_Y / 2),
      cylZ(3.6, -17.8, -15.2, x, SG.TUBE_Y / 2, 14)
    )
    .build();
}

/** Choke tube; local x = 0 at the muzzle face, +X forward of it. */
export function chokeTube(style: ChokeStyle, mat: MatKey): PartGeo {
  const k = new Kit();
  const IN = 8.3;
  // threaded body inside the barrel
  k.add("steelBright", tubeX(9.2, IN, -50, 0.4, 0, 0, 32));
  if (style === "flush") {
    k.add(mat, tubeX(10.4, IN, 0, 1.4, 0, 0, 32));
    for (let i = 0; i < 6; i++) {
      k.add("black", rotX(box(0.6, 1.5, 9.2, 10.5, -0.8, 0.8), i * 60));
    }
    return k.build();
  }
  const L = style === "turkey" ? 46 : style === "ported" ? 34 : 28;
  const R = style === "turkey" ? 12.8 : 12.2;
  let body = latheX(
    [
      [0, IN],
      [0, R],
      [L - 3, R],
      [L, R - 1.6],
      [L, IN - (style === "turkey" ? 1.6 : 0.4)],
      [0, IN],
    ],
    0,
    0,
    32
  );
  if (style !== "extended") {
    // gas ports through the front half, two rows on each side and the top
    const ports: THREE.BufferGeometry[] = [];
    for (const a of [-60, 0, 60]) {
      for (let x = L * 0.45; x < L - 5; x += 7.5) {
        ports.push(rotX(cylY(2.1, 4, 16, x, 0, 10), a));
      }
    }
    body = cut(body, merge(ports));
  }
  k.add(mat, body);
  // knurled wrench band
  for (let i = 0; i < 16; i++) {
    k.add(mat, rotX(box(1.5, 9, R - 0.2, R + 0.9, -1, 1), i * 22.5));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* forends                                                             */
/* ------------------------------------------------------------------ */

export const PUMP_LEN: Record<
  "corncob" | "moe" | "wood" | "moe870" | "dsf" | "hogue" | "ribbed",
  number
> = {
  corncob: 215,
  moe: 222,
  wood: 236,
  moe870: 240,
  dsf: 232,
  hogue: 205,
  ribbed: 210,
};

export const isSemiForend = (style: ForendStyle) =>
  style === "slim" || style === "alu" || style === "m4" || style === "semiwood";

export function forendX(style: ForendStyle): [number, number] {
  if (isSemiForend(style)) return [SG.SEMI_X0, SG.SEMI_X1];
  return [SG.PUMP_X0, SG.PUMP_X0 + PUMP_LEN[style as keyof typeof PUMP_LEN]];
}

/** Where a light's rail section sits on an M-LOK forend: [y, z] of the 3 o'clock face. */
export function mlokFace(style: ForendStyle): [number, number] {
  return style === "alu" ? [ALU_CY, ALU_R] : [SG.TUBE_Y, MOE_W];
}

/** Lamp of the light built into a dedicated light forend (gun space). */
export const DSF_LAMP: [number, number, number] = [
  SG.PUMP_X0 + 232 + 1,
  SG.TUBE_Y - 19,
  0,
];

const MOE_W = 23;
const ALU_CY = -12;
const ALU_R = 31;
/**
 * Press the barrel channel into a lathed forend by moving any vertex that lies
 * inside the barrel's clearance out onto it: far cheaper than a boolean cut.
 */
function groove(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const R = 12.9;
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const z = p.getZ(i);
    const r = Math.hypot(y, z);
    if (r < R && r > 1e-6) p.setXYZ(i, p.getX(i), (y * R) / r, (z * R) / r);
  }
  p.needsUpdate = true;
  return g;
}

/** The barrel channel across a section's top edge at height y, right to left. */
const grooveTop = (y: number): [number, number, number][] => {
  const a = (Math.asin(Math.max(-1, y / 12.9)) * 180) / Math.PI;
  return arc(0, 0, 12.9, a, -180 - a, 8).map(([z, yy]) => [z, yy, 0]);
};

export function forend(style: ForendStyle, mat: MatKey): PartGeo {
  const [x0, x1] = forendX(style);
  const k = new Kit();
  const Y = SG.TUBE_Y;

  if (style === "corncob") {
    const pts: Pt[] = [
      [x0, 16.2],
      [x0, 21],
      [x0 + 5, 24.6],
    ];
    // rounded ribs with deep grooves between them
    for (let x = x0 + 9; x + 9 < x1 - 6; x += 10.5) {
      pts.push(
        [x, 23.8],
        [x + 0.8, 24.6],
        [x + 2.4, 24.9],
        [x + 4, 24.6],
        [x + 4.8, 23.8],
        [x + 6, 22.3],
        [x + 8.2, 22.1],
        [x + 9.6, 23]
      );
    }
    pts.push([x1 - 5, 24.6], [x1 - 1, 23], [x1, 21], [x1, 16.2], [x0, 16.2]);
    const cob = latheX(pts, Y, 0, 28);
    // a touch oval, as the moulding is
    taperZ(cob, () => 0.95);
    k.add(mat, groove(cob));
  }

  if (style === "wood") {
    const body = latheX(
      [
        [x0, 16.2],
        [x0, 22.5],
        [x0 + 8, 24.8],
        [x0 + 70, 24.2],
        [x0 + 160, 22.6],
        [x1 - 12, 21.8],
        [x1 - 3, 20.6],
        [x1, 18.5],
        [x1, 16.2],
        [x0, 16.2],
      ],
      Y,
      0,
      40
    );
    // slightly oval, as a hand-shaped forend is
    taperZ(body, () => 0.92);
    k.add(mat, groove(body));
  }

  if (style === "moe" || style === "moe870") {
    const section = (grow: number) =>
      withHoles(
        poly(
          [
            [-12 - grow, Y - 22 - grow],
            [12 + grow, Y - 22 - grow],
            [MOE_W + grow, Y - 11],
            [MOE_W + grow, Y + 9],
            [15 + grow, -6 + grow * 0.3],
            ...grooveTop(-6 + grow * 0.3),
            [-15 - grow, -6 + grow * 0.3],
            [-MOE_W - grow, Y + 9],
            [-MOE_W - grow, Y - 11],
          ],
          2.5
        ),
        circle(0, Y, 16.2)
      );
    const slots: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 3; i++) {
      const cx = x1 - 62 - i * 50;
      for (const s of [1, -1]) {
        slots.push(
          extrudeXY(slot(cx, Y, 32, 7), s * (MOE_W - 4), s * (MOE_W + 2))
        );
      }
      // angled slots on the lower flats
      for (const s of [1, -1]) {
        const g = extrudeXZ(slot(cx - 25, 0, 26, 7), -6, 6);
        // stand the cutter normal to the lower flat
        rotX(g, s * 135);
        tr(g, 0, Y - 16.5, s * 17.5);
        slots.push(g);
      }
    }
    k.add(
      mat,
      cut(extrudeZY(section(0), x0 + 8, x1 - 10, 0.8), merge(slots)),
      // flared rear (a full hand stop on the 870 forend) and the front lip
      extrudeZY(
        section(style === "moe870" ? 4.2 : 2.2),
        x0,
        x0 + (style === "moe870" ? 12 : 10),
        1.4,
        2
      ),
      extrudeZY(section(4.2), x1 - 12, x1, 1.8, 2)
    );
  }

  if (style === "slim") {
    const pts: Pt[] = [
      [x0, 17],
      [x0, 21.4],
      [x0 + 6, 23.2],
      [x0 + 40, 23.4],
    ];
    // shallow grip grooves along the hand area
    for (let x = x0 + 70; x < x0 + 200; x += 16) {
      pts.push([x, 23.2], [x + 2, 22.4], [x + 8, 22.4], [x + 10, 23.2]);
    }
    pts.push(
      [x1 - 30, 22.6],
      [x1 - 8, 22],
      [x1 - 2, 20.6],
      [x1, 18.6],
      [x1, 17],
      [x0, 17]
    );
    const body = latheX(pts, Y, 0, 40);
    taperZ(body, () => 0.95);
    k.add(mat, groove(body));
  }

  if (style === "hogue" || style === "ribbed" || style === "semiwood") {
    const pts: Pt[] = [
      [x0, 16.5],
      [x0, 21],
      [x0 + 6, 23.6],
    ];
    if (style === "hogue") {
      // overmoulded finger ridges
      for (let i = 0; i < 4; i++) {
        const x = x0 + 40 + i * 32;
        pts.push([x, 23.6], [x + 8, 25.8], [x + 16, 23.6]);
      }
    } else if (style === "ribbed") {
      // the factory synthetic forend: a few wide grip grooves
      for (let x = x0 + 30; x + 20 < x1 - 30; x += 22) {
        pts.push([x, 24], [x + 3, 21.8], [x + 13, 21.8], [x + 16, 24]);
      }
    } else {
      pts.push([x0 + 60, 24.4], [x0 + 200, 23.4]);
    }
    pts.push([x1 - 6, 23], [x1, 20], [x1, 16.5], [x0, 16.5]);
    const body = latheX(pts, Y, 0, 40);
    taperZ(body, () => (style === "semiwood" ? 0.9 : 0.95));
    k.add(style === "hogue" ? "rubber" : mat, groove(body));
  }

  if (style === "dsf") {
    // dedicated light forend: grip body with the lamp housing at the front
    const sec = withHoles(
      poly(
        [
          [-14, Y - 23],
          [14, Y - 23],
          [24, Y - 10],
          [24, Y + 10],
          [15, -6],
          ...grooveTop(-6),
          [-15, -6],
          [-24, Y + 10],
          [-24, Y - 10],
        ],
        6
      ),
      circle(0, Y, 16.2)
    );
    k.add(
      mat,
      extrudeZY(sec, x0, x1 - 56, 1.6, 3),
      groove(
        latheX(
          [
            [x1 - 60, 16.2],
            [x1 - 60, 25],
            [x1 - 20, 26.5],
            [x1 - 4, 26.5],
            [x1, 24],
            [x1, 16.2],
          ],
          Y,
          0,
          40
        )
      )
    );
    // pressure switch pads on both sides
    for (const s of [1, -1]) {
      k.add(
        "rubber",
        rbox(x0 + 60, x0 + 150, Y - 8, Y + 6, s * 23, s * 25.4, 1.5)
      );
    }
    // lamp: bezel ring and lens under the tube
    k.add("black", tubeX(7.6, 5.4, x1 - 2, x1 + 0.8, Y - 19, 0, 24));
    k.add("lensDark", cylX(5.6, x1 - 3, x1 + 0.2, Y - 19, 0, 20));
    k.add("glass", cylX(5.4, x1 + 0.2, x1 + 0.5, Y - 19, 0, 20));
  }

  if (style === "m4") {
    // Benelli M4-style forend: an open-topped trough round the magazine tube and
    // the lower half of the barrel, with a row of long vents along each side
    // The vents sit in the nearly flat band of the side walls, so the walls
    // there are flat plates with the vents as holes (no boolean cut needed);
    // the rounded lips above and the belly below are swept sections.
    const xa = x0 + 6;
    const xb = x1 - 8;
    const arm = poly(
      [
        [13.6, 4, 0.8],
        [21.5, -5, 8],
        [22.4, -12.6, 0],
        [20.2, -12.6, 0],
        [19.2, -6, 5],
        [11.8, 4, 0.8],
      ],
      0
    );
    const belly = poly(
      [
        [22.4, -25.4, 0],
        [23, -33, 10],
        [15, -45.5, 9],
        [-15, -45.5, 9],
        [-23, -33, 10],
        [-22.4, -25.4, 0],
        [-20.2, -25.4, 0],
        [-20.4, -32.5, 8],
        [-13.4, -42.5, 7],
        [13.4, -42.5, 7],
        [20.4, -32.5, 8],
        [20.2, -25.4, 0],
      ],
      0
    );
    const plate = rect(xa, xb, -26, -12, 0);
    for (let x = x0 + 46; x + 30 < x1 - 30; x += 46) {
      plate.holes.push(slot(x + 18, -19, 36, 8.5));
    }
    const walls = [
      extrudeZY(arm, xa, xb, 1.2, 2),
      mirrorZ(extrudeZY(arm, xa, xb, 1.2, 2)),
      extrudeZY(belly, xa, xb, 1.6, 3),
      extrudeXY(plate, 20.2, 22.5, 0.4, 2),
      extrudeXY(plate, -22.5, -20.2, 0.4, 2),
    ];
    // tapers slightly towards the muzzle
    for (const w of walls) {
      taperZ(w, (x) => 1 - 0.05 * Math.max(0, (x - x0) / (x1 - x0)));
    }
    k.add(mat, walls);
    // moulded front cap round the tube, and the rear lip that meets the receiver
    k.add(
      mat,
      groove(
        latheX(
          [
            [x1 - 9, 16.2],
            [x1 - 9, 21.5],
            [x1 - 3, 21.5],
            [x1, 19.5],
            [x1, 16.2],
            [x1 - 9, 16.2],
          ],
          Y,
          0,
          36
        )
      ),
      extrudeZY(
        poly(
          [
            [-22.6, -44.5],
            [22.6, -44.5],
            [22.6, 2],
            [19.5, 2],
            [19.5, -41],
            [-19.5, -41],
            [-19.5, 2],
            [-22.6, 2],
          ],
          2
        ),
        x0,
        x0 + 7,
        1.2,
        2
      )
    );
  }

  if (style === "alu") {
    const R = ALU_R;
    const W = 2.6;
    const half = R * Math.tan(Math.PI / 8) + 0.2;
    for (let face = 0; face < 8; face++) {
      const angle = face * 45;
      const plate = rect(x0 + 18, x1 - 10, -half, half);
      if (angle === 0) {
        // vented top over the barrel
        for (let cx = x0 + 44; cx + 16 < x1 - 10; cx += 32) {
          plate.holes.push(slot(cx, 0, 24, 6.5));
        }
      } else {
        const stagger = angle % 90 === 0 ? 0 : 20;
        for (let cx = x1 - 62 - stagger; cx - 16 > x0 + 40; cx -= 40) {
          plate.holes.push(slot(cx, 0, 32, 7));
        }
      }
      k.add(
        mat,
        rotX(extrudeXZ(plate, ALU_CY + R - W, ALU_CY + R, 0.5), angle, [
          0,
          ALU_CY,
          0,
        ])
      );
    }
    const ring = (grow: number) =>
      withHoles(
        poly(ngon(R + grow, 8, ALU_CY)),
        poly(ngon(R - W - 0.5, 8, ALU_CY))
      );
    k.add(
      mat,
      extrudeZY(ring(0.8), x0, x0 + 20, 1, 2),
      extrudeZY(ring(1.4), x1 - 10, x1, 1, 2)
    );
    // forend nut face plate the magazine cap bears on
    k.add(
      "black",
      extrudeZY(
        withHoles(
          poly(ngon(R - W, 8, ALU_CY)),
          circle(0, 0, 12),
          circle(0, Y, 13.2)
        ),
        x1 - 4,
        x1 - 1
      )
    );
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* action                                                              */
/* ------------------------------------------------------------------ */

/** Twin action bars; pump bars carry the slide tube the forend rides on. */
export function actionBars(
  action: Action,
  x1: number,
  sleeve?: [number, number]
): PartGeo {
  const k = new Kit();
  const Y = SG.TUBE_Y;
  for (const s of [1, -1]) {
    k.add(
      "steel",
      box(-62, x1, Y - 4, Y + 4, s * 12.9, s * 15),
      // hook that engages the bolt slide
      box(-62, -54, Y + 4, Y + 10, s * 12.9, s * 15)
    );
  }
  if (action === "pump" && sleeve) {
    k.add(
      "steel",
      tubeX(15.4, SG.TUBE_R + 0.2, sleeve[0], sleeve[1], Y, 0, 32)
    );
  }
  if (action === "semi") {
    // the bars meet in a collar behind the piston
    k.add("steel", tubeX(15.4, SG.TUBE_R + 0.2, x1 - 10, x1, Y, 0, 32));
  }
  return k.build();
}

export function gasPiston(): PartGeo {
  const Y = SG.TUBE_Y;
  return new Kit()
    .add(
      "steelBright",
      tubeX(15.4, SG.TUBE_R + 0.2, SG.PISTON_X0 + 12, SG.PISTON_X1, Y, 0, 32)
    )
    .add(
      "steel",
      tubeX(14.6, SG.TUBE_R + 0.2, SG.PISTON_X0, SG.PISTON_X0 + 12, Y, 0, 32),
      // gas seal ring
      tubeX(15.7, 15.2, SG.PISTON_X1 - 8, SG.PISTON_X1 - 5, Y, 0, 32)
    )
    .build();
}

export function bolt(action: Action, handle: HandleKind = "std"): PartGeo {
  const F = SG.BREECH;
  const k = new Kit();
  k.add(
    "steel",
    rbox(F - 75, F, -11, 11, -11.5, 11.5, 3, 2),
    // locking block that rises into the barrel extension
    rbox(F - 52, F - 30, 9, 15, -7, 7, 1.5),
    // firing pin tail
    cylX(2.4, F - 84, F - 75, 0, 0, 12)
  );
  // dual extractors
  for (const s of [1, -1]) {
    k.add("steelBright", box(F - 20, F + 0.8, -3, 3, s * 10.6, s * 12));
  }
  if (action === "semi") {
    // bolt handle out through the ejection port; oversized ones reach further
    const r = handle === "std" ? 6 : 8.5;
    const reach = handle === "std" ? 34 : 38;
    const knobMat: MatKey =
      handle === "std"
        ? "steelBright"
        : handle === "big"
          ? "black"
          : "redAnodized";
    k.add("steelBright", cylZ(3.2, 8, reach - 4, F - 34, 2, 16));
    k.add(
      knobMat,
      latheX(
        [
          [-6, 0],
          [-6, r - 2],
          [-4, r],
          [4, r],
          [6, r - 2],
          [6, 0],
        ],
        0,
        0,
        20
      )
        .rotateY(-Math.PI / 2)
        .translate(F - 34, 2, reach)
    );
  }
  return k.build();
}

export function boltSlide(action: Action): PartGeo {
  const k = new Kit();
  const len = action === "semi" ? 120 : 110;
  k.add(
    "steel",
    box(-40 - len, -40, -16, -12, -12.2, 12.2),
    // cam block that drives the locking block up and down
    box(-112, -78, -12.2, -10.6, -5, 5)
  );
  for (const s of [1, -1]) {
    k.add("steel", box(-64, -40, -23, -12, s * 11.4, s * 12.8));
  }
  return k.build();
}

export function elevator(): PartGeo {
  const Y = SG.TUBE_Y;
  const u = poly([
    [-11.4, Y - 11.6],
    [11.4, Y - 11.6],
    [11.4, Y + 2],
    [10, Y + 2],
    [10, Y - 10.4],
    [-10, Y - 10.4],
    [-10, Y + 2],
    [-11.4, Y + 2],
  ]);
  const k = new Kit().add("steel", extrudeZY(u, -138, -44));
  for (const s of [1, -1]) {
    k.add("steel", box(-152, -136, Y - 8, Y + 2, s * 10, s * 11.4));
  }
  k.add("steelBright", cylZ(3, -12, 12, -147, Y - 2, 14));
  return k.build();
}

/** One 12 gauge shell, head at x = 0 and the crimp towards +X. */
export function shellPieces(): {
  hull: THREE.BufferGeometry;
  brass: THREE.BufferGeometry[];
} {
  const L = SG.SHELL_LEN;
  return {
    hull: latheX(
      [
        [13, 0],
        [13, 10.3],
        [L - 3, 10.3],
        [L - 0.6, 9.5],
        [L, 6.5],
        [L - 1.4, 0],
      ],
      0,
      0,
      28
    ),
    brass: [
      latheX(
        [
          [0, 0],
          [0, 10.9],
          [1.4, 11.1],
          [1.8, 10.55],
          [14, 10.55],
          [14, 0],
        ],
        0,
        0,
        28
      ),
      cylX(2.7, -0.25, 0.2, 0, 0, 14),
    ],
  };
}

export function shell(): PartGeo {
  const s = shellPieces();
  return new Kit().add("shellRed", s.hull).add("brass", s.brass).build();
}

/* ------------------------------------------------------------------ */
/* trigger group                                                       */
/* ------------------------------------------------------------------ */

export function triggerGroup(action: Action, bigRelease = false): PartGeo {
  const k = new Kit();
  const I = SG.REC_INNER - 0.2;
  k.add(
    "black",
    extrudeXY(rect(-205, -128, -44, -24, 2), -I, I, 0.6),
    // the housing's lower edge stands just proud of the receiver, a visible seam
    rbox(-205, -128, -46, -43.4, -I + 0.4, I - 0.4, 1.2, 2),
    // a rounded loop about 6 mm deep round a finger-sized opening, as on
    // 870 / 500 guards (the hole is listed against the outline's winding)
    extrudeXY(
      withHoles(
        poly(
          [
            [-206, -44],
            [-127, -44],
            [-127, -48],
            [-135, -57, 9],
            [-157, -74.5, 11],
            [-186, -74.5, 9],
            [-201, -61, 8],
            [-206, -48],
          ],
          3
        ),
        poly(
          [
            [-198, -46.5],
            [-195.5, -57, 4],
            [-184, -68.8, 6],
            [-159, -68.8, 6],
            [-144, -55.5, 4],
            [-136.5, -46.5],
          ],
          2.5
        )
      ),
      -5.6,
      5.6,
      2.2,
      3
    )
  );
  k.add(
    "steel",
    extrudeXY(
      poly(
        [
          [-152, -44],
          [-151, -52],
          [-154, -60, 3],
          [-160, -67, 1.5],
          [-164, -66, 1.5],
          [-160, -59, 3],
          [-157.5, -51],
          [-158, -44],
        ],
        2
      ),
      -3.4,
      3.4,
      0.8,
      2
    ),
    // hammer top, standing up out of the housing
    extrudeXY(
      poly(
        [
          [-198, -26],
          [-186, -26],
          [-184, -17],
          [-192, -14],
        ],
        1.5
      ),
      -4,
      4,
      0.6
    ),
    cylZ(2.2, -I, I, -194, -30, 10),
    cylZ(2.2, -I, I, -156, -38, 10)
  );
  if (action === "pump") {
    // action lock lever behind the trigger guard, left side
    k.add(
      "steel",
      extrudeXY(
        poly(
          [
            [-200, -46],
            [-191, -46],
            [-193, -59],
            [-199, -61],
          ],
          1.5
        ),
        -9.5,
        -6.5,
        0.5
      )
    );
  } else {
    // bolt release button on the right of the guard
    if (bigRelease) {
      k.add("black", rbox(-146, -124, -55, -45, 6.5, 12, 2));
    } else {
      k.add("steelBright", rbox(-140, -128, -52, -46, 6.5, 10, 1.4));
    }
  }
  return k.build();
}

export function triggerPin(): PartGeo {
  return new Kit()
    .add(
      "steel",
      cylZ(2.5, -SG.REC_HALF - 0.4, SG.REC_HALF + 0.4, -135, -34, 14)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* stocks                                                              */
/* ------------------------------------------------------------------ */

const P = (pts: (Pt | [number, number, number])[], r = 6) => poly(pts, r);

/** Rear face of each stock body (where its pad or butt plate starts). */
export const BUTT: Record<StockStyle, number> = {
  field: SG.BUTT_X,
  walnut: SG.BUTT_X - 3,
  sga: SG.BUTT_X + 1,
  leo: SG.BUTT_X,
  urbino: SG.BUTT_X + 38,
  hogue: SG.BUTT_X + 57,
  m4tele: -470,
  cruiser: -300,
  youth: SG.BUTT_X + 32,
  thumbhole: SG.BUTT_X,
  sporting: SG.BUTT_X,
  m4fixed: SG.BUTT_X,
};

/** Shorten a field-stock profile behind the wrist so its butt lands at `bx`. */
function lop(pts: Pt[], bx: number): Pt[] {
  const k = (bx + 300) / (SG.BUTT_X + 300);
  return pts.map(([x, y]) => [x < -300 ? -300 + (x + 300) * k : x, y] as Pt);
}

const X0 = SG.REC_X0 + 1;
const BX = SG.BUTT_X;
const FIELD_TOP: Pt[] = [
  [X0, 9],
  [X0 - 16, 2],
  [-288, -15],
  [BX, -38],
];
const FIELD_BOT: Pt[] = [
  [X0, -44],
  [-248, -53],
  [-274, -70],
  [-300, -90],
  [-340, -108],
  [BX, -176],
];
/** The sporting stock's top is let down where the adjustable comb sits. */
const SPORT_TOP: Pt[] = [
  [X0, 9],
  [X0 - 16, 2],
  [-290, -15],
  [-302, -30],
  [-454, -49],
  [-466, -36],
  [BX, -38],
];
const PG_BOT = (bx: number): Pt[] => [
  [X0, -44],
  [-246, -58],
  [-292, -84],
  [-330, -96],
  [bx, -142],
];

/** Buttstock profile for each style that has one. */
function stockSpec(style: StockStyle): StockSpec | null {
  const bx = BUTT[style];
  switch (style) {
    case "field":
      return {
        x0: X0,
        x1: bx,
        top: FIELD_TOP,
        bot: FIELD_BOT,
        wTop: [13.5, 15.5],
        wBot: [17, 20.5],
        swell: [-286, 2.2],
      };
    case "walnut":
      return {
        x0: X0,
        x1: bx,
        top: [
          [X0, 9],
          [X0 - 20, 0],
          [-292, -16],
          [bx, -42],
        ],
        bot: [
          [X0, -44],
          [-238, -52],
          [-262, -80],
          [-280, -103],
          [-300, -104],
          [-325, -112],
          [bx, -176],
        ],
        wTop: [12, 14],
        wBot: [15.5, 19.5],
        swell: [-282, 2],
      };
    case "youth":
    case "hogue":
      return {
        x0: X0,
        x1: bx,
        top: lop(FIELD_TOP, bx),
        bot: lop(FIELD_BOT, bx),
        wTop: style === "hogue" ? [15, 16.5] : [13.5, 15],
        wBot: style === "hogue" ? [18, 20] : [16.5, 19.5],
        swell: [-286, 2.2],
      };
    case "sporting":
      return {
        x0: X0,
        x1: bx,
        top: SPORT_TOP,
        bot: FIELD_BOT,
        wTop: [13.5, 15.5],
        wBot: [17, 20.5],
        swell: [-286, 2.2],
      };
    case "thumbhole":
      return {
        x0: X0,
        x1: bx,
        top: [
          [X0, 10],
          [X0 - 14, 5],
          [-300, -4],
          [bx, -28],
        ],
        bot: [
          [X0, -44],
          [-252, -64],
          [-276, -114],
          [-304, -113],
          [-340, -112],
          [bx, -170],
        ],
        wTop: [15, 16],
        wBot: [18, 21],
      };
    case "sga":
      return {
        x0: X0,
        x1: bx,
        top: [
          [X0, 12],
          [X0 - 18, 6],
          [-300, -2],
          [bx, -20],
        ],
        bot: [
          [X0, -44],
          [-236, -56],
          [-262, -74],
          [-290, -86],
          [-325, -92],
          [bx, -150],
        ],
        wTop: [14, 16],
        wBot: [16.5, 18.5],
      };
    case "urbino":
    case "m4fixed":
      return {
        x0: X0,
        x1: bx,
        top:
          style === "m4fixed"
            ? [
                [X0, 12],
                [X0 - 24, 4],
                [-300, 4],
                [bx, -4],
              ]
            : [
                [X0, 12],
                [X0 - 20, 6],
                [bx, -6],
              ],
        bot: PG_BOT(bx),
        wTop: style === "m4fixed" ? [15, 16.5] : [14, 15.5],
        wBot: style === "m4fixed" ? [17, 19.5] : [16, 17.5],
      };
    default:
      return null;
  }
}

/** AR-style receiver adapter and pistol grip shared by the telescoping kits. */
function adapterAndGrip(k: Kit, mat: MatKey) {
  k.add(
    "black",
    extrudeXY(
      P(
        [
          [X0, 10, 0],
          [-250, 6, 6],
          [-264, -6, 6],
          [-264, -30, 6],
          [-246, -46, 4],
          [X0, -46, 0],
        ],
        4
      ),
      -16,
      16,
      4,
      3
    )
  );
  // the grip sits close behind the trigger guard, where the hand falls
  k.add(mat, gripLoft([-238, -42], 82, 18, [17, 15], [13, 13.8]));
}

export function stock(style: StockStyle, mat: MatKey): PartGeo {
  const k = new Kit();
  const spec = stockSpec(style);

  if (spec) {
    let body = loft(stockStations(spec), 28);
    if (style === "thumbhole") {
      body = cut(body, extrudeXY(slot(-284, -56, 48, 19, 72), -30, 30));
    } else if (style === "urbino") {
      body = cut(
        body,
        extrudeXY(
          P(
            [
              [-324, -30],
              [spec.x1 + 26, -28],
              [spec.x1 + 26, -112],
              [-352, -82],
            ],
            8
          ),
          -30,
          30
        )
      );
    } else if (style === "sga") {
      body = cut(body, extrudeXY(slot(-470, -118, 18, 8, 25), -30, 30));
    }
    k.add(style === "hogue" ? "rubber" : mat, body);
  }

  if (style === "sga" || style === "urbino" || style === "m4fixed") {
    k.add(
      mat,
      gripLoft([-252, -58], 84, style === "sga" ? 8 : 12, [18, 15], [14, 14.6])
    );
  }

  if (
    style === "field" ||
    style === "youth" ||
    style === "hogue" ||
    style === "sporting" ||
    style === "thumbhole"
  ) {
    const bx = BUTT[style];
    const studX = -300 + (-440 + 300) * ((bx + 300) / (BX + 300));
    const yb = interp(smooth(spec?.bot ?? FIELD_BOT), studX);
    k.add(
      "steel",
      cylY(2.8, yb - 9, yb + 3, studX, 0, 10),
      cylY(4.5, yb - 1, yb + 0.6, studX, 0, 14)
    );
  }
  if (style === "walnut") {
    // pistol grip cap
    k.add("polymer", rbox(-301, -279, -106.5, -102, -14, 14, 2));
  }

  if (style === "sporting") {
    // adjustable comb raised on two posts above its pocket in the stock
    const lo: Pt[] = [
      [-302, -27],
      [-456, -46],
    ];
    const hi: Pt[] = [
      [-298, -9],
      [-460, -29],
    ];
    const st: Station[] = [];
    for (let i = 0; i <= 10; i++) {
      const x = -300 + (-458 + 300) * (i / 10);
      const yt = interp(hi, x);
      const yb = interp(lo, x);
      const end = i === 0 || i === 10 ? 0.92 : 1;
      st.push({
        c: [x, (yt + yb) / 2],
        dir: 90,
        a0: ((yt - yb) / 2) * end,
        a1: ((yt - yb) / 2) * end,
        b0: 13 * end,
        b1: 12 * end,
        n: 2.6,
      });
    }
    k.add(mat, loft(st, 24));
    for (const x of [-330, -430]) {
      const y0 = interp(SPORT_TOP, x);
      const y1 = interp(lo, x);
      k.add("steelBright", cylY(3.4, y0 - 2, y1 + 2, x, 0, 14));
    }
  }

  if (style === "cruiser") {
    // pistol grip only: a short neck off the receiver and the grip itself
    k.add(
      mat,
      extrudeXY(
        P([
          [X0, 9, 0],
          [X0 - 10, 6, 6],
          [-252, -18, 12],
          [-260, -40, 8],
          [X0, -44, 0],
        ]),
        -16,
        16,
        5,
        3
      ),
      gripLoft([-244, -30], 92, 24, [21, 17], [15, 15.5])
    );
    return k.build();
  }

  if (style === "leo" || style === "m4tele") {
    adapterAndGrip(k, mat);
  }

  if (style === "m4tele") {
    // skeletal three-position stock on a short tube
    k.add("black", cylX(15.4, -262, -430, -6, 0, 32));
    k.add(
      mat,
      extrudeXY(
        P(
          [
            [-330, 14, 4],
            [-470, 16, 4],
            [-470, 0],
            [-330, -2],
          ],
          3
        ),
        -17,
        17,
        5,
        3
      ),
      extrudeXY(
        P(
          [
            [-470, 16, 4],
            [-462, 16, 2],
            [-462, -112, 2],
            [-470, -116, 4],
          ],
          2
        ),
        -18,
        18,
        2.5,
        2
      ),
      // diagonal strut from the toe up to the tube
      extrudeXY(
        P(
          [
            [-464, -108],
            [-452, -112],
            [-368, -24],
            [-382, -18],
          ],
          2
        ),
        -9,
        9,
        3,
        3
      )
    );
    k.add("black", rbox(-352, -322, -30, -20, -6, 6, 2));
  }

  if (style === "leo") {
    // buffer tube and a CTR-style telescoping stock
    k.add(
      "black",
      cylX(15.4, -262, -446, -6, 0, 32),
      // stock lock lever under the tube
      rbox(-352, -322, -30, -20, -6, 6, 2)
    );
    k.add(
      mat,
      extrudeXY(
        P(
          [
            [-336, 14, 6],
            [BX, 14, 4],
            [BX, -112, 4],
            [-480, -116, 6],
            [-404, -28, 14],
            [-352, -24, 6],
            [-336, -16, 6],
          ],
          4
        ),
        -17,
        17,
        5,
        3
      )
    );
  }
  return k.build();
}

/** Recoil pad, butt plate or grip cap, shaped to the stock it ends. */
export function recoilPad(style: StockStyle): PartGeo {
  const k = new Kit();
  if (style === "leo" || style === "m4tele") {
    const x1 = style === "leo" ? BX + 1 : -469;
    const top = style === "leo" ? 15 : 17;
    const bot = style === "leo" ? -113 : -117;
    k.add(
      "rubber",
      extrudeXY(
        P(
          [
            [x1, top],
            [x1 - 21, top],
            [x1 - 23, top - 5],
            [x1 - 23, bot + 3],
            [x1 - 19, bot - 1],
            [x1, bot],
          ],
          3
        ),
        -18,
        18,
        4,
        3
      )
    );
    return k.build();
  }
  if (style === "cruiser") {
    // grip cap across the bottom of the grip, with a lanyard loop
    const d = ((-90 - 24) * Math.PI) / 180;
    const bx = -244 + Math.cos(d) * 92;
    const by = -30 + Math.sin(d) * 92;
    k.add(
      "rubber",
      tr(rotZ(rbox(-16, 16, -2.5, 1.5, -13, 13, 1.5), -24), bx, by, 0)
    );
    k.add("steel", tr(rotZ(cylZ(1.8, -6, 6, 0, -4.5, 10), -24), bx, by, 0));
    return k.build();
  }
  const spec = stockSpec(style);
  if (!spec) return k.build();
  const thick: Partial<Record<StockStyle, number>> = {
    walnut: 15,
    sga: 20,
    hogue: 26,
    thumbhole: 22,
    urbino: 20,
    m4fixed: 22,
  };
  const T = thick[style] ?? 24;
  const xb = spec.x1;
  const top = smooth(spec.top);
  const bot = smooth(spec.bot);
  const yt = interp(top, xb);
  const yb = interp(bot, xb);
  const at = (x: number, grow: number, wGrow = grow): Station => ({
    c: [x, (yt + yb) / 2 + 0.5],
    dir: 90,
    a0: ((yt - yb) / 2) * grow + 1,
    a1: ((yt - yb) / 2) * grow + 1,
    b0: spec.wBot[1] * wGrow,
    b1: spec.wTop[1] * wGrow,
    n: 2.8,
  });
  let x = xb - 0.5; // hairline gap between stock and pad
  if (style === "walnut" || style === "sga") {
    // white-line spacer on the walnut stock, length-of-pull spacer on the SGA
    const t = style === "walnut" ? 1.4 : 6;
    k.add(
      style === "walnut" ? "white" : "polymer",
      loft([at(x, 1), at(x - t, 1)], 28)
    );
    x -= t + 0.4;
  }
  k.add(
    "rubber",
    loft(
      [
        at(x, 1.0),
        at(x - 3, 1.03),
        at(x - T + 5, 1.03),
        at(x - T + 1.6, 0.99),
        at(x - T, 0.9, 0.85),
      ],
      28
    )
  );
  if (style === "field" || style === "youth" || style === "sporting") {
    // vented pad: recessed horizontal slots along the sides
    const hw = spec.wBot[1] * 1.03;
    for (let y = yb + 22; y < (yt + yb) / 2 + 14; y += 18) {
      for (const s of [1, -1]) {
        k.add(
          "polymer",
          box(x - T + 7, x - 6, y, y + 5, s * hw - 0.8, s * hw + 0.2)
        );
      }
    }
  }
  return k.build();
}

/** Where a sling's rear swivel sits on each stock (gun space [x, y]). */
export function slingRear(style: StockStyle): [number, number] {
  switch (style) {
    case "sga":
      return [-470, -118];
    case "leo":
      return [-478, -100];
    case "m4tele":
      return [-460, -100];
    case "urbino":
    case "m4fixed":
      return [BUTT[style] + 30, -132];
    case "cruiser":
      return [-282, -114];
    case "walnut":
      return [-440, -152];
    default: {
      const bx = BUTT[style];
      const x = -300 + (-440 + 300) * ((bx + 300) / (SG.BUTT_X + 300));
      return [x, -152];
    }
  }
}

/** Through-bolt into the receiver; `x0` is where its head sits. */
export function stockBolt(x0 = -330): PartGeo {
  return new Kit()
    .add(
      "steel",
      cylX(4, x0, SG.REC_X0 + 6, -30, 0, 16),
      cylX(9, x0 - 8, x0, -30, 0, 20),
      cylX(7.4, x0 - 16, x0 - 8, -30, 0, 6)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* sights and rails (local frames noted per builder)                   */
/* ------------------------------------------------------------------ */

/** Front sights: local x = 0 at the sight, y in gun space over a plain barrel. */
export function frontSight(
  kind: "bead" | "ghost" | "rifle" | "bigdot"
): PartGeo {
  const k = new Kit();
  if (kind === "bigdot") {
    // oversized white dot with a tritium centre on a steel post
    k.add(
      "steel",
      cylY(1.6, 10.2, 13.6, 0, 0, 10),
      rbox(-3, 3, 10.2, 12.4, -3, 3, 1)
    );
    k.add("white", sphere(3.6, 0, 17, 0, 16));
    k.add("tritium", cylX(1.5, -3.9, -3.2, 17, 0, 12));
    return k.build();
  }
  if (kind === "bead") {
    k.add("brass", sphere(2.4, 0, 13.4, 0, 14), cylY(1.1, 10.4, 12, 0, 0, 8));
    return k.build();
  }
  if (kind === "ghost") {
    k.add(
      "steel",
      // saddle base brazed to the barrel
      cut(rbox(-20, 16, 8, 15.5, -7.5, 7.5, 1.8), cylX(11, -30, 30, 0, 0, 28)),
      bothSides(
        extrudeXY(
          P(
            [
              [-18, 14],
              [12, 14],
              [12, 29, 2],
              [6, 32, 2],
              [-6, 24, 6],
              [-18, 17],
            ],
            2
          ),
          5,
          7.2,
          0.4
        )
      ),
      extrudeXY(
        P(
          [
            [-7, 14],
            [5, 14],
            [3, 29.5, 1],
            [-1.5, 29.5, 1],
          ],
          0
        ),
        -1.5,
        1.5,
        0.3
      )
    );
    k.add("tritium", cylX(1.3, 1.6, 3.4, 27.5, 0, 10));
    return k.build();
  }
  k.add(
    "steel",
    cut(rbox(-26, 8, 8, 15, -6, 6, 1.6), cylX(11, -30, 30, 0, 0, 28)),
    extrudeXY(
      P(
        [
          [-24, 13],
          [7, 13],
          [7, 22, 1],
          [2, 25.6, 2],
          [-4, 25.6, 2],
        ],
        2
      ),
      -3.2,
      3.2,
      0.8
    )
  );
  k.add("brass", sphere(1.5, 2, 26.6, 0, 12));
  return k.build();
}

/** Ghost-ring rear sight on the receiver (gun space). */
export function ghostRear(): PartGeo {
  const T = SG.REC_TOP;
  const k = new Kit();
  k.add(
    "steel",
    rbox(-196, -164, T - 4, T + 5, -11, 11, 1.8),
    bothSides(
      extrudeXY(
        P(
          [
            [-194, T + 4],
            [-168, T + 4],
            [-166, T + 18, 3],
            [-173, T + 24, 3],
            [-183, T + 24, 3],
            [-192, T + 14, 6],
          ],
          2
        ),
        8,
        10.6,
        0.5
      )
    ),
    box(-185, -175, T + 4, T + 7, -8, 8),
    // aperture post and ring, with windage screw
    box(-182, -178, T + 6, T + 8.5, -1.6, 1.6),
    tubeX(6, 2.3, -181.2, -178.8, T + 13, 0, 24),
    cylZ(1.6, -10.6, 10.6, -184, T + 9, 10)
  );
  return k.build();
}

/** Rifle rear sight: local x = 0 at the leaf, y in gun space. */
export function rifleRear(): PartGeo {
  const k = new Kit();
  k.add(
    "steel",
    cut(rbox(-14, 14, 9, 15, -7, 7, 1.6), cylX(12.4, -30, 30, 0, 0, 28)),
    extrudeZY(
      P(
        [
          [-10, 14],
          [10, 14],
          [10, 25, 1],
          [2.4, 25],
          [0, 22],
          [-2.4, 25],
          [-10, 25, 1],
        ],
        0
      ),
      -1.6,
      1.6,
      0.3
    ),
    cylY(1.8, 14, 21, -6, 0, 10)
  );
  k.add(
    "white",
    box(1.62, 1.8, 22.8, 23.6, -5, -3),
    box(1.62, 1.8, 22.8, 23.6, 3, 5)
  );
  return k.build();
}

/** Receiver-top Picatinny rail (gun space). */
export function opticRail(): PartGeo {
  const { RAIL_X0: x0, RAIL_X1: x1, RAIL_TOP, REC_TOP } = SG;
  const k = new Kit().add(
    "black",
    picatinny(x0, x1, RAIL_TOP, {
      phase: SG.RAIL_PHASE,
      neck: RAIL_TOP - REC_TOP + 0.5,
    }),
    rbox(x0 - 2, x1 + 2, REC_TOP - 4, REC_TOP + 2, -9.5, 9.5, 1)
  );
  for (const x of [x0 + 10, (x0 + x1) / 2, x1 - 10]) {
    k.add("steel", cylY(2.6, RAIL_TOP - 5.2, RAIL_TOP - 4.6, x, 0, 10));
  }
  return k.build();
}

/** XS ShotRail: receiver rail carrying a ghost ring at its rear (gun space). */
export function shotRail(): PartGeo {
  const k = new Kit();
  for (const piece of [...ghostRear(), ...opticRail()])
    k.add(piece.mat, piece.geo.clone());
  return k.build();
}

/** Full-length receiver rail, from the tang to the front of the receiver. */
export const FULL_RAIL = { x0: -195, x1: -10 };
export function fullRail(): PartGeo {
  const { RAIL_TOP, REC_TOP } = SG;
  const { x0, x1 } = FULL_RAIL;
  const k = new Kit().add(
    "black",
    picatinny(x0, x1, RAIL_TOP, {
      phase: SG.RAIL_PHASE,
      neck: RAIL_TOP - REC_TOP + 0.5,
    }),
    rbox(x0 - 2, x1 + 2, REC_TOP - 4, REC_TOP + 2, -9.5, 9.5, 1)
  );
  for (const x of [x0 + 12, -140, -70, x1 - 12]) {
    k.add("steel", cylY(2.6, RAIL_TOP - 5.2, RAIL_TOP - 4.6, x, 0, 10));
  }
  return k.build();
}

/** Low plate for an Aimpoint Micro-footprint dot, screwed to the receiver top. */
export const PLATE = { x: -100, top: SG.REC_TOP + 3.6 };
export function microPlate(): PartGeo {
  const k = new Kit().add(
    "black",
    rbox(PLATE.x - 30, PLATE.x + 30, SG.REC_TOP - 4, PLATE.top, -11, 11, 1.5)
  );
  for (const x of [PLATE.x - 22, PLATE.x + 22]) {
    k.add("steel", cylY(2.8, PLATE.top - 0.4, PLATE.top + 0.3, x, 0, 12));
  }
  // recoil lug the dot's base keys into
  k.add(
    "black",
    box(PLATE.x - 3, PLATE.x + 3, PLATE.top, PLATE.top + 1.6, -8, 8)
  );
  return k.build();
}

/** Short M-LOK Picatinny section: mounting face y = 0, centred on x = 0. */
export const MLOK_RAIL_H = 7.2;
export function mlokRail(): PartGeo {
  return new Kit()
    .add(
      "black",
      picatinny(-26, 26, MLOK_RAIL_H, { phase: 0, neck: MLOK_RAIL_H })
    )
    .add("steel", cylY(2.4, 3.6, 4.2, -16, 0, 8), cylY(2.4, 3.6, 4.2, 16, 0, 8))
    .build();
}

/* ------------------------------------------------------------------ */
/* shell carriers (gun space, left side of the receiver)               */
/* ------------------------------------------------------------------ */

const CARRIER_X = [-172, -150, -128, -106, -84, -62];
const CARRIER_Z = -SG.REC_HALF - 15.5;
const CARRIER_HEAD_Y = -46;
export type CarrierKind = "sureshell" | "card" | "tacstar";
const carrierXs = (n: number) =>
  n >= 6 ? CARRIER_X : CARRIER_X.slice(1, 1 + n);

export function shellCarrier(kind: CarrierKind, n = 6): PartGeo {
  const k = new Kit();
  const Z0 = -SG.REC_HALF;
  const xs = carrierXs(n);
  const xa = xs[0] - 14;
  const xb = xs[xs.length - 1] + 14;
  if (kind === "sureshell") {
    k.add(
      "black",
      // back plate bolted through the receiver pins
      rbox(xa, xb, -40, 18, Z0 - 3.2, Z0 + 0.2, 1.2),
      // two front retaining bars with a divider between each shell
      rbox(xa, xb, -28, -18, Z0 - 28, Z0 - 25, 1),
      rbox(xa, xb, -2, 6, Z0 - 28, Z0 - 25, 1)
    );
    for (let i = 0; i <= xs.length; i++) {
      const x = xs[0] - 11 + i * 22;
      k.add("black", box(x - 1.2, x + 1.2, -28, 6, Z0 - 27, Z0 - 2.6));
    }
    k.add(
      "steel",
      cylZ(3.2, Z0 - 4.4, Z0 - 2.8, -135, -34, 14),
      cylZ(3.2, Z0 - 4.4, Z0 - 2.8, -50, -30, 14)
    );
    return k.build();
  }
  if (kind === "tacstar") {
    // moulded polymer saddle: a solid block with a cup for each shell
    const cups: THREE.BufferGeometry[] = xs.map((x) =>
      cylY(10.8, -50, 30, x, 0, 24).translate(0, 0, CARRIER_Z)
    );
    const block = rbox(xa, xb, -34, 10, Z0 - 26, Z0 + 0.2, 3, 2);
    k.add("polymer", cut(block, merge(cups)));
    k.add("polymer", rbox(xa, xb, -40, 16, Z0 - 4, Z0 + 0.2, 2));
    k.add(
      "steel",
      cylZ(3.6, Z0 - 6, Z0 - 3.8, -135, -34, 14),
      cylZ(3.6, Z0 - 6, Z0 - 3.8, -50, -30, 14)
    );
    return k.build();
  }
  // hook-and-loop panel on the receiver and a card of elastic loops
  k.add("polymer", box(-184, -50, -36, 14, Z0 - 0.8, Z0 + 0.2));
  k.add("furniture", rbox(-186, -48, -38, 16, Z0 - 4.6, Z0 - 0.8, 1.2));
  for (const y of [-26, -4]) {
    const pts: Pt[] = [];
    // elastic band arching over each shell
    for (let i = 0; i < CARRIER_X.length; i++) {
      const cx = CARRIER_X[i];
      for (let a = 180; a >= 0; a -= 30) {
        const r = 10.9;
        pts.push([
          cx + Math.cos((a * Math.PI) / 180) * r,
          CARRIER_Z - Math.sin((a * Math.PI) / 180) * r,
        ]);
      }
    }
    pts.push([-48, Z0 - 4.6], [-186, Z0 - 4.6]);
    k.add("rubber", extrudeXZ(poly(pts, 0), y, y + 9));
  }
  return k.build();
}

export function carrierShells(n = 6): PartGeo {
  const k = new Kit();
  for (const x of carrierXs(n)) {
    const s = shellPieces();
    // stand the shell brass-down
    const place = (g: THREE.BufferGeometry) =>
      tr(rotZ(g, 90), x, CARRIER_HEAD_Y, CARRIER_Z);
    k.add("shellRed", place(s.hull));
    k.add("brass", s.brass.map(place));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* sling (gun space)                                                   */
/* ------------------------------------------------------------------ */

export type SlingKind = "ms1" | "vickers" | "leather";

/** Strap hanging from the front swivel `f` to the rear swivel `r` ([x, y]). */
export function sling(kind: SlingKind, f: Pt, r: Pt): PartGeo {
  const k = new Kit();
  const strap: MatKey = kind === "leather" ? "bakelite" : "polymer";
  const w = kind === "leather" ? 17 : 15.5;
  // a longer sling hangs lower
  const sag = Math.min(110, Math.hypot(r[0] - f[0], r[1] - f[1]) * 0.12);
  const N = 28;
  const at = (t: number): Pt => {
    const x = f[0] + (r[0] - f[0]) * t;
    const y = f[1] + (r[1] - f[1]) * t - sag * 4 * t * (1 - t);
    return [x, y];
  };
  const pieces: THREE.BufferGeometry[] = [];
  for (let i = 0; i < N; i++) {
    const a = at(i / N);
    const b = at((i + 1) / N);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    // the strap hangs edge-down, its flat face turned to the side
    const g = box(-len / 2 - 0.6, len / 2 + 0.6, -w, w, -1.3, 1.3);
    rotZ(g, ang);
    tr(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
    pieces.push(g);
  }
  k.add(strap, pieces);
  // swivels at both ends
  for (const p of [f, r]) {
    k.add(
      "steel",
      rbox(p[0] - 3, p[0] + 3, p[1] - 5, p[1] + 5, -4.5, 4.5, 1.5)
    );
  }
  // adjuster: slider on the MS1, pull tab on the Vickers, buckle on leather
  const m = at(0.62);
  const n = at(0.66);
  const ang = (Math.atan2(n[1] - m[1], n[0] - m[0]) * 180) / Math.PI;
  const band = (x0: number, x1: number, mat: MatKey, grow = 2) =>
    k.add(
      mat,
      tr(
        rotZ(rbox(x0, x1, -w - grow, w + grow, -3, 3, 1.2), ang),
        m[0],
        m[1],
        0
      )
    );
  if (kind === "ms1") band(-14, 14, "black");
  else if (kind === "vickers") {
    band(-10, 10, "black");
    k.add(
      "redAnodized",
      tr(rotZ(rbox(10, 34, -8, 8, -1.8, 1.8, 1), ang), m[0], m[1], 0)
    );
  } else band(-9, 9, "brass", 1.5);
  return k.build();
}
