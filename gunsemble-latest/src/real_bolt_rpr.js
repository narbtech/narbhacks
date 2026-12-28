// ---------- Ruger Precision Rifle (18095, 6.5 Creedmoor, 24 in) drawn after Ruger's straight right-side photo
// (www.ruger.com productImages/18095/detail/1.jpg, levelled by 0.53 deg). Scale 1.1758 px/mm from the top rail's
// teeth (10.01 mm pitch), checked on the barrel (.850 in at the muzzle) and the M-LOK slots (40 mm pitch once the
// side faces' perspective is taken out). x from the bolt face (the photo's px 673, from the 24 in barrel ending
// 15 mm inside the brake), y up from the bore. It replaces the bolt platform's generic chassis drawing while the
// stock is the RPR's own (ff-rpr-stock). Widths are estimates from Ruger's three-quarter photos. No markings: the
// chassis' logo, the handguard's and receiver's lettering, the selector's words and the buttpad's emblems are not
// drawn.
var GSX_PRR = {
  id: "ruger-precision-rifle",
  // the steel upper: flat sides, the rail's base on top, a tall rear block over the grip; the rear block reaches
  // down to the hinge's bottom; 16 mm either side of the bore
  UP: [[-257.0, 14.5, 1.5], [-253.4, 17.1, 1.0], [-207.5, 17.6, 0.6], [-205.0, 20.5, 0.6], [13.0, 20.5, 0.8], [13.0, -13.0, 0.6],
    [-186.0, -13.0, 0], [-186.0, -25.5, 0.8], [-217.7, -25.5, 0.8], [-219.4, -32.3, 0.8], [-241.0, -32.3, 0], [-241.0, -37.0, 0.8],
    [-257.0, -37.0, 1.5]],
  wU: 16.0,
  port: [-104.0, -32.0, -1.4, 14.4],        // the ejection port (right side), a slot with round ends
  chan: [-250.0, -146.0, 2.5, 9.5],         // the slot the handle travels back in (right side): the bolt shows in it
  lever: [[-252.0, -15.5, 2.5], [-229.0, -15.5, 2.5], [-233.0, -25.0, 2.0], [-250.0, -25.0, 2.0]],
  // the 20 MOA rail: Picatinny teeth from -184.6 to 13.6, tops 31.7 at the rear falling to 30.7 at the front,
  // slots 2.6 deep on a 10.01 pitch with a land centred at x 1.25
  rail: { x0: -184.6, x1: 13.6, topR: 31.7, topF: 30.7, base: 20.5, land: 1.25, pitch: 10.01 },
  // the bronze chassis: the body round the magazine well and the trigger, the guard, the raised well panel
  LO: [[12.5, -13.0, 0.6], [12.5, -34.0, 2.0], [10.2, -37.4, 2.0], [0.9, -40.6, 2.0], [-6.0, -43.3, 2.0], [-12.8, -45.6, 2.0],
    [-17.2, -48.6, 1.5], [-16.6, -58.4, 2.0], [-14.6, -62.2, 1.0], [-14.6, -66.3, 1.0], [-16.4, -67.6, 0.8], [-26.4, -67.4, 2.0],
    [-35.7, -63.9, 3.0], [-44.2, -63.9, 3.0], [-78.2, -70.6, 8.0], [-98.0, -74.0, 3.0], [-105.0, -74.0, 1.5], [-116.0, -62.0, 2.0],
    [-122.0, -52.0, 1.0], [-187.0, -52.0, 1.5], [-216.0, -52.7, 2.0], [-217.7, -47.6, 3.0], [-224.5, -39.9, 3.0], [-231.3, -36.5, 2.0],
    [-241.0, -36.5, 0.8], [-241.0, -32.3, 0], [-219.4, -32.3, 0], [-217.7, -25.5, 0], [-186.0, -25.5, 0], [-186.0, -13.0, 0]],
  wL: 16.5,
  GD: [[-190.0, -49.0, 1.0], [-183.7, -54.5, 1.5], [-183.7, -81.6, 1.5], [-179.5, -83.3, 1.5], [-133.5, -82.6, 2.0], [-130.1, -80.8, 2.0],
    [-127.6, -76.5, 3.0], [-124.2, -69.7, 3.0], [-119.9, -66.0, 2.0], [-114.0, -58.0, 2.0], [-118.0, -49.0, 1.0]],
  GO: [[-177.6, -52.4, 3.5], [-131.2, -52.4, 3.5], [-129.4, -58.0, 4.0], [-131.6, -77.8, 3.0], [-177.6, -78.0, 3.0]],
  wG: 6.5,
  MW: [[-130.5, -14.0, 2.0], [-19.0, -14.0, 2.0], [-17.4, -47.5, 2.5], [-20.2, -61.5, 2.0], [-36.0, -63.2, 3.0], [-44.2, -63.2, 3.0],
    [-78.2, -69.9, 8.0], [-98.0, -73.2, 3.0], [-104.6, -73.2, 2.0], [-111.4, -66.0, 2.0]],
  paddle: [[-111.2, -64.0, 0.8], [-108.2, -64.0, 0.8], [-108.0, -76.0, 1.5], [-109.2, -90.5, 1.2], [-110.8, -90.8, 1.0], [-111.6, -76.0, 1.5]],
  // the safety selector above the grip (right side): hub and lever, the words beside it not drawn
  safety: { hub: [-193.13, -37.63, 5.2], tip: [-213.47, -39.41, 2.6] },
  // the free-float handguard: an octagon 46 x 48.5 mm (side flats from -12 to 6, top and bottom flats 22 wide),
  // M-LOK slots along the sides, slanted lightening slots on the upper facets, the clamp screw at the back
  hg: { x0: 13.6, x1: 398.0, top: 23.0, bot: -25.5, w: 23.0, sideLo: -12.0, sideHi: 6.0, flat: 11.0, wall: 3.0 },
  mlok: { c0: 89.2, pitch: 40.0, n: 8, y: -3.6, len: 32.0, wid: 7.0 },
  lite: { c0: 80.2, pitch: 40.0, n: 8, y0: 10.4, y1: 19.6, len: 31.5, shear: 3.2 },
  hgScrew: [24.0, -1.0, 3.4],
  // the heavy-contour barrel seen past the handguard (23.8 mm at 400, 22.1 mm at 590), the relief before the
  // thread, the brake from 597 to 655 with three side ports
  bbl: { x0: 13.0, r0: 13.6, xa: 400.0, ra: 11.9, xb: 590.0, rb: 11.05, rel: 10.2, sh: 597.0, ten: 7.9, mz: 612.0 },
  brake: { len: 57.9, r: 11.9, ports: [[21.0, 30.0], [34.0, 42.0], [46.0, 53.0]], py: [-7.6, 7.0] },
  // the bolt handle: the shaft from its root by the bolt down and out to the knob; Ruger's tapered knob
  handle: { a: [-142.0, 5.0, 12.5], b: [-150.5, -27.5, 27.0], c: [-157.5, -49.5, 33.0], rS: 3.6, rB: 4.8, rC: 10.4 },
  // the Marksman trigger's blade (the rest is inside the chassis)
  TR: [[-152.5, -51.5, 0], [-149.4, -51.5, 0], [-149.8, -57.6, 3.0], [-152.4, -66.0, 4.0], [-156.2, -72.6, 1.6], [-158.6, -71.8, 1.0],
    [-155.6, -65.4, 4.0], [-153.4, -58.0, 3.0]],
  // Magpul MOE-K2-XL grip
  GR: [[-243.0, -45.5, 1.5], [-233.9, -56.9, 3.0], [-232.2, -60.3, 2.0], [-232.2, -67.1, 3.0], [-236.4, -74.8, 6.0], [-238.1, -80.0, 10.0],
    [-241.5, -99.5, 20.0], [-247.5, -128.4, 20.0], [-250.0, -139.4, 8.0], [-252.6, -147.9, 3.0], [-251.4, -149.8, 2.0],
    [-242.4, -153.0, 6.0], [-218.6, -157.3, 8.0], [-203.3, -159.0, 3.0], [-198.2, -154.7, 2.0], [-198.4, -151.3, 2.0],
    [-202.2, -145.4, 4.0], [-201.6, -136.9, 6.0], [-199.9, -125.0, 8.0], [-198.2, -113.9, 8.0], [-196.5, -102.9, 8.0],
    [-194.8, -91.8, 6.0], [-193.1, -88.4, 3.0], [-189.7, -85.0, 2.0], [-185.5, -83.6, 0.8], [-185.5, -50.0, 0], [-216.0, -50.0, 0]],
  // Magpul PMAG 10 7.62 AC (the AICS-pattern magazine Ruger ships): the body inside the well, the floor plate wedge
  MG: [[-101.2, -40.0, 0], [-19.4, -40.0, 0], [-20.6, -85.0, 2.0], [-18.8, -89.3, 1.5], [-18.6, -100.8, 1.2], [-101.0, -100.8, 1.2],
    [-101.2, -89.3, 1.5]],
  FP: [[-101.4, -99.8, 1.0], [-18.4, -99.8, 1.0], [-18.6, -101.4, 1.2], [-22.1, -103.9, 2.5], [-53.6, -108.1, 6.0], [-81.6, -111.4, 6.0],
    [-96.1, -112.2, 2.5], [-100.6, -109.7, 1.5], [-101.4, -104.6, 1.0]],
  magPad: [-74.2, -36.7, -95.8, -88.3],
  // the folding stock: hinge, the bronze body with two windows, the black cheek riser and its post, the upper bar
  // with its slot, the skeleton frame under it, the buttpad's holder and the rubber pad
  hinge: [-270.5, -257.0, -37.0, 14.5],
  latch: [-257.0, -243.0, -30.0, -12.5],
  BODY: [[-267.6, 3.0, 1.5], [-268.6, 12.4, 2.5], [-271.3, 12.8, 1.0], [-293.0, 12.8, 1.5], [-300.2, 1.7, 3.0], [-308.7, -3.8, 2.0],
    [-378.5, -3.6, 1.0], [-380.6, -6.0, 1.0], [-380.6, -16.6, 1.0], [-388.7, -17.4, 1.0], [-429.4, -17.4, 1.5], [-429.4, -43.4, 1.5],
    [-396.3, -44.4, 3.0], [-305.3, -45.2, 3.0], [-289.2, -30.6, 4.0], [-273.0, -28.9, 2.0], [-267.6, -26.3, 1.5]],
  win: [[[-294.3, -20.0, 2.0], [-294.3, -25.5, 2.0], [-297.7, -31.4, 2.5], [-324.8, -34.0, 2.5], [-327.4, -28.9, 2.0], [-324.0, -21.2, 2.0], [-321.5, -19.4, 1.5]],
    [[-334.6, -19.2, 1.5], [-335.1, -24.6, 2.0], [-339.3, -31.4, 2.5], [-365.7, -34.8, 2.5], [-368.3, -31.4, 2.0], [-365.7, -22.1, 2.0], [-364.0, -19.6, 1.5]]],
  RIS: [[-441.4, 14.5, 1.5], [-438.9, 17.1, 1.0], [-400.6, 16.2, 2.0], [-296.0, 14.6, 1.5], [-293.4, 13.2, 1.0], [-301.6, 4.0, 1.0],
    [-441.0, 4.0, 1.0], [-441.2, 11.1, 1.0]],
  POST: [[-440.0, 5.0, 0.5], [-302.6, 5.0, 0.5], [-309.0, -3.8, 1.0], [-378.5, -3.6, 1.0], [-380.6, -6.0, 1.0], [-380.6, -16.8, 1.0],
    [-428.6, -16.8, 1.0], [-428.6, -4.2, 1.0]],
  rack: [-428.0, -305.0, 5.6, 10.0],
  riserKnob: [-409.0, -6.2, 5.2],
  lopKnob: [-405.0, -33.6, 6.2],
  BAR: [[-473.0, -17.8, 1.0], [-427.0, -17.8, 1.0], [-427.0, -41.0, 1.0], [-473.0, -41.0, 1.0]],
  barSlot: [-455.0, -432.0, -36.4, -30.8],
  FR: [[-473.0, -42.0, 0.8], [-352.0, -45.0, 2.0], [-350.4, -47.0, 1.5], [-353.8, -51.8, 2.0], [-387.8, -51.8, 2.5], [-390.4, -56.9, 3.0],
    [-392.1, -63.7, 3.0], [-394.6, -71.4, 2.0], [-390.4, -74.8, 2.0], [-379.3, -77.4, 3.0], [-375.9, -84.0, 3.0], [-382.7, -103.7, 3.0],
    [-387.8, -108.8, 3.0], [-392.1, -111.4, 2.0], [-447.4, -111.4, 1.0], [-448.2, -110.5, 1.0], [-473.0, -110.5, 0.8]],
  FH: [[[-463.5, -64.6, 2.0], [-461.0, -62.9, 2.0], [-443.1, -57.8, 2.5], [-438.9, -62.0, 2.5], [-432.0, -73.1, 3.0], [-387.8, -85.0, 3.0],
    [-386.1, -88.8, 2.0], [-389.5, -99.5, 3.0], [-392.1, -102.9, 2.5], [-455.9, -101.2, 3.0], [-463.5, -93.5, 3.0]],
    [[-432.0, -51.8, 1.5], [-402.3, -51.0, 2.0], [-398.9, -55.6, 2.0], [-402.3, -65.4, 2.0], [-406.5, -70.5, 2.0], [-424.4, -65.4, 2.0], [-432.0, -54.4, 1.5]]],
  slingHole: [-455.3, -51.2, 3.3],
  PAD: [[-472.0, 7.7, 1.0], [-497.0, 7.7, 3.0], [-500.0, 6.5, 2.0], [-500.0, -119.6, 2.0], [-498.4, -120.4, 2.0], [-478.8, -120.7, 2.0],
    [-476.3, -117.3, 1.0], [-476.3, -110.6, 0.6], [-472.0, -110.6, 0.6]],
  RUB: [[-499.0, 7.0, 1.0], [-501.8, 6.0, 3.0], [-505.2, 2.6, 2.5], [-506.9, -4.2, 2.0], [-506.9, -12.7, 3.0], [-503.0, -44.0, 40.0],
    [-501.8, -80.0, 40.0], [-502.6, -110.5, 3.0], [-503.5, -113.9, 2.0], [-499.0, -119.9, 1.0]],
  // where the sling and the bipod hang: a QD stud on the frame's bottom bar, an M-LOK stud under the handguard
  studR: [-452.0, -111.4], studF: [330.0, -25.5], bipodAt: [352.0, -25.5]
};

