// Gunsemble photoreal pass, S&W M&P9 Shield EZ (Dominic, 12-29: "fix this and any of the other ones that do look like
// this ... every detail should show that is on the gun"). The app drew it on the striker platform's slim slide and
// frame, which are GLOCK's shapes. This file draws S&W's own Shield EZ slide at its true size (its frame:
// real_pistol_ez_frame.js), from S&W's product photographs of item 12437 (the 9mm, no thumb safety: right, left,
// top, top-rear and three-quarter views, 7.16 px/mm from its 6.80 in length; SKU 180023, the .380, is saved for its
// own step). Both side photographs are turned about 0.4
// degrees nose down (the slide's foot, its top ahead of the port and the frame's rail all fall to the muzzle by the
// same amount in both), so every height below is read with that turn taken out, about the muzzle. Engraved as S&W
// engraves them: "9 SHIELD EZ" and "M2.0" on the left of the slide, "9mm Luger" on the barrel's hood; S&W's logos,
// name, address, warning text and serial number are not drawn.
// Measured (mm from the foot of the slide's rear face, and from the bore): the slide 165.6 long at its foot (its nose
// 166.85 from the rear face's line), 24.5 across, 20.5 tall ahead of the port; its rear face plain (no back plate),
// leaning forward 15 degrees and standing upright over its top 6 mm, notched at its foot over the frame's tab; behind
// the port the top stands 0.74 mm lower than ahead of it, the chamfers with it; flared ears 1.25 mm proud along the
// rear face's first 1.9 mm, from the foot to 5 mm over the bore; a raised panel 0.25 mm proud along each
// side from behind the cross pin to the nose, its lower edge stepping up ahead of the port; six of S&W's wave
// serrations at the rear, seven scales low at the front; under the nose a chin round the guide rod, ahead of the
// frame; the ejection port over the top into the left chamfer; the loaded chamber indicator's lever in its T-shaped
// slot over the chamber; the cross pin; the extractor inside the slide, its claw showing in the port; white-dot
// sights, the rear's notch running forward to its screw.
var GSX_EZ = {
  // the catalog guns drawn here (the .380, smith-wesson-mp380-shield-ez, joins as 380 once its own photographs are
  // measured: S&W's photos put its frame's pins 3-5 mm from the 9mm's, and its slide's top is rounder)
  ids: { "smith-wesson-mp9-shield-ez-no-thumb-safety": 9, "smith-wesson-mp380-shield-ez": 380 },
  N: 166.87, muz: 167.84, hw: 12.25, bot: -10.0,
  // the section ahead of the port: the flats up to chY, convex chamfers through chM to the top flat chZ off the centre
  // line; behind the port the section above sy0 is drawn lower (its top rt), easing into the front's over `ease`
  // (both photographs' cut-out outlines: their bright rims stand 1.1 mm inside the outline at the rear face)
  top: 10.67, chY: 6.4, chM: [9.15, 9.35, 3.0], chZ: 5.5, rt: 9.85, sy0: 4.4, ease: [76.5, 106.0],
  // the rear face: its foot, its lean (15.3 degrees); its top corner round (rr), its edges to the flats round in plan
  // (re: both photographs' bright rims 1.5 mm wide)
  rear: { x0: 0.15, lean: 0.274, rr: 0.6, re: 1.5 },
  // the flared ears at the rear (top photograph: 13.5 mm off the centre line where the flats are 12.25; both side
  // photographs: their front faces' shadow 1.9-2.2 mm ahead of the rear face from the foot to y 4): out by w, long L
  ear: { w: 1.25, L: 1.9, top: 5.0 },
  notch: [4.2, 3.6, -7.1],             // the rear face's foot notched over the frame's tab (its top at -7.25): to x, half width, top
  nr: 2.3, nt: 1.5,                    // the nose's corners in plan, and at its top
  // the raised panel (both side photographs' brightness columns): its outline (x, y, corner radius), proud by d
  pad: { d: 0.25, pts: [[43.6, 12, 0], [43.2, 6.0, 0], [41.5, -2.35, 0], [41.5, -4.34, 2.0], [110.0, -4.34, 3.0], [126.0, -3.44, 3.0], [160.4, -3.44, 0.8], [165.6, 6.4, 0], [166.6, 12, 0]] },
  D: 0.8,                              // the serrations' step at each wall
  // the rear row (six walls fitted to the right photograph, rms 0.13 mm): x0 + k p + lean y + A sin(2 pi (y - ph) / lam),
  // each wall turning forward into a level edge at its top (radius bend[0], level at bend[1])
  rs: { x0: 9.27, n: 6, p: 3.977, lean: 0.312, A: 0.517, lam: 5.95, ph: 4.45, top: 6.3, bend: [0.9, 6.15], fade: 0.15 },
  // the front row: seven scales, each wall a quarter circle 3.3 mm round from the foot, the last face running out at
  // fl.end
  fl: { x0: 123.5, n: 7, p: 3.95, top: -6.7, end: 154.0, tab: [[-12, 0], [-10, 0], [-9.5, 0.04], [-9, 0.155], [-8.5, 0.36], [-8, 0.675], [-7.5, 1.15], [-7, 1.93], [-6.85, 2.5], [-6.7, 3.3]] },
  // the nose's lower corners bevelled (both side photographs: the crease on the side, read on the right one where
  // its edge is sharp, from 4 mm over the bore to the foot; the bevel taken in 0.92 mm per mm along, as the dust
  // cover's below it, which carries it on)
  bev: { pts: [[165.95, 6.4], [165.48, 4.0], [164.75, 2.0], [164.15, 0.0], [163.34, -2.0], [162.14, -4.0], [161.03, -6.0], [159.99, -8.0], [158.84, -9.6], [158.35, -10.3]], k: 0.92, y0: -10.8, y1: 6.4 },
  // the chin round the guide rod under the nose, between the dust cover's front walls
  chin: { pts: [[163.7, -9.0, 0], [166.87, -9.0, 0], [166.87, -21.7, 2.2], [159.9, -21.7, 0.6]], hw: 4.8, r: 1.2 },
  // the port (the right photograph: the side ends 2 mm behind the breech face, at 74.0, its lower corners round, the rear rr and
  // the front r; the gap to the breech face dark, so cut through behind xb only outside zb)
  port: { x0: 74.0, x1: 106.4, y: -3.33, r: 3.8, rr: 2.4, over: -9.7, xb: 76.0, zb: 2.5 },
  breech: 76.3,                        // the barrel's hood's rear end
  room: [108.0, 7.95, null],           // the barrel's room in the slide: to x, half width, top (null: over the hood)
  // the top: the indicator's slot (x from, to, half width; its rear end round) and the cross slot ahead of it, their
  // floors; the indicator's lever (x from, to, half width)
  // (the head over the cross slot stands 0.15 proud of the slide: both photographs' outlines)
  // (S&W's top photograph, its lengths corrected to x = 5.15 + 0.9669 xT: fitted to both sights and the hood's rear on
  // the side photographs; the head 70.1-78.0 on both side photographs' outlines and the right one's bright end) the
  // head's plate stops at ears[0] before the hood's tongue, its arms either side of it from ears[1] off the centre line;
  // on the port side only the outer end cut back in plan from ears[2] off the centre line to ears[3] at the side (the
  // top photograph's ear ends: right 77.8 at 7.5, 77.05 at 9.5; left square at 78.15 at 7.5 and 8.5); the slot filled
  // flush by the head's two legs round the lever, joined behind it (ring: outer rear apex, half width, inner rear apex,
  // half width; the top photograph's gaps at 47.2 and 3.65-3.7 outside, 48.7-49.45 and 1.6-1.75 inside, on the head too)
  lci: { slot: [47.2, 69.8, 3.75, 7.9], bar: [69.8, 79.7, 9.7, 8.3], lev: [49.6, 77.1, 1.65], head: [70.1, 78.0, 9.65, 0.15], ears: [75.6, 5.3, 7.0, 77.0],
    ring: [47.45, 3.6, 48.65, 1.78], bk: 1.2 },
  pin: [53.9, 2.93, 1.75, 1.2],        // the cross pin: x, y, its counterbore's radius, the pin's
  // the extractor: x from, to; y from, to; the claw's inner face (z); the claw from E[5], the body ending in the wall at
  // E[6], a black arm across the port's rear gap out to E[7] (the right photograph: the claw's bright face 76.0-78.7
  // from 3.15 under the bore to 0.9 over it, the gap behind it dark), and the bright strip 0.65 mm wide rising over
  // the claw to 8.4 (ext2: x from, to, y from, to, z from, to)
  ext: [58.0, 78.7, -3.15, 0.9, 6.0, 76.0, 73.7, 8.0], ext2: [76.0, 76.66, 0.9, 8.4, 8.5, 10.9],
  exz: [8.3, 11.0, 10.9, 8.5, 10.8],   // its slot in the right wall (z from, to), the claw's outer face, the body (z from, to)
  // the left wall's foot: the slide stop's notch (x from, to at its top, its top, corner radius; its sides spreading
  // 0.3 mm to the foot) and a shallow arch over the dust cover (centre, radius; both on the left photograph only)
  stopN: [87.0, 94.7, -6.7, 0.8, 0.3, 0.3], arch: [137.5, -17.1, 9.3],
  // the sights' dovetails: x, floor (both side photographs' notches in the chamfers; the top photograph's cut ends).
  // Behind the rear one the top is lowered (rl) under the sight's overhang: both side photographs' outlines
  rd: [17.3, 27.1, 7.6], rl: 0.55,
  fd: [157.3, 163.2, 9.3], fz: 5.1,    // the front sight's foot to fz each side (the top photograph)
  tube: 6.45,                          // the barrel's tube radius (the muzzle's silhouette in both side photographs)
  // the rear sight (both side photographs, and the top-rear one): the wings' side outline (x, y, corner radius), the
  // wings from and to off the centre line, the notch's floor running forward to the deck, the screw on the deck (x,
  // head radius, its top), the dots (height, off the centre line, radius), the rear face stippled below sty
  // the rear sight's side: its overhang on the lowered top, its base in the dovetail, its front, top and leaning rear face
  rs2: { prof: [[6.25, 9.32, 0], [17.3, 9.32, 0], [17.3, 7.62, 0], [27.1, 7.62, 0], [27.1, 9.85, 0], [25.5, 11.75, 0.5], [21.3, 11.75, 0.6], [15.4, 14.92, 1.5], [8.8, 15.76, 1.2], [7.05, 15.3, 0.6]],
    // the screw (x, head radius, top) in a round counterbore (cb) through the wings (the top photograph)
    wz: [2.0, 7.6], floor: 11.75, scr: [22.2, 2.4, 12.25], cb: 3.4, dot: [13.4, 4.1, 0.85], sty: 12.4,
    bev: [18.4, 10.85, 1.5] },         // the overhang's lower outer edges bevelled: to x, from y, 1.5 high (both side photographs' dark band)
  // the front sight: its side outline, half width, the dot (height, radius) on its leaning rear face
  fs: { prof: [[154.35, 10.45], [164.6, 10.45], [164.6, 12.8, 1.8], [162.4, 14.6, 0.6], [156.0, 14.77, 0.5], [155.55, 14.5, 0.3]], hw: 1.7, dot: [13.0, 0.85] },
  // "9 SHIELD EZ" (each word: its front end, cap height, width) and "M2.0" on the left, slanted; "9mm Luger" on the
  // hood's right side (rear and front ends, baseline, cap height)
  mark: { y: 0.18, sl: 0.21, w: [[145.82, 1.95, 1.35], [143.43, 2.15, 10.06], [130.86, 1.72, 2.71]], m2: [64.53, -0.17, 2.12, 5.82] },
  // (the hood's side into the tube over tt (the platform barrel's x), its bottom drawn in by bk, its top falling by
  // fall[0] over fall[1..2] above fall[3])
  // (the right photograph: "9mm Luger" 81.0-104.4, the hood's side from 79.4; the top photograph: the top 11.3 mm
  // across, its edges chamfered down to 7.87 on both side photographs, chk wide for each mm down; its rear 3.6 mm a
  // tongue 10.2 mm across (nar: to x, half width, the platform hood's top under the tongue) with the indicator's round
  // tip in a half-round notch, tongue: x from, to, half width, bottom, the notch's radius, its centre behind x from)
  hood: { x0: 81.0, x1: 104.4, y: 1.6, h: 4.05, hw: 7.75, top: 9.73, tt: [104.4, 106.5], bk: 0.786, fall: [0.42, 93, 105, 7], ch: 7.87, chk: 1.13,
    nar: [79.4, 5.08, 5.95], tongue: [75.85, 79.45, 5.1, 5.9, 2.3, 0.25],
    cut: [78.0, 79.3, 79.4, 80.5, 82, 84, 86, 88, 90, 92, 93, 94.5, 96, 97.5, 99, 100.5, 102, 103.5, 105, 106.2, 107.2] }
};
// S&W's M&P380 Shield EZ (SKU 180023): its slide where it differs from the 9mm's, drawn from S&W's photographs of it
// (right, left, top, top-rear and three-quarter views; both sides 7.187 px/mm, the top read through a perspective fit
// to the sights, port and nose). Measured: 164.4 mm from the rear face's foot to the nose (the barrel's crown 1 mm
// proud), its top level at 9.05 over the bore (no step at the port), its foot at -10.3. Its sides are stepped where the
// 9mm's are flat: ahead of the serrated rear block the side stands in 2 mm above a ledge along the foot (the top
// photograph: 24.2 mm across the ledge and 20.2 above it, the edges' shading showing the ledge's top between them; the
// side photographs: that top sloping from 3.3 to 7.9 mm under the bore, sharp at its outer edge; the step's round rear
// end at 36-46 mm, the ledge bevelled away at the nose between 152.5 and 161). Six wave serrations (fitted on both
// sides, rms 0.12 mm), seven scales cut in the ledge at the front; the port 72.95-99.85 mm, its rear edge stepped
// forward to 75 over the top; "380 SHIELD EZ" and "M2.0" on the left, "380 AUTO" on the hood (S&W's logo, name and
// address are not drawn).
var GSX_EZ3 = {
  N: 164.4, muz: 165.4, hw: 12.1, bot: -10.3,
  top: 9.05, chY: 5.0, chM: [9.25, 7.95, 3.0], chZ: 5.7, rt: 9.05,
  rear: { x0: 0.8, lean: 0.252, rr: 1.0, re: 1.5 },
  ear: { w: 1.25, L: 1.9, top: 3.6 },
  notch: [4.85, 3.6, -7.1],
  nr: 1.5, nt: 1.5, bev: null,
  ledge: { d: 2.0, yb: -7.9, ya: -3.3, rise: [1.0, 0.9, 37.0, 60.0], u: [35.6, 37.6, 37.0, 46.0, 0.45], f: [152.5, 161.0] },
  rs: { x0: 8.925, n: 6, p: 3.985, lean: 0.314, A: 0.446, lam: 6.10, ph: 4.85, top: 5.05, bend: [0.9, 4.9], fade: 0.15 },
  // the scales' walls: quarter circles 3.2 mm round from the foot
  fl: { x0: 124.0, n: 7, p: 4.0, top: -7.1, end: 154.2, tab: [[-12, 0], [-10.3, 0], [-9.8, 0.039], [-9.3, 0.16], [-8.8, 0.373], [-8.3, 0.702], [-7.8, 1.203], [-7.3, 2.086], [-7.15, 2.636], [-7.1, 3.2]] },
  chin: { pts: [[161.2, -9.0, 0], [164.4, -9.0, 0], [164.4, -22.2, 2.2], [159.3, -22.2, 0.6]], hw: 4.8, r: 1.2 },
  port: { x0: 72.95, x1: 99.85, y: -4.9, r: 2.4, over: -8.6, xt: 75.3, yt: 6.9, xs: 74.9, yu: 7.6, zr: 2.5, yo: 7.6 },
  breech: 76.0,
  room: [100.6, 7.45, 8.4],
  lci: { slot: [43.5, 65.5, 3.3, 7.1], bar: [65.5, 75.0, 7.9, 7.5], lev: [44.5, 74.4, 1.5], head: [65.8, 74.7, 7.6, 0.15], arms: [67.7, 75.3, 5.3, 7.8, 66.2, 72.8, 8.2] },
  pin: [50.0, 2.9, 1.8, 1.2],
  // the extractor's claw at the breech, in the gap behind the hood (the right photograph's bright edge at 74.5-74.9)
  ext: [52.0, 75.05, -1.7, 4.2, 6.0, 74.55, 72.75, 7.0], exz: [8.1, 9.6, 9.5, 8.3, 9.4], ext2: null,
  // the slide stop's notch (the left photograph: its front sloping 3 mm to the foot), the arch over the dust cover
  stopN: [88.0, 98.0, -8.0, 0.5, 0.3, 3.0], arch: [135.6, -18.8, 10.4],
  rd: [17.6, 27.4, 6.82], rl: 0.55,
  fd: [152.25, 158.7, 7.68], fz: 5.1,
  tube: 5.5,
  rs2: { prof: [[6.15, 8.52, 0], [17.6, 8.52, 0], [17.6, 6.82, 0], [27.4, 6.82, 0], [27.4, 9.3, 0], [26.2, 10.8, 0.5], [21.6, 10.8, 0.6], [15.2, 14.55, 2.5], [9.0, 15.25, 1.2], [7.25, 14.85, 0.6]],
    wz: [2.0, 7.6], floor: 10.8, scr: [23.4, 2.2, 11.25], cb: 3.2, dot: [12.9, 4.1, 0.85], sty: 11.6, bev: [18.7, 10.05, 1.5] },
  fs: { prof: [[149.3, 8.83], [160.1, 8.83], [159.35, 12.6, 1.6], [157.6, 14.05, 0.6], [151.0, 14.05, 0.5], [150.6, 13.8, 0.3]], hw: 1.7, dot: [12.3, 0.85] },
  mark: { y: -0.3, sl: 0.21, words: ["380", "SHIELD", "EZ"], w: [[144.65, 2.0, 4.48], [138.97, 2.1, 9.86], [126.32, 1.6, 2.79]], m2t: "M2.0", m2: [60.49, 0.15, 2.1, 5.78] },
  // "380 AUTO" (the right photograph: 79.9-95.8, cap height 3.0); the hood 14.6 mm across (the top photograph), its
  // top 8.65 falling to 7.85 at 96 (both side photographs' outlines), into the tube at the port's front
  hood: { x0: 79.9, x1: 95.8, y: 1.5, h: 3.0, hw: 7.3, top: 8.65, ttx: [99.3, 101.4], bk: 0.70, fall: [0.8, 77, 99, 7.0], ch: 6.35, tongue: [73.1, 76.2, 4.7, 7.6, 2.2],
    cut: [77, 79.75, 82.5, 85.25, 88, 90.75, 93.5, 96.25, 99.0, 99.3, 99.8, 100.35, 100.9, 101.4] }
};
// the slide's table for the build in hand: the 9mm's, or the .380's over it
var GSX_EZ3M = null;
function gsxEzM() { if (gsxEzCal !== 380) return GSX_EZ; return GSX_EZ3M || (GSX_EZ3M = Object.assign({}, GSX_EZ, GSX_EZ3)); }

