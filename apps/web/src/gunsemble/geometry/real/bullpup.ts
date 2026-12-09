/**
 * Bullpup: the polymer body is one moulded shell instead of slab sides with
 * stuck-on strips. Same outline, cut-outs and mounting faces as the plain
 * model (ejection port, sling slot, magazine well, charging-handle run), but
 * the sides are drawn in slightly, the upper half steps in along a moulding
 * line, the edges are radiused, the two sections are filleted together and
 * the panels are moulded recesses. The grip has an oval section with its
 * rubber panels as a skin that follows the surface.
 */

import { BP, type GripStyle } from "../bullpup";
import {
  cylY,
  extrudeXY,
  type PartGeo,
  poly,
  rbox,
  rotZ,
  type THREE,
  tr,
  tubeX,
} from "../kit";
import { lerp, outline, part, sm } from "./core";
import * as S from "./sdf";

/** Bottom line of the rear section at x. */
function rearBottom(x: number): number {
  const P = [
    [-216, -92],
    [-150, -84],
    [-82, -72],
    [-70, -68],
    [10, -66],
  ];
  if (x <= P[0][0]) return P[0][1];
  for (let i = 1; i < P.length; i++)
    if (x <= P[i][0])
      return lerp(
        P[i - 1][1],
        P[i][1],
        (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])
      );
  return P[P.length - 1][1];
}

/** Raise the surface of s by d inside a prism (soft edge k). */
function raise(s: S.Sdf, prism: S.Sdf, d: number, k = 0): S.Sdf {
  const grown: S.Sdf = {
    f: (x, y, z) => s.f(x, y, z) - d,
    b: [s.b[0] - d, s.b[1] - d, s.b[2] - d, s.b[3] + d, s.b[4] + d, s.b[5] + d],
  };
  return S.union(s, S.inter(grown, prism, k));
}

/** Rounded-rectangle prism in the xy plane, half thickness w, face edges rounded by r. */
function rectPrism(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  rc: number,
  w: number,
  r = 0
): S.Sdf {
  return S.extrude(
    outline(
      [
        [x0, y0, rc],
        [x1, y0, rc],
        [x1, y1, rc],
        [x0, y1, rc],
      ],
      0,
      0.3
    ),
    w,
    r
  );
}

/** Only |z| >= z0 (both sides) of a prism: recesses that go a set depth into a side. */
function sides(prism: S.Sdf, z0: number): S.Sdf {
  return S.union(
    S.inter(prism, S.plane(0, 0, -1, -z0)),
    S.inter(prism, S.plane(0, 0, 1, -z0))
  );
}

export function realBody(): PartGeo {
  const t = BP.BODY_TOP;
  const e = BP.BODY_REAR;
  const r = BP.HALF_REAR;
  const n = BP.HALF_FRONT;
  const step = (y: number) => sm((y + 11.4) / 1.4);
  // rear section (butt, action and magazine well housing)
  const oR = outline(
    [
      [e, t, 0],
      [44, t, 6],
      [14, -40, 4],
      [10, -66, 3],
      [-70, -68, 3],
      [-82, -72, 8],
      [-150, -84, 14],
      [e, -92, 0],
    ],
    4,
    0.45
  );
  const wR = (x: number, y: number) => {
    const yb = rearBottom(Math.min(x, 10));
    const ym = (t + yb) / 2;
    const hh = (t - yb) / 2;
    const u = (y - ym) / hh;
    return r - 1.2 * Math.min(1, u * u) - 0.9 * step(y);
  };
  let rear = S.extrude(oR, wR, 6.5);
  const padS = outline(
    [
      [-204, 20, 5],
      [-118, 20, 5],
      [-110, 6, 5],
      [-118, -4, 5],
      [-204, -4, 5],
    ],
    0,
    0.3
  );
  rear = raise(rear, sides(S.extrude(padS, 40, 0), 14), 1.1, 0.8);
  // front section (barrel housing ahead of the grip)
  const oF = outline(
    [
      [-10, t, 0],
      [166, t, 4],
      [172, 14, 4],
      [172, -30, 4],
      [164, -34, 2],
      [60, -36, 0],
      [-10, -40, 0],
    ],
    3,
    0.45
  );
  const wF = (_x: number, y: number) => {
    const u = (y + 6) / 31;
    return n - 0.9 * Math.min(1, u * u) - 0.7 * step(y);
  };
  const front = S.extrude(oF, wF, 5.5);
  // moulded lips: around the ejection port and the magazine well mouth
  const portLip = rectPrism(-87, -1, -12, 21, 5, r + 0.9, 1.6);
  const wellLip = rectPrism(-70, 10, -74, -60, 3, r - 3, 2.2);
  let body = S.blend(4, rear, front);
  body = S.blend(1.6, body, portLip);
  body = S.blend(3, body, wellLip);
  // cut-outs: ejection port, sling slot, magazine well, charging-handle
  // channel and slot, butt panel recess
  const port = S.extrude(
    outline(
      [
        [-82, -7, 2],
        [-6, -7, 2],
        [-6, 16, 2],
        [-82, 16, 2],
      ],
      0,
      0.3
    ),
    40,
    0
  );
  const slotPts: number[][] = [];
  for (let k = 0; k <= 16; k++) {
    const a = Math.PI / 2 + (k / 16) * Math.PI;
    slotPts.push([-174.5 + 3.5 * Math.cos(a), -73 + 3.5 * Math.sin(a)]);
  }
  for (let k = 0; k <= 16; k++) {
    const a = -Math.PI / 2 + (k / 16) * Math.PI;
    slotPts.push([-157.5 + 3.5 * Math.cos(a), -73 + 3.5 * Math.sin(a)]);
  }
  const sling = S.extrude(outline(slotPts, 0, 0.3), 40, 0);
  const well = S.box(-64, 4, -110, -16, -12.8, 12.8, 1.5);
  const chan = sides(rectPrism(52, 165, 8, 19, 5.4, 40, 0), n - 2.6);
  const chSlot = sides(rectPrism(60, 160, 11, 16, 2.4, 40, 0), 13);
  const panel = sides(rectPrism(-190, -118, -66, -28, 5, 40, 0), r - 1.3);
  body = S.sub(body, 1.2, port, sling);
  body = S.sub(body, 2.6, well);
  body = S.sub(body, 0.8, chan, chSlot, panel);
  // rubber cheek pads: raised 1.1 mm over the sides of the upper butt; the
  // same mesh is split into rubber there
  const P = part().split("rubber", "furniture", body, 1.15, null, (x, y, z) =>
    Math.max(padS.d(x, y) - 0.6, 14 - Math.abs(z))
  );
  // magazine release guards and the barrel bushing at the front face
  P.kit(
    "furniture",
    rbox(-90, -66, -80, -70, 11.5, 15, 1.4),
    rbox(-90, -66, -80, -70, -15, -11.5, 1.4)
  );
  P.kit("polymer", tubeX(16.5, 13.4, 170, 172.5, 0, 0, 28));
  return P.out();
}

