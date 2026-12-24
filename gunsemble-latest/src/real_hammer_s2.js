// Gunsemble photoreal pass, hammer-fired pistol: the CZ Shadow 2 OR (featured build "s2or"), 2026-12-24. Drawn after
// CZ's own right- and left-side product photos of the Shadow 2 OR (czfirearms.com; shape and proportions only: no
// lettering, serial, proof marks, logos, the grips' CZ SHADOW and 2, or the base pad's PLUS 2 drawn). A CZ 75 at
// heart, so the slide rides inside the frame, but longer and heavier than the SP-01 the platform's steel frame is
// drawn to: a 199 mm slide over a 4.89 in barrel, cut with eight rear serrations leaning 9 degrees and eight deep
// front ones leaning 35 degrees toward the muzzle; a steel frame whose dust cover runs to the slide's nose with a
// one-slot rail under it; a big squared guard, serrated in front and undercut behind; a long grip raked about 16
// degrees, checkered on the front strap and serrated on the backstrap, under a long beavertail; thin blue aluminum
// panels, checkered, stepped along their rear edge, held by one screw each; the long thumb safety on both sides, the
// slide stop on the left, an extended magazine button on the left; a curved bright trigger; the tall flared base pad.
// Photo scale (800 px views of the cropped photos): x = (px - 66) / 3.57 from CZ's 8.53 in overall length; heights
// y = 12.6 - (py - 33) / 3.65 (the camera is turned about 12 degrees toward the muzzle, which shortens lengths a
// little against heights; the slide's top lies on the platform's 12.6, the photo's bore sits 1.7 mm higher in the
// slide and the barrel stays on the platform's bore line). The left photo is mirrored and levelled 0.45 degrees.
// J5 answers GSX_S2.len while a Shadow 2 builds; hooks.py sets GSX_S2ON from the frame copy's p.gsxS2.
var GSX_S2 = {
  len: 198.5,                 // slide length (the platform's service slide is 190)
  wallY: -3.2, step: -2.6,    // the frame walls' top along the slide; the slide's ledge just over them
  front: 194.2,               // the dust cover's front face; the slide's nose stands 4.3 mm ahead of it
  dc: -20.6, railY: -30.2, railX0: 121.5, railX1: 194.0, slot: [153.4, 159.1],
  guardFront: 113.2, frontX: 186, frontDx: 11.5,   // d8e puts the sight at J5 - 24 (174.5); the dovetail is at 186
  hw: 11.7, wGrip: 13.4, wGuard: 5.0, chan: 10.45,
  trigPin: [75.0, -22.1], ctrlPin: [18.5, -12.7], stopPin: [71.5, -12.2], screw: [2.0, -75.4],
  // frame side outline, traced off the right photo's silhouette: the walls' top, the nose, the dust cover's lower
  // edge, the guard, the undercut, the front strap, the grip's foot (the pad covers the magazine below it), the
  // backstrap, the web under the beavertail, the beavertail and the frame's rear walls by the hammer
  outer: [[-1.0, -3.2, 0.6], [194.2, -3.2, 1.0], [194.6, -12.0, 0], [194.2, -18.5, 0], [193.0, -20.6, 1.0], [124.5, -20.6, 2.5],
    [121.0, -26.5, 3], [117.2, -31.8, 3], [114.3, -35.6, 3], [113.2, -40.0, 3], [113.2, -58.2, 2], [111.6, -61.2, 2.5], [108.0, -64.4, 3],
    [103.4, -66.0, 3], [92.5, -66.3, 5], [83.1, -65.9, 6], [72.6, -63.5, 6], [65.3, -59.9, 3], [60.2, -59.0, 2.5], [55.5, -61.4, 3],
    [53.1, -65.5, 4], [40.3, -110.5, 15], [39.6, -116.5, 6], [40.0, -124.4, 0.8], [-4.7, -124.8, 0.8], [-11.0, -124.0, 2.5],
    [-14.8, -121.2, 3], [-16.1, -117.0, 4], [-16.3, -110.0, 8], [-4.0, -65.3, 15], [-0.6, -60.0, 10], [3.6, -53.0, 10], [7.3, -46.9, 6],
    [8.7, -41.0, 5], [8.3, -36.3, 4], [6.4, -32.0, 3], [3.5, -28.6, 3], [0.4, -26.9, 2], [-7.3, -26.4, 3], [-11.2, -25.5, 3],
    [-14.5, -24.0, 2], [-16.9, -22.1, 1.5], [-17.7, -20.6, 1.0], [-17.0, -19.3, 1.0], [-12.0, -19.9, 3], [-7.4, -21.0, 3],
    [-4.4, -19.6, 2.5], [-1.9, -16.9, 2], [-1.0, -13.8, 1.5]],
  // the trigger opening (traced; its top behind the trigger read off the frame's line)
  hole: [[76.0, -31.6, 1.5], [92.5, -29.2, 4], [98.7, -29.8, 3], [103.7, -33.5, 3], [106.6, -39.5, 4], [107.2, -45.0, 3],
    [107.2, -56.8, 3], [105.4, -60.7, 2.5], [102.5, -62.4, 2.5], [84.4, -62.1, 5], [75.3, -60.4, 5], [69.6, -56.6, 4],
    [66.4, -50.5, 5], [65.2, -44.0, 5], [66.8, -39.6, 4], [70.7, -34.4, 3]],
  // the blue panel (traced off the photo by its colour): flat top, the web's curve, the long rear edge, square foot
  panel: [[44.6, -28.8, 1.5], [28.8, -27.9, 3], [21.4, -31.0, 6], [16.2, -33.6, 3], [12.6, -36.4, 2], [11.6, -41.5, 6], [9.0, -48.0, 10],
    [4.6, -55.0, 12], [-0.3, -63.0, 15], [-3.9, -69.8, 15], [-6.5, -78.5, 20], [-10.1, -92.1, 20], [-13.9, -105.0, 15], [-14.8, -113.3, 8],
    [-14.4, -119.2, 4], [-12.0, -123.4, 3], [-8.8, -124.4, 1.5], [21.7, -125.6, 1.5], [21.1, -120.5, 3], [21.5, -110.8, 4]],
  // its rear edge, for the milled steps along it
  rear: [[16.2, -33.6], [12.6, -36.4], [11.6, -41.5], [9.0, -48.0], [4.6, -55.0], [-0.3, -63.0], [-3.9, -69.8], [-6.5, -78.5],
    [-10.1, -92.1], [-13.9, -105.0], [-14.8, -113.3], [-14.4, -119.2], [-12.0, -123.4]],
  // the base pad (traced): a tall flared block, its rear face raked, the bottom slightly rounded
  pad: [[-4.6, -124.5, 0.5], [40.0, -124.5, 0.5], [40.2, -140.6, 2.5], [38.2, -143.8, 2], [32.8, -145.6, 4], [20.8, -146.1, 10],
    [-8.0, -144.1, 2.5], [-10.9, -142.3, 1.5], [-11.5, -140.9, 1], [-11.4, -135.7, 3], [-10.0, -131.5, 4], [-9.4, -127.7, 2], [-7.9, -125.3, 1]]
};
var GSX_S2ON = 0;
function gsxS2Try(name, fn) { return gsxPs90Try("s2-" + name, fn); }
// distance from (x, y) to the polyline L
function gsxS2Poly(L, x, y) {
  var d = 1e9;
  for (var i = 0; i + 1 < L.length; i++) d = Math.min(d, gsxP09Seg(x, y, [L[i][0], L[i][1], L[i + 1][0], L[i + 1][1]]));
  return d;
}
// front strap line (traced) and backstrap line, for the checkering along them
function gsxS2FrontX(y) { return 40.3 + 0.2844 * (y + 110.5); }
function gsxS2BackX(y) { return -16.3 + 0.2746 * (y + 110.0); }
// ---- frame
function gsxS2Frame() {
  var S = GSXS, F = GSX_S2, dc = F.dc, RY = F.railY;
  var sh = S.shape([S.fillet(F.outer), S.fillet(F.hole)], 0.3);
  // half width: walls and dust cover 11.7; the grip 13.4 under the panels; the beavertail narrowing to 9.4 at its
  // spur; the guard 5. The changes run over 8-16 mm (a steeper one drew specks at the opening's corners)
  var w = function (x, y) {
    var up = gsxSs(-38, -29, y), grip = 1 - gsxSs(56, 64, x);
    var xa = gsxLerp(52, 62, gsxSs(-64, -48, y)), gripL = 1 - gsxSs(xa, xa + 16, x);
    var tang = gsxLerp(F.hw, gsxLerp(11.3, 9.4, gsxSs(-4, -16, x)), gsxSs(1, -4, x));
    // (the step from the walls to the wider lower frame is a crisp crease on CZ's photo at y -21.6, from the grip to
    // over the trigger; spread over 11 mm it drew a soft blotch)
    var top = gsxLerp(tang, F.wGrip, (1 - gsxSs(70, 78, x)) * gsxSs(-20.6, -23.0, y) * gsxSs(-14, -4, x));
    var lo = gsxLerp(F.wGuard, F.wGrip, gripL);
    return gsxLerp(lo, top, up);
  };
  // edge rounding: crisp along the slide, round straps on the grip (squarer at its foot, where the pad meets it),
  // the guard 2.2
  var r = function (x, y) {
    var up = gsxSs(-37, -31, y), grip = 1 - gsxSs(56, 63, x);
    var top = gsxLerp(0.6, gsxLerp(1.2, 4.0, grip * gsxSs(-22, -33, y)), gsxSs(-3.6, -7, y));
    var g = gsxLerp(4.2, 1.6, gsxSs(-118, -123.5, y));
    return gsxLerp(gsxLerp(2.2, g, grip), top, up);
  };
  var body = S.extrude(sh, w, r);
  // the rail under the dust cover: a neck, the dovetail's bevels out to 22 mm, the flat face at railY; its rear end
  // raked, its front flush with the dust cover's face
  var RS = gsxShape([[-2, dc + 0.9], [10.2, dc + 0.9], [10.2, dc - 0.6, 0.2], [11.0, -23.8, 0.3], [11.0, -25.0, 0.3], [9.0, RY, 0.4], [-2, RY]], 0, 0.2);
  var x0 = F.railX0, x1 = F.railX1;
  var rail = {
    f: function (x, y, z) {
      var d = RS.d(Math.abs(z), y), q = Math.max(x0 + 3 - 0.3 * (y - RY) - x, x - x1);
      return q > 0 && d > 0 ? Math.sqrt(d * d + q * q) : Math.max(d, q);
    },
    b: [x0 - 1, RY - 1, -11.6, x1 + 0.5, dc + 1.5, 11.6]
  };
  var frame = S.blend(1.0, body, rail);
  var cuts = [];
  cuts.push(S.box(-4, F.len + 4, -16.2, 20, -F.chan, F.chan, 0.4));               // the slide's channel
  cuts.push(S.box(-26, 17, -29, 20, -3.7, 3.7, 0.5));                              // the hammer's slot between the ears
  cuts.push(S.box(74.5, 91.5, -33, -15, -3.8, 3.8, 0.5));                          // the slot the trigger hangs through
  [[fn.HAMMER_PIVOT, 1.75], [F.trigPin, 1.65], [F.ctrlPin, 2.25]].forEach(function (p) { cuts.push(S.cyl("z", -20, 20, p[0][0], p[0][1], p[1])); });
  cuts.push(S.cyl("z", -20, 20, F.stopPin[0], F.stopPin[1], 2.0));
  // the slide stop pin's oval pocket on the right
  cuts.push({ f: function (x, y, z) { var dx = Math.max(Math.abs(x - 72.2) - 4.9, 0), dy = y + 12.0; return Math.max(Math.hypot(dx, dy) - 2.9, F.hw - 0.6 - z); }, b: [63, -16, F.hw - 1, 81, -8, F.hw + 2] });
  cuts.push(S.box(F.slot[0], F.slot[1], RY - 2, RY + 2.8, -12, 12, 0.3));        // the rail's slot
  // the magazine's well, raked with the platform's magazine (as on the P-09)
  // (half 10.6: the magazine is 20 mm wide; the P-09's 12.6 opened the Shadow 2's thinner walls above the panels)
  cuts.push(S.rotZ(S.box(23.25 - 16.6, 23.25 + 16.6, -153, -9, -10.6, 10.6, 1.0), -12.16, 23.25, -73));
  frame = S.sub(frame, 0.4, ...cuts);
  // texture: checkering on the front strap and the frame's sides in front of the panels; the backstrap serrated
  // (checkering, finer); the guard's front face cut with ribs across it
  var tex = function (x, y, z, nx, ny, nz) {
    if (y > -40) return null;
    if (x > 110 && y < -40.5 && y > -58.5) return nx > 0.6 ? [3, 10, 1.25, Math.min(1, (y + 58.5) / 0.8, (-40.5 - y) / 0.8)] : null;
    if (y > -66.5 || y < -113) return null;
    var e = Math.min((y + 113) / 1.2, (-66.5 - y) / 1.2, 1);
    var xf = gsxS2FrontX(y), xb = gsxS2BackX(y), xp = 21.5 + 0.287 * (y + 110.8);   // xp: the panel's front edge
    if (x > xp + 2.5) {
      if (Math.abs(nz) > 0.6) return [2, 1.29, 1.5, e * Math.min(1, (x - xp - 2.5) / 1.0)];
      return nx > 0.2 ? [2, 11.57, 1.5, e] : null;
    }
    if (x < xb + 3 && nx < -0.35) return [2, 11.57, 1.25, e];
    return null;
  };
  var out = gsxPart().sdf("metal", frame, 0.6, { lip: 1.2, tex: tex });
  // pin ends on the frame's sides: the trigger pin with its socket, the small pins over the trigger, the slide stop
  // pin in its pocket (right)
  var hw = F.hw, TP = F.trigPin, k = [];
  [-1, 1].forEach(function (s) {
    k.push(Q(1.65, s > 0 ? hw - 0.3 : -hw - 0.25, s > 0 ? hw + 0.25 : -hw + 0.3, TP[0], TP[1], 16));
    k.push(Q(1.0, s > 0 ? hw - 0.3 : -hw - 0.15, s > 0 ? hw + 0.15 : -hw + 0.3, 59.0, -10.5, 10), Q(1.0, s > 0 ? hw - 0.3 : -hw - 0.15, s > 0 ? hw + 0.15 : -hw + 0.3, 87.0, -11.0, 10));
  });
  k.push(Q(2.2, hw - 1.0, hw - 0.35, F.stopPin[0], F.stopPin[1], 18));
  return out.kit("metal", k).out();
}
// ---- slide: the CZ section (flats under a top chamfer, the ledge it rides on, narrower below), the rear chamfer,
// eight rear and eight front serrations, the port, the nose wrapping the guide rod ahead of the frame
function gsxS2Slide(t) {
  var P = GSX_S2, e = P.len, r = fn.BREECH_X, n = fn.SLIDE_TOP, hw = fn.HALF_W, lo = 10.2, st = P.step;
  var sec = [[-lo, -15.5], [lo, -15.5], [lo, st, 0.25], [hw, st, 0.35], [hw, 9.4, 0.5], [9.2, n, 0.8], [-9.2, n, 0.8], [-hw, 9.4, 0.5], [-hw, st, 0.35], [-lo, st, 0.25]];
  var a = Pe(N(sec), 0, e, 0.8, 2);
  // the nose's lower lip, ahead of the dust cover's face: down to 26 mm under the bore, round the guide rod
  a = bt([a, q(N([[P.front - 0.2, -15.7], [e, -15.7], [e, -23.4, 1.6], [e - 1.8, -26.0, 1.4], [P.front - 0.2, -26.0]]), -lo, lo, 0.5, 2)]);
  // inside: open underneath, the breech block solid above the firing pin
  a = Qe(a, bt([q(N([[3, -17], [P.front - 1, -17], [P.front - 1, 9.4], [r, 9.4], [r, -5.5], [3, -5.5]]), -8.9, 8.9)]));
  var s = [];
  // nose: the flats run in a little toward the muzzle
  var nz = Tr(N([[e - 8, hw + 0.01], [e - 3, hw - 0.3], [e - 0.8, hw - 0.9], [e + 2, hw - 1.2], [e + 2, 20], [e - 8, 20]]), -27, 20);
  s.push(nz, Ur(nz));
  // ejection port on the right and over the top (72.5 to 101.5 on the photo), its lower edge just over the ledge
  s.push(q(N([[r + 0.5, -0.4, 1.0], [r + 29.5, -0.4, 2.0], [r + 29.5, 20], [r + 0.5, 20]]), -6.5, 20));
  s.push(le(7.6, e - 9, e + 1, 0, 0, 36), le(3.3, e - 9, e + 1, fn.SPRING_Y, 0, 16), le(2.4, -1, r + 1, 0, 0, 14));
  s.push(X(4, 14, n - 3.4, 20, -20, 20));                                       // rear sight dovetail
  s.push(X(P.frontX, P.frontX + 10, n - 3, 20, -20, 20));                       // front sight dovetail, at the nose
  s.push(X(80, 93, -16, -12.5, -13, -9.6));                                     // slide stop notch
  if (t === "optic" || t === "longoptic") s.push(X(fn.DECK_X0, fn.DECK_X1, fn.DECK_Y, 20, -20, 20));
  // rear serrations: eight, 4 mm apart, leaning 9 degrees toward the muzzle at the top, from the ledge to the flat's top
  for (var k = 0; k < 8; k++) gsxP09Groove(s, 14.6 + 4.0 * k, 3.3, st + 0.4, 8.8, hw, 0.158, 1.6, 0.95, 0);
  // front serrations: eight deep slots 5.1 mm apart, leaning 35.5 degrees, up to where the top chamfer begins
  // (2.7 mm wide: CZ's photo shows them as broad dark slots; at 2 mm they read as scratches)
  for (var j = 0; j < 8; j++) gsxP09Groove(s, 141.2 + 5.1 * j, 3.6, st + 0.4, 9.3, hw, 0.713, 2.7, 1.25, 0);
  // rear: the top corner chamfered back (the photo: from 10 mm up the face to 2 mm along the top); nose: the top
  // edge rounded over, the lower front edge broken
  s.push(q(N([[-1, 10.0], [2.0, n + 0.1], [-1, n + 0.1]]), -20, 20));
  s.push(q(N([[e - 6, n + 0.02], [e - 3, n - 0.8], [e - 1, n - 2.2], [e + 1, n - 3.5], [e + 1, 20], [e - 6, 20]]), -20, 20));
  a = Qe(a, bt(s));
  return new U().add("slide", a).build();
}
// ---- grip panels: thin aluminum, 2.2 mm, on the frame's grip sides; three steps milled along the rear edge; the face
// checkered (shader pattern 2 laid along the grip, as the base alu panels); a counterbore for the screw
function gsxS2Grip(side, look, style) {
  var S = GSXS, F = GSX_S2, sg = side === "left" ? -1 : 1, t = 2.2, z0 = F.wGrip - 0.05, zf = z0 + t, zc = sg * (z0 + t / 2);
  if (!F.shPanel) F.shPanel = gsxShape(F.panel, 0, 0.25);
  var sp = F.shPanel, body = S.extrude(sp, t / 2, 0.6, zc);
  // four steps 1.4 mm wide down to the rear edge (CZ's photo: four light stripes over 5.6 mm), 0.3 mm each
  var cuts = [[5.6, 0.3], [4.2, 0.6], [2.8, 0.9], [1.4, 1.2]].map(function (b) {
    // (each riser bevelled 45 degrees, so it catches the light as the photo's light stripes do)
    return { f: function (x, y, z) { var a = gsxS2Poly(F.rear, x, y) - b[0], c = zf - b[1] - sg * z; return Math.max(a, c, (a + c) * 0.7071 + 0.2); }, b: [-20, -128, sg > 0 ? zf - b[1] - 0.6 : -zf - 1, 20, -30, sg > 0 ? zf + 1 : -zf + b[1] + 0.6] };
  });
  cuts.push(S.cyl("z", sg * (zf - 0.5), sg * (zf + 2), F.screw[0], F.screw[1], 3.55, 0.2));
  cuts.push(S.cyl("z", sg * z0 - 2, sg * zf + 2, F.screw[0], F.screw[1], 1.7));
  var panel = S.sub(body, 0.15, ...cuts);
  var mat = style === "walnut" ? "wood" : style === "alu" ? (look && GSX_HF_ALU[look] ? GSX_HF_ALU[look].mat : "aluminum") : "grips";
  var tex = function (x, y, z, nx, ny, nz) {
    if (sg * nz < 0.7) return null;
    var d = Math.min(-sp.d(x, y) - 0.6, gsxS2Poly(F.rear, x, y) - 6.1, Math.hypot(x - F.screw[0], y - F.screw[1]) - 4.3);
    // CZ's curved checkering (pattern 1009, real_render.js): near the panel's middle one set of lines rises 8 degrees,
    // the other falls 45; both are arcs of circles 60 mm round (centres (16.3, -139.4) and (-34.4, -122.4)), so the
    // diamonds swing across the panel; 1.4 and 1.25 mm apart
    return d > 0 ? [1009, 0, 0, Math.min(1, d / 0.6)] : null;
  };
  return gsxPart().sdf(mat, panel, 0.26, { lip: 1.0, tex: tex }).out();
}
// grip screw: a black socket head in the panel's counterbore
function gsxS2Screw(side) {
  var F = GSX_S2, sg = side === "left" ? -1 : 1, zf = F.wGrip - 0.05 + 2.2, sx = F.screw[0], sy = F.screw[1];
  var head = GSXS.sub(GSXS.cyl("z", sg * (zf - 0.55), sg * (zf + 0.3), sx, sy, 3.0, 0.35), 0.1, GSXS.cyl("z", sg * (zf - 0.3), sg * (zf + 1), sx, sy, 1.3));
  return gsxPart().sdf("black", head, 0.15, { lip: 1.0 }).kit("steel", [Q(1.6, sg > 0 ? 12.4 : -zf + 0.6, sg > 0 ? zf - 0.6 : -12.4, sx, sy, 10)]).out();
}
// base pad: the tall flared pad round the magazine's foot, wider than the grip, the front's rounded corner ribbed
function gsxS2Pad(me) {
  var o = gsxShape(GSX_S2.pad, 0, 0.25);
  var b = GSXS.extrude(o, 15.6, function (x, y) { return gsxLerp(1.4, 2.6, gsxSs(-127, -136, y)); });
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.5 || x < 33 || y > -126.5 || y < -143) return null;
    return [3, Math.PI / 2, 1.0, Math.min(1, (x - 33) / 1.5, (-126.5 - y) / 1.0, (y + 143) / 1.0)];
  };
  return gsxPart().sdf("black", b, 0.45, { lip: 1.0, tex: tex }).out();   // "polymer" reads grey; the photo's pad is black
}
// trigger: CZ's long curved blade (traced), bright steel as on the photo, its top running up to the pin behind it
function gsxS2Trigger() {
  var TP = GSX_S2.trigPin, w0 = GSX_S2.hw - 0.05;
  var o = gsxShape([[71.5, -21.5, 1.5], [74.5, -19.0, 1.5], [78.0, -20.0, 1.5], [87.8, -28.0, 1.0], [87.5, -33.2, 1.0], [86.4, -38.0, 4],
    [86.4, -42.5, 6], [87.5, -46.7, 6], [89.4, -50.0, 5], [91.8, -52.4, 4], [94.0, -53.9, 3], [97.0, -55.0, 0.8], [96.6, -55.9, 0.8],
    [94.4, -56.0, 2], [91.3, -55.7, 3], [88.3, -54.3, 4], [85.5, -52.2, 5], [83.1, -49.2, 6], [81.3, -45.4, 6], [80.5, -41.0, 6],
    [80.2, -37.4, 4], [78.6, -33.9, 2], [76.2, -31.4, 1.5], [72.5, -25.5, 2]], 0, 0.15);
  return gsxPart().sdf("steelBright", GSXS.extrude(o, 3.0, 1.3), 0.3, { lip: 1.0 })
    .kit("metal", [Q(1.6, -w0, w0, TP[0], TP[1], 14)]).out();
}
// thumb safety, both sides: a long plate round its pivot at the rear, a raised grooved thumb pad at its front
function gsxS2Controls() {
  var S = GSXS, hw = GSX_S2.hw, P = GSX_S2.ctrlPin;
  var plate = gsxShape([[14.5, -9.0, 3], [17.0, -6.6, 2], [31.0, -6.4, 3], [38.8, -9.3, 2], [39.6, -12.0, 1.5], [39.4, -19.0, 2], [37.0, -20.4, 2],
    [16.5, -20.3, 3], [14.2, -17.5, 3]], 0, 0.15);
  var pad = gsxShape([[25.0, -11.3, 0.8], [38.6, -11.3, 0.8], [38.6, -15.3, 0.8], [25.0, -15.3, 0.8]], 0, 0.15);
  var out = [];
  [-1, 1].forEach(function (s) {
    var g = [];
    for (var k = 0; k < 4; k++) { var yg = -11.95 - 0.9 * k; g.push(S.box(25.6, 38.0, yg - 0.23, yg + 0.23, s > 0 ? hw + 1.75 : -hw - 3, s > 0 ? hw + 3 : -hw - 1.75, 0.05)); }
    out.push(S.extrude(plate, 0.6, 0.45, s * (hw + 0.55)));
    out.push(S.sub(S.extrude(pad, 0.5, 0.35, s * (hw + 1.6)), 0.05, ...g));
    out.push(S.cyl("z", s * (hw + 0.8), s * (hw + 1.55), P[0], P[1], 1.6, 0.3));
  });
  return gsxPart().sdf("metal", S.union.apply(null, out), 0.2, { lip: 1.0 }).out();
}
// slide stop: on the left a long lever along the frame with a raised, grooved thumb tab at its rear; on the right
// only its pin's end (drawn with the frame)
function gsxS2SlideStop() {
  var S = GSXS, hw = GSX_S2.hw;
  var lever = gsxShape([[43.2, -8.0, 2], [45.0, -6.3, 1.5], [61.8, -6.3, 0.5], [62.6, -7.9, 0.5], [74.5, -8.1, 3], [76.8, -12.0, 3.5],
    [74.5, -16.4, 3], [45.0, -16.4, 2], [43.2, -14.5, 2]], 0, 0.15);
  var tab = gsxShape([[43.6, -6.7, 1], [56.6, -6.7, 1.2], [57.2, -9.0, 1], [57.0, -16.0, 1], [43.6, -16.0, 1]], 0, 0.15);
  var g = [];
  for (var k = 0; k < 4; k++) { var xg = 45.8 + 2.6 * k; g.push(S.box(xg - 0.35, xg + 0.35, -15.8, -7.0, -hw - 3.2, -hw - 1.6, 0.1)); }
  var left = S.union(S.extrude(lever, 0.5, 0.35, -hw - 0.45), S.sub(S.extrude(tab, 0.55, 0.4, -hw - 1.4), 0.1, ...g));
  return gsxPart().sdf("metal", left, 0.2, { lip: 1.0 }).out();
}
// magazine catch: CZ's extended button on the left with its screw; on the right the catch's oval end
function gsxS2MagRel() {
  var S = GSXS, wg = GSX_S2.wGrip;
  var left = S.sub(S.box(38.2, 52.8, -57.0, -45.6, -wg - 3.4, -wg + 0.5, 1.6), 0.1, S.cyl("z", -wg - 4, -wg - 2.9, 45.5, -51.3, 1.9));
  var right = { f: function (x, y, z) { var dx = Math.max(Math.abs(x - 47.4) - 3.0, 0), d = Math.hypot(dx, y + 51.4) - 3.6; return Math.max(d, Math.abs(z - wg - 0.05) - 0.45); }, b: [40, -56, wg - 1, 55, -47, wg + 1] };
  return gsxPart().sdf("metal", S.union(left, right), 0.2, { lip: 1.0 })
    .kit("steel", [Q(1.6, -wg - 3.25, -wg - 2.75, 45.5, -51.3, 16)]).kit("black", [Oo(0.85, -wg - 3.3, -wg - 3.05, 6, 45.5, -51.3)]).out();
}

