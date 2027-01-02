// Gunsemble realism pass, hammer-fired pistol (2026-12-07): the trigger guard was a round 6 mm tube, which read as
// bent wire. Service DA/SA pistols (P226 / CZ 75 / 92 pattern) have a flat band guard, about 6 mm deep and 10 mm
// wide, that flows into the dust cover with a fillet. Same centreline as before, so the trigger, the checkered
// front of the competition frame and the explode all stay where they were.
function gsxHammerGuard(steel) {
  var e = fn.GUARD_FRONT;
  var r = steel ? [[e - 2.6, -28], [e - 1, -40], [e + .2, -52], [e + .4, -59], [e - 1.6, -62.6], [e - 8, -63.6], [92, -63.8], [72, -63.6], [58, -63], [49.5, -62.4]]
    : [[e - 2.6, -28], [e - 1.8, -38], [e - 2, -48], [e - 4.4, -56.4], [e - 10.5, -61.6], [96, -63], [80, -63.2], [66, -63], [56, -62.6], [49.5, -62.2]];
  var cur = new pt.CatmullRomCurve3(r.map(function (p) { return new pt.Vector3(p[0], p[1], 0); }), false, "centripetal");
  var pts = [];
  for (var k = 0; k <= 64; k++) { var p = cur.getPoint(k / 64); pts.push([p.x, p.y]); }
  var ext = function (a, b, d) { var dx = a[0] - b[0], dy = a[1] - b[1], L = Math.hypot(dx, dy) || 1; return [a[0] + dx / L * d, a[1] + dy / L * d]; };
  pts.unshift(ext(pts[0], pts[1], 3.5));
  pts.push(ext(pts[pts.length - 1], pts[pts.length - 2], 3));
  var guard = gsxStrapShape(pts, steel ? 3.1 : 2.9, steel ? 5.4 : 5.1, 2.1, 0.2);
  // fillet into the underside of the dust cover: blend with a block kept just inside the frame's surface
  var seat = GSXS.box(e - 16, e + 6, -29.2, -21, -7.4, 7.4, 1);
  var s = GSXS.blend(4.5, guard, seat);
  // keep the block itself out of the mesh: clip to below the frame's underside
  s = GSXS.inter(s, GSXS.plane(0, 1, 0, -28.6), 0);
  return gsxGeo(s, 0.42);
}

// ---------- CZ's factory grips for the Shadow 2 (2026-12-21): blue anodized aluminium, checkered
// From Primary Arms' photo of the CZ Shadow 2 (91251): thin aluminium panels anodized a light steel blue (the smooth
// border reads about 161, 195, 206 of 255 on the white set), the face cut with sharp diamond checkering about 1.5 mm
// across, a smooth border round the edge and a smooth ring round the grip screw. The panel keeps the aluminium
// style's outline and thickness (L8e); the checkering is the shader's pattern 2 laid along the grip, fading out
// about 2 mm inside the edge and round the screw. Coloured anodizing tints the aluminium's own reflection, so the
// finish is drawn as a coloured metal. The CZ SHADOW lettering and the big 2 on the real panels are markings and are
// left off. (12-24: CZ's own photos of the Shadow 2 OR read the panels a deep teal, so gsxAnodBlue now follows them.)
// left off. A grips part picks this look with p.gsxAlu = "czBlue" (hooks.py); a look this table doesn't know, or an
// error, falls back to the base drawing.
var GSX_HF_ALU = { czBlue: { mat: "gsxAnodBlue", pitch: 1.5, border: 2.0, ring: 6.4 } };
function gsxHfGripAlu(look, side, size) {
  try {
    var L = GSX_HF_ALU[look];
    if (!L) return null;
    var a = toe(size), sc = cs(a[0], a[1]), o = bW("alu", size, a[0], a[1]), r = new U();
    r.add(L.mat, L8e("alu", size));
    r.add(L.mat, Q(5.6, o - 0.4, o + 0.8, sc[0], sc[1], 28));
    if (side === "left") r.transform(new pt.Matrix4().makeScale(1, 1, -1));
    var out = r.build(), ang = Math.atan2(t0, e0), top = gW(size) + 0.05;
    out.forEach(function (q) {
      var P = q.geo.attributes.position, n = P.count, T = new Float32Array(n * 4);
      for (var i = 0; i < n; i++) {
        // back to the grip's own coordinates (along from the top, across from the front), as cs() maps them out
        var dx = ah[0] - P.getX(i), dy = ah[1] - P.getY(i), al = e0 * dx + t0 * dy, ac = t0 * dx - e0 * dy;
        var d = Math.min(ac - a7 - 0.6, i7 - 0.6 - ac, al - Qie(ac), top - al);
        var w = Math.min(1, Math.max(0, d - L.border)) * Math.min(1, Math.max(0, (Math.hypot(al - a[0], ac - a[1]) - L.ring) / 0.8));
        T[i * 4] = w; T[i * 4 + 1] = 2; T[i * 4 + 2] = ang; T[i * 4 + 3] = L.pitch;
      }
      q.geo.setAttribute("gsxTx", new pn(T, 4));
    });
    return out;
  } catch (e) { gsxRErr("gsxHfGripAlu", e); return null; }
}
