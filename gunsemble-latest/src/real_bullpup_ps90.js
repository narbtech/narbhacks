// Gunsemble realism pass, FN PS90 (2026-12-23). The featured PS90 was drawn on the Tavor: its body, an AR-15
// magazine hanging under the butt and a long rail on top. Redrawn after FN America's own side photo of the PS90
// Standard (fnamerica.wpenginepowered.com/wp-content/uploads/2016/09/PS90_Rotators_-1800x750.jpg, right side;
// shape only, no markings), its outline read off the photo's pixels at 0.386 mm a pixel (667 mm overall, FN's
// 26.25 in), bore axis at y 0:
// - the butt, x -229..-92, top 38.5, bottom -86, with a sling slot through its heel and a thin butt plate;
// - the receiver housing forward of it over the lower shell (parting line y -14), the magazine's bed at 16.5, a
//   grey band along its side (x 92..194, y -11..2.7) and the front block where the barrel comes out (194..234);
// - the lower shell from -94 to 237: the thumbhole (x -25..43, top -22, its floor rising from -66 to -41), the
//   grip between the openings, the trigger guard opening (x 98..154, y -21..-61) with the trigger and FN's rotary
//   safety disc at its back, the notch under the grip's front, the forend's underside at -43 and the handstop
//   down to -65; a raised rim round its outline and both openings, as moulded;
// - the magazine on top, x -74.6..193, y 15..38, translucent smoke with the rounds lying across it in two rows;
// - FN's rail on its tall mount, x 69..241, top 94.6, the mount's rear legs straddling the magazine;
// - a charging knob on each side at (187, -2).
// Widths are not on the photo: butt 52 mm, housing 48, magazine 45 (it holds the 40.5 mm cartridges across), lower
// shell 44 at the parting line and 31 across the grip and the bars.
// Build flag: the PS90's factory forend copy carries p.gsxPs90; hooks.py hands it to each call site in GSX_PS90.cur
// (body, butt plate, front block, lower shell, magazine) or calls the functions below (rail, knobs, trigger,
// safety, magazine catch), each with its own cache key.
var GSX_PS90 = {
  cur: null,
  rail: { x0: 69, x1: 241, top: 94.6 },
  optX: 175,
  // the lower shell's outline [x, y, corner radius], clockwise from its rear top corner
  shell: [[-94, -14, 6], [226, -14, 3], [236.5, -27, 4], [236, -36, 4], [232.5, -63.5, 4], [216.5, -65.5, 3], [214.5, -43, 2.5],
    [195, -43, 4], [189.5, -48, 2], [186, -68, 4], [178, -85, 8], [165, -96.5, 8], [150, -103.5, 6], [140, -105, 3], [112, -105, 3],
    [107, -101, 2.5], [105.5, -90, 1.5], [110.5, -74.5, 2], [104, -68.5, 2], [88, -68.5, 4], [80, -75.5, 4], [66, -87, 6], [48, -98, 8],
    [26, -104, 8], [0, -106, 6], [-21, -106, 4], [-27, -103, 2], [-31, -99.5, 2], [-40, -96, 6], [-60, -90.3, 8], [-80, -84, 8], [-94, -80, 5]],
  // the thumbhole, as read off the photo column by column
  thumb: [[-25.5, -46], [-24, -40], [-21, -33], [-18, -29.5], [-15, -26.2], [-12, -24.5], [-9, -23.2], [5, -22], [20, -22], [29, -22.5],
    [35, -24], [39, -26.5], [42, -31.5], [43.5, -36.5], [42, -41.5], [39, -46.5], [35, -50], [29, -53.5], [20, -57.5], [11, -61.8],
    [5, -64.5], [-2, -65.8], [-9, -66], [-12, -65.2], [-15, -64], [-18, -62], [-21, -58.5], [-24, -52]],
  // the trigger guard opening (its rear part shows the trigger housing inside, in shadow on the photo)
  guard: [[98.5, -21, 4], [128, -24.5, 6], [141, -26, 5], [148, -31.5, 4], [153, -38, 4], [154.5, -44, 4], [151, -53, 5], [144, -59, 5],
    [134, -61.5, 5], [122, -58.5, 4], [110, -53.5, 4], [101, -49, 4], [97.5, -36, 4]],
  // round pin heads on the butt and the lower shell (x, y)
  pinsButt: [[-215, 11], [-151, 17], [-180, -71], [-104, -60.5]],
  pinsShell: [[-40, -29], [62, -29], [178, -27], [226.5, -27.5], [-19, -82], [41, -76], [138, -81]]
};
// call a drawing function without letting an error take the whole rifle down (the hook wrapper does the same for
// the hooked builders); a failed part is a small hidden block
function gsxPs90Try(name, fn) {
  try { var o = fn(); if (o && o.length) return o; } catch (e) { if (typeof gsxRErr === "function") gsxRErr(name, e); }
  return new U().add("steel", X(0, 1, -1, 0, -0.5, 0.5)).build();
}
function gsxPs90On(o) { return !!(o && o.p && o.p.gsxPs90); }
// which top the rifle wears: FN's rail on its mount, or one of HB Industries' low mounts in its place
function gsxPs90Top(t) {
  var m = t && t.picks && t.picks.opticMount;
  return typeof m === "string" && m.indexOf("lg-hbi-ps90") === 0 ? "hbi" : "rail";
}
// optic and sight line: rail top, rear and front ends of what the optic can sit on
function gsxPs90Line(t) {
  if (gsxPs90Top(t) === "hbi") return GSX_PS90_HBI.line;
  var R = GSX_PS90.rail;
  return { top: R.top, x0: R.x0, x1: R.x1, optX: GSX_PS90.optX };
}
// where an optic (or the magnifier behind it) sits by default: on FN's rail as on the Tavor's (its own seat from the
// line's reference), kept on the rail; on HB Industries' mount centred on the footprint
function gsxPs90OptX(t, seat, span) {
  var L = gsxPs90Line(t), s0 = span ? span[0] : 0, s1 = span ? span[1] : 0;
  if (gsxPs90Top(t) === "hbi") return L.optX - (s0 + s1) / 2;
  return Math.max(L.x0 - s0, Math.min(L.x1 - s1, L.optX + (seat || 0)));
}
// is this assembly the PS90 (its forend part carries the flag)?
function gsxPs90Res(res) { return !!(res && res.parts && res.parts.some(function (p) { return p.slot === "forend" && p.product && p.product.p && p.product.p.gsxPs90; })); }
// the lower shell's outline with both openings, as one 2D distance (< 0 in the solid)
function gsxPs90Shell2D() {
  var P = GSX_PS90;
  if (P._s2) return P._s2;
  var q = function (pts) { return GSXS.fillet(pts.map(function (p) { return [p[0], p[1], p.length > 2 ? p[2] : 0]; })); };
  // one shape of three loops (the sign goes by crossings, so the two openings are holes); the extrude's functions
  // are baked on its grid
  // the thumbhole's points are read off the photo to the half millimetre: two rounds of corner cutting smooth them
  // (its inner wall showed the steps)
  var smooth = function (pts, n) {
    for (var k = 0; k < n; k++) {
      var o = [];
      for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; o.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); }
      pts = o;
    }
    return pts;
  };
  P._s2 = { all: GSXS.shape([q(P.shell), q(smooth(P.thumb, 2)), q(P.guard)], 0.3), tg: gsxShape(P.guard, 0, 0.3) };
  return P._s2;
}
// half width of the lower shell: 22 at the parting line, 15.5 across the grip and the bars, 17.5 at the handstop;
// a rim 1.1 mm proud round the outline and the openings (not along the parting line)
function gsxPs90ShellW(x, y) {
  var d = gsxPs90Shell2D().all.d(x, y);
  var base = 15.5 + 6.5 * gsxSm((y + 30) / 14);
  if (x > 192) base = Math.max(base, 15.5 + 2 * gsxSm((x - 192) / 12));
  var rim = 1.1 * gsxSm((9.5 + d) / 2.6) * (1 - gsxSm((y + 20) / 3));
  return base + rim;
}
// ---------------------------------------------------------------------------------------------------------- body
// the butt and the receiver housing, one moulding; its section is cut flat at the butt plate (x -223)
function gsxPs90ButtSec(g) {
  var S = GSXS;
  var o = gsxShape([[-229, 38.5, 9], [-92, 38.5, 2.5], [-92, 16.5, 1], [194, 16.5, 0], [194, -14, 0], [-92, -14, 1.5], [-92, -86, 6], [-229, -86, 7]], 0, 0.3);
  var u = function (x) { return gsxSm((x + 93.5) / 3); };
  var w = function (x, y) { return 24 + 2 * (1 - u(x)) + g; };
  var r = function (x, y) { return 3 + 6 * (1 - u(x)) + g; };
  return S.extrude(o, w, r);
}
function gsxPs90Body() {
  var S = GSXS, P = GSX_PS90;
  var s = S.inter(gsxPs90ButtSec(0), S.plane(-1, 0, 0, 223, [-223.5, -1e4, -1e4, 1e4, 1e4, 1e4]), 0.6);
  // the grey band on the housing's sides, 0.6 mm proud
  var band = gsxShape([[92, 2.7, 1.5], [194.5, 2.7, 0], [194.5, -11, 0], [92, -11, 1.5]], 0, 0.3);
  s = gsxRaise(s, gsxSides(S.extrude(band, 40, 0), 21), 0.6, 0.4);
  // the sling slot through the heel
  s = S.sub(s, 1.2, S.box(-211, -184, -77.5, -73.5, -40, 40, 1.6));
  var bandFn = function (x, y, z) { return Math.max(band.d(x, y) - 0.2, 21 - Math.abs(z)); };
  var Pt = gsxPart().split("gsxPs90Grey", "furniture", s, 1.1, { lip: 1.0 }, bandFn);
  var heads = [];
  P.pinsButt.forEach(function (p) { heads.push(Q(2.4, 25.7, 26.6, p[0], p[1], 16, 1.9)); });
  Pt.kit("steel", bt(heads.concat(heads.map(function (g) { return Ur(g.clone()); }))));
  return Pt.out();
}
// butt plate: the rear 6 mm of the butt's section, 0.35 proud, rubber with a fine stipple on its rear face
function gsxPs90Pad() {
  var S = GSXS;
  var s = S.inter(gsxPs90ButtSec(0.35), S.plane(1, 0, 0, -222.8, [-1e4, -1e4, -1e4, -222.3, 1e4, 1e4]), 0.5);
  var tex = function (x, y, z, nx) { return nx < -0.6 ? [1, 0, 0.8, 1] : null; };
  return gsxPart().sdf("rubber", s, 0.8, { lip: 1.0, tex: tex }).out();
}
// ---------------------------------------------------------------------------------------------- lower shell (grip)
function gsxPs90Grip() {
  var S = GSXS, P = GSX_PS90, s2 = gsxPs90Shell2D();
  var r = function (x, y) { return 2 + 3.5 * (1 - gsxSm((y + 24) / 8)); };
  var shell = S.extrude(s2.all, gsxPs90ShellW, r);
  // the trigger housing inside the guard opening: its front face round the opening's front, in shadow on the photo
  var web = S.sub(S.extrude(s2.tg, 9, 1.5), 0, S.cyl("z", -20, 20, 136, -42, 19.5, 0));
  shell = S.blend(1.2, shell, web);
  var Pt = gsxPart().sdf("furniture", shell, 1.0, { lip: 1.0 });
  var heads = [];
  P.pinsShell.forEach(function (p) {
    var zs = gsxPs90ShellW(p[0], p[1]) - 0.35;
    heads.push(Q(2.3, zs, zs + 0.85, p[0], p[1], 16, 1.8));
  });
  Pt.kit("steel", bt(heads.concat(heads.map(function (g) { return Ur(g.clone()); }))));
  return Pt.out();
}
// trigger: a curved polymer blade standing out of the housing at the back of the guard opening
function gsxPs90Trigger() {
  var S = GSXS;
  var o = gsxShape([[111, -23, 1.5], [117, -25.5, 2], [120.5, -32, 2.5], [119.5, -40, 3], [121.5, -47, 1.5], [118, -49.5, 1.5], [113.5, -44, 3], [112, -33, 3]], 0, 0.25);
  return gsxPart().sdf("polymer", S.extrude(o, 3.6, 1.4), 0.5, { lip: 1.0 }).out();
}
// FN's rotary safety: a ribbed disc under the trigger, turned by the trigger finger from either side
function gsxPs90Safety() {
  var S = GSXS;
  var d = S.cyl("y", -54.4, -51, 113, 0, 11.5, 0.9);
  var cuts = [];
  for (var k = 0; k < 36; k++) { var a = k / 36 * Math.PI * 2; cuts.push(S.cyl("y", -56, -49, 113 + 11.9 * Math.cos(a), 11.9 * Math.sin(a), 0.75, 0)); }
  d = S.sub.apply(null, [d, 0.2].concat(cuts));
  return gsxPart().sdf("polymer", d, 0.4, { lip: 1.0 }).out();
}
// ----------------------------------------------------------------------------------------------- front block (forend)
// the front of the receiver round the barrel, up to the magazine's top; the barrel comes out of a round hole
function gsxPs90Front() {
  var S = GSXS;
  var o = gsxShape([[194, 38.5, 0], [229, 38.5, 3], [233.5, 31, 3], [233.5, -12.5, 2.5], [194, -12.5, 0]], 0, 0.3);
  var s = S.inter(S.extrude(o, 24, 3.2), S.plane(-1, 0, 0, -194, [193.5, -1e4, -1e4, 1e4, 1e4, 1e4]), 0.5);
  s = S.sub(s, 1.0, S.cyl("x", 222, 240, 0, 0, 12.9, 0));
  return gsxPart().sdf("furniture", s, 0.9, { lip: 1.0 }).out();
}
// charging handles: a ringed knob on each side at the front of the receiver
function gsxPs90Ch() {
  var S = GSXS, x = 187, y = -2;
  var k = S.sub(S.cyl("z", 23.4, 28.8, x, y, 7.4, 1.4), 0.7, S.cyl("z", 27.3, 31, x, y, 4.3, 0));
  var both = S.union(k, { f: function (px, py, pz) { return k.f(px, py, -pz); }, b: [k.b[0], k.b[1], -k.b[5], k.b[3], k.b[4], -k.b[2]] });
  return gsxPart().sdf("steel", both, 0.45, { lip: 1.0 }).out();
}
// magazine catch: the block at the back of the magazine on the butt's front, with the catch tab on top
function gsxPs90MagRel() {
  var S = GSXS;
  var b = S.box(-92.5, -75, 15.5, 36, -22, 22, 2.2);
  b = S.blend(1, b, S.box(-86, -76, 33, 38.6, -15, 15, 1.4));
  b = S.sub(b, 0.5, S.box(-84, -78, 36.6, 40, -16, 16, 0));
  return gsxPart().sdf("furniture", b, 0.6, { lip: 1.0 }).out();
}
// ------------------------------------------------------------------------------------------------------ magazine
// one 5.7x28 round lying across the magazine: case head on the right (+z), bullet to the left; [case, bullet]
function gsxPs90Round(x, y) {
  var m = new ut().makeRotationY(Math.PI / 2).setPosition(x, y, 20.2);
  var c = fe([[0, 0], [0, 3.55], [0.3, 3.95], [0.9, 3.95], [1.2, 3.25], [1.8, 3.25], [2.2, 3.93], [21.6, 3.75], [23.4, 3.18], [28.9, 3.18], [28.9, 0]], 0, 0, 12);
  var b = fe([[28.6, 0], [28.6, 2.86], [31.5, 2.86], [35, 2.4], [38, 1.5], [40, 0.6], [40.4, 0]], 0, 0, 12);
  return [Px(c, m), Px(b, m)];
}
function gsxPs90Mag(rounds) {
  var S = GSXS, x0 = -74.6, x1 = 193, hw = 22.5;
  var body = S.box(x0, x1, 15, 38, -hw, hw, 3.2);
  var Pt = gsxPart().sdf("gsxPs90Mag", body, 0.9);   // lighter smoke than the Lancer's: FN's photo shows the background through it
  // end pieces: the catch notch at the back, the cap at the front
  Pt.kit("polymer", z(x0 + 0.4, x0 + 4.5, 15.6, 37.4, -hw + 0.6, hw - 0.6, 1.6), z(x1 - 6, x1 - 0.4, 15.6, 37.4, -hw + 0.6, hw - 0.6, 1.6));
  // the rounds in two staggered rows from the feed end at the back, then the follower
  var n = Math.max(0, Math.min(rounds || 30, 50)), br = [], cu = [], last = x0 + 8;
  for (var k = 0; k < n; k++) {
    var row = k % 2, i = (k - row) / 2, x = x0 + 8.6 + i * 7.95 + row * 3.98, y = row ? 30.2 : 23.3;
    var c = gsxPs90Round(x, y); br.push(c[0]); cu.push(c[1]); last = x;
  }
  if (br.length) Pt.kit("brass", bt(br)).kit("copper", bt(cu));
  Pt.kit("polymer", z(last + 4.4, last + 11, 17, 36, -hw + 2.2, hw - 2.2, 1.2));
  return Pt.out();
}
// --------------------------------------------------------------------------------------------------- rail / mount
// FN's MIL-STD 1913 rail on its mount: a bridge over the magazine, the rear legs straddling it down to the housing,
// the front leg on the front block; a ringed boss on each side of the front leg
function gsxPs90Rail() {
  var S = GSXS, R = GSX_PS90.rail;
  var o = gsxShape([[70.5, 88.6, 1.5], [239.5, 88.6, 1.5], [239.5, 58, 4], [233.5, 38.5, 0], [194, 38.5, 0], [194, 42.8, 2], [113, 58, 5],
    [113, 5, 2], [93, 5, 2], [72.5, 80, 3]], 0, 0.3);
  var s = S.extrude(o, 25.5, 2.2);
  // the legs leave room for the magazine (45 mm) and the beam narrows to 32 mm over it
  s = S.sub(s, 0.8, S.box(60, 160, -10, 39.4, -23, 23, 0), S.box(118, 236, 41, 100, 16, 40, 0), S.box(118, 236, 41, 100, -40, -16, 0));
  // a window through the rear legs
  s = S.sub(s, 0.8, S.extrude(gsxShape([[88, 82, 2], [106, 82, 2], [106, 74, 2], [86.5, 74, 2]], 0, 0.3), 40, 0));
  var boss = S.sub(S.cyl("z", -18.5, 18.5, 206, 69, 9, 1), 0.6, S.cyl("z", -20, 20, 206, 69, 5.2, 0));
  s = S.blend(1, s, boss);
  return gsxPart().sdf("metal", s, 0.8, { lip: 1.0 }).kit("metal", Gr(R.x0, R.x1, R.top, { phase: rn.RAIL_PHASE, neck: 7 })).out();
}
// HB Industries' low mount (seen fitted on a P90 in Bauer Precision's listing, shape only): FN's rail and its tall
// mount come off and a low billet bridge takes their place on the same interface. It runs just over the magazine,
// its rear legs straddle it like the factory mount's, and the optic sits at its front end over the front block.
var GSX_PS90_HBI = { line: { top: 49.5, x0: 188, x1: 236, optX: 211 } };
function gsxPs90Hbi() {
  var S = GSXS, L = GSX_PS90_HBI.line;
  var o = gsxShape([[94, 47.5, 2.5], [236, 47.5, 2], [236, 41, 2], [233.5, 38.5, 0], [194, 38.5, 0], [194, 40.2, 1], [119, 40.2, 3],
    [121, 5, 2], [101, 5, 2], [90, 43, 3]], 0, 0.3);
  var s = S.extrude(o, 25.5, 2);
  s = S.sub(s, 0.8, S.box(80, 160, -10, 39.4, -23, 23, 0), S.box(121, 240, 39.9, 60, 14, 40, 0), S.box(121, 240, 39.9, 60, -40, -14, 0));
  // the footprint pad for the optic
  s = S.blend(0.8, s, S.box(L.x0 + 1, L.x1 - 1, 46, L.top, -11.5, 11.5, 0.8));
  return gsxPart().sdf("metal", s, 0.7, { lip: 1.0 }).out();
}
// the barrel as it shows ahead of the front block: a 21 mm cylinder (photo) with a 25 mm collar at the block, on
// the bullpup's barrel (whose tube is a slim 5.56 profile)
function gsxPs90Barrel(o) {
  if (!Array.isArray(o)) return o;
  var add = bt([le(10.5, 232, 377.5, 0, 0, 32), le(12.5, 232, 246, 0, 0, 32)]);
  var hit = false, out = o.map(function (it) {
    if (it.mat !== "metal" || hit) return it;
    hit = true; return Object.assign({}, it, { geo: gsxMergeGeos([it.geo, add]) });
  });
  if (!hit) out.push({ geo: add, mat: "metal" });
  return out;
}
function gsxPs90TopPart(t) { return gsxPs90Top(t) === "hbi" ? gsxPs90Hbi() : gsxPs90Rail(); }
