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
  var tex = function (x, y, z) { return Math.max(Math.max(-57.5 - x, x + 8.5), Math.max(-84 - y, y + 26), 14.7 - Math.abs(z)); };
  var grip = D1t();
  return gsxPart().split("furnitureCheck", "furniture", lower, 0.95, null, tex)
    .kit("furniture", grip[0]).kit("rubber", grip.slice(1))
    .out();
}