function gsxPrrOn(t) { return !!t && t.firearmId === GSX_PRR.id; }
function gsxPrrPick(t, slot) { return t && t.picks && typeof Xi === "function" ? Xi(t, slot) : null; }
function gsxPrrFac(t, slot) { var c = gsxPrrPick(t, slot); return !!(c && c.p && c.p.gsxOnlyFa === GSX_PRR.id); }
function gsxPrrSh(pts, cs) { return gsxShape(pts, 0, cs || 0.3); }
function gsxPrrTry(name, fn) { return gsxPs90Try("prr-" + name, fn); }
// the drawing is Ruger's photo at true size, so the generic size fit is not applied (hooks.py: Q2t)
function gsxPrrFitPost(res, t, e) {
  if (t && t.id === "bolt" && e === GSX_PRR.id) return { applied: false, fit: null, reason: "Drawn after Ruger's photo at true size" };
  return null;
}
// a slot with round ends in the x-y plane, cut along z between z0 and z1
function gsxPrrSlot(x0, x1, y0, y1, z0, z1) {
  var r = (y1 - y0) / 2, cy = (y0 + y1) / 2, a = x0 + r, b = x1 - r;
  return { f: function (x, y, z) { var dx = x < a ? a - x : x > b ? x - b : 0; return Math.max(Math.hypot(dx, y - cy) - r, z0 - z, z - z1); },
    b: [x0 - 1, y0 - 1, z0 - 1, x1 + 1, y1 + 1, z1 + 1] };
}

