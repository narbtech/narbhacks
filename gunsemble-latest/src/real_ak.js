// Gunsemble photoreal pass: the AK's steel magazine (2026-12-21).
//
// The base magazine was one flat extrusion with two thin strips on each side: from the side it read as a black
// cut-out. The reference photograph (an AKM's right side, /mnt/project-files/gunsemble/photoreal/ref/ak-right-t1.jpg)
// shows a pressed sheet-steel body: four raised ribs along the back three quarters of each side, a deep groove
// about 17 mm from the front, a rib along the front strip that turns back along the bottom as an L, a second rib
// across the bottom, the rounded spine, the side panels flared out at the bottom into the rails the floor plate
// slides on, and the floor plate itself. Only shapes are taken from the photograph, never markings.
// The magazine keeps the base layout exactly (same well, curve, length per capacity, lugs and top cartridge), so it
// sits and explodes as before; only the steel styles are redrawn, the others fall back to the base.

// The magazine's centre line: straight for the first o mm below the top, then a circular arc of radius s bending
// forward. A point is (t, v): t across the magazine (front positive), v along it (0 at the top, negative down).
function gsxAkMagAxis(s) {
  var a = (sr.MAG_FRONT + sr.MAG_REAR) / 2, i = -8, o = 26, cx = a + s, yT = i - o;
  return {
    out: function (t, v) {
      var m = -v; if (m <= o) return [a + t, i - m];
      var w = (m - o) / s, cw = Math.cos(w), sw = Math.sin(w); return [a + s * (1 - cw) + t * cw, yT - s * sw + t * sw];
    },
    // a solid drawn in (t, v, z), bent into place
    bend: function (L) {
      var b = L.b, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (var k = 0; k <= 48; k++) for (var e = 0; e < 2; e++) {
        var p = this.out(e ? b[3] : b[0], b[1] + (b[4] - b[1]) * k / 48);
        x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      }
      var f = L.f;
      return {
        f: function (x, y, z) {
          if (y >= yT) return f(x - a, y - i, z);
          var dx = cx - x, dy = yT - y;
          return f(s - Math.sqrt(dx * dx + dy * dy), -(o + s * Math.atan2(dy, dx)), z);
        },
        b: [x0 - 0.8, y0 - 0.8, b[2], x1 + 0.8, y1 + 0.8, b[5]]
      };
    },
    // an outline strip between two offsets tA, tB from depth m0 to m1, in place (for kit extrusions)
    band: function (m0, m1, tA, tB, n) {
      var p = [], k;
      for (k = 0; k <= n; k++) p.push(this.out(tA, -(m0 + (m1 - m0) * k / n)));
      for (k = n; k >= 0; k--) p.push(this.out(tB, -(m0 + (m1 - m0) * k / n)));
      return p;
    }
  };
}
// distance from (x, y) to the segment (ax, ay)-(bx, by)
function gsxSegD(x, y, ax, ay, bx, by) {
  var dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, u = l2 > 0 ? ((x - ax) * dx + (y - ay) * dy) / l2 : 0;
  u = u < 0 ? 0 : u > 1 ? 1 : u;
  var px = x - ax - u * dx, py = y - ay - u * dy;
  return Math.sqrt(px * px + py * py);
}
// t = style, e = rounds, r = material (the base's arguments)
function gsxAkMag(t, e, r) {
  if (t !== "steel") return null;
  var G = GSXS, ax = gsxAkMagAxis(235), n = uke[e] || uke[30];
  var c = (sr.MAG_FRONT - sr.MAG_REAR) / 2 - 0.4, W0 = 2 * c, w = 12.5;
  // the body widens a little below the straight part, more at the front (the base's d and f)
  var tF = function (m) { return c + 4 * Math.max(0, m - 26) / 200; }, tR = function (m) { return -c - 1.5 * Math.max(0, m - 26) / 200; };
  // a place given in mm from the back edge at the top, carried down in proportion as the body widens
  var at = function (mm, m) { var r0 = tR(m); return r0 + mm * (tF(m) - r0) / W0; };
  // pressed features: [mm from the back, from depth, to mm, to depth, half width, height (negative: a groove)]
  var F = [];
  [8, 18, 28, 38].forEach(function (p) { F.push([p, 36, p, n - 27, 2.3, 0.62]); });
  F.push([46.6, 31, 46.6, n - 22, 1.6, -0.7]);                    // the deep groove that sets off the front strip (wide enough for the mesh)
  F.push([54.6, 36, 54.6, n - 16, 2.1, 0.6], [54.6, n - 16, 12, n - 16, 2.1, 0.6]);   // the front rib and its foot: an L
  F.push([58.5, n - 8, 19, n - 8, 2.0, 0.55]);                    // a second rib across the bottom
  var seg = F.map(function (q) { return [at(q[0], q[1]), q[1], at(q[2], q[3]), q[3], q[4], q[5]]; });
  var wf = function (tt, v) {
    var m = -v, up = 0, dn = 0;
    for (var k = 0; k < seg.length; k++) {
      var q = seg[k], d = gsxSegD(tt, m, q[0], q[1], q[2], q[3]);
      if (d >= q[4]) continue;
      // a rounded crown with soft flanks: full height over the middle quarter, nothing at the edge
      var h = Math.abs(q[5]) * gsxSs(q[4], q[4] * 0.25, d);
      if (q[5] > 0) up = Math.max(up, h); else dn = Math.max(dn, h);
    }
    // the side panels flare out at the bottom into the rails the floor plate slides on
    return w + up - dn + 0.85 * gsxSs(n - 5.2, n - 3.4, m);
  };
  var S = gsxShape([[tR(0), 0, 0.9], [tF(0), 0, 0.9], [tF(26), -26, 0], [tF(n), -n, 1.3], [tR(n), -n, 1.3], [tR(26), -26, 0]], 0, 0.3);
  var body = G.extrude(S, wf, 2.8);
  // the spine: the rounded seam down the back where the two halves are joined
  var sp = gsxShape([[tR(30) - 1.3, -30, 0.5], [tR(30) + 1.5, -30, 0], [tR(n - 5) + 1.5, -(n - 5), 0], [tR(n - 5) - 1.3, -(n - 5), 0.5]], 0, 0.25);
  body = G.blend(0.9, body, G.extrude(sp, 2.6, 1.2));
  // the open top between the feed lips, where the top cartridge shows
  body = G.sub(body, 0.5, G.box(tR(0) + 4.5, tF(0) - 5, -12, 3, -(w - 2.7), w - 2.7, 0.9));
  var P = gsxPart().sdf(r, ax.bend(body), 0.62, { lip: 1.22 });
  // floor plate: a little larger than the body all round, its back end past the spine
  var pl = gsxShape([[tR(n) - 2.6, -(n - 1.2), 0.8], [tF(n) + 1.4, -(n - 1.2), 0.8], [tF(n) + 1.4, -(n + 3.6), 1.1], [tR(n) - 2.6, -(n + 3.6), 1.1]], 0, 0.25);
  P.sdf(r, ax.bend(G.extrude(pl, w + 1.5, 1.0)), 0.5, { lip: 1.1 });
  // the lugs at the top that the well's front pocket and the catch hold (hidden in the well, seen when exploded)
  P.kit(r, q(N(ax.band(4, 12, tF(0) - 0.5, tF(0) + 3, 1), 0.6), -6, 6, 0.4), q(N(ax.band(16, 24, tR(0) - 3, tR(0) + 0.5, 1), 0.6), -8, 8, 0.4));
  // the top cartridge, as the base drew it
  P.kit("brass", fe([[-98, 0], [-98, 5.6], [-67, 5], [-63, 4.4], [-59.4, 4.4], [-59.4, 0]], -12, 3.5, 18));
  P.kit("copper", fe([[-60, 0], [-60, 3.95], [-52, 3.9], [-46, 3], [-43, 1.6], [-42, 0]], -12, 3.5, 18));
  return P.out();
}

