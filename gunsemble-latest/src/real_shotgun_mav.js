// Gunsemble realism: the Maverick 88 Security (12 gauge, 18.5", 5+1, bead, cross-bolt safety) drawn after a right-side
// photo of a Maverick 88 ("Mossberg Maverick 88.png", Dybdal, CC BY-SA 4.0, Wikimedia Commons; project ref tiles
// gunsemble/photoreal/ref/shotgun-right-*.jpg). Shape only: the barrel's warning lettering, the marks on the receiver's
// front and the photo's aftermarket rail clamp at the magazine cap are not drawn.
// Scale 4.126 px/mm from the ejection port (72 mm, as on the 590A1 drawn after Mossberg's photo); it agrees with
// Mossberg's 18.5 in barrel and 14.5 in length of pull to about 1 %. Model x = (px - 2209.6) / 4.126 from the
// receiver's front, y = (86.1 - py) / 4.126 from the bore (the barrel's axis), in the photo's own pixels.
// The receiver is the Mossberg 500 family's (port, sweep and pins read from this photo); the trigger housing and
// guard are the 88's own polymer ones with the cross-bolt safety at the guard's front; the stock is the 88's
// synthetic field stock with its moulded grip panel and vented pad; the forend is the 88's ribbed one.

var GSX_MV = {
  id: "maverick-88-security-18-5",
  // receiver: top 15.7 above the bore, side walls 36 mm apart (the 590A1's), the top's sweep fitted to 15 points
  // read along the photo's top edge (rms 0.09 mm): drop = D (1 - (x - X0) / L)^P
  rcv: { T: 15.7, B: -44.5, H: 18, I: 15.3, wall: 3, fil: 8, X0: -211, L: 94, D: 21.89, P: 2.05,
    seam: [[-201.8, -2.2], [-193.0, -40.6]],   // the slanted rear face the stock meets
    wallBot: -34.9, block: -19.5 },             // side walls end at -34.9 over the housing; the front block below to -44.5
  port: [-90.6, -12.7, -18.0, 10.2], portR: 4.5,
  heads: [[-155.9, -8.5, 2.9], [-75.8, -27.3, 2.5]],
  pin: [-167.4, -26.8, 2.0],                    // the trigger housing pin, hollow in the middle
  // polymer trigger housing under the walls, the full length of the receiver, a boss round the safety
  hs: [[-195, -24, 0], [-19.5, -24, 0], [-19.5, -42.3, 1.2], [-86, -42.3, 5], [-99, -47.6, 3.5], [-113, -47.6, 0], [-113, -45.4, 0], [-195, -45.4, 2]],
  tg: {
    outer: [[-168.5, -45, 0], [-164.8, -52.8, 3], [-165.4, -60.5, 4], [-163.4, -67, 4], [-158.5, -72.2, 4], [-150.3, -73.6, 5], [-125.5, -73.6, 5],
      [-118.8, -71.4, 4], [-114.8, -65.6, 4], [-112.6, -58.5, 5], [-110.4, -52.4, 4], [-106.4, -48.2, 3], [-101, -46.6, 0], [-101, -45, 0]],
    inner: [[-155.6, -45.5, 2], [-159.4, -49, 3], [-161.1, -55, 4], [-160.9, -61, 4], [-158.6, -66.6, 4], [-153.4, -69.9, 4], [-150.3, -70.3, 3],
      [-124.7, -70.3, 3], [-119.8, -68.6, 4], [-116.7, -64.6, 4], [-115.1, -58, 5], [-115.2, -50.5, 4], [-117.1, -46.5, 3], [-120, -45.2, 2]],
    trig: [[-150.0, -42, 0], [-150.3, -45.4, 1.5], [-152.4, -49.5, 3], [-153.2, -55.3, 4], [-152.8, -61.1, 4], [-151.2, -64.4, 3], [-148.7, -66.9, 2],
      [-147.0, -68.3, 0.6], [-147.7, -68.7, 0.6], [-151.2, -67.9, 2.5], [-155.3, -65.8, 3], [-157.9, -62.0, 4], [-158.8, -56.1, 4], [-158.4, -50.3, 3],
      [-157.0, -45.4, 1.5], [-157.2, -42, 0]],
    safety: [-110.1, -43.9, 3.1] },
  st: {
    // synthetic stock: front face on the receiver's seam, the sweep continued, comb nose, wrist, the half pistol
    // grip below the belly line, a straight belly to the toe, the pad's joint
    body: [[-201.8, -2.2, 0], [-215, -7.5, 4], [-228.3, -14.5, 4], [-241.7, -22.5, 5], [-252, -27.2, 5], [-262, -29.8, 6], [-272, -28.3, 5],
      [-281.7, -24.5, 4], [-295.1, -24.9, 3], [-505, -40.9, 1.5], [-494.2, -171.5, 1.5], [-295.1, -92.0, 5], [-281.7, -98.3, 6],
      [-268.4, -101.3, 6], [-255, -103.8, 4], [-246.7, -104.6, 2.5], [-244.6, -97.5, 5], [-241.7, -91.7, 6], [-236.7, -79.2, 8],
      [-228.3, -67, 8], [-215, -55.3, 6], [-205, -51.6, 5], [-195.5, -47.6, 2.5], [-191.6, -45.6, 0]],
    // the moulded grip panel's outline (a groove in the photo) and the front band's edge behind the seam
    panel: [[-271.7, -39.2], [-276.5, -43.6], [-280, -47.5], [-285.5, -53.4], [-290, -59.2], [-296.7, -69.2], [-300, -79.2], [-299.4, -86.5],
      [-293.5, -95.2], [-276, -95.6], [-260, -95.8], [-255, -94.2], [-251.4, -86], [-250.8, -75.8], [-250, -59.2], [-250.7, -48], [-251.7, -40.8],
      [-256, -37.4], [-262, -36.8], [-267.5, -37.6], [-271.7, -39.2]],
    band: [[-209.6, -12.8], [-202.7, -37.2]],
    pad: [[-505, -40.9, 0], [-517, -40.8, 3], [-526.6, -46.2, 6], [-526.4, -97.5, 0], [-523.4, -147.5, 0], [-521.2, -166, 5], [-514.5, -175.6, 5],
      [-505.5, -175.3, 3], [-494.2, -171.5, 0]],
    vents: { x0: -523.2, x1: -511.2, y0: -50.8, n: 11, pitch: 10, bar: 1.3, depth: 3.6 },
    stud: [-434.2, -151.4] },
  fe: { x0: 108, x1: 304, top: -9.4, bot: -51, yc: -30.2, R: 20.8, g0: 152.8, gp: 6.28, gn: 18, gd: 1.9, gw: 1.7,
    tab: [108.5, 124.2, -15.2, -9.0], screw: [117.9, -15.0] },
  bead: 18.3,                                    // the bead stands 18.3 mm behind the muzzle
  cap: { x0: 344, x1: 371, eye: [376.7, -28.3] }
};

