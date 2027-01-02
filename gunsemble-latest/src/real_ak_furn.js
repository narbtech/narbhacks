// Gunsemble photoreal pass: the AK's fixed wood stock and its pistol grip drawn after an AKM's photograph (2026-12-24).
// Reference: an AKM's right side, Armemuseum (The Swedish Army Museum), public domain, Wikimedia Commons, saved as
// /mnt/project-files/gunsemble/photoreal/ref/ak-right-t0.jpg and t1.jpg. Only shapes are taken from it, never markings.
// The tiles hold 2.158 px/mm (the rifle's 880 mm overall); model x = (t0 px - 568) / 2.158 - 247 puts the photo's
// receiver end on the model's, y = -38 + (240 - py) / 2.158 its bottom (the base receiver's top then agrees to 2 mm).
// Compared with the photo the base stock hung 47 mm low at the toe (-149 against -103.6) and 18 mm low at the heel,
// its top running straight up to the receiver's top; the AKM's drops from the receiver to a shallow wrist and then runs
// level (the comb) to the heel. The base grip was a thin raked bar (about 30 mm deep, leaning 20 degrees); the AKM's is
// 55 mm deep under the receiver, its front edge raked 13.5 degrees, its back 6 degrees, swelling at the bottom rear.
var GSX_AKF = {
  st: {
    // side outline [x, y, fillet]: the front against the receiver's rear, the top dropping to the wrist (photo -15.2 at
    // -311) and rising to the comb (-10.5), the butt (the wood's face; the steel butt plate covers it), the toe, the
    // straight belly (photo: -57 at x -300, -96 at -450) to the grip
    // (the front runs 6 mm into the receiver and is cut square 1.2 mm inside its rear face, x -245.8; the wrist's
    // corners take fillets of 60 to 90 mm, as the photo's line curves smoothly)
    body: [[-240.0, -1.2, 0], [-257.0, -2.0, 60], [-311.0, -15.2, 90], [-336.0, -10.5, 60], [-475.6, -10.5, 3.5],
      [-478.4, -103.6, 4.5], [-255.0, -45.4, 3], [-240.0, -41.6, 0]],
    front: -245.8,
    w: 15.6, wButt: 17.2,          // half widths: the receiver's at the front, flaring over the last 50 mm to the butt
    sling: [-405, -40.5]           // the left-side sling plate where the sling's rear loop hangs (gsxSlingAK: -400, -40)
  },
  gr: {
    // side outline: the top 4 mm inside the receiver's bottom (-38), the back's top corner, the back leaning 6 deg and
    // then 15 deg into the bottom rear swell, the bottom (photo -139.4), the front raked 13.5 deg, its top curving
    // forward to the trigger guard's rear (photo -178.6)
    body: [[-178.6, -34.0, 0], [-232.8, -34.0, 0], [-233.2, -42.5, 4], [-238.6, -99.0, 22], [-245.6, -128.5, 6],
      [-241.5, -139.4, 5], [-212.5, -139.6, 4.5], [-209.8, -131.0, 6], [-198.2, -82.5, 16], [-185.0, -66.5, 8],
      [-178.6, -54.0, 6]],
    hw: 13.5, round: 6.0,
    // the moulded grip's checkered panel: the side inside a 4.5 mm border, below -47 (photo); diamonds along the
    // grip's axis (78 deg), 1.7 mm apart
    panelIn: 4.5, panelTop: -47.0, ang: 1.37, pitch: 1.7,
    screw: [-227.0, -139.5]        // the grip screw's head, in a counterbore in the bottom
  }
};
function gsxAkfTry(k, fn) { try { var r = fn(); return Array.isArray(r) && r.length ? r : null; } catch (e) { gsxRErr("gsxAkf " + k, e); return null; } }
function gsxAkfStyle(p) { var pr = p && p.product; return pr && pr.p ? pr.p.style || "" : ""; }
// the stock: half width 15.6 (the receiver's) flaring to 17.2 at the butt, edges rounded 7 mm; the outline runs on past
// the butt and is cut square by the butt face's plane (an extrude rounds every edge, and the AKM's wood meets its plate
// square); the steel butt plate is the same section grown 0.35 mm, from 1 mm inside the wood to 4.4 mm behind it, its
// back edges eased; the left-side sling plate with two screws
function gsxAkfStock() {
  var S = GSXS, K = GSX_AKF.st;
  var w = function (x) { return K.w + (K.wButt - K.w) * gsxSm((-430 - x) / 48); };
  var B = K.body, hx = B[4][0], hy = B[4][1], tx = B[5][0], ty = B[5][1];
  var bs = (B[6][1] - ty) / (B[6][0] - tx), ylow = ty + bs * (-492 - tx);
  var long = B.slice(0, 4).concat([[-492, hy, 0], [-492, ylow, 0]], B.slice(6));
  var full = S.extrude(gsxShape(long, 0, 0.3), w, function (x) { return Math.min(7.0, 0.5 * w(x)); });
  var dx = tx - hx, dy = ty - hy, L = Math.sqrt(dx * dx + dy * dy), nx = dy / L, ny = -dx / L;   // points to the back
  var c = nx * hx + ny * hy;
  var body = S.inter(S.inter(full, S.plane(nx, ny, 0, c), 0), S.plane(1, 0, 0, K.front), 0);
  var grown = { f: function (x, y, z) { return full.f(x, y, z) - 0.35; }, b: [full.b[0] - 0.5, full.b[1] - 0.5, full.b[2] - 0.5, full.b[3] + 0.5, full.b[4] + 0.5, full.b[5] + 0.5] };
  var plate = S.inter(grown, S.inter(S.plane(nx, ny, 0, c + 4.4), S.plane(-nx, -ny, 0, -(c - 1.0)), 0), 1.0);
  var sx = K.sling[0], sy = K.sling[1], zw = -w(sx);
  var sp = S.union(S.box(sx - 15, sx + 15, sy - 6, sy + 6, zw - 1.2, zw + 0.6, 0.5),
    S.cyl("z", zw - 1.9, zw - 0.6, sx - 10, sy, 2.4, 0.6), S.cyl("z", zw - 1.9, zw - 0.6, sx + 10, sy, 2.4, 0.6));
  var out = gsxPart().sdf("furniture", body, 0.6, { lip: 1.0 }).sdf("metal", S.union(plate, sp), 0.3, { lip: 1.0 }).out();
  return gsxM5Out(out, true);
}
// the grip: flat sides with 6 mm rounds, a counterbore for the screw in the bottom; a moulded (bakelite-style) grip
// gets the photo's checkered panel, a wood grip stays smooth ("slim hardwood grip")
function gsxAkfGrip(mat, checker) {
  var S = GSXS, K = GSX_AKF.gr, shp = gsxShape(K.body, 0, 0.3);
  var body = S.extrude(shp, K.hw, K.round);
  var sc = K.screw;
  body = S.sub(body, 0.3, S.cyl("y", sc[1] - 2, sc[1] + 2.2, sc[0], 0, 4.6, 0));
  var head = S.cyl("y", sc[1] + 1.0, sc[1] + 2.6, sc[0], 0, 4.1, 0.6);
  var tex = null;
  if (checker) tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.45 || y > K.panelTop + 1) return null;
    var d = -shp.d(x, y) - K.panelIn, top = K.panelTop - y;
    var f = Math.min(1, d / 1.0, top / 1.0);
    return f > 0 ? [2, K.ang, K.pitch, f] : null;
  };
  var out = gsxPart().sdf(mat, body, 0.5, { lip: 1.0, tex: tex }).sdf("steel", head, 0.25, { lip: 1.0 }).out();
  return gsxM5Out(out, true);
}
// called from gsxAkAssemble (real_fit_ak.js) before the stock's material is applied: the fixed wood stock (the base
// ak-st-wood and each rifle's factory copy of it: ZPAP M70's Serbian red, PSA AK-74's plum polymer) and the wood or
// moulded grip take these shapes; other stocks and grips keep the base drawing
function gsxAkfPost(res) {
  if (!res || !res.parts) return;
  try { gsxAkfFront(res); } catch (e) { gsxRErr("gsxAkfFront", e); }
  res.parts.forEach(function (p) {
    if (!p || !Array.isArray(p.geo)) return;
    var s = gsxAkfStyle(p), g;
    if (p.key === "stock" && s === "wood") {
      g = H("ak/akf/stock/1", function () { return gsxAkfTry("stock", gsxAkfStock); });
      if (g) p.geo = g;
    } else if (p.key === "grip" && (s === "wood" || s === "bakelite")) {
      var m = (p.geo[0] && p.geo[0].mat) || "furniture";
      g = H("ak/akf/grip/" + s + "/" + m, function () { return gsxAkfTry("grip", function () { return gsxAkfGrip(m, s === "bakelite"); }); });
      if (g) p.geo = g;
    }
  });
}

