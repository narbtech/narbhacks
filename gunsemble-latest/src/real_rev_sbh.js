// Gunsemble realism pass (2026-12-28): the Ruger New Model Super Blackhawk (0802, the featured "sbh44" build) drawn
// after Ruger's own straight right-side photo of the Super Blackhawk Standard 0810 (blued, 5.5 in barrel, 1500x762,
// ruger.com /productImages/0810/detail/1.jpg) for every outline, with the stainless 0814's side photo and the 0817's
// three-quarter views for the surfaces, the ejector housing's front and the widths. The frame, grip frame, hammer and
// sights are the same on every Super Blackhawk Standard; only the barrel's length changes (Ruger's overall length is
// the barrel plus 5.88 in on all four). Shapes only: no Ruger logo or grip medallion, no frame or barrel lettering,
// no warning text, no serial.
//
// Frame: millimetres, x from the cylinder's rear face, y from the bore's axis, z to the right. On the 0810 photo
// x = (px - 548.5) / 4.686 and y = (149.9 - py) / 4.686: 4.686 px a mm sits between the scale of Ruger's 5.5 in barrel
// (muzzle to the cylinder's front face) and that of its 11.38 in overall length. The cylinder's lock notches show
// symmetric about y -13.2, so its axis is there and its chambers sit on a 13.2 mm circle (2.9 mm outer walls on a
// 43.9 mm cylinder, as on the real .44); it is 44.8 mm long, and the barrel's breech shows in the 2.9 mm gap before the
// window's front edge (white background through it on the photo). Widths are estimates from the three-quarter views.
var GSX_SBH = {
  id: "ruger-super-blackhawk",
  cy: -13.2, R: 21.95, L: 44.8, rc: 13.2, ch: 5.83,          // cylinder: axis, radius, length, chamber circle, chamber radius
  win: [-0.5, 47.7, -37.4, 6.0],                             // window: rear, front, bottom (frame's side edge), top (strap's side edge)
  top: 13.6, fx: 63.3,                                        // top strap's top, frame's front face
  wU: 11.8, wL: 10.2,                                         // half widths: strap and front block, lower frame
  // recoil shield: an ellipsoid round the cylinder's axis, fitted to the photo's rear contour (-12.3, 1.5),
  // (-18.2, -6), (-20.6, -13.5); 40.6 mm across
  dome: [-3.43, 17.2, 20.3],
  // strap, rear-top block and front block (one extrusion, the strap narrowing to 16.4 mm at the rear sight)
  U: [[-14.6, 13.6, 0.6], [63.3, 13.6, 5.0], [63.3, -20.3, 1.0], [61.4, -23.6, 2], [44, -23.6, 0], [44, 5.5, 0], [-0.5, 5.5, 0], [-0.5, 1.5, 0],
    [-12.3, 1.5, 0.8], [-12.3, 8.7, 0.8], [-14.6, 9.6, 0.5]],
  // lower frame: the front's scallop under the base pin, the bottom under the window and the guard, the rear block
  // under the shield down to the grip frame's joint (x -26.5)
  Lo: [[-12, -14, 2], [63.3, -14, 0], [63.3, -20.3, 1.0], [60.6, -24.8, 3], [58.6, -31.5, 8], [57.6, -37.6, 4], [55.2, -41.7, 2.5],
    [48.8, -43.3, 2], [41.2, -44.4, 1], [39.6, -46.8, 1.5], [27.8, -49.1, 4], [21.5, -53.6, 2], [-16, -54.5, 1], [-26.5, -54.5, 0.8],
    [-26.5, -27.3, 1.2], [-21.8, -25.7, 1.5], [-20.4, -23.5, 1.2], [-19.6, -17, 2]],
  // Dragoon guard: outer line and opening as on the photo; the square back stands at x -15..-17 above a 5 mm corner
  GO: [[29, -47.5, 0], [27.8, -49.1, 3], [23.8, -50.8, 3], [21.9, -52.5, 3], [20.4, -54.9, 3], [19.7, -57.5, 4], [19.9, -61.5, 6],
    [20.6, -65.5, 6], [20.2, -71.5, 5], [18.2, -75.4, 4], [15.9, -77.7, 3], [13.3, -79.2, 4], [0.7, -82.0, 6], [-3.7, -82.2, 4],
    [-7.4, -81.3, 3], [-9.9, -80.0, 3], [-13.3, -76.8, 3], [-15.3, -74.1, 2], [-17.0, -69.8, 3], [-20.0, -66.4, 3], [-23.8, -65.1, 2],
    [-27.2, -65.0, 1], [-27.2, -52.0, 0], [29, -52.0, 0]],
  GI: [[11.8, -54.6, 2], [14.2, -55.3, 2], [15.7, -56.8, 2], [18.0, -62.3, 4], [18.7, -65.3, 4], [18.7, -69.2, 4], [16.8, -73.9, 3],
    [13.1, -76.8, 4], [4.2, -79.0, 6], [-4.6, -79.4, 4], [-7.4, -78.6, 3], [-9.5, -77.3, 3], [-12.7, -73.6, 3], [-14.2, -70.0, 3],
    [-14.4, -65.7, 3], [-13.4, -61.0, 3], [-11.0, -57.0, 3], [-8, -55.3, 2], [-1.0, -54.6, 2], [8.4, -54.2, 2]],
  // loading gate on the right of the shield: its front edge is the window's rear edge
  GT: [[-0.6, -1.0, 0.8], [-6.0, -1.5, 3], [-11.0, -4.0, 5], [-15.0, -8.0, 5], [-17.3, -13.2, 5], [-16.5, -19.0, 5], [-13.5, -23.5, 5],
    [-8.5, -25.8, 4], [-0.6, -26.3, 0.8]],
  // grip frame: the hump behind the hammer, the backstrap, the butt, the front strap to the guard's back
  GF: [[-26.0, -27.3, 0], [-28.9, -27.1, 2], [-31.5, -29.3, 3], [-33.0, -31.4, 3], [-34.9, -36.1, 2], [-46.2, -37.6, 6], [-56.0, -40.6, 8],
    [-60.3, -42.7, 6], [-65.4, -46.1, 8], [-75.7, -56.1, 14], [-79.9, -62.8, 14], [-83.5, -70.4, 30], [-93.6, -96.7, 30],
    [-97.2, -105.0, 14], [-102.5, -115.0, 4], [-103.2, -117.0, 1.5], [-103.0, -118.9, 1.5], [-102.1, -120.0, 1.5], [-100.6, -120.6, 1.5],
    [-49.0, -120.0, 1.5], [-47.7, -119.5, 1.5], [-46.2, -117.4, 1.5], [-46.2, -115.9, 2], [-48.5, -107.4, 20], [-49.4, -101.4, 30],
    [-49.4, -89.4, 20], [-49.0, -85.8, 10], [-47.5, -80.3, 8], [-46.0, -77.3, 6], [-43.2, -73.4, 6], [-40.9, -71.1, 6], [-37.0, -68.3, 6],
    [-31.9, -66.0, 4], [-28.7, -65.1, 2], [-25.5, -65.0, 0], [-25.5, -54.5, 0], [-26.0, -54.5, 0]],
  // wood panels: level top at y -42, square front at x -26.6, inset about 2 mm from the straps, 4 mm of steel butt
  PN: [[-26.6, -41.9, 1.0], [-56.7, -43.6, 4], [-62.2, -46.8, 6], [-69.5, -52.6, 8], [-75.4, -59.8, 10], [-79.7, -66.8, 12],
    [-83.4, -75.4, 20], [-88.4, -89.6, 30], [-92.7, -102.6, 20], [-97.6, -111.6, 8], [-100.0, -115.6, 3], [-100.3, -117.9, 1.5],
    [-98.5, -118.4, 2], [-92, -116.6, 10], [-76.5, -115.6, 20], [-60.7, -115.9, 10], [-55.5, -116.6, 3], [-51.0, -117.6, 1.5],
    [-50.6, -115.0, 3], [-52.4, -109.5, 10], [-52.8, -103.5, 20], [-51.6, -92.6, 30], [-51.1, -86.2, 20], [-50.0, -81.8, 10],
    [-48.4, -78.2, 8], [-46.0, -74.6, 6], [-42.6, -70.6, 6], [-38.8, -67.6, 5], [-33.6, -65.6, 4], [-27.5, -64.4, 1.5], [-26.6, -62.5, 1.0]],
  gripScrew: [-68.6, -76.0, 3.3],
  // the wide, low target hammer: the dished top from the frame's rear face down to x -26, the serrated spur rising to
  // 4.5 over the bore with its tip at -43.6; the body round the pivot (-20, -39.5) stays in the frame
  HM: [[-10.2, 7.9, 0.8], [-12.7, 6.9, 1.0], [-16.3, 6.4, 2], [-19.7, 2.5, 3], [-21.7, 1.5, 3], [-24.9, 0.8, 3], [-28.3, 1.1, 3],
    [-32.6, 2.8, 4], [-36.4, 4.5, 3], [-39.6, 4.5, 2], [-42.4, 3.9, 1.2], [-43.6, 2.7, 0.8], [-43.5, 1.0, 0.6], [-42.1, 0.5, 1.0],
    [-38.9, 0.4, 2], [-36.4, -0.5, 3], [-33.2, -3.7, 4], [-30.2, -6.9, 3], [-26.8, -9.4, 2], [-27.0, -14.7, 3], [-27.0, -18.6, 3],
    [-26.0, -25.5, 4], [-24.8, -33, 6], [-21.5, -44.5, 5], [-16.5, -43.5, 4], [-14.5, -37, 4], [-13.0, -24, 6], [-11.0, -8, 4], [-10.2, 2, 1]],
  // trigger: a 4.5 mm blade from the frame's slot curving forward to its tip at (3.8, -76.8)
  TR: [[-8.4, -50.0, 0], [-2.4, -50.0, 0], [-2.3, -54.8, 1.5], [-3.1, -58.8, 6], [-2.9, -63.5, 10], [-2.2, -67.6, 8], [-0.6, -71.4, 6],
    [1.6, -74.3, 4], [3.6, -76.1, 1.5], [3.9, -77.0, 0.8], [2.9, -77.3, 1.0], [0.0, -75.6, 4], [-2.4, -73.0, 6], [-4.3, -69.6, 8],
    [-5.4, -65.9, 10], [-6.2, -62.4, 8], [-7.2, -59.6, 6], [-8.4, -56.0, 2]],
  screws: [[-20.0, -39.5, 2.4, 1], [-0.7, -47.5, 2.0, 0]],   // hammer pivot (slotted), trigger pivot (plain pin): x, y, radius, slot
  latch: [56.5, -20.8],                                       // base pin latch: slotted screw on the right, button on the left
  // ejector housing: a 13 mm tube under the barrel's right side, from the frame to x 163.7 on every barrel from 5.5 in
  // (Ruger's 7.5 in photo has it ending at the same place), its screw at the front and a small lug under it
  hs: { y: -10, z: 10.8, r: 6.5, x1: 163.7, screw: [157.5, -14.6], lug: [145, 150.6] },
  // base pin: a 10.4 mm knurled head ahead of the frame under the housing, a 13.8 mm flange against the frame
  pin: { r: 3.95, head: [66.6, 80.6, 5.2], flange: [63.3, 66.6, 6.9] },
  // ramp front sight on the 5.5 in photo (the muzzle at 185.1): base and blade outlines, moved with the muzzle
  fsMuzzle: 185.1,
  fsBase: [[146.3, 8.0, 0], [148.8, 11.1, 1.5], [151.6, 11.9, 2], [154.4, 13.2, 1.5], [183.2, 13.2, 0.6], [183.2, 8.0, 0]],
  fsBlade: [[163.6, 12.6, 0], [163.6, 17.1, 0.4], [164.2, 17.9, 0.4], [179.2, 22.0, 1.5], [181.1, 22.2, 0.6], [182.6, 21.6, 0.4], [183.0, 12.6, 0]]
};