/**
 * Grip: same side profile, rake and anchor as the plain one, but an oval
 * section (narrower at the front strap, full at the palm) with the rubber
 * panels as a skin that follows the surface. Base, pin and guards as before.
 */
export function realGrip(style: GripStyle): PartGeo {
  const slim = style === "slim";
  const r = slim ? 9 : style === "conventional" ? 16 : 12;
  const n = slim ? 12 : 15;
  const a =
    style === "conventional"
      ? [
          [17, 6],
          [18, -24],
          [22.5, -32],
          [18, -40],
          [16.5, -106],
        ]
      : slim
        ? [
            [15, 6],
            [15.5, -60],
            [14, -104],
          ]
        : [
            [17, 6],
            [18.5, -34],
            [16, -72],
            [14, -106],
          ];
  const i = slim
    ? [
        [-19, -110],
        [-21, -56],
        [-19, 6],
      ]
    : [
        [-22, -114],
        [-26, -80],
        [-27, -40],
        [-22, 6],
      ];
  const pts = a.concat([[8, -112]], i);
  const side = outline(
    pts.map((p) => [p[0], p[1], 5]),
    5,
    0.3
  );
  const xmin = Math.min(...pts.map((p) => p[0]));
  const xmax = Math.max(...pts.map((p) => p[0]));
  const wf = (x: number, y: number) => {
    const back = sm((xmax - x) / (xmax - xmin));
    const swell = Math.exp(-((y + 52) * (y + 52)) / 700) * sm(back * 1.5 - 0.2);
    return n * (0.8 + 0.2 * back) * (1 + 0.05 * swell);
  };
  const rf = (x: number, y: number) => Math.min(wf(x, y) * 0.86, 10);
  let body = S.extrude(side, wf, rf);
  const place = (g: THREE.BufferGeometry) =>
    tr(rotZ(g, -r), 90, BP.GRIP_TOP, 0);
  const l = slim
    ? [
        [10, -14],
        [10.5, -60],
        [9, -96],
        [-15, -98],
        [-17, -56],
        [-15, -14],
      ]
    : [
        [12, -14],
        [13, -42],
        [11, -74],
        [9, -98],
        [-18, -100],
        [-21, -78],
        [-22, -40],
        [-18, -14],
      ];
  const lS = outline(
    l.map((p) => [p[0], p[1], 6]),
    6,
    0.3
  );
  body = raise(body, sides(S.extrude(lS, 40, 0), n * 0.45), 0.9, 0.7);
  const P = part().split(
    "rubber",
    "furniture",
    body,
    0.9,
    null,
    (x, y, z) => Math.max(lS.d(x, y) - 0.5, n * 0.45 - Math.abs(z)),
    place
  );
  P.kit(
    "furniture",
    place(
      extrudeXY(
        poly(
          [
            [slim ? -21 : -25, -104],
            [slim ? 16 : 18, -100],
            [slim ? 17 : 19.5, -110],
            [8, -116],
            [slim ? -20 : -23.5, -117],
          ],
          3
        ),
        -n - 0.8,
        n + 0.8,
        3,
        3
      )
    )
  );
  P.kit("steel", place(cylY(4, -114, -110, -4, 0, 12)));
  if (style === "full")
    P.kit(
      "furniture",
      extrudeXY(
        poly(
          [
            [150, -28],
            [174, -28],
            [171, -48],
            [164, -120],
            [156, -140],
            [140, -152],
            [108, -158],
            [78, -154],
            [76, -140],
            [86, -139],
            [108, -143],
            [133, -139],
            [146, -128],
            [153, -112],
            [160, -48],
            [158, -28],
          ],
          4
        ),
        -8,
        8,
        3.4,
        3
      ),
      extrudeXY(
        poly(
          [
            [80, -153],
            [140, -151],
            [151, -143],
            [140, -142],
            [86, -146],
          ],
          3
        ),
        -10.5,
        10.5,
        4,
        3
      )
    );
  else {
    const c = slim ? 5 : 6.5;
    P.kit(
      "furniture",
      extrudeXY(
        poly(
          [
            [142, -28],
            [155, -28],
            [155, -60],
            [145, -73],
            [100, -76],
            [97, -64],
            [104, -63],
            [136, -62],
            [142, -56],
          ],
          3
        ),
        -c,
        c,
        Math.min(c - 0.6, 3),
        3
      )
    );
  }
  return P.out();
}
