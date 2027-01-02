// Gunsemble photoreal pass, AR-15 "M4 waffle stock" (st-m4, style "m4"), 2026-12-23: the classic six-position M4
// stock, drawn after the side photo of Mossberg's six-position adjustable stock kit (the stock the 590A1 M-LOK ships
// with; an M4-pattern stock on a mil-spec buffer tube; shape only, no markings). Used by the Colt M4 and M&P15 Sport
// III featured builds, by the AK's AR-tube adapters (Xke draws DH("m4")) and by the pump shotguns' telescoping kits.
// What it has: a housing round the tube with fifteen shallow pockets on each side (three rows of five, in its lower
// two thirds), a raised lip at its front and a tongue under the tube ahead of it; a thin web under the housing back
// to the butt, with a sling slot through it and a wire sling loop at its lower rear; the adjustment lever under the
// middle with its latch block; a sling stud under the lever; a deep butt plate whose back leans 5.5 degrees.
// Photo scale: the buffer tube's 112 px are its 29.2 mm (0.2607 mm a pixel); tube axis at image y 547, the housing's
// front lip at x 866: x = -246 - (866 - px) * 0.2607 (front lip at -246, as the CTR's), y = (547 - py) * 0.2607.
var GSX_M4 = {
  top: 17.5, bot: -23, half: 18, front: -246, lip: -250.4, padF: -406.6,
  pad: [[-439.6, 27.4, 7], [-406.6, 27.4, 4], [-406.6, -115.2, 4], [-425.8, -115.2, 6]],
  cols: [[-409.5, -385.5], [-380.8, -355.7], [-351.2, -325.9], [-321.7, -296.2], [-291.7, -266.6]],
  rows: [[-3.9, 0.5], [-11.2, -7.0], [-18.5, -15.4]],
  web: [[-407, -20, 0], [-298, -20, 0], [-298, -33.9, 2], [-320, -35.5, 4], [-336, -44, 8], [-353.9, -55.3, 8], [-363.3, -58.4, 6],
    [-369.6, -60.7, 6], [-382.1, -76.6, 10], [-394.6, -89.9, 8], [-400.9, -112.6, 4], [-407, -113, 0]],
  slot: [-401.9, -368.8, -33.4, -28.2],
  lever: [[-352.0, -69.0, 2.0], [-346.0, -71.2, 3], [-332.0, -61.3, 6], [-316.4, -51.6, 6], [-300, -51.1, 3], [-283.0, -50.6, 4],
    [-276.5, -38, 5], [-268.0, -27.0, 2], [-284.6, -31.0, 3], [-300, -33.0, 3], [-326.8, -37.3, 6], [-345.6, -55.0, 6], [-351.0, -63.5, 2]],
  sling: [-388, -30.8, -10]   // the sling's rear end at the slot (real_sling.js gsxSlRearPt)
};
function gsxM4Stock() {
  var S = GSXS, M = GSX_M4, pk = [];
  // housing: full width round the tube, top edges well rounded, bottom edges crisp where the web leaves it
  var house = S.extrude(gsxShape([[M.padF - 1, M.top, 0], [M.lip, M.top, 1.5], [M.lip, M.bot, 1.5], [M.padF - 1, M.bot, 0]], 0, 0.3), M.half,
    function (x, y) { return y > -4 ? 5.5 : 2.2; });
  var lip = S.extrude(gsxShape([[M.lip - 0.2, M.top + 0.6, 1.2], [M.front, M.top + 0.6, 1.2], [M.front, M.bot - 0.8, 1.2], [M.lip - 0.2, M.bot - 0.8, 1.2]], 0, 0.25),
    M.half + 0.6, 2.4);
  // under the front of the housing: the lever channel, and the tongue that runs on under the tube ahead of the lip
  var chan = S.box(-300, M.lip, -26.6, M.bot + 1, -10, 10, 1.6);
  var tongue = S.extrude(gsxShape([[M.front - 6, -12, 0], [-228, -12, 2], [-219, -15.2, 3], [-226, -22.2, 2], [M.front - 6, -22.2, 0]], 0, 0.25), 8, 2.2);
  // web under the housing, back to the butt, the sling slot through it
  var web = S.sub(S.extrude(gsxShape(M.web, 0, 0.3), 6, 1.8), 0.6,
    S.extrude(S.shape([gsxStadium(M.slot[0] + 2.6, (M.slot[2] + M.slot[3]) / 2, M.slot[1] - 2.6, (M.slot[2] + M.slot[3]) / 2, 2.6, 8)], 0.25), 9, 0));
  var latch = S.box(-319.8, -298.7, -33.9, M.bot + 1, -9, 9, 1.4);
  // butt plate: deep, its back leaning 5.5 degrees, all edges rounded
  var pad = S.extrude(gsxShape(M.pad, 0, 0.3), M.half + 1, 5);
  var body = S.blend(1.6, house, web, pad, chan, latch);
  body = S.blend(0.8, body, lip, tongue);
  // the bore for the buffer tube, and fifteen shallow pockets on each side
  pk.push(S.cyl("x", -430, M.front + 1, 0, 0, 15.0, 0));
  M.cols.forEach(function (c) {
    M.rows.forEach(function (r) {
      var x0 = Math.max(c[0], M.padF + 0.6);
      pk.push(S.box(x0, c[1], r[0], r[1], M.half - 1.6, M.half + 4, 1.6), S.box(x0, c[1], r[0], r[1], -M.half - 4, -M.half + 1.6, 1.6));
    });
  });
  body = S.sub(body, 0.4, ...pk);
  var lever = S.extrude(gsxShape(M.lever, 0, 0.25), 5, 1.6);
  var P = gsxPart().sdf("furniture", body, 0.8, { lip: 1.6 }).sdf("furniture", lever, 0.45, { lip: 1.2 });
  // steel: the sling stud under the lever, the wire sling loop on the web's left side at its lower rear and its pin
  var wire = S.union(S.capsule(-397.2, -75, -7.4, -386, -106.5, -7.4, 1.1), S.capsule(-393.7, -76, -7.4, -383, -105, -7.4, 1.1),
    S.capsule(-386, -106.5, -7.4, -383, -105, -7.4, 1.1), S.capsule(-397.2, -75, -7.4, -393.7, -76, -7.4, 1.1));
  P.sdf("steel", S.union(wire, S.cyl("z", -7.6, 7.6, -395.5, -75.5, 1.4, 0.3), S.cyl("y", -59.2, -50.6, -303.8, 0, 2.6, 0.6)), 0.25, { lip: 1.0 });
  return P.out();
}
// Pump shotguns' "LEO" telescoping kit (sg-st-leo, style "leo"; the 590A1 M-LOK's factory six-position stock): the
// receiver adapter and the buffer tube as the base draws them (tube axis 6 mm under the bore), the M4 stock above on
// the tube, its butt where the base's recoil pad ended (-519; the base's pad is not added, hooks.py), and the kit's
// A2-pattern grip traced on the same photo: raked 27 degrees, a finger groove and nub high on the front strap, the
// bottom nearly level, a checkered panel on each side. Grip frame: its top front corner at the adapter's lower front
// (-229, -46); photo x = -229 + (px - 1355) * 0.2607, y = -46 + (766 - py) * 0.2607.
var GSX_SGGRIP = [[0, 3, 0], [0, 0, 1.5], [-1.2, -4.5, 3], [-3.9, -9.0, 3], [-6.3, -15.5, 4], [-3.0, -23.5, 3], [-7.0, -27.0, 4],
  [-13.3, -32.1, 8], [-19.6, -47.7, 20], [-22.7, -55.3, 8], [-24.4, -68.5, 4], [-27.5, -71.6, 3], [-74.0, -67.2, 5], [-76.6, -62.0, 4],
  [-66.5, -42.8, 20], [-54.0, -18.5, 20], [-44.6, 0.3, 10], [-38.3, 13.0, 4], [-36.5, 21, 0]];