function gsxSbhOn(t) {
  if (!t || t.firearmId !== GSX_SBH.id || !t.picks) return false;
  var c = typeof Tc === "function" ? Tc(t, "frame") : null;
  return !!(c && c.p && c.p.gsxOnlyFa === GSX_SBH.id) || t.picks.frame === "ff-sbh-frame";
}
function gsxSbhTry(name, fn) { return gsxPs90Try("sbh-" + name, fn); }
function gsxSbhSh(pts, cs) { return gsxShape(pts, 0, cs || 0.25); }
// the drawing is at Ruger's size, so the generic size fit is not applied (hooks.py: Q2t)
function gsxSbhFitPost(res, t, e) {
  if (t && t.id === "revolver" && e === GSX_SBH.id) return { applied: false, fit: null, reason: "Drawn after Ruger's photos at Ruger's size" };
  return null;
}
// an SDF grown by g everywhere (an offset surface; fine for the small offsets used here)
function gsxSbhGrow(s, g) { return { f: function (x, y, z) { return s.f(x, y, z) - g; }, b: [s.b[0] - g, s.b[1] - g, s.b[2] - g, s.b[3] + g, s.b[4] + g, s.b[5] + g] }; }
// recoil shield ellipsoid, grown by g (negative shrinks)
function gsxSbhDome(g) { var S = GSX_SBH, d = S.dome; return GSXS.ellipsoid(d[0], S.cy, 0, d[1] + g, d[1] + g, d[2] + g); }
// a slotted round head on the side of a part: a disc of radius r on the plane z = z0 standing out by t on side sg,
// slot along the angle a (degrees)
function gsxSbhHead(x, y, r, z0, sg, t, slot, a) {
  var G = GSXS, zA = z0 - sg * 0.6, zB = z0 + sg * t;
  var d = G.cyl("z", Math.min(zA, zB), Math.max(zA, zB), x, y, r, Math.min(0.45, t * 0.6));
  if (!slot) return d;
  var s = G.box(x - r - 1, x + r + 1, y - 0.36, y + 0.36, sg > 0 ? z0 + sg * t - 0.55 : z0 + sg * t - 0.2, sg > 0 ? z0 + sg * t + 0.2 : z0 + sg * t + 0.55, 0);
  return G.sub(d, 0.12, a ? G.rotZ(s, a, x, y) : s);
}

