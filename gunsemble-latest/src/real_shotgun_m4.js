// ---------- Benelli M4 Tactical with the pistol-grip stock (11707), drawn after Benelli's own right-side product photo (2026-12-28) ----------
// Shape only, no markings: the maker, place and serial lettering on the receiver, the lettering on the bolt and on
// the barrel are not drawn. Benelli USA's photo (benelliusa.com, the M4 Tactical page), 3151 x 680 px, a straight
// and level right side; 3.09 px/mm from the 14 teeth of the receiver's Picatinny rail (10.0 mm apart), which agrees
// with Benelli's 40 in overall length to 0.8 % and puts the muzzle 18.5 in from the port's front. Numbers are in the
// shotgun builder's frame: x = (px - 1713) / 3.09 from the receiver's front, y = (139 - py) / 3.09 from the bore.
// What the photo showed against the generic semi-auto drawing (the platform's pump receiver and stock): the butt
// ended 27 mm short and sat 22 mm high; the pistol grip was a straight block under the wrist (the M4's is raked
// 26 degrees, with a hooked toe and twelve grooves); the safety sat on the tang (the M4's is a triangular
// cross-bolt at the guard's front); the receiver had no rail and a short port and stood 4 mm tall; the magazine tube
// and its cap ended 90 mm short (the M4's tube runs to a barrel ring under the front sight); the muzzle sat 21 mm
// short; the forend had M-LOK-like slots (the factory one has 18 grooves on its lower half).
var GSX_BM4 = {
  id: "benelli-m4-tactical-pistol-grip",
  tubeY: -30,                                          // the magazine tube's axis (25 mm tube, its top 7 mm under the barrel)
  muzzle: 460.8,
  // receiver: flat top, shoulders rounded r 9, flat sides down to -34 where the wall steps in 4 mm over a recessed
  // band to -42 (the photo's dark band along the whole lower edge), the top's slope down to the stock, the slanted
  // seam the stock meets; under the front the loading port's block, as wide as the trigger group behind it
  rcv: { T: 16.0, H: 18.4, I: 15.6, fil: 9, wall: 2.6, bevY: -34, band: 14.4, B: -42, slopeK: 0.585, seam: [[-222.0, 2.0], [-212.3, -36.9]],
    low: [-117.5, -0.5, -47.3, 15.0] },
  port: [-90.9, -9.7, -14.9, 12.6], portR: 5,         // ejection port
  slot: [-144.7, -9.4, -90.9, -1.6],                   // the cocking handle's slot behind the port's lower half
  knob: [-38.2, -1.9, 4.6],                            // cocking handle on the bolt
  rel: [-38.2, -24.9, 3.7],                            // bolt release button
  pin: [-120.4, -25.6, 2.2],                           // trigger group pin
  rail: { x0: -136.2, x1: -1.6, s0: -128.6, n: 13, top: 26.1 },   // 14 teeth, the slots 10 mm apart
  // ghost ring: its base on the receiver behind the rail, the two protective ears with the aperture between them,
  // the windage knob on the right ear, a screw on the base
  rs: { out: [[-195.0, 15.6, 0], [-193.6, 22.0, 1], [-191.9, 27.5, 2], [-188.7, 31.6, 2], [-185.4, 35.3, 2], [-182.2, 37.2, 2], [-179.0, 37.8, 2],
      [-175.7, 36.9, 2], [-172.5, 34.5, 2], [-169.3, 31.6, 2], [-166.0, 29.5, 2], [-162.8, 28.3, 2], [-159.5, 27.3, 2], [-153.1, 26.6, 1],
      [-141.8, 26.5, 1], [-140.8, 15.6, 0]],
    gap: [-197, -167.5, 25.0], ap: [-181.0, 29.0, 4.4, 2.3], knob: [-181.0, 24.8, 4.0], screw: [-154.7, 24.9, 1.5] },
  // front sight: the hood on the barrel ring with its window and the blade seen through it
  fs: { out: [[401.8, 8.5, 0], [402.9, 12.3, 1], [404.9, 15.2, 1], [406.1, 19.4, 1], [407.4, 23.0, 1], [409.0, 26.0, 1.5], [411.3, 31.1, 2],
      [413.9, 33.7, 1.5], [416.5, 34.2, 1.5], [423.0, 32.8, 2], [429.4, 30.2, 1], [430.8, 28.3, 0.6], [431.5, 24.6, 0.6], [433.3, 24.9, 0.8],
      [434.6, 23.9, 0.8], [437.2, 18.4, 1], [439.8, 15.5, 1], [442.4, 13.9, 1], [444.4, 11.8, 0.8], [445.4, 8.5, 0]],
    win: [[406.2, 13.8, 0.4], [439.6, 13.8, 0.4], [434.6, 19.2, 0.6], [408.9, 19.2, 0.6]], post: [413.3, 420.4, 16.7], tip: [415.5, 418.4, 15.2] },
  // barrel ring under the front sight: a band on the barrel, the web down, the loop round the tube
  ring: { band: [402.9, 443.4, 13.4], loop: [413.3, 431.4, 16.0] },
  // magazine tube (x, radius, corner): 25 mm, a 26 mm sleeve, the necked joint with two rings, 24.3 mm to the cap
  tube: [[-20, 0, 0], [-20, 12.45, 0.5], [277.3, 12.45, 0.4], [277.8, 12.95, 0.4], [340.5, 12.95, 0.5], [341.2, 7.95, 0.5], [346.3, 7.95, 0.5],
    [346.8, 12.15, 0.5], [350.8, 12.15, 0.5], [351.4, 7.95, 0.5], [355.7, 7.95, 0.5], [356.2, 12.15, 0.5], [360.5, 12.15, 0.5], [361.1, 7.95, 0.5],
    [365.4, 7.95, 0.5], [365.9, 12.15, 0.5], [433.5, 12.15, 0], [433.5, 0, 0]],
  // magazine cap: a knurled ring, the band, the domed nose
  cap: { prof: [[431.7, 0, 0], [431.7, 16.0, 0.4], [432.1, 16.4, 0.3], [435.6, 16.4, 0.3], [436.0, 15.9, 0.3], [436.5, 16.3, 0.4], [448.8, 16.3, 3.0],
      [452.5, 15.0, 3.0], [456.0, 11.8, 2.5], [459.0, 7.2, 2.0], [461.0, 3.0, 1.0], [461.8, 0, 0]], kn: [432.3, 435.4] },
  // forend: a U section (45 mm wide) round the tube up to the barrel's middle; the rear band and its groove; 18
  // grooves on the lower half; the rounded nose; then the front ring (two diameters, a saddle up under the barrel)
  // and the swivel ring with its sling loop
  fe: { x0: 0.3, x1: 195.8, top: -2.5, bot: -52.0, hw: 22.3,
    side: [[0.3, 4, 0], [195.8, 4, 0], [195.8, -49.4, 5.5], [175, -50.9, 30], [60, -52.4, 40], [20, -51.7, 15], [0.3, -50.8, 2.5]],
    g: 5.8, r0: 45.1, rp: 6.14, rn: 18, rTop: -16.8, rw: 1.75, rd: 1.5,
    ring: [196.4, 208.4, 228.2, 19.2, 16.4], sw: [228.6, 234.8, 17.6], loop: [231.7, -52.4, 5.6, 1.3, 0.25] },
  // trigger group: housing, the guard's outline and opening, the trigger, the triangular cross-bolt safety
  tg: {
    outer: [[-201.6, -45.5, 0], [-201.6, -64.0, 5], [-196.6, -73.2, 6], [-182.2, -74.6, 10], [-166.0, -73.9, 10], [-156.3, -71.9, 5],
      [-149.8, -69.3, 4], [-143.4, -63.8, 6], [-136.9, -56.0, 6], [-130.4, -51.5, 5], [-124.0, -49.0, 4], [-117.5, -46.9, 2], [-117.5, -45.5, 0]],
    open: [[-197.1, -54.0, 1.5], [-196.6, -62.0, 4], [-192.5, -68.6, 5], [-182.2, -71.3, 10], [-166.0, -70.3, 8], [-155.4, -66.6, 4],
      [-150.4, -58.5, 4], [-152.0, -51.8, 3], [-157.9, -47.3, 2], [-190.6, -47.3, 0], [-190.6, -54.0, 0]],
    trig: [[-191.1, -46.0, 0], [-191.1, -63.6, 3], [-188.9, -66.9, 3], [-185.8, -68.8, 2], [-183.2, -69.7, 0.8], [-182.6, -68.3, 0.8],
      [-184.2, -64.8, 3], [-186.4, -60.8, 4], [-186.7, -54.4, 3], [-185.2, -51.0, 3], [-183.4, -48.6, 2], [-183.2, -46.0, 0]],
    safety: [[-153.1, -39.8, 0.6], [-153.1, -45.6, 0.6], [-137.0, -43.0, 0.6]], red: [-149.6, -145.2, -45.3, -43.3],
    rear: [-205.2, -198.4, -50.2, -42.7] },
  // stock: the photo's outline from the seam along the comb to the pad, the belly up to the grip, the raked grip
  // with its hooked toe, the front strap to the guard; the pad; the sling pocket and its bar; the grip's grooves;
  // the moulded line round the top of the grip
  st: {
    body: [[-222.0, 2.0, 0], [-230.7, -1.0, 3], [-243.7, -5.5, 4], [-256.6, -9.7, 4], [-269.6, -12.3, 4], [-282.5, -13.9, 4], [-295.5, -15.5, 0],
      [-525.2, -41.0, 0], [-511.2, -158.4, 0], [-327.8, -79.9, 0], [-311.7, -73.1, 6], [-289.0, -64.4, 6], [-275.4, -60.2, 5], [-266.3, -62.8, 3],
      [-261.6, -67.4, 2.5], [-258.9, -76.4, 2.5], [-259.9, -80.6, 2], [-272.8, -106.5, 0], [-283.2, -126.5, 2], [-287.0, -137.6, 3],
      [-282.5, -142.4, 3], [-263.1, -144.3, 0], [-234.3, -150.8, 2], [-226.4, -152.6, 2], [-222.0, -150.3, 1.5], [-223.3, -147.2, 1],
      [-228.2, -143.4, 2], [-231.1, -139.8, 1.5], [-231.9, -135.0, 1.5], [-231.1, -130.4, 1.5], [-229.1, -124.9, 0], [-224.3, -112.9, 3],
      [-217.8, -97.7, 4], [-211.3, -82.8, 4], [-204.9, -73.8, 3], [-201.4, -68.5, 2], [-201.4, -48.0, 1], [-212.8, -48.0, 1], [-212.3, -36.9, 0]],
    pad: [[-525.2, -41.0, 0], [-511.2, -158.4, 0], [-534.3, -168.0, 3], [-548.3, -43.9, 7]],
    pocket: [[-462.1, -63.8], [-423.3, -54.0], [-415.2, -87.7], [-450.2, -97.4]], bar: [[-448.2, -62.5], [-437.9, -94.2]],
    grooves: { y0: -68.6, pitch: 5.8, n: 12, tilt: 0.05, xc: -245 },
    line: [[-291.3, -60.8], [-281.6, -45.6], [-266.3, -39.2], [-251.1, -38.2], [-240.5, -40.1], [-235.0, -46.6], [-231.7, -56.3],
      [-229.8, -61.8], [-223.3, -67.3], [-212.3, -72.5]] }
};

