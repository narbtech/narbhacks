// ---------- classic (M1A / M14 pattern): the operating-rod handle as the real hook-shaped block (2026-12-23) ----------
// Shape only, after Springfield Armory's own right-side photo of the M1A Standard Issue. The base drew the handle as a
// round knob with five grooves standing on a small block; the real handle is a flat-faced block on the rod: its top
// slopes down to the rear, the front face is straight and a finger hook is cut under the front. The same rod,
// spring sleeve and piston end as the base (copied from base c9e), so the action still reads the same.
// Where it sits (12-23, second pass): with the bolt closed the real handle stands just behind the receiver ring,
// above the front of the magazine, and the rod's tail runs back along the side of the receiver nearly to the rear
// sight's base; the base had the handle mid-receiver with a short tail. Moved forward, the tail drawn to x -150,
// then (12-23, with the receiver redraw in real_classic_rcv.js) on along the bridge to x -168.
var GSX_CLO = { handleX: -69, tailX: -168 };
function gsxClOpRod(t) {
  var e = ft.OPROD_Y, r = ft.OPROD_Z, n = ft.SPRING_Y, a = ft.SPRING_Z, o = GSX_CLO.handleX, S = GSXS;
  // the rod's tail along the receiver is the round bar with a domed end of the photos (the base drew a square bar)
  var rod = [le(3.9, GSX_CLO.tailX + 3.9, -12, e, r, 24), Wi(3.9, GSX_CLO.tailX + 3.9, e, r, 16), z(-64, -26, 5, 12, 9, r + 1, 1.5), OW([-14, e, r], [12, n, a], 3.8), Wi(3.8, -14, e, r, 14),
    it(5.4, 4, 8, 72, n, a, 24), OW([70, n, a], [t - 70, -21, 4], 3.4), OW([t - 70, -21, 4], [t - 24, -22, 0], 3.4), Wi(3.4, t - 70, -21, 4, 12),
    fe([[t - 28, 0], [t - 28, 4.4], [t - 24, 6.4], [t - 12, 6.4], [t - 12, 0]], -22, 0, 24)];
  // side profile of the handle: sloping top to the rear, straight front, then the finger hook cut under the front
  var prof = gsxShape([[o - 13, e - 6, 1.5], [o + 11, e - 6, 1.5], [o + 11, e + 11, 1.8], [o - 3, e + 11, 2.5], [o - 13, e + 4, 2]], 0, 0.2);
  var blk = S.extrude(prof, 6.5, 1.4, r + 6);
  var hook = S.cyl("z", r + 3.5, r + 20, o + 11, e - 6, 6, 0);
  var h = S.sub(blk, 1.2, hook);
  return gsxPart().sdf("steel", h, 0.35, {}).kit("steel", rod).out();
}
// the operating-rod spring shows through the stock's channel on the right side; on the real rifle it is a dull, dark
// spring and barely seen, but the base drew it in bright polished steel, so it read as a row of white teeth
function gsxClSpring(o) {
  if (!Array.isArray(o)) return null;
  return o.map(function (it) { return { geo: it.geo, mat: it.mat === "steelBright" ? "steel" : it.mat }; });
}