// ---------- cylinder frame: strap and front block, lower frame, shield and Dragoon guard in one filleted solid; the
// window through both sides, the cylinder's clearance under the strap, the barrel's and base pin's bores, the hammer's
// and trigger's slots, the cylinder stop's slot, the rear sight's channel and the loading gate's recess
function gsxSbhFrame() {
  var G = GSXS, S = GSX_SBH;
  var wu = function (x) { return S.wU - 3.6 * gsxSs(-0.5, -14.6, x); };
  var up = G.extrude(gsxSbhSh(S.U), function (x, y) { return wu(x); }, 3.0);
  var lo = G.extrude(gsxSbhSh(S.Lo), S.wL, 2.4);
  var wg = function (x, y) { return 4.6 + 1.8 * gsxSs(-13, -19, x) * gsxSs(-72, -66, y) + 1.4 * gsxSs(-56.5, -53, y); };
  var guard = G.sub(G.extrude(gsxSbhSh(S.GO), wg, 1.6), 0.5, G.extrude(gsxSbhSh(S.GI), 12, 0));
  var f = G.blend(1.8, up, lo, gsxSbhDome(0), guard);
  var W = S.win;
  f = G.sub(f, 0.6,
    G.box(W[0], W[1], W[2], W[3], -40, 40, 0.8),
    G.cyl("x", W[0] - 0.1, S.L + 0.6, S.cy, 0, S.R + 0.4, 0));
  f = G.sub(f, 0.3,
    G.cyl("x", 44, S.fx + 1, 0, 0, 8.85, 0),                           // barrel shank
    G.cyl("x", -8, S.pin.flange[1] + 1, S.cy, 0, 4.1, 0),             // base pin
    G.box(-32, -9.5, -28, 9.4, -3.9, 3.9, 0.5),                        // hammer slot in the shield's back
    G.box(-9.2, 1.6, -63, -50.2, -3.5, 3.5, 0.4),                      // trigger slot, open into the guard
    G.box(10.6, 18.6, -47, -36, -2.3, 2.3, 0.3),                       // cylinder stop
    G.box(-16, 20.6, 11.0, 16, -5.15, 5.15, 0.4),                      // rear sight channel
    G.inter(gsxSbhGrow(G.extrude(gsxSbhSh(S.GT, 0.2), 16, 0, 16), 0.45),
      { f: function (x, y, z) { return -gsxSbhDome(-3.6).f(x, y, z); }, b: [-40, -40, -40, 40, 40, 40] }));
  var p = gsxPart().sdf("metal", f, 0.42, { lip: 1.2 });
  // screw heads: hammer pivot (slotted) and trigger pivot, both sides; the base pin's latch screw on the right and its
  // push button on the left
  S.screws.forEach(function (s) { [-1, 1].forEach(function (sg) { p.sdf("metal", gsxSbhHead(s[0], s[1], s[2], sg * S.wL, sg, 0.45, s[3], s[3] ? 62 : 0), 0.16, { lip: 1.0 }); }); });
  p.sdf("metal", gsxSbhHead(S.latch[0], S.latch[1], 2.6, S.wU, 1, 0.5, 1, 118), 0.16, { lip: 1.0 });
  p.sdf("metal", G.cyl("z", -S.wU - 1.1, -S.wU + 0.6, S.latch[0], S.latch[1], 3.1, 0.6), 0.2, { lip: 1.0 });
  return p.out();
}

