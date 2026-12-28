// ---------- Beretta 1301 Tactical Mod. 2 with the pistol-grip stock (J131M2TP18), drawn after Beretta's own product photos (2026-12-28) ----------
// Shape only, no markings: Beretta's name and logo on the receiver, the model name, the letters on the bolt, the
// barrel's lettering and the stock maker's lettering on the comb are not drawn. Beretta's nine product photos
// (beretta.com, FA0119), 2000 x 2000 px, all at an angle: the left side (photo 9) turned level and mirrored gives a
// straight side view at 2.557 px/mm from the rail's 8 teeth (10.0 mm apart); the right side's close-up (photo 3)
// turned level gives the port, the bolt handle, the bolt release and the safety at 5.45 px/mm along the same rail
// (its trigger guard, pin and receiver front fall within 1.5 mm of the left side's). Numbers are in the shotgun
// builder's frame: x from the receiver's front (left photo x = (px - 1274) / 2.557), y from the bore.
// What the photos showed against the generic semi-auto drawing: the receiver had no rail, a tang safety and a pump
// gun's sweep (the 1301's is 201 mm long and 67 tall, flat-sided between two creases, a cross-bolt safety at the
// guard's front, the bolt handle at the rear of a slot behind the port, a ribbed bolt release under the port's
// front); the stock was a plain block (the 1301 ships with a pistol-grip stock with a comb riser, a sling window
// with a bar, a raised side panel, a ribbed grip and a ribbed pad); the forend was grey and slotted all along (the
// 1301's has a bevelled upper side, two M-LOK slots at the front and a long knurled panel low down); the muzzle sat
// 25 mm short; the tube's cap was a short knob (the 1301 has a long slotted cap under a barrel clamp with an M-LOK
// slot, two screws and a QD socket); the front sight was a post (the 1301's stands in protective wings).
var GSX_B13 = {
  id: "beretta-1301-tactical-mod-2",
  tubeY: -32.0,                                        // the magazine cap's axis (31.6 mm across, 5 mm under the barrel)
  muzzle: 464.4,
  // receiver: the top 16.6 over the bore under the rail, sloping down behind the ghost ring to the stock's seam;
  // flat sides 35 mm apart between an upper crease (the left side's at 3.9, the right side's higher round the port)
  // and a lower one at -37; a bevel above each crease up to the top's rounded shoulders, a bevel below down to the
  // bottom; the bottom at -50.5 round the loading port and -47.6 over the trigger guard
  rcv: { T: 16.6, H: 17.5, tw: 9.5, low: -37.0, bw: 13.5, B: -50.5, Bt: -47.6, wall: 2.6, card: [28, -1.5],
    top: [[-201.4, 2.9], [-191.7, 6.1], [-181.5, 10.0], [-161.1, 14.7], [-141.0, 16.6], [-125.0, 16.6], [0, 16.6]],
    creL: [[-201.0, -10.8], [-175.6, -2.9], [-150.2, 2.0], [-126.7, 3.9], [0, 3.9]],
    creR: [[-201.0, -8.0], [-171.5, -0.2], [-130.2, 6.6], [-84.3, 9.5], [-60.0, 10.9], [0, 10.9]],
    seam: [[-201.4, 2.9], [-196.1, -34.2]] },
  port: [-85.2, -13.9, -11.8, 10.9], portR: 5,         // ejection port (right side)
  slot: [-153.0, -12.3, -85.2, -5.7],                  // the bolt handle's slot behind the port's lower half
  knob: [-144.0, -9.0, 8.5],                           // bolt handle: x, y, radius
  rel: { pocket: [[-45.8, -27.0, 3.5], [-6.6, -27.0, 2.5], [-6.6, -39.6, 2.5], [-45.8, -39.6, 3.5]], btn: [-35.7, -38.2, -8.2, -28.5], n: 8 },
  pins: [[-130.0, -34.5, 2.0], [-47.3, -43.6, 1.5]],   // trigger group pins
  rail: { x0: -82.4, x1: -1.0, t0: -76.7, n: 8, top: 24.4, opticDx: 64.5 },   // 8 teeth 10 mm apart; 45-degree ends above the slot floor
  // ghost ring: the tall rear part with the protective ears, the low front part down to the rail; the windage
  // screw and a cross pin on the right; the aperture between the ears
  rs: { out: [[-139.6, 16.3, 0], [-139.0, 22.5, 2], [-136.5, 28.4, 3], [-131.8, 33.8, 3], [-127.9, 37.0, 2], [-125.2, 37.7, 1.5], [-116.6, 37.7, 1.5],
      [-109.5, 31.9, 2], [-105.2, 29.9, 2], [-90.4, 28.4, 2], [-86.5, 25.6, 1.5], [-82.9, 18.2, 0.8], [-82.9, 16.3, 0]],
    hw: 10.0, ears: [-139.8, -111.0, 24.5, 5.2], ap: [-129.0, 30.0, 4.6, 2.4], screw: [-124.3, 28.9, 3.3], pin: [-98.1, 26.6, 1.0] },
  // front sight: base on the barrel, the wings with their window, the bridge across them, the blade on the bridge
  fs: { base: [414.6, 454.2, 8.5, 12.2, 5.8],
    out: [[411.2, 9.0, 0], [411.5, 11.5, 0.6], [416.6, 27.6, 1.0], [442.0, 27.6, 1.0], [454.2, 11.5, 0.6], [454.5, 9.0, 0]],
    win: [[420.0, 13.3, 0.6], [441.5, 13.3, 0.6], [442.7, 15.2, 0.6], [439.0, 22.5, 0.8], [423.5, 22.5, 0.8], [419.6, 16.2, 0.6]],
    blade: [[418.6, 27.0, 0], [418.6, 30.0, 1.5], [424.1, 37.2, 5], [439.7, 37.2, 1], [443.1, 28.4, 0.5], [442.0, 27.0, 0]],
    nub: [424.7, 430.2, 19.0, 23.0], wing: [2.9, 5.8], bw: 1.8 },
  // barrel clamp round the barrel and the cap: its outline, M-LOK slot, the screw recess with two screws, QD socket
  clamp: { out: [[374.9, 11.9, 2.5], [414.0, 11.9, 2.5], [415.1, -4.9, 12], [408.4, -50.0, 5], [387.6, -50.0, 5], [372.0, -14.0, 10], [374.9, -4.9, 10]],
    rTop: 12.6, rBot: 18.0, mlok: [378.6, -3.8, 410.3, 5.2], rec: [377.7, -23.9, 406.2, -9.3], screws: [[384.4, -17.8], [402.3, -17.8]], qd: [393.6, -32.3, 8.4, 5.0] },
  // the long magazine cap: rear ring, body 31.6 across, the rounded nose; eight slots round its front
  cap: { prof: [[331.9, 0, 0], [331.9, 15.7, 0.4], [332.4, 16.2, 0.3], [335.0, 16.2, 0.3], [335.5, 15.8, 0.3], [457.5, 15.8, 3.0], [461.7, 11.5, 2.5], [461.7, 0, 0]],
    R: 15.8, slot: [416.2, 455.3, 2.25, 2.6], n: 8 },
  // forend: a U section round the barrel's lower half and the tube; the bevelled upper side (the photo's light band)
  // above a crisp line, two M-LOK slots at the front, the long knurled panel low down, a step at -33.5
  fe: { x1: 329.5, top: -1.0, bot: -56.5, hw: 21.5,
    side: [[0, -1.0, 0], [321.5, -1.0, 2], [329.5, -8.0, 2], [329.5, -53.5, 3], [326.5, -56.5, 2], [0, -56.5, 0]],
    bev: [[0, -1.0], [50.0, -1.0], [60.0, -5.0], [68.0, -11.5], [76.0, -15.0], [90.0, -15.4], [240.0, -15.6], [249.0, -12.0], [255.0, -6.0], [259.0, -1.0], [400, -1.0]], bevT: 0.36,
    mlok: [[266.7, -20.2, 299.6, -11.9], [307.0, -20.2, 324.2, -11.9]], lightAt: [61.45, -4.05, -10.3],
    kn: [[56.6, -37.7, 1.5], [299.8, -37.2, 1.5], [311.3, -44.5, 1.5], [305.8, -52.3, 1.5], [45.6, -51.8, 1.5]] },
  // trigger group: the guard's outline with the long sloping web in front, its opening, the trigger, the cross-bolt
  // safety at the opening's front corner (a big ribbed head on the right, a small one on the left)
  tg: {
    outer: [[-178.3, -47.0, 0], [-178.0, -72.8, 1.5], [-174.0, -76.6, 4], [-163.9, -78.4, 6], [-151.8, -79.8, 6], [-141.5, -79.4, 4], [-135.7, -78.4, 3],
      [-124.8, -68.8, 6], [-114.6, -60.8, 5], [-103.3, -55.0, 6], [-95.0, -51.8, 4], [-87.6, -50.4, 1.5], [-86.5, -47.0, 0]],
    open: [[-167.8, -46.0, 0], [-168.9, -50.3, 2], [-172.9, -54.6, 3], [-174.2, -60.8, 4], [-172.9, -66.3, 4], [-169.3, -70.6, 4], [-162.7, -73.7, 5],
      [-153.3, -76.0, 6], [-142.4, -75.6, 5], [-135.3, -72.9, 4], [-130.6, -68.0, 3], [-129.3, -62.0, 3], [-131.8, -55.7, 3], [-135.7, -52.2, 2],
      [-140.4, -49.5, 2], [-145.9, -46.0, 0]],
    trig: [[-167.2, -46.0, 0], [-167.2, -66.5, 3], [-165.6, -70.8, 2], [-163.4, -72.8, 0.8], [-162.4, -71.8, 0.8], [-163.7, -67.5, 2], [-163.8, -60.4, 4],
      [-162.4, -56.3, 4], [-158.4, -51.4, 3], [-155.0, -48.6, 2], [-154.6, -46.0, 0]],
    safety: [-128.6, -51.5, 5.8, 5.0], gw: 6.5 },
  // stock: the photos' outline from the seam along the wrist, the comb riser's rounded nose and straight top to the
  // butt, the pad's face, the belly, the raked grip with its hooked toe, the front strap to the guard
  st: {
    body: [[-201.5, 2.4, 2], [-208.5, -0.4, 6], [-218.2, -4.9, 6], [-231.2, -9.2, 6], [-252.0, -13.2, 4], [-258.9, -13.9, 2], [-261.0, -9.0, 3],
      [-263.0, -2.5, 3], [-266.5, -0.6, 2.5], [-443.5, -29.5, 6], [-452.0, -34.0, 5], [-461.1, -42.0, 3], [-464.5, -46.5, 0], [-442.9, -177.5, 0],
      [-438.8, -171.5, 6], [-422.4, -160.9, 6], [-407.5, -150.0, 6], [-385.2, -137.9, 6], [-339.5, -110.9, 6], [-287.9, -78.8, 6], [-264.8, -65.9, 6],
      [-255.8, -60.8, 5], [-248.0, -61.2, 4], [-244.4, -62.8, 3], [-237.8, -68.2, 3], [-234.7, -73.7, 3], [-234.7, -79.2, 3], [-245.6, -96.8, 4],
      [-256.6, -113.6, 4], [-266.7, -129.8, 4], [-270.3, -140.2, 4], [-266.0, -146.5, 4], [-246.8, -151.5, 4], [-213.2, -159.4, 2.5], [-209.5, -156.0, 2],
      [-212.0, -151.5, 2], [-218.2, -147.6, 2.5], [-219.0, -144.9, 2], [-218.2, -141.8, 2], [-210.8, -129.3, 4], [-201.8, -112.0, 4], [-188.9, -87.8, 3],
      [-187.4, -83.5, 2], [-186.2, -81.1, 1.5], [-182.3, -75.7, 2], [-177.6, -74.1, 1], [-178.0, -48.0, 1], [-195.6, -48.0, 0], [-196.1, -34.2, 0]],
    pad: [[-464.5, -46.5, 0], [-484.2, -49.5, 2], [-486.5, -57.3, 3], [-486.5, -68.2, 4], [-483.8, -86.6, 6], [-479.1, -106.2, 6], [-474.0, -129.3, 6],
      [-465.8, -175.4, 3], [-462.7, -179.7, 1.5], [-442.9, -177.5, 0]],
    riser: [[-266.0, -21.4], [-447.4, -41.7]],         // the comb riser's parting line
    panel: [[-460.7, -45.6, 4], [-374.8, -42.2, 4], [-379.9, -52.3, 4], [-379.9, -88.9, 6], [-444.1, -120.5, 12], [-460.7, -114.0, 6]],
    win: [[-377.0, -42.2, 4], [-334.7, -42.2, 11], [-334.7, -91.4, 5], [-377.0, -91.4, 4]], bar: [[-363.5, -51.1], [-353.4, -88.8]],
    screws: [[-442.3, -104.8], [-417.1, -100.7]],
    tab: [[-404.5, -146.5, 0], [-402.0, -149.5, 3], [-389.0, -147.8, 3], [-386.0, -139.5, 0]], hole: [-393.5, -143.6, 2.3],
    slot: [-408.8, -150.0, 9.5, 2.3, 0.52],
    grip: { back: [[-234.7, -79.2], [-270.3, -140.2]], front: [[-187.4, -83.5], [-219.0, -144.9]], y0: -78.5, pitch: 4.35, n: 12, sag: 3.0 },
    padRib: { y0: -150.8, pitch: 3.1, n: 8 } }
};