// ---------- the receiver's right side (2026-12-21)
// Compared with the same photograph: the base receiver had raised rectangles round the rivets (a CAD trunnion
// outline the real stamped receiver does not show), a magazine dimple 13 mm long over the magazine's front third
// where the real one is a pressed pill about 26 x 10 mm over its middle, a selector drawn as an L-shaped plate,
// bare white pin ends, and the charging handle at x -118, the rear end of the ejection port: on a real AKM the handle
// rests at the port's front end, by the rear sight block, and runs back over the port into a short slot that the
// selector's blade covers. The receiver keeps its outline, wells, trunnion blocks, rivets, side rail and guard.
var GSX_AK = {
  dim: { x: -66, y: -23.5, hl: 8.2, hh: 4.8, d: 1.5 },   // dimple: middle, half length of its straight part, half height, depth
  handleX: -54,                                         // the charging handle's middle (the base drew it at -118)
  slot: [-150, -121]                                    // the handle's slot behind the port, under the selector's blade
};
// a domed rivet head on the wall at z (and its mirror on the left)
function gsxAkRivet(x, y, z) {
  var g = Wi(2.5, 0, 0, 0, 24).scale(1, 1, 0.4).translate(x, y, z);
  return [g, Ur(g)];
}
function gsxAkRcv() {
  var t = sr.HALF, e = sr.BOTTOM, r = sr.WALL_TOP, n = 1.1, D = GSX_AK.dim;
  var a = N([[-t, r, 0], [-t, e, 4.5], [t, e, 4.5], [t, r, 0], [t - 2.8, r, 0], [t - 2.8, r - 1.2, 0], [t - n, r - 1.2, 0], [t - n, e + n, 3.4], [-t + n, e + n, 3.4], [-t + n, r - 1.2, 0], [-t + 2.8, r - 1.2, 0], [-t + 2.8, r, 0]]);
  var i = Pe(a, sr.REAR, 0, 0.3);
  // the dimples are pressed in: the sheet bulges inside, so the pill can be deeper than the 1.1 mm sheet is thick
  [1, -1].forEach(function (s) {
    i = ght(i, Wi(1, 0, 0, 0, 32).scale(D.hl + D.hh + 1.4, D.hh + 1.8, 1.3).translate(D.x, D.y, s * (t - n - 0.25)), 0);
  });
  var cuts = [X(sr.MAG_REAR, sr.MAG_FRONT, e - 3, e + 3, -t + n + 0.4, t - n - 0.4), X(-152, -128, e - 3, e + 3, -4.5, 4.5),
    X(-118, -48, -4, r + 1, t - 3, t + 3), X(GSX_AK.slot[0], GSX_AK.slot[1], 3.5, r + 1, t - 3, t + 3)];
  // the pill: a capsule along the receiver whose bottom lies D.d below the face
  var R = (D.hh * D.hh + D.d * D.d) / (2 * D.d);
  [1, -1].forEach(function (s) {
    var c = new j8(R, 2 * D.hl, 12, 56, 1); c.rotateZ(Math.PI / 2); c.translate(D.x, D.y, s * (t + R - D.d));
    cuts.push(Zr(c));
  });
  i = Qe.apply(null, [i].concat(cuts));
  // the trunnion blocks inside: in the straight side views an inner end face of these blocks showed through the
  // wall as a hairline (flush with the walls both did; 0.8 mm off them the rear one stopped, the front one did
  // not, even 7.5 mm in, so the front block is left out: its rivets show where it is). Kept narrow.
  var tz = 8;
  var o = new U().add("metal", i, X(sr.REAR, -214, e + n, r - 1.2, -tz, tz), X(-170, -160, e + n, -24, -tz, tz));
  [[-8, -28], [-21, -28], [-31, -28], [-14, -13], [-160, -30], [-172, -30], [-224, -28], [-236, -28], [-236, -12]].forEach(function (p) { o.add("metal", gsxAkRivet(p[0], p[1], t)); });
  // the selector's stop below its blade
  o.add("metal", z(-134, -127, -16.5, -12, t - 0.3, t + 1.3, 0.9, 2));
  // the side mount rail on the left, with its rivets
  var sr2 = N([[-t, -18], [-t, 0], [-t - 1.6, 0], [-t - 1.6, -4], [-t - 4.4, -2.4], [-t - 4.4, -15.6], [-t - 1.6, -14], [-t - 1.6, -18]]);
  o.add("metal", Pe(sr2, -150, -64, 0.6));
  [-140, -107, -74].forEach(function (l) { o.add("metal", Q(2, -t - 5.1, -t - 4.2, l, -9, 10)); });
  // trigger guard: a stamped strip, level along the bottom (the base's sloped thin bar let the trigger's tip through
  // it), its two legs riveted under the receiver, the back one just ahead of the grip
  o.add("metal", q(N([[-181, e + 0.5, 0], [-181, -69.6, 6], [-117.4, -69.6, 6], [-117.4, e + 0.5, 0], [-121, e + 0.5, 0], [-121, -66, 2.5], [-177.4, -66, 2.5], [-177.4, e + 0.5, 0]]), -6, 6, 0.8, 2),
    de(2.2, e - 1.5, e + 0.4, -119.2, 0, 12), de(2.2, e - 1.5, e + 0.4, -179.2, 0, 12));
  return o.build();
}
// a half-round bead along the segment A-B at height z (a stamped edge that catches the light)
function gsxAkBead(A, B, z, rad) {
  var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), g = le(rad, 0, L, 0, 0, 12);
  Ut(g, Math.atan2(dy, dx) * 180 / Math.PI, [0, 0, 0]);
  return [Rt(g, A[0], A[1], z), Wi(rad, A[0], A[1], z, 10), Wi(rad, B[0], B[1], z, 10)];
}
// The selector, as on the photograph: a round boss with a rolled rim and a domed axle head at the back, a narrow
// arm with beaded edges rising forward, and the blade along the top that closes the handle's slot. t = "std",
// "tab" (a big finger tab) or another style with a hold-open notch in the blade (the base's variants).
function gsxAkSel(t) {
  t = t || "std";
  var e = sr.HALF + 0.2, r = e + 1.6, P = [-216, -11], ro = 6.8, w = 2.8, notch = t !== "std";
  var J = [-148, 3.2], ux = J[0] - P[0], uy = J[1] - P[1], ul = Math.hypot(ux, uy);
  ux /= ul; uy /= ul;
  var nx = -uy, ny = ux, sB = Math.sqrt(ro * ro - w * w);
  var up = function (x) { var x0 = P[0] + nx * w, y0 = P[1] + ny * w; return y0 + (x - x0) * uy / ux; };
  var lo = function (x) { var x0 = P[0] - nx * w, y0 = P[1] - ny * w; return y0 + (x - x0) * uy / ux; };
  var A1 = [P[0] + nx * w + ux * sB, P[1] + ny * w + uy * sB], A2 = [P[0] - nx * w + ux * sB, P[1] - ny * w + uy * sB];
  var b0 = notch ? -178 : GSX_AK.slot[0] - 2;
  var pts = [[A1[0], A1[1], 0], [b0, up(b0), 2], [b0, 9.6, 1.5]];
  if (notch) pts.push([-170, 9.6, 0.6], [-170, 3.6, 0.8], [-161, 3.6, 0.8], [-161, 9.6, 0.6]);
  pts.push([-124, 9.6, 1.2], [-119.5, 7, 0.8], [-119.5, 4.4, 0.8], [-121.5, 3.1, 0.6], [-150, lo(-150), 6], [A2[0], A2[1], 0]);
  // round the back of the boss
  var a2 = Math.atan2(A2[1] - P[1], A2[0] - P[0]) + 2 * Math.PI, a1 = Math.atan2(A1[1] - P[1], A1[0] - P[0]);
  for (var k = 1; k < 24; k++) { var an = a2 - (a2 - a1) * k / 24; pts.push([P[0] + ro * Math.cos(an), P[1] + ro * Math.sin(an), 0]); }
  var o = new U().add("metal", q(N(pts), e, r, 0.4, 2));
  // boss: rolled rim, a groove, the domed head of the axle
  o.add("metal", gsxTurnZ([[r - 0.2, 0], [r - 0.2, 6.5], [r + 0.15, 6.55], [r + 0.45, 6.2], [r + 0.5, 5.6], [r + 0.35, 5.1], [r + 0.05, 4.9], [r + 0.05, 4.4],
    [r + 0.6, 4.2], [r + 1.2, 3.6], [r + 1.6, 2.6], [r + 1.85, 1.4], [r + 1.9, 0]], P[0], P[1], 40));
  // the arm's edges are turned up: two beads that catch the light, the lower one running on under the blade
  var sE = ul - 2;
  o.add("metal", gsxAkBead([P[0] + nx * (w - 0.5) + ux * (sB + 0.6), P[1] + ny * (w - 0.5) + uy * (sB + 0.6)], [b0 + 1.5, up(b0 + 1.5) - 0.5], r - 0.2, 0.7));
  o.add("metal", gsxAkBead([P[0] - nx * (w - 0.5) + ux * (sB + 0.6), P[1] - ny * (w - 0.5) + uy * (sB + 0.6)], [-150, lo(-150) + 0.6], r - 0.2, 0.7));
  o.add("metal", gsxAkBead([-150, lo(-150) + 0.6], [-123.5, 3.7], r - 0.2, 0.7));
  // finger tab at the front, turned out
  if (t === "tab") o.add("metal", q(N([[-134, 3], [-116, 3], [-112, -4], [-114, -16], [-124, -16], [-134, -6]], 2.5), r - 0.6, r + 4.2, 0.8, 2));
  else o.add("metal", z(-127.5, -120, -2.5, 4.2, r - 0.6, r + 3.6, 1.1));
  return o.build();
}
// hammer and trigger pins: the steel pin through, a small polished domed head standing proud of each side
function gsxAkPins() {
  var t = sr.HALF, o = new U();
  [cke, ZH].forEach(function (p) {
    o.add("steel", Q(2, -t - 0.2, t + 0.2, p[0], p[1], 16));
    var h = gsxTurnZ([[t - 0.2, 0], [t - 0.2, 2.45], [t + 0.3, 2.45], [t + 0.7, 2.2], [t + 1.0, 1.6], [t + 1.15, 0.8], [t + 1.2, 0]], p[0], p[1], 24);
    o.add("blued", h, Ur(h));
  });
  return o.build();
}
// the bolt carrier and piston (bke), with the charging handle where it rests on a real AKM: the port's front end
function gsxAkCarrier() {
  var t = sr.GAS_Y, hx = GSX_AK.handleX, e = N([[-9.6, 19.5, 2]].concat(mn(0, 0, 11, 209, 331, 10), [[9.6, 19.5, 2]]));
  var r = new U().add("steel", Pe(e, -178, -62, 0.8), z(-64, -44, 8, 25, -7.5, 7.5, 2), z(hx - 5.5, hx + 5.5, 5, 12, 8, 22, 1),
    fe([[0, 0], [0, 4.6], [1.2, 5.4], [7.2, 5.4], [8, 4.6], [8, 0]], 0, 0, 18).rotateY(-Math.PI / 2).translate(hx, 8.5, 21));
  r.add("steelBright", q(N([[-92, 4], [-72, 4], [-80, 12], [-92, 12]], 1), 9.6, 10.1));
  r.add("steelBright", fe([[-46, 0], [-46, 6], [-34, 6], [-31, 4.6], [236, 4.6], [236, 6.6], [240, 6.6], [240, 5.8], [241.5, 5.8], [241.5, 6.6], [244, 6.6], [244, 5.8], [245.5, 5.8], [245.5, 6.6], [251, 6.6], [252, 6], [252, 0]], t, 0, 28));
  return r.build();
}
// charging-handle extensions (Bke) sit on the handle: moved with it
function gsxAkKnob(res) {
  var dx = GSX_AK.handleX + 118;
  (res || []).forEach(function (p) { p.geo.translate(dx, 0, 0); p.geo.computeBoundingBox(); p.geo.computeBoundingSphere(); });
  return res;
}