// ---------- loading gate: a curved plate in the shield's right side, its face on the shield's surface
function gsxSbhGate() {
  var G = GSXS, S = GSX_SBH;
  var g = G.inter(G.inter(G.extrude(gsxSbhSh(S.GT), 13, 0.5, 15), gsxSbhDome(-0.12), 0.3),
    { f: function (x, y, z) { return -gsxSbhDome(-3.4).f(x, y, z); }, b: [-40, -40, -40, 40, 40, 40] });
  return gsxPart().sdf("metal", g, 0.28, { lip: 1.0 }).out();
}

// ---------- cylinder: 43.9 mm, six chambers on a 13.2 mm circle, the base pin's bore, a lock notch over each chamber
// with its lead groove trailing below on the right side (the photo: notch x 11..18, groove to 6.5 mm below), flutes
// between the chambers for the fluted option (rounded at the back, open at the front)
function gsxSbhCyl(fluted) {
  var G = GSXS, S = GSX_SBH, cy = S.cy, R = S.R, L = S.L, cuts = [], k;
  var body = G.cyl("x", 0, L, cy, 0, R, 1.0);
  for (k = 0; k < 6; k++) {
    var a = Math.PI / 2 + k * Math.PI / 3;
    cuts.push(G.cyl("x", -1, L + 1, cy + S.rc * Math.sin(a), S.rc * Math.cos(a), S.ch, 0));
    if (fluted) {
      var b = a + Math.PI / 6, rr = R + 1.6;
      cuts.push(G.capsule(16, cy + rr * Math.sin(b), rr * Math.cos(b), L + 6, cy + rr * Math.sin(b), rr * Math.cos(b), 3.9));
    }
  }
  cuts.push(G.cyl("x", -1, L + 1, cy, 0, 4.1, 0));
  var notch = {
    f: function (x, y, z) {
      var v = y - cy, rho = Math.sqrt(v * v + z * z), ph = Math.atan2(v, z), best = 1e9;
      for (var j = 0; j < 6; j++) {
        var d = ph - (Math.PI / 2 + j * Math.PI / 3);
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d < -Math.PI) d += 2 * Math.PI;
        if (Math.abs(d) < Math.abs(best)) best = d;
      }
      var s = best * R, dx = x - 14.6;
      var n = Math.max(Math.abs(dx) - 3.3, Math.abs(s) - 1.2, (R - 1.4) - rho);
      var gs = s + 1.2, e = gs > 0 ? 1e3 : Math.sqrt((dx / 2.1) * (dx / 2.1) + (gs / 6.5) * (gs / 6.5)) - 1;
      var gr = Math.max(e * 2.1, (R - 0.6) - rho);
      return Math.min(n, gr);
    },
    b: [10.5, cy - R - 1, -R - 1, 18.7, cy + R + 1, R + 1]
  };
  cuts.push(notch);
  var c = G.sub(body, 0.35, ...cuts);
  return gsxPart().sdf("metal", c, 0.36, { lip: 1.2 }).out();
}

