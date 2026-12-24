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