// ---------- the upper receiver
function gsxPrrUpper() {
  var G = GSXS, S = GSX_PRR, w = S.wU;
  var body = G.extrude(gsxPrrSh(S.UP), w, 1.4);
  var bore = G.cyl("x", -250, 14, 0, 0, 12.6, 0);
  var port = gsxPrrSlot(S.port[0], S.port[1], S.port[2], S.port[3], 4, w + 2);
  var chan = gsxPrrSlot(S.chan[0], S.chan[1], S.chan[2], S.chan[3], 4, w + 2);
  var up = G.sub(body, 0.6, bore, port, chan);
  var lev = G.extrude(gsxPrrSh(S.lever, 0.25), 1.6, 0.6, w);
  return gsxPart().sdf("metal", up, 0.4, { lip: 1.0 }).sdf("black", lev, 0.3, { lip: 0.8 }).out();
}

// ---------- the 20 MOA Picatinny rail on the upper
function gsxPrrRail() {
  var R = GSX_PRR.rail, x0 = R.x0, x1 = R.x1;
  var top = function (x) { return R.topF + (R.topR - R.topF) * (x1 - x) / (x1 - x0); };
  // cross-section (z, height below the top): top flat 15.2 wide, 45 deg out to 21.2, 45 deg in to the 16.6 neck
  var prof = gsxPrrSh([[-7.6, 0, 0.4], [7.6, 0, 0.4], [10.6, -3.0, 0.3], [8.3, -5.3, 0.3], [8.3, -7.0, 0.6], [12.0, -7.4, 0.8], [12.0, -12.0, 0],
    [-12.0, -12.0, 0], [-12.0, -7.4, 0.8], [-8.3, -7.0, 0.6], [-8.3, -5.3, 0.3], [-10.6, -3.0, 0.3]], 0.2);
  var rail = { f: function (x, y, z) {
      var t = top(x), d = prof.d(z, y - t);
      d = Math.max(d, R.base - y);
      // Picatinny slots 5.23 wide, down to 2.6 under the top
      var k = Math.round((x - R.land - R.pitch / 2) / R.pitch), c = R.land + R.pitch / 2 + k * R.pitch;
      if (c > x0 + 4 && c < x1 - 4) d = Math.max(d, Math.min(2.615 - Math.abs(x - c), y - (t - 2.6)));
      return Math.max(d, x0 - x, x - x1);
    }, b: [x0 - 1, R.base - 1, -13, x1 + 1, R.topR + 1, 13] };
  return gsxPart().sdf("black", rail, 0.28, { lip: 1.0 }).out();
}