// the size fit: the drawing above is CZ's photo at true size (8.53 in from the beavertail to the muzzle, CZ's figure),
// so it is not scaled again; the fit would measure the cocked hammer and shrink the pistol 5 % in length
function gsxS2FitPost(res, t, e) {
  if (t && t.id === "hammer" && e === "cz-shadow-2-optics-ready") return { applied: false, fit: null, reason: "the model follows CZ's own photo of the Shadow 2 OR at its true size" };
  return null;
}

// ---- rear sight (CZ's photos): the Shadow 2 OR's long black sight on the optic cover plate, its rear face 8 mm over
// the slide, the top falling to the plate over 30 mm; a U notch at the rear, the face ribbed against glare, a pin
// through it near its foot. Drawn for the factory fiber-front set; other sight sets keep the platform's rear sight
function gsxS2Rear(B) {
  if (B !== "fiber") return f8e(B);
  var S = GSXS, w = 8.6;
  var sh = gsxShape([[5.8, 11.8, 0], [6.2, 19.8, 0.6], [7.6, 20.9, 0.8], [12.8, 20.3, 2.0], [20.7, 17.5, 4], [30.1, 15.7, 4],
    [36.6, 14.3, 1.5], [37.6, 12.9, 0.5], [37.6, 11.8, 0]], 0, 0.15);
  var body = S.extrude(sh, w, function (x, y) { return y > 12.6 ? 0.55 : 0.1; });
  var notch = S.box(4, 15.5, 17.4, 23, -1.8, 1.8, 0.5);
  var b = S.sub(body, 0.3, notch);
  var tex = function (x, y, z, nx, ny, nz) { return nx < -0.6 && x < 7 && y > 12.8 ? [3, 0, 0.75, 1] : null; };
  var k = [];
  [-1, 1].forEach(function (sg) { k.push(Q(1.45, sg > 0 ? w - 0.35 : -w - 0.12, sg > 0 ? w + 0.12 : -w + 0.35, 19.8, 13.7, 14)); });
  return gsxPart().sdf("slide", b, 0.3, { lip: 1.0, tex: tex }).kit("steel", k).out();
}
// ---- hammer, down as on CZ's left-side photo: its head stands about 4 mm behind the slide, from the frame's top to
// the slide's; its foot on the pivot between the frame's ears (the platform draws a large ring hammer cocked, which
// stood 26 mm behind the slide). The rear of the head is serrated
function gsxS2Hammer() {
  var S = GSXS;
  var sh = gsxShape([[0.6, -27.5, 2.5], [11.5, -26.5, 3], [12.0, -17.0, 3], [4.2, -6.5, 2.0], [0.2, -3.0, 0.4], [-0.05, -1.0, 0],
    [-0.05, 10.8, 0.8], [-1.4, 12.2, 1.4], [-3.3, 10.0, 3], [-4.0, 4.5, 4], [-3.0, -1.5, 3], [-0.6, -4.5, 1.5], [-0.2, -15.0, 3]], 0, 0.15);
  var b = S.sub(S.extrude(sh, 3.4, 0.6), 0.2, S.cyl("z", -5, 5, fn.HAMMER_PIVOT[0], fn.HAMMER_PIVOT[1], 1.6));
  var tex = function (x, y, z, nx, ny, nz) { return nx < -0.5 && y > -2 && y < 11 ? [3, 0, 0.9, 1] : null; };
  return gsxPart().sdf("metal", b, 0.25, { lip: 1.0, tex: tex }).kit("steel", [Q(1.6, -3.9, 3.9, fn.HAMMER_PIVOT[0], fn.HAMMER_PIVOT[1], 14)]).out();
}