// ---------- base pin: the pin through the cylinder, a flange against the frame, a knurled head under the housing
function gsxSbhPin() {
  var G = GSXS, S = GSX_SBH, P = S.pin;
  var pin = G.blend(0.6,
    G.cyl("x", -6, P.flange[0] + 0.5, S.cy, 0, P.r, 0.4),
    G.cyl("x", P.flange[0] + 0.2, P.flange[1], S.cy, 0, P.flange[2] - 0.4, 0.9),
    G.cyl("x", P.head[0] - 0.2, P.head[1], S.cy, 0, P.head[2], 1.6));
  var tex = function (x, y, z, nx, ny, nz) { return x > 69.5 && x < 78.6 && Math.abs(nx) < 0.5 ? [2, 0.78, 0.9] : null; };
  return gsxPart().sdf("metal", pin, 0.25, { lip: 1.0, tex: tex }).out();
}

// ---------- ejector rod housing: a tube from the frame to x 163.7, cut clear of the base pin's head, its front face
// open round the rod's dished head; the housing screw at the front on the right and the lug under it
function gsxSbhHousing() {
  var G = GSXS, S = GSX_SBH, h = S.hs, n = [0, -Math.SQRT1_2, Math.SQRT1_2];
  var tube = G.cyl("x", S.fx, h.x1, h.y, h.z, h.r, 1.1);
  tube = G.blend(0.5, tube, G.box(h.lug[0], h.lug[1], -17.6, h.y - 3, h.z - 3.4, h.z + 3.4, 0.5));
  tube = G.sub(tube, 0.3,
    G.cyl("x", S.fx - 1, S.pin.head[1] + 0.8, S.cy, 0, S.pin.head[2] + 0.35, 0),
    G.cyl("x", h.x1 - 3, h.x1 + 1, h.y, h.z, 3.0, 0));
  var rod = G.sub(G.cyl("x", h.x1 - 14, h.x1 - 0.5, h.y, h.z, 2.7, 0.6), 0.2, G.ellipsoid(h.x1 + 0.6, h.y, h.z, 1.6, 2.1, 2.1));
  // the screw's head on the tube's lower right, facing out along n
  var cx = h.screw[0], cyy = h.screw[1], cz = h.z + Math.sqrt(h.r * h.r - (cyy - h.y) * (cyy - h.y));
  var head = { f: function (x, y, z) {
      var px = x - cx, py = y - cyy, pz = z - cz, a = py * n[1] + pz * n[2];
      var rx = px, ry = py - a * n[1], rz = pz - a * n[2], rad = Math.sqrt(rx * rx + ry * ry + rz * rz);
      var d = Math.max(rad - 2.5, Math.abs(a - 0.1) - 0.55);
      var t = rx * 0.6 + (ry * n[2] - rz * n[1]) * 0.8, slot = Math.max(Math.abs(t) - 0.35, 0.2 - a);
      return Math.max(d, -slot);
    }, b: [cx - 3.2, cyy - 3.2, cz - 3.2, cx + 3.2, cyy + 3.2, cz + 3.2] };
  return gsxPart().sdf("metal", tube, 0.36, { lip: 1.2 }).sdf("metal", rod, 0.22, { lip: 1.0 }).sdf("metal", head, 0.16, { lip: 1.0 }).out();
}