// ---------- the chassis (lower receiver)
function gsxPrrLower() {
  var G = GSXS, S = GSX_PRR;
  var body = G.extrude(gsxPrrSh(S.LO), S.wL, 1.6);
  var guard = G.sub(G.extrude(gsxPrrSh(S.GD), S.wG, 2.2), 1.0, G.extrude(gsxPrrSh(S.GO), S.wG + 4, 0));
  var panel = G.extrude(gsxPrrSh(S.MW), S.wL + 1.1, 0.9);
  var lo = G.blend(1.2, body, guard, panel);
  // the trigger's slot through the guard's top and the well's mouth under the magazine
  var tslot = G.box(-159, -147, -56, -40, -3.2, 3.2, 0.5), mouth = G.box(-100.6, -19.9, -80, -40, -12.7, 12.7, 1.0);
  lo = G.sub(lo, 0.5, tslot, mouth);
  var pad = G.extrude(gsxPrrSh(S.paddle, 0.2), 6.0, 0.8);
  return gsxPart().sdf("furniture", lo, 0.42, { lip: 1.2 }).sdf("black", pad, 0.3, { lip: 0.8 }).out();
}
function gsxPrrSafety() {
  var G = GSXS, S = GSX_PRR.safety, z0 = GSX_PRR.wL - 0.6, h = S.hub, tp = S.tip;
  var hub = G.cyl("z", z0, z0 + 2.4, h[0], h[1], h[2], 0.6);
  var lev = G.capsule(h[0], h[1], z0 + 1.4, tp[0], tp[1], z0 + 1.4, 2.4, 1.6);
  var axle = G.cyl("z", -z0 - 1.4, z0, h[0], h[1], 2.4, 0);
  return gsxPart().sdf("black", G.blend(0.8, hub, lev, axle), 0.27, { lip: 0.8 }).out();
}

