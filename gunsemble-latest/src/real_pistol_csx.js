// Gunsemble photoreal pass, S&W CSX (item 12615): S&W's slide, barrel and sights at their own size, traced from S&W's
// photographs of the gun (the left one read as px = 899.1 - 6.712x, py = 265.8 - 6.712y, the right one as
// px = 181.1 + 6.73x, py = 250.0 - 6.73y: the scale from S&W's 6.10 in over each silhouette; the bore where the crown
// stands proud of the nose in both; x from the rear face's line at the top, which leans back 0.25 mm per mm toward its
// foot in both). The three-quarter ones for the section, the nose with its chin round the guide rod and the rear; the
// E-Series' top one (same slide, 7.92 px/mm) for the widths and the strip of grooves on the top. Lettering as S&W cuts
// it: "CSX" on the left as outlines, "9mm Luger" on the hood; S&W's roundel, the warning and the maker's lines are not
// drawn. The CSX E-Series 3.1 and 3.6 (items 13897, 13957: GSX_CSXE) on the same drawing, their own photographs laid on
// the CSX's at the same scale: the nose stepped in, a shallow cut low in each side of it, the optic cut's cover plate
// with its screws and pry notches, a screw in the rear sight's notch, "E-SERIES" boxed after "CSX"; the 3.6's slide and
// barrel 13.5 mm longer at the front.
var GSX_CSX = {
  ids: { "smith-wesson-csx-9mm": "csx", "smith-wesson-csx-e-series-3-1": "e31", "smith-wesson-csx-e-series-3-6": "e36" },
  // the section: the top flat zf each side, bevels down to ys at the sides, their edge with the side round es (the side
  // photographs magnified: outside the panels the dark band fades from 6.8 down to 5.0, its middle at 5.8; inside them
  // the panel's floor meets that round in a sharp edge at 6.4: a round of 2.4, so es 0.81, gsxSdRmax measuring from each
  // face and the faces turning 48.6 degrees, 2.4 (1 - cos 48.6); the top one: the flat 14.6 wide, the slide 23.0); the
  // rear face leaning back toward its foot, its top edge round rt (both outlines: 2.3 mm short of the face's line at the
  // top) and its corners in plan rr (the rear three-quarter one); the nose's top edge round nt
  N: 130.6, top: 9.8, bot: -10.7, hw: 11.5, lean: 0.25, ys: 6.1, zf: 7.3, er: 0.35, es: 0.81, rr: 2.5, rt: 3.0, br: 0.4, nt: 0.5, rib: null,
  // the shallow panel let into each side between the serrations (both side photographs magnified: its floor darkening
  // over 1.6 mm along the foot into a sharp line at -6.6, where the side under it is lit again; its ends leaning forward
  // 0.24 mm per mm up, faint over the floor, the lower corners round 3.0; the bevel's edge 0.4 to 0.8 higher inside it
  // than outside, so let in, not standing proud): the outline at y5, the left one from 28.15, the right one from 34.35
  // (the extractor's face let in with it, its shade changing there), both to 99.7; the floor d in, its edge round rf into
  // the walls (the 1.6 mm band); open over the top into the bevels' round. The warning on the right is cut under it (not
  // drawn)
  pan: { yb: -6.62, ln: 0.24, y5: -5, x: [[28.15, 99.7], [34.35, 99.7]], rc: 3.0, d: 0.45, rf: 3.1 },
  // the nose's chamfers from the side's edge: along x0 + k*y (the left photograph's dark band, 125.0 at y 4 and 121.7 at
  // -9.4, leaning as the serrations do), a degrees off the side toward the front face, their edge with the side round r
  ch: { x0: 123.6, k: 0.25, a: 22, r: 1.0 },
  // the chin round the guide rod under the nose: the block under the muzzle ahead of the frame is the slide's (on all
  // three guns' side photographs it reads as bright as the slide, not the frame; on the 3.6's front three-quarter ones it
  // runs unbroken to the front face round the spring's bore), from x0 inside the frame's dust cover to fb behind the
  // nose, its foot at bot (the side photographs: 1.9 over the frame's foot, -22.0 to -22.1 on the CSX's), its section's
  // lower corners round r (its lower 6 mm turn under on the three-quarter ones), its front edge round rf; its lower front
  // edge a long round el (the side photographs read every 0.5 mm: the front 0.15 back 3 mm over the foot, 1.0 back 0.5
  // over it; the foot rising 0.6 a mm behind the front, 1.6 half a mm behind: a quarter ellipse 1.8 along by 5 up); the
  // guide rod's flat end in it 13 mm under the bore (the left three-quarter photograph)
  chin: { x0: 112.0, hw: 8.75, bot: -22.1, r: 6.0, rf: 1.0, fb: 0.4, el: [1.8, 5.0] }, rod: [-13.0, 2.45],
  // the serrations (gsxBgFlutes; the dark creases at the rear walls read on both side photographs at y 5): seven at the
  // rear, five at the front, all leaning forward 0.265 mm per mm up, upright under yk; each a scoop with a half round at
  // both ends (rnd; magnified: the tops at 6.3, in the bevel's round, so drawn from yt over it, the feet at -8.75), its
  // floor falling straight from the crest ahead to its rear wall (lin; the lands read evenly lit), the wall drawn out
  // 15 degrees (dft), its crest all but sharp (kc) so the mesher snaps it (rounds of 0.3 at the slide's 0.25 mm cells
  // are left to the smooth mesh and came out toothed)
  fl: { d: 0.8, u1: 0, e: 0.8, rf: 1.6, Ll: 3.36, yl: -10.0, lin: 1, rnd: 1, yt: 6.7, dft: 0.27, kc: 0.12,
    rear: { x5: [4.36, 7.86, 11.26, 14.66, 18.06, 21.45, 24.84], sl: 0.265, yk: -7.2, yb: [-8.75, 0], r: 1.6 },
    front: { x5: [105.57, 108.92, 112.25, 115.56, 118.88], sl: 0.265, yk: -7.2, yb: [-8.75, 0], r: 1.6 } },
  // the port: through the right side from x0 to x1 above y (corners rr behind, rf ahead), its rear wall curving back
  // over rtr to xr at the bevel (the right photograph: a dark curve from 54.4 at y 1.5 up to 51.0 at the bevel), over the
  // top; across the top to the left bevel, down to ly there (the bevel's height at lz; the left photograph's outline
  // over the port, falling 0.9 mm from 56.5 to 83.3, is the barrel's hood standing over that wall), its rear edge
  // running from xr at the right bevel to lx at the left one, the corner there round lr in plan
  port: { x0: 54.4, x1: 83.6, y: -2.67, rr: 1.0, rf: 1.7, xr: 51.0, rtr: 3.4, ly: 8.45, lz: -8.8, lx: 56.5, lr: 3.5, xf: 83.45 },
  room: [53.2, 84.0, 7.6],
  // the extractor (the right photograph: a pill 5.1 tall from 22.9 to the port, round at its rear end) and its pin in an
  // oblong pocket in the right bevel (35.6 to 39.8); magnified, a dark band 1.0 mm wide along the slot's top edge and
  // along the bar's foot, the faces turned down from the light: the slot's edge round ek, the bar's er, the gap between
  ext: { x0: 22.9, x1: 54.4, y0: -3.57, y1: 1.49, t: 1.6, gap: 0.12, ek: 0.9, er: 0.8 },
  pin: { x0: 35.6, x1: 39.8, z: 9.25, w: 0.75, y: 7.0, r: 0.55, h: 7.9 },
  // the dovetails (under the sights' feet: the rear one 2.85 to 14.2 at the top, the front one 118.6 to 128.6)
  rd: [8.5, 8.2, 8.2, 0.577], fd: [123.6, 7.0, 8.4, 0.577],
  // the strip of grooves along the top (the E-Series' top photograph: six, 1.11 apart, from the port's front wall to
  // the front sight; the three-quarter ones: the same from the rear sight to the port)
  tg: null, tgr: { z: [-2.78, -1.67, -0.56, 0.56, 1.67, 2.78], r: 0.42, d: 0.3, runs: [[15.0, 54.4], [83.4, 117.4]] },
  // the notches in the left foot (the left photograph): the slide stop's, a ramp up from the foot at 86.55 to a round
  // top at -7.5, its rear wall upright at 77.3; and the half-moon (a round, centre and radius) for taking the stop out
  sn: { pts: [[86.55, -11.2, 0], [86.55, -10.73, 0.3], [84.76, -9.83, 1.0], [82.53, -9.24, 1.0], [81.49, -8.64, 0.8], [80.3, -7.67, 0.8],
    [79.4, -7.52, 0.8], [78.21, -7.75, 0.6], [77.54, -8.49, 0.3], [77.3, -10.73, 0.2], [77.3, -11.2, 0]], d: 2.4 },
  hm: { c: [69.4, -12.17], r: 2.44, d: 1.6 },
  // the barrel (3.1 in): its rear face at the breech, the hood to the port's front wall, its top under the slide's and
  // falling toward the front (the right photograph's outline in the port: 9.36 to 8.62), the right face from lo up to sy,
  // bevels to the top flat tw each side (the E-Series' top photograph: 9.3 wide); the crown 0.35 proud of the nose; the
  // hood's right rear corner cut for the extractor's claw
  bbl: { x0: 53.5, x1: 83.45, t0: 9.35, t1: 8.65, hw: 7.3, lo: -3.5, sy: 7.2, tw: 4.67, ch: 6.4, tube: 6.0, crown: -0.35, bore: 4.5,
    lug: [58.0, 74.0, -13.0, -5.0, 4.3], wh: null, xr: [55.6, 2.1, 5.6] },
  // "9mm Luger" on the hood's right face, reading rear to front (the right photograph: 57.94 to 81.86, cap 3.49 on its
  // foot at 1.93; S&W's face, as on the Shield EZ's hood: GSX_EZFH)
  hood: { h: 3.49, x0: 57.94, x1: 81.86, y: 1.93 },
  // the rear sight (the left photograph's outline): its front face leaning back from 14.17 to 12.98 at the top, the top
  // rising to 15.0 toward the rear, the rear face leaning as the slide's; 14.0 wide; a square notch; two white dots on
  // the rear face beside it; fine level serrations across the rear face
  rs: { prof: [[2.6, 8.6, 0], [2.85, 9.8, 0], [3.88, 14.72, 0.3], [4.33, 15.02, 0.3], [12.98, 14.57, 0.35], [14.17, 9.8, 0], [14.3, 8.6, 0]],
    hw: 7.0, notch: [1.7, 12.6], dots: [[3.45, 13.35, 0.78]], lean: 0.21 },
  // the front sight: a block on the dovetail's foot up to 11.0, the blade over it to 13.45, its front face leaning back
  // and its rear face leaning forward 0.3 per mm up, a white dot on the rear face
  fs: { prof: [[118.6, 8.6, 0], [118.6, 10.25, 0], [119.5, 13.2, 0.3], [119.8, 13.45, 0.3], [127.7, 13.45, 0.5], [128.0, 13.08, 0.3], [128.6, 10.25, 0], [128.6, 8.6, 0]],
    hw: 1.6, base: [4.2, 11.0], dot: [12.25, 0.72] },
  // "CSX" on the left side: each letter's outline as S&W cuts it (the left photograph at 11 times, the strokes' middles),
  // the line w wide
  side: { w: 0.3, L: [
    [[87.17, 3.75], [90.6, 3.75], [91.05, 3.61], [91.34, 3.28], [91.57, 2.73], [92.16, -0.03], [92.12, -0.6], [91.88, -0.95], [91.57, -1.04], [88.14, -1.04], [87.99, -0.03], [90.82, -0.03], [90.3, 2.43], [90.21, 2.56], [87.32, 2.56]],
    [[85.76, 3.75], [82.4, 3.75], [82.55, 2.56], [85.31, 2.56], [85.38, 1.98], [83.3, 1.98], [83.0, 1.76], [82.93, 1.46], [83.3, -0.33], [83.52, -0.85], [83.82, -1.04], [87.25, -1.04], [87.17, -0.03], [84.19, -0.03], [84.04, 0.82], [86.28, 0.82], [86.64, 1.09], [86.76, 1.53], [86.5, 2.95], [86.2, 3.47]],
    [[81.81, 3.75], [80.24, 3.75], [79.42, 2.43], [78.16, 3.75], [76.15, 3.75], [78.9, 1.39], [77.34, -1.04], [78.9, -1.04], [79.8, 0.57], [81.29, -1.04], [83.0, -1.04], [80.47, 1.39]]] }
};
// the CSX E-Series 3.1 and 3.6 (S&W items 13897 and 13957: the CSX with an optic cut; their side photographs laid on the
// CSX's at the same scale agree with its outline within 1 mm from the rear face to the front serrations)
var GSX_CSXE = {
  // how much longer the slide and barrel are at the front (the 3.6's four side photographs: 13.1 to 13.8; S&W's depths,
  // 6.10 and 6.60 in, are rounded), the front serrations, the nose's step and the frame staying put
  e31: { L: 0 }, e36: { L: 13.5 },
  // the nose's step: the sides stepping in st each from their edge along x0 + k*y (all four side photographs: from 123.1
  // to 123.5 at the bevel to 125.3 to 126.0 at the foot, leaning back at the top where the CSX's chamfer leans forward), a
  // degrees off the side (the 3.1's top photograph: 0.68 in at 126.8, 1.23 at 128.1; the lit face on the side ones 4.7
  // mm long), its edge with the side round re, its foot filleted rf into the nose; ahead of x1 the sides narrowing tp per
  // mm (the 3.6's top photograph), the nose's corners round rc in plan (the 3.1's top one: 3.44 in at 130.0)
  nose: { x0: 124.55, k: -0.16, a: 20, st: 1.6, re: 0.6, rf: 3.0, x1: 132.0, tp: 0.04, rc: 3.5 },
  // the shallow cut low in each side of the nose (all four side photographs read every 0.25 mm: a dark band 2 mm tall
  // under its top edge, a lit face under it down to the slide's foot; the band's top edge at -6.0 at x 130, rising 0.1
  // per mm to -5.0 at 142 on the 3.6, its rear end falling to the foot at 124.6, round r; the front three-quarter
  // ones: the face under the band nearly flush with the chin): the top edge (yt at xr, rising ks per mm), the rear end,
  // the band a chamfer h tall falling s per mm down from the stepped side to the face z out, the rim round k (the
  // renders read on the same grid: the top edge 0.2 lower, the band 0.2 shorter for the rim's shade)
  rec: { x0: 124.6, y0: -11.6, yt: -6.2, xr: 130.0, ks: 0.1, r: 3.0, h: 1.8, s: 0.5, z: 9.0, k: 0.4 },
  // the optic cut's cover plate (the top photographs: over the whole top, flat and bevels, from the rear sight's foot at
  // x0 to its front seam at x1; the side ones: its seam low on the bevel at sy, flush at its front seam on all four), its
  // skirt t thick; two screws (x, z out, head radius, head top, counterbore radius, counterbore floor: the side
  // photographs' far counterbores cut the silhouette either side of the heads, 14.6 to 21.5; the heads 0.55 proud,
  // domed: the rear three-quarter photographs show button heads; the top one at 22 px/mm: a lit ring to r 1.9 round a
  // six-lobe socket, the head's edge turning down outside it); the
  // pry notch low in each side near its front (both sides of both models: x from, to, its top, corner radius, how far
  // out it starts); its top a little under the slide's, dr at its rear and front edges (all four side photographs: the
  // outline 0.27 under the slide's top at 23 and 0.09 at 47, a step up at the front seam; the CSX's top is level there)
  plate: { x0: 14.4, x1: 48.0, t: 1.0, sy: 6.5, scr: [18.0, 7.2, 2.25, 10.35, 3.45, 8.5], pry: [42.25, 46.0, 8.0, 0.8, 7.5], dr: [0.335, 0.08] },
  // "E-SERIES" in a box after "CSX" on the left (the left photographs): the box's ends at its middle height, its foot and
  // top, line width, the ends leaning sl per mm up toward the rear (as the CSX's letters); the letters' cap height,
  // baseline and ends, reading front to rear
  box: { x0: 59.3, x1: 75.0, y0: -1.0, y1: 1.83, w: 0.22, sl: 0.2, cap: 1.5, base: -0.33, l0: 60.5, l1: 73.8 },
  // the rear sight, lower than the CSX's: its outline (the right photographs, which read the slide's top within 0.05:
  // the top 14.6 at 4.5 falling 0.10 per mm to 13.7 at 13.0, the rear face from 2.45 at the slide's top, the front
  // face's top corner round, its foot at 14.5 just over the plate's edge; below the slide's top it tucks in); across it
  // (the 3.1's top photograph at 25 px/mm, its edges read down three lines): each side a plane sloping in kt per mm up,
  // hb out at the slide's top (the top's edges 5.4 out at 6, 5.5 at 8 and 5.7 at 10 as the top falls; the side
  // photographs at 50 px/mm: the dark side face down to the bevel at 7.95; the rear three-quarter ones: a large face
  // turned up), the notch 5.3 wide; on each side's lower front a block standing out to z (the side photographs: a
  // light block x0 to x1 along its top at y, its front edge falling back to xf at yf, its corners round; the top
  // photograph: a lit bar 8.3 to 9.4 out beside the sight); the white dots on the ears' middles (the rear
  // three-quarter photographs); the screw in the notch's floor (centre x, z; head radius, its rim lit round a dark top;
  // counterbore radius and depth); its dovetail deeper than the CSX's (the side photographs: the foot's end a light
  // band on the bevel from 6.6 up to 7.9, 4.7 to 14.6 along its top and 4.3 to 15.0 along its foot), the foot filling
  // it out to the bevel
  rsc: { prof: [[1.85, 7.6, 0], [2.45, 9.8, 0], [3.77, 14.69, 0.45], [13.72, 13.68, 1.0], [14.5, 9.8, 0], [14.35, 8.6, 0], [14.3, 7.6, 0]],
    hb: 8.25, kt: 0.623, notch: [2.65, 12.6], dots: [[4.2, 13.5, 0.78]],
    tab: { x0: 7.8, x1: 13.2, y: 10.6, xf: 14.1, yf: 8.3, z: 9.4, r: 0.4 }, rd: [9.65, 8.72, 6.6, 0.31],
    c: [5.9, 0], r: 2.1, rc: 2.5, d: 1.0 },
  // the 3.6's chin: its front fb back at y0, then leaning back ln per mm down (its side photographs: 0.42 back at -10.5,
  // 3.2 at -20), its lower front edge round rf, no long round (el); the spring's bore in its front face (the front
  // three-quarter ones): radius, depth
  chin36: { y0: -10.5, ln: 0.28, rf: 2.0, el: null }, bore36: { r: 4.65, d: 8.0 }
};
// "E-SERIES": Barlow Medium's glyphs (SIL Open Font License; tools/gkfont.py), cap 700 units
var GSX_CSXEF = {"E":[598,[[[537,617,182,617,179,616,178,613,178,398,179,395,182,394,426,394,434,392,436,384,436,321,434,314,426,311,182,311,179,310,178,307,178,87,179,84,182,83,537,83,544,80,547,73,547,10,544,2,537,0,92,0,84,2,82,10,82,690,84,698,92,700,537,700,544,698,547,690,547,627,544,620]]]],"-":[400,[[[35,274,35,337,38,344,45,347,354,347,362,344,364,337,364,274,362,266,354,264,45,264,38,266]]]],"S":[588,[[[47,187,47,216,50,224,57,226,130,226,138,224,140,216,140,192,143,168,151,146,165,126,184,108,203,96,224,87,249,80,276,76,305,75,331,76,355,80,376,85,394,94,409,104,424,120,435,138,442,158,444,180,442,200,436,217,426,233,412,247,395,261,374,274,354,283,331,294,304,305,273,318,245,329,219,340,196,350,176,360,158,369,137,381,119,396,102,412,87,430,75,449,66,472,61,497,59,524,61,552,66,577,74,601,86,622,102,642,120,659,139,672,159,683,181,692,205,699,231,704,258,707,287,708,316,707,343,704,369,699,394,692,417,683,438,672,458,660,475,646,490,630,504,613,514,594,523,575,529,554,533,532,534,509,534,489,532,482,524,479,449,479,442,482,439,489,439,504,436,529,429,552,416,572,398,590,380,603,359,613,336,619,311,624,283,625,254,623,228,619,206,611,187,600,172,585,162,568,155,549,153,526,155,505,161,487,170,472,183,459,200,446,220,434,239,426,263,416,291,404,323,392,350,381,375,370,398,360,419,350,438,340,459,328,478,313,496,297,511,278,524,258,533,235,538,210,540,183,539,159,535,136,528,114,519,94,507,76,493,59,476,44,456,30,435,18,411,9,386,1,359,-4,329,-7,298,-8,268,-7,240,-4,213,1,188,7,164,16,143,26,123,38,106,52,91,67,78,84,67,102,58,122,52,142,48,164]]]],"R":[613,[[[470,7,330,306,328,308,326,309,182,309,179,308,178,305,178,10,176,2,168,0,92,0,84,2,82,10,82,690,84,698,92,700,361,700,390,698,417,694,443,686,466,675,488,661,507,645,523,626,537,605,548,582,556,556,560,530,562,501,561,474,556,448,549,425,539,403,526,382,510,364,492,349,471,336,449,325,424,317,422,315,422,312,567,12,568,10,568,7,566,2,560,0,481,0,474,2],[178,613,178,389,179,386,182,385,349,385,374,387,397,393,417,403,434,416,448,434,458,453,464,475,466,500,464,525,458,548,448,568,434,585,417,599,397,609,374,615,349,617,182,617,179,616]]]],"I":[260,[[[82,10,82,690,84,698,92,700,168,700,176,698,178,690,178,10,176,2,168,0,92,0,84,2]]]]};
// the drawing's table for a model (csx, e31, e36): the Bodyguard 2.0's under the CSX's, the E-Series' changes over them
var GSX_CSXM = {};
function gsxCsxM(v) {
  v = v || "csx";
  if (!GSX_CSXM[v]) {
    var M = Object.assign({}, GSX_BG, GSX_CSX), E = GSX_CSXE, V = E[v];
    M.bbl = Object.assign({}, GSX_BG.bbl, GSX_CSX.bbl); M.v = v;
    if (V) {
      var L = V.L, sh = function (p) { return [p[0] + L].concat(p.slice(1)); };
      M.N = GSX_CSX.N + L; M.en = E.nose; M.rec = E.rec; M.cv = E.plate; M.ebox = E.box; M.rsc = E.rsc; M.pin = null;
      M.rs = Object.assign({}, GSX_CSX.rs, { prof: E.rsc.prof, notch: E.rsc.notch, dots: E.rsc.dots }); M.rd = E.rsc.rd;
      M.fd = sh(GSX_CSX.fd);
      M.fs = Object.assign({}, GSX_CSX.fs, { prof: GSX_CSX.fs.prof.map(sh) });
      // the top's grooves only ahead of the port (the plate covers the top behind it), on to the front sight
      M.tgr = Object.assign({}, GSX_CSX.tgr, { runs: [[GSX_CSX.tgr.runs[1][0], GSX_CSX.tgr.runs[1][1] + L]] });
      if (L) { M.chin = Object.assign({}, GSX_CSX.chin, E.chin36); M.bore = E.bore36; }
    }
    GSX_CSXM[v] = M;
  }
  return GSX_CSXM[v];
}
// the slide's body without its cuts: the section, the leaning rear face with its round edges, the nose with its side
// chamfers (the E-Series': its sides stepped in), the panels let into the sides, the chin
function gsxCsxBody() {
  var S = GSXS, M = GSX_BG, N = M.N, hw = M.hw, top = M.top, bot = M.bot, ln = M.lean, cl = 1 / Math.sqrt(1 + ln * ln), rm = gsxSdRmax, C = gsxBgCham();
  var CH = M.ch, ca = CH.a * Math.PI / 180, cs = Math.sin(ca), cc = Math.cos(ca), cn = Math.sqrt(cs * cs * (1 + CH.k * CH.k) + cc * cc);
  var EN = M.en, ea = EN ? EN.a * Math.PI / 180 : 0, es = Math.sin(ea), ec = Math.cos(ea), en = EN ? Math.sqrt(es * es * (1 + EN.k * EN.k) + ec * ec) : 1;
  var x0 = ln * (bot - top) - 0.5;
  var sec = { f: function (x, y, z) {
    var az = Math.abs(z), ds = az - hw, dc = C.nz * az + C.ny * y - C.c, dt = rm(y - top, dc, M.er);
    var dr = (ln * (y - top) - x) * cl, dn = x - N, db = bot - y;
    if (EN) {
      // the step's ramp off the side, filleted at its foot into the narrower nose (union), its edge with the side round
      var dst = ((x - EN.x0 - EN.k * y) * es + ds * ec) / en, dnz = az - (hw - EN.st) + EN.tp * Math.max(0, x - EN.x1);
      var dse = rm(ds, -rm(-dst, -dnz, EN.rf), EN.re);
      return Math.max(rm(dse, dt, M.es), rm(ds, dr, M.rr), rm(dt, dr, M.rt), rm(dt, dn, M.nt), rm(db, dr, M.br), rm(dse, db, M.br), db,
        rm(dse, dn, EN.rc), rm(dn, db, 0.4));
    }
    var dch = ((x - CH.x0 - CH.k * y) * cs + ds * cc) / cn;
    return Math.max(rm(ds, dt, M.es), rm(ds, dr, M.rr), rm(dt, dr, M.rt), rm(dt, dn, M.nt), rm(db, dr, M.br), rm(ds, db, M.br), db,
      rm(ds, dch, CH.r), rm(dch, dn, 0.4), rm(dt, dch, 0.6), rm(dch, db, 0.4));
  }, b: [x0, bot - 0.5, -hw - 0.5, N + 0.5, top + 0.5, hw + 0.5] };
  var body = S.sub(sec, 0.15, gsxCsxPanel());
  // the chin: its section a U (the sides, the lower corners round r), its front fb behind the nose (the 3.6's leaning
  // back under y0, eased over 0.6 mm), the front's edge round rf, its lower front edge the long round el (a quarter
  // ellipse; its field shrunk along y, so never too large), its rear end inside the frame
  var CN = M.chin, xf = N - CN.fb, cr = CN.r, kl = CN.ln ? 1 / Math.sqrt(1 + CN.ln * CN.ln) : 1, EL = CN.el;
  var chin = { f: function (x, y, z) {
    var qz = Math.abs(z) - (CN.hw - cr), qy = CN.bot + cr - y, du = Math.min(Math.max(qz, qy), 0) + Math.hypot(Math.max(qz, 0), Math.max(qy, 0)) - cr;
    var u = CN.ln ? Math.max(0, CN.y0 - y) : 0, df = (x - xf + (CN.ln ? CN.ln * (u < 0.6 ? u * u / 1.2 : u - 0.3) : 0)) * kl;
    var d = Math.max(rm(df, du, CN.rf), CN.x0 - x, y - bot - 0.8);
    if (EL) { var ex = Math.max(0, x - xf + EL[0]) / EL[0], ey = Math.max(0, CN.bot + EL[1] - y) / EL[1]; d = Math.max(d, (Math.hypot(ex, ey) - 1) * EL[0]); }
    return d;
  }, b: [CN.x0 - 0.5, CN.bot - 0.5, -CN.hw - 0.5, xf + 0.5, bot + 1.3, CN.hw + 0.5] };
  return S.blend(0.6, body, chin);
}
// the panels let into the sides: the outline (its ends leaning ln per mm up from y5, the lower corners round rc) taken
// in so that the floor's round edge meets the side on it
function gsxCsxPanel() {
  var M = GSX_BG, P = M.pan, hw = M.hw, rc = P.rc, off = P.rf - Math.sqrt(2 * P.rf * P.d - P.d * P.d);
  return { f: function (x, y, z) {
    var X = P.x[z < 0 ? 0 : 1], xs = x - P.ln * (y - P.y5), hx = (X[1] - X[0]) / 2;
    var qx = Math.abs(xs - (X[0] + X[1]) / 2) - (hx - rc), qy = P.yb + rc - y;
    var p = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rc;
    return gsxSdRmax(p - off, hw - P.d - Math.abs(z), P.rf);
  }, b: [P.x[0][0] - 1, P.yb - 0.5, -hw - 1, Math.max(P.x[0][1], P.x[1][1]) + 4.5, M.top + 1, hw + 1] };
}
// the slide: the body with its cuts, then the serrations (sharp)
function gsxCsxSdf() {
  var S = GSXS, M = GSX_BG, N = M.N, hw = M.hw, top = M.top, bot = M.bot, R = M.room, B = M.bbl, CN = M.chin, cuts = [];
  // underneath: the channel over the frame's rails to the chin, the barrel's room, the tube's hole to the nose, the
  // firing pin's hole in the rear face, the guide rod's hole through the chin
  cuts.push(S.box(-8, CN.x0, bot - 8, -5.0, -8.3, 8.3, 0.4));
  cuts.push(S.box(R[0], R[1], -9.5, 9.5, -R[2], R[2], 0.5));
  cuts.push(S.cyl("x", R[1] - 0.5, N + 2, 0, 0, B.tube + 0.15, 0), S.cyl("x", -8, R[0] + 0.5, 0, 0, 1.1, 0), S.cyl("x", CN.x0 - 1, N + 2, M.rod[0], 0, M.rod[1] + 0.1, 0));
  // (the spring's room on into the chin, behind its front wall; on the 3.6 the spring's bore through it)
  cuts.push(S.cyl("x", CN.x0 - 1, N - 3.4, M.rod[0], 0, 4.3, 0.3));
  if (M.bore) cuts.push(S.cyl("x", N - M.bore.d, N + 2, M.rod[0], 0, M.bore.r, 0.3));
  // the port: the right side's window (its lower corners round) over the top; the top's opening on to the left bevel,
  // down to ly there (its corners on the left round in plan)
  var po = M.port, ys = M.ys;
  var pr = gsxShape([[po.x0, po.y, po.rr], [po.x1, po.y, po.rf], [po.x1, 20, 0], [po.xr, 20, 0], [po.xr - 0.05, ys, 0], [po.x0, ys, po.rtr]], 0, 0.15);
  var kz = (po.lx - po.xr) / (hw - po.lz), xz = po.xr - kz * (25 - hw);
  var pl = gsxShape([[po.lx, po.lz, po.lr], [po.xf, po.lz, 1.0], [po.xf, 25, 0], [xz, 25, 0]], 0, 0.15);
  cuts.push({ f: function (x, y, z) { return Math.min(Math.max(pr.d(x, y), -z), Math.max(pl.d(x, z), po.ly - y)); }, b: [po.xr - 1, po.y - 1, po.lz - 1, po.x1 + 1, top + 2, hw + 2] });
  // the extractor's slot in the right side, its rear end round, its edge round ek (cut on its own below)
  var E = M.ext, g = E.gap, er = (E.y1 - E.y0) / 2 + g, es = gsxShape([[E.x0 - g, E.y0 - g, er], [E.x1 + 1, E.y0 - g, 0], [E.x1 + 1, E.y1 + g, 0], [E.x0 - g, E.y1 + g, er]], 0, 0.1);
  var slot = { f: function (x, y, z) { return Math.max(es.d(x, y), hw - E.t - 0.1 - z); }, b: [E.x0 - 1, E.y0 - 1, hw - E.t - 0.6, E.x1 + 1.5, E.y1 + 1, hw + 2] };
  // the extractor pin's oblong pocket in the right bevel (on the E-Series under the cover plate: none shows)
  var Pn = M.pin;
  if (Pn) {
    var pc = (Pn.x0 + Pn.x1) / 2, ph = (Pn.x1 - Pn.x0) / 2 - Pn.w;
    cuts.push({ f: function (x, y, z) { return Math.max(Math.hypot(Math.max(0, Math.abs(x - pc) - ph), z - Pn.z) - Pn.w, Pn.y - y); }, b: [Pn.x0 - 0.5, Pn.y - 0.5, Pn.z - Pn.w - 0.5, Pn.x1 + 0.5, top + 1, Pn.z + Pn.w + 0.5] });
  }
  // the sights' dovetails (wider at the floor)
  [M.rd, M.fd].forEach(function (D) {
    cuts.push({ f: function (x, y, z) { return Math.max((Math.abs(x - D[0]) - D[1] / 2 - (top - y) * D[3]) / Math.hypot(1, D[3]), D[2] - y); }, b: [D[0] - D[1] / 2 - 3, D[2] - 0.5, -hw - 1, D[0] + D[1] / 2 + 3, top + 1, hw + 1] });
  });
  // the left foot's notches: the slide stop's and the half-moon
  var SN = M.sn, HM = M.hm;
  cuts.push(S.extrude(gsxShape(SN.pts, 0, 0.1), 3, 0.1, -(hw + 3 - SN.d)));
  cuts.push({ f: function (x, y, z) { return Math.max(Math.hypot(x - HM.c[0], y - HM.c[1]) - HM.r, z + hw - HM.d); }, b: [HM.c[0] - HM.r - 0.5, bot - 1, -hw - 1, HM.c[0] + HM.r + 0.5, HM.c[1] + HM.r + 0.5, -hw + HM.d + 0.5] });
  // the strip of grooves along the top: round-bottomed, each run's ends round
  var TG = M.tgr, tc = top - TG.d + TG.r;
  TG.runs.forEach(function (Rn) {
    cuts.push({ f: function (x, y, z) {
      var best = 9;
      for (var i = 0; i < TG.z.length; i++) best = Math.min(best, Math.hypot(z - TG.z[i], y - tc, Math.max(0, Rn[0] - x, x - Rn[1])) - TG.r);
      return best;
    }, b: [Rn[0] - 1, top - TG.d - 0.5, TG.z[0] - TG.r - 0.5, Rn[1] + 1, top + 0.6, TG.z[TG.z.length - 1] + TG.r + 0.5] });
  });
  var core = S.sub(S.sub.apply(null, [gsxCsxBody(), 0.2].concat(cuts)), E.ek, slot);
  // the E-Series' shallow cut low in each side of the nose: inside its outline (the top edge rising toward the front,
  // the rear end round into it), out past the band's chamfer (falling from the top edge h down to the face z out); its
  // rim round on its own
  var RC = M.rec;
  if (RC) {
    var ytl = function (x) { return RC.yt + RC.ks * (x - RC.xr); }, sn = Math.sqrt(1 + RC.s * RC.s);
    var rsh = gsxShape([[RC.x0, RC.y0, 0], [N + 3, RC.y0, 0], [N + 3, ytl(N + 3), 0], [RC.x0, ytl(RC.x0), RC.r]], 0, 0.1);
    core = S.sub(core, RC.k, { f: function (x, y, z) {
      var zc = RC.z + RC.s * Math.max(0, y - ytl(x) + RC.h);
      return Math.max(rsh.d(x, y), (zc - Math.abs(z)) / sn);
    }, b: [RC.x0 - 0.5, RC.y0 - 0.5, -hw - 1, N + 3.5, ytl(N + 3) + 0.5, hw + 1] });
  }
  return S.sub(core, M.fl.kc, gsxBgFlutes());
}
// the slide; on an E-Series with its optic cut (M.or) the cut taken out, filled by the cover plate (gsxCsxCover) or,
// with an optic on, only down to the floor (M.optic)
function gsxCsxSlide() {
  var M = GSX_BG, out = gsxCsxSdf();
  if (M.cv && M.or) { var pk = gsxCsxPocket(out, !M.optic), o0 = out; out = { f: function (x, y, z) { return Math.max(o0.f(x, y, z), -pk.f(x, y, z)); }, b: o0.b }; }
  return gsxPart().sdf("slide", out, 0.25, { lip: 1.0 }).out();
}
// the E-Series' optic cut as its cover plate fills it (the top photographs: across the whole top, from the rear sight's
// foot to the front seam): its floor at the platform's deck (Ds.DECK_Y, where an optic stands); round the sides (skirt)
// the plate's skirt t thick down to its seam at sy; with an optic on and the plate off the bevels under the floor are
// left whole (as on the Shield Plus)
function gsxCsxPocket(out, skirt) {
  var M = GSX_BG, P = M.cv, fl = Ds.DECK_Y;
  return { f: function (x, y, z) {
    var plan = Math.max(P.x0 - x, x - P.x1);
    return Math.max(plan, skirt ? Math.min(fl - y, Math.max(P.sy - y, -out.f(x, y, z) - P.t)) : fl - y);
  }, b: [P.x0 - 0.5, P.sy - 0.5, -M.hw - 0.7, P.x1 + 0.5, M.top + 0.7, M.hw + 0.7] };
}
// the cover plate, its own part (it comes off for an optic): the slide's solid inside the cut, less the screws'
// counterbores and the pry notches (a slot up from the skirt's foot, its top corners round), finished as the slide (the
// rear three-quarter photographs: the same black, no grain); the seams round it and the screws
function gsxCsxCover() {
  var M = GSX_BG, P = M.cv, sc = P.scr, PN = P.pry, o0 = gsxCsxSdf(), pk = gsxCsxPocket(o0, true), DR = P.dr;
  // (its top let down)
  var out = { f: function (x, y, z) { return Math.max(o0.f(x, y, z), y - M.top + DR[0] + (DR[1] - DR[0]) * Math.max(0, Math.min(1, (x - P.x0) / (P.x1 - P.x0)))); }, b: o0.b };
  var cb = [-1, 1].map(function (sg) { return GSXS.cyl("y", sc[5], 14, sc[0], sg * sc[1], sc[4], 0); });
  var pc = (PN[0] + PN[1]) / 2, ph = (PN[1] - PN[0]) / 2, yb = P.sy - 2, yc = (PN[2] + yb) / 2, hh = (PN[2] - yb) / 2, pr = PN[3];
  var pry = function (x, y, z) {
    var qx = Math.abs(x - pc) - (ph - pr), qy = Math.abs(y - yc) - (hh - pr);
    return Math.max(Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - pr, PN[4] - Math.abs(z));
  };
  var pl = { f: function (x, y, z) { return Math.max(out.f(x, y, z), pk.f(x, y, z), -cb[0].f(x, y, z), -cb[1].f(x, y, z), -pry(x, y, z)); }, b: pk.b };
  return gsxPart().sdf("slide", pl, 0.2, { lip: 1.0 }).out()
    .concat(gsxBgTry("csx seams", function () { return gsxCsxSeams(out); }) || [], gsxBgTry("csx screws", gsxCsxScrews) || []);
}
// the plate's seams: across the section at its rear and front edges (a ray every degree from the centre line, from the
// seam on one side over the top to the other's) and along each side at sy, broken at the pry notch; dark strips a
// hair off the surface
function gsxCsxSeams(sdf) {
  var M = GSX_BG, P = M.cv, PN = P.pry, w = 0.08, pos = [], nor = [];
  var grad = function (x, y, z) { var e = 0.02, gx = sdf.f(x + e, y, z) - sdf.f(x - e, y, z), gy = sdf.f(x, y + e, z) - sdf.f(x, y - e, z), gz = sdf.f(x, y, z + e) - sdf.f(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1; return [gx / l, gy / l, gz / l]; };
  var onS = function (x, y, z) {
    var lo = 0, hi = 1, i, d = Math.hypot(y, z), uy = y / d, uz = z / d, R0 = 4, R1 = 16;
    for (i = 0; i < 30; i++) { var m = (lo + hi) / 2, r = R0 + (R1 - R0) * m; if (sdf.f(x, uy * r, uz * r) < 0) lo = m; else hi = m; }
    var rr = R0 + (R1 - R0) * lo, p = [x, uy * rr, uz * rr], n = grad(p[0], p[1], p[2]);
    return [p[0] + n[0] * 0.03, p[1] + n[1] * 0.03, p[2] + n[2] * 0.03, n];
  };
  var D = M.rd, inD = function (p) { return p[1] > D[2] - 0.1 && p[1] < M.top - 0.1 && Math.abs(p[0] - D[0]) - D[1] / 2 - (M.top - p[1]) * D[3] < 0.1; };
  var strip = function (a, side) {
    for (var i = 0; i + 1 < a.length; i++) {
      if (inD(a[i]) || inD(a[i + 1])) continue;
      var A = a[i], B = a[i + 1], s0 = side, q = [[A[0] - s0[0] * w, A[1] - s0[1] * w, A[2] - s0[2] * w, A[3]], [A[0] + s0[0] * w, A[1] + s0[1] * w, A[2] + s0[2] * w, A[3]],
        [B[0] + s0[0] * w, B[1] + s0[1] * w, B[2] + s0[2] * w, B[3]], [B[0] - s0[0] * w, B[1] - s0[1] * w, B[2] - s0[2] * w, B[3]]];
      var e1 = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], e2 = [q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]];
      var fl = (e1[1] * e2[2] - e1[2] * e2[1]) * A[3][0] + (e1[2] * e2[0] - e1[0] * e2[2]) * A[3][1] + (e1[0] * e2[1] - e1[1] * e2[0]) * A[3][2] < 0;
      [[0, 1, 2], [0, 2, 3]].forEach(function (t) { (fl ? [t[0], t[2], t[1]] : t).forEach(function (k) { pos.push(q[k][0], q[k][1], q[k][2]); nor.push(q[k][3][0], q[k][3][1], q[k][3][2]); }); });
    }
  };
  var a0 = Math.atan2(P.sy, M.hw), cross = function (xf) {
    var a = [];
    for (var d = a0; d <= Math.PI - a0 + 1e-9; d += Math.PI / 180) a.push(onS(xf, Math.sin(d) * 20, Math.cos(d) * 20));
    return a;
  };
  strip(cross(P.x0 + 0.04), [1, 0, 0]); strip(cross(P.x1 - 0.04), [1, 0, 0]);
  [-1, 1].forEach(function (sg) {
    [[P.x0 + 0.04, PN[0] - 0.05], [PN[1] + 0.05, P.x1 - 0.04]].forEach(function (R) {
      var a = [];
      for (var x = R[0]; x <= R[1] + 1e-9; x += (R[1] - R[0]) / 24) a.push(onS(x, P.sy, sg * M.hw));
      strip(a, [0, 1, 0]);
    });
  });
  var g = new Cr();
  g.setAttribute("position", new pn(new Float32Array(pos), 3)); g.setAttribute("normal", new pn(new Float32Array(nor), 3));
  g.setAttribute("uv", new pn(new Float32Array(pos.length / 3 * 2), 2));
  g.computeBoundingBox(); g.computeBoundingSphere();
  return [{ geo: g, mat: "rubber" }];
}
// a screw's head standing up the y axis at (cx, cz): from y0 to its top y1, its top a low dome (its rim dome lower), its
// edge round er, a six-lobe socket (the top photographs: lobes round a dark middle) let in dp deep; the socket's floor
// dark
function gsxCsxHead(cx, cz, r, y0, y1, dome, dp, er) {
  var rm = gsxSdRmax, Rs = (r * r + dome * dome) / (2 * dome), yc = y1 - Rs, k = r / 2.25;
  er = er || 0.25;
  var lobe = function (x, z) { var dx = x - cx, dz = z - cz; return (Math.hypot(dx, dz) - k * (0.98 + 0.17 * Math.cos(6 * Math.atan2(dz, dx)))) * 0.7; };
  var head = { f: function (x, y, z) {
    var q = Math.hypot(x - cx, z - cz);
    return Math.max(rm(Math.hypot(q, y - yc) - Rs, q - r, er), y0 - y, -Math.max(lobe(x, z), y1 - dp - y));
  }, b: [cx - r - 0.3, y0 - 0.3, cz - r - 0.3, cx + r + 0.3, y1 + 0.3, cz + r + 0.3] };
  var floor = { f: function (x, y, z) { return Math.max(lobe(x, z) + 0.06, y1 - dp - 0.1 - y, y - (y1 - dp + 0.04)); }, b: [cx - 1.6 * k, y1 - dp - 0.3, cz - 1.6 * k, cx + 1.6 * k, y1 - dp + 0.3, cz + 1.6 * k] };
  return gsxPart().sdf("black", head, 0.05, { lip: 1.0 }).out().concat(gsxPart().sdf("gsxCavity", floor, 0.05, { lip: 1.0 }).out());
}
// the cover plate's two screws in their counterbores (the heads 0.55 proud of the top)
function gsxCsxScrews() {
  var P = GSX_BG.cv, sc = P.scr, out = [];
  [-1, 1].forEach(function (sg) { out = out.concat(gsxCsxHead(sc[0], sg * sc[1], sc[2], sc[5], sc[3], 0.7, 0.8, 0.3)); });
  return out;
}
// a closed outline (x, y) offset by d each way: the two edges of a line w wide along it (each corner mitred)
function gsxCsxOffset(P, d) {
  var n = P.length, a = 0, out = [], i;
  for (i = 0; i < n; i++) { var p = P[i], q = P[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; }
  var sg = a > 0 ? 1 : -1;
  for (i = 0; i < n; i++) {
    var A = P[(i + n - 1) % n], B = P[i], Cq = P[(i + 1) % n];
    var e1 = [B[0] - A[0], B[1] - A[1]], e2 = [Cq[0] - B[0], Cq[1] - B[1]], l1 = Math.hypot(e1[0], e1[1]), l2 = Math.hypot(e2[0], e2[1]);
    var n1 = [e1[1] / l1 * sg, -e1[0] / l1 * sg], n2 = [e2[1] / l2 * sg, -e2[0] / l2 * sg], m = [n1[0] + n2[0], n1[1] + n2[1]], ml = Math.hypot(m[0], m[1]);
    var k = ml < 1e-6 ? 1 : 2 / (ml * ml) * 1;
    k = Math.min(k, 4);
    out.push([B[0] + m[0] * k * d, B[1] + m[1] * k * d]);
  }
  return out;
}
// "CSX" on the left side: each letter's outline a line w wide, a hair proud of the panel's floor
function gsxCsxMarks() {
  var M = GSX_BG, K = M.side, z0 = -(M.hw - M.pan.d) - 0.05, shapes = [];
  K.L.forEach(function (P) {
    var o = gsxCsxOffset(P, K.w / 2), h = gsxCsxOffset(P, -K.w / 2);
    var s = new pt.Shape(o.map(function (p) { return new pt.Vector2(p[0], p[1]); }));
    s.holes.push(new pt.Path(h.map(function (p) { return new pt.Vector2(p[0], p[1]); })));
    shapes.push(s);
  });
  var geo = new pt.ShapeGeometry(shapes, 1), P = geo.attributes.position, Nn = geo.attributes.normal, I = geo.index.array, i;
  for (i = 0; i < P.count; i++) { P.setXYZ(i, P.getX(i), P.getY(i), z0); Nn.setXYZ(i, 0, 0, -1); }
  for (i = 0; i < I.length; i += 3) { var a = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = a; }
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  return [{ geo: geo, mat: "gsxEngrave" }];
}
// "E-SERIES" on the left side after "CSX" (the E-Series' left photographs): the box a line w wide round its outline (its
// ends leaning sl, the foot forward), the letters in Barlow Medium (GSX_CSXEF) slanted as the CSX's letters, reading
// front to rear, on the panel's floor
function gsxCsxEMarks() {
  var M = GSX_BG, B = M.ebox, z0 = -(M.hw - M.pan.d) - 0.05, ym = (B.y0 + B.y1) / 2, lo = B.sl * (ym - B.y0), hi = B.sl * (B.y1 - ym);
  var P = [[B.x0 + lo, B.y0], [B.x1 + lo, B.y0], [B.x1 - hi, B.y1], [B.x0 - hi, B.y1]];
  var o = gsxCsxOffset(P, B.w / 2), h = gsxCsxOffset(P, -B.w / 2);
  var s = new pt.Shape(o.map(function (q) { return new pt.Vector2(q[0], q[1]); }));
  s.holes.push(new pt.Path(h.map(function (q) { return new pt.Vector2(q[0], q[1]); })));
  var geo = new pt.ShapeGeometry([s], 1), Pp = geo.attributes.position, Nn = geo.attributes.normal, I = geo.index.array, i;
  for (i = 0; i < Pp.count; i++) { Pp.setXYZ(i, Pp.getX(i), Pp.getY(i), z0); Nn.setXYZ(i, 0, 0, -1); }
  for (i = 0; i < I.length; i += 3) { var a = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = a; }
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  var g1 = gsxSpWord("E-SERIES", B.cap, 1, GSX_CSXEF), wd = gsxSpWord("E-SERIES", B.cap, (B.l1 - B.l0) / g1.w, GSX_CSXEF);
  return [{ geo: geo, mat: "gsxEngrave" }].concat(gsxMpLetters([[wd, B.l1, B.base]], B.sl, function (u, v) { return [u, v, z0]; }, [0, 0, -1], true));
}
// "9mm Luger" on the hood's right face, reading rear to front
function gsxCsxHood() {
  var Hd = GSX_BG.hood, B = GSX_BG.bbl, g = gsxSpWord("9mm Luger", Hd.h, 1, GSX_EZFH), s = (Hd.x1 - Hd.x0) / g.w, w = gsxSpWord("9mm Luger", Hd.h, s, GSX_EZFH);
  return gsxMpLetters([[w, Hd.x1, Hd.y]], 0, function (u, v) { return [Hd.x0 + Hd.x1 - u, v, B.hw + 0.05]; }, [0, 0, 1], true);
}
// the extractor in its slot: a bar flush with the side, round at its rear end, its front end square at the port, its
// face let in with the right panel
function gsxCsxExtractor() {
  var M = GSX_BG, E = M.ext, hw = M.hw, r = (E.y1 - E.y0) / 2, es = gsxShape([[E.x0, E.y0, r], [E.x1, E.y0, 0.3], [E.x1, E.y1, 0.3], [E.x0, E.y1, r]], 0, 0.08);
  var bar = { f: function (x, y, z) { return gsxSdRmax(es.d(x, y), Math.max(hw - E.t - z, z - (hw - 0.06)), E.er); },
    b: [E.x0 - 0.5, E.y0 - 0.5, hw - E.t - 0.5, E.x1 + 0.5, E.y1 + 0.5, hw + 0.3] };
  return gsxPart().sdf("slide", GSXS.sub(bar, 0.1, gsxCsxPanel()), 0.1, { lip: 1.0 }).out();
}
// the extractor's pin standing in its pocket
function gsxCsxPinHead() {
  var Pn = GSX_BG.pin;
  if (!Pn) return [];
  return gsxPart().sdf("steel", GSXS.cyl("y", Pn.y - 0.5, Pn.h, (Pn.x0 + Pn.x1) / 2, Pn.z, Pn.r, 0.15), 0.06, { lip: 1.0 }).out();
}
// the rear sight: black, its outline extruded hw each side, a square notch, the foot in the dovetail, fine level
// serrations across the rear face; the two white dots on the rear face
function gsxCsxRear() {
  var M = GSX_BG, R = M.rs, sh = gsxShape(R.prof, 0, 0.1), hw = R.hw, NT = R.notch, top = M.top, ln = R.lean, cl = 1 / Math.sqrt(1 + ln * ln);
  // (the E-Series': its sides sloping in from hb at the slide's top)
  var RS = M.rsc, hm = RS ? RS.hb + 1.0 : hw, kn = RS ? Math.sqrt(1 + RS.kt * RS.kt) : 1;
  var side = RS ? function (x, y, az) { return (az - RS.hb + RS.kt * (y - top)) / kn; } : function (x, y, az) { return az - hw; };
  // (and the block on each side's lower front)
  var TB = RS ? RS.tab : null, tsh = TB ? gsxShape([[TB.x0, 7.0, 0], [TB.x0, TB.y, TB.r], [TB.x1, TB.y, TB.r], [TB.xf, TB.yf, 0], [14.3, 7.6, 0], [14.3, 7.0, 0]], 0, 0.05) : null;
  if (TB) hm = Math.max(hm, TB.z + 0.5);
  var body = { f: function (x, y, z) {
    var az = Math.abs(z), d = gsxSdRmax(sh.d(x, y), side(x, y, az), 0.35);
    if (tsh) d = Math.min(d, gsxSdRmax(tsh.d(x, y), az - TB.z, 0.3));
    return Math.max(d, -Math.max(az - NT[0], NT[1] - y));
  }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, -hm - 0.5, sh.b[2] + 0.5, sh.b[3] + 0.5, hm + 0.5] };
  // the E-Series' screw in the notch's floor: its counterbore
  var cbr = RS ? GSXS.cyl("y", NT[1] - RS.d, NT[1] + 6, RS.c[0], RS.c[1], RS.rc, 0) : null;
  var bd = cbr ? { f: function (x, y, z) { return Math.max(body.f(x, y, z), -cbr.f(x, y, z)); }, b: body.b } : body;
  var rx = R.prof[2][0] + 0.6, tex = function (x, y, z, nx) { return nx < -0.7 && x < rx && y > top + 0.35 ? [3, 10, 0.35, 0.9] : null; };
  var out = gsxPart().sdf("black", GSXS.union(bd, gsxBgFoot(M.rd, RS ? M.hw - 0.1 : hw)), 0.1, { lip: 1.0, tex: tex }).out();
  if (RS) out = out.concat(gsxCsxHead(RS.c[0], RS.c[1], RS.r, NT[1] - RS.d, NT[1] - 0.1, 0.3, 0.6));
  // the dots on the rear face (its line from the foot's corner up to the top's): discs a hair behind it, facing back
  var p0 = R.prof[1], p1 = R.prof[2], k = (p1[0] - p0[0]) / (p1[1] - p0[1]), a = Math.atan(k), b = new U();
  R.dots.forEach(function (D) {
    [1, -1].forEach(function (s) {
      var g = new pt.CircleGeometry(D[2], 28);
      g.rotateY(-Math.PI / 2); g.rotateZ(-a);
      g.translate(p0[0] + (D[1] - p0[1]) * k - 0.04, D[1], s * D[0]);
      b.add("white", g);
    });
  });
  return out.concat(b.build());
}
// the front sight: the blade on its block, the foot in the dovetail; a white dot on the blade's rear face
function gsxCsxFront() {
  var M = GSX_BG, F = M.fs, sh = gsxShape(F.prof, 0, 0.1), BS = F.base;
  var blade = { f: function (x, y, z) { return gsxSdRmax(sh.d(x, y), Math.abs(z) - F.hw, 0.25); }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, -F.hw - 0.5, sh.b[2] + 0.5, sh.b[3] + 0.5, F.hw + 0.5] };
  var blk = { f: function (x, y, z) { return gsxSdRmax(Math.max(sh.d(x, y), y - BS[1]), Math.abs(z) - BS[0], 0.3); }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, -BS[0] - 0.5, sh.b[2] + 0.5, BS[1] + 0.5, BS[0] + 0.5] };
  var out = gsxPart().sdf("black", GSXS.union(blade, blk, gsxBgFoot(M.fd, BS[0])), 0.1, { lip: 1.0 }).out();
  var D = F.dot, q0 = F.prof[1], q1 = F.prof[2], k = (q1[0] - q0[0]) / (q1[1] - q0[1]), g = new pt.CircleGeometry(D[1], 28);
  g.rotateY(-Math.PI / 2); g.rotateZ(-Math.atan(k)); g.translate(q0[0] + (D[0] - q0[1]) * k - 0.04, D[0], 0);
  return out.concat(new U().add("white", g).build());
}
// whether a build gets S&W's frame (real_pistol_csx_frame.js)
function gsxCsxTag(t) { return typeof gsxCsxFrTag === "function" ? gsxCsxFrTag(t) : ""; }
// the recoil spring fitted between the barrel's lug and the chin on S&W's rod line, the guide rod's flat end in the
// chin's hole flush with its front; on the 3.6 the spring's end in the bore 2 mm in, the rod's end behind it
function gsxCsxSpring(P, T) {
  var rp = null; P.forEach(function (p) { if (p && p.key === "recoil-spring") rp = p; });
  if (!rp || !rp.geo || !rp.geo.length) return;
  var b = gsxMpBox(rp), ax = (rp.at && rp.at[0]) || 0, ay = (rp.at && rp.at[1]) || 0, az = (rp.at && rp.at[2]) || 0;
  var M = T || gsxCsxM(), N = M.N, x0 = b[0] + ax, x1 = b[3] + ax, yc = (b[1] + b[4]) / 2 + ay, rod = M.rod[0];
  var SP = M.bore ? [74.5, N - 2.0, 0.95] : [74.5, N - 3.4, 0.95], HD = M.bore ? [N - 6.0, N - 3.0, M.rod[1] - 0.05] : [N - 3.4, N - M.chin.fb - 0.05, M.rod[1] - 0.05];
  if (!(x1 - x0 > 20 && x1 - x0 < 90)) return;
  var k = (SP[1] - SP[0]) / (x1 - x0), g0 = rp.geo;
  rp.geo = H("pistol/csx/spring/" + (M.v || "csx") + "/" + ((g0[0] && g0[0].geo && g0[0].geo.uuid) || "x") + "/" + k.toFixed(3) + "/" + yc.toFixed(2), function () {
    var g = gsxPsMoved(g0, 0, 0, function (x, y, z) { return [SP[0] + (x + ax - x0) * k - ax, rod + (y + ay - yc) * SP[2] - ay, (z + az) * SP[2] - az]; });
    var hd = gsxPart().sdf("steelBright", GSXS.cyl("x", HD[0], HD[1], rod, 0, HD[2], 0.3), 0.08, { lip: 1.3 }).out();
    hd.forEach(function (it) { it.geo.translate(-ax, -ay, -az); });
    return gsxByMat(g.concat(hd));
  });
}
// after the platform has assembled a CSX: S&W's slide and the parts that ride in it, where the build carries a plain
// factory slide (on an E-Series either factory slide: the optic-cut one with its cover plate, or an optic in the cut);
// S&W's barrel and sights where it carries the factory ones
function gsxCsxPost(res, t) {
  var v = t && GSX_CSX.ids[t.firearmId];
  if (!v) return false;
  if (!res || !res.parts) return true;
  if (typeof gsxCsxWords === "function") gsxBgTry("csx words", function () { gsxCsxWords(res.parts, t); });
  var P = res.parts, e = v !== "csx", by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  if (typeof gsxCsxFrameParts === "function" && gsxCsxTag(t)) gsxBgTry("csx frame parts", function () { gsxCsxFrameParts(P, t); });
  var sl = Ko(t, "slide"), slp = sl && sl.p;
  if (!(slp && slp.mat !== "stainless" && (e || !slp.optic) && /^pf-sl-/.test(sl.id))) return true;
  var ps = by("slide"); if (!ps || !ps.geo) return true;
  // the model's table; on an E-Series' optic-cut slide the cut (or), with an optic standing in it (optic)
  var T = gsxCsxM(v), or = e && !!slp.optic, opt = or && !!by("optic");
  if (or) T = Object.assign({}, T, { or: true, optic: opt });
  // the cache keys: the CSX's as they were; the E-Series' own, the 3.1's barrel and front sight shared with the CSX's
  var pre = "pistol/csx/" + (e ? v + "/" : ""), preL = "pistol/csx/" + (T.N !== GSX_CSX.N ? v + "/" : "");
  var cache = function (k, fn, sh) { return H((sh ? preL : pre) + k, function () { return gsxBgTry("csx " + k, function () { return gsxBgAs(T, fn); }); }); };
  put("slide", cache("slide" + (or ? "/or" + (opt ? "o" : "") : ""), function () {
    return gsxByMat(gsxCsxSlide().concat(gsxBgTry("csx marks", gsxCsxMarks) || [], (e ? gsxBgTry("csx e-series", gsxCsxEMarks) : gsxBgTry("csx pin", gsxCsxPinHead)) || []));
  }));
  put("extractor", H("pistol/csx/extractor", function () { return gsxBgTry("csx extractor", function () { return gsxBgAs(T, function () { return gsxByMat(gsxCsxExtractor()); }); }); }));
  // the cover plate in the platform's place for it; with an optic on, the optic stands on the cut's floor in its middle,
  // or, one longer than the cut, with its rear end at the cut's rear edge (the rear sight stands right behind it: it
  // can't reach over the sight)
  if (or) {
    put("optic-cover", cache("cover", function () { return gsxByMat(gsxCsxCover()); }));
    var op = by("optic");
    if (op) {
      var mn = 0;
      (op.geo || []).forEach(function (it) { var A = it.geo && it.geo.attributes && it.geo.attributes.position; if (A) for (var i = 0; i < A.count; i++) mn = Math.min(mn, A.getX(i)); });
      op.at = [Math.max((T.cv.x0 + T.cv.x1) / 2, T.cv.x0 + 0.2 - mn), Ds.DECK_Y, 0];
    }
  }
  if (!Ko(t, "backplate")) { for (var i = P.length - 1; i >= 0; i--) if (P[i] && P[i].key === "slide-cover-plate") P.splice(i, 1); }
  // the platform's striker is the firing pin here (struck by the hammer): fitted between the rear face and the breech
  var st = by("striker");
  if (st && st.geo && st.geo.length) {
    var sb = gsxMpBox(st), sa = (st.at && st.at[0]) || 0, s0 = sb[0] + sa, s1 = sb[3] + sa, f0 = -1.6, f1 = GSX_CSX.bbl.x0 - 0.3, g5 = st.geo;
    if (s1 - s0 > 10) st.geo = H("pistol/csx/pin/" + ((g5[0] && g5[0].geo && g5[0].geo.uuid) || "x"), function () {
      return gsxPsMoved(g5, 0, 0, function (x, y, z) { return [f0 + (x + sa - s0) * (f1 - f0) / (s1 - s0) - sa, y * 0.8, z * 0.8]; });
    });
  }
  var si = Ko(t, "sights");
  if (!si || /^gx-si-factory/.test(si.id)) {
    put("rear-sight", cache("rear", function () { return gsxByMat(gsxCsxRear()); }));
    var fsp = put("front-sight", cache("front", function () { return gsxByMat(gsxCsxFront()); }, true));
    if (fsp) fsp.at = [0, 0, 0];
  }
  var bbl = Ko(t, "barrel");
  if (!bbl || /^pf-bbl-/.test(bbl.id)) put("barrel", cache("barrel", function () { return gsxByMat(gsxBgBarrel().concat(gsxBgTry("csx hood", gsxCsxHood) || [])); }, true));
  gsxBgTry("csx spring", function () { gsxCsxSpring(P, T); });
  return true;
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxCsx = { M: gsxCsxM, E: GSX_CSXE, as: gsxBgAs, sdf: gsxCsxSdf, body: gsxCsxBody, off: gsxCsxOffset, pocket: gsxCsxPocket }; } catch (e) {}