// ---------- the top cover (mke): pressed ribs instead of square bands
// The base cover carried three 7 mm bands 0.7 mm proud with square edges: their bevels caught the light as thin
// bright lines, the look of a drawing. The AKM's cover is thinner sheet "reinforced with both longitudinal and
// latitudinal ribs" (Wikipedia, AKM) pressed into it: smooth bumps that rise out of the sheet. The reference photo
// shows the longitudinal one low on the side at the rear. The cover keeps the base outline, caps, edge strips and
// rail; only the ribs change. The railed TWS cover is left to the base.

// a grid surface from a function f(i, j) -> [x, y, z] and its outward direction o(i, j) -> [x, y, z];
// position and normal only (the kit keeps those two), faces turned to look out
function gsxAkSurf(ni, nj, f, o) {
  var P = [], N = [], I = [], i, j, e = 1e-3;
  for (i = 0; i <= ni; i++) for (j = 0; j <= nj; j++) {
    var p = f(i, j), a = f(i + e, j), b = f(i, j + e), n = o(i, j);
    var u = [a[0] - p[0], a[1] - p[1], a[2] - p[2]], v = [b[0] - p[0], b[1] - p[1], b[2] - p[2]];
    var c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    var l = Math.hypot(c[0], c[1], c[2]) || 1, s = (c[0] * n[0] + c[1] * n[1] + c[2] * n[2]) < 0 ? -1 : 1;
    P.push(p[0], p[1], p[2]); N.push(s * c[0] / l, s * c[1] / l, s * c[2] / l);
  }
  var k = function (i, j) { return i * (nj + 1) + j; };
  // winding from the first cell: (a, b, c) must turn the same way as the outward normal there
  var p0 = f(0, 0), p1 = f(0, 1), p2 = f(1, 0), n0 = o(0, 0);
  var g1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], g2 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
  var cr = [g1[1] * g2[2] - g1[2] * g2[1], g1[2] * g2[0] - g1[0] * g2[2], g1[0] * g2[1] - g1[1] * g2[0]];
  var flip = (cr[0] * n0[0] + cr[1] * n0[1] + cr[2] * n0[2]) < 0;
  for (i = 0; i < ni; i++) for (j = 0; j < nj; j++) {
    var q0 = k(i, j), q1 = k(i, j + 1), q2 = k(i + 1, j), q3 = k(i + 1, j + 1);
    if (!flip) I.push(q0, q1, q2, q1, q3, q2); else I.push(q0, q2, q1, q1, q2, q3);
  }
  var g = new Cr();
  g.setAttribute("position", new pn(new Float32Array(P), 3));
  g.setAttribute("normal", new pn(new Float32Array(N), 3));
  g.setIndex(new pn(new Uint32Array(I), 1));
  return g;
}