function gsxB13On(t) { return !!t && t.firearmId === GSX_B13.id; }
function gsxB13Pick(t, slot) { try { return t && t.picks && typeof Ha === "function" ? Ha(t, slot) : null; } catch (e) { return null; } }   // Ha: the shotgun's lookup
function gsxB13Fac(t, slot) { var c = gsxB13Pick(t, slot); return !!(c && c.p && c.p.gsxOnlyFa === GSX_B13.id); }
function gsxB13Try(k, fn) { try { return fn(); } catch (e) { gsxRErr("gsxB13 " + k, e); return null; } }   // null: put() keeps the part as it was
function gsxB13Smax(a, b, k) { if (k <= 0) return Math.max(a, b); var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; }
// a smooth curve through points in x order (cubic Hermite, slopes from the neighbours), straight beyond the ends
function gsxB13Curve(pts) {
  var n = pts.length, m = [];
  for (var i = 0; i < n; i++) { var a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, n - 1)]; m.push((b[1] - a[1]) / (b[0] - a[0])); }
  return function (x) {
    if (x <= pts[0][0]) return pts[0][1] + m[0] * (x - pts[0][0]);
    if (x >= pts[n - 1][0]) return pts[n - 1][1] + m[n - 1] * (x - pts[n - 1][0]);
    var i = 0; while (x > pts[i + 1][0]) i++;
    var h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
// a pocket whose walls lean (narrower at the floor), so no wall is exactly edge-on in a side view
// (gunsemble-photoreal-artifacts): sh is the outline in (x, y), the floor at z = zf on the side sg (+1 right, -1 left)
function gsxB13Pocket(sh, b, zf, sg, lean) {
  return { f: function (x, y, z) { var dz = sg * z - zf; return Math.max(sh.d(x, y) - (lean || 0.3) * dz, -dz); }, b: sg > 0 ? [b[0], b[1], zf - 0.5, b[2], b[3], zf + 12] : [b[0], b[1], -zf - 12, b[2], b[3], -zf + 0.5] };
}
// the receiver: the flat sides between the creases, the bevels above and below them, the top following the photo's
// line down to the stock, the slanted seam; the port, the handle's slot and the bolt release's pocket on the right;
// the loading port underneath; the pins' holes; the factory rail on top unless the optic's rail part draws it
function gsxB13Rcv(rail) {
  var S = GSXS, G = GSX_B13, R = G.rcv, H = R.H, tw = R.tw;
  var top = gsxB13Curve(R.top), cL = gsxB13Curve(R.creL), cR = gsxB13Curve(R.creR), sm = R.seam;
  var sx = sm[1][0] - sm[0][0], sy = sm[1][1] - sm[0][1], sl = Math.sqrt(sx * sx + sy * sy), snx = sy / sl, sny = -sx / sl;   // the seam's outward normal
  var lowK = Math.sqrt((H - R.bw) * (H - R.bw) + (R.low - R.B) * (R.low - R.B));
  var body = { f: function (x, y, z) {
    var az = Math.abs(z), T = Math.min(R.T, top(x)), c = Math.min(z >= 0 ? cR(x) : cL(x), T - 3), dy = T - c, dz = H - tw;
    var wall = az - H;
    var bev = ((y - c) * dz + (az - H) * dy) / Math.sqrt(dz * dz + dy * dy);
    var lowB = -((y - R.low) * (H - R.bw) - (az - H) * (R.low - R.B)) / lowK;
    var bot = R.Bt + (R.B - R.Bt) * gsxSm((x + 124) / 6) - y;
    var f = gsxB13Smax(wall, bev, 1.6);
    f = gsxB13Smax(f, y - T, 7 + 2 * gsxSm((-130 - x) / 40));
    f = gsxB13Smax(f, lowB, 1.6);
    f = gsxB13Smax(f, bot, 4);
    f = gsxB13Smax(f, x, 1.2);
    f = gsxB13Smax(f, snx * (x - sm[0][0]) + sny * (y - sm[0][1]), 1.2);
    return f;
  }, b: [-205, R.B - 1, -H - 1, 1, R.T + 1, H + 1] };
  // the hollow the bolt runs in: offset to the right (only the port side shows it), its top 11 with round corners
  // so the right bevel keeps a 2 mm wall, and 2.6 under the top where the top slopes down to the stock
  var inSec = gsxShape([[-10.0, -45.0, 0], [13.8, -45.0, 0], [13.8, 11.0, 6], [-10.0, 11.0, 3]], 0, 0.25);
  var hb = [-157, -45.5, -11, -6, 12, 14.8];
  var ends = { f: function (x, y, z) { var w = 0.25 * Math.abs(z); return Math.max(-156 + w - x, x - (-7 - w), y - (Math.min(R.T, top(x)) - R.wall)); }, b: hb };
  var hollow = S.inter({ f: function (x, y, z) { return inSec.d(z, y); }, b: hb }, ends, 0);
  var p = G.port, s = G.slot, pr = gsxShape([[p[0], p[1], G.portR], [p[2], p[1], G.portR], [p[2], p[3], G.portR], [p[0], p[3], G.portR]], 0, 0.25);
  var hs = (s[3] - s[1]) / 2, sr = gsxShape([[s[0], s[1], hs - 0.05], [s[2] + 4, s[1], 0], [s[2] + 4, s[3], 0], [s[0], s[3], hs - 0.05]], 0, 0.25);
  // cut through the right wall with a 0.8 mm chamfer at the surface
  var cutR = function (sh, x0, y0, x1, y1) {
    return { f: function (x, y, z) { var dep = -body.f(x, y, z); return Math.max(sh.d(x, y) - Math.max(0, 0.8 - dep), 10 - z); }, b: [x0 - 2, y0 - 2, 10, x1 + 2, y1 + 2, H + 6] };
  };
  var rp = G.rel.pocket, pk = gsxShape(rp, 0, 0.25);
  var cuts = [hollow, cutR(pr, p[0], p[1], p[2], p[3]), cutR(sr, s[0], s[1], s[2] + 4, s[3]),
    gsxB13Pocket(pk, [-48, -42, -4, -24], H - 2.0, 1, 0.3),
    gsxBm4Lean(-86, -10, -54, -36, 11.5)];
  G.pins.forEach(function (q) { cuts.push(S.cyl("z", -H - 6, H + 6, q[0], q[1], q[2] + 0.15, 0)); });
  cuts.push(S.cyl("x", -9, 1, 0, 0, 11.8, 0), S.cyl("x", -9, 1, G.tubeY, 0, 13.0, 0));
  var rcv = S.sub.apply(null, [body, 0.5].concat(cuts));
  // the bolt release: a ribbed button standing 1.2 mm out of its pocket, the ribs across it
  var bt = G.rel.btn, bsh = gsxShape([[bt[0], bt[1], 3.0], [bt[2], bt[1], 3.0], [bt[2], bt[3], 3.0], [bt[0], bt[3], 3.0]], 0, 0.2);
  var btn0 = S.extrude(bsh, 1.8, 0.8, H - 0.6);
  var rib = function (x, y) { var v = (x - bt[0] - 2.2) / ((bt[2] - bt[0] - 4.4) / (G.rel.n - 1)), i = Math.round(v); if (i < 0 || i > G.rel.n - 1) return 0; var q = Math.abs(v - i) * ((bt[2] - bt[0] - 4.4) / (G.rel.n - 1)) / 1.1; return q < 1 ? 0.55 * (1 - q * q) * (1 - q * q) : 0; };
  var btn = { f: function (x, y, z) { return btn0.f(x, y, z) + (z > H ? rib(x, y) : 0); }, b: btn0.b };
  var out = gsxPart().sdf("metal", rcv, 0.55, { lip: 1.0 }).sdf("black", btn, 0.22, { lip: 1.0 });
  if (rail) out.sdf("black", gsxB13RailSdf(), 0.3, { lip: 1.0 });
  return out.out();
}
// the Picatinny rail: base sunk 0.5 into the top, the 45-degree flanks, 7 cross slots 5.23 mm wide and 3 mm deep
// between the 8 teeth; both ends slope at 45 degrees above the slots' floor
function gsxB13RailSdf() {
  var S = GSXS, Rl = GSX_B13.rail, T = GSX_B13.rcv.T, top = Rl.top, fl = top - 3.0;
  var sec = gsxShape([[-8, T - 0.5, 0], [8, T - 0.5, 0], [8, 18.0, 0], [10.6, 20.4, 0], [10.6, 21.4, 0], [8.9, 23.0, 0], [8.9, top, 0.4],
    [-8.9, top, 0.4], [-8.9, 23.0, 0], [-10.6, 21.4, 0], [-10.6, 20.4, 0], [-8, 18.0, 0]], 0, 0.2);
  var ends = { f: function (x, y, z) { var k = Math.max(0, y - fl) * 0.7071; return Math.max(Rl.x0 - x, x - Rl.x1) * 0.7071 + k; }, b: [Rl.x0 - 1, T - 1, -11, Rl.x1 + 1, top + 1, 11] };
  var body = S.inter({ f: function (x, y, z) { return sec.d(z, y); }, b: [Rl.x0 - 1, T - 1, -11, Rl.x1 + 1, top + 1, 11] }, ends, 0.6);
  var cuts = [];
  for (var i = 0; i < Rl.n - 1; i++) { var cx = Rl.t0 + 5 + 10 * i; cuts.push(S.box(cx - 2.615, cx + 2.615, fl, top + 4, -12, 12, 0.35)); }
  return S.sub.apply(null, [body, 0.3].concat(cuts));
}
function gsxB13Rail() { return gsxPart().sdf("black", gsxB13RailSdf(), 0.3, { lip: 1.0 }).out(); }
// the bolt, bright as on the photos, seen through the port with the recess in its side; the bolt handle: a big
// round knob on a shaft through the slot, its face dished
function gsxB13Bolt() {
  var S = GSXS, k = GSX_B13.knob, H = GSX_B13.rcv.H;
  var low = S.box(-86, -14, -13.5, -4.5, -9.5, 12.6, 1.2);
  var us = gsxShape([[-9.5, -4.5, 0], [12.0, -4.5, 0], [12.0, 10.3, 7], [-9.5, 10.3, 3]], 0, 0.2);
  var up = S.sub(S.inter({ f: function (x, y, z) { return us.d(z, y); }, b: [-87, -5, -10, -13, 11, 13] }, S.box(-86, -14, -6, 12, -11, 14, 1.5), 0), 0.4, S.box(-71.5, -48.5, -2.2, 1.7, 11.0, 15, 0.6));
  var rear = S.box(-150, -85.5, -13.5, 8.0, -9.5, 12.6, 2.0);
  var shaft = S.cyl("z", 11, H + 1.0, k[0], k[1], 3.0, 0.4);
  var head = S.sub(S.cyl("z", H + 0.8, H + 8.0, k[0], k[1], k[2], 1.6), 0.4, S.cyl("z", H + 7.2, H + 10, k[0], k[1], k[2] - 3.4, 0), S.cyl("z", H + 6.0, H + 10, k[0], k[1], 1.2, 0));
  return gsxPart().sdf("steelBright", low, 0.4, { lip: 1.0 }).sdf("black", up, 0.4, { lip: 1.0 }).sdf("black", S.union(rear, shaft, head), 0.3, { lip: 1.0 }).out();
}
// the trigger group: the guard with its long sloping web in front, the plate it hangs from, the bright trigger
function gsxB13Tg() {
  var S = GSXS, G = GSX_B13.tg;
  var guard = S.sub(S.extrude(gsxShape(G.outer, 0, 0.25), G.gw, 2.2), 0.6, S.extrude(gsxShape(G.open, 0, 0.25), 10, 0));
  var trig = S.extrude(gsxShape(G.trig, 0, 0.2), 3.2, 1.2);
  return gsxPart().sdf("black", guard, 0.36, { lip: 1.0 }).sdf("steelBright", trig, 0.25, { lip: 1.0 }).out();
}
// the cross-bolt safety: a big ribbed head standing out on the right in a boss, a small one on the left
function gsxB13Safety() {
  var S = GSXS, s = GSX_B13.tg.safety;
  var boss = S.cyl("z", 5, 14.0, s[0], s[1], s[2] + 1.6, 1.2);
  var head = S.cyl("z", 12, 16.3, s[0], s[1], s[2], 1.0);
  var left = S.cyl("z", -14.8, -5, s[0], s[1], s[3], 0.8);
  var tex = function (x, y, z, nx, ny, nz) { return Math.abs(nz) > 0.8 && (x - s[0]) * (x - s[0]) + (y - s[1]) * (y - s[1]) < (s[2] - 1.2) * (s[2] - 1.2) ? [2, 0.785, 0.7, 1] : null; };
  return gsxPart().sdf("black", S.union(boss, head, left), 0.2, { lip: 1.0, tex: tex }).out();
}
function gsxB13Pins() {
  var H = GSX_B13.rcv.H, u = new U();
  GSX_B13.pins.forEach(function (p) { u.add("steel", Q(p[2], -H - 0.3, H + 0.3, p[0], p[1], 20)); });
  return u.build();
}
// the pistol-grip stock: 34 mm across at the seam, 31 at the wrist, 29 at the grip, 38 at the butt; edges well
// rounded; the comb riser's parting line, the raised side panel's outline, the sling window with its bar, two
// screws, the grip's twelve ribs, the sling tab and slot under the butt; the rubber pad with ribs low on its sides
function gsxB13Stock() {
  var S = GSXS, K = GSX_B13.st, gr = K.grip;
  var sw = function (x) { return x > -215 ? 17.0 : x > -265 ? 17.0 - 1.5 * gsxSm((-215 - x) / 50) : 15.5 + 3.5 * gsxSm((-265 - x) / 80); };
  var bw = function (x, y) { var s = sw(x), g = 14.5 + (s - 14.5) * gsxSm((y + 76) / 12); return s + (g - s) * gsxSm((x + 290) / 14); };
  var bs = gsxShape(K.body, 0, 0.3);
  var body = S.extrude(bs, function (x, y) { return bw(x, y); }, function (x, y) { return Math.min(0.55 * bw(x, y), 8); });
  var xb = function (y, L) { return L[0][0] + (y - L[0][1]) * (L[1][0] - L[0][0]) / (L[1][1] - L[0][1]); };
  // the grip's ribs: rounded channels across its sides, sagging a little in the middle, fading 3 mm from the straps
  var ribs = function (x, y) {
    if (x < -275 || x > -185 || y > -74 || y < -132) return 0;
    var m = gsxSm((-bs.d(x, y) - 3) / 1.5); if (m <= 0) return 0;
    var b0 = xb(y, gr.back), f0 = xb(y, gr.front), u = (2 * x - b0 - f0) / (f0 - b0);
    var v = (gr.y0 - y - gr.sag * (1 - u * u)) / gr.pitch, i = Math.round(v); if (i < 0 || i > gr.n - 1) return 0;
    var q = Math.abs(v - i) * gr.pitch / 1.4; if (q >= 1) return 0;
    return 1.15 * m * (1 - q * q) * (1 - q * q);
  };
  // pressed lines: the riser's parting line and the raised panel's outline
  var rl = gsxMvLine(K.riser), pl = gsxShape(K.panel, 0, 0.25);
  var line = function (x, y) {
    var d = 0, q;
    if (x < -262 && x > -452) { q = rl(x, y) / 1.1; if (q < 1) d = 0.5 * (1 - q * q) * (1 - q * q); }
    if (x < -370 && x > -466 && y < -38 && y > -126) { q = Math.abs(pl.d(x, y)) / 1.0; if (q < 1) d = Math.max(d, 0.45 * (1 - q * q) * (1 - q * q)); }
    return d;
  };
  var gbody = { f: function (x, y, z) { return (body.f(x, y, z) + ribs(x, y) + line(x, y)) / 1.5; }, b: body.b };
  // the sling window: a pocket on each side with leaning walls and the bar across it
  var wk = gsxShape(K.win, 0, 0.25);
  var win = { f: function (x, y, z) { var w = bw(x, y); return Math.max(wk.d(x, y) + 0.35 * (w - Math.abs(z)), w - 6.5 - Math.abs(z)); }, b: [-380, -95, -22, -331, -38, 22] };
  var sl = K.slot, sc = Math.cos(sl[4]), ss = Math.sin(sl[4]);
  var slotSh = { d: function (x, y) { var dx = x - sl[0], dy = y - sl[1], u = Math.abs(dx * sc + dy * ss) - sl[2], v = Math.abs(-dx * ss + dy * sc) - sl[3]; return Math.min(Math.max(u, v), 0) + Math.sqrt(Math.max(u, 0) * Math.max(u, 0) + Math.max(v, 0) * Math.max(v, 0)); } };
  var slot = { f: function (x, y, z) { var w = bw(x, y); return Math.max(slotSh.d(x, y) + 0.3 * (w - Math.abs(z)), w - 4.5 - Math.abs(z)); }, b: [-422, -162, -22, -395, -138, 22] };
  var tab = S.extrude(gsxShape(K.tab, 0, 0.25), 6.5, 2.0);
  var h = K.hole, stock = S.sub(S.union(gbody, tab), 0.35, win, slot, S.cyl("z", -25, 25, h[0], h[1], h[2], 0));
  var bars = [], b0 = K.bar[0], b1 = K.bar[1];
  [1, -1].forEach(function (sg) { var zz = sg * (bw(-358, -70) - 3.2); bars.push(S.capsule(b0[0], b0[1], zz, b1[0], b1[1], zz, 1.9)); });
  stock = S.union(stock, S.union.apply(null, bars));
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.35) return null;
    var d = -bs.d(x, y) - 1.5;
    return d > 0 ? [1, 0, 0.9, 0.3 * Math.min(1, d / 2)] : null;
  };
  var scr = [];
  K.screws.forEach(function (p) { [1, -1].forEach(function (sg) {
    var zs = sg * bw(p[0], p[1]), z0 = sg > 0 ? zs - 1.5 : zs - 0.7, z1 = sg > 0 ? zs + 0.7 : zs + 1.5;
    scr.push(S.sub(S.cyl("z", z0, z1, p[0], p[1], 3.0, 0.5), 0.2, sg > 0 ? S.cyl("z", zs + 0.1, zs + 3, p[0], p[1], 1.4, 0) : S.cyl("z", zs - 3, zs - 0.1, p[0], p[1], 1.4, 0)));
  }); });
  // the pad: ribs pressed into its sides low down
  var pr = K.padRib, pad0 = S.extrude(gsxShape(K.pad, 0, 0.3), 19.5, 4.5);
  var prib = function (y) { var v = (pr.y0 - y) / pr.pitch, i = Math.round(v); if (i < 0 || i > pr.n - 1) return 0; var q = Math.abs(v - i) * pr.pitch / 0.9; return q < 1 ? 0.8 * (1 - q * q) * (1 - q * q) : 0; };
  var pad = { f: function (x, y, z) { return (pad0.f(x, y, z) + (Math.abs(z) > 15 ? prib(y) : 0)) / 1.3; }, b: pad0.b };
  var out = gsxPart().sdf("furniture", stock, 0.7, { lip: 1.0, tex: tex }).sdf("steel", S.union.apply(null, scr), 0.25, { lip: 1.0 }).out();
  var po = gsxPart().sdf("rubber", pad, 0.5, { lip: 1.0 }).out();
  return { stock: gsxM5Out(out, true), pad: gsxM5Out(po, true) };
}
// the factory forend: a U round the barrel's lower half and the tube; the upper side bevelled in above a crisp line
// that curves up at both ends; a soft step at -33.5; two M-LOK slots at the front; the long knurled panel
function gsxB13Forend() {
  var S = GSXS, F = GSX_B13.fe, ty = GSX_B13.tubeY, hw = F.hw;
  var sec = gsxShape([[-hw, F.bot, 10], [hw, F.bot, 10], [hw, F.top, 3.5], [-hw, F.top, 3.5]], 0, 0.25);
  var side = S.extrude(gsxShape(F.side, 0, 0.25), hw + 3, 0);
  var yb = gsxB13Curve(F.bev), tk = Math.sqrt(1 + F.bevT * F.bevT);
  var shell = { f: function (x, y, z) {
    var az = Math.abs(z), w = hw - 0.8 * gsxSm((y + 34) / 1.5);
    var f = Math.max(sec.d(z, y), az - w);
    var bv = (az - w + Math.max(0, y - yb(x)) * F.bevT) / tk;
    return gsxB13Smax(f, bv, 1.2);
  }, b: [-1, F.bot - 1, -hw - 1, F.x1 + 1, F.top + 1, hw + 1] };
  var body = S.inter(shell, side, 1.6);
  var fe0 = S.sub(body, 0.4, S.cyl("x", -5, F.x1 + 5, 0, 0, 13.5, 0), S.cyl("x", -5, F.x1 + 5, ty, 0, 15.2, 0));
  var cuts = [];
  F.mlok.forEach(function (m) { var sh = gsxShape([[m[0], m[1], 3.4], [m[2], m[1], 3.4], [m[2], m[3], 3.4], [m[0], m[3], 3.4]], 0, 0.25);
    [1, -1].forEach(function (sg) { cuts.push(gsxB13Pocket(sh, [m[0] - 2, m[1] - 2, m[2] + 2, m[3] + 2], hw - 4.5, sg, 0.3)); }); });
  // the knurled panel: pressed 1.2 mm into the surface (its floor follows the side's curve), walls leaning
  var kp = gsxShape(F.kn, 0, 0.25);
  cuts.push({ f: function (x, y, z) { var dep = -body.f(x, y, z); return Math.max(kp.d(x, y) + 0.35 * dep, dep - 1.2); }, b: [43, -54, -hw - 1, 314, -35, hw + 1] });
  var fe = S.sub.apply(null, [fe0, 0.3].concat(cuts));
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.3 && ny > -0.5) return null;
    if (kp.d(x, y) < -0.6) return [2, 0, 1.3, 1];
    return [1, 0, 0.9, 0.3];
  };
  return gsxM5Out(gsxPart().sdf("furniture", fe, 0.7, { lip: 1.0, tex: tex }).out(), true);
}
// the barrel: its breech in the receiver, the ring where it comes out, 23 mm tapering to 21 by 120 mm, the crown;
// open bore at the muzzle
function gsxB13Barrel(MZ) {
  var prof = [[-30, 0], [-29, 10.4], [-27, 11.6], [-0.6, 11.6], [0, 13.0], [11.4, 13.0], [12.0, 11.6], [30, 11.25], [120, 10.55], [MZ - 10, 10.6],
    [MZ - 2, 10.9], [MZ, 10.6], [MZ, 9.6], [MZ - 60, 9.35], [MZ - 63, 0]];
  return new U().add("metal", fe(prof, 0, 0, 72)).build();
}
// the magazine tube (inside the forend) turned on a lathe
function gsxB13Tube() {
  var ty = GSX_B13.tubeY;
  return new U().add("metal", fe([[-22, 0], [-20, 12.2], [-19.5, 12.7], [333.0, 12.7], [333.5, 0]], ty, 0, 64)).build();
}
// the long cap: the rear ring, the body, the rounded nose, eight slots round its front half
function gsxB13Cap() {
  var ty = GSX_B13.tubeY, C = GSX_B13.cap, sl = C.slot, st = 2 * Math.PI / C.n, xm = (sl[0] + sl[1]) / 2, hl = (sl[1] - sl[0]) / 2 - sl[2];
  var cap0 = GSXS.revolveX(gsxShape(C.prof, 0, 0.2), ty, 0);
  var slots = { f: function (x, y, z) {
    var a = Math.atan2(z, y - ty) - st / 2, da = a - st * Math.round(a / st), u = Math.abs(x - xm) - hl, v = Math.abs(da) * C.R;
    var d2 = Math.sqrt(Math.max(u, 0) * Math.max(u, 0) + v * v) - sl[2];
    return Math.max(d2, C.R - sl[3] - Math.sqrt((y - ty) * (y - ty) + z * z));
  }, b: [sl[0] - 1, ty - C.R - 1, -C.R - 1, sl[1] + 1, ty + C.R + 1, C.R + 1] };
  return gsxPart().sdf("metal", GSXS.sub(cap0, 0.3, slots), 0.4, { lip: 1.0 }).out();
}
// the barrel clamp: its section the hull of a ring round the barrel and a bigger one round the cap; the M-LOK slot
// at the barrel's height, the recess with its two screws, the QD socket round the cap's middle
function gsxB13Clamp() {
  var S = GSXS, C = GSX_B13.clamp, ty = GSX_B13.tubeY, r1 = C.rBot, r2 = C.rTop, hh = -ty;
  var bb = (r1 - r2) / hh, aa = Math.sqrt(1 - bb * bb);
  var secD = function (z, y) { var px = Math.abs(z), py = y - ty, k = -bb * px + aa * py;
    if (k < 0) return Math.sqrt(px * px + py * py) - r1; if (k > aa * hh) return Math.sqrt(px * px + (py - hh) * (py - hh)) - r2; return px * aa + py * bb - r1; };
  var sec = { f: function (x, y, z) { return secD(z, y); }, b: [360, ty - r1 - 1, -r1 - 1, 420, r2 + 1, r1 + 1] };
  var body = S.inter(sec, S.extrude(gsxShape(C.out, 0, 0.25), r1 + 2, 0), 1.6);
  var m = C.mlok, ms = gsxShape([[m[0], m[1], 3.4], [m[2], m[1], 3.4], [m[2], m[3], 3.4], [m[0], m[3], 3.4]], 0, 0.25);
  var rc = C.rec, rs = gsxShape([[rc[0], rc[1], 3], [rc[2], rc[1], 3], [rc[2], rc[3], 3], [rc[0], rc[3], 3]], 0, 0.25);
  var q = C.qd, cuts = [
    { f: function (x, y, z) { var dep = -sec.f(x, y, z); return Math.max(ms.d(x, y) + 0.3 * dep, dep - 3.0); }, b: [m[0] - 2, m[1] - 2, -r1 - 2, m[2] + 2, m[3] + 2, r1 + 2] },
    { f: function (x, y, z) { var dep = -sec.f(x, y, z); return Math.max(rs.d(x, y) + 0.3 * dep, dep - 0.8); }, b: [rc[0] - 2, rc[1] - 2, -r1 - 2, rc[2] + 2, rc[3] + 2, r1 + 2] }];
  [1, -1].forEach(function (sg) {
    cuts.push(S.cyl("z", sg > 0 ? 10 : -r1 - 4, sg > 0 ? r1 + 4 : -10, q[0], q[1], q[3], 0.4));
  });
  var clamp = S.sub.apply(null, [body, 0.3].concat(cuts));
  var rings = [], scr = [];
  [1, -1].forEach(function (sg) {
    rings.push(S.sub(S.cyl("z", sg > 0 ? r1 - 1.5 : -r1 - 1.2, sg > 0 ? r1 + 1.2 : -r1 + 1.5, q[0], q[1], q[2], 0.6), 0.2, S.cyl("z", -r1 - 5, r1 + 5, q[0], q[1], q[3], 0)));
    C.screws.forEach(function (p) { var zf = (r1 - (p[1] - ty) * bb) / aa - 0.8, a0 = sg > 0 ? zf - 2.5 : -zf - 0.9, a1 = sg > 0 ? zf + 0.9 : -zf + 2.5;   // the recess floor, then the head 0.9 proud of it
      scr.push(S.sub(S.cyl("z", a0, a1, p[0], p[1], 2.4, 0.4), 0.2, sg > 0 ? S.cyl("z", zf + 0.3, zf + 3, p[0], p[1], 1.1, 0) : S.cyl("z", -zf - 3, -zf - 0.3, p[0], p[1], 1.1, 0)));
    });
  });
  return gsxPart().sdf("black", clamp, 0.35, { lip: 1.0 }).sdf("steel", S.union.apply(null, rings), 0.25, { lip: 1.0 }).sdf("black", S.union.apply(null, scr), 0.2, { lip: 1.0 }).out();
}
// the ghost ring: the block with its ears and the aperture between them (turned 10 degrees about y so its faces
// are not edge-on in a side view), the windage screw and a cross pin
function gsxB13Rs() {
  var S = GSXS, R = GSX_B13.rs, e = R.ears, a = R.ap, sc = R.screw, pn = R.pin;
  var base = S.extrude(gsxShape(R.out, 0, 0.2), R.hw, 1.2);
  var gap = { f: function (x, y, z) { var w = 0.25 * (e[3] - Math.abs(z)); return Math.max(e[0] + w - x, x - (e[1] - w), e[2] - y, Math.abs(z) - e[3]); }, b: [e[0] - 1, e[2] - 1, -e[3] - 0.5, e[1] + 1, 42, e[3] + 0.5] };
  var ring0 = S.sub(S.cyl("x", a[0] - 1.6, a[0] + 1.6, a[1], 0, a[2], 0.6), 0.2, S.cyl("x", a[0] - 4, a[0] + 4, a[1], 0, a[3], 0));
  var ca = Math.cos(0.1745), sa = Math.sin(0.1745);
  var ring = { f: function (x, y, z) { var dx = x - a[0]; return ring0.f(a[0] + dx * ca - z * sa, y, dx * sa + z * ca); }, b: [a[0] - 4, a[1] - a[2] - 1, -a[2] - 1, a[0] + 4, a[1] + a[2] + 1, a[2] + 1] };
  var screw = S.sub(S.cyl("z", R.hw - 0.4, R.hw + 0.9, sc[0], sc[1], sc[2], 0.5), 0.2, S.box(sc[0] - 0.45, sc[0] + 0.45, sc[1] - sc[2] - 1, sc[1] + sc[2] + 1, R.hw + 0.4, R.hw + 2, 0));
  var pin = S.cyl("z", -R.hw - 0.2, R.hw + 0.2, pn[0], pn[1], pn[2], 0.2);
  return gsxPart().sdf("black", S.union(S.sub(base, 0.5, gap), ring), 0.28, { lip: 1.0 }).sdf("black", screw, 0.2, { lip: 1.0 }).sdf("steel", pin, 0.15, { lip: 1.0 }).out();
}
// the front sight: the base on the barrel, the two wings with the window through them, the bridge across their
// tops with the blade on it and the small tooth under it
function gsxB13Fs() {
  var S = GSXS, F = GSX_B13.fs, b = F.base, wg = F.wing, n = F.nub;
  var frame = S.sub(S.extrude(gsxShape(F.out, 0, 0.2), wg[1], 0.8), 0.4, S.extrude(gsxShape(F.win, 0, 0.2), 10, 0));
  var mid2 = { f: function (x, y, z) { var w = 0.25 * (wg[0] - Math.abs(z)); return Math.max(410.5 + w - x, x - (455.5 - w), b[3] - y, y - 22.5, Math.abs(z) - wg[0]); }, b: [410, b[3] - 0.5, -wg[0] - 0.5, 456, 23, wg[0] + 0.5] };
  var base = S.box(b[0], b[1], b[2], b[3], -b[4], b[4], 1.0);
  var blade = S.extrude(gsxShape(F.blade, 0, 0.2), F.bw, 0.6);
  var nub = S.box(n[0], n[1], n[2], n[3], -F.bw, F.bw, 0.4);
  return gsxPart().sdf("metal", S.union(S.sub(S.union(frame, base), 0.3, mid2), blade, nub), 0.25, { lip: 1.0 }).out();
}
// called in gsxSgAssemble after the M4's: the 1301 with its factory stock gets the photos' receiver (with the rail,
// or without it when an optic brings the rail as its own part), bolt, trigger group, safety, pins, stock and pad;
// its factory barrel and tube get theirs with the long cap and the clamp; the factory forend, ghost ring and front
// sight theirs. Optics drop onto the 1301's lower rail.
function gsxB13Post(res, t) {
  if (!res || !res.parts || !gsxB13On(t) || !gsxB13Fac(t, "stock")) return;
  var G = GSX_B13, P = res.parts, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var cache = function (k, fn) { return H("sg/b13/" + k, function () { return gsxB13Try(k, fn); }); };
  var shift = function (k, dx, dy, dz) { var p = by(k); if (p) { var a = p.at || [0, 0, 0]; p.at = [a[0] + dx, a[1] + dy, (a[2] || 0) + (dz || 0)]; } return p; };
  // a part's geometry narrowed in z about the middle (cached by the platform geometry it came from)
  var narrow = function (k, sz) { var p = by(k); if (!p || !p.geo) return; var g0 = p.geo; p.geo = H("sg/b13/narrow/" + k + "/" + ((g0[0] && g0[0].geo && g0[0].geo.uuid) || "x"), function () {
    return g0.map(function (it) { var g = it.geo.clone(); g.scale(1, 1, sz); return Object.assign({}, it, { geo: g }); }); }); };
  var oRail = by("optic-rail");
  put("receiver", oRail ? cache("receiver/bare", function () { return gsxB13Rcv(false); }) : cache("receiver", function () { return gsxB13Rcv(true); }));
  if (oRail) { var rl = cache("rail", gsxB13Rail); if (rl) { oRail.geo = rl; oRail.at = [0, 0, 0]; } }
  put("trigger-group", cache("tg", gsxB13Tg));
  put("trigger-pin", cache("pins", gsxB13Pins));
  if (!gsxB13Pick(t, "safety")) put("safety", cache("safety", gsxB13Safety));
  if (!gsxB13Pick(t, "chargingHandle")) { var bo = put("bolt", cache("bolt", gsxB13Bolt)); if (bo) bo.at = [0, 0, 0]; }
  var st = cache("stock", gsxB13Stock);
  if (st && st.stock) { put("stock", st.stock); put("recoil-pad", st.pad); }
  var bar = by("barrel"), M = null;
  if (bar && gsxB13Fac(t, "barrel") && gsxB13Fac(t, "tube")) {
    bar.geo.forEach(function (it) { it.geo.computeBoundingBox(); M = M == null ? it.geo.boundingBox.max.x : Math.max(M, it.geo.boundingBox.max.x); });
    put("barrel", cache("barrel", function () { return gsxB13Barrel(G.muzzle); }));
    put("tube", cache("tube", gsxB13Tube));
    var mc = put("mag-cap", cache("cap", gsxB13Cap)); if (mc) mc.at = [0, 0, 0];
    var bc = put("barrel-clamp", cache("clamp", gsxB13Clamp)); if (bc) bc.at = [0, 0, 0];
    ["spring", "follower"].forEach(function (k) { shift(k, 0, G.tubeY - lt.TUBE_Y); });
    if (M != null) shift("choke", G.muzzle - M, 0);
    var si = gsxB13Pick(t, "sights"), fs = by("front-sight");
    if (fs && si && si.p && si.p.kind === "ghost" && gsxB13Fac(t, "sights")) { var fg = cache("fs", gsxB13Fs); if (fg) { fs.geo = fg; fs.at = [0, 0, 0]; } }
    else if (fs && M != null) shift("front-sight", G.muzzle - M, 0);
  }
  // the platform's action bars and slide stood 1.6 mm into the port's lower edge and as close to the bolt's side:
  // narrowed, and the bars lowered, they stay out of sight but for the loading port
  narrow("bolt-slide", 0.7); narrow("action-bars", 0.85); shift("action-bars", 0, -3);
  if (gsxB13Fac(t, "forend")) {
    put("forend", cache("forend", gsxB13Forend));
    // the light's rail section on the 1301's two front M-LOK slots, against its side (the platform's forend is 10 mm wider)
    ["light-rail", "light"].forEach(function (k) { shift(k, G.fe.lightAt[0], G.fe.lightAt[1], G.fe.lightAt[2]); });
  }
  var rs = by("rear-sight"), s2 = gsxB13Pick(t, "sights");
  if (rs && s2 && s2.p && s2.p.kind === "ghost") { var rg = put("rear-sight", cache("rs", gsxB13Rs)); if (rg) rg.at = [0, 0, 0]; }
  // optics onto the 1301's rail, in front of the ghost ring and 2.6 mm lower than the platform's rail
  ["optic-mount", "optic"].forEach(function (k) { shift(k, G.rail.opticDx, G.rail.top - 27); });
  // side saddles forward and down under the 1301's top, which falls away behind the ghost ring
  // (the platform's card stood 7 mm above it there); the pins they bolt through stay inside the card
  ["shell-carrier", "carrier-shells"].forEach(function (k) { shift(k, G.rcv.card[0], G.rcv.card[1]); });
}
