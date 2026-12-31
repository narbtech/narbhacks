// Gunsemble photoreal pass, S&W CSX (item 12615): S&W's slide, barrel and sights at their own size, traced from S&W's
// photographs of the gun (the left one read as px = 899.1 - 6.712x, py = 265.8 - 6.712y, the right one as
// px = 181.1 + 6.73x, py = 250.0 - 6.73y: the scale from S&W's 6.10 in over each silhouette; the bore where the crown
// stands proud of the nose in both; x from the rear face's line at the top, which leans back 0.25 mm per mm toward its
// foot in both). The three-quarter ones for the section, the nose with its chin round the guide rod and the rear; the
// E-Series' top one (same slide, 7.92 px/mm) for the widths and the strip of grooves on the top. Lettering as S&W cuts
// it: "CSX" on the left as outlines, "9mm Luger" on the hood; S&W's roundel, the warning and the maker's lines are not
// drawn.
var GSX_CSX = {
  ids: { "smith-wesson-csx-9mm": "csx" },
  // the section: the top flat zf each side, bevels down to ys at the sides, their edge with the side round es (the side
  // photographs magnified: outside the panels the dark band fades from 6.8 down to 5.0, its middle at 5.8; inside them
  // the panel's floor meets that round in a sharp edge at 6.4: a round of 2.4, so es 0.81, gsxSdRmax measuring from each
  // face and the faces turning 48.6 degrees, 2.4 (1 - cos 48.6); the top one: the flat 14.6 wide, the slide 23.0); the
  // rear face leaning back toward its foot, its top edge round rt (both outlines: 2.3 mm short of the face's line at the
  // top) and its corners in plan rr (the rear three-quarter one); the nose's top edge round nt
  N: 130.6, top: 9.8, bot: -10.7, hw: 11.5, lean: 0.25, ys: 6.1, zf: 7.3, er: 0.35, es: 0.81, rr: 2.5, rt: 3.0, br: 0.4, nt: 0.5, rib: null,
  // the shallow panel let into each side between the serrations (both side photographs magnified: its floor darkening
  // over 1.6 mm along the foot into a sharp line at -6.6, where the side under it is lit again; its ends leaning forward
  // 0.24 mm per mm up, faint over the floor, the lower corners round 3.0; the bevel's edge 0.4 to 0.8 higher inside it
  // than outside, so let in, not standing proud): the outline at y5, the left one from 28.15, the right one from 34.35
  // (the extractor's face let in with it, its shade changing there), both to 99.7; the floor d in, its edge round rf into
  // the walls (the 1.6 mm band); open over the top into the bevels' round. The warning on the right is cut under it (not
  // drawn)
  pan: { yb: -6.62, ln: 0.24, y5: -5, x: [[28.15, 99.7], [34.35, 99.7]], rc: 3.0, d: 0.45, rf: 3.1 },
  // the nose's chamfers from the side's edge: along x0 + k*y (the left photograph's dark band, 125.0 at y 4 and 121.7 at
  // -9.4, leaning as the serrations do), a degrees off the side toward the front face, their edge with the side round r
  ch: { x0: 123.6, k: 0.25, a: 22, r: 1.0 },
  // the chin round the guide rod under the nose, inside the frame's dust cover (the left three-quarter photograph: the
  // rod's flat end in a lobe of the front face 12 to 14 mm under the bore; the side ones: hidden by the frame)
  chin: { x0: 119.0, hw: 5.2, bot: -17.2, r: 2.4 }, rod: [-13.0, 2.45],
  // the serrations (gsxBgFlutes; the dark creases at the rear walls read on both side photographs at y 5): seven at the
  // rear, five at the front, all leaning forward 0.265 mm per mm up, upright under yk; each a scoop with a half round at
  // both ends (rnd; magnified: the tops at 6.3, in the bevel's round, so drawn from yt over it, the feet at -8.75), its
  // floor falling straight from the crest ahead to its rear wall (lin; the lands read evenly lit), the wall drawn out
  // 15 degrees (dft), its crest all but sharp (kc) so the mesher snaps it (rounds of 0.3 at the slide's 0.25 mm cells
  // are left to the smooth mesh and came out toothed)
  fl: { d: 0.8, u1: 0, e: 0.8, rf: 1.6, Ll: 3.36, yl: -10.0, lin: 1, rnd: 1, yt: 6.7, dft: 0.27, kc: 0.12,
    rear: { x5: [4.36, 7.86, 11.26, 14.66, 18.06, 21.45, 24.84], sl: 0.265, yk: -7.2, yb: [-8.75, 0], r: 1.6 },
    front: { x5: [105.57, 108.92, 112.25, 115.56, 118.88], sl: 0.265, yk: -7.2, yb: [-8.75, 0], r: 1.6 } },
  // the port: through the right side from x0 to x1 above y (corners rr behind, rf ahead), its rear wall curving back
  // over rtr to xr at the bevel (the right photograph: a dark curve from 54.4 at y 1.5 up to 51.0 at the bevel), over the
  // top; across the top to the left bevel, down to ly there (the bevel's height at lz; the left photograph's outline
  // over the port, falling 0.9 mm from 56.5 to 83.3, is the barrel's hood standing over that wall), its rear edge
  // running from xr at the right bevel to lx at the left one, the corner there round lr in plan
  port: { x0: 54.4, x1: 83.6, y: -2.67, rr: 1.0, rf: 1.7, xr: 51.0, rtr: 3.4, ly: 8.45, lz: -8.8, lx: 56.5, lr: 3.5, xf: 83.45 },
  room: [53.2, 84.0, 7.6],
  // the extractor (the right photograph: a pill 5.1 tall from 22.9 to the port, round at its rear end) and its pin in an
  // oblong pocket in the right bevel (35.6 to 39.8); magnified, a dark band 1.0 mm wide along the slot's top edge and
  // along the bar's foot, the faces turned down from the light: the slot's edge round ek, the bar's er, the gap between
  ext: { x0: 22.9, x1: 54.4, y0: -3.57, y1: 1.49, t: 1.6, gap: 0.12, ek: 0.9, er: 0.8 },
  pin: { x0: 35.6, x1: 39.8, z: 9.25, w: 0.75, y: 7.0, r: 0.55, h: 7.9 },
  // the dovetails (under the sights' feet: the rear one 2.85 to 14.2 at the top, the front one 118.6 to 128.6)
  rd: [8.5, 8.2, 8.2, 0.577], fd: [123.6, 7.0, 8.4, 0.577],
  // the strip of grooves along the top (the E-Series' top photograph: six, 1.11 apart, from the port's front wall to
  // the front sight; the three-quarter ones: the same from the rear sight to the port)
  tg: null, tgr: { z: [-2.78, -1.67, -0.56, 0.56, 1.67, 2.78], r: 0.42, d: 0.3, runs: [[15.0, 54.4], [83.4, 117.4]] },
  // the notches in the left foot (the left photograph): the slide stop's, a ramp up from the foot at 86.55 to a round
  // top at -7.5, its rear wall upright at 77.3; and the half-moon (a round, centre and radius) for taking the stop out
  sn: { pts: [[86.55, -11.2, 0], [86.55, -10.73, 0.3], [84.76, -9.83, 1.0], [82.53, -9.24, 1.0], [81.49, -8.64, 0.8], [80.3, -7.67, 0.8],
    [79.4, -7.52, 0.8], [78.21, -7.75, 0.6], [77.54, -8.49, 0.3], [77.3, -10.73, 0.2], [77.3, -11.2, 0]], d: 2.4 },
  hm: { c: [69.4, -12.17], r: 2.44, d: 1.6 },
  // the barrel (3.1 in): its rear face at the breech, the hood to the port's front wall, its top under the slide's and
  // falling toward the front (the right photograph's outline in the port: 9.36 to 8.62), the right face from lo up to sy,
  // bevels to the top flat tw each side (the E-Series' top photograph: 9.3 wide); the crown 0.35 proud of the nose; the
  // hood's right rear corner cut for the extractor's claw
  bbl: { x0: 53.5, x1: 83.45, t0: 9.35, t1: 8.65, hw: 7.3, lo: -3.5, sy: 7.2, tw: 4.67, ch: 6.4, tube: 6.0, crown: -0.35, bore: 4.5,
    lug: [58.0, 74.0, -13.0, -5.0, 4.3], wh: null, xr: [55.6, 2.1, 5.6] },
  // "9mm Luger" on the hood's right face, reading rear to front (the right photograph: 57.94 to 81.86, cap 3.49 on its
  // foot at 1.93; S&W's face, as on the Shield EZ's hood: GSX_EZFH)
  hood: { h: 3.49, x0: 57.94, x1: 81.86, y: 1.93 },
  // the rear sight (the left photograph's outline): its front face leaning back from 14.17 to 12.98 at the top, the top
  // rising to 15.0 toward the rear, the rear face leaning as the slide's; 14.0 wide; a square notch; two white dots on
  // the rear face beside it; fine level serrations across the rear face
  rs: { prof: [[2.6, 8.6, 0], [2.85, 9.8, 0], [3.88, 14.72, 0.3], [4.33, 15.02, 0.3], [12.98, 14.57, 0.35], [14.17, 9.8, 0], [14.3, 8.6, 0]],
    hw: 7.0, notch: [1.7, 12.6], dots: [[3.45, 13.35, 0.78]], lean: 0.21 },
  // the front sight: a block on the dovetail's foot up to 11.0, the blade over it to 13.45, its front face leaning back
  // and its rear face leaning forward 0.3 per mm up, a white dot on the rear face
  fs: { prof: [[118.6, 8.6, 0], [118.6, 10.25, 0], [119.5, 13.2, 0.3], [119.8, 13.45, 0.3], [127.7, 13.45, 0.5], [128.0, 13.08, 0.3], [128.6, 10.25, 0], [128.6, 8.6, 0]],
    hw: 1.6, base: [4.2, 11.0], dot: [12.25, 0.72] },
  // "CSX" on the left side: each letter's outline as S&W cuts it (the left photograph at 11 times, the strokes' middles),
  // the line w wide
  side: { w: 0.3, L: [
    [[87.17, 3.75], [90.6, 3.75], [91.05, 3.61], [91.34, 3.28], [91.57, 2.73], [92.16, -0.03], [92.12, -0.6], [91.88, -0.95], [91.57, -1.04], [88.14, -1.04], [87.99, -0.03], [90.82, -0.03], [90.3, 2.43], [90.21, 2.56], [87.32, 2.56]],
    [[85.76, 3.75], [82.4, 3.75], [82.55, 2.56], [85.31, 2.56], [85.38, 1.98], [83.3, 1.98], [83.0, 1.76], [82.93, 1.46], [83.3, -0.33], [83.52, -0.85], [83.82, -1.04], [87.25, -1.04], [87.17, -0.03], [84.19, -0.03], [84.04, 0.82], [86.28, 0.82], [86.64, 1.09], [86.76, 1.53], [86.5, 2.95], [86.2, 3.47]],
    [[81.81, 3.75], [80.24, 3.75], [79.42, 2.43], [78.16, 3.75], [76.15, 3.75], [78.9, 1.39], [77.34, -1.04], [78.9, -1.04], [79.8, 0.57], [81.29, -1.04], [83.0, -1.04], [80.47, 1.39]]] }
};
var GSX_CSXM = null;
function gsxCsxM() {
  if (!GSX_CSXM) { GSX_CSXM = Object.assign({}, GSX_BG, GSX_CSX); GSX_CSXM.bbl = Object.assign({}, GSX_BG.bbl, GSX_CSX.bbl); }
  return GSX_CSXM;
}
// the slide's body without its cuts: the section, the leaning rear face with its round edges, the nose with its side
// chamfers, the panels let into the sides, the chin
function gsxCsxBody() {
  var S = GSXS, M = GSX_BG, N = M.N, hw = M.hw, top = M.top, bot = M.bot, ln = M.lean, cl = 1 / Math.sqrt(1 + ln * ln), rm = gsxSdRmax, C = gsxBgCham();
  var CH = M.ch, ca = CH.a * Math.PI / 180, cs = Math.sin(ca), cc = Math.cos(ca), cn = Math.sqrt(cs * cs * (1 + CH.k * CH.k) + cc * cc);
  var x0 = ln * (bot - top) - 0.5;
  var sec = { f: function (x, y, z) {
    var az = Math.abs(z), ds = az - hw, dc = C.nz * az + C.ny * y - C.c, dt = rm(y - top, dc, M.er);
    var dr = (ln * (y - top) - x) * cl, dn = x - N, db = bot - y, dch = ((x - CH.x0 - CH.k * y) * cs + ds * cc) / cn;
    return Math.max(rm(ds, dt, M.es), rm(ds, dr, M.rr), rm(dt, dr, M.rt), rm(dt, dn, M.nt), rm(db, dr, M.br), rm(ds, db, M.br), db,
      rm(ds, dch, CH.r), rm(dch, dn, 0.4), rm(dt, dch, 0.6), rm(dch, db, 0.4));
  }, b: [x0, bot - 0.5, -hw - 0.5, N + 0.5, top + 0.5, hw + 0.5] };
  var body = S.sub(sec, 0.15, gsxCsxPanel());
  var CN = M.chin, cshp = gsxShape([[CN.x0, bot + 0.8, 0], [N, bot + 0.8, 0], [N, CN.bot, 0.6], [CN.x0, CN.bot, 1.2]], 0, 0.15);
  var chin = { f: function (x, y, z) { return Math.max(rm(cshp.d(x, y), Math.abs(z) - CN.hw, CN.r), x - N); }, b: [CN.x0 - 0.5, CN.bot - 0.5, -CN.hw - 0.5, N + 0.5, bot + 1.3, CN.hw + 0.5] };
  return S.blend(0.6, body, chin);
}
// the panels let into the sides: the outline (its ends leaning ln per mm up from y5, the lower corners round rc) taken
// in so that the floor's round edge meets the side on it
function gsxCsxPanel() {
  var M = GSX_BG, P = M.pan, hw = M.hw, rc = P.rc, off = P.rf - Math.sqrt(2 * P.rf * P.d - P.d * P.d);
  return { f: function (x, y, z) {
    var X = P.x[z < 0 ? 0 : 1], xs = x - P.ln * (y - P.y5), hx = (X[1] - X[0]) / 2;
    var qx = Math.abs(xs - (X[0] + X[1]) / 2) - (hx - rc), qy = P.yb + rc - y;
    var p = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rc;
    return gsxSdRmax(p - off, hw - P.d - Math.abs(z), P.rf);
  }, b: [P.x[0][0] - 1, P.yb - 0.5, -hw - 1, Math.max(P.x[0][1], P.x[1][1]) + 4.5, M.top + 1, hw + 1] };
}
// the slide: the body with its cuts, then the serrations (sharp)
function gsxCsxSdf() {
  var S = GSXS, M = GSX_BG, N = M.N, hw = M.hw, top = M.top, bot = M.bot, R = M.room, B = M.bbl, CN = M.chin, cuts = [];
  // underneath: the channel over the frame's rails to the chin, the barrel's room, the tube's hole to the nose, the
  // firing pin's hole in the rear face, the guide rod's hole through the chin
  cuts.push(S.box(-8, CN.x0, bot - 8, -5.0, -8.3, 8.3, 0.4));
  cuts.push(S.box(R[0], R[1], -9.5, 9.5, -R[2], R[2], 0.5));
  cuts.push(S.cyl("x", R[1] - 0.5, N + 2, 0, 0, B.tube + 0.15, 0), S.cyl("x", -8, R[0] + 0.5, 0, 0, 1.1, 0), S.cyl("x", CN.x0 - 1, N + 2, M.rod[0], 0, M.rod[1] + 0.1, 0));
  // (the spring's room on into the chin, behind its front wall)
  cuts.push(S.cyl("x", CN.x0 - 1, N - 3.4, M.rod[0], 0, 4.3, 0.3));
  // the port: the right side's window (its lower corners round) over the top; the top's opening on to the left bevel,
  // down to ly there (its corners on the left round in plan)
  var po = M.port, ys = M.ys;
  var pr = gsxShape([[po.x0, po.y, po.rr], [po.x1, po.y, po.rf], [po.x1, 20, 0], [po.xr, 20, 0], [po.xr - 0.05, ys, 0], [po.x0, ys, po.rtr]], 0, 0.15);
  var kz = (po.lx - po.xr) / (hw - po.lz), xz = po.xr - kz * (25 - hw);
  var pl = gsxShape([[po.lx, po.lz, po.lr], [po.xf, po.lz, 1.0], [po.xf, 25, 0], [xz, 25, 0]], 0, 0.15);
  cuts.push({ f: function (x, y, z) { return Math.min(Math.max(pr.d(x, y), -z), Math.max(pl.d(x, z), po.ly - y)); }, b: [po.xr - 1, po.y - 1, po.lz - 1, po.x1 + 1, top + 2, hw + 2] });
  // the extractor's slot in the right side, its rear end round, its edge round ek (cut on its own below)
  var E = M.ext, g = E.gap, er = (E.y1 - E.y0) / 2 + g, es = gsxShape([[E.x0 - g, E.y0 - g, er], [E.x1 + 1, E.y0 - g, 0], [E.x1 + 1, E.y1 + g, 0], [E.x0 - g, E.y1 + g, er]], 0, 0.1);
  var slot = { f: function (x, y, z) { return Math.max(es.d(x, y), hw - E.t - 0.1 - z); }, b: [E.x0 - 1, E.y0 - 1, hw - E.t - 0.6, E.x1 + 1.5, E.y1 + 1, hw + 2] };
  // the extractor pin's oblong pocket in the right bevel
  var Pn = M.pin, pc = (Pn.x0 + Pn.x1) / 2, ph = (Pn.x1 - Pn.x0) / 2 - Pn.w;
  cuts.push({ f: function (x, y, z) { return Math.max(Math.hypot(Math.max(0, Math.abs(x - pc) - ph), z - Pn.z) - Pn.w, Pn.y - y); }, b: [Pn.x0 - 0.5, Pn.y - 0.5, Pn.z - Pn.w - 0.5, Pn.x1 + 0.5, top + 1, Pn.z + Pn.w + 0.5] });
  // the sights' dovetails (wider at the floor)
  [M.rd, M.fd].forEach(function (D) {
    cuts.push({ f: function (x, y, z) { return Math.max((Math.abs(x - D[0]) - D[1] / 2 - (top - y) * D[3]) / Math.hypot(1, D[3]), D[2] - y); }, b: [D[0] - D[1] / 2 - 3, D[2] - 0.5, -hw - 1, D[0] + D[1] / 2 + 3, top + 1, hw + 1] });
  });
  // the left foot's notches: the slide stop's and the half-moon
  var SN = M.sn, HM = M.hm;
  cuts.push(S.extrude(gsxShape(SN.pts, 0, 0.1), 3, 0.1, -(hw + 3 - SN.d)));
  cuts.push({ f: function (x, y, z) { return Math.max(Math.hypot(x - HM.c[0], y - HM.c[1]) - HM.r, z + hw - HM.d); }, b: [HM.c[0] - HM.r - 0.5, bot - 1, -hw - 1, HM.c[0] + HM.r + 0.5, HM.c[1] + HM.r + 0.5, -hw + HM.d + 0.5] });
  // the strip of grooves along the top: round-bottomed, each run's ends round
  var TG = M.tgr, tc = top - TG.d + TG.r;
  TG.runs.forEach(function (Rn) {
    cuts.push({ f: function (x, y, z) {
      var best = 9;
      for (var i = 0; i < TG.z.length; i++) best = Math.min(best, Math.hypot(z - TG.z[i], y - tc, Math.max(0, Rn[0] - x, x - Rn[1])) - TG.r);
      return best;
    }, b: [Rn[0] - 1, top - TG.d - 0.5, TG.z[0] - TG.r - 0.5, Rn[1] + 1, top + 0.6, TG.z[TG.z.length - 1] + TG.r + 0.5] });
  });
  var core = S.sub(S.sub.apply(null, [gsxCsxBody(), 0.2].concat(cuts)), E.ek, slot);
  return S.sub(core, M.fl.kc, gsxBgFlutes());
}
function gsxCsxSlide() { return gsxPart().sdf("slide", gsxCsxSdf(), 0.25, { lip: 1.0 }).out(); }
// a closed outline (x, y) offset by d each way: the two edges of a line w wide along it (each corner mitred)
function gsxCsxOffset(P, d) {
  var n = P.length, a = 0, out = [], i;
  for (i = 0; i < n; i++) { var p = P[i], q = P[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; }
  var sg = a > 0 ? 1 : -1;
  for (i = 0; i < n; i++) {
    var A = P[(i + n - 1) % n], B = P[i], Cq = P[(i + 1) % n];
    var e1 = [B[0] - A[0], B[1] - A[1]], e2 = [Cq[0] - B[0], Cq[1] - B[1]], l1 = Math.hypot(e1[0], e1[1]), l2 = Math.hypot(e2[0], e2[1]);
    var n1 = [e1[1] / l1 * sg, -e1[0] / l1 * sg], n2 = [e2[1] / l2 * sg, -e2[0] / l2 * sg], m = [n1[0] + n2[0], n1[1] + n2[1]], ml = Math.hypot(m[0], m[1]);
    var k = ml < 1e-6 ? 1 : 2 / (ml * ml) * 1;
    k = Math.min(k, 4);
    out.push([B[0] + m[0] * k * d, B[1] + m[1] * k * d]);
  }
  return out;
}
// "CSX" on the left side: each letter's outline a line w wide, a hair proud of the panel's floor
function gsxCsxMarks() {
  var M = GSX_BG, K = M.side, z0 = -(M.hw - M.pan.d) - 0.05, shapes = [];
  K.L.forEach(function (P) {
    var o = gsxCsxOffset(P, K.w / 2), h = gsxCsxOffset(P, -K.w / 2);
    var s = new pt.Shape(o.map(function (p) { return new pt.Vector2(p[0], p[1]); }));
    s.holes.push(new pt.Path(h.map(function (p) { return new pt.Vector2(p[0], p[1]); })));
    shapes.push(s);
  });
  var geo = new pt.ShapeGeometry(shapes, 1), P = geo.attributes.position, Nn = geo.attributes.normal, I = geo.index.array, i;
  for (i = 0; i < P.count; i++) { P.setXYZ(i, P.getX(i), P.getY(i), z0); Nn.setXYZ(i, 0, 0, -1); }
  for (i = 0; i < I.length; i += 3) { var a = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = a; }
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  return [{ geo: geo, mat: "gsxEngrave" }];
}
// "9mm Luger" on the hood's right face, reading rear to front
function gsxCsxHood() {
  var Hd = GSX_BG.hood, B = GSX_BG.bbl, g = gsxSpWord("9mm Luger", Hd.h, 1, GSX_EZFH), s = (Hd.x1 - Hd.x0) / g.w, w = gsxSpWord("9mm Luger", Hd.h, s, GSX_EZFH);
  return gsxMpLetters([[w, Hd.x1, Hd.y]], 0, function (u, v) { return [Hd.x0 + Hd.x1 - u, v, B.hw + 0.05]; }, [0, 0, 1], true);
}
// the extractor in its slot: a bar flush with the side, round at its rear end, its front end square at the port, its
// face let in with the right panel
function gsxCsxExtractor() {
  var M = GSX_BG, E = M.ext, hw = M.hw, r = (E.y1 - E.y0) / 2, es = gsxShape([[E.x0, E.y0, r], [E.x1, E.y0, 0.3], [E.x1, E.y1, 0.3], [E.x0, E.y1, r]], 0, 0.08);
  var bar = { f: function (x, y, z) { return gsxSdRmax(es.d(x, y), Math.max(hw - E.t - z, z - (hw - 0.06)), E.er); },
    b: [E.x0 - 0.5, E.y0 - 0.5, hw - E.t - 0.5, E.x1 + 0.5, E.y1 + 0.5, hw + 0.3] };
  return gsxPart().sdf("slide", GSXS.sub(bar, 0.1, gsxCsxPanel()), 0.1, { lip: 1.0 }).out();
}
// the extractor's pin standing in its pocket
function gsxCsxPinHead() {
  var Pn = GSX_BG.pin;
  return gsxPart().sdf("steel", GSXS.cyl("y", Pn.y - 0.5, Pn.h, (Pn.x0 + Pn.x1) / 2, Pn.z, Pn.r, 0.15), 0.06, { lip: 1.0 }).out();
}
// the rear sight: black, its outline extruded hw each side, a square notch, the foot in the dovetail, fine level
// serrations across the rear face; the two white dots on the rear face
function gsxCsxRear() {
  var M = GSX_BG, R = M.rs, sh = gsxShape(R.prof, 0, 0.1), hw = R.hw, NT = R.notch, top = M.top, ln = R.lean, cl = 1 / Math.sqrt(1 + ln * ln);
  var body = { f: function (x, y, z) {
    var az = Math.abs(z), d = gsxSdRmax(sh.d(x, y), az - hw, 0.35);
    return Math.max(d, -Math.max(az - NT[0], NT[1] - y));
  }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, -hw - 0.5, sh.b[2] + 0.5, sh.b[3] + 0.5, hw + 0.5] };
  var rx = R.prof[2][0] + 0.6, tex = function (x, y, z, nx) { return nx < -0.7 && x < rx && y > top + 0.35 ? [3, 10, 0.35, 0.9] : null; };
  var out = gsxPart().sdf("black", GSXS.union(body, gsxBgFoot(M.rd, hw)), 0.1, { lip: 1.0, tex: tex }).out();
  // the dots on the rear face (its line from the foot's corner up to the top's): discs a hair behind it, facing back
  var p0 = R.prof[1], p1 = R.prof[2], k = (p1[0] - p0[0]) / (p1[1] - p0[1]), a = Math.atan(k), b = new U();
  R.dots.forEach(function (D) {
    [1, -1].forEach(function (s) {
      var g = new pt.CircleGeometry(D[2], 28);
      g.rotateY(-Math.PI / 2); g.rotateZ(-a);
      g.translate(p0[0] + (D[1] - p0[1]) * k - 0.04, D[1], s * D[0]);
      b.add("white", g);
    });
  });
  return out.concat(b.build());
}
// the front sight: the blade on its block, the foot in the dovetail; a white dot on the blade's rear face
function gsxCsxFront() {
  var M = GSX_BG, F = M.fs, sh = gsxShape(F.prof, 0, 0.1), BS = F.base;
  var blade = { f: function (x, y, z) { return gsxSdRmax(sh.d(x, y), Math.abs(z) - F.hw, 0.25); }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, -F.hw - 0.5, sh.b[2] + 0.5, sh.b[3] + 0.5, F.hw + 0.5] };
  var blk = { f: function (x, y, z) { return gsxSdRmax(Math.max(sh.d(x, y), y - BS[1]), Math.abs(z) - BS[0], 0.3); }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, -BS[0] - 0.5, sh.b[2] + 0.5, BS[1] + 0.5, BS[0] + 0.5] };
  var out = gsxPart().sdf("black", GSXS.union(blade, blk, gsxBgFoot(M.fd, BS[0])), 0.1, { lip: 1.0 }).out();
  var D = F.dot, q0 = F.prof[1], q1 = F.prof[2], k = (q1[0] - q0[0]) / (q1[1] - q0[1]), g = new pt.CircleGeometry(D[1], 28);
  g.rotateY(-Math.PI / 2); g.rotateZ(-Math.atan(k)); g.translate(q0[0] + (D[0] - q0[1]) * k - 0.04, D[0], 0);
  return out.concat(new U().add("white", g).build());
}
// whether a build gets S&W's frame (real_pistol_csx_frame.js)
function gsxCsxTag(t) { return typeof gsxCsxFrTag === "function" ? gsxCsxFrTag(t) : ""; }
// the recoil spring fitted between the barrel's lug and the chin on S&W's rod line, the guide rod's flat end in the
// chin's hole flush with the nose
function gsxCsxSpring(P) {
  var rp = null; P.forEach(function (p) { if (p && p.key === "recoil-spring") rp = p; });
  if (!rp || !rp.geo || !rp.geo.length) return;
  var b = gsxMpBox(rp), ax = (rp.at && rp.at[0]) || 0, ay = (rp.at && rp.at[1]) || 0, az = (rp.at && rp.at[2]) || 0;
  var x0 = b[0] + ax, x1 = b[3] + ax, yc = (b[1] + b[4]) / 2 + ay, M = GSX_CSX, rod = M.rod[0], SP = [74.5, M.N - 3.4, 0.95], HD = [M.N - 3.4, M.N - 0.08, M.rod[1] - 0.05];
  if (!(x1 - x0 > 20 && x1 - x0 < 90)) return;
  var k = (SP[1] - SP[0]) / (x1 - x0), g0 = rp.geo;
  rp.geo = H("pistol/csx/spring/" + ((g0[0] && g0[0].geo && g0[0].geo.uuid) || "x") + "/" + k.toFixed(3) + "/" + yc.toFixed(2), function () {
    var g = gsxPsMoved(g0, 0, 0, function (x, y, z) { return [SP[0] + (x + ax - x0) * k - ax, rod + (y + ay - yc) * SP[2] - ay, (z + az) * SP[2] - az]; });
    var hd = gsxPart().sdf("steelBright", GSXS.cyl("x", HD[0], HD[1], rod, 0, HD[2], 0.3), 0.08, { lip: 1.3 }).out();
    hd.forEach(function (it) { it.geo.translate(-ax, -ay, -az); });
    return gsxByMat(g.concat(hd));
  });
}
// after the platform has assembled a CSX: S&W's slide and the parts that ride in it, where the build carries a plain
// factory slide; S&W's barrel and sights where it carries the factory ones
function gsxCsxPost(res, t) {
  if (!t || !GSX_CSX.ids[t.firearmId]) return false;
  if (!res || !res.parts) return true;
  if (typeof gsxCsxWords === "function") gsxBgTry("csx words", function () { gsxCsxWords(res.parts, t); });
  var P = res.parts, T = gsxCsxM(), by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var cache = function (k, fn) { return H("pistol/csx/" + k, function () { return gsxBgTry("csx " + k, function () { return gsxBgAs(T, fn); }); }); };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  if (typeof gsxCsxFrameParts === "function" && gsxCsxTag(t)) gsxBgTry("csx frame parts", function () { gsxCsxFrameParts(P, t); });
  var sl = Ko(t, "slide"), slp = sl && sl.p;
  if (!(slp && slp.mat !== "stainless" && !slp.optic && /^pf-sl-/.test(sl.id))) return true;
  var ps = by("slide"); if (!ps || !ps.geo) return true;
  put("slide", cache("slide", function () { return gsxByMat(gsxCsxSlide().concat(gsxBgTry("csx marks", gsxCsxMarks) || [], gsxBgTry("csx pin", gsxCsxPinHead) || [])); }));
  put("extractor", cache("extractor", function () { return gsxByMat(gsxCsxExtractor()); }));
  if (!Ko(t, "backplate")) { for (var i = P.length - 1; i >= 0; i--) if (P[i] && P[i].key === "slide-cover-plate") P.splice(i, 1); }
  // the platform's striker is the firing pin here (struck by the hammer): fitted between the rear face and the breech
  var st = by("striker");
  if (st && st.geo && st.geo.length) {
    var sb = gsxMpBox(st), sa = (st.at && st.at[0]) || 0, s0 = sb[0] + sa, s1 = sb[3] + sa, f0 = -1.6, f1 = GSX_CSX.bbl.x0 - 0.3, g5 = st.geo;
    if (s1 - s0 > 10) st.geo = H("pistol/csx/pin/" + ((g5[0] && g5[0].geo && g5[0].geo.uuid) || "x"), function () {
      return gsxPsMoved(g5, 0, 0, function (x, y, z) { return [f0 + (x + sa - s0) * (f1 - f0) / (s1 - s0) - sa, y * 0.8, z * 0.8]; });
    });
  }
  var si = Ko(t, "sights");
  if (!si || /^gx-si-factory/.test(si.id)) {
    put("rear-sight", cache("rear", function () { return gsxByMat(gsxCsxRear()); }));
    var fsp = put("front-sight", cache("front", function () { return gsxByMat(gsxCsxFront()); }));
    if (fsp) fsp.at = [0, 0, 0];
  }
  var bbl = Ko(t, "barrel");
  if (!bbl || /^pf-bbl-/.test(bbl.id)) put("barrel", cache("barrel", function () { return gsxByMat(gsxBgBarrel().concat(gsxBgTry("csx hood", gsxCsxHood) || [])); }));
  gsxBgTry("csx spring", function () { gsxCsxSpring(P); });
  return true;
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxCsx = { M: gsxCsxM, as: gsxBgAs, sdf: gsxCsxSdf, body: gsxCsxBody, off: gsxCsxOffset }; } catch (e) {}