// ---------- barrel: the breech end showing in the window's gap, the shank in the frame, a straight 17.6 mm barrel to
// a rounded muzzle with a recessed crown; the bore dark inside
function gsxSbhBarrel(Lin) {
  var G = GSXS, S = GSX_SBH, x0 = S.L + 0.15, x1 = x0 + Lin * 25.4;
  var b = G.blend(0.4, G.cyl("x", x0, S.win[1] + 0.6, 0, 0, 7.4, 0.5), G.cyl("x", S.win[1] + 0.3, x1, 0, 0, 8.8, 1.0));
  b = G.sub(b, 0.25, G.cyl("x", x0 - 1, x1 + 1, 0, 0, 5.45, 0), G.cyl("x", x1 - 0.7, x1 + 1, 0, 0, 6.7, 0),
    { f: function (x, y, z) { var r = Math.sqrt(y * y + z * z); return Math.max(r - (6.6 - (x - x0) * 0.45), x0 - 0.5 - x, x - x0 - 2.6); }, b: [x0 - 1, -7, -7, x0 + 3, 7, 7] });
  return gsxPart().sdf("metal", b, 0.42, { lip: 1.2 })
    .kit("rubber", Q(5.3, x1 - 40, x1 - 1.6, 0, 0, 24).rotateY(Math.PI / 2))
    .out();
}

// ---------- Ruger's ramp front sight: a 7.2 mm base on the barrel with a pin near its front, a black 3.2 mm blade
// rising to the front; drawn at the muzzle of any barrel
function gsxSbhFront(Lin) {
  var G = GSXS, S = GSX_SBH, dx = S.L + 0.15 + Lin * 25.4 - S.fsMuzzle;
  var mv = function (P) { return P.map(function (p) { return [p[0] + dx, p[1], p[2]]; }); };
  var base = G.sub(G.extrude(gsxSbhSh(mv(S.fsBase)), 3.6, 0.6), 0, G.cyl("x", 100 + dx, 200 + dx, 0, 0, 8.65, 0));
  var blade = G.extrude(gsxSbhSh(mv(S.fsBlade)), 1.6, 0.3);
  var xp = 180.2 + dx;
  return gsxPart().sdf("metal", base, 0.22, { lip: 1.0 }).sdf("steel", blade, 0.2, { lip: 1.0 })
    .kit("metal", Q(0.75, 3.45, 3.85, xp, 11.0, 12), Q(0.75, -3.85, -3.45, xp, 11.0, 12))
    .out();
}

// ---------- Ruger's adjustable rear sight: a blued leaf in the strap's channel, a raised housing at its back with the
// windage screw on the right, the thin black blade with its square notch, the elevation screw on top
function gsxSbhRear() {
  var G = GSXS;
  var leaf = G.blend(0.6,
    G.extrude(gsxSbhSh([[-13.6, 11.2, 0], [-13.6, 15.6, 0.6], [-13.0, 16.8, 0.5], [-7.4, 16.8, 0.5], [-6.9, 16.0, 0.3], [14.4, 16.0, 1.5],
      [20.2, 14.1, 0.8], [20.2, 11.2, 0]]), 4.85, 0.6));
  leaf = G.sub(leaf, 0.2, G.box(-12.0, -10.0, 14, 18, -6, 6, 0));
  var blade = G.sub(G.box(-11.8, -10.2, 13.6, 18.3, -5.4, 5.4, 0.25), 0.15, G.box(-13, -9, 16.1, 19, -1.6, 1.6, 0));
  var wind = gsxSbhHead(-11.6, 13.6, 1.6, 4.85, 1, 0.6, 1, 90);
  var elev = G.sub(G.cyl("y", 15.6, 16.6, -4.4, 0, 1.7, 0.3), 0.1, G.box(-6.4, -2.4, 16.3, 17, -0.32, 0.32, 0));
  return gsxPart().sdf("metal", leaf, 0.2, { lip: 1.0 }).sdf("steel", blade, 0.16, { lip: 1.0 })
    .sdf("metal", wind, 0.14, { lip: 1.0 }).sdf("metal", elev, 0.14, { lip: 1.0 }).out();
}