// ---- the handguards, as on the photo (2026-12-24). The base drew them from x 62 to 232 with 62 mm of bare barrel
// behind them and the rear sight block's ferrule hoop round the barrel at 60-70; the AKM's lower runs from the
// receiver's front (7) to the retainer at 157-166, its rear swelling under the palm (photo: -37.4 at x 21 against
// -29.8 along the rest), the upper from the rear sight block (66 here, where the base block ends; photo 59) to 157,
// with two shallow vent recesses along its lower edge (photo: 68-92 and 120-140). The retainer is a collar ahead of
// both ends with its lever on the right. The gas block stays where the base has it (24 mm ahead of the photo's), so
// more bare gas tube shows; its vent slot is cut 7 mm behind the block as on the photo. The base's ferrule hoop lies
// inside the new lower's wood.
GSX_AKF.hg = {
  lower: [[157.5, 8.2, 0], [7.0, 8.2, 0], [7.0, -28.5, 1.5], [12.0, -34.5, 6], [21.0, -37.4, 8], [36.0, -31.5, 10],
    [56.0, -29.8, 20], [154.0, -29.4, 3], [157.5, -25.5, 2]],
  lw: 18.6, lwSwell: 20.4, lr: 8.0, chan: 12.8,
  upper: [[157.5, 32.0, 2.5], [66.0, 32.0, 3.5], [66.0, 11.6, 0], [157.5, 11.6, 0]],
  uw: 14.0, ur: 7.5, uchan: 9.6, vents: [[68, 92], [120, 140]], ventH: 2.3,
  collar: [157.3, 166.0], rod0: 160
};
function gsxAkfSr(k, d) { return typeof sr !== "undefined" && sr && typeof sr[k] === "number" ? sr[k] : d; }   // the base AK's layout
function gsxAkfLower(mat) {
  var S = GSXS, K = GSX_AKF.hg;
  var w = function (x) { return K.lw + (K.lwSwell - K.lw) * gsxSm((44 - x) / 14) * gsxSm((x - 6) / 6); };
  var body = S.extrude(gsxShape(K.lower, 0, 0.3), w, K.lr);
  var chan = S.union(S.cyl("x", 0, 170, 0, 0, K.chan, 0), S.box(0, 170, 0, 20, -K.chan, K.chan, 0));
  var out = gsxPart().sdf(mat, S.sub(body, 0.6, chan), 0.5, { lip: 1.0 }).out();
  return gsxM5Out(out, true);
}
function gsxAkfUpper(mat) {
  var S = GSXS, K = GSX_AKF.hg, gy = gsxAkfSr("GAS_Y", 20);
  var body = S.extrude(gsxShape(K.upper, 0, 0.3), K.uw, K.ur);
  var chan = S.union(S.cyl("x", 50, 170, gy, 0, K.uchan, 0), S.box(50, 170, 0, gy, -K.uchan, K.uchan, 0));
  var vents = K.vents.map(function (v) {
    return { f: function (x, y, z) { return Math.max(v[0] - x, x - v[1], y - (11.6 + K.ventH), K.uchan + 0.8 - Math.abs(z)); }, b: [v[0] - 1, 9, -K.uw - 1, v[1] + 1, 11.6 + K.ventH + 1, K.uw + 1] };
  });
  var out = gsxPart().sdf(mat, S.sub.apply(null, [S.sub(body, 0.4, chan), 0.6].concat(vents)), 0.45, { lip: 1.0 }).out();
  return gsxM5Out(out, true);
}
// the gas tube (r 9 on the gas axis, 56 to 258 as the base's) with its vent slot on each side, 7 mm behind the block
function gsxAkfTube() {
  var S = GSXS, gy = gsxAkfSr("GAS_Y", 20);
  var tube = S.sub(S.cyl("x", 56, 258, gy, 0, 9.0, 0.6), 0, S.cyl("x", 50, 264, gy, 0, 7.4, 0));
  var slot = { f: function (x, y, z) {
      var xc = Math.min(Math.max(x, 213), 245), dx = x - xc, dy = y - gy;
      return Math.max(Math.sqrt(dx * dx + dy * dy) - 2.0, 7.0 - Math.abs(z));
    }, b: [209, gy - 3, -10, 249, gy + 3, 10] };
  return gsxM5Out(gsxPart().sdf("metal", S.sub(tube, 0.3, slot), 0.3, { lip: 1.0 }).out(), true);
}
// the retainer collar ahead of the lower's front with a hole for the barrel, the band round the gas tube at the
// upper's front, the lever lying back along the lower's right top edge on its pivot
function gsxAkfCollar(withBand) {
  var S = GSXS, K = GSX_AKF.hg, c0 = K.collar[0], c1 = K.collar[1], gy = gsxAkfSr("GAS_Y", 20);
  var low = S.sub(S.box(c0, c1, -28.6, 8.6, -20.0, 20.0, 5.5), 0, S.cyl("x", c0 - 1, c1 + 1, 0, 0, 9.9, 0));
  var band = S.sub(S.box(c0, c1, 11.0, 31.2, -14.6, 14.6, 5.0), 0, S.cyl("x", c0 - 1, c1 + 1, gy, 0, 9.15, 0));
  var lever = S.union(S.box(136, c0 + 4, 1.4, 5.4, 19.6, 21.6, 0.8), S.cyl("z", 19.4, 22.4, c0 + 3, 3.4, 3.4, 0.6));
  return gsxM5Out(gsxPart().sdf("metal", withBand ? S.union(low, band, lever) : S.union(low, lever), 0.3, { lip: 1.0 }).out(), true);
}
// the rear sight block without the base's ferrule hoop (60-70, below the block: it now lies inside the lower's wood,
// where its faces 1.6 mm under the surface drew a line), with the ferrule at the receiver's front instead: a U cup
// round the lower's rear (the photo's dark band from the receiver's end, here 0, to the wood at 7)
function gsxAkfClip(geo, drop) {
  var g = geo.index ? geo.toNonIndexed() : geo.clone(), P = g.attributes.position, n = P.count, keep = [];
  for (var t = 0; t + 2 < n; t += 3) {
    if (!drop(P.getX(t), P.getY(t), P.getX(t + 1), P.getY(t + 1), P.getX(t + 2), P.getY(t + 2))) keep.push(t);
  }
  if (keep.length * 3 === n) return g;
  var out = new pt.BufferGeometry();
  Object.keys(g.attributes).forEach(function (k) {
    var a = g.attributes[k], s = a.itemSize, arr = new a.array.constructor(keep.length * 3 * s), o = 0;
    keep.forEach(function (t) { for (var j = 0; j < 3 * s; j++) arr[o++] = a.array[t * s + j]; });
    out.setAttribute(k, new pt.BufferAttribute(arr, s, a.normalized));
  });
  out.userData = Object.assign({}, g.userData || {});
  out.computeBoundingBox(); out.computeBoundingSphere();
  return out;
}
function gsxAkfRsb(src) {
  var S = GSXS, K = GSX_AKF.hg;
  var hoop = function (x0, y0, x1, y1, x2, y2) { return Math.min(x0, x1, x2) > 57.5 && Math.max(y0, y1, y2) < 12.5; };
  var list = src.map(function (it) { return it && it.mat === "metal" ? { geo: gsxAkfClip(it.geo, hoop), mat: it.mat } : it; });
  var chan = S.union(S.cyl("x", -5, 15, 0, 0, K.chan, 0), S.box(-5, 15, 0, 20, -K.chan, K.chan, 0));
  var cup = S.sub(S.box(-0.5, 7.4, -29.2, 8.4, -(K.lw + 0.7), K.lw + 0.7, K.lr), 0, chan);
  return gsxM5Out(list.concat(gsxPart().sdf("metal", cup, 0.3, { lip: 1.0 }).out()), false);
}
function gsxAkfRodTail() {
  var S = GSXS, K = GSX_AKF.hg;
  return gsxPart().sdf("metal", S.cyl("x", K.rod0, 240, gsxAkfSr("ROD_Y", -14.5), 0, 3.0, 0.5), 0.3, { lip: 1.0 }).out();
}
// the front end for a wood-style handguard set (the base wood set, the plum set, each rifle's factory copy); other
// handguards keep the base layout
function gsxAkfFront(res) {
  var P = res.parts, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var lo = by("lower-handguard");
  if (!lo || gsxAkfStyle(lo) !== "wood" || !Array.isArray(lo.geo) || !lo.geo.length) return;
  var mat = lo.geo[0].mat || "furniture", g;
  g = H("ak/akf/lower/" + mat, function () { return gsxAkfTry("lower", function () { return gsxAkfLower(mat); }); });
  if (!g) return;
  lo.geo = g;
  var gt = by("gas-tube"), woodUp = !!(gt && Array.isArray(gt.geo) && gsxAkfStyle(gt) === "wood");
  if (woodUp) {
    var up = H("ak/akf/upper/" + mat, function () { return gsxAkfTry("upper", function () { return gsxAkfUpper(mat); }); });
    var tb = H("ak/akf/tube", function () { return gsxAkfTry("tube", gsxAkfTube); });
    if (up && tb) {
      var rest = gt.geo.filter(function (it) { return it && it.mat !== mat && it.mat !== "metal"; });
      gt.geo = tb.concat(rest, up);
    }
  }
  var rs = by("rear-sight");
  if (rs && Array.isArray(rs.geo) && rs.geo.length) {
    var rsrc = rs.geo, rg = H("ak/akf/rsb/" + ((rsrc[0] && rsrc[0].geo && rsrc[0].geo.uuid) || "x"), function () { return gsxAkfTry("rsb", function () { return gsxAkfRsb(rsrc); }); });
    if (rg) rs.geo = rg;
  }
  var rt = by("hg-retainer");
  // (the band round the gas tube only with the wood upper: a railed gas tube, UltiMAK's, keeps the base's cover)
  var col = H("ak/akf/collar/" + woodUp, function () { return gsxAkfTry("collar", function () { return gsxAkfCollar(woodUp); }); });
  if (rt && col) rt.geo = col;
  var rod = by("cleaning-rod");
  if (rod && Array.isArray(rod.geo)) {
    var src = rod.geo, tail = H("ak/akf/rodtail", function () { return gsxAkfTry("rod", gsxAkfRodTail); });
    if (tail) rod.geo = src.concat(tail);
  }
}