// ---------- the handguard
function gsxPrrHgSec() {
  if (gsxPrrHgSec.s) return gsxPrrHgSec.s;
  var H0 = GSX_PRR.hg, w = H0.w, f = H0.flat;
  gsxPrrHgSec.s = gsxPrrSh([[-f, H0.top, 2.0], [f, H0.top, 2.0], [w, H0.sideHi, 2.0], [w, H0.sideLo, 2.0], [f, H0.bot, 2.0], [-f, H0.bot, 2.0],
    [-w, H0.sideLo, 2.0], [-w, H0.sideHi, 2.0]], 0.25);
  return gsxPrrHgSec.s;
}
function gsxPrrHg() {
  var G = GSXS, S = GSX_PRR, H0 = S.hg, sec = gsxPrrHgSec(), M = S.mlok, L = S.lite;
  var outer = G.inter({ f: function (x, y, z) { return sec.d(z, y); }, b: [H0.x0 - 1, H0.bot - 1, -H0.w - 1, H0.x1 + 1, H0.top + 1, H0.w + 1] },
    G.box(H0.x0, H0.x1, -40, 40, -40, 40, 0), 1.2);
  var inner = { f: function (x, y, z) { return Math.max(sec.d(z, y) + H0.wall, H0.x0 + 9 - x); }, b: [H0.x0 + 8, H0.bot, -H0.w, H0.x1 + 2, H0.top, H0.w] };
  var r = M.wid / 2;
  var mlok = { f: function (x, y, z) {
      var k = Math.max(0, Math.min(M.n - 1, Math.round((x - M.c0) / M.pitch))), c = M.c0 + k * M.pitch;
      var dx = Math.max(Math.abs(x - c) - (M.len / 2 - r), 0);
      return Math.hypot(dx, y - M.y) - r;
    }, b: [M.c0 - 20, M.y - r - 1, -30, M.c0 + (M.n - 1) * M.pitch + 20, M.y + r + 1, 30] };
  // the upper slots: a parallelogram as seen from the side, its ends leaning forward at the top
  var lh = (L.y1 - L.y0) / 2, lc = (L.y0 + L.y1) / 2, lr = 2.6;
  var lite = { f: function (x, y, z) {
      var k = Math.max(0, Math.min(L.n - 1, Math.round((x - L.c0) / L.pitch))), c = L.c0 + k * L.pitch;
      var u = x - c - L.shear * (y - lc) / (2 * lh), v = y - lc;
      var qx = Math.abs(u) - (L.len / 2 - lr), qy = Math.abs(v) - (lh - lr);
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - lr;
    }, b: [L.c0 - 20, L.y0 - 1, -30, L.c0 + (L.n - 1) * L.pitch + 20, L.y1 + 1, 30] };
  var hg = G.sub(outer, 0.5, inner, mlok, lite);
  // the clamp screw's socket head, both sides
  var sc = S.hgScrew, sk = { f: function (x, y, z) { return Math.max(Math.hypot(x - sc[0], y - sc[1]) - sc[2], Math.abs(Math.abs(z) - H0.w - 0.1) - 0.5); }, b: [sc[0] - 4, sc[1] - 4, -H0.w - 1, sc[0] + 4, sc[1] + 4, H0.w + 1] };
  var hex = { f: function (x, y, z) { var dx = Math.abs(x - sc[0]), dy = Math.abs(y - sc[1]); return Math.max(Math.max(dx * 0.866 + dy * 0.5, dy) - 1.25, H0.w - 0.2 - Math.abs(z)); }, b: [sc[0] - 2, sc[1] - 2, -H0.w - 1, sc[0] + 2, sc[1] + 2, H0.w + 1] };
  var screws = G.sub(sk, 0.2, hex);
  return gsxPart().sdf("furniture", hg, 0.45, { lip: 1.2 }).sdf("black", screws, 0.25, { lip: 0.8 }).out();
}

// ---------- the barrel and the brake
function gsxPrrBarrel() {
  var B = GSX_PRR.bbl;
  var prof = gsxPrrSh([[B.x0, 0, 0], [B.x0, B.r0, 0.6], [B.xa, B.ra, 0], [B.xb, B.rb, 0.6], [B.xb + 0.8, B.rel, 0.4], [B.sh, B.rel, 0.4],
    [B.sh + 0.6, B.ten, 0.3], [B.mz, B.ten, 0.3], [B.mz, 0, 0]], 0.25);
  var bar = GSXS.sub(GSXS.revolveX(prof, 0, 0), 0.3, GSXS.cyl("x", B.mz - 30, B.mz + 2, 0, 0, 3.3, 0));
  return gsxPart().sdf("metal", bar, 0.4, { lip: 1.0 }).out();
}
function gsxPrrBrake() {
  var G = GSXS, K = GSX_PRR.brake, L = K.len, r = K.r;
  var body = G.revolveX(gsxPrrSh([[0, 0, 0], [0, r - 1.2, 0.4], [1.0, r, 0.6], [L - 2.0, r, 1.0], [L, r - 3.2, 0.8], [L, 0, 0]], 0.25), 0, 0);
  var cuts = K.ports.map(function (p) { return G.box(p[0], p[1], K.py[0], K.py[1], -20, 20, 1.6); });
  cuts.push(G.cyl("x", -1, L + 1, 0, 0, 4.2, 0));
  cuts.push(G.cyl("x", -1, 15, 0, 0, GSX_PRR.bbl.ten + 0.1, 0));
  return gsxPart().sdf("black", G.sub.apply(null, [body, 0.6].concat(cuts)), 0.3, { lip: 1.0 }).out();
}

