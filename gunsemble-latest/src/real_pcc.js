// ---------- pistol-caliber carbine: moulded polymer lower (Scorpion / APC pattern) ----------
// One signed-distance solid instead of a 25 mm slab: the same outline, but the trigger guard bow is slimmed to a
// real guard's width and blended into the body, the magazine-well walls and flared mouth are moulded on with
// fillets, edges get moulding radii (tight where the lower meets the upper), and the flats of the magazine well
// carry a moulded texture. Pockets, slots, pin holes and the grip are unchanged.
function gsxPccLower() {
  var S = GSXS, t = Ba.DECK - .5;
  var outer = S.fillet([[8, t, 0], [-206, t, 0], [-208, -34, 5], [-190, -45, 10], [-176, -56, 6], [-136, -56, 4], [-128, -64, 6], [-124, -76, 5],
    [-70, -76, 5], [-62, -80, 2], [-62, -90, 0], [-4, -90, 0], [-4, -78, 2], [2, -34, 4], [8, -24, 0]]);
  var hole = S.fillet([[-121, -49, 5], [-66, -49, 5], [-66, -67.5, 5], [-114, -67.5, 5], [-120, -63, 5], [-124, -56, 5]]);
  var sh = S.shape([outer, hole], 0.45);
  var guard = function (x, y) { return gsxSm((-50 - y) / 5) * gsxSm((x + 129) / 4) * gsxSm((-63 - x) / 3); };
  var w = function (x, y) { return 12.5 - 6.9 * guard(x, y); };
  var r = function (x, y) { return gsxLerp(0.8, 3.2, gsxSm((-17.3 - y) / 3.5)) - 0.9 * guard(x, y); };
  var body = S.extrude(sh, w, r);
  var walls = S.box(-62, -4, -90, -18.5, -15.5, 15.5, 2.4);
  var mouth = S.box(-66, 0, -100, -89, -17.5, 17.5, 3);
  var lower = S.blend(2.6, body, S.blend(3.2, walls, mouth));
  var chan = S.blend(2.4, S.box(-51, -17, -110, -10, -11.6, 11.6, 0.6), S.box(-53.6, -14.4, -106, -93, -13.5, 13.5, 1.6));
  lower = S.sub(lower, 0.6, chan);
  lower = S.sub(lower, 0.3, S.box(-150, -84, -30, -10, -8.4, 8.4, 0), S.box(-201, -187, -30, -10, -6.4, 6.4, 0), S.box(-6, 7, -30, -10, -6.4, 6.4, 0),
    S.box(-100, -84, -54, -26, -3.8, 3.8, 0.4), S.cyl("z", -14, 14, -92, -31, 2.1, 0), S.cyl("z", -14, 14, -134, -30, 2.1, 0));
  // 2026-12-23: the magazine well's sides moulded in pads as on CZ's Scorpion 3+ lower (grooves between them,
  // the lowest one slanting down to the rear), the pads stippled and the grooves smooth; the bolt release covers
  // the top row on the left, so there the vertical groove starts under it
  var gr = [];
  [1, -1].forEach(function (s) {
    var zz = s > 0 ? [14.55, 18] : [-18, -14.55];
    gr.push(S.box(-59, -8, -34.2, -31.8, zz[0], zz[1], 1.2),
      S.rotZ(S.box(-61, -6, -62.2, -59.8, zz[0], zz[1], 1.2), 11.1, -33.5, -61),
      S.box(-34.7, -32.3, s > 0 ? -86 : -86, s > 0 ? -20.5 : -33, zz[0], zz[1], 1.2));
  });
  // and a framed pad above the trigger guard, between the magazine release button and the safety
  var padO = S.box(-125, -71, -45.5, -19.5, -20, 20, 2.6), padI = S.box(-122.6, -73.4, -43.1, -21.9, -20, 20, 1.4);
  var ring = { f: function (x, y, z) { return Math.max(padO.f(x, y, z), -padI.f(x, y, z)); }, b: padO.b };
  gr.push(S.inter(ring, S.plane(0, 0, -1, -11.75)), S.inter(ring, S.plane(0, 0, 1, -11.75)));
  lower = S.sub.apply(null, [lower, 0.5].concat(gr));
  var gl = function (x, y) { return Math.abs(y + 33) < 1.6 || Math.abs(x + 33.5) < 1.6 || Math.abs((y + 61) - (x + 33.5) * 0.196) < 1.6; };
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(z) < 15.1 || Math.abs(nz) < 0.8 || x < -58 || x > -7.5 || y < -86 || y > -20 || gl(x, y)) return null;
    var e = Math.min(x + 58, -7.5 - x, y + 86, -20 - y);
    return [1, 0, 0.9, Math.min(1, e / 1.6)];
  };
  var grip = D1t();
  return gsxPart().sdf("furniture", lower, 0.8, { tex: tex })
    .kit("furniture", grip[0]).kit("rubber", grip.slice(1))
    .out();
}
// ---------- pistol-caliber carbine: upper receiver drawn after CZ's Scorpion 3+ (2026-12-23) ----------
// Measured on CZ's own left-side photo of a Scorpion 3+ carbine (shape and proportions only, no markings): the
// narrow band under the rail with its four screws and the slots milled between them, the seam where the receiver
// meets the handguard section, the hexagonal recess ahead of it, the plain recessed panel on the left side and the
// step at the rear. The base layout (length, height, rail, port, charging-handle slots, lugs) is kept so every part
// sits where it did; the photo's heights are scaled to the base's lower upper (0.7), its lengths are true.
var GSX_PU = { band: [20.6, 24.6], bandZ: 12.9, screwsX: [-4, -54, -114, -174], screwY: 22.6, seamX: 3.3, rearX: -192 };
function gsxPccUpper() {
  var S = GSXS, t = Ba.REC_REAR, e = Ba.REC_FRONT, P = GSX_PU, bz = P.bandZ, b0 = P.band[0], b1 = P.band[1];
  // cross-section (z, y): flat sides, the band under the rail stepped in, chamfered top
  var sec = gsxShape([[-14, -16, 0.6], [14, -16, 0.6], [14.5, -12.5, 1.0], [14.5, 19.0, 0.5], [bz, b0, 0.4], [bz, b1, 0.8], [8.4, 26, 0.6],
    [-8.4, 26, 0.6], [-bz, b1, 0.8], [-bz, b0, 0.4], [-14.5, 19.0, 0.5], [-14.5, -12.5, 1.0]], 0, 0.25);
  var rec = S.inter({ f: function (x, y, z) { return sec.d(z, y); }, b: [t - 1, -16.5, -15, e + 1, 26.5, 15] }, S.box(t, e, -40, 40, -30, 30, 0), 1.0);
  // lugs under the deck, the guide strips along the charging-handle slots and the brass deflector, filleted on
  var add = [S.box(-5, 6, -27, -15, -6, 6, 2), S.box(-201, -187, -27, -15, -6, 6, 2),
    S.extrudeY(gsxShape([[-104, 13.5, 0.4], [-104, 19.5, 1.4], [-111, 18.5, 1.4], [-118, 14, 0.4]], 0), -8, 12, 1.2)];
  [1, -1].forEach(function (s) {
    add.push(S.box(-48, 56, 18.2, 20.4, s * 13.6, s * 15.4, 0.6), S.box(-48, 56, 9.4, 11.6, s * 13.6, s * 15.4, 0.6));
  });
  rec = S.blend(1.0, rec, S.blend.apply(null, [0.6].concat(add)));
  var cut = [S.box(t + 6, 0, -17, 18.5, -11, 11, 0.6), S.cyl("x", -1, e + 1, 0, 0, 11, 0), S.box(-1, e + 1, 12, 18.5, -11.4, 11.4, 1),
    S.box(-104, -56, -9, 13, 6, 22, 3.5), S.box(-44, 52, 12.2, 17.8, -20, -10, 0.4), S.box(-44, 52, 12.2, 17.8, 10, 20, 0.4)];
  rec = S.sub(rec, 0.4, cut[0], cut[1], cut[2]);
  rec = S.sub(rec, 0.6, cut[3], cut[4], cut[5]);
  // milled details: seam and rear step across both sides, slots in the band between the screws, the hexagonal
  // recess ahead of the seam (both sides), the plain panel on the left
  var det = [];
  [1, -1].forEach(function (s) {
    var zs = function (a, b) { return s > 0 ? [a, b] : [-b, -a]; }, zz;
    zz = zs(13.95, 16); det.push(S.box(P.seamX - 0.35, P.seamX + 0.35, -16.5, b0 - 0.6, zz[0], zz[1], 0.3), S.box(P.rearX - 0.35, P.rearX + 0.35, -16.5, b0 - 0.6, zz[0], zz[1], 0.3));
    zz = zs(bz - 0.9, bz + 2);
    for (var i = 0; i + 1 < P.screwsX.length; i++) det.push(S.box(P.screwsX[i + 1] + 4.2, P.screwsX[i] - 4.2, b0 + 0.9, b1 - 1.1, zz[0], zz[1], 0.5));
    det.push(S.box(e - 4, P.screwsX[0] + 0.5 - 4.2 + 8.4, b0 + 0.9, b1 - 1.1, zz[0], zz[1], 0.5));
  });
  // each recess has a narrow step round its edge (0.35 deep), which catches the light like a machined chamfer
  var hexP = [[49, -1.5], [41.5, 6.6], [8.5, 6.6], [8.5, -10.5], [41.5, -10.5]], panP = [[-11, 1.8], [-13.6, 8.4], [-101, 8.4], [-98.4, 1.8]];
  var grow = function (pts, g) { var cx = 0, cy = 0; pts.forEach(function (q) { cx += q[0] / pts.length; cy += q[1] / pts.length; });
    return pts.map(function (q) { var dx = q[0] - cx, dy = q[1] - cy, l = Math.sqrt(dx * dx + dy * dy) || 1; return [q[0] + dx / l * g, q[1] + dy / l * g, 0.8]; }); };
  det.push(gsxSides(S.extrude(gsxShape(grow(hexP, 0), 0), 20, 0), 13.4), gsxSides(S.extrude(gsxShape(grow(hexP, 0.9), 0), 20, 0), 14.15));
  det.push(S.inter(S.extrude(gsxShape(grow(panP, 0), 0), 20, 0), S.plane(0, 0, 1, -13.75)), S.inter(S.extrude(gsxShape(grow(panP, 0.9), 0), 20, 0), S.plane(0, 0, 1, -14.15)));
  rec = S.sub.apply(null, [rec, 0.35].concat(det));
  // band screws, black with a hex socket (kit: too small for the mesh grid)
  var scr = [];
  P.screwsX.forEach(function (x) {
    var hd = Qe(Q(2.0, bz - 0.3, bz + 0.42, x, P.screwY, 20), Q(0.95, bz + 0.05, bz + 0.6, x, P.screwY, 6));
    scr.push(hd, Ur(hd));
  });
  return gsxPart().sdf("receiver", rec, 0.55, { lip: 1.0 })
    .kit("receiver", nW(t, e, Ba.RAIL_TOP, Ba.RAIL_PHASE, 11), it(12.4, 10.6, e - .5, e + 8))
    .kit("steel", Q(5.4, -18.2, -14.2, -200, 8, 16)).kit("black", Q(2.6, -18.4, -18, -200, 8, 12))
    .kit("black", scr).out();
}