function gsxBm4On(t) { return !!t && t.firearmId === GSX_BM4.id; }
function gsxBm4Pick(t, slot) { try { return t && t.picks && typeof Ha === "function" ? Ha(t, slot) : null; } catch (e) { return null; } }   // Ha: the shotgun's lookup
function gsxBm4Fac(t, slot) { var c = gsxBm4Pick(t, slot); return !!(c && c.p && c.p.gsxOnlyFa === GSX_BM4.id); }
function gsxBm4Try(k, fn) { try { return fn(); } catch (e) { gsxRErr("gsxBm4 " + k, e); return null; } }   // null: put() keeps the part as it was
// a box whose end walls lean 14 degrees in z: walls exactly edge-on in a side view show through the surface in
// front of them as dotted lines in software rasterisers (gunsemble-photoreal-artifacts)
function gsxBm4Lean(x0, x1, y0, y1, zh) {
  return { f: function (x, y, z) { var w = 0.25 * Math.abs(z); return Math.max(x0 + w - x, x - (x1 - w), y0 - y, y - y1, Math.abs(z) - zh); },
    b: [x0 - 0.5, y0 - 0.5, -zh - 0.5, x1 + 0.5, y1 + 0.5, zh + 0.5] };
}
// the receiver: flat top 16 over the bore, the slope down to the stock from 198 mm back, the slanted seam, the
// rounded shoulders, flat sides, the bevel along the lower edge; the long port with the cocking handle's slot
// behind its lower half; the round recess of the bolt release; the pin; the loading port's block under the front
// with the loading port open underneath; the factory rail on top unless the optic's rail part draws it
function gsxBm4Rcv(rail) {
  var S = GSXS, G = GSX_BM4, R = G.rcv, T = R.T, H = R.H, I = R.I, L = R.low, sm = R.seam, W = R.band;
  var sec = gsxShape([[-W, R.B, 1], [W, R.B, 1], [W, R.bevY - 1.0, 0.4], [H, R.bevY, 0.8], [H, T, R.fil], [-H, T, R.fil], [-H, R.bevY, 0.8], [-W, R.bevY - 1.0, 0.4]], 0, 0.25);
  var swept = { f: function (x, y, z) { return sec.d(z, y); }, b: [sm[0][0] - 2, R.B - 1, -H - 1, 1, T + 1, H + 1] };
  var xt = sm[0][0] + (T + 20 - sm[0][1]) / R.slopeK;                  // the slope line carried up past the top
  var ks = (sm[1][0] - sm[0][0]) / (sm[0][1] - sm[1][1]), xb = sm[0][0] + (sm[0][1] - R.B) * ks;
  var prof = gsxShape([[0, T + 20, 0], [xt, T + 20, 0], [sm[0][0], sm[0][1], 1.5], [xb, R.B, 0], [0, R.B, 0]], 0, 0.25);
  var body = S.inter(swept, S.extrude(prof, H + 6, 0), 2.0);
  var low = S.box(L[0], L[1], L[2], -41.7, -L[3], L[3], 1.0);
  body = S.blend(1.0, body, low);
  var inSec = gsxShape([[-I, -33.5, 0], [I, -33.5, 0], [I, T - R.wall, 6], [-I, T - R.wall, 6]], 0, 0.25);
  var hb = [-208, -34.5, -I - 1, -6, T, I + 1];
  var ends = { f: function (x, y, z) { var w = 0.25 * Math.abs(z); return Math.max(-207 + w - x, x - (-7 - w)); }, b: hb };
  var hollow = S.inter({ f: function (x, y, z) { return inSec.d(z, y); }, b: hb }, ends, 0);
  var p = G.port, s = G.slot, pr = gsxShape([[p[0], p[1], G.portR], [p[2], p[1], G.portR], [p[2], p[3], G.portR], [p[0], p[3], G.portR]], 0, 0.25);
  var hs = (s[3] - s[1]) / 2, sr = gsxShape([[s[0], s[1], hs - 0.05], [s[2] + 4, s[1], 0], [s[2] + 4, s[3], 0], [s[0], s[3], hs - 0.05]], 0, 0.25);
  // cut through the right wall with a 0.8 mm chamfer at the surface
  var cutR = function (sh, x0, y0, x1, y1) {
    return { f: function (x, y, z) { var dep = -sec.d(z, y); return Math.max(sh.d(x, y) - Math.max(0, 0.8 - dep), 10 - z); }, b: [x0 - 2, y0 - 2, 10, x1 + 2, y1 + 2, H + 6] };
  };
  var pin = G.pin, rel = G.rel;
  var cuts = [hollow, cutR(pr, p[0], p[1], p[2], p[3]), cutR(sr, s[0], s[1], s[2] + 4, s[3]),
    gsxBm4Lean(-110, -10, -52, -33, 10.5),                                // the loading port underneath
    S.cyl("z", -H - 6, H + 6, pin[0], pin[1], pin[2] + 0.15, 0),
    S.cyl("z", H - 0.7, H + 6, rel[0], rel[1], rel[2] + 1.3, 0.3),
    S.cyl("x", -9, 1, 0, 0, 11.8, 0), S.cyl("x", -9, 1, G.tubeY, 0, 12.8, 0)];
  var rcv = S.sub.apply(null, [body, 0.5].concat(cuts));
  var out = gsxPart().sdf("metal", rcv, 0.55, { lip: 1.0 }).sdf("black", S.cyl("z", H - 1.2, H + 1.1, rel[0], rel[1], rel[2], 0.6), 0.22, { lip: 1.0 });
  if (rail) out.sdf("black", gsxBm4RailSdf(), 0.3, { lip: 1.0 });
  return out.out();
}
// the Picatinny rail: base sunk 0.5 into the top, the 45-degree flanks, 13 cross slots 5.23 mm wide and 3 mm deep
function gsxBm4RailSdf() {
  var S = GSXS, Rl = GSX_BM4.rail, T = GSX_BM4.rcv.T, top = Rl.top;
  var sec = gsxShape([[-8, T - 0.5, 0], [8, T - 0.5, 0], [8, 19.6, 0], [10.6, 22.2, 0], [10.6, 23.4, 0], [8.9, 25.1, 0], [8.9, top, 0.4],
    [-8.9, top, 0.4], [-8.9, 25.1, 0], [-10.6, 23.4, 0], [-10.6, 22.2, 0], [-8, 19.6, 0]], 0, 0.2);
  var body = S.inter({ f: function (x, y, z) { return sec.d(z, y); }, b: [Rl.x0 - 1, T - 1, -11, Rl.x1 + 1, top + 1, 11] }, S.box(Rl.x0, Rl.x1, T - 1, top + 1, -11.5, 11.5, 0.8), 0);
  var cuts = [];
  for (var i = 0; i < Rl.n; i++) { var cx = Rl.s0 + 10 * i; cuts.push(S.box(cx - 2.615, cx + 2.615, top - 3.0, top + 4, -12, 12, 0.35)); }
  return S.sub.apply(null, [body, 0.3].concat(cuts));
}
function gsxBm4Rail() { return gsxPart().sdf("black", gsxBm4RailSdf(), 0.3, { lip: 1.0 }).out(); }
// the bolt seen in the port (bright, as on the photo) and the round cocking handle standing out of it
function gsxBm4Bolt() {
  var S = GSXS, k = GSX_BM4.knob;
  var body = S.box(-150, -15.5, -9.4, 11.2, -14.6, 14.6, 3.0);
  var knob = S.sub(S.cyl("z", 12, 27.5, k[0], k[1], k[2], 1.2), 0.3, S.cyl("z", 26.6, 30, k[0], k[1], k[2] * 0.42, 0));
  return gsxPart().sdf("black", body, 0.5, { lip: 1.0 }).sdf("black", knob, 0.25, { lip: 1.0 }).out();
}
// the trigger group: the housing under the receiver, the block at its rear, the guard with the long sweep up to
// the loading port, the curved trigger
function gsxBm4Tg() {
  var S = GSXS, G = GSX_BM4.tg, r = G.rear;
  var housing = S.box(-212.6, -117.5, -47.6, -41.7, -15.4, 15.4, 1.0);
  var block = S.box(r[0], r[1], r[2], r[3], -15.9, 15.9, 1.0);
  var guard = S.sub(S.extrude(gsxShape(G.outer, 0, 0.25), 6.8, 2.0), 0.6, S.extrude(gsxShape(G.open, 0, 0.25), 10, 0));
  var trig = S.extrude(gsxShape(G.trig, 0, 0.2), 3.0, 1.1);
  return gsxPart().sdf("black", S.blend(1.4, housing, block, guard), 0.36, { lip: 1.0 }).sdf("black", trig, 0.25, { lip: 1.0 }).out();
}
// the triangular cross-bolt safety at the guard's front: its head stands out on the right with the red band of
// the fire position along its lower edge; its other end is flush on the left
function gsxBm4Safety() {
  var S = GSXS, G = GSX_BM4.tg, rd = G.red;
  var head = S.extrude(gsxShape(G.safety, 0, 0.2), 0.8, 0.45, 15.9);
  var left = S.cyl("z", -15.9, -14.6, -146.5, -43.0, 2.4, 0.4);
  var red = S.box(rd[0], rd[1], rd[2], rd[3], 15.6, 16.8, 0.3);
  return gsxPart().sdf("black", S.union(head, left), 0.2, { lip: 1.0 }).sdf("redAnodized", red, 0.15, { lip: 1.0 }).out();
}
function gsxBm4Pin() {
  var p = GSX_BM4.pin, H = GSX_BM4.rcv.H;
  return new U().add("steel", Q(p[2], -H - 0.3, H + 0.3, p[0], p[1], 20)).add("black", Q(1.0, H + 0.12, H + 0.36, p[0], p[1], 12), Q(1.0, -H - 0.36, -H - 0.12, p[0], p[1], 12)).build();
}
// the pistol-grip stock: 36 mm across at the seam, 33 at the wrist, 29 at the grip, 40 at the butt; edges well
// rounded; the moulded line round the grip's top, its twelve grooves; the sling pocket with its bar on each side;
// the rubber pad
function gsxBm4Stock() {
  var S = GSXS, K = GSX_BM4.st, gr = K.grooves;
  var sw = function (x) { return x > -300 ? 16.6 + 1.4 * gsxSm((x + 300) / 78) : 16.6 + 3.4 * gsxSm((-300 - x) / 190); };
  var bw = function (x, y) {
    var s = sw(x), g = 14.6 + (s - 14.6) * gsxSm((y + 78) / 14);
    return s + (g - s) * gsxSm((x + 300) / 10);
  };
  var bs = gsxShape(K.body, 0, 0.3);
  var body = S.extrude(bs, function (x, y) { return bw(x, y); }, function (x, y) { return Math.min(0.55 * bw(x, y), 8); });
  // the grip's grooves: shallow rounded channels across its sides, nearly level, fading 3 mm from the straps
  var groove = function (x, y) {
    if (x < -292 || x > -200 || y > -64 || y < -136) return 0;
    var m = gsxSm((-bs.d(x, y) - 3) / 1.5); if (m <= 0) return 0;
    var v = (gr.y0 + gr.tilt * (gr.xc - x) - y) / gr.pitch, i = Math.round(v); if (i < 0 || i > gr.n - 1) return 0;
    var q = Math.abs(v - i) * gr.pitch / 0.95; if (q >= 1) return 0;
    return 0.85 * m * (1 - q * q) * (1 - q * q);
  };
  // the panel line round the grip's top, pressed in with a rounded profile like the grooves (cut with square walls
  // 1.3 mm wide it came out ragged on the mesh)
  var ln = gsxMvLine(K.line);
  var line = function (x, y) { if (x < -295 || x > -208 || y < -76 || y > -34) return 0; var q = ln(x, y) / 1.1; return q < 1 ? 0.5 * (1 - q * q) * (1 - q * q) : 0; };
  var gbody = { f: function (x, y, z) { return (body.f(x, y, z) + groove(x, y) + line(x, y)) / 1.5; }, b: body.b };
  // the sling pocket: its walls lean (narrower at the floor) so none is edge-on in a side view
  var pk = gsxShape(K.pocket.map(function (p) { return [p[0], p[1], 1.2]; }), 0, 0.25);
  var pocket = { f: function (x, y, z) { var w = bw(x, y); return Math.max(pk.d(x, y) + 0.35 * (w - Math.abs(z)), w - 6 - Math.abs(z)); }, b: [-466, -101, -22, -411, -50, 22] };
  var stock = S.sub(gbody, 0.35, pocket);
  var bars = [], b0 = K.bar[0], b1 = K.bar[1];
  [1, -1].forEach(function (sg) { var zz = sg * (bw(-443, -78) - 3.0); bars.push(S.capsule(b0[0], b0[1], zz, b1[0], b1[1], zz, 1.4)); });
  stock = S.union(stock, S.union.apply(null, bars));
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.35) return null;
    var d = -bs.d(x, y) - 1.5;
    return d > 0 ? [1, 0, 0.9, 0.42 * Math.min(1, d / 2)] : null;
  };
  var pad = S.extrude(gsxShape(K.pad, 0, 0.3), 20.0, 4.5);
  var out = gsxPart().sdf("furniture", stock, 0.7, { lip: 1.0, tex: tex }).out();
  var po = gsxPart().sdf("rubber", pad, 0.5, { lip: 1.0 }).out();
  return { stock: gsxM5Out(out, true), pad: gsxM5Out(po, true) };
}
// the factory forend: U-shaped round the tube up to the barrel's middle, the rear band and its groove, 18 rounded
// grooves across its lower half and under it, the rounded nose; the front ring that holds it (a saddle up under the
// barrel), the swivel ring and its sling loop
function gsxBm4Forend() {
  var S = GSXS, F = GSX_BM4.fe, ty = GSX_BM4.tubeY, rg = F.ring, sv = F.sw, lp = F.loop;
  var sec = gsxShape([[-F.hw, F.bot, 14], [F.hw, F.bot, 14], [F.hw, F.top, 4], [-F.hw, F.top, 4]], 0, 0.25);
  var sw = { f: function (x, y, z) { return sec.d(z, y); }, b: [F.x0 - 1, F.bot - 1, -F.hw - 1, F.x1 + 1, F.top + 1, F.hw + 1] };
  var body = S.inter(sw, S.extrude(gsxShape(F.side, 0, 0.25), F.hw + 3, 0), 2.0);
  var fe0 = S.sub(body, 0.4, S.cyl("x", F.x0 - 5, F.x1 + 5, 0, 0, 12.8, 0), S.cyl("x", F.x0 - 5, F.x1 + 5, ty, 0, 13.2, 0));
  // the grooves press the surface in with a rounded profile (as on the Maverick's forend): no wall is edge-on
  var gdep = function (x, y) {
    var d = 0, s = Math.abs(x - F.g) / 0.9;
    if (s < 1) d = 0.7 * (1 - s * s) * (1 - s * s);
    var i = Math.round((x - F.r0) / F.rp); if (i < 0) i = 0; if (i > F.rn - 1) i = F.rn - 1;
    var q = Math.abs(x - (F.r0 + i * F.rp)) / F.rw;
    if (q < 1) d = Math.max(d, F.rd * (1 - q * q) * (1 - q * q) * gsxSm((F.rTop - y) / 1.6));
    return d;
  };
  var fe = { f: function (x, y, z) { return (fe0.f(x, y, z) + gdep(x, y)) / 1.5; }, b: fe0.b };
  var tex = function (x, y, z, nx, ny, nz) { return Math.abs(nz) > 0.3 || ny < -0.5 ? [1, 0, 0.9, 0.35] : null; };
  var ra = S.cyl("x", rg[0], rg[1], ty, 0, rg[3], 1.0), rb = S.cyl("x", rg[1], rg[2], ty, 0, rg[4], 1.0);
  var sad = S.sub(S.box(rg[0] + 0.5, rg[2] - 0.5, ty + 10, -6.8, -9.6, 9.6, 1.2), 0.3, S.cyl("x", rg[0] - 5, rg[2] + 5, 0, 0, 10.6, 0));
  var ring = S.sub(S.blend(1.0, ra, rb, sad), 0, S.cyl("x", rg[0] - 5, rg[2] + 5, ty, 0, 12.6, 0));
  var swv = S.sub(S.cyl("x", sv[0], sv[1], ty, 0, sv[2], 1.0), 0, S.cyl("x", sv[0] - 3, sv[1] + 3, ty, 0, 12.6, 0));
  var lc = Math.cos(lp[4]), ls = Math.sin(lp[4]), lb = lp[2] + lp[3] + 0.5;
  var loop = { f: function (x, y, z) { var dx = x - lp[0], dy = y - lp[1], u = dx * lc - z * ls, w = dx * ls + z * lc, q = Math.sqrt(dy * dy + w * w) - lp[2]; return Math.sqrt(q * q + u * u) - lp[3]; },
    b: [lp[0] - lb, lp[1] - lb, -lb, lp[0] + lb, lp[1] + lb, lb] };
  var out = gsxPart().sdf("furniture", fe, 0.7, { lip: 1.0, tex: tex }).sdf("black", S.union(ring, swv), 0.42, { lip: 1.0 }).sdf("steel", loop, 0.25, { lip: 1.0 }).out();
  return gsxM5Out(out, true);
}
// the barrel: its breech section in the receiver, 27 mm where it comes out, tapering to 20.6 mm by 150 mm, fuller
// toward the muzzle (22.6 mm), open bore at the crown; the barrel ring under the front sight round the tube
function gsxBm4Barrel(MZ) {
  var S = GSXS, ty = GSX_BM4.tubeY, R = GSX_BM4.ring, b = R.band, l = R.loop;
  var prof = [[-17.6, 0], [-15, 10.6], [-14, 11.6], [-0.6, 11.6], [0, 13.6], [6, 13.4], [15, 12.4], [28, 12.0], [44, 11.7], [93, 10.85], [150, 10.4],
    [235, 10.3], [368, 10.3], [385, 10.6], [400, 10.95], [MZ - 6, 11.3], [MZ - 1, 11.2], [MZ, 10.5], [MZ, 9.6], [MZ - 60, 9.35], [MZ - 63, 0]];
  var band = S.sub(S.inter(S.cyl("x", b[0], b[1], 0, 0, b[2], 1.0), S.box(b[0] - 1, b[1] + 1, -b[2] - 1, -5.8, -b[2] - 1, b[2] + 1, 0), 0.8), 0, S.cyl("x", b[0] - 8, b[1] + 8, 0, 0, 11.0, 0));
  var web = S.box(l[0], l[1], ty + 12, -11.5, -7.5, 7.5, 1.2);
  var loop = S.sub(S.cyl("x", l[0], l[1], ty, 0, l[2], 1.0), 0, S.cyl("x", l[0] - 8, l[1] + 8, ty, 0, 12.6, 0));
  var out = new U().add("metal", fe(prof, 0, 0, 72)).build();
  return gsxByMat(out.concat(gsxPart().sdf("metal", S.blend(1.5, band, web, loop), 0.38, { lip: 1.0 }).out()));
}
// the magazine tube turned on a lathe (an SDF tube's long thinned triangles let the bright spring inside show
// through as specks); the sleeve over its middle is a separate black piece
function gsxBm4Tube() {
  var ty = GSX_BM4.tubeY;
  var neck = [[-23, 0], [-20, 12.0], [-19.6, 12.45], [277.3, 12.45], [279.0, 10.4], [338.8, 10.4], [340.3, 12.45], [341.2, 7.95], [346.3, 7.95], [346.8, 11.7], [347.2, 12.15], [350.4, 12.15], [350.8, 11.7], [351.4, 7.95],
    [355.7, 7.95], [356.2, 11.7], [356.6, 12.15], [360.1, 12.15], [360.5, 11.7], [361.1, 7.95], [365.4, 7.95], [365.9, 11.7], [366.3, 12.15], [433.5, 12.15], [438, 0]];
  // under the sleeve the tube steps down to r 10.4 inside the sleeve's wall, 2.5 mm under its skin (at 0.5 mm the
  // two surfaces fought in the depth test)
  var sleeve = [[277.3, 10.0], [277.3, 12.5], [277.7, 12.95], [340.1, 12.95], [340.5, 12.5], [340.5, 10.0], [277.3, 10.0]];
  return new U().add("metal", fe(neck, ty, 0, 72)).add("black", fe(sleeve, ty, 0, 72)).build();
}
function gsxBm4Cap() {
  var ty = GSX_BM4.tubeY, C = GSX_BM4.cap;
  var tex = function (x) { return x > C.kn[0] && x < C.kn[1] ? [8, ty, 72 * 1000 + 1.25, Math.min(1, (x - C.kn[0]) / 0.6, (C.kn[1] - x) / 0.6)] : null; };
  var cap0 = GSXS.revolveX(gsxShape(C.prof, 0, 0.2), ty, 0), st = 2 * Math.PI / 18;
  // eighteen rounded flutes along the band, fading out on the dome
  var flute = function (x, y, z) {
    var a = Math.atan2(z, y - ty), q = Math.abs(a - st * Math.round(a / st)) * 16.3 / 1.05;
    if (q >= 1 || x < 437.2 || x > 452.5) return 0;
    return 0.75 * (1 - q * q) * (1 - q * q) * gsxSm((x - 437.2) / 1.2) * gsxSm((452.5 - x) / 3.0);
  };
  var cap = { f: function (x, y, z) { return (cap0.f(x, y, z) + flute(x, y, z)) / 1.3; }, b: cap0.b };
  return gsxPart().sdf("metal", cap, 0.4, { lip: 1.0, tex: tex }).out();
}
// the ghost ring: base and ears, the aperture between the ears (turned 10 degrees about y so its faces are not
// edge-on in a side view), the windage knob and a screw on the right
function gsxBm4Rs() {
  var S = GSXS, R = GSX_BM4.rs, a = R.ap, k = R.knob, sc = R.screw, gp = R.gap;
  var base = S.extrude(gsxShape(R.out, 0, 0.2), 8.0, 1.0);
  var gap = { f: function (x, y, z) { var w = 0.25 * (5 - Math.abs(z)); return Math.max(gp[0] + w - x, x - (gp[1] - w), gp[2] - y, Math.abs(z) - 5); }, b: [gp[0] - 1, gp[2] - 1, -5.5, gp[1] + 1, 42, 5.5] };
  var ring0 = S.sub(S.cyl("x", a[0] - 1.6, a[0] + 1.6, a[1], 0, a[2], 0.6), 0.2, S.cyl("x", a[0] - 4, a[0] + 4, a[1], 0, a[3], 0));
  var ca = Math.cos(0.1745), sa = Math.sin(0.1745);
  var ring = { f: function (x, y, z) { var dx = x - a[0]; return ring0.f(a[0] + dx * ca - z * sa, y, dx * sa + z * ca); }, b: [a[0] - 4, a[1] - a[2] - 1, -a[2] - 1, a[0] + 4, a[1] + a[2] + 1, a[2] + 1] };
  var knob = S.sub(S.cyl("z", 7.6, 9.4, k[0], k[1], k[2], 0.5), 0.2, S.cyl("z", 8.6, 10, k[0], k[1], k[2] * 0.45, 0));
  var screw = S.cyl("z", 7.6, 8.5, sc[0], sc[1], sc[2], 0.3);
  return gsxPart().sdf("black", S.union(S.sub(base, 0.5, gap), ring), 0.28, { lip: 1.0 }).sdf("black", S.union(knob, screw), 0.2, { lip: 1.0 }).out();
}
// the front sight: the hood with its window, the blade seen through it, standing on the barrel ring's band
function gsxBm4Fs() {
  var S = GSXS, F = GSX_BM4.fs, p = F.post;
  var hood = S.sub(S.extrude(gsxShape(F.out, 0, 0.2), 6.0, 1.2), 0.4, S.extrude(gsxShape(F.win, 0, 0.2), 10, 0));
  var post = S.blend(0.4, S.box(p[0], p[1], p[2], 20.5, -1.5, 1.5, 0.6), S.box(F.tip[0], F.tip[1], F.tip[2], p[2] + 0.6, -1.2, 1.2, 0.5));
  return gsxPart().sdf("metal", S.union(hood, post), 0.25, { lip: 1.0 }).out();
}
// called in gsxSgAssemble with the 590A1's and the Maverick's: the M4 with its factory stock gets the photo's
// receiver (with the rail, or without it when an optic brings the rail as its own part), bolt, trigger group,
// safety, pin, stock and pad; its factory barrel and tube get theirs with the barrel ring and cap; the factory
// forend, ghost ring and front sight theirs. Optics move 22 mm forward onto the rail, clear of the ghost ring.
function gsxBm4Post(res, t) {
  if (!res || !res.parts || !gsxBm4On(t) || !gsxBm4Fac(t, "stock")) return;
  var G = GSX_BM4, P = res.parts, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var cache = function (k, fn) { return H("sg/m4/" + k, function () { return gsxBm4Try(k, fn); }); };
  var shift = function (k, dx, dy) { var p = by(k); if (p) { var a = p.at || [0, 0, 0]; p.at = [a[0] + dx, a[1] + dy, a[2] || 0]; } return p; };
  var oRail = by("optic-rail");
  put("receiver", oRail ? cache("receiver/bare", function () { return gsxBm4Rcv(false); }) : cache("receiver", function () { return gsxBm4Rcv(true); }));
  if (oRail) { var rl = cache("rail", gsxBm4Rail); if (rl) { oRail.geo = rl; oRail.at = [0, 0, 0]; } }
  put("trigger-group", cache("tg", gsxBm4Tg));
  put("trigger-pin", cache("pin", gsxBm4Pin));
  if (!gsxBm4Pick(t, "safety")) put("safety", cache("safety", gsxBm4Safety));
  if (!gsxBm4Pick(t, "chargingHandle")) { var bo = put("bolt", cache("bolt", gsxBm4Bolt)); if (bo) bo.at = [0, 0, 0]; }
  var st = cache("stock", gsxBm4Stock);
  if (st && st.stock) { put("stock", st.stock); put("recoil-pad", st.pad); }
  var sb = by("stock-bolt"); if (sb && sb.geo) { var sk = sb.geo; sb.geo = H("sg/m4/sbolt/" + ((sk[0] && sk[0].geo && sk[0].geo.uuid) || "x"), function () { return gsxMvStockBolt(sk, 6.4, -20); }); }
  // the M4's two gas pistons sit just ahead of the chamber, inside the forend (the platform's stood out of its front ring)
  shift("gas-piston", -140, 0); shift("action-bars", -140, 0);
  var bar = by("barrel"), M = null;
  if (bar && gsxBm4Fac(t, "barrel") && gsxBm4Fac(t, "tube")) {
    bar.geo.forEach(function (it) { it.geo.computeBoundingBox(); M = M == null ? it.geo.boundingBox.max.x : Math.max(M, it.geo.boundingBox.max.x); });
    put("barrel", cache("barrel", function () { return gsxBm4Barrel(G.muzzle); }));
    put("tube", cache("tube", gsxBm4Tube));
    put("mag-cap", cache("cap", gsxBm4Cap));
    ["spring", "follower"].forEach(function (k) { shift(k, 0, G.tubeY - lt.TUBE_Y); });
    var spr = by("spring"); if (spr && spr.geo) { var sg0 = spr.geo; spr.geo = H("sg/m4/spring/" + ((sg0[0] && sg0[0].geo && sg0[0].geo.uuid) || "x"), function () {
      return sg0.map(function (it) { var g = it.geo.clone(); g.translate(0, -lt.TUBE_Y, 0); g.scale(1, 0.85, 0.85); g.translate(0, lt.TUBE_Y, 0); return Object.assign({}, it, { geo: g }); }); }); }
    if (M != null) shift("choke", G.muzzle - M, 0);
    var si = gsxBm4Pick(t, "sights"), fs = by("front-sight");
    if (fs && si && si.p && si.p.kind === "ghost" && gsxBm4Fac(t, "sights")) { var fg = cache("fs", gsxBm4Fs); if (fg) { fs.geo = fg; fs.at = [0, 0, 0]; } }
    else if (fs && M != null) shift("front-sight", G.muzzle - M, 0);
  }
  if (gsxBm4Fac(t, "forend")) put("forend", cache("forend", gsxBm4Forend));
  var rs = by("rear-sight"), s2 = gsxBm4Pick(t, "sights");
  if (rs && s2 && s2.p && s2.p.kind === "ghost") put("rear-sight", cache("rs", gsxBm4Rs));
  ["optic-mount", "optic"].forEach(function (k) { shift(k, 22, G.rail.top - 27); });
}