// ---------- the bolt handle and knob
function gsxPrrHandle() {
  var G = GSXS, Hh = GSX_PRR.handle, a = Hh.a, b = Hh.b;
  var shaft = G.capsule(a[0], a[1], a[2], b[0], b[1], b[2], Hh.rS, Hh.rS + 0.3);
  var root = G.cyl("z", a[2] - 3.5, a[2] + 2.0, a[0], a[1], 5.2, 1.0);
  return gsxPart().sdf("steel", G.blend(2.0, shaft, root), 0.3, { lip: 1.0 }).out();
}
function gsxPrrKnobC() { return GSX_PRR.handle.c.slice(); }
function gsxPrrKnob() {
  var G = GSXS, Hh = GSX_PRR.handle, b = Hh.b, c = Hh.c;
  var taper = G.capsule(b[0], b[1], b[2], c[0], c[1], c[2], Hh.rB, Hh.rC - 1.6);
  var ball = G.ellipsoid(c[0] - 0.4, c[1] - 1.2, c[2], Hh.rC, Hh.rC + 0.6, Hh.rC);
  return gsxPart().sdf("black", G.blend(5.0, taper, ball), 0.3, { lip: 1.0 }).out();
}
function gsxPrrTrigger() {
  var s = GSXS.extrude(gsxPrrSh(GSX_PRR.TR, 0.18), 3.0, function (x, y) { return y > -56 ? 0.4 : 1.2; });
  return gsxPart().sdf("black", s, 0.25, { lip: 1.0 }).out();
}

// ---------- the grip: a near-vertical polymer grip, its sides textured below the web
function gsxPrrGrip() {
  var G = GSXS, S = GSX_PRR;
  var wf = function (x, y) { return 13.6 - 2.4 * gsxSs(-205, -192, x); };
  var g = G.extrude(gsxPrrSh(S.GR, 0.3), wf, 4.6);
  var tex = function (x, y, z, nx, ny, nz) { return Math.abs(nz) > 0.55 && y < -78 && y > -150 && x < -205 ? [1, 0, 1.1] : null; };
  return gsxPart().sdf("polymer", g, 0.42, { lip: 1.0, tex: tex }).out();
}

// ---------- the magazine (the cartridges at its lips are the platform's, moved in)
function gsxPrrMag() {
  var G = GSXS, S = GSX_PRR, p = S.magPad;
  var body = G.extrude(gsxPrrSh(S.MG), 12.2, 1.4);
  var fp = G.extrude(gsxPrrSh(S.FP), 12.8, 1.8);
  var pad = G.extrude(gsxPrrSh([[p[0], p[3], 2.4], [p[1], p[3], 2.4], [p[1], p[2], 2.4], [p[0], p[2], 2.4]], 0.25), 12.9, 0.7);
  // the upper half stands 0.5 mm in behind a sloping line from the rear to the front of the well's mouth
  var step = { f: function (x, y, z) { var l = -86.7 + (x + 100) * (18.4 / 77); return Math.max(l - y, 11.7 - Math.abs(z)); }, b: [-102, -90, -14, -18, -40, 14] };
  var mag = G.sub(G.blend(0.8, body, fp, pad), 0.4, step);
  return gsxPart().sdf("polymer", mag, 0.35, { lip: 1.0 }).out();
}

// ---------- the folding stock and the pad
function gsxPrrStock() {
  var G = GSXS, S = GSX_PRR, h = S.hinge, l = S.latch;
  var hinge = G.blend(1.5, G.box(h[0], h[1], h[2], h[3], -15.5, 15.5, 2.5), G.box(l[0], l[1], l[2], l[3], -12.0, 12.0, 2.0));
  var button = G.cyl("z", 15.0, 16.6, -263.8, -11.0, 4.6, 0.7);
  var body = G.sub.apply(null, [G.extrude(gsxPrrSh(S.BODY), 13.5, 2.0), 0.6].concat(S.win.map(function (w) { return G.extrude(gsxPrrSh(w), 20, 0); })));
  var ris = G.extrude(gsxPrrSh(S.RIS), 17.0, 2.4);
  var post = G.extrude(gsxPrrSh(S.POST), 11.0, 1.4);
  var rk = S.rack, rack = { f: function (x, y, z) { var c = Math.round(x / 4.2) * 4.2; return Math.max(Math.abs(x - c) - 0.9, rk[2] - y, y - rk[3], rk[0] - x, x - rk[1], 15.8 - Math.abs(z)); }, b: [rk[0] - 1, rk[2] - 1, -19, rk[1] + 1, rk[3] + 1, 19] };
  var riser = G.sub(G.union(ris, post), 0.3, rack);
  var bar = G.sub(G.extrude(gsxPrrSh(S.BAR), 9.0, 1.2), 0.5, G.box(S.barSlot[0], S.barSlot[1], S.barSlot[2], S.barSlot[3], -12, 12, 2.6));
  var frame = G.sub.apply(null, [G.extrude(gsxPrrSh(S.FR), 7.5, 1.8), 0.6].concat(S.FH.map(function (w) { return G.extrude(gsxPrrSh(w), 12, 0); }),
    [G.cyl("z", -12, 12, S.slingHole[0], S.slingHole[1], S.slingHole[2], 0)]));
  var pad = G.extrude(gsxPrrSh(S.PAD), 17.5, 2.6);
  var rkn = S.riserKnob, lk = S.lopKnob;
  var knobs = G.union(G.cyl("z", 10.6, 18.0, rkn[0], rkn[1], rkn[2], 1.0), G.cyl("z", 13.0, 19.4, lk[0], lk[1], lk[2], 1.4));
  var knurl = function (x, y, z, nx, ny, nz) { return Math.abs(nz) < 0.6 && z > 10 && Math.hypot(x - rkn[0], y - rkn[1]) < 6 ? [2, 0.78, 0.8] : null; };
  return gsxPart().sdf("furniture", body, 0.45, { lip: 1.2 })
    .sdf("black", G.union(hinge, button, riser, bar, frame, pad), 0.45, { lip: 1.2 })
    .sdf("black", knobs, 0.3, { lip: 0.8, tex: knurl }).out();
}
function gsxPrrPad() {
  var s = GSXS.extrude(gsxPrrSh(GSX_PRR.RUB), 17.0, 2.4);
  var tex = function (x, y, z, nx, ny, nz) { return nx < -0.6 ? [3, 90, 3.4] : null; };
  return gsxPart().sdf("rubber", s, 0.4, { lip: 1.0, tex: tex }).out();
}