// a pressed rib across the cover at x = xc: a smooth bump 2w wide and H high that follows the arch (the cover's
// outer profile: sides at z = +-16.4 up to y 15, then a half ellipse to COVER_TOP) and dies out on the shoulders.
// Its edges start d0 under the sheet so the rib rises out of the surface with no seam.
function gsxAkRibX(xc) {
  var R = 16.4, B = sr.COVER_TOP - 15, w = 4.2, H = 0.85, d0 = 0.3, o0 = 0.1 * Math.PI, o1 = 0.9 * Math.PI, no = 64, nx = 18;
  var ang = function (i) { return o0 + (o1 - o0) * i / no; };
  var nrm = function (o) { var a = B * Math.cos(o), b = R * Math.sin(o), l = Math.hypot(a, b); return [a / l, b / l]; };
  var fade = function (o) { return gsxSs(o0, o0 + 0.42, o) * gsxSs(o1, o1 - 0.42, o); };
  var f = function (i, j) {
    var o = ang(i), dx = -w + 2 * w * j / nx, n = nrm(o), bump = 0.5 + 0.5 * Math.cos(Math.PI * dx / w);
    var h = -d0 + (H + d0) * bump * bump * (3 - 2 * bump) * fade(o);
    return [xc + dx, 15 + B * Math.sin(o) + n[1] * h, R * Math.cos(o) + n[0] * h];
  };
  var out = function (i, j) { var n = nrm(ang(i)); return [0, n[1], n[0]]; };
  return gsxAkSurf(no, nx, f, out);
}