function gsxMvOn(t) { return !!t && t.firearmId === GSX_MV.id; }
function gsxMvFac(t, slot) { var c = t && t.picks && typeof Ha === "function" ? Ha(t, slot) : null;   // Ha: the shotgun's lookup
  return !!(c && c.p && c.p.gsxOnlyFa === GSX_MV.id); }
function gsxMvTry(k, fn) { try { return fn(); } catch (e) { gsxRErr("gsxMv " + k, e); return null; } }   // null: put() keeps the part as it was
// the Magpul SGA picked on the Maverick (drawn after Magpul's photos in real_shotgun_sga.js)
function gsxMvSga(t) { var c = t && t.picks && typeof Ha === "function" ? Ha(t, "stock") : null;
  return !!(c && (c.id === "sg-st-sga" || (c.p && c.p.style === "sga"))); }
function gsxMvDrop(x) {
  var R = GSX_MV.rcv, d = x - R.X0;
  if (d >= R.L) return [0, 0];
  if (d < 0) d = 0;
  var u = 1 - d / R.L;
  return [-R.D * Math.pow(u, R.P), R.D * R.P / R.L * Math.pow(u, R.P - 1)];
}
function gsxMvSwept(sec, x0, x1, half, top) {
  return { f: function (x, y, z) { var q = gsxMvDrop(x); return sec.d(z, y - q[0]) / Math.sqrt(1 + 0.5 * q[1] * q[1]); },
    b: [x0, -90, -half - 0.5, x1, top + 0.5, half + 0.5] };
}
// distance in the side plane to a polyline, for grooves that follow a moulded line
function gsxMvLine(pts) {
  return function (x, y) {
    var best = 1e9;
    for (var i = 0; i + 1 < pts.length; i++) {
      var ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0] - ax, by = pts[i + 1][1] - ay, L2 = bx * bx + by * by;
      var t = L2 > 0 ? ((x - ax) * bx + (y - ay) * by) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      var dx = x - ax - t * bx, dy = y - ay - t * by, d = dx * dx + dy * dy;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  };
}
// the receiver: flat top 15.7 above the bore, the long sweep, rounded shoulders (r 8) whose lower edge is the line
// the photo shows along the side, the port with its chamfer cutting into the shoulder, the side walls ending over
// the trigger housing, the front block, the slanted rear face; no tang safety (the 88's safety is in the guard)
function gsxMvRcv() {
  var S = GSXS, R = GSX_MV.rcv, T = R.T, B = R.B, H = R.H, I = R.I, p = GSX_MV.port, sm = R.seam;
  var sec = gsxShape([[-H, -90, 0], [H, -90, 0], [H, T, R.fil], [-H, T, R.fil]], 0, 0.25);
  var inSec = gsxShape([[-I, -90, 0], [I, -90, 0], [I, T - R.wall, 5], [-I, T - R.wall, 5]], 0, 0.25);
  var k = (sm[1][0] - sm[0][0]) / (sm[0][1] - sm[1][1]);                   // the seam's lean, x per mm down
  var xw = sm[0][0] + (sm[0][1] - R.wallBot) * k;
  var prof = gsxShape([[0, T + 20, 0], [sm[0][0], T + 20, 0], [sm[0][0], sm[0][1], 1], [xw, R.wallBot, 1], [R.block, R.wallBot, 0], [R.block, B, 1.2], [0, B, 0]], 0, 0.25);
  var body = S.inter(gsxMvSwept(sec, sm[0][0] - 1, 1, H, T), S.extrude(prof, H + 6, 0), 1.2);
  // the hollow's ends lean 14 degrees in z and its rear follows the seam 3.5 mm inside: end walls seen exactly
  // edge-on in a side view show through the sides as dotted lines in software rasterisers (gunsemble-photoreal-artifacts)
  var ends = { f: function (x, y, z) { var w = 0.25 * Math.abs(z); return Math.max(sm[0][0] + 3.5 + (sm[0][1] - y) * k + w - x, x - (-8 - w)); },
    b: [sm[0][0], B - 10, -I - 1, -7, T, I + 1] };
  var hollow = S.inter(S.inter(gsxMvSwept(inSec, sm[0][0], -7, I, T - R.wall), S.box(sm[0][0], -7, B - 10, T, -I - 1, I + 1, 0), 0), ends, 0);
  var pr = gsxShape([[p[0], p[1], GSX_MV.portR], [p[2], p[1], GSX_MV.portR], [p[2], p[3], GSX_MV.portR], [p[0], p[3], GSX_MV.portR]], 0, 0.25);
  var port = { f: function (x, y, z) { var dep = -sec.d(z, y); return Math.max(pr.d(x, y) - Math.max(0, 0.9 - dep), 10 - z); },
    b: [p[0] - 2, p[1] - 2, 10, p[2] + 2, p[3] + 2, H + 6] };
  var pin = GSX_MV.pin;
  var cuts = [hollow, port, S.cyl("z", -H - 6, H + 6, pin[0], pin[1], pin[2] + 0.15, 0),
    S.cyl("x", -9, 1, 0, 0, 12.0, 0), S.cyl("x", -9, 1, lt.TUBE_Y, 0, lt.TUBE_R + 0.2, 0)];
  var rcv = S.sub.apply(null, [body, 0.5].concat(cuts));
  var out = gsxPart().sdf("metal", rcv, 0.55, { lip: 1.0 });
  var heads = [];
  GSX_MV.heads.forEach(function (h) { heads.push(Q(h[2], H - 0.4, H + 0.22, h[0], h[1], 28), Q(h[2], -H - 0.22, -H + 0.4, h[0], h[1], 28)); });
  out.kit("black", heads);
  return out.out();
}
// the polymer trigger housing the full length under the walls, the guard (thin front leg, the safety's boss at its
// top), the curved trigger, the cross-bolt safety's button standing out on the right (flush on the left)
function gsxMvTg() {
  var S = GSXS, G = GSX_MV.tg;
  var housing = S.extrude(gsxShape(GSX_MV.hs, 0, 0.25), 16.8, 0.8);
  var guard = S.sub(S.extrude(gsxShape(G.outer, 0, 0.25), 4.2, 1.4), 0.5, S.extrude(gsxShape(G.inner, 0, 0.25), 10, 0));
  var trig = S.extrude(gsxShape(G.trig, 0, 0.2), 2.9, 1.1);
  return gsxPart().sdf("black", S.blend(1.4, housing, guard), 0.36, { lip: 1.0 }).sdf("black", trig, 0.25, { lip: 1.0 }).out();
}
// the cross-bolt safety: its button stands out on the right (on safe, as on the photo), its other end flush on the left
function gsxMvSafety() {
  var S = GSXS, sf = GSX_MV.tg.safety;
  var button = S.union(S.cyl("z", 15.5, 18.7, sf[0], sf[1], sf[2], 0.7), S.cyl("z", -17.0, -15.5, sf[0], sf[1], sf[2], 0.3));
  return gsxPart().sdf("black", button, 0.25, { lip: 1.0 }).out();
}
function gsxMvPin() {
  var p = GSX_MV.pin, H = GSX_MV.rcv.H;
  return new U().add("steel", Q(p[2], -H - 0.3, H + 0.3, p[0], p[1], 20)).add("black", Q(0.9, H + 0.12, H + 0.36, p[0], p[1], 12), Q(0.9, -H - 0.36, -H - 0.12, p[0], p[1], 12)).build();
}
// the synthetic stock: the photo's outline, 36 mm wide at the receiver, 32 at the wrist, 39 at the butt, well
// rounded edges, a fine moulded pebble all over, the grip panel's groove and the front band's edge; the steel sling
// stud under the butt; the rubber pad with its column of diamond vents on each side
function gsxMvStock() {
  var S = GSXS, K = GSX_MV.st;
  var bw = function (x) { return x > -262 ? 16 + 2 * gsxSm((x + 262) / 47) : 16 + 3.5 * gsxSm((-262 - x) / 238); };
  var body = S.extrude(gsxShape(K.body, 0, 0.3), function (x) { return bw(x); }, function (x) { return Math.min(0.72 * bw(x), 10.5); });
  var pl = gsxMvLine(K.panel), bl = gsxMvLine(K.band);
  var groove = function (line, w, dep) {
    return { f: function (x, y, z) { return Math.max(line(x, y) - w, bw(x) - dep - Math.abs(z)); }, b: [-305, -110, -25, -195, -8, 25] };
  };
  var stock = S.sub(body, 0.35, groove(pl, 0.75, 0.7), groove(bl, 0.6, 0.5));
  var bs = gsxShape(K.body, 0, 0.3);
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.35) return null;
    var d = -bs.d(x, y) - 1.5;
    return d > 0 ? [1, 0, 0.9, 0.5 * Math.min(1, d / 2)] : null;
  };
  var sd = K.stud;
  var stud = S.union(S.cyl("y", sd[1] + 1.8, sd[1] + 7, sd[0], 0, 2.4, 0.4), S.torusZ(sd[0], sd[1], 0, 2.25, 1.1));
  // pad: the vents are a column of diamonds (12 x 10 mm, a 10 mm pitch) with half diamonds at the column's edges
  var V = K.vents, xc = (V.x0 + V.x1) / 2, ax = (V.x1 - V.x0) / 2, ay = V.pitch / 2, nrm = ax * ay / Math.sqrt(ax * ax + ay * ay);
  var padW = 19.5;
  var cell = function (x, y, cx, cy) { return (Math.abs(x - cx) / ax + Math.abs(y - cy) / ay - 1) * nrm; };
  var vents = { f: function (x, y, z) {
      var t = (V.y0 - ay - y) / V.pitch, i = Math.round(t), d = 1e9;
      for (var j = i - 1; j <= i + 1; j++) {
        if (j < 0 || j >= V.n) continue;
        var cy = V.y0 - ay - j * V.pitch;
        d = Math.min(d, cell(x, y, xc, cy));
        d = Math.min(d, cell(x, y, V.x0, cy - ay), cell(x, y, V.x1, cy - ay));
        if (j === 0) d = Math.min(d, cell(x, y, V.x0, cy + ay), cell(x, y, V.x1, cy + ay));
      }
      var inBand = Math.max(V.x0 - x, x - V.x1, y - V.y0, (V.y0 - V.n * V.pitch) - y);
      return Math.max(d + V.bar / 2, inBand + 0.6, padW - V.depth - Math.abs(z));
    }, b: [V.x0 - 1, V.y0 - V.n * V.pitch - 1, -padW - 1, V.x1 + 1, V.y0 + 1, padW + 1] };
  var pad = S.sub(S.extrude(gsxShape(K.pad, 0, 0.3), padW, 4.0), 0.25, vents);
  var out = gsxPart().sdf("furniture", stock, 0.62, { lip: 1.0, tex: tex }).sdf("steel", stud, 0.22, { lip: 1.0 }).out();
  var po = gsxPart().sdf("rubber", pad, 0.45, { lip: 1.0 }).out();
  return { stock: gsxM5Out(out, true), pad: gsxM5Out(po, true) };
}
// the ribbed forend: round (41.6 mm) about a line 3.2 mm under the magazine tube's, smooth at the back with the slide
// tab and its screw, 18 rounded grooves at a 6.28 mm pitch, a tapered smooth nose; channels for the barrel and tube
function gsxMvForend() {
  var S = GSXS, F = GSX_MV.fe;
  var prof = gsxShape([[F.x0, F.top, 3], [262, F.top, 20], [F.x1, -11.2, 5], [F.x1, -46.5, 5], [262, F.bot, 20], [F.x0, F.bot, 3]], 0, 0.25);
  var side = S.extrude(prof, F.R + 3, 0);
  var groove = function (x) {
    var t = Math.round((x - F.g0) / F.gp); if (t < 0) t = 0; if (t > F.gn - 1) t = F.gn - 1;
    var s = Math.abs(x - (F.g0 + t * F.gp)) / F.gw;
    return s < 1 ? F.gd * (1 - s * s) * (1 - s * s) : 0;
  };
  var round = { f: function (x, y, z) { var dy = y - F.yc; return (Math.sqrt(dy * dy + z * z) - F.R + groove(x)) / 1.7; },
    b: [F.x0 - 1, F.yc - F.R - 1, -F.R - 1, F.x1 + 1, F.yc + F.R + 1, F.R + 1] };
  var body = S.inter(round, side, 1.5);
  var tb = F.tab;
  var tab = S.inter({ f: function (x, y, z) { var dy = y - F.yc; return Math.sqrt(dy * dy + z * z) - F.R - 0.8; }, b: [tb[0] - 1, tb[2] - 1, -F.R - 2, tb[1] + 1, tb[3] + 1, F.R + 2] },
    S.box(tb[0], tb[1], tb[2], tb[3], -F.R - 2, F.R + 2, 1.0), 0);
  var sw = F.screw, sz = Math.sqrt(F.R * F.R - (sw[1] - F.yc) * (sw[1] - F.yc));
  var dimples = [], heads = [];
  [1, -1].forEach(function (sg) {
    var nz = sg * sz / F.R, ny = (sw[1] - F.yc) / F.R;
    dimples.push({ f: function (x, y, z) { var dx = x - sw[0], dy = y - (sw[1] + ny * 0.8), dz = z - sg * (sz + 0.8); return Math.sqrt(dx * dx + dy * dy + dz * dz) - 2.8; }, b: [sw[0] - 3, sw[1] - 3, sg > 0 ? sz - 3 : -sz - 4, sw[0] + 3, sw[1] + 4, sg > 0 ? sz + 4 : -sz + 3] });
    heads.push({ f: function (x, y, z) { var dx = x - sw[0], dy = y - (sw[1] - ny * 1.1), dz = z - sg * (sz - 1.1 * Math.abs(nz)); return Math.sqrt(dx * dx + dy * dy + dz * dz) - 2.1; }, b: [sw[0] - 3, sw[1] - 4, sg > 0 ? sz - 4 : -sz - 2, sw[0] + 3, sw[1] + 2, sg > 0 ? sz + 2 : -sz + 4] });
  });
  var cuts = [S.cyl("x", F.x0 - 5, F.x1 + 5, 0, 0, 12.6, 0), S.cyl("x", F.x0 - 5, F.x1 + 5, lt.TUBE_Y, 0, lt.TUBE_R + 0.8, 0)].concat(dimples);
  var fe = S.union(S.sub.apply(null, [S.union(body, tab), 0.3].concat(cuts)), S.union.apply(null, heads));
  return gsxM5Out(gsxPart().sdf("furniture", fe, 0.58, { lip: 1.0 }).out(), true);   // 0.45 gave 198k triangles
}
// the barrel: the ring at its back outside the receiver (26.6 mm), 24.8 mm to 82 mm, tapering to 19 mm by 195 mm,
// a little fuller toward the crown as on the photo, open bore; the lug round the magazine tube behind the cap
function gsxMvBarrel(M) {
  var prof = [[-30, 0], [-30, 10.8], [-29, 11.8], [-1, 11.8], [0, 13.3], [11.6, 13.3], [12.6, 12.4], [82, 12.4], [92, 12.1], [150, 10.5], [195, 9.5],
    [300, 9.4], [M - 2, 9.75], [M - 0.7, 9.75], [M, 9.35], [M, 9.25], [M - 60, 9.2], [M - 60, 0]];
  var S = GSXS, ty = lt.TUBE_Y, c0 = GSX_MV.cap.x0;
  var ring = S.sub(S.cyl("x", c0 - 26, c0, ty, 0, 14.6, 1.0), 0, S.cyl("x", c0 - 33, c0 + 7, ty, 0, 12.95, 0));
  var lug = S.blend(2, ring, S.box(c0 - 24, c0 - 2, -15.5, -8.0, -6.5, 6.5, 1.5));
  var out = new U().add("metal", fe(prof, 0, 0, 72)).build();
  return out.concat(gsxPart().sdf("metal", lug, 0.35, { lip: 1.0 }).out());
}
// the magazine cap: a smooth band, a knurled ring, a rounded front, the sling swivel's flat eye
function gsxMvCap() {
  var S = GSXS, ty = lt.TUBE_Y, C = GSX_MV.cap, e = C.eye;
  var cap = S.revolveX(gsxShape([[C.x0, 0, 0], [C.x0, 13.0, 0.6], [361, 13.0, 0.4], [361.4, 13.4, 0.3], [369, 13.4, 0.8], [370, 10.5, 1.5], [C.x1, 6, 1.5], [C.x1, 0, 0]], 0, 0.2), ty, 0);
  var tex = function (x) { return x > 361.8 && x < 368.4 ? [8, ty, 72 * 1000 + 1.25, Math.min(1, (x - 361.8) / 0.7, (368.4 - x) / 0.7)] : null; };
  var eye = S.sub(S.extrude(gsxShape([[368.5, -33.4, 0], [377, -33.4, 4.6], [381.6, -28.3, 0], [377, -23.2, 4.6], [368.5, -23.2, 0]], 0, 0.2), 2.6, 0.8), 0.3,
    S.cyl("z", -5, 5, e[0], e[1], 1.75, 0));
  return gsxPart().sdf("metal", cap, 0.4, { lip: 1.0, tex: tex }).sdf("steel", eye, 0.25, { lip: 1.0 }).out();
}
// the action slide: two flat steel bars beside the magazine tube from inside the receiver to the forend's back (the
// photo shows the right one, 5 mm tall, stepping down 1.3 mm at 46.7 mm), joined by the slide tube inside the forend
// (the platform's slide tube began at 45 mm and stood bare between the receiver and this forend)
function gsxMvBars() {
  var S = GSXS, ty = lt.TUBE_Y, z0 = lt.TUBE_R + 0.25, z1 = z0 + 1.6, parts = [];
  [1, -1].forEach(function (sg) {
    var za = sg > 0 ? z0 : -z1, zb = sg > 0 ? z1 : -z0;
    parts.push(S.box(-62, 46.7, -18.2, -13.2, za, zb, 0.3), S.box(46.2, 114, -18.2, -14.5, za, zb, 0.3));
  });
  parts.push(S.sub(S.cyl("x", 110, 292, ty, 0, lt.TUBE_R + 0.75, 0.4), 0, S.cyl("x", 100, 300, ty, 0, lt.TUBE_R + 0.1, 0)));
  return gsxPart().sdf("steel", S.union.apply(null, parts), 0.3, { lip: 1.0 }).out();
}
// the stock bolt re-posed inside the new stock: from 3.5 mm behind the seam, tilted 14.6 degrees down to the rear
// (the platform's ran level and would stand out of the lower wrist)
function gsxMvStockBolt(kit, deg, y0) {
  if (!Array.isArray(kit)) return kit;
  var x1 = -1e9;
  kit.forEach(function (it) { it.geo.computeBoundingBox(); x1 = Math.max(x1, it.geo.boundingBox.max.x); });
  return kit.map(function (it) {
    var g = it.geo.clone();
    g.translate(-x1, 30, 0); g.rotateZ((deg || 14.6) * Math.PI / 180); g.translate(-205, y0 || -20, 0);
    g.computeBoundingBox(); g.computeBoundingSphere();
    return { geo: g, mat: it.mat };
  });
}
// called first in gsxSgAssemble (after the 590A1's): the Maverick 88 Security with its factory stock gets the
// photo's receiver, housing, guard, trigger, cross-bolt safety, pin and stock with pad; its factory barrel (with the
// cap) and forend get theirs; the bead moves to where the photo's stands. Other stocks keep the platform drawing,
// whose stock face is drawn for the platform receiver's longer rear.
function gsxMvPost(res, t) {
  // drawn with the factory stock, or with Magpul's SGA (the featured build's), whose front is drawn to this receiver's seam;
  // other stocks are the platform's, shaped for the platform's taller, longer receiver, so the gun keeps the platform drawing
  if (!res || !res.parts || !gsxMvOn(t)) return;
  var fst = gsxMvFac(t, "stock"), sga = !fst && gsxMvSga(t);
  if (!fst && !sga) return;
  var P = res.parts, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var cache = function (k, fn) { return H("sg/mav/" + k, function () { return gsxMvTry(k, fn); }); };
  var shift = function (k, dx, dy) { var p = by(k); if (p) { var a = p.at || [0, 0, 0]; p.at = [a[0] + dx, a[1] + dy, a[2] || 0]; } return p; };
  var dTop = GSX_MV.rcv.T - lt.REC_TOP;
  put("receiver", cache("receiver", gsxMvRcv));
  put("trigger-group", cache("tg", gsxMvTg));
  put("trigger-pin", cache("pin", gsxMvPin));
  var st = fst ? cache("stock", gsxMvStock) : cache("sga", gsxSgaStock);
  if (st && st.stock) { put("stock", st.stock); put("recoil-pad", st.pad); }
  // the SGA's thumb notch is deep: its bolt runs 30 degrees down through the grip (at the factory stock's 14.6 it stood
  // out of the notch)
  var sb = by("stock-bolt"); if (sb && sb.geo) { var sk = sb.geo; sb.geo = H("sg/mav/sbolt/" + (sga ? "sga/" : "") + ((sk[0] && sk[0].geo && sk[0].geo.uuid) || "x"), function () { return sga ? gsxMvStockBolt(sk, 30, -24) : gsxMvStockBolt(sk); }); }
  put("safety", cache("safety", gsxMvSafety));                // the cross-bolt button in place of the platform's tang safety
  shift("bolt", 0, dTop);                                      // under the lower top; still fills the port, bright as on the photo
  // the bolt slide, elevator and the shell on it narrowed to 72 % as on the 590A1: their end faces and the shell's
  // rim step, edge-on in a side view 4 to 7 mm inside the walls, showed through as lines (gunsemble-photoreal-artifacts)
  ["bolt-slide", "elevator", "shell"].forEach(function (k) {
    var q = by(k); if (!q || !Array.isArray(q.geo) || !q.geo.length) return;
    var src = q.geo; q.geo = H("sg/m590/narrow/" + k + "/" + ((src[0].geo && src[0].geo.uuid) || "x"), function () {
      return src.map(function (it) { var g = it.geo.clone(); g.scale(1, 1, 0.72); g.computeBoundingBox(); g.computeBoundingSphere(); return { geo: g, mat: it.mat }; });
    });
  });
  var bar = by("barrel"), M = null;
  if (gsxMvFac(t, "barrel") && bar) {
    bar.geo.forEach(function (it) { it.geo.computeBoundingBox(); M = M == null ? it.geo.boundingBox.max.x : Math.max(M, it.geo.boundingBox.max.x); });
    if (M != null) put("barrel", cache("barrel/" + Math.round(M * 10), function () { return gsxMvBarrel(M); }));
    if (by("mag-cap")) put("mag-cap", cache("cap", gsxMvCap));
    var si = typeof Ha === "function" ? Ha(t, "sights") : null, fs = by("front-sight");
    if (M != null && fs && si && si.id === "sg-si-bead") {
      var a = fs.at || [0, 0, 0]; fs.at = [M - GSX_MV.bead, (a[1] || 0) - 0.3, a[2] || 0];   // (the photo's bead is dark; the catalog's is brass, kept)
    }
  }
  if (gsxMvFac(t, "forend")) { put("forend", cache("forend", gsxMvForend)); put("action-bars", cache("bars", gsxMvBars)); }
  var rs = by("rear-sight"); if (rs) shift("rear-sight", 0, dTop);
  ["optic-rail", "optic-mount", "optic"].forEach(function (k) { shift(k, 0, dTop); });
  // the shell carrier hangs on the receiver's upper rear pin: 19 mm further forward than the platform's here
  ["shell-carrier", "carrier-shells"].forEach(function (k) { shift(k, 19, dTop); });
}