// ---------- Super Blackhawk hammer: 6.8 mm body widening to a 12 mm spur, serrated across the spur's top
function gsxSbhHammer() {
  var S = GSX_SBH;
  var wf = function (x, y) { return 3.4 + 2.6 * gsxSs(-27.5, -32.5, x) * gsxSs(-8, -3, y); };
  var rf = function (x, y) { return x < -27 && y > -6 ? 1.3 : 0.6; };
  var s = GSXS.extrude(gsxShape(S.HM, 0, 0.18), wf, rf);
  var tex = function (x, y, z, nx, ny, nz) { return ny > 0.45 && x < -29.5 && x > -43.4 ? [3, 20 + Math.PI / 2, 0.95] : null; };
  return gsxPart().sdf("steelBright", s, 0.28, { lip: 1.0, tex: tex }).kit("steelBright", Q(2.4, -3.6, 3.6, -20, -39.5, 16)).out();
}

// ---------- trigger: smooth, polished on the factory gun
function gsxSbhTrigger(pol) {
  var s = GSXS.extrude(gsxShape(GSX_SBH.TR, 0, 0.18), 3.1, function (x, y) { return y > -52 ? 0.4 : 1.1; });
  return gsxPart().sdf(pol ? "steelBright" : "steel", s, 0.25, { lip: 1.0 }).out();
}

// ---------- grip frame and panels: the steel frame as a rounded solid (15.2 mm, round straps), the two wood panels
// domed from 9.4 mm off the centre plane at their edges to 15 in the middle (a 30 mm grip), no medallion
function gsxSbhGripPw() {
  if (gsxSbhGripPw.f) return gsxSbhGripPw.f;
  var Sp = gsxSbhSh(GSX_SBH.PN, 0.3), ub = gsxSaSoftDist(Sp, 1, 4.5);
  gsxSbhGripPw.S = Sp;
  gsxSbhGripPw.f = function (x, y) { return 9.4 + 5.6 * gsxSm(ub(x, y) / 13); };
  return gsxSbhGripPw.f;
}
function gsxSbhGrip() {
  var G = GSXS, S = GSX_SBH, pw = gsxSbhGripPw(), Sp = gsxSbhGripPw.S;
  var frame = G.extrude(gsxSbhSh(S.GF, 0.3), 7.6, 4.0);
  var panels = G.inter(G.extrude(Sp, pw, 2.2), { f: function (x, y, z) { return 7.2 - Math.abs(z); }, b: [-300, -300, -40, 300, 300, 40] }, 0.3);
  return gsxPart().sdf("metal", frame, 0.45, { lip: 1.2 }).sdf("grips", panels, 0.4, { lip: 1.0 }).out();
}
// the panel screw: a slotted head on the left, a plain escutcheon on the right, each sunk to the wood's face
function gsxSbhGripScrew() {
  var G = GSXS, s = GSX_SBH.gripScrew, pw = gsxSbhGripPw(), z = pw(s[0], s[1]) - 0.25;
  return gsxPart().sdf("metal", gsxSbhHead(s[0], s[1], s[2], -z, -1, 0.55, 1, 35), 0.16, { lip: 1.0 })
    .sdf("metal", gsxSbhHead(s[0], s[1], s[2], z, 1, 0.55, 0, 0), 0.16, { lip: 1.0 }).out();
}