// S&W's slide lettering: Barlow Regular (Jeremy Tribby, SIL Open Font License 1.1, tools/gkfont.py, the glyphs "9SHIELDEZM2.038"),
// each word's width and place measured on the left photograph; the barrel hood's "9mm Luger" (the .380's "380 AUTO") in
// Barlow Medium (GSX_EZFH)
var GSX_EZF = {"9":[521,[[[456,483,456,171,455,145,450,120,442,97,432,77,418,58,402,40,383,26,362,14,340,4,315,-3,289,-7,261,-8,234,-7,209,-3,185,4,163,13,143,25,124,40,108,56,95,74,85,94,78,116,73,138,72,163,72,177,74,184,82,187,133,187,140,184,143,177,143,169,145,145,151,123,162,103,176,86,194,72,214,62,236,56,261,54,287,56,310,62,331,73,350,88,365,106,376,126,383,150,385,176,385,322,384,324,383,324,381,324,380,323,364,305,346,290,325,279,302,271,276,266,248,264,224,265,201,268,180,274,160,282,142,292,123,307,105,326,90,347,78,371,70,389,65,409,60,432,58,457,57,485,58,514,61,540,65,564,72,585,81,607,93,627,106,645,122,661,140,675,159,687,180,695,203,702,228,706,254,707,282,706,308,701,332,695,355,685,376,672,394,658,410,641,424,622,435,600,444,577,449,556,453,534,455,509],[374,407,380,429,384,456,385,488,384,515,381,540,376,561,366,585,352,605,333,622,311,635,285,642,257,645,230,643,205,635,183,624,164,607,150,586,139,561,133,540,129,515,128,485,129,453,134,427,141,405,151,383,165,363,183,348,205,336,229,328,257,326,285,328,310,336,332,348,350,364,364,384]]]],"S":[584,[[[52,179,52,210,54,218,62,220,111,220,118,218,121,210,121,183,123,161,129,140,138,122,152,105,169,90,186,79,205,70,226,63,249,58,275,55,302,54,331,55,358,59,381,66,402,75,419,86,436,104,449,124,456,147,459,173,457,195,451,215,440,233,426,249,407,265,384,280,367,289,348,299,326,309,302,320,275,331,246,343,220,354,197,364,176,374,158,384,139,396,121,409,105,425,92,442,80,460,72,482,68,505,66,531,68,558,72,583,81,606,92,626,107,645,124,662,142,674,161,684,183,693,206,699,230,704,257,707,285,708,316,707,345,704,372,698,397,691,420,681,441,670,460,656,477,640,491,624,503,605,512,585,519,564,523,542,524,518,524,496,522,488,514,486,464,486,456,488,454,496,454,514,452,536,447,557,438,576,425,593,408,609,389,622,366,633,341,640,313,645,282,646,255,645,230,641,209,636,190,627,173,617,156,601,144,582,137,559,135,533,137,510,143,491,154,474,168,458,185,445,206,432,222,425,240,417,261,408,286,398,313,387,341,375,367,364,390,352,412,342,430,331,452,317,471,302,488,286,502,268,515,248,523,226,528,202,530,176,528,149,523,124,514,100,502,79,487,60,468,42,449,29,429,18,406,8,381,1,355,-4,326,-7,296,-8,268,-7,242,-5,218,-1,195,5,173,12,153,21,135,31,118,43,100,58,85,75,73,93,64,112,57,133,53,155]]]],"H":[654,[[[502,700,553,700,560,698,563,690,563,10,560,2,553,0,502,0,494,2,492,10,492,317,491,320,488,321,169,321,166,320,165,317,165,10,162,2,155,0,104,0,96,2,94,10,94,690,96,698,104,700,155,700,162,698,165,690,165,387,166,384,169,383,488,383,491,384,492,387,492,690,494,698]]]],"I":[259,[[[94,10,94,690,96,698,104,700,155,700,162,698,165,690,165,10,162,2,155,0,104,0,96,2]]]],"E":[605,[[[537,638,169,638,166,637,165,634,165,387,166,384,169,383,427,383,434,380,437,373,437,331,434,324,427,321,169,321,166,320,165,317,165,66,166,63,169,62,537,62,544,60,547,52,547,10,544,2,537,0,104,0,96,2,94,10,94,690,96,698,104,700,537,700,544,698,547,690,547,648,544,640]]]],"L":[568,[[[94,10,94,690,96,698,104,700,155,700,162,698,165,690,165,66,166,63,169,62,522,62,530,60,532,52,532,10,530,2,522,0,104,0,96,2]]]],"D":[618,[[[94,10,94,690,96,698,104,700,340,700,367,699,393,696,417,690,440,683,461,673,480,662,498,648,515,630,530,609,541,587,550,562,554,536,556,507,556,193,554,164,550,138,541,113,530,91,515,70,498,52,480,38,461,27,440,17,417,10,393,4,367,1,340,0,104,0,96,2],[169,62,343,62,368,64,391,68,411,76,430,86,446,100,460,116,471,135,479,155,483,177,485,202,485,497,483,522,479,545,471,565,461,584,447,600,431,614,412,624,391,632,368,636,343,638,169,638,166,637,165,634,165,66,166,63]]]],"Z":[549,[[[45,10,45,58,46,64,49,71,415,633,416,634,415,636,414,638,412,638,55,638,48,640,45,648,45,690,48,698,55,700,486,700,494,698,496,690,496,642,495,636,492,629,127,67,126,66,127,64,128,62,130,62,486,62,494,60,496,52,496,10,494,2,486,0,55,0,48,2]]]],"M":[715,[[[560,700,612,700,620,698,622,690,622,10,620,2,612,0,561,0,554,2,551,10,551,566,550,568,549,570,547,570,546,568,383,318,378,313,371,311,345,311,338,312,333,317,170,565,169,567,167,567,166,566,165,563,165,10,162,2,155,0,104,0,96,2,94,10,94,690,96,698,104,700,156,700,163,698,168,694,356,409,357,408,359,408,361,408,362,409,548,693,554,698]]]],"2":[536,[[[154,62,468,62,476,60,478,52,478,10,476,2,468,0,69,0,62,2,59,10,59,52,60,58,64,64,73,74,83,87,96,103,111,121,128,142,147,165,168,192,192,220,217,252,291,344,313,373,332,400,348,426,362,450,372,472,379,493,384,512,385,529,383,554,376,577,365,597,349,614,330,628,308,638,283,644,255,646,228,644,204,638,182,628,163,614,148,596,137,576,131,553,129,528,129,497,126,490,119,487,67,487,60,490,57,497,57,537,59,562,64,585,72,606,83,626,97,644,114,661,134,675,155,687,177,696,202,703,227,707,255,708,284,707,312,702,337,695,361,685,383,672,402,658,418,641,432,622,443,601,451,578,455,555,457,530,456,511,452,490,447,469,438,448,428,425,415,401,400,377,383,351,363,325,352,311,340,296,325,278,309,258,291,236,271,211,250,185,226,156,201,126,174,93,152,67,151,63]]]],".":[278,[[[82,58,86,81,98,98,115,110,138,114,160,110,178,98,190,81,194,58,190,36,178,18,160,6,138,2,115,6,98,18,86,36]]]],"0":[565,[[[71,192,71,508,72,534,76,558,81,580,90,601,100,620,113,638,128,654,145,669,164,681,184,691,206,699,229,705,254,708,281,709,308,708,333,705,357,699,379,691,400,681,419,669,436,654,451,638,464,620,475,600,483,579,489,557,493,533,494,508,494,192,493,166,489,142,483,120,475,99,464,79,451,61,436,45,419,30,400,18,379,8,357,0,333,-6,308,-9,281,-10,254,-9,229,-6,206,0,184,8,164,18,145,30,128,45,113,61,100,79,90,99,81,120,76,142,72,166],[423,188,423,511,421,534,417,556,409,576,398,593,384,609,368,622,349,633,329,640,306,645,281,646,257,645,235,640,214,633,196,622,180,609,166,593,156,576,148,556,144,534,142,511,142,188,144,164,148,142,156,123,166,105,180,89,196,76,214,65,235,58,257,53,281,52,306,53,328,58,349,65,367,76,384,89,398,105,409,123,417,142,421,164]]]],"3":[515,[[[450,214,449,187,446,162,442,139,435,117,426,94,415,73,401,55,385,39,368,24,348,13,326,4,302,-3,277,-7,250,-8,223,-7,197,-2,173,5,151,15,130,28,111,44,95,62,81,81,70,103,61,127,56,148,52,173,50,203,52,210,60,213,111,213,118,210,121,203,124,175,128,149,135,128,144,110,156,93,170,80,187,68,206,60,226,56,249,54,273,56,295,61,315,69,331,80,345,95,357,113,366,134,371,152,375,171,377,192,378,216,377,245,374,270,369,294,362,314,350,336,335,354,318,368,298,378,275,384,249,386,232,383,212,375,208,374,206,373,202,374,199,378,173,413,171,420,174,427,350,633,351,637,348,638,66,638,58,640,56,648,56,690,58,698,66,700,436,700,444,698,446,690,446,641,445,636,441,629,281,437,280,435,280,434,282,432,284,432,310,429,333,423,355,415,374,403,391,389,406,373,419,353,430,331,437,311,443,289,447,265,449,240]]]],"8":[521,[[[460,196,459,169,455,144,450,121,441,99,431,79,418,60,402,42,384,28,363,15,340,5,316,-2,289,-7,261,-8,232,-7,205,-2,179,5,156,16,135,29,116,44,100,63,87,84,77,105,69,126,63,149,60,172,59,197,60,223,64,248,71,273,80,297,93,320,110,341,130,358,153,372,156,374,153,377,132,391,114,408,99,428,86,450,76,474,71,499,69,526,71,553,76,580,86,604,99,628,112,646,128,663,145,677,166,688,187,698,211,705,235,709,261,710,288,709,312,705,336,698,357,688,376,677,394,663,409,646,422,628,435,604,444,579,449,553,451,526,449,499,444,474,434,449,421,426,407,409,389,392,368,377,366,374,368,372,387,361,404,348,419,332,431,314,441,294,449,272,455,249,459,224],[139,526,141,499,148,475,160,453,172,438,186,425,202,415,219,408,239,403,260,402,281,404,301,408,319,416,335,426,349,439,361,454,372,474,378,498,380,527,378,548,373,568,365,587,354,604,340,619,323,632,304,641,283,646,259,648,237,646,216,640,197,631,180,618,166,603,155,585,146,565,141,545],[389,201,388,224,385,245,380,264,373,282,362,302,347,319,330,332,309,341,286,346,260,348,235,346,213,341,193,332,176,320,162,305,150,286,142,269,136,248,133,226,132,200,133,173,138,149,144,128,154,109,169,89,187,74,209,63,233,56,261,54,288,56,312,62,332,73,350,87,364,106,375,126,383,149,387,174]]]]};
var GSX_EZFH = {"9":[525,[[[468,480,468,172,466,146,462,121,454,98,443,77,428,58,411,41,391,26,369,14,345,4,319,-3,292,-7,262,-8,233,-7,206,-2,181,4,158,14,136,26,117,40,101,57,87,76,76,96,68,118,64,141,62,166,62,186,64,194,72,196,148,196,156,194,158,186,158,177,160,156,165,136,174,119,187,104,203,92,220,83,240,78,262,76,285,78,306,83,324,92,341,105,355,121,364,139,370,159,372,182,372,308,372,310,370,311,369,311,367,310,352,295,334,283,314,273,292,266,268,262,242,261,214,262,187,267,163,274,140,285,120,298,103,314,87,333,74,355,64,377,56,401,50,426,47,453,46,482,47,511,51,539,57,565,65,589,75,611,88,630,102,648,118,663,137,676,157,687,179,696,203,702,228,706,255,707,284,706,311,702,336,695,359,685,380,673,399,658,416,641,431,622,443,601,453,577,460,555,464,532,467,507],[372,487,371,514,366,537,359,558,349,578,336,594,320,606,301,616,280,621,257,623,234,621,213,616,194,606,179,594,166,578,157,559,149,537,144,511,142,482,143,458,146,436,152,417,159,400,173,379,190,363,209,351,232,344,257,342,284,344,307,352,327,364,343,380,356,402,363,420,368,440,371,462]]]],"m":[826,[[[763,344,763,10,760,2,753,0,678,0,670,2,668,10,668,324,666,348,661,369,653,387,640,404,626,416,608,426,589,431,567,433,545,431,525,426,508,417,492,404,479,388,470,370,465,349,463,326,463,10,460,2,453,0,378,0,370,2,368,10,368,324,366,348,361,369,353,387,340,404,326,416,308,426,289,431,267,433,245,431,226,426,208,417,194,404,181,388,173,370,168,349,166,326,166,10,164,2,156,0,80,0,72,2,70,10,70,499,72,506,80,509,156,509,164,506,166,499,166,465,166,463,168,462,169,462,171,463,187,479,205,492,225,503,247,510,272,515,299,516,324,515,346,511,367,505,386,496,408,481,427,462,442,439,445,437,448,439,461,457,476,473,493,486,512,497,532,505,553,511,576,515,599,516,628,514,655,509,679,500,700,487,719,470,732,454,743,436,752,416,758,394,762,370]]]],"L":[570,[[[82,10,82,690,84,698,92,700,168,700,176,698,178,690,178,87,179,84,182,83,527,83,534,80,537,73,537,10,534,2,527,0,92,0,84,2]]]],"u":[538,[[[383,509,458,509,466,506,468,499,468,10,466,2,458,0,383,0,376,2,373,10,373,47,373,49,372,50,370,49,368,48,353,31,337,17,317,7,296,-1,271,-5,245,-7,221,-6,198,-2,176,4,154,12,135,23,117,36,102,51,88,68,77,88,69,109,65,132,63,158,63,499,66,506,73,509,148,509,156,506,158,499,158,188,160,163,165,142,173,122,186,106,201,93,219,84,239,78,263,76,287,78,308,84,327,93,343,106,356,123,366,142,371,164,373,188,373,499,376,506]]]],"g":[543,[[[393,509,469,509,476,506,479,499,479,26,478,-3,475,-30,469,-55,462,-78,452,-98,440,-117,427,-133,410,-147,393,-159,373,-170,353,-179,330,-186,307,-192,282,-196,255,-198,227,-199,206,-198,177,-197,170,-194,167,-186,170,-117,171,-113,173,-110,176,-108,181,-108,198,-109,222,-109,254,-108,282,-104,307,-98,328,-89,345,-78,359,-63,369,-45,377,-24,381,1,383,29,383,47,383,49,382,50,380,50,378,49,363,34,346,22,326,12,305,5,281,1,255,0,230,1,205,5,182,12,159,22,138,34,118,49,101,66,86,86,74,109,65,134,60,153,57,175,54,199,53,226,52,256,53,288,54,316,57,342,62,364,67,384,76,407,87,428,100,448,116,465,134,480,155,494,176,504,199,511,223,516,249,517,275,516,300,511,322,504,343,495,361,482,378,467,380,466,382,466,383,466,383,468,383,499,386,506],[383,257,383,282,382,302,382,316,379,334,376,350,368,373,356,393,340,410,320,424,296,431,270,434,244,431,220,424,200,410,183,393,170,373,160,350,155,333,152,312,150,286,149,257,150,225,152,199,155,178,159,163,168,140,181,120,198,102,220,89,243,82,270,79,298,82,321,89,342,102,358,120,370,140,377,163,380,180,382,197,382,212,383,232]]]],"e":[536,[[[485,226,482,218,475,216,156,216,153,215,152,212,154,182,158,160,168,135,183,114,202,98,220,88,240,81,263,76,287,75,311,77,333,82,352,90,371,102,387,117,401,136,407,142,414,139,471,101,475,95,474,88,459,67,440,48,419,31,394,17,373,8,351,0,328,-5,303,-8,278,-9,250,-8,223,-4,199,3,176,11,155,23,136,37,119,53,104,71,91,91,80,114,73,134,67,156,62,179,59,204,57,230,56,257,56,285,58,310,60,332,63,351,67,368,76,394,87,419,102,440,119,460,139,477,158,489,178,499,199,507,221,513,245,516,270,517,298,516,324,513,347,508,369,501,388,491,406,480,421,466,434,451,446,434,457,414,465,393,473,370,478,345,482,318,484,297,485,274,485,251],[161,355,157,339,154,320,152,299,153,296,156,295,385,295,388,296,389,299,386,328,383,348,374,372,361,393,344,410,322,424,298,431,270,434,243,432,219,424,199,412,182,397,170,377]]]],"r":[371,[[[351,501,356,496,356,489,340,414,336,408,328,408,310,413,288,415,274,414,252,411,231,405,213,395,196,382,183,365,174,346,168,325,166,302,166,10,164,2,156,0,80,0,72,2,70,10,70,499,72,506,80,509,156,509,164,506,166,499,166,446,166,444,168,442,169,443,170,444,186,465,204,483,223,496,245,506,268,512,293,514,314,513,333,508]]]],"3":[524,[[[467,219,466,193,463,168,458,144,451,121,441,97,429,76,414,57,397,40,378,26,357,13,334,4,309,-3,283,-7,255,-8,227,-7,201,-2,176,5,152,16,130,29,111,45,94,63,79,83,67,105,57,129,51,150,46,177,44,209,46,216,54,219,131,219,138,216,141,209,144,178,149,156,158,133,170,113,186,97,206,85,229,77,255,75,279,77,300,83,318,92,334,106,347,123,357,144,364,166,369,192,370,222,369,247,366,270,361,292,354,313,343,332,330,347,315,360,297,368,277,373,254,375,235,371,211,360,208,358,205,358,200,359,197,363,159,415,158,419,157,422,158,425,160,429,331,612,332,616,329,617,63,617,56,620,53,627,53,690,56,698,63,700,451,700,458,698,461,690,461,618,460,612,456,606,304,440,303,438,303,436,304,435,307,434,332,430,354,424,374,414,393,402,410,388,424,372,436,353,447,332,454,312,460,290,464,268,466,244]]]],"8":[527,[[[475,199,474,174,471,150,465,128,457,107,447,87,434,66,417,47,398,31,376,17,356,8,335,1,313,-4,289,-7,264,-8,239,-7,215,-4,193,1,171,8,151,18,128,32,108,49,91,68,77,91,67,110,60,131,54,153,51,176,50,200,51,227,56,253,62,277,72,301,84,323,99,341,117,357,137,370,140,372,137,375,117,391,101,408,89,425,77,447,68,470,63,495,61,521,62,544,66,567,73,588,83,609,95,629,109,647,125,663,143,677,164,689,187,699,212,706,237,710,264,711,291,710,317,706,341,699,363,689,383,677,402,663,417,647,431,629,443,609,452,588,459,567,463,544,464,521,462,495,457,470,448,446,436,423,423,405,407,389,389,375,386,372,389,370,409,357,426,341,441,321,454,299,463,277,470,253,474,227],[156,521,158,496,164,473,175,454,187,438,202,425,220,416,240,411,263,409,286,411,306,416,324,426,339,438,352,455,361,473,367,495,369,522,366,549,356,573,346,589,334,602,319,613,302,621,283,626,262,628,242,626,224,621,207,613,192,602,180,588,170,572,160,546],[378,207,376,237,370,263,361,286,348,305,332,319,312,330,289,336,263,338,237,336,215,330,196,320,180,307,167,289,159,272,153,252,149,230,148,206,149,182,153,160,160,141,169,124,182,107,198,93,217,84,239,78,264,76,287,78,308,83,327,92,342,105,355,121,365,138,372,158,377,181]]]],"0":[566,[[[62,202,62,498,63,525,67,550,73,574,81,596,92,616,106,635,122,652,139,667,159,680,180,690,203,699,228,704,254,708,282,709,310,708,336,704,361,699,384,690,406,680,425,667,444,652,460,635,473,616,484,596,493,574,499,550,503,525,504,498,504,202,503,175,499,150,493,126,484,104,473,84,460,65,444,48,425,32,406,19,384,9,361,1,336,-5,310,-9,282,-10,254,-9,228,-5,203,1,180,9,159,19,139,32,122,48,106,65,92,84,81,104,73,126,67,150,63,175],[408,196,408,502,406,529,400,552,389,573,374,592,356,606,334,617,310,623,282,625,255,623,232,617,210,606,192,592,177,573,166,552,160,529,158,502,158,196,160,169,166,146,177,125,192,106,210,92,232,81,255,75,282,73,310,75,334,81,356,92,374,106,389,125,400,146,406,169]]]],"A":[630,[[[495,8,459,125,458,127,455,128,174,128,172,127,170,125,134,8,130,2,122,0,41,0,34,3,33,11,252,692,256,698,264,700,364,700,372,698,376,692,597,11,598,7,596,2,589,0,507,0,500,2],[199,204,429,204,431,204,432,206,433,207,433,209,317,580,316,582,314,582,312,582,311,580,195,209,195,207,196,206,197,204]]]],"U":[641,[[[75,222,75,690,78,698,85,700,161,700,168,698,171,690,171,220,173,195,178,172,186,151,198,132,212,115,230,101,250,89,271,81,295,77,321,75,347,77,370,81,392,89,412,101,429,115,444,132,455,151,463,172,468,195,470,220,470,690,472,698,480,700,556,700,564,698,566,690,566,222,565,195,561,170,555,146,546,123,536,102,522,81,507,63,490,47,471,33,450,20,427,10,402,2,377,-3,350,-7,321,-8,293,-7,265,-3,240,2,215,10,192,20,171,33,152,47,135,63,119,81,106,102,95,123,86,146,80,170,76,195]]]],"T":[574,[[[537,690,537,626,534,618,527,616,335,616,332,615,331,612,331,10,328,2,321,0,245,0,238,2,235,10,235,612,234,615,231,616,48,616,40,618,38,626,38,690,40,698,48,700,527,700,534,698]]]],"O":[622,[[[63,231,63,469,64,497,68,523,74,548,83,572,94,594,107,615,123,633,140,650,160,665,181,678,204,689,229,697,254,703,281,707,310,708,339,707,366,703,392,697,417,689,440,678,461,665,481,650,498,633,514,615,527,594,538,572,547,548,553,523,557,497,558,469,558,231,557,203,553,177,547,152,538,128,527,106,514,85,498,66,481,49,461,34,440,21,417,10,392,2,366,-4,339,-8,310,-9,281,-8,254,-4,229,2,204,10,181,21,160,34,140,49,123,66,107,85,94,106,83,128,74,152,68,177,64,203],[462,227,462,470,460,497,455,522,447,544,435,564,420,582,402,598,382,610,360,618,336,623,310,625,284,623,260,618,238,610,218,598,200,582,186,564,174,544,166,522,161,497,159,470,159,227,161,200,166,176,174,154,186,134,200,116,218,101,238,89,260,81,284,76,310,74,336,76,360,81,382,89,402,101,420,116,435,134,447,154,455,176,460,200]]]]};
function gsxEzTry(k, fn) { try { return fn(); } catch (e) { gsxRErr("gsxEz " + k, e); return null; } }
// the section's height map: behind the port the section above sy0 is drawn from the front's, stretched down to rt
// the calibre of the build in hand (9 or 380): set by gsxEzPost, gsxEzFrameParts and gsxEzFrame before they draw
var gsxEzCal = 9;
function gsxEzK(x) { var M = gsxEzM(), kr = (M.top - M.sy0) / (M.rt - M.sy0); return 1 + (kr - 1) * (1 - gsxSs(M.ease[0], M.ease[1], x)); }
function gsxEzYs(x, y) { var M = gsxEzM(); return y <= M.sy0 ? y : M.sy0 + (y - M.sy0) * gsxEzK(x); }
// the top's height at x (its centre line)
function gsxEzTop(x) { var M = gsxEzM(); return M.sy0 + (M.top - M.sy0) / gsxEzK(x); }
// how far the side stands in from the panel (mm) at (x, y): the nose's corners in plan (the whole section drawn in)
// and, off the raised panel, its height d
function gsxEzInset() {
  var M = gsxEzM(), N = M.N, nc = N - M.nr, P = M.pad, LG = M.ledge, PS = LG ? null : gsxShape(P.pts, 0, 0.15);
  var nose = function (x) { if (x <= nc) return 0; var u = Math.min(M.nr, x - nc); return M.nr - Math.sqrt(M.nr * M.nr - u * u); };
  var off = LG ? gsxEzLedge(LG) : function (x, y) { return P.d * Math.min(1, Math.max(0, (PS.d(x, y) + 0.12) / 0.24)); };
  var f = function (x, y) { return nose(x) + off(x, y); };
  f.nose = nose; f.off = off;
  return f;
}
// the .380's stepped side (GSX_EZ3.ledge): how far the side stands in at (x, y): d above the ledge's top (its slope from
// yb to ya, sharp at its outer edge and easing into the side above; both rising by rise[0..1] toward the rear block over
// rise[2..3]), nothing on the rear block (its round end: u[4] of the depth over u[0..1], the rest over u[2..3]), the ledge
// bevelled away at the nose over f
function gsxEzLedge(LG) {
  var ss = gsxSs, R = LG.rise, Uu = LG.u, F = LG.f;
  return function (x, y) {
    var b = 1 - ss(R[2], R[3], x), yb = LG.yb + R[0] * b, ya = LG.ya + R[1] * b;
    var t = Math.max(0, Math.min(1, (y - yb) / (ya - yb))), r = 1 - (1 - t) * (1 - t);
    var u = Uu[4] * ss(Uu[0], Uu[1], x) + (1 - Uu[4]) * ss(Uu[2], Uu[3], x);
    return LG.d * Math.max(r * u, ss(F[0], F[1], x));
  };
}
// ---- the slide
// the rear face's x at height y
function gsxEzRx(y) { var M = gsxEzM(), R = M.rear; return R.x0 + (y - M.bot) * R.lean; }
// the slide's section and outline, without the cuts: the section (the panel off its flats, the nose's corners in plan
// and at its top, the rear face's edges in plan and its top corner) and the side outline
function gsxEzSec() {
  var M = gsxEzM(), N = M.N, hw = M.hw, bot = M.bot, sm = gsxGkSmax, ins = gsxEzInset(), cm = M.chM, R = M.rear;
  var sec = gsxShape([[-hw, bot, 0.45], [hw, bot, 0.45], [hw, M.chY, 1.2], [cm[0], cm[1], cm[2]], [M.chZ, M.top, 1.5], [-M.chZ, M.top, 1.5], [-cm[0], cm[1], cm[2]], [-hw, M.chY, 1.2]], 0, 0.2);
  var yb = bot - 0.6, side = gsxShape([[gsxEzRx(yb), yb, 0.4], [N, yb, 0.6], [N, 12, 0], [gsxEzRx(12), 12, 0]], 0, 0.2);
  var nt = M.nt, nx0 = N - nt, rr = R.rr, xr = gsxEzRx(M.rt), re = R.re;
  var drop = function (x) {
    if (x > nx0) { var u = Math.min(nt, x - nx0); return nt - Math.sqrt(nt * nt - u * u); }
    if (x < xr + rr) { var w = Math.min(rr, xr + rr - x); return rr - Math.sqrt(rr * rr - w * w); }
    return 0;
  };
  var edge = function (x, y) { var u = gsxEzRx(y) + re - x; if (u <= 0) return 0; u = Math.min(re, u); return re - Math.sqrt(re * re - u * u); };
  var sd = function (x, y, z) {
    var az = Math.abs(z) + ins.nose(x) + edge(x, y), ys = gsxEzYs(x, y) + (y > M.chY ? drop(x) * Math.min(1, (y - M.chY) / 2) : 0), d = sec.d(az, ys), s = ins.off(x, y);
    if (y > M.sy0) d /= gsxEzK(x);
    if (s > 1e-4 && M.ledge) { var gx = (ins.off(x + 0.05, y) - ins.off(x - 0.05, y)) * 10, gy = (ins.off(x, y + 0.05) - ins.off(x, y - 0.05)) * 10; return sm(d, (az - (hw - s)) / Math.sqrt(1 + gx * gx + gy * gy), 0.2 * Math.min(1, s / 0.2)); }
    return s > 1e-4 ? sm(d, az - (hw - s), 0.2 * Math.min(1, s / 0.2)) : d;
  };
  return { sd: sd, side: side };
}
// the nose's lower corners bevelled (B.pts: the crease on the side face at |z| = w, [x, y] by falling y; the bevel
// running in B.k mm across per mm along, between B.y0 and B.y1; x1 past the part's front): the region cut away
function gsxEzBev(B, w, x1) {
  var P = B.pts, n = P.length, k = B.k, x0 = 1e9;
  for (var i = 0; i < n; i++) x0 = Math.min(x0, P[i][0]);
  var xs = function (y) {
    var j = 0;
    while (j < n - 2 && y < P[j + 1][1]) j++;
    var a = P[j], b = P[j + 1];
    return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);
  };
  return { f: function (x, y, z) {
    var sl = (xs(y + 0.05) - xs(y - 0.05)) * 10;
    return Math.max((w - k * (x - xs(y)) - Math.abs(z)) / Math.sqrt(1 + k * k * (1 + sl * sl)), y - B.y1, B.y0 - y);
  }, b: [x0 - 1, B.y0 - 0.5, -w - 1, x1, B.y1 + 0.5, w + 1] };
}
function gsxEzSdf() {
  var S = GSXS, M = gsxEzM(), N = M.N, hw = M.hw, bot = M.bot, sm = gsxGkSmax, SC = gsxEzSec(), sd = SC.sd, side = SC.side;
  var body = { f: function (x, y, z) { return sm(sd(x, y, z), side.d(x, y), 0.5); }, b: [-0.5, bot - 0.8, -hw - 0.6, N + 0.6, M.top + 0.6, hw + 0.6] };
  // the ears: the section moved out by w over the rear face's first L mm, below their top
  var EA = M.ear, ear = { f: function (x, y, z) {
    // a shell: the section moved out by w, no deeper than 1.2 mm under the flats (no flat region for the mesher)
    var az = Math.abs(z), d = sm(Math.max(sd(x, y, Math.max(az - EA.w, 0)), hw - 1.2 - az), side.d(x, y), 0.5);
    d = sm(d, x - (gsxEzRx(y) + EA.L), 0.45);
    return sm(d, y - EA.top, 0.9);
  }, b: [-0.5, bot - 0.8, -hw - EA.w - 0.6, gsxEzRx(EA.top) + EA.L + 0.6, EA.top + 0.6, hw + EA.w + 0.6] };
  if (!EA.off) body = S.blend(0.25, body, ear);
  var C = M.chin, cs = gsxShape(C.pts, 0, 0.15);
  var chin = { f: function (x, y, z) { var a = cs.d(x, y), b = Math.abs(z) - C.hw, r = C.r, pa = Math.max(a + r, 0), pb = Math.max(b + r, 0); return Math.min(Math.max(a + r, b + r), 0) + Math.sqrt(pa * pa + pb * pb) - r; },
    b: [cs.b[0] - 0.5, cs.b[1] - 0.5, -C.hw - 0.5, cs.b[2] + 0.5, cs.b[3] + 0.5, C.hw + 0.5] };
  if (M.bev) body = S.sub(body, 0.3, gsxEzBev(M.bev, hw, N + 1));
  var a = S.blend(0.5, body, chin);
  // a row of S&W's scales (as gsxSpSdf's): walls along x0 + k p + off(y) facing forward, the face ahead of each cut D
  // deep at its wall and running out at the next (the last at `end` when given)
  var row = function (x0, n, p, off, doff, y0, y1, fade, end) {
    var D = M.D, lo = 1e9, hi = -1e9, dep = function (w) { return D * (0.12 + 0.88 * Math.pow(w, 1.5)); };
    for (var yy = y0; yy <= y1; yy += 0.5) { var oo = off(yy); lo = Math.min(lo, oo); hi = Math.max(hi, oo); }
    var xe = end ? end : x0 + n * p;
    return { f: function (x, y, z) {
      var o = off(y), u = (x - x0 - o) / p, k = Math.floor(u), fr = u - k, dv = doff(y), cw = 1 / Math.sqrt(1 + dv * dv);
      var s = sd(x, y, z), yb = Math.max(y - y1, y0 - y), r = 1e9, F = fade ? 1 - gsxSs(y1 - fade, y1, y) : 1;
      if (k >= n - 1 && end) {
        // the last face: from its wall to `end`
        var xl = x0 + (n - 1) * p + o, L = xe + o - xl, w = Math.max(0, Math.min(1, 1 - (x - xl) / L));
        if (x >= xl && x <= xe + o) r = Math.max(-(x - xl) * cw, -dep(w) * F - s, yb);
      } else if (k >= 0 && k < n) r = Math.max(-fr * p * cw, -dep(1 - fr) * F - s, yb);
      if (k + 1 >= 0 && k + 1 < n) r = Math.min(r, Math.max((1 - fr) * p * cw, -D * F - s, yb));
      return r;
    }, b: [x0 + lo - 1, y0 - 0.5, -hw - 1, Math.max(x0 + n * p, xe) + hi + 1, y1 + 0.5, hw + 1] };
  };
  var R = M.rs, wv = 2 * Math.PI / R.lam, F = M.fl, tl = gsxTab(F.tab), dtl = function (y) { return (tl(y + 0.05) - tl(y - 0.05)) / 0.1; }, Bd = R.bend;
  var rb = Bd[0], ys0 = Bd[1] - rb, tm = rb * 0.99, km = tm / Math.sqrt(rb * rb - tm * tm);
  var bnd = function (y) { var t = y - ys0; if (t <= 0) return 0; var c = Math.min(t, tm); return rb - Math.sqrt(rb * rb - c * c) + (t - c) * km; };
  var dbnd = function (y) { var t = y - ys0; if (t <= 0) return 0; var c = Math.min(t, tm); return c / Math.sqrt(rb * rb - c * c); };
  var soft = [
    row(R.x0, R.n, R.p, function (y) { return R.lean * y + R.A * Math.sin(wv * (y - R.ph)) + bnd(y); }, function (y) { return R.lean + R.A * wv * Math.cos(wv * (y - R.ph)) + dbnd(y); }, bot - 2, R.top, R.fade),
    row(F.x0, F.n, F.p, tl, dtl, bot - 2, F.top, 0, F.end)
  ];
  var cuts = [], B = M.breech, c0 = C.pts[3][0];
  // underneath: the channel over the frame (from inside the plain rear face), the rear face's foot notched over the
  // frame's tab, the barrel's room from the breech face, the barrel's tube and bore through the nose, the firing pin's
  // channel, the guide rod's hole through the chin
  var ntc = M.notch, RM = M.room, rm = S.box(B - 2, RM[0], -22, RM[2] != null ? RM[2] : M.hood.top + 0.1, -RM[1], RM[1], 1.2);
  cuts.push(S.box(3.5, c0, -22, -5.6, -8.1, 8.1, 0.5), S.box(-1, ntc[0], -12, ntc[2], -ntc[1], ntc[1], 0.3));
  cuts.push({ f: function (x, y, z) { return Math.max(rm.f(x, y, z), B - 0.3 + 0.45 * Math.abs(z) - x); }, b: rm.b });
  cuts.push(S.cyl("x", 100, N - 10, 0, 0, M.tube + 0.15, 0), S.cyl("x", N - 12, N + 6, 0, 0, M.tube + 0.1, 0), S.cyl("x", 4.5, B - 6, 0, 0, 3.0, 0), S.cyl("x", c0 - 6, N + 4, Ds.SPRING_Y, 0, 2.2, 0));
  // the sights' dovetails
  cuts.push(S.box(M.rd[0], M.rd[1], M.rd[2], 13, -14, 14, 0), S.box(M.fd[0], M.fd[1], M.fd[2], 13, -14, 14, 0));
  cuts.push(S.box(-3, M.rd[0], M.rt - M.rl, 14, -14, 14, 0));
  // the ejection port through the right wall and over the top into the left chamfer
  // (the .380's rear edge stepped forward over the top: from yt at the side to xt at the top)
  // (.380, S&W's right photograph: its rear edge rises to yu, steps forward under the slide's top to xs at yt, then
  // rises to the top at xt: the indicator's arms fill that corner)
  var po = M.port, ps = gsxShape(po.xs ? [[po.x0, po.y, po.r], [po.x1, po.y, po.r], [po.x1, 30, 0], [po.xt, 30, 0], [po.xt, M.top, 0], [po.xs, po.yt, 0.4], [po.x0, po.yu, 0.6]]
    : po.xt ? [[po.x0, po.y, po.r], [po.x1, po.y, po.r], [po.x1, 30, 0], [po.xt, 30, 0], [po.xt, M.top, 1.0], [po.x0, po.yt, 1.0]] : [[po.x0, po.y, po.rr != null ? po.rr : po.r], [po.x1, po.y, po.r], [po.x1, 30, 0], [po.x0, 30, 0]], 0, 0.2);
  // (.380: below yo only as deep as zr, about the case rim's edge behind the breech: the port's rear face, seen edge on in
  // the side views, then stands 12 mm inside the recessed left side, where the renderer cannot show it through the wall)
  cuts.push({ f: po.zr != null ? function (x, y, z) { return Math.max(ps.d(x, y), Math.min(po.zr - z, Math.max(po.over - z, po.yo - y))); }
    : po.xb != null ? function (x, y, z) { return Math.max(ps.d(x, y), po.over - z, Math.min(po.xb - x, po.zb - z)); }
    : function (x, y, z) { return Math.max(ps.d(x, y), po.over - z); }, b: [po.x0 - 1, po.y - 1, po.over - 1, po.x1 + 1, 14, hw + 2] });
  // the indicator's slot, its rear end round, and the cross slot ahead of it over the breech
  var L = M.lci, sl = L.slot, br = L.bar;
  cuts.push({ f: function (x, y, z) { var u = Math.max(sl[0] + sl[2] - x, 0), dx = x > sl[1] ? x - sl[1] : 0; return Math.max(Math.hypot(u, z) - sl[2], dx, sl[3] - y); }, b: [sl[0] - 0.5, sl[3] - 0.5, -sl[2] - 0.5, sl[1] + 0.5, 13, sl[2] + 0.5] });
  // (9mm: the cross slot's edges rounded by L.bk, the left photograph's outline dipping from 68.5 into it; the edge at
  // the mesher's step otherwise comes out ragged)
  var xsl = S.box(br[0], br[1] + 0.3, br[3], 13, -br[2], br[2], 0.3);
  if (!L.bk) cuts.push(xsl);
  // the cross pin's counterbores, the extractor's slot in the right wall
  // (the counterbores from the side's face at the pin: on the .380 the stepped side)
  var PN = M.pin, zp = hw - gsxEzInset()(PN[0], PN[1]);
  cuts.push(S.cyl("z", zp - 0.6, zp + 2, PN[0], PN[1], PN[2], 0), S.cyl("z", -zp - 2, -zp + 0.6, PN[0], PN[1], PN[2], 0), S.cyl("z", -zp, zp, PN[0], PN[1], PN[3] + 0.05, 0));
  var E = M.ext, EZ = M.exz;
  cuts.push(S.box(E[0], B + 0.2, E[2] - 0.2, E[3] + 0.2, EZ[0], EZ[1], 0.2));
  // the left wall's foot: the slide stop's notch, the arch
  var SN = M.stopN, sns = gsxShape([[SN[0] - SN[4], bot - 2, 0], [SN[1] + SN[5], bot - 2, 0], [SN[1], SN[2], SN[3]], [SN[0], SN[2], SN[3]]], 0, 0.1), AR = M.arch;
  cuts.push({ f: function (x, y, z) { return Math.max(sns.d(x, y), z + 7.9); }, b: [SN[0] - 1, bot - 2.5, -hw - 1, SN[1] + 1, SN[2] + 0.5, -7.4] });
  cuts.push({ f: function (x, y, z) { return Math.max(Math.hypot(x - AR[0], y - AR[1]) - AR[2], z + 7.9); }, b: [AR[0] - AR[2] - 0.5, bot - 2, -hw - 1, AR[0] + AR[2] + 0.5, AR[1] + AR[2] + 0.5, -7.4] });
  var core = S.sub.apply(null, [a, 0.35].concat(cuts));
  if (L.bk) core = S.sub(core, L.bk, xsl);
  return S.sub.apply(null, [core, 0.15].concat(soft));
}
function gsxEzSlide() { return gsxPart().sdf("slide", gsxEzSdf(), 0.3, { lip: 1.0 }).out(); }
// the indicator's lever in its slot, its top flush with the slide's; the cross pin (its right end's hex socket, its
// left end hollow)
function gsxEzLci() {
  var M = gsxEzM(), L = M.lci.lev, rt = M.rt, h = L[2], HD = M.lci.head, sd = gsxEzSec().sd;
  var lev = { f: function (x, y, z) { var u = x < L[0] + h ? L[0] + h - x : (x > L[1] - h ? x - (L[1] - h) : 0); return Math.max(Math.hypot(u, z) - h, M.lci.slot[3] + 0.05 - y, y - (rt - 0.05)); }, b: [L[0] - 0.3, M.lci.slot[3] - 0.3, -h - 0.3, L[1] + 0.3, rt + 0.3, h + 0.3] };
  var hb = GSXS.box(HD[0], HD[1], M.lci.bar[3] + 0.05, 12, -HD[2], HD[2], 0.4), yb = M.lci.bar[3] + 0.05;
  var hf = { f: function (x, y, z) { return Math.max(hb.f(x, y, z), sd(x, y, z) - HD[3]); }, b: hb.b };
  // (.380, S&W's top photographs: the head is two arms flush with the slide's top either side of a lower plate the
  // lever rises from; the arms run forward to the port's top rear edge, the lever's round tip into the hood's notch)
  var AR = M.lci.arms;
  if (AR) {
    var a1 = GSXS.box(AR[0], AR[1], yb, 12, AR[2], AR[3], 0.3), a2 = GSXS.box(AR[0], AR[1], yb, 12, -AR[3], -AR[2], 0.3), pl = GSXS.box(AR[4], AR[5], yb, AR[6], -AR[3], AR[3], 0.3);
    hf = { f: function (x, y, z) { return Math.min(Math.max(Math.min(a1.f(x, y, z), a2.f(x, y, z)), sd(x, y, z) - HD[3]), pl.f(x, y, z)); }, b: [AR[4] - 0.5, yb - 0.5, -AR[3] - 0.5, AR[1] + 0.5, 12, AR[3] + 0.5] };
  }
  // (9mm, S&W's top photograph: one plate to ears[0] behind the hood's tongue, the arms running on either side of it,
  // the right one's outer end cut back in plan toward the port)
  var EA = M.lci.ears;
  if (EA) {
    var dk = (HD[1] - EA[3]) / (HD[2] - EA[2]), dn = Math.hypot(1, dk);
    hf = { f: function (x, y, z) { return Math.max(hb.f(x, y, z), sd(x, y, z) - HD[3], Math.min(x - EA[0], EA[1] - Math.abs(z)), (x - HD[1] + Math.max(0, z - EA[2]) * dk) / dn); }, b: hb.b };
  }
  // (9mm, S&W's top photograph: the head's legs fill the slot flush either side of the lever and round its rear end, the
  // lever showing through the head's plate in the same channel; the lever its own piece, so the gaps stay open)
  var RG = M.lci.ring, SL = M.lci.slot, hd = null;
  if (RG) {
    var xo = RG[0] + RG[1], xi = RG[2] + RG[3];
    var legs = { f: function (x, y, z) { return Math.max(Math.hypot(Math.max(xo - x, 0), z) - RG[1], RG[3] - Math.hypot(Math.max(xi - x, 0), z), x - HD[0] - 0.3, SL[3] + 0.05 - y, sd(x, y, z)); },
      b: [RG[0] - 0.3, SL[3] - 0.3, -RG[1] - 0.3, HD[0] + 0.6, rt + 0.5, RG[1] + 0.3] };
    var hc = hf;
    hd = GSXS.blend(0.1, legs, { f: function (x, y, z) { return Math.max(hc.f(x, y, z), RG[3] - Math.abs(z)); }, b: hc.b });
  } else lev = GSXS.blend(0.3, lev, hf);
  var P = M.pin, w = M.hw - gsxEzInset()(P[0], P[1]) - 0.55, b = new U();
  b.add("steel", gsxTurnZ([[-w, 0], [-w, P[3] - 0.1], [-w + 0.1, P[3]], [w - 0.1, P[3]], [w, P[3] - 0.1], [w, 0]], P[0], P[1], 18));
  var hx = new U().add("gsxEngrave", gsxTurnZ([[0, 0], [0, 0.55], [0.05, 0.55], [0.05, 0]], 0, 0, 6)).build().map(function (it) { it.geo.translate(P[0], P[1], w + 0.01); it.geo.computeBoundingBox(); it.geo.computeBoundingSphere(); return it; });
  var ho = new U().add("gsxEngrave", gsxTurnZ([[0, 0], [0, 0.6], [0.05, 0.6], [0.05, 0]], 0, 0, 16)).build().map(function (it) { it.geo.rotateY(Math.PI); it.geo.translate(P[0], P[1], -w - 0.01); it.geo.computeBoundingBox(); it.geo.computeBoundingSphere(); return it; });
  return gsxPart().sdf("black", lev, 0.12, { lip: 1.0 }).out().concat(hd ? gsxPart().sdf("black", hd, 0.12, { lip: 1.0 }).out() : [], b.build(), hx, ho);
}
// the extractor inside the slide's right wall, its claw at the breech showing in the port
function gsxEzExtractor() {
  var M = gsxEzM(), E = M.ext, EZ = M.exz, xc = E[5] != null ? E[5] : M.breech - 0.2, b = new U();
  // (.380, S&W's right photograph: only the hook's face shows, a strip 0.5 mm wide at the breech; the body ends inside
  // the wall at E[6] and reaches the hook deep in the port's rear, E[7] its outer face, black there as S&W's is)
  var xb = E[6] != null ? E[6] : xc;
  b.add("steel", X(xc, E[1], E[2], E[3], E[4], EZ[2]), X(E[0] + 0.2, xb, E[2] + 0.2, E[3] - 0.2, EZ[3], EZ[4]));
  if (xb < xc) b.add("black", X(xb - 0.3, xc + 0.05, E[2] + 0.2, E[3] - 0.2, E[4], E[7]), X(xb - 0.3, xb, E[2] + 0.2, E[3] - 0.2, E[7] - 0.05, EZ[3] + 0.05));
  var E2 = M.ext2;
  if (E2) b.add("steel", X(E2[0], E2[1], E2[2], E2[3], E2[4], E2[5]));
  return b.build();
}
// the sights (S&W's photographs): the rear's two wings over a notch running forward to the deck its screw stands on,
// two white dots, its rear face stippled low; the front's blade on its dovetail foot, one white dot
function gsxEzRear() {
  var M = gsxEzM(), R = M.rs2, sm = gsxGkSmax, wing = gsxShape(R.prof, 0, 0.15), wz = R.wz, fl = R.floor, bv = R.bev, yb = R.prof[0][1];
  var body = { f: function (x, y, z) {
    var az = Math.abs(z), d = sm(wing.d(x, y), Math.max(wz[0] - az, az - wz[1]), 0.3);
    d = Math.max(d, -Math.max(-(az - wz[1] + bv[1] - y) * Math.SQRT1_2, yb - y, x - bv[0]));
    d = Math.max(d, -Math.max(Math.hypot(x - R.scr[0], z) - R.cb, fl - y));
    return Math.min(d, sm(wing.d(x, y), Math.max(y - fl, az - wz[0] - 0.4), 0.2));
  }, b: [R.prof[0][0] - 0.5, M.rd[2] - 0.3, -wz[1] - 0.5, M.rd[1] + 0.5, 16.3, wz[1] + 0.5] };
  var f0 = R.prof[0], f1 = R.prof[R.prof.length - 1];
  var tex = function (x, y, z, nx) { return nx < -0.7 && x < f1[0] + 0.3 && y > M.rt + 0.2 && y < R.sty ? [1, 0, 0.3, 0.9] : null; };
  var out = gsxPart().sdf("black", body, 0.12, { lip: 1.0, tex: tex }).out();
  // (its base fills the dovetail as part of its own shape) the screw's round head on the deck, its hex socket
  var b = new U(), S = R.scr, yd = R.floor + 0.02;
  b.add("black", gsxTurnZ([[0, 0], [0, S[1]], [S[2] - yd - 0.15, S[1]], [S[2] - yd, S[1] - 0.2], [S[2] - yd, 0]], 0, 0, 28).rotateX(-Math.PI / 2).translate(S[0], yd - 0.02, 0));
  var hx = new U().add("gsxEngrave", gsxTurnZ([[0, 0], [0, 0.9], [0.06, 0.9], [0.06, 0]], 0, 0, 6)).build().map(function (it) { it.geo.rotateX(-Math.PI / 2); it.geo.translate(S[0], S[2] + 0.005, 0); it.geo.computeBoundingBox(); it.geo.computeBoundingSphere(); return it; });
  // the dots on the leaning rear face
  var lean = Math.atan2(f1[0] - f0[0], f1[1] - f0[1]), Dt = R.dot, xf = f0[0] + (Dt[0] - f0[1]) * Math.tan(lean), dots = new U();
  [-Dt[1], Dt[1]].forEach(function (zz) { var g2 = le(Dt[2], -0.05, 0.45, 0, 0, 16); g2.rotateZ(-lean); g2.translate(xf, Dt[0], zz); dots.add("white", g2); });
  return out.concat(b.build(), hx, dots.build());
}
function gsxEzFront() {
  var M = gsxEzM(), F = M.fs, b = new U(), d = M.fd;
  b.add("black", q(N(F.prof, 0.15), -F.hw, F.hw, 0.2, 1));
  b.add("black", z(d[0] + 0.05, d[1] - 0.05, d[2] + 0.02, M.top + 0.05, -M.fz, M.fz, 0.1));
  var p0 = F.prof[0], p1 = F.prof[5], lean = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]), xf = p0[0] + (F.dot[0] - p0[1]) * Math.tan(lean);
  var dot = new U().add("white", le(F.dot[1], -0.05, 0.45, 0, 0, 16)).build().map(function (it) { it.geo.rotateZ(-lean); it.geo.translate(xf, F.dot[0], 0); it.geo.computeBoundingBox(); it.geo.computeBoundingSphere(); return it; });
  return b.build().concat(dot);
}
// "9 SHIELD EZ" and "M2.0" on the left, reading front to rear, slanted (Barlow Regular, each word's width and place
// measured on the left photograph)
function gsxEzMarks() {
  var M = gsxEzM(), K = M.mark, ins = gsxEzInset(), hw = M.hw, words = K.words || ["9", "SHIELD", "EZ"], m2t = K.m2t || "M2.0", list = [];
  K.w.forEach(function (w, i) { var g = gsxSpWord(words[i], w[1], 1, GSX_EZF), s = w[2] / g.w; list.push([gsxSpWord(words[i], w[1], s, GSX_EZF), w[0], K.y]); });
  var m = K.m2, g2 = gsxSpWord(m2t, m[2], 1, GSX_EZF);
  list.push([gsxSpWord(m2t, m[2], m[3] / g2.w, GSX_EZF), m[0], m[1]]);
  return gsxMpLetters(list, K.sl, function (x, y) { return [x, y, -(hw - ins(x, y)) - 0.05]; }, [0, 0, -1], true);
}
// "9mm Luger" on the hood's right side, reading rear to front
function gsxEzHood(txt) {
  var H = gsxEzM().hood, g = gsxSpWord(txt, H.h, 1, GSX_EZFH), s = (H.x1 - H.x0) / g.w, w = gsxSpWord(txt, H.h, s, GSX_EZFH);
  return gsxMpLetters([[w, H.x1, H.y]], 0, function (u, v) { return [H.x0 + H.x1 - u, v, H.hw + 0.05]; }, [0, 0, 1], true);
}
// a mesh (non-indexed or indexed) with every triangle that crosses a plane x = c (c in xs; y or z with ax 1 or 2) cut
// along it: the pieces share the cut's points, their normals and uvs interpolated, so the surface stays as it was until
// it is moved
function gsxEzCutX(g0, xs, ax) {
  ax = ax || 0;
  var g = g0.index ? g0.toNonIndexed() : g0, A = g.attributes, P = A.position.array, Nr = A.normal ? A.normal.array : null, UV = A.uv ? A.uv.array : null;
  var oP = [], oN = [], oU = [];
  var vt = function (i) { return { p: [P[3 * i], P[3 * i + 1], P[3 * i + 2]], n: Nr ? [Nr[3 * i], Nr[3 * i + 1], Nr[3 * i + 2]] : null, u: UV ? [UV[2 * i], UV[2 * i + 1]] : null }; };
  var mix = function (a, b, t) {
    var n = null;
    if (a.n) { n = [0, 1, 2].map(function (k) { return a.n[k] + (b.n[k] - a.n[k]) * t; }); var L = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map(function (v) { return v / L; }); }
    return { p: [0, 1, 2].map(function (k) { return a.p[k] + (b.p[k] - a.p[k]) * t; }), n: n, u: a.u ? [a.u[0] + (b.u[0] - a.u[0]) * t, a.u[1] + (b.u[1] - a.u[1]) * t] : null };
  };
  var split = function (q, c) {
    var lo = [], hi = [];
    for (var k = 0; k < q.length; k++) {
      var a = q[k], b = q[(k + 1) % q.length], da = a.p[ax] - c, db = b.p[ax] - c;
      if (da <= 0) lo.push(a);
      if (da >= 0) hi.push(a);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)) { var m = mix(a, b, da / (da - db)); lo.push(m); hi.push(m); }
    }
    return [lo, hi];
  };
  for (var f = 0; f < P.length / 9; f++) {
    var qs = [[vt(3 * f), vt(3 * f + 1), vt(3 * f + 2)]], xa = Math.min(P[9 * f + ax], P[9 * f + 3 + ax], P[9 * f + 6 + ax]), xb = Math.max(P[9 * f + ax], P[9 * f + 3 + ax], P[9 * f + 6 + ax]);
    xs.forEach(function (c) {
      if (c <= xa || c >= xb) return;
      var nx = [];
      qs.forEach(function (q) { split(q, c).forEach(function (h) { if (h.length >= 3) nx.push(h); }); });
      qs = nx;
    });
    qs.forEach(function (q) {
      for (var k = 1; k + 1 < q.length; k++) [q[0], q[k], q[k + 1]].forEach(function (v) { oP.push(v.p[0], v.p[1], v.p[2]); if (Nr) oN.push(v.n[0], v.n[1], v.n[2]); if (UV) oU.push(v.u[0], v.u[1]); });
    });
  }
  var m = new Cr();
  m.setAttribute("position", new pn(new Float32Array(oP), 3));
  if (Nr) m.setAttribute("normal", new pn(new Float32Array(oN), 3));
  if (UV) m.setAttribute("uv", new pn(new Float32Array(oU), 2));
  m.computeBoundingBox(); m.computeBoundingSphere();
  return m;
}
// the hood's upper faces after the move (above the bore, outside the tube, behind its end into the tube): each
// triangle's own normal, so the chamfers shade as the flat faces they are (src: the mesh before, dst: after)
function gsxEzFlatUp(src, dst, x1) {
  var S = src.attributes.position.array, P = dst.attributes.position.array, Nn = dst.attributes.normal;
  if (!Nn || S.length !== P.length) return;
  var N = Nn.array;
  for (var f = 0; f < P.length; f += 9) {
    var ok = true;
    for (var v = 0; v < 9 && ok; v += 3) { var y = S[f + v + 1], z = S[f + v + 2]; ok = S[f + v] < x1 && y > 0.5 && Math.hypot(y, z) > 6.5; }
    if (!ok) continue;
    var ux = P[f + 3] - P[f], uy = P[f + 4] - P[f + 1], uz = P[f + 5] - P[f + 2], wx = P[f + 6] - P[f], wy = P[f + 7] - P[f + 1], wz = P[f + 8] - P[f + 2];
    var nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, L = Math.hypot(nx, ny, nz);
    if (L < 1e-9) continue;
    if (nx * N[f] + ny * N[f + 1] + nz * N[f + 2] < 0) L = -L;
    for (v = 0; v < 9; v += 3) { N[f + v] = nx / L; N[f + v + 1] = ny / L; N[f + v + 2] = nz / L; }
  }
  Nn.needsUpdate = true;
}
// (.380, S&W's top photographs: the hood's top runs back over the breech face in a tongue 9.4 mm across, the
// indicator's round tip resting in a half-round notch in its rear edge)
function gsxEzTongue() {
  var M = gsxEzM(), H = M.hood, T = H.tongue, bx = GSXS.box(T[0], T[1], T[3], H.top, -T[2], T[2], 0.25);
  var f = { f: function (x, y, z) { return Math.max(bx.f(x, y, z), T[4] - Math.hypot(x - T[0], z)); }, b: [T[0] - 0.5, T[3] - 0.5, -T[2] - 0.5, T[1] + 0.5, H.top + 0.5, T[2] + 0.5] };
  // (9mm: the notch's centre T[5] ahead of the rear edge; the tongue's foot square, flush with the hood drawn in under
  // it, so no groove shows along the joint)
  if (T[5] != null) {
    var bq = GSXS.box(T[0], T[1], T[3] - 1, H.top, -T[2], T[2], 0.25);
    f = { f: function (x, y, z) { return Math.max(bq.f(x, y, z), T[3] - y, T[4] - Math.hypot(x - T[0] - T[5], z)); }, b: f.b };
  }
  return gsxPart().sdf("black", f, 0.12, { lip: 1.0 }).out();
}
// S&W's barrel from the platform's: the hood's rear end at the breech face, the crown at the muzzle, the hood 15.5 mm
// across with its top flush with the slide's behind the port and falling over its last 12 mm (both side photographs'
// silhouettes), the tube 12.9 mm across; black
function gsxEzBarrel(g0, bb) {
  var M = gsxEzM(), H = M.hood, sx = (M.muz - M.breech) / (bb[3] - bb[0]), bore = function (it) { return it.mat === "rubber"; };
  // the hood's end into the tube: in the platform barrel's x, or (ttx) where it falls on this slide
  var TT = H.tt || H.ttx.map(function (v) { return bb[0] + (v - M.breech) / sx; }), FA = H.fall;
  // (.380: the platform's hood runs 7 mm past this one's, its flat sides one face each: cut across where this hood
  // falls and ends, or the sides would slant from the breech into the tube)
  var CX = H.cut ? H.cut.map(function (v) { return bb[0] + (v - M.breech) / sx; }) : null;
  // (.380, S&W's top photograph: the hood's top edges are 45-degree chamfers from ch on its sides up to the top, narrower
  // toward the front as the top falls; the side photographs show them as a dark band over the flat side)
  var CY = H.ch != null ? [H.ch * bb[4] / H.top] : null;
  var g = g0.map(function (it0) {
    var it = it0;
    if (CX && !bore(it0)) { var cg = gsxEzCutX(it0.geo, CX, 0); if (CY) cg = gsxEzCutX(cg, CY, 1); it = { geo: H.nar ? gsxEzCutX(cg, [0], 2) : cg, mat: it0.mat }; }
    var mv = (gsxPsMoved([it], 0, 0, function (x, y, z) {
      var xx = M.breech + (x - bb[0]) * sx;
      if (bore(it)) return [xx, y, z];
      var r = Math.hypot(y, z), t = gsxSs(TT[0], TT[1], x), s = gsxSs(5.0, 6.5, r);
      var hy = y + ((y > 0 ? y * (H.top / bb[4]) : y * H.bk) - y) * s, hz = z + (z * (H.hw / bb[5]) - z) * s;
      // the hood's top falling over its front (the 9mm's to 9.17 at the port's front)
      if (hy > FA[3]) hy -= FA[0] * gsxSs(FA[1], FA[2], xx) * Math.min(1, (hy - FA[3]) / (H.top - FA[3]));
      if (H.ch != null && s > 0.999) { var lim = H.chk ? H.hw - (hy - H.ch) * H.chk : H.hw + H.ch - hy; if (Math.abs(hz) > lim) hz = (hz < 0 ? -1 : 1) * Math.max(0, lim); }
      // (9mm: behind nar[0] the hood drawn in to the tongue's width, its top under the tongue a shallow valley from nar[2]
      // on the centre line (cut there): inside the tongue, and sloping, so no face under it is seen edge on from the side)
      if (H.nar && s > 0.999 && xx < H.nar[0]) { if (Math.abs(hz) > H.nar[1]) hz = (hz < 0 ? -1 : 1) * H.nar[1]; var rf = H.nar[2] + 0.3 * Math.abs(hz); if (hy > rf) hy = rf; }
      var k = r <= 4.55 ? 1 : (4.5 + (Math.min(r, 7.2) - 4.55) * (M.tube - 4.5) / 2.65) / r;
      return [xx, hy + (y * k - hy) * t, hz + (z * k - hz) * t];
    }) || [it])[0];
    if (H.ch != null && !bore(it0)) gsxEzFlatUp(it.geo, mv.geo, TT[0]);
    return mv;
  });
  return g.map(function (it) { return it.mat === "steel" ? Object.assign({}, it, { mat: "black" }) : it; });
}
// after the platform has assembled a Shield EZ: S&W's slide and the parts in it on the factory slide, S&W's frame
// parts on its frame (gsxEzTag); true for the Shield EZ (gsxMpPost then leaves it)
// what the parts' labels say on a Shield EZ: S&W lists it as "ACTION: INTERNAL HAMMER FIRED" with a "Grip safety", and
// "Disassembles without pulling trigger" (shop.smith-wesson.com); American Rifleman's review (2020) gives the rest: the
// hammer is internal and low; the grip safety, pinned at the frame's bottom, works the trigger bar through the
// disconnector, and until it is pressed a safety in the slide keeps the firing pin from moving forward even when the
// hammer strikes it; the trigger draws the trigger bar back until the connector trips the sear and the hammer falls.
// The striker platform's own words (a striker, GLOCK's takedown tabs) are wrong on it. Both calibres are hammer fired,
// so these hold for the .380 while it is still on the platform's drawing.
var GSX_EZW = {
  ids: /^smith-wesson-mp(9|380)-shield-ez/,
  slide: ["cocks the striker", "pushes the internal hammer back to cocked"],
  striker: ["Firing pin", "Spring-loaded firing pin in the slide, struck by the internal hammer. Until the grip safety is squeezed, a safety in the slide keeps it from moving forward."],
  "trigger-bar": [null, "Links the trigger to the sear. Squeezing the grip safety lifts it into play; the trigger then draws it back until the sear lets the hammer fall."],
  "trigger-housing": ["Fire control housing and ejector", "Holds the internal hammer and its sear, low at the back of the frame under the slide. The steel ejector kicks the empty case out through the port."],
  // gsxOwnBlurb: the app's note for other makers' striker triggers (real_fit.js) is not this one's
  trigger: [null, "Pulling it draws the trigger bar back until the sear lets the internal hammer fall. The pistol fires only while the grip safety is squeezed."]
};
function gsxEzWords(P) {
  var W = GSX_EZW;
  P.forEach(function (p) {
    if (!p) return;
    if (p.key === "slide") { if (typeof p.blurb === "string") p.blurb = p.blurb.replace(W.slide[0], W.slide[1]); return; }
    var w = W[p.key];
    if (!w || p.key === "ids" || !Array.isArray(w)) return;
    if (w[0]) p.name = w[0];
    p.blurb = w[1];
    if (p.key === "trigger") p.gsxOwnBlurb = true;
  });
}
function gsxEzPost(res, t) {
  var M = GSX_EZ;
  if (t && res && res.parts && GSX_EZW.ids.test(t.firearmId || "")) gsxEzTry("words", function () { gsxEzWords(res.parts); return 1; });
  if (!t || !M.ids[t.firearmId]) return false;
  if (!res || !res.parts) return true;
  var P = res.parts, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var cache = function (k, fn) { return H("pistol/ez/" + k, function () { return gsxEzTry(k, fn); }); };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var sl = Ko(t, "slide"), slp = sl && sl.p, cal = M.ids[t.firearmId];
  gsxEzCal = cal;
  if (!(slp && slp.mat !== "stainless" && !slp.optic && /^pf-sl-/.test(sl.id))) return true;
  var ps = by("slide"); if (!ps || !ps.geo) return true;
  put("slide", cache("slide/" + cal, function () { return gsxByMat(gsxEzSlide().concat(gsxEzTry("marks", gsxEzMarks) || [], gsxEzTry("lci", gsxEzLci) || [])); }));
  put("extractor", cache("extractor/" + cal, gsxEzExtractor));
  // S&W's slide has a plain rear face: no back plate (a back plate of another maker is left as it is)
  if (!Ko(t, "backplate")) { for (var i = P.length - 1; i >= 0; i--) if (P[i] && P[i].key === "slide-cover-plate") P.splice(i, 1); }
  gsxEzStrikerIn(P);
  var si = Ko(t, "sights");
  if (!si || /^gx-si-factory/.test(si.id)) {
    put("rear-sight", cache("rear/" + cal, gsxEzRear));
    var fsp = put("front-sight", cache("front/" + cal, gsxEzFront));
    if (fsp) fsp.at = [0, 0, 0];
  }
  if (typeof gsxEzFrameParts === "function" && gsxEzTag(t)) gsxEzFrameParts(P, t);
  // the barrel: its hood's rear end at the breech face, its crown 1 mm proud of the nose; the calibre on the hood
  var bp = by("barrel"), bbl = Ko(t, "barrel");
  if (bp && bp.geo && (!bbl || /^pf-bbl-/.test(bbl.id))) {
    var bb = gsxMpBox(bp), g0 = bp.geo;
    bp.geo = H("pistol/ez/barrel/" + cal + "/" + ((g0[0] && g0[0].geo && g0[0].geo.uuid) || "x"), function () {
      return gsxByMat(gsxEzBarrel(g0, bb).concat(gsxEzTry("hood", function () { return gsxEzHood(cal === 380 ? "380 AUTO" : "9mm Luger"); }) || [],
        gsxEzM().hood.tongue ? gsxEzTry("tongue", gsxEzTongue) || [] : []));
    });
  }
  // (.380: its frame leaves a gap open over the dust cover, where S&W's right photograph shows the recoil spring only as
  // dim glints: its coils matte black, the guide rod as it was)
  var rsp = by("recoil-spring");
  if (cal === 380 && rsp && rsp.geo && rsp.geo.some(function (it) { return it.mat === "steel"; })) {
    var rg0 = rsp.geo;
    rsp.geo = H("pistol/ez/spring/" + cal + "/" + ((rg0[0] && rg0[0].geo && rg0[0].geo.uuid) || "x"), function () {
      return gsxByMat(rg0.map(function (it) { return it.mat === "steel" ? { geo: it.geo, mat: "rubber" } : it; }));
    });
  }
  return true;
}
// the platform's striker (here the firing pin) moved forward to sit 0.3 mm inside the plain rear face over the heights
// it spans
function gsxEzStrikerIn(P) {
  var st = null; P.forEach(function (p) { if (p && p.key === "striker") st = p; });
  if (!st || !st.geo || !st.geo.length) return;
  var sa = (st.at && st.at[0]) || 0, x0 = 1e9, y1 = -1e9;
  st.geo.forEach(function (it) { var A = it.geo.attributes.position; for (var i = 0; i < A.count; i++) { x0 = Math.min(x0, A.getX(i) + sa); y1 = Math.max(y1, A.getY(i)); } });
  var xf = gsxEzRx(y1);
  var dx = Math.max(0, xf + 0.3 - x0);
  if (!(dx > 0 && dx < 8)) return;
  var g0 = st.geo;
  st.geo = H("pistol/ez/striker/" + ((g0[0] && g0[0].geo && g0[0].geo.uuid) || "x") + "/" + dx.toFixed(2), function () {
    return g0.map(function (it) { var g = it.geo.clone(); g.translate(dx, 0, 0); g.computeBoundingBox(); g.computeBoundingSphere(); return { geo: g, mat: it.mat }; });
  });
}
// whether a build gets S&W's frame (real_pistol_ez_frame.js)
function gsxEzTag(t) { return typeof gsxEzFrTag === "function" ? gsxEzFrTag(t) : ""; }
// test hook (automated browsers only)
try { if (typeof window !== "undefined" && typeof navigator !== "undefined" && navigator.webdriver) window.__gsxEz = { M: GSX_EZ, Mc: gsxEzM, slide: gsxEzSlide, sdf: gsxEzSdf, tag: gsxEzTag, top: gsxEzTop }; } catch (e) {}
