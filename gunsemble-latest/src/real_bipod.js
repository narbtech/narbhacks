// ---------- Magpul bipod (catalog bp-magpul, model "magpul-bipod") (2026-12-23). The base drew the legs as flat
// rectangular bars with box feet. On Magpul's MAG933 product photos (Primary Arms) the legs are round: a polymer
// upper housing that tapers a little toward a collar, ribbed near the hinge, the aluminium extension tube coming
// out of it, and a round rubber foot slightly larger than the tube with a domed end; the tension knob is knurled.
// Body, mount, pivots, leg positions and splay are the base's (same pieces, same places). No logos or markings.
function gsxBpRing(y, r0, r1, n) { return MH([[y, 0], [y, r0], [y + 0.3, r1], [y + 1.1, r1], [y + 1.4, r0], [y + 1.4, 0]], n || 32); }
function gsxBpMagpul() {
  var t = new U();
  t.add("black", $i(42, 4), z(-21, 21, 2.4, 8, -15, 15, 1.6), z(-18, 14, -5.4, 2, 13.4, 18.6, 1.4));
  t.add("polymer", z(-25, 25, 6.4, 31, -27, 27, 6, 3), z(-20, 20, 28, 35, -17, 17, 4, 3));
  // tension knob, knurled: 24 straight ridges round a smooth 40-sided core
  t.add("polymer", MH([[34, 0], [34, 10.4], [35.4, 11.4], [42.6, 11.4], [44.4, 10.4], [44.4, 0]], 40));
  for (var k = 0; k < 24; k++) {
    var g = X(-0.75, 0.75, 35.8, 42.2, 10.6, 12.1); g.rotateY(k * Math.PI / 12); t.add("polymer", g);
  }
  t.add("steel", de(3, 44.2, 45.2, 0, 0, 6));
  var r = [0, 23, 21];
  var leg = function () {
    var poly = [Q(9.2, -6.6, 6.6, 0, 0, 32), MH([[2, 0], [2, 8.4], [10, 8.6], [96, 7.9], [97, 8.9], [110, 8.9], [111, 0]], 36)];
    for (var y = 12; y <= 27; y += 3.6) poly.push(gsxBpRing(y, 8.5, 9.15, 36));
    return {
      poly: poly,
      metal: [MH([[104, 0], [104, 5.6], [163, 5.6], [163.5, 0]], 28)],
      foot: [MH([[157, 0], [157, 7.2], [159.5, 8.5], [170, 8.7], [174, 7.6], [176.6, 4.6], [177.2, 0]], 32)],
      pin: [Q(3.4, -8.6, 9.4, 0, 0, 14), le(2.6, 9, 11.4, 105, 0, 10)]
    };
  };
  var place = function (g, o) { Rt(g, r[0], r[1], r[2]); Ft(g, 25, r); return o === 1 ? g : Ur(g); };
  [1, -1].forEach(function (i) {
    var o = leg();
    t.add("polymer", o.poly.map(function (s) { return place(s, i); }));
    t.add("black", o.metal.map(function (s) { return place(s, i); }));
    t.add("rubber", o.foot.map(function (s) { return place(s, i); }));
    t.add("steel", o.pin.map(function (s) { return place(s, i); }));
  });
  return { geo: t.build(), span: [-21, 21] };
}
