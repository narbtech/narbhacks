// Gunsemble photoreal pass, GLOCK pistols (Dominic, 12-29: "this is not accurate at all to the actual glock 19 ...
// every detail should show that is on the gun"). The striker platform's slide and frame (real_pistol_slide.js,
// real_pistol.js) were traced from one photograph of a G17 Gen5 and drew every generation alike. This file draws
// GLOCK's own factory parts on GLOCK's catalog guns, from GLOCK's pictures (us.glock.com and its file hosts, read
// 2026-12-29): the dimensioned left-side photographs of the G19 Gen5 FS, the G19 Gen4 and the G19 (Gen3), the G19 V's
// right side, and the Gen5 instructions for use (06-26: nomenclature photograph, exploded drawing). The model, country
// and calibre lettering is engraved by real_pistol_glock_mark.js; GLOCK's logo, serial numbers and proof marks are not drawn.
// Measured on the G19 Gen5 FS photograph (2.845 px/mm from its 174 mm slide, 185 mm length and 128 mm height; the
// platform's frame lies on it within about 1 mm): seven rear grooves 3.2 mm wide at a 5.0 mm pitch, centred from 41.5
// mm down to 11.5 mm ahead of the slide's rear face; seven front grooves the same, centred from 14.1 mm to 44.1 mm
// behind the nose; the nose's top edge rounded over about 4.6 mm. On the G19 (Gen3) photograph the finger grooves' humps
// stand about 2.5 mm proud at 29 mm and 47 mm down the front strap.
// Generations (GLOCK's pages and manual): Gen5 dropped the finger grooves and the locking block pin and brought the
// flared magazine well, the ambidextrous slide stop lever, the bevelled nose and (US models) front serrations (not the
// G19X: its photograph shows the rear grooves only); Gen4 has
// the finger grooves, the RTF texture, the enlarged reversible magazine catch and modular back straps; Gen3 the finger
// grooves, the small catch and the earlier texture: stippled sides, chequered straps.
var GSX_GK = {
  ser: { w: 3.2, p: 5.0, n: 7, rear: 41.5, front: 14.1, y0: -10.2, y1: 8.7, d: 0.85 },
  nose5: { r: 4.6, side: 6.6, ang: 17 },     // Gen5: top edge rounded r 4.6, the flats running in 17 degrees over the last 6.6 mm
  nose: { r: 1.5 },                          // Gen3 and Gen4: a square nose with its edges broken
  port: { x0: 73, x1: 105, y: -1.5, r: 2.0, over: -2.5 },
  fingers: [29.5, 47.5], fingerW: 5.8, fingerH: 3.5,
  catch3: [2.5, 4.0, 0.5]                    // Gen3's small catch: half height, half length, how far it stands out
};
function gsxGkSmax(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; }
// the generation a catalog GLOCK is drawn as: Gen6 and the V models as Gen5 for now, the SF and the G26 and G27 (Gen3
// in the catalog) as Gen3; 0 for anything else
function gsxGkGen(id) {
  if (!id || !/^glock-\d/.test(id)) return 0;
  var m = /gen(\d)/.exec(id); if (m) return Math.min(5, Math.max(3, +m[1]));
  if (/^glock-2[67]$/.test(id) || /-sf$/.test(id)) return 3;
  return 5;
}
function gsxGkSlim(t) { try { var f = pT(t); return !!(f && f.p && f.p.slim); } catch (e) { return true; } }
function gsxGkFacFrame(t) { try { var f = pT(t); return !!(f && /^(pf-fr-|gx-fr-)/.test(f.id)); } catch (e) { return false; } }
// the frame's cache tag (hooks.py puts it in the base app's frame key and passes it to gsxPistolFrame as t.gk)
function gsxGkTag(t) {
  var g = gsxGkGen(t && t.firearmId);
  // not a GLOCK: an S&W M&P M2.0 on its factory frame gets "mp/" (real_pistol_mp.js)
  if (!g) return typeof gsxMpTag === "function" ? gsxMpTag(t) : "";
  return gsxGkFacFrame(t) && !gsxGkSlim(t) ? "gk" + g + "/" : "";
}
function gsxGkTry(k, fn) { try { return fn(); } catch (e) { gsxRErr("gsxGk " + k, e); return null; } }
// ---- the slide: the flats and the top bevels of the platform's section, the generation's nose, seven grooves at the
// rear (and seven at the front from Gen5), the ejection port over the top to the centre line, the extractor's seat,
// the rear sight's dovetail, the cover plate's pocket in the rear face, the optic cut on MOS slides; underneath, the
// channel over the frame, the barrel's room and the striker's channel, and the recoil spring's ring under the nose
function gsxGkSlide(L, gen, optic, fs) {
  var S = GSXS, P = GSX_PS, G = GSX_GK, hw = P.hw, top = P.top, bot = P.bot, g5 = gen >= 5, sm = gsxGkSmax;
  var sec = gsxShape([[-hw, bot, 0.45], [hw, bot, 0.45], [hw, P.bevY, 0.7], [P.bevZ, top, 1.1], [-P.bevZ, top, 1.1], [-hw, P.bevY, 0.7]], 0, 0.2);
  var nr = g5 ? G.nose5.r : G.nose.r;
  var side = gsxShape([[0, bot - 0.6, 0.4], [L, bot - 0.6, 0.6], [L, top, nr], [0, top, 0.6]], 0, 0.2);
  var ta = G.nose5.ang * Math.PI / 180, tx = L - G.nose5.side, ts = Math.sin(ta), tc = Math.cos(ta);
  var body = { f: function (x, y, z) {
    var f = sm(sec.d(z, y), side.d(x, y), 0.6);
    if (g5) f = sm(f, (x - tx) * ts + (Math.abs(z) - hw) * tc, 1.4);
    return f;
  }, b: [-0.6, bot - 0.8, -hw - 0.6, L + 0.6, top + 0.6, hw + 0.6] };
  // the recoil spring's ring under the nose, inside the frame's dust cover when assembled
  var cs = gsxShape([[-P.chinZ, P.chinY, 3.4], [P.chinZ, P.chinY, 3.4], [P.chinZ, bot + 1.2, 0], [-P.chinZ, bot + 1.2, 0]], 0, 0.2);
  var c0 = L - 9.5, c1 = L - (g5 ? 1.1 : 0.6);
  var chin = { f: function (x, y, z) { return sm(cs.d(z, y), Math.max(c0 - x, x - c1), 0.5); }, b: [c0 - 0.5, P.chinY - 0.5, -P.chinZ - 0.5, c1 + 0.5, bot + 1.7, P.chinZ + 0.5] };
  var a = S.blend(0.7, body, chin);
  var cuts = [], soft = [];
  // underneath: the channel over the frame from the breech block forward, the barrel's room ahead of the breech face
  // (the step at the breech face slants back to the walls: a face square to the flats, 3.5 mm inside them, would be
  // seen edge-on in side views and draw a dotted line through the wall)
  var rm = S.box(70, c0, -22, 7.3, -9.2, 9.2, 1.2);
  cuts.push(S.box(4, c0, -22, -6.2, -9.2, 9.2, 0.5), { f: function (x, y, z) { return Math.max(rm.f(x, y, z), 72 + 0.45 * Math.abs(z) - x); }, b: rm.b });
  cuts.push(S.cyl("x", -2, 66, 0.8, 0, 3.3, 0), S.cyl("x", L - 14, L + 6, 0, 0, 7.5, 0), S.cyl("x", L - 12, L + 4, Ds.SPRING_Y, 0, 2.95, 0));
  // the rear face's pocket for the cover plate, the rear sight's dovetail, the optic cut
  cuts.push(S.box(-1, 1.75, -13, 5.75, -8.95, 8.95, 0.3), S.box(7, 14.2, 8.6, 13, -14, 14, 0));
  if (optic) cuts.push(S.box(Ds.DECK_X0, Ds.DECK_X1, Ds.DECK_Y, 13, -14, 14, 0.3));
  // the ejection port: through the right wall above its lower edge and over the top to just past the centre line
  var po = G.port, ps = gsxShape([[po.x0, po.y, po.r], [po.x1, po.y, po.r], [po.x1, 30, 0], [po.x0, 30, 0]], 0, 0.2);
  cuts.push({ f: function (x, y, z) { return Math.max(ps.d(x, y), po.over - z); }, b: [po.x0 - 1, po.y - 1, po.over - 1, po.x1 + 1, 14, hw + 2] });
  // the extractor's seat in the right flat
  cuts.push(S.box(51.6, 73.4, -3.1, 1.45, hw - 1.1, hw + 1, 0.25));
  // serrations: flat-bottomed grooves on both flats, running out into the top bevels
  var R = G.ser, gr = function (c) { [1, -1].forEach(function (s) { soft.push(s > 0 ? S.box(c - R.w / 2, c + R.w / 2, R.y0, R.y1, hw - R.d, hw + 3, 0.3) : S.box(c - R.w / 2, c + R.w / 2, R.y0, R.y1, -hw - 3, -hw + R.d, 0.3)); }); };
  var k;
  for (k = 0; k < R.n; k++) gr(R.rear - k * R.p);
  if (fs) for (k = 0; k < R.n; k++) gr(L - R.front - k * R.p);
  var out = S.sub.apply(null, [S.sub.apply(null, [a, 0.4].concat(cuts)), 0.25].concat(soft));
  return gsxPart().sdf("slide", out, 0.34, { lip: 1.0 }).out();
}
// the extractor: a bar let flush into the right flat, its claw at the port's rear edge; nitrided black like the slide
function gsxGkExtractor() {
  var hw = GSX_PS.hw;
  return new U().add("slide", z(51.9, 73.1, -2.85, 1.25, hw - 1.0, hw - 0.07, 0.35), X(70.5, 73.6, -2.7, 1.25, 10.5, hw - 0.9)).build();
}
// frame pins: trigger pin and the polymer trigger housing pin; the locking block pin only before Gen5
function gsxGkPins(gen) {
  var P = GSX_PS, b = new U(), list = [[P.pinT, 2.0, P.fwB - 0.35, "steel"], [P.pinH, 2.0, P.fwB - 0.9, "polymer"]];
  if (gen < 5) list.push([P.pinL, 1.45, P.fwB - 1.3, "steel"]);
  list.forEach(function (n) {
    var r = n[1], h = n[2];
    b.add(n[3], gsxTurnZ([[-h, 0], [-h, r - 0.3], [-h + 0.3, r], [h - 0.3, r], [h, r - 0.3], [h, 0]], n[0][0], n[0][1], 18));
  });
  return b.build();
}
// Gen5's ambidextrous slide stop lever: the platform's lever on the left and its ridged pad on the right
function gsxGkStop(style) {
  var base = gsxPistolStop(style), S = GSX_PSTOP[style] || GSX_PSTOP.std, P = GSX_PS, w = P.fwB, x0 = S[0], x1 = S[1], y0 = S[2], y1 = P.fTop - 0.2, pr = S[3];
  var b = new U();
  b.add("steel", q(N([[x0, y0, 1.5], [x1, y0, 1.2], [x1 + 0.4, y1, 0.8], [x0 + 1.2, y1, 0.8]], 1), w - 0.3, w + pr, 0.5, 2));
  var n = Math.max(3, Math.round((y1 - y0 - 1.6) / 1.75)), st = (y1 - y0 - 2.0) / n;
  for (var k = 0; k < n; k++) { var y = y0 + 1.0 + st * (k + 0.5); b.add("steel", z(x0 + 1.3, x1 - 1.0, y - 0.42, y + 0.42, w + pr - 0.2, w + pr + 0.42, 0.2)); }
  return (base || []).concat(b.build());
}
// Gen3's small magazine catch: the platform's catch drawn at Gen3's size, then put back
function gsxGkCatch3() {
  var C = GSX_PCATCH.std, keep = C.slice();
  GSX_PCATCH.std = GSX_GK.catch3.slice();
  try { return gsxPistolCatch("std", 9.64); } finally { GSX_PCATCH.std = keep; }
}
// after the platform has assembled a GLOCK: its own slide, extractor, pins, slide stop and catch, where the build
// carries the factory parts (the frame's generation is drawn by gsxPistolFrame through the tag above)
function gsxGkPost(res, t) {
  var gen = gsxGkGen(t && t.firearmId);
  if (!gen || !res || !res.parts || gsxGkSlim(t)) return;
  var P = res.parts, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var cache = function (k, fn) { return H("pistol/gk/" + k, function () { return gsxGkTry(k, fn); }); };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var sl = Ko(t, "slide"), slp = sl && sl.p;
  if (slp && slp.style === "standard" && slp.mat !== "stainless" && /^(pf-sl-|ff-)/.test(sl.id)) {
    var p = by("slide"), L = null;
    if (p && p.geo) p.geo.forEach(function (it) { it.geo.computeBoundingBox(); L = L == null ? it.geo.boundingBox.max.x : Math.max(L, it.geo.boundingBox.max.x); });
    if (L != null) {
      L = Math.round(L * 10) / 10;
      // front serrations on Gen5 and later but the G19X; the model, country and calibre engraved on the left flat
      var id = t.firearmId, fs = gen >= 5 && !/^glock-19x/.test(id), mk = gsxGkMarkText(id);
      if (mk) mk.gen = gen;
      put("slide", cache("slide/" + gen + (fs ? "f" : "") + "/" + L + "/" + !!slp.optic + "/" + (mk ? [mk.model, mk.suf, mk.cal].join(" ") : ""), function () {
        return gsxGkSlide(L, gen, !!slp.optic, fs).concat(mk ? gsxGkTry("marks", function () { return gsxGkMarks(L, mk, fs); }) || [] : []);
      }));
      put("extractor", cache("extractor", gsxGkExtractor));
    }
  }
  if (!gsxGkFacFrame(t)) return;
  put("frame-pins", cache("pins/" + (gen < 5 ? 3 : 2), function () { return gsxGkPins(gen); }));
  var ctl = Ko(t, "controls");
  if (!ctl && gen >= 5) put("slide-stop", cache("stop5", function () { return gsxGkStop("std"); }));
  if (!ctl && gen === 3) put("mag-catch", cache("catch3", gsxGkCatch3));
  // GLOCK's factory levers and pins are blackened steel, not bare: the slide stop, the slide lock and the steel pins
  // (an aftermarket lever from the controls slot keeps its own finish)
  var blk = function (k) { var p = by(k); if (!p || !p.geo) return; var g0 = p.geo; p.geo = H("pistol/gk/black/" + k + "/" + ((g0[0] && g0[0].geo && g0[0].geo.uuid) || "x"), function () {
    return g0.map(function (it) { return it.mat === "steel" ? Object.assign({}, it, { mat: "black" }) : it; }); }); };
  if (!ctl) blk("slide-stop");
  blk("slide-lock"); blk("frame-pins");
  // GLOCK's own barrels are black too (nDLC on Gen5, Tenifer or Melonite before), not bare steel: the hood shows in the port
  var bbl = Ko(t, "barrel"); if (!bbl || /^pf-bbl-/.test(bbl.id)) blk("barrel");
  // the frame's top edges inside the slide, so the hairline gap under the slide shows dark polymer as on the real gun
  // (the platform's frame stops at the gap, and the top cartridge, the housing rails, the locking block and the recoil spring showed through it)
  var fr = by("frame");
  if (fr && fr.geo) {
    var fx1 = -1e9, g1 = fr.geo; g1.forEach(function (it) { it.geo.computeBoundingBox(); fx1 = Math.max(fx1, it.geo.boundingBox.max.x); });
    fr.geo = H("pistol/gk/ridge/" + ((g1[0] && g1[0].geo && g1[0].geo.uuid) || "x"), function () { return g1.concat(gsxGkTry("ridges", function () { return gsxGkRidges(4.3, fx1 - 9.8); }) || []); });
  }
}
// the frame's two top edges, 0.5 mm thick, rising 0.6 mm into the slide's channel (inside its walls at 9.2 mm from the centre)
function gsxGkRidges(x0, x1) {
  var P = GSX_PS, b = new U();
  [-1, 1].forEach(function (s) { b.add("frame", z(x0, x1, P.bot - 0.75, P.bot + 0.6, s < 0 ? -9.0 : 8.5, s < 0 ? -8.5 : 9.0, 0.2)); });
  return b.build();
}