// ---------- the parts list (called from gsxBoltAssemble after the bolt rifle's assembler): the RPR's drawing
// swapped in while its own stock is on, the scope moved onto the 20 MOA rail, the bipod and sling onto the chassis
function gsxPrrPost(res, t) {
  if (!res || !res.parts || !gsxPrrOn(t) || !gsxPrrFac(t, "stock")) return;
  var S = GSX_PRR, P = res.parts, F = res.anchors || {};
  var by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo, name, blurb) { var p = by(k); if (p && geo) { p.geo = geo; if (name) p.name = name; if (blurb) p.blurb = blurb; } return p; };
  var cache = function (k, fn) { return H("bolt/prr/" + k, function () { return gsxPrrTry(k, fn); }); };
  for (var i = P.length - 1; i >= 0; i--) if (P[i] && /^(recoil-lug|front-action-screw|rear-action-screw)$/.test(P[i].key)) P.splice(i, 1);
  put("receiver", cache("upper", gsxPrrUpper), "Upper receiver", "Ruger's one-piece steel upper: the bolt rides in it, the barrel screws into its nose and the free-float handguard clamps round it. The handle travels back along the slot behind the port.");
  if (by("scope-base")) put("scope-base", cache("rail", gsxPrrRail), null, null);
  var mz = by("muzzle") || by("suppressor") || by("thread-protector"), V = mz && mz.at ? mz.at[0] : null;
  if (gsxPrrFac(t, "barrel")) {
    put("barrel", cache("barrel", gsxPrrBarrel));
    if (mz && V != null) {
      var dmx = S.bbl.sh - V;
      ["muzzle", "suppressor", "thread-protector", "muzzle-device"].forEach(function (k) { var q = by(k); if (q && q.at) q.at = [q.at[0] + dmx, q.at[1], q.at[2]]; });
      if (gsxPrrFac(t, "muzzle") && by("muzzle")) by("muzzle").geo = cache("brake", gsxPrrBrake);
      if (F.muzzle) F.muzzle = [F.muzzle[0] + dmx, F.muzzle[1], F.muzzle[2]];
    }
  }
  var hp = put("bolt-handle", cache("handle", gsxPrrHandle));
  var kp = by("bolt-knob");
  if (kp) {
    if (gsxPrrFac(t, "boltKnob")) { kp.geo = cache("knob", gsxPrrKnob); kp.at = [0, 0, 0]; }
    else { var kc = gsxPrrKnobC(), m0 = typeof MT !== "undefined" ? MT : [-219, -13, 44]; kp.at = [kc[0] - m0[0], kc[1] - m0[1], kc[2] - m0[2]]; }
  }
  if (gsxPrrFac(t, "trigger")) put("trigger", cache("trigger", gsxPrrTrigger));
  var bm = by("bottom-metal"), lowerGroup = bm ? bm.group : (by("stock") || {}).group;
  if (bm) { bm.geo = cache("lower", gsxPrrLower); bm.name = "Chassis (lower receiver)"; bm.blurb = "Aluminium chassis in Ruger's Smoked Bronze Cerakote: it holds the trigger, the AR-style safety and grip, takes AICS-pattern magazines and carries the folding stock's hinge at the back."; bm.at = [0, 0, 0]; }
  var mg = by("magazine"), mgc = gsxPrrPick(t, "magazine");
  if (mg && mgc && mgc.id === "ba-mag-aics10") {
    var rounds = (mg.geo || []).filter(function (it) { return it && /brass|copper|nickel/.test(it.mat || ""); });
    var rg = H("bolt/prr/rounds", function () { return rounds.map(function (it) { var g = it.geo.clone(); g.applyMatrix4(new pt.Matrix4().makeTranslation(16, 0, 0)); return Object.assign({}, it, { geo: g }); }); });
    mg.geo = (cache("mag", gsxPrrMag) || []).concat(rg);
    mg.name = "Magpul PMAG 10 7.62 AC"; mg.blurb = "Ten-round polymer magazine in the AICS pattern, as Ruger ships two with the rifle; the paddle ahead of the guard lets it drop.";
  }
  var sp = put("stock", cache("stock", gsxPrrStock), "Folding stock", "Folds to the left on its hinge; a lever sets the length of pull (12 to 15.5 in), the knob under the cheek riser sets its height, and the skeleton frame below rides a rear bag.");
  put("recoil-pad", cache("pad", gsxPrrPad), "Buttpad", "Ribbed rubber pad on a holder that slides up or down the stock's back, so it sits right in the shoulder.");
  var grpS = sp ? sp.group : undefined;
  P.push({ key: "handguard", name: "Free-float handguard", group: grpS, blurb: "Aluminium handguard clamped to the upper only, so it never touches the barrel: M-LOK slots along its sides take a bipod, a light or sling points.", geo: cache("hg", gsxPrrHg), explode: [60, 70, 0], at: [0, 0, 0] });
  P.push({ key: "grip", name: "Magpul MOE-K2-XL grip", group: lowerGroup, blurb: "Near-vertical polymer grip with a deeper backstrap and textured sides, so the wrist stays straight behind a scope.", geo: cache("grip", gsxPrrGrip), explode: [-30, -80, 0], at: [0, 0, 0] });
  P.push({ key: "safety", name: "Safety selector", group: (by("trigger") || {}).group, blurb: "AR-style 45 degree lever above the grip, worked by the thumb without moving the hand.", geo: cache("safety", gsxPrrSafety), explode: [-20, 40, 30], at: [0, 0, 0] });
  // the studs and what hangs from them
  // the rifle has no studs of its own (M-LOK and QD points): a stud is drawn only where a sling hangs
  var sl = by("sling"), slc = gsxPrrPick(t, "sling");
  var fs = by("front-stud"), rs = by("rear-stud");
  if (fs) fs.at = [S.studF[0], S.studF[1], 0];
  if (rs) rs.at = [S.studR[0], S.studR[1], 0];
  if (!(sl && slc)) for (var j = P.length - 1; j >= 0; j--) if (P[j] && (P[j].key === "front-stud" || P[j].key === "rear-stud")) P.splice(j, 1);
  if (sl && slc && typeof gsxSlingBolt === "function") { var sty = slc.p && slc.p.style; sl.geo = H("bolt/prr/sling/" + sty, function () { return gsxSlingBolt(sty, [S.studF[0], S.studF[1] - 9.6, 0], [S.studR[0], S.studR[1] - 9.6, 0]); }); }
  var bpr = by("bipod-rail"), bp = by("bipod");
  if (bpr && bpr.at) {
    var dx = S.bipodAt[0] - bpr.at[0], dy = S.bipodAt[1] - bpr.at[1];
    bpr.at = [bpr.at[0] + dx, bpr.at[1] + dy, bpr.at[2]];
    if (bp && bp.at) bp.at = [bp.at[0] + dx, bp.at[1] + dy, bp.at[2]];
  }
  // the scope and its rings moved onto the rail (centred, keeping the build's offset), 1 mm higher on its teeth
  var Rl = S.rail, sc = by("scope"), rr = by("rear-ring"), fr = by("front-ring"), od = by("optic"), dT = 1.0;
  if (sc && rr && fr) {
    var off = (t.offsets && t.offsets.optic) || 0, tv = sc.travel || { min: 0, max: 0 }, o0 = Math.max(tv.min, Math.min(tv.max, off));
    var gap = fr.at[0] - rr.at[0], mid0 = (rr.at[0] + fr.at[0]) / 2 - o0 * 10, mid = (Rl.x0 + Rl.x1) / 2;
    var r0 = mid - gap / 2, lo = Math.ceil((Rl.x0 + 11 - r0) / 10), hi = Math.floor((Rl.x1 - 11 - (r0 + gap)) / 10);
    if (lo > hi) { lo = hi = Math.round((lo + hi) / 2); }
    var a0 = Math.min(0, lo), a1 = Math.max(0, hi), o1 = Math.max(lo, Math.min(hi, off)), ddx = mid - mid0 + o1 * 10 - o0 * 10;
    [sc, rr, fr].forEach(function (p) { p.at = [p.at[0] + ddx, p.at[1] + dT, p.at[2]]; });
    sc.travel = { min: a0, max: a1 };
    if (F.optic) F.optic = [F.optic[0] + ddx, F.optic[1] + dT, F.optic[2]];
    if (F.rings) F.rings = [F.rings[0] + ddx, F.rings[1] + dT, F.rings[2]];
  } else if (od && od.at) {
    od.at = [Math.max(Rl.x0 + 30, Math.min(Rl.x1 - 30, od.at[0])), od.at[1] + dT, od.at[2]];
    if (F.optic) F.optic = [od.at[0], F.optic[1] + dT, F.optic[2]];
  }
  F.stock = [-360, -20, 20]; F.cheek = [-370, 16, 0]; F.scopeBase = [-60, Rl.topF - 2, 12];
  F.magazine = [-60, -95, 14]; F.bottomMetal = [-80, -40, 18]; F.trigger = [-154, -66, 4];
  var kc2 = gsxPrrKnobC(); F.boltKnob = [kc2[0], kc2[1], kc2[2] + 11]; F.bolt = [-70, 8, 12];
  F.barrel = [500, 0, 12];
  F.bipod = [S.bipodAt[0], S.bipodAt[1] - (bp ? 60 : 14), 0]; F.sling = [(S.studF[0] + S.studR[0]) / 2, -140, 0];
}