function gsxSgLeoGrip(e) {
  var X0 = -229, Y0 = -46;
  var side = gsxShape(GSX_SGGRIP, 0, 0.25), o = gsxShape(GSX_SGGRIP.map(function (p) { return [p[0] + X0, p[1] + Y0, p[2]]; }), 0, 0.25);
  var w = function (x, y) { var ly = y - Y0; return 13.2 + 2.2 * gsxSs(-6, -24, ly) * gsxSs(-70, -52, ly); };
  var g = GSXS.extrude(o, w, function (x, y) { return Math.min(5.5, w(x, y) - 3); });
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.5) return null;
    var lx = x - X0, ly = y - Y0, pm = gsxSm((-side.d(lx, ly) - 5.5) / 1.5) * gsxSm((-9 - ly) / 2) * gsxSm((ly + 62) / 2);
    return pm > 0.02 ? [2, 0.785, 1.3, pm] : null;
  };
  return gsxPart().sdf(e, g, 0.45, { lip: 1.2, tex: tex }).out();
}
function gsxSgLeoStock(t, e) {
  if (t !== "leo") return null;
  var r = new U();
  // the base's receiver adapter (ugt without its grip) and the buffer tube
  r.add("black", q(sp([[_i, 10, 0], [-250, 6, 6], [-264, -6, 6], [-264, -30, 6], [-246, -46, 4], [_i, -46, 0]], 4), -16, 16, 4, 3));
  r.add("black", le(15.4, -262, -446, -6, 0, 32));
  var out = r.build().concat(gsxSgLeoGrip(e)), dx = -519 - GSX_M4.pad[0][0];
  gsxM4Stock().forEach(function (it) {
    var g = it.geo.clone(); g.translate(dx, -6, 0); g.computeBoundingBox(); g.computeBoundingSphere();
    out.push({ geo: g, mat: it.mat === "furniture" ? e : it.mat });
  });
  return gsxByMat(out);
}