// ---------- the assembly: swap the drawn parts in while the build has the Super Blackhawk's own frame
function gsxSbhPost(res, t) {
  if (!res || !res.parts || !gsxSbhOn(t)) return;
  var S = GSX_SBH, P = res.parts;
  var by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo, name, blurb) { var p = by(k); if (p && geo) { p.geo = geo; if (name) p.name = name; if (blurb) p.blurb = blurb; } return p; };
  var cache = function (k, fn) { return H("revolver/sbh/" + k, function () { return gsxSbhTry(k, fn); }); };
  var mv = function (k, d) { var p = by(k); if (p) p.at = [(p.at ? p.at[0] : 0) + d[0], (p.at ? p.at[1] : 0) + d[1], (p.at ? p.at[2] : 0) + d[2]]; return p; };
  var pk = function (slot) { return typeof Tc === "function" ? Tc(t, slot) : null; };   // the revolver platform's own pick lookup
  var bar = pk("barrel"), Lin = (bar && bar.p && (bar.p.lengthIn || bar.p.inches)) || 7.5, prof = bar && bar.p && bar.p.profile;
  var cyl = pk("cylinder"), fl = !!(cyl && cyl.p && cyl.p.fluted), ham = pk("hammer"), trg = pk("trigger"), gr = pk("grips"), sg = pk("sights");
  put("frame", cache("frame", gsxSbhFrame), null, "Ruger's solid steel cylinder frame, the serialised part: the top strap and the round recoil shield in one piece, with the Super Blackhawk's square-backed Dragoon trigger guard. The cylinder never leaves it except to clean; you load and unload through the gate on the right.");
  put("loading-gate", cache("gate", gsxSbhGate), null, "Hinged gate in the right side of the recoil shield. Open it and the cylinder turns freely, one chamber at a time lining up with it and the ejector rod; on a New Model it also blocks the hammer.");
  put("cylinder", cache("cyl/" + fl, function () { return gsxSbhCyl(fl); }));
  put("base-pin", cache("pin", gsxSbhPin), null, "The axle the cylinder turns on. Press the latch button on the frame's left and draw the pin out forward by its knurled head, and the cylinder drops out to the right.");
  put("ejector-housing", cache("housing", gsxSbhHousing), null, "Spring-loaded rod in a tube under the barrel's right side, held by one screw at its front: thumb its head back to punch an empty case out through the gate.");
  if (!prof || prof === "sa") put("barrel", cache("barrel/" + Lin, function () { return gsxSbhBarrel(Lin); }));
  var dxm = S.L + 0.15 + Lin * 25.4 - (42.2 + Lin * 25.4);       // the muzzle moves with the longer cylinder
  var front = sg && sg.p ? sg.p.front : null, rear = sg && sg.p ? sg.p.rear : null;
  if (front === "ramp") put("front-sight", cache("front/" + Lin, function () { return gsxSbhFront(Lin); }));
  else mv("front-sight", [dxm, 0, 0]);
  if (rear === "adjustable") put("rear-sight", cache("rear", gsxSbhRear), null, "Ruger's adjustable rear sight: a leaf in the top strap's channel with a square-notch blade; the screw on top raises or lowers it, the one on the right moves it sideways.");
  if (ham && ham.p && ham.p.gsxHam === "sbh") put("hammer", cache("hammer", gsxSbhHammer));
  var pol = !!(trg && trg.p && trg.p.gsxPol);
  put("trigger", cache("trigger/" + pol, function () { return gsxSbhTrigger(pol); }));
  if (gr && gr.p && gr.p.style === "plow") {
    put("grip", cache("grip", gsxSbhGrip), "Grip frame and panels", "Steel grip frame with Ruger's traditional plow-handle shape, and two hardwood panels on one screw. The long, rounded backstrap lets the gun roll up in the hand under a .44 Magnum's recoil.");
    var gsP = by("grip-screw"); if (gsP) { gsP.geo = cache("gripscrew", gsxSbhGripScrew); gsP.at = [0, 0, 0]; }
    var gp = by("grip"); if (gp) gp.at = [0, 0, 0];
  }
  // rounds to the real chamber circle, a little fatter (.44 Magnum, not the platform's .357)
  for (var i = 1; i <= 6; i++) {
    var r = by("round-" + i); if (!r || !r.geo) continue;
    var bb = gsxSbhBox(r.geo); if (!bb) continue;
    var ry = (bb[1] + bb[4]) / 2, rz = (bb[2] + bb[5]) / 2, ty = S.cy + (ry + 13) * S.rc / 13, tz = rz * S.rc / 13;
    r.geo = cache("round/" + i, function (geo, ry, rz) { return function () { return gsxSbhFat(geo, ry, rz, 1.12); }; }(r.geo, ry, rz));
    r.at = [(r.at ? r.at[0] : 0), (r.at ? r.at[1] : 0) + ty - ry, (r.at ? r.at[2] : 0) + tz - rz];
  }
  mv("cylinder-stop", [6.65, -1.85, 0]);
  mv("optic-rail", [0, S.top - 12.9, 0]); mv("optic", [0, S.top - 12.9, 0]);
  var F = res.anchors || {};
  F.cylinder = [24, S.cy, S.R + 2];
  F.barrel = [(S.fx + S.L + Lin * 25.4) / 2, -4, 10];
  if (F.sights) F.sights = [F.sights[0] + dxm, F.sights[1], F.sights[2]];
  F.trigger = [1, -68, 4];
  res.anchors = F;
}
// box of a part's geometry list [x0, y0, z0, x1, y1, z1]
function gsxSbhBox(list) {
  var b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  (list || []).forEach(function (it) { var g = it.geo; if (!g) return; g.computeBoundingBox(); var q = g.boundingBox;
    b[0] = Math.min(b[0], q.min.x); b[1] = Math.min(b[1], q.min.y); b[2] = Math.min(b[2], q.min.z);
    b[3] = Math.max(b[3], q.max.x); b[4] = Math.max(b[4], q.max.y); b[5] = Math.max(b[5], q.max.z); });
  return b[0] < 1e8 ? b : null;
}
// a round's geometry scaled across its own axis (y, z about (cy, cz)) by k
function gsxSbhFat(list, cy, cz, k) {
  return list.map(function (it) {
    var g = it.geo.clone(); g.translate(0, -cy, -cz); g.scale(1, k, k); g.translate(0, cy, cz);
    g.computeBoundingBox(); g.computeBoundingSphere();
    return { geo: g, mat: it.mat };
  });
}