// ---- front sight (CZ's photo): a tall black blade 3.4 mm wide from 183 to 197.6, its rear sloped, a red fiber laid
// in a channel along its top (proud of it, so it shows along the top and as a red dot from behind), its foot in the
// dovetail at 186; the blade runs down over the rounded nose. Other sight sets keep the platform's, moved to the
// dovetail
function gsxS2Front(B, w) {
  if (B !== "fiber") return gsxBerShift(d8e(B, w), GSX_S2.frontDx);
  var S = GSXS;
  var sh = gsxShape([[183.2, 12.2, 0], [184.4, 16.6, 1.0], [186.5, 19.6, 0.6], [196.4, 19.8, 0.5], [197.4, 19.0, 0.4], [197.6, 9.8, 0],
    [186.0, 9.8, 0], [186.0, 12.2, 0]], 0, 0.1);
  var blade = S.union(S.extrude(sh, 1.7, function (x, y) { return y > 13 ? 0.45 : 0.1; }), S.box(186.0, 196.0, 9.6, 12.7, -4.5, 4.5, 0.3));
  var b = S.sub(blade, 0.15, S.box(186.8, 196.8, 18.75, 22, -0.8, 0.8, 0.2));
  var tex = function (x, y, z, nx, ny, nz) { return nx < -0.3 && ny > 0.3 && x < 186.4 ? [3, 0.6, 0.7, 1] : null; };
  return gsxPart().sdf("slide", b, 0.2, { lip: 1.0, tex: tex }).kit("red", [le(0.72, 187.0, 196.5, 19.25, 0, 12)]).out();
}