// the longitudinal rib low on the cover's side at the rear, from x0 to x1 at height yc, on the side sg (+1 right)
function gsxAkRibL(sg) {
  var x0 = -236, x1 = -170, yc = 10.4, w = 2.3, H = 0.75, d0 = 0.3, nx = 72, ny = 14, R = 16.4;
  var f = function (i, j) {
    var x = x0 + (x1 - x0) * i / nx, e = gsxSs(x0, x0 + 7, x) * gsxSs(x1, x1 - 9, x), ww = w * (0.55 + 0.45 * e);
    var dy = -1 + 2 * j / ny, bump = 0.5 + 0.5 * Math.cos(Math.PI * dy);
    var h = -d0 + (H + d0) * bump * bump * (3 - 2 * bump) * e;
    return [x, yc + dy * ww, sg * (R + h)];
  };
  return gsxAkSurf(nx, ny, f, function () { return [0, 0, sg]; });
}

function gsxAkCover(t) {
  if (t === "tws") return null;
  var e = new U().add("metal", Pe(Nne(0, 1), -237.5, -2, 0.3));
  [-196, -146, -96].forEach(function (a) { e.add("metal", gsxAkRibX(a + 3.5)); });
  e.add("metal", gsxAkRibL(1), gsxAkRibL(-1));
  e.add("metal", Pe(je(ar(-7.5, 7.5, 6.5, 17, 2.5), jt(0, 12, 4)), -243.5, -238.5, 0.5));
  var r = X(-236, -4, 5.2, 7, 16.3, 17.1);
  e.add("metal", r, Ur(r));
  if (t === "rail") e.add("black", Gr(-222, -14, QH.rail, { phase: 0, neck: 9 }));
  var n = N([[16.4, 5.5]].concat(n9(16.4, 15, sr.COVER_TOP), [[-16.4, 5.5]]));
  e.add("metal", Pe(je(n, jt(0, 12, 4.2)), -238.5, -236.5, 0.3));
  return e.build();
}
