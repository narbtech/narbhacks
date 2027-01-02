// Gunsemble photoreal pass, S&W M&P9 Shield Plus (Dominic, 12-29: "fix this and any of the other ones that do look
// like this ... every detail should show that is on the gun"). The app drew the Shield Plus on the striker platform's
// slim slide and frame, which are GLOCK's shapes. This file draws S&W's own Shield Plus at its true size, from S&W's
// product photographs of item 13248 (shop.smith-wesson.com, read 2026-12-29/30: right, left, top and top-rear views,
// 7.33 px/mm from its 6.10 in length) and of item 14280 (the 10-round model, for its flush magazine). Engraved as S&W
// engraves them: "9 SHIELD PLUS" on the left flat and "9MM" on the barrel's hood; S&W's logos, name, address,
// warning text and serial number are not drawn.
// Measured (mm from the foot of the slide's rear face, and from the bore): the slide 149.75 long, its rear face leaning
// forward 14 degrees; flats up to 5.8 above the bore, convex chamfers to a top flat 13 across; seven scale serrations
// at the rear (S&W's scales, as on the M&P M2.0, 3.84 apart) and six arcs low at the front, open at the slide's foot;
// ahead of a curved edge at x 54-56 the side is cut back above a cove whose foot is 5.9 under the bore, 0.4 deep
// there and 0.68 where it meets the chamfer, the extractor's face cut with it, the band running down round the nose
// ahead of the lower band's bevel; the ejection port over the top into the left chamfer, the top
// opening running back over the hood to the breech face with the countersunk witness hole's half in the slide; the
// long extractor, its roll pin in a pocket milled into the right chamfer; the optics-ready models' cover plate (items
// 14095 and 13534) its own part over S&W's cut; the rear sight's seat cut down 1.4 mm to the dovetail's front; white-dot
// sights (the rear's square notch, two dots and set screw; the front's blade on a dovetail foot, one dot). The Thumb
// Safety model (item 13246): the manual safety's lever in its pocket on the left of the frame. The Performance Center
// carry kit (item 13255): three ports a side through the chamfers into the barrel's channel, fiber optic sights (two
// red rods in the rear's windowed wings, its rear face serrated; a green rod in the front post), the thumb safety; its
// barrel's own ports (S&W: "Ported barrel & slide") are not drawn, as no photo shows the barrel out of the slide.
var GSX_SP = {
  ids: { "smith-wesson-mp9-shield-plus": 1, "smith-wesson-mp9-shield-plus-threaded": 1, "smith-wesson-mp9-shield-plus-optics-ready": 1,
    "smith-wesson-mp9-shield-plus-thumb-safety": 1, "smith-wesson-pc-mp9-shield-plus-carry-kit": 1,
    // the M&P9 and M&P40 Shield M2.0 on this drawing (real_pistol_shield_m2.js, GSX_SH)
    "smith-wesson-mp-shield-9": 1, "smith-wesson-mp40-shield": 1 },
  // with S&W's manual thumb safety (items 13246 and 13255)
  ts: { "smith-wesson-mp9-shield-plus-thumb-safety": 1, "smith-wesson-pc-mp9-shield-plus-carry-kit": 1 },
  N: 149.75,                           // the nose (the barrel's crown stands 0.7 mm proud of it)
  top: 10.3, bot: -10.8, hw: 11.3,     // section: the top flat, the flats' foot, half width
  // the chamfers, convex: from the flats at chY steeply (58 degrees, the band's cut meeting them at 6.85 in both side
  // photos where the top photo has it 0.68 in; the extractor pin's pocket's foot at 8.0) to chM, then at 33 degrees
  // to the top flat chZ off the centre line (the rear-quarter photo's rounded chamfers)
  chY: 5.76, chM: [9.8, 8.16, 3.0], chZ: 6.5,
  rear: [-0.1, 5.45],                  // the rear face's x 0.6 mm under the foot, and at the top
  D: 0.8, p: 3.84,                     // serrations: the step at each wall, and the rear row's pitch
  // the rear row's scales end in a level edge at 6.5 (both side photos, zoomed), each wall turning into it on a
  // small arc (radius bend[0], level at bend[1]); the cut gone at top, fading over fade mm
  rs: { x0: 10.4, n: 7, yc: 0, lean: 0.32, A: 0.485, lam: 6, ph: -8, top: 6.55, bend: [0.6, 6.5], fade: 0.12 },
  fl: { x0: 118.9, n: 6, p: 3.79, top: -6.2, tab: [[-12, 0], [-10, 0], [-9, 0.15], [-8, 0.6], [-7.5, 1.0], [-7, 1.65], [-6.5, 2.9], [-6.2, 3.6]] },
  // the band cut back above the crease (both side photos' brightness rows and columns, and the top photo's chamfer
  // line, 12-30): its rear edge through the points `edge` (x, y, corner radius; it runs on across the extractor's
  // face), the crease's foot at y; the cut deepening from the rear edge over L mm (a ramp easing out: the top photo's
  // chamfer line steps in 0.5-0.75 mm from x 56 to 61), d0 deep at the top of the crease's cove and the face leaning
  // in to d1 where it meets the chamfer (yd1; the chamfer line stands 1 mm higher there than behind the band); at the
  // crease, and round the lower corner, a cove h tall (a circular arc from the face out to the lower flat); ahead of
  // the lower band's bevel edge (bev) the band runs down to the foot, cut in `nose` mm more a mm toward the nose
  band: { y: -5.9, edge: [[60.75, 14], [56.75, 6.0, 1.2], [56.1, 5.0], [55.25, 2.5], [54.75, 0.0], [53.95, -2.2], [53.6, -5.9, 3.8]],
    d0: 0.4, d1: 0.68, yd1: 6.85, h: 1.5, L: 5.0, bev: [[143.72, -5.9], [145.8, -10.6]], nose: 0.12 },
  nr: 3,                               // the nose's corners, in plan
  chin: [-17.0, 6.0, 9.0, 1.0],        // the recoil spring's ring: its foot, half width, from and to (behind the nose)
  port: { x0: 75.5, x1: 103.5, y: -4.9, r: 2.0, over: -7.6 },
  tab: [72.7, 76.1, 5.0],              // the top opening back to the breech face over the hood: x, half width
  // the witness hole: centre, radius at the top, the countersink's depth (45 degrees; both top photos' rows along the
  // centre line: 70.05-75.75 across the top, the plain bore from 71.5)
  wit: [72.9, 2.83, 1.4],
  ext: [44.5, 75.6, -2.6, 1.9, 2.2],   // the extractor's seat: x, y, its rear end's radius
  // the extractor's roll pin on the right chamfer (top and right photos): a pocket milled down into the chamfer to
  // a flat floor (centre x, z, half length, half width, corner radius, floor), the hollow pin standing in it (x, z,
  // radius, its bore, its top)
  pin: { pk: [58.2, 8.15, 2.14, 1.73, 1.0, 7.8], p: [58.2, 8.23, 0.85, 0.4, 8.1] },
  seat: [26.3, 8.9],                   // the rear sight's seat: the top cut down to 8.9 behind 26.3
  rd: [15.3, 26.3, 7.4],               // the rear sight's dovetail: x, floor
  fd: [138.9, 146.8, 8.6],             // the front sight's dovetail: x, floor
  breech: 72.7, muz: 150.45,           // the barrel: the hood's rear end, the crown
  bore: -0.48, tube: 6.75,             // the bore's height and the tube's radius: the muzzle's silhouette in both S&W side photos
  // the threaded model (S&W item 14095, barrel 3.7 in): its crown 15.24 mm further out, the thread protector's seat,
  // the protector (from, to, radius, front hole), its diamond knurl (diamonds round, pitch along)
  thr: { muz: 165.69, seat: 158.1, prot: [158.1, 169.9, 7.45, 5.3], kn: [64, 0.7] },
  // the threaded model is S&W's optics-ready one with night sights (item 14095: "OPTIC READY: YES", "SIGHTS: NIGHT
  // SIGHTS"), its barrel 13.9 mm across where it stands out of the nose (its right and top photos); the Optics Ready
  // model the same slide, plate and sights on the standard barrel (item 13534: "Slide cut for optics", "SIGHTS: NIGHT
  // SIGHTS"); the optic cut itself comes with the app's optic-cut slide (pf-sl-31)
  // the Performance Center carry kit (item 13255: "Ported barrel & slide", "SIGHTS: FIBER-OPTIC", "SAFETY: THUMB",
  // "OPTIC READY: NO"): the standard slide (laid over the standard's photos) with three ports a side, fiber sights
  vars: { "smith-wesson-mp9-shield-plus-threaded": { night: 1, tube: 6.95 }, "smith-wesson-mp9-shield-plus-optics-ready": { night: 1 },
    "smith-wesson-pc-mp9-shield-plus-carry-kit": { pc: 1, fiber: 1 } },
  // its ports (item 13255's top, side and three-quarter photos): three slots a side through the chamfers, x from and
  // to, 7.8 long; each opening runs from the top flat's edge (z 7.0, the top photo) to y 7.2 on the steep chamfer (the
  // side photo), so its walls are square to that chord (axis a, into the slide, as y and z) from its middle c (z, y),
  // the slot w across; cut through into the barrel's channel (dep along the axis)
  pcp: { x: [[112.7, 120.5], [121.6, 129.3], [130.3, 138.0]], c: [8.7, 8.59], a: [-0.774, -0.633], w: 4.39, dep: 7.0 },
  // its fiber optic sights (item 13255's side photo for lengths and heights, its top photo for widths: that photo's
  // perspective carries the sights' tops about 1 mm out along the slide). Rear: the wings' side outline (x, y, corner
  // radius), the wings from and to off the centre line (the notch 4 mm across), the notch's floor, the red rods (rear
  // end x, y, front end x, y, radius, off the centre line: falling 5.6 degrees to the muzzle with the wings' tops,
  // standing 0.55 mm out of the front), the windows over and beside them (x from, to) down to a sill under each
  // rod's axis, the rear face's serrations (pitch); the set screw (x, head radius). Front: the post's side outline,
  // its half width, the green rod (as the rear's), the windows through the post (x from, to; y from, to), the slot
  // over the rod (half width) and the cross over the middle post (x from, to, bar half width)
  fo: {
    rear: { prof: [[5.85, 8.9, 0], [25.9, 8.9, 0], [25.9, 11.9, 0.3], [24.85, 12.1, 0.15], [24.85, 13.0, 0.25], [24.2, 13.72, 0.35], [22.0, 13.76, 0.6], [8.6, 14.82, 0.5], [7.65, 14.8, 0.3]],
      wz: [2.0, 7.6], floor: [[5.85, 8.9, 0], [25.9, 8.9, 0], [25.9, 11.9, 0.3], [24.85, 12.1, 0.2], [7.3, 12.2, 0.3], [6.95, 12.1, 0.15]],
      rod: [7.45, 13.72, 25.4, 12.38, 0.95, 3.65], win: [[9.9, 15.5], [16.4, 22.1]], sill: 0.75, wall: 0.45, ser: 0.5, scr: [21.7, 1.36],
      // the windows' frame: the outer wall's top strip (its inner edge off the centre line, height) over the side
      // windows (their corners' radius), the wings' top falling from (x, y) to (x, y)
      frame: [7.2, 0.5, 0.35], top: [8.6, 14.82, 22.0, 13.76] },
    front: { prof: [[132.5, 9.95, 0], [147.45, 9.95, 0], [147.45, 14.25, 1.3], [133.2, 14.25, 0.8], [132.55, 10.3, 0]], hw: 1.6,
      rod: [132.7, 12.97, 147.4, 12.75, 0.88, 0], win: [[134.65, 139.5], [140.35, 145.2]], wy: [12.0, 13.85], slot: 0.9, x: [138.85, 141.15, 0.26] }
  },
  // its optic cover plate (top and side photos): the rear edge and the round tongue in its middle (rear end, radius),
  // the front edge, the sides' seam on the flats just under the chamfers; two M3 button-head screws standing 0.15 mm
  // proud of the top (x, z, head radius, counterbore radius, head height)
  plate: { x0: 29.9, tg: [27.6, 2.5], x1: 70.0, fc: 0.0083, sy: 5.6, scr: [40.3, 7.0, 2.85, 3.3, 1.65] },
  // its night sights (right photo): the rear's wings (longer, flat topped, stepped down ahead of the notch) and the
  // notch's floor; the tritium vials' height on the rear face
  ns: { wing: [[4.87, 8.9], [25.9, 8.9], [25.9, 9.7, 0.3], [24.6, 10.72, 0.4], [18.7, 11.1, 0.6], [18.7, 13.9, 0.5], [5.2, 14.83, 0.5], [4.87, 11.5]],
        floor: [[4.87, 8.9], [25.9, 8.9], [25.9, 9.6, 0.3], [24.6, 10.6, 0.3], [18.7, 11.0, 0.3], [4.87, 11.9, 0.2]], vy: 12.6, face: [4.87, 11.5, 5.2, 14.83] },
  mark: { x: 123.37, y: -2.5, h: 2.52, sx: [0.847, 1.069, 1.06], sl: 0.21, gap: [1.56, 1.54] },   // "9 SHIELD PLUS": front end, baseline, cap height, width per word, slant, gaps
  hood: { x0: 85.98, x1: 96.77, h: 3.95, z: 0.16 }                                  // "9MM": rear and front ends, cap height, centre line
};
// S&W's slide lettering: Barlow SemiBold (Jeremy Tribby, SIL Open Font License 1.1), whose stems match the photos' 0.46 mm at
// S&W's 2.52 mm capitals, with each word's width and place measured on the left photo (tools/gkfont.py, the glyphs
// "9SHIELDPU"); the barrel hood's stamped "9MM" in Barlow Medium (GSX_SPFH), whose letters and gaps match the top photo's
var GSX_SPF = {"9":[527,[[[477,478,477,173,475,147,470,122,462,99,450,78,435,59,418,42,397,27,374,14,355,6,333,0,311,-4,288,-7,263,-8,239,-7,216,-4,195,0,174,6,154,14,132,26,112,40,95,57,80,76,69,97,61,119,56,143,54,168,54,190,55,195,58,198,61,201,66,202,158,202,163,201,166,198,169,195,170,190,170,183,173,158,182,136,196,118,215,103,237,95,263,92,290,95,313,104,334,118,349,138,358,161,361,187,361,297,360,300,359,301,357,301,355,300,337,285,316,273,292,265,266,260,238,258,209,260,183,264,158,272,134,283,113,297,95,314,79,333,65,355,55,376,47,399,41,424,38,450,37,479,38,509,42,536,48,562,57,586,68,608,81,628,96,645,113,661,133,675,155,687,178,695,202,702,228,706,256,707,285,706,313,701,338,695,362,685,384,672,405,658,422,640,438,621,451,600,461,576,468,554,473,530,476,505],[361,484,360,508,355,531,348,551,337,571,322,586,304,597,283,604,258,606,234,604,213,597,195,587,180,571,168,552,160,529,155,506,153,481,155,452,161,427,171,404,183,387,198,373,215,364,235,358,257,356,280,358,301,364,318,374,333,388,345,406,354,429,359,455]]]],"S":[591,[[[42,193,42,218,43,223,46,226,49,229,54,230,143,230,148,229,152,226,154,223,155,218,155,199,158,177,165,157,178,139,196,122,214,112,234,103,256,97,281,93,308,92,337,94,362,98,383,107,400,118,417,137,428,159,431,185,427,211,414,232,401,245,385,257,366,268,348,276,326,286,301,296,271,308,244,318,219,328,196,338,175,348,156,357,135,370,116,384,98,401,82,420,70,440,60,464,55,490,53,518,54,542,58,565,65,587,74,606,86,625,100,642,117,657,136,671,157,682,180,691,204,699,230,704,258,707,288,708,317,707,345,704,372,699,397,691,420,682,442,671,462,658,480,643,496,627,510,610,522,590,530,570,537,548,541,526,542,502,542,485,541,480,538,476,535,474,530,473,440,473,435,474,432,476,429,480,428,485,428,496,426,519,418,539,406,558,390,576,373,587,354,596,333,603,309,607,283,608,257,607,234,602,214,595,198,585,181,568,170,546,167,520,171,493,183,471,195,459,211,447,231,436,249,428,272,419,299,408,330,397,357,386,382,376,405,366,425,357,444,348,464,336,483,322,500,305,516,286,530,266,539,242,545,216,547,188,546,163,542,140,535,118,525,97,513,78,498,61,480,45,463,33,444,22,424,13,402,5,378,-1,353,-5,327,-7,299,-8,274,-7,249,-5,226,-2,204,3,183,9,163,17,141,28,121,40,103,54,87,70,74,87,62,106,53,126,47,147,43,169]]]],"H":[637,[[[466,700,558,700,563,699,566,696,569,693,570,688,570,12,569,7,566,4,563,1,558,0,466,0,461,1,458,4,455,7,454,12,454,298,453,302,449,303,194,303,190,302,189,298,189,12,188,7,186,4,182,1,177,0,85,0,80,1,76,4,74,7,73,12,73,688,74,693,76,696,80,699,85,700,177,700,182,699,186,696,188,693,189,688,189,408,190,404,194,403,449,403,453,404,454,408,454,688,455,693,458,696,461,699]]]],"I":[262,[[[73,12,73,688,74,693,76,696,80,699,85,700,177,700,182,699,186,696,188,693,189,688,189,12,188,7,186,4,182,1,177,0,85,0,80,1,76,4,74,7]]]],"E":[592,[[[535,600,194,600,190,599,189,595,189,408,190,404,194,403,423,403,428,402,432,400,434,396,435,391,435,315,434,310,432,306,428,304,423,303,194,303,190,302,189,298,189,105,190,101,194,100,535,100,540,99,544,96,546,93,547,88,547,12,546,7,544,4,540,1,535,0,85,0,80,1,76,4,74,7,73,12,73,688,74,693,76,696,80,699,85,700,535,700,540,699,544,696,546,693,547,688,547,612,546,607,544,604,540,601]]]],"L":[571,[[[73,12,73,688,74,693,76,696,80,699,85,700,177,700,182,699,186,696,188,693,189,688,189,105,190,101,194,100,529,100,534,99,538,96,540,93,541,88,541,12,540,7,538,4,534,1,529,0,85,0,80,1,76,4,74,7]]]],"D":[618,[[[73,12,73,688,74,693,76,696,80,699,85,700,329,700,357,699,383,696,408,691,432,684,454,675,475,664,493,652,510,637,525,621,538,604,548,584,556,564,562,542,566,519,567,495,567,205,566,181,562,158,556,136,548,116,538,96,525,79,510,63,493,48,475,36,454,25,432,16,408,9,383,4,357,1,329,0,85,0,80,1,76,4,74,7],[194,100,334,100,359,102,382,108,401,119,418,134,432,152,442,173,449,196,451,223,451,476,449,503,443,527,433,548,419,566,402,581,382,592,359,598,333,600,194,600,190,599,189,595,189,105,190,101]]]],"P":[595,[[[566,492,565,468,562,445,556,424,549,403,539,384,524,362,506,342,486,326,462,312,442,302,420,295,398,290,373,287,348,286,188,286,184,285,183,281,183,12,182,7,180,4,176,1,171,0,79,0,74,1,70,4,68,7,67,12,67,689,68,694,70,698,74,700,79,701,354,701,379,700,402,697,424,692,445,684,465,675,488,661,508,644,525,624,540,602,549,582,556,561,562,539,565,516],[450,489,448,513,442,534,433,553,419,570,402,584,383,593,361,599,337,601,188,601,184,600,183,596,183,385,184,381,188,380,337,380,361,382,383,388,402,397,419,410,433,426,442,445,448,466]]]],"U":[636,[[[67,227,67,688,68,693,70,696,74,699,79,700,171,700,176,699,180,696,182,693,183,688,183,225,185,197,192,172,204,149,220,129,236,116,253,105,273,98,295,93,318,92,341,93,363,98,383,105,400,116,416,129,432,149,444,172,451,197,453,225,453,688,454,693,456,696,460,699,465,700,557,700,562,699,566,696,568,693,569,688,569,227,568,200,564,174,558,149,549,126,538,104,525,83,509,65,491,48,472,34,450,21,426,11,402,2,375,-3,347,-7,318,-8,289,-7,262,-3,235,2,210,11,187,21,165,34,145,48,128,65,112,83,98,104,87,126,78,149,72,174,68,200]]]]};
var GSX_SPFH = {"9":[525,[[[468,480,468,172,466,146,462,121,454,98,443,77,428,58,411,41,391,26,369,14,345,4,319,-3,292,-7,262,-8,233,-7,206,-2,181,4,158,14,136,26,117,40,101,57,87,76,76,96,68,118,64,141,62,166,62,186,64,194,72,196,148,196,156,194,158,186,158,177,160,156,165,136,174,119,187,104,203,92,220,83,240,78,262,76,285,78,306,83,324,92,341,105,355,121,364,139,370,159,372,182,372,308,372,310,370,311,369,311,367,310,352,295,334,283,314,273,292,266,268,262,242,261,214,262,187,267,163,274,140,285,120,298,103,314,87,333,74,355,64,377,56,401,50,426,47,453,46,482,47,511,51,539,57,565,65,589,75,611,88,630,102,648,118,663,137,676,157,687,179,696,203,702,228,706,255,707,284,706,311,702,336,695,359,685,380,673,399,658,416,641,431,622,443,601,453,577,460,555,464,532,467,507],[372,487,371,514,366,537,359,558,349,578,336,594,320,606,301,616,280,621,257,623,234,621,213,616,194,606,179,594,166,578,157,559,149,537,144,511,142,482,143,458,146,436,152,417,159,400,173,379,190,363,209,351,232,344,257,342,284,344,307,352,327,364,343,380,356,402,363,420,368,440,371,462]]]],"M":[715,[[[547,700,623,700,630,698,633,690,633,10,630,2,623,0,547,0,540,2,537,10,537,522,536,524,535,526,533,526,532,524,389,306,384,302,377,300,339,300,332,302,327,306,183,522,182,524,180,524,178,522,178,520,178,10,176,2,168,0,92,0,84,2,82,10,82,690,84,698,92,700,168,700,175,698,180,694,355,432,356,431,358,431,360,431,361,432,535,694,540,698]]]]};
// the chamfer's distance off the centre line at height y (its straight pieces)
function gsxSpChz(y) { var M = GSX_SP, c = M.chM; return y >= c[1] ? M.chZ + (M.top - y) * (c[0] - M.chZ) / (M.top - c[1]) : M.hw - (y - M.chY) * (M.hw - c[0]) / (c[1] - M.chY); }
function gsxSpTry(k, fn) { try { return fn(); } catch (e) { gsxRErr("gsxSp " + k, e); return null; } }
// a word in GSX_SPF (as gsxGkWord): h the cap height, sx the width
function gsxSpWord(s, h, sx, F) {
  var k = h / 700, pen = 0, u0 = 1e9, u1 = -1e9, sh = [];
  F = F || GSX_SPF;
  for (var i = 0; i < s.length; i++) {
    var g = F[s[i]];
    if (!g) { pen += 200 * k * sx; continue; }
    g[1].forEach(function (shape) {
      sh.push(shape.map(function (r) {
        var pts = [];
        for (var j = 0; j < r.length; j += 2) { var u = pen + r[j] * k * sx; pts.push([u, r[j + 1] * k]); if (u < u0) u0 = u; if (u > u1) u1 = u; }
        return pts;
      }));
    });
    pen += g[0] * k * sx;
  }
  sh.forEach(function (shape) { shape.forEach(function (r) { r.forEach(function (p) { p[0] -= u0; }); }); });
  return { sh: sh, w: u1 - u0 };
}
// a piecewise straight function through [[x, y], ...], level beyond the ends
function gsxSpLin(T) {
  return function (x) {
    if (x <= T[0][0]) return T[0][1];
    for (var i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + (x - T[i - 1][0]) * (T[i][1] - T[i - 1][1]) / (T[i][0] - T[i - 1][0]);
    return T[T.length - 1][1];
  };
}
// how far the side stands in from the flat (mm) at (x, y): the nose's corners in plan (.nose(x), the whole section
// drawn in) and the band cut back into the flats (.band(x, y), the chamfers left as they are, so its face meets them
// higher)
function gsxSpInset() {
  var M = GSX_SP, B = M.band, N = M.N, nc = N - M.nr, yt = B.y + B.h, lean = (B.d1 - B.d0) / (B.yd1 - yt);
  var BS = gsxShape(B.edge.concat([[B.bev[0][0], B.bev[0][1], 1.0], [B.bev[1][0], B.bev[1][1], 0.5], [B.bev[1][0] + 0.3, -14], [N + 6, -14], [N + 6, 14]]), 0, 0.15);
  var nose = function (x) { if (x <= nc) return 0; var u = Math.min(M.nr, x - nc); return M.nr - Math.sqrt(M.nr * M.nr - u * u); };
  var band = function (x, y) {
    var t = -BS.d(x, y); if (t <= 0) return 0;
    var D = B.d0 + lean * Math.max(0, y - yt) + B.nose * Math.max(0, x - B.bev[0][0]), w = gsxSs(-4.5, -2.5, y), a = D, c = D;
    if (t < B.h) { var r = (B.h * B.h + D * D) / (2 * D), u = B.h - t; a = D - (r - Math.sqrt(Math.max(0, r * r - u * u))); }
    // (the ramp's crease at the rear edge rounded over e mm: sharp, it meshed ragged at the slide's 0.3 step; S&W's left
    // photo shows the shading drop there sharp to about 0.5 mm, then the ramp easing out)
    var e = 0.6, ts = t < e ? t * t / (2 * e) : t - e / 2;
    if (ts < B.L) { var v = ts / B.L; c = D * v * (2 - v); }
    return a + (c - a) * w;
  };
  var f = function (x, y) { return nose(x) + band(x, y); };
  f.nose = nose; f.band = band;
  return f;
}
// ---- the slide
// the slide's solid with every cut in it (the optics-ready slide's optic cut is gsxSpPocket's)
function gsxSpSdf(v) {
  var S = GSXS, M = GSX_SP, tr = (v && v.tube) || M.tube, N = M.N, hw = M.hw, top = M.top, bot = M.bot, sm = gsxGkSmax, ins = gsxSpInset();
  var cm = M.chM, sec = gsxShape([[-hw, bot, 0.45], [hw, bot, 0.45], [hw, M.chY, 0.6], [cm[0], cm[1], cm[2]], [M.chZ, top, 1.0], [-M.chZ, top, 1.0], [-cm[0], cm[1], cm[2]], [-hw, M.chY, 0.6]], 0, 0.2);
  var side = gsxShape([[M.rear[0], bot - 0.6, 0.4], [N, bot - 0.6, 0.6], [N, top, 1.8], [M.rear[1], top, 1.2]], 0, 0.2);
  var sd = function (x, y, z) {
    var az = Math.abs(z) + ins.nose(x), d = sec.d(az, y), s = ins.band(x, y);
    return s > 1e-4 ? sm(d, az - (hw - s), 0.25 * Math.min(1, s / 0.25)) : d;
  };
  var body = { f: function (x, y, z) { return sm(sd(x, y, z), side.d(x, y), 0.5); }, b: [M.rear[0] - 0.8, bot - 0.8, -hw - 0.6, N + 0.6, top + 0.6, hw + 0.6] };
  var C = M.chin, cs = gsxShape([[-C[1], C[0], 3.0], [C[1], C[0], 3.0], [C[1], bot + 1.2, 0], [-C[1], bot + 1.2, 0]], 0, 0.2);
  var c0 = N - C[2], c1 = N - C[3];
  var chin = { f: function (x, y, z) { return sm(cs.d(z, y), Math.max(c0 - x, x - c1), 0.5); }, b: [c0 - 0.5, C[0] - 0.5, -C[1] - 0.5, c1 + 0.5, bot + 1.7, C[1] + 0.5] };
  var a = S.blend(0.6, body, chin);
  // a row of S&W's scales (as gsxMpSlide's): walls along x0 + k p + off(y) facing forward, the face ahead of each cut
  // D deep at its wall and running out at the next; first: the face behind the first wall is cut as well
  var row = function (x0, n, p, off, doff, y0, y1, first, fade) {
    var D = M.D, lo = 1e9, hi = -1e9, dep = function (w) { return D * (0.12 + 0.88 * Math.pow(w, 1.5)); };
    for (var yy = y0; yy <= y1; yy += 0.5) { var oo = off(yy); lo = Math.min(lo, oo); hi = Math.max(hi, oo); }
    return { f: function (x, y, z) {
      var o = off(y), u = (x - x0 - o) / p, k = Math.floor(u), fr = u - k, dv = doff(y), cw = 1 / Math.sqrt(1 + dv * dv);
      var s = sd(x, y, z), yb = Math.max(y - y1, y0 - y), r = 1e9, F = fade ? 1 - gsxSs(y1 - fade, y1, y) : 1;
      // (the last face runs out to the flat over its front half, where S&W's photos show it easing out into the flat: ending
      // 0.1 mm deep its step meshed ragged at the slide's 0.3 step; its cut is taken 0.25 mm over the flat before it ends,
      // since the soft subtraction would otherwise still leave its k/4 there)
      var dd = k === n - 1 ? dep(1 - fr) * F * (1 - gsxSs(0.55, 1, fr)) - 0.25 * gsxSs(0.7, 1, fr) : dep(1 - fr) * F;
      if (k >= 0 && k < n) r = Math.max(-fr * p * cw, -dd - s, yb);
      else if (k < 0 && first) r = Math.max(-dep(Math.min(1, -u)) * F - s, yb);
      if (k + 1 >= 0 && k + 1 < n) r = Math.min(r, Math.max((1 - fr) * p * cw, -D * F - s, yb));
      return r;
    }, b: [x0 + lo - (first ? 2 * p : 1), y0 - 0.5, -hw - 1, x0 + hi + n * p + 1, y1 + 0.5, hw + 1] };
  };
  var R = M.rs, wv = 2 * Math.PI / R.lam, F = M.fl, tl = gsxTab(F.tab), dtl = function (y) { return (tl(y + 0.05) - tl(y - 0.05)) / 0.1; }, Bd = R.bend;
  var rb = Bd[0], ys = Bd[1] - rb, tm = rb * 0.99, km = tm / Math.sqrt(rb * rb - tm * tm);
  var bnd = function (y) { var t = y - ys; if (t <= 0) return 0; var c = Math.min(t, tm); return rb - Math.sqrt(rb * rb - c * c) + (t - c) * km; };
  var dbnd = function (y) { var t = y - ys; if (t <= 0) return 0; var c = Math.min(t, tm); return c / Math.sqrt(rb * rb - c * c); };
  var soft = [
    row(R.x0, R.n, M.p, function (y) { return R.lean * (y - R.yc) + R.A * Math.sin(wv * (y - R.ph)) + bnd(y); }, function (y) { return R.lean + R.A * wv * Math.cos(wv * (y - R.ph)) + dbnd(y); }, bot - 2, R.top, true, R.fade),
    row(F.x0, F.n, F.p, tl, dtl, bot - 2, F.top, false)
  ];
  var cuts = [], B = M.breech, E = M.ext;
  // underneath: the channel over the frame, the barrel's room from the breech face (its walls slanting back), the
  // barrel's tube and bore through the nose, the striker's channel, the recoil spring's hole
  // (the room's top corners chamfered at 45 degrees from over the hood's 14 mm width: rounded 1.2 they came up to within
  // 0.2 mm of the chamfer at the port's left edge, and that sliver of wall meshed into a row of bumps at the slide's 0.3 step)
  var rm = S.box(B - 2, 104.5, -22, 9.6, -8.1, 8.1, 1.2);
  cuts.push(S.box(3.5, c0, -22, -5.6, -8.1, 8.1, 0.5), { f: function (x, y, z) { return Math.max(rm.f(x, y, z), B - 0.5 + 0.45 * Math.abs(z) - x, (y + Math.abs(z) - 16.65) * 0.7071); }, b: rm.b });
  cuts.push(S.cyl("x", 100, N - 10, M.bore, 0, tr + 0.15, 0), S.cyl("x", N - 12, N + 6, M.bore, 0, tr + 0.1, 0), S.cyl("x", -2, B - 6, 0.6, 0, 3.0, 0), S.cyl("x", N - 12, N + 4, Ds.SPRING_Y, 0, 2.95, 0));
  // the rear sight's seat and dovetail, the front sight's dovetail
  cuts.push(S.box(M.rear[0] - 2, M.seat[0], M.seat[1], 13, -14, 14, 0.15), S.box(M.rd[0], M.rd[1], M.rd[2], 13, -14, 14, 0), S.box(M.fd[0], M.fd[1], M.fd[2], 13, -14, 14, 0));
  // the ejection port through the right wall and over the top into the left chamfer; behind it the top opening back
  // over the hood to the breech face, and the witness hole's half: cut on their own with edges rounded 0.6 (at 0.35 the
  // round edges over the chamfers and round the witness hole meshed lumpy at the slide's 0.3 step)
  var po = M.port, ps = gsxShape([[po.x0, po.y, po.r], [po.x1, po.y, po.r], [po.x1, 30, 0], [po.x0, 30, 0]], 0, 0.2);
  var pcut = [{ f: function (x, y, z) { return Math.max(ps.d(x, y), po.over - z); }, b: [po.x0 - 1, po.y - 1, po.over - 1, po.x1 + 1, 14, hw + 2] }];
  var W = M.wit, wy = top - W[2], wb = W[1] - W[2];
  // (the witness hole on its own with sharp edges, as S&W's top photos show it: rounded with the port's 0.6 its 45-degree
  // countersink spread into a shallow dish; the countersink and the bore as one continuous field)
  pcut.push(S.box(M.tab[0], po.x0 + 1, 6.0, 13, -M.tab[2], M.tab[2], 0.5));
  var wcut = [{ f: function (x, y, z) {
    var rr = Math.hypot(x - W[0], z), d = Math.min(rr - wb, (rr - wb - (y - wy)) * 0.7071);
    return Math.max(d, 6.0 - y, y - 13);
  }, b: [W[0] - W[1] - 0.5, 5.5, -W[1] - 0.5, W[0] + W[1] + 0.5, 13.5, W[1] + 0.5] }];
  // the extractor's seat in the right flat, its rear end round; the extractor pin's counterbore in the right chamfer
  var es = gsxShape([[E[0], E[2], E[4]], [E[1], E[2], 0.3], [E[1], E[3], 0.3], [E[0], E[3], E[4]]], 0, 0.1);
  cuts.push({ f: function (x, y, z) { return Math.max(es.d(x, y), hw - 1.5 - z); }, b: [E[0] - 0.5, E[2] - 0.5, hw - 2.0, E[1] + 0.5, E[3] + 0.5, hw + 1] });
  // the extractor pin's pocket (under the optics-ready model's cover plate there is none to see)
  var pk = M.pin.pk, pks = gsxShape([[pk[0] - pk[2], pk[1] - pk[3], pk[4]], [pk[0] + pk[2], pk[1] - pk[3], pk[4]], [pk[0] + pk[2], pk[1] + pk[3], pk[4]], [pk[0] - pk[2], pk[1] + pk[3], pk[4]]], 0, 0.1);
  if (!(v && v.or)) cuts.push({ f: function (x, y, z) { return Math.max(pks.d(x, z), pk[5] - y); }, b: [pk[0] - pk[2] - 0.5, pk[5] - 0.5, pk[1] - pk[3] - 0.5, pk[0] + pk[2] + 0.5, 14, pk[1] + pk[3] + 0.5] });
  // the Performance Center's ports (GSX_SP.pcp): slots round at their ends, square to the chamfer's chord, through the
  // wall into the barrel's channel
  if (v && v.pc) {
    var PP = M.pcp, pa = PP.a, pr = PP.w / 2;
    cuts.push({ f: function (x, y, z) {
      var dy = y - PP.c[1], dz = Math.abs(z) - PP.c[0], t = dy * pa[0] + dz * pa[1], w = -dy * pa[1] + dz * pa[0], d = 1e9;
      for (var i = 0; i < PP.x.length; i++) {
        var X = PP.x[i], u = Math.abs(x - (X[0] + X[1]) / 2) - ((X[1] - X[0]) / 2 - pr);
        d = Math.min(d, Math.hypot(Math.max(u, 0), w) - pr);
      }
      return Math.max(d, -t - 4, t - PP.dep);
    }, b: [PP.x[0][0] - 0.5, 1.5, -13.5, PP.x[PP.x.length - 1][1] + 0.5, 13.5, 13.5] });
  }
  return S.sub.apply(null, [S.sub(S.sub.apply(null, [S.sub.apply(null, [a, 0.35].concat(cuts)), 0.6].concat(pcut)), 0.08, wcut[0]), 0.15].concat(soft));
}
function gsxSpSlide(v) {
  var out = gsxSpSdf(v);
  if (v && v.or) { var pk = gsxSpPocket(out, !v.optic), o0 = out; out = { f: function (x, y, z) { return Math.max(o0.f(x, y, z), -pk.f(x, y, z)); }, b: o0.b }; }
  return gsxPart().sdf("slide", out, 0.3, { lip: 1.0 }).out();
}
// the optics-ready slide's optic cut as its cover plate fills it (S&W items 14095 and 13534: their top photos lie one
// on the other): in plan the plate's outline, the rear edge with its round tongue and the front edge bowed back toward
// the sides; the floor at the platform's deck (Ds.DECK_Y, where an optic stands), and round the sides (skirt) the
// plate's skirt t thick down to its seam on the flats (S&W's optic detail photo: the plate covers the chamfers); with an
// optic on and the plate off the chamfers under the floor are left whole (no photo shows the bare cut)
function gsxSpPocket(out, skirt) {
  var M = GSX_SP, P = M.plate, k0 = P.x0 - P.tg[0], tg = P.tg[1], m = Math.min(k0, tg), fl = Ds.DECK_Y, t = 1.0;
  return { f: function (x, y, z) {
    var u = (x - P.x0) / k0, w = z / tg, ell = (Math.sqrt(u * u + w * w) - 1) * m;
    var plan = Math.max(Math.min(P.x0 - x, Math.max(ell, x - P.x0)), x - (P.x1 - P.fc * z * z));
    return Math.max(plan, skirt ? Math.min(fl - y, Math.max(P.sy - y, -out.f(x, y, z) - t)) : fl - y);
  }, b: [P.tg[0] - 0.5, P.sy - 0.5, -M.hw - 0.7, P.x1 + 0.5, M.top + 0.7, M.hw + 0.7] };
}
// the cover plate, its own part (it comes off for an optic): the slide's solid inside the cut, less the counterbores
// its two screws stand in; its top flat moulded rough (the top photos: matte and grained where the slide is smooth,
// as the M&P's cover); the seams and the screws (gsxSpCover)
function gsxSpCoverPart(v) {
  var M = GSX_SP, sc = M.plate.scr, out = gsxSpSdf(v), pk = gsxSpPocket(out, true);
  var cb = [-1, 1].map(function (sg) { return GSXS.cyl("y", M.top - sc[4] + 0.15, 14, sc[0], sg * sc[1], sc[3], 0); });
  var pl = { f: function (x, y, z) { return Math.max(out.f(x, y, z), pk.f(x, y, z), -cb[0].f(x, y, z), -cb[1].f(x, y, z)); }, b: pk.b };
  var tex = function (x, y, z, nx, ny) { return ny > 0.9 && y > M.top - 0.3 ? [1, 0, 0.3, 0.3 * gsxSs(0.9, 0.97, ny)] : null; };
  return gsxPart().sdf("slide", pl, 0.2, { lip: 1.0, tex: tex }).out().concat(gsxSpTry("cover seams", function () { return gsxSpCover(out); }) || []);
}
// the threaded model's optic cover plate (S&W item 14095's top and side photos): the plate fills the cut, so its
// outline shows as a fine dark seam, here a strip 0.18 mm wide laid 0.03 mm off the slide's surface (found on the
// slide's distance field): the rear edge with its round tongue, the front edge, both sides' seams; its two M3
// button-head screws with their hex sockets
function gsxSpCover(sdf) {
  var M = GSX_SP, P = M.plate, w = 0.09, pos = [], nor = [];
  var grad = function (x, y, z) { var e = 0.02, gx = sdf.f(x + e, y, z) - sdf.f(x - e, y, z), gy = sdf.f(x, y + e, z) - sdf.f(x, y - e, z), gz = sdf.f(x, y, z + e) - sdf.f(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1; return [gx / l, gy / l, gz / l]; };
  // a point on the surface: along the ray from the slide's centre line at x out through (y, z), then 0.03 mm off it
  var onS = function (x, y, z) {
    var lo = 0, hi = 1, i, d = Math.hypot(y, z), uy = y / d, uz = z / d, R0 = 4, R1 = 16;
    for (i = 0; i < 30; i++) { var m = (lo + hi) / 2, r = R0 + (R1 - R0) * m; if (sdf.f(x, uy * r, uz * r) < 0) lo = m; else hi = m; }
    var rr = R0 + (R1 - R0) * lo, p = [x, uy * rr, uz * rr], n = grad(p[0], p[1], p[2]);
    return [p[0] + n[0] * 0.03, p[1] + n[1] * 0.03, p[2] + n[2] * 0.03, n];
  };
  // a strip along points a[] (each [x, y, z, n]) offset sideways by side(i) (a unit vector in the surface)
  var strip = function (a, side) {
    for (var i = 0; i + 1 < a.length; i++) {
      var s0 = side(i), s1 = side(i + 1), A = a[i], B = a[i + 1];
      var q = [[A[0] - s0[0] * w, A[1] - s0[1] * w, A[2] - s0[2] * w, A[3]], [A[0] + s0[0] * w, A[1] + s0[1] * w, A[2] + s0[2] * w, A[3]], [B[0] + s1[0] * w, B[1] + s1[1] * w, B[2] + s1[2] * w, B[3]], [B[0] - s1[0] * w, B[1] - s1[1] * w, B[2] - s1[2] * w, B[3]]];
      // facing out along the surface's normal
      var e1 = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], e2 = [q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]];
      var fl = (e1[1] * e2[2] - e1[2] * e2[1]) * A[3][0] + (e1[2] * e2[0] - e1[0] * e2[2]) * A[3][1] + (e1[0] * e2[1] - e1[1] * e2[0]) * A[3][2] < 0;
      [[0, 1, 2], [0, 2, 3]].forEach(function (t) { (fl ? [t[0], t[2], t[1]] : t).forEach(function (k) { pos.push(q[k][0], q[k][1], q[k][2]); nor.push(q[k][3][0], q[k][3][1], q[k][3][2]); }); });
    }
  };
  // the cross edges: round the section from the seam on the right flat over the top to the left one (a ray every
  // degree from the centre line); the rear edge leaves the line for the tongue where it crosses the top
  var a0 = Math.atan2(P.sy, M.hw), cross = function (xf) {
    var a = [];
    for (var d = a0; d <= Math.PI - a0 + 1e-9; d += Math.PI / 180) { var c = Math.cos(d), sn = Math.sin(d), z = onS(xf(0), sn * 20, c * 20)[2]; a.push(onS(xf(z), sn * 20, c * 20)); }
    return a;
  };
  var tg = P.tg[1];
  var run = function (a) { strip(a, function () { return [1, 0, 0]; }); };
  // the rear edge in two pieces either side of the tongue, the tongue as an arc on the top flat
  var rear = cross(function () { return P.x0; }), left = [], right = [];
  rear.forEach(function (p) { if (p[2] > tg) right.push(p); else if (p[2] < -tg) left.push(p); });
  run(right); run(left);
  var arc = [], k0 = P.x0 - P.tg[0];
  for (var i = 0; i <= 24; i++) { var th = -Math.PI / 2 + Math.PI * i / 24; arc.push(onS(P.x0 - k0 * Math.cos(th), M.top, tg * Math.sin(th))); }
  strip(arc, function (i) { var th = -Math.PI / 2 + Math.PI * i / 24, sx = tg * Math.cos(th), sz = -k0 * Math.sin(th), l = Math.hypot(sx, sz); return [sx / l, 0, sz / l]; });
  // the joins from the straight edge into the tongue's ends
  run([onS(P.x0, M.top, tg + 0.09), onS(P.x0, M.top, tg + 0.3)]); run([onS(P.x0, M.top, -tg - 0.3), onS(P.x0, M.top, -tg - 0.09)]);
  // the front edge bowed back toward the sides (the top photo: 70.0 on the centre line, 69.25 at 9.5 out)
  var x1 = function (z) { return P.x1 - P.fc * z * z; };
  run(cross(x1));
  // the sides' seams along x on the flats
  [-1, 1].forEach(function (sg) {
    var a = [];
    for (var x = P.x0, xe = x1(M.hw); x <= xe + 1e-9; x += (xe - P.x0) / 40) a.push(onS(x, P.sy, sg * M.hw));
    strip(a, function () { return [0, 1, 0]; });
  });
  var g = new Cr();
  g.setAttribute("position", new pn(new Float32Array(pos), 3)); g.setAttribute("normal", new pn(new Float32Array(nor), 3));
  g.setAttribute("uv", new pn(new Float32Array(pos.length / 3 * 2), 2));
  g.computeBoundingBox(); g.computeBoundingSphere();
  // the screws: button heads (ISO 7380 M3: 5.7 mm across, 1.65 tall) in the counterbores, a 2 mm hex socket in each
  var sc = P.scr, b = new U(), hx = new U();
  [-1, 1].forEach(function (sg) {
    var h = gsxTurnZ([[0, 0], [0, sc[2]], [0.35, sc[2]], [0.75, sc[2] - 0.3], [1.15, sc[2] - 0.85], [1.45, sc[2] - 1.5], [sc[4], 0]], 0, 0, 28);
    h.rotateX(-Math.PI / 2); h.translate(sc[0], M.top + 0.15 - sc[4], sg * sc[1]); b.add("black", h);
    var k = gsxTurnZ([[0, 0], [0, 1.15], [0.06, 1.15], [0.06, 0]], 0, 0, 6);
    k.rotateX(-Math.PI / 2); k.rotateY(Math.PI / 6); k.translate(sc[0], M.top + 0.15 - 0.09, sg * sc[1]); hx.add("rubber", k);
  });
  return [{ geo: g, mat: "rubber" }].concat(b.build(), hx.build());
}
// the extractor, let flush into the right flat, its claw at the breech; the extractor pin's head on the chamfer
function gsxSpExtractor() {
  // its face follows the slide's band (S&W's right photo: the band's rear edge runs on across it)
  var M = GSX_SP, hw = M.hw, E = M.ext, ins = gsxSpInset(), z0 = hw - 1.45, rr = 0.3;
  var es = gsxShape([[E[0] + 0.25, E[2] + 0.25, E[4] - 0.25], [E[1] - 0.25, E[2] + 0.25, 0.25], [E[1] - 0.25, E[3] - 0.25, 0.25], [E[0] + 0.25, E[3] - 0.25, E[4] - 0.25]], 0, 0.1);
  var body = { f: function (x, y, z) {
    var a = es.d(x, y) + rr, b = Math.max(z0 - z, z - (hw - 0.07 - ins(x, y))) + rr, pa = Math.max(a, 0), pb = Math.max(b, 0);
    return Math.min(Math.max(a, b), 0) + Math.sqrt(pa * pa + pb * pb) - rr;
  }, b: [E[0] - 0.5, E[2] - 0.5, z0 - 0.5, E[1] + 0.5, E[3] + 0.5, hw + 0.5] };
  return gsxPart().sdf("slide", body, 0.2, { lip: 1.0 }).out().concat(new U().add("slide", X(E[1] - 3.2, E[1] - 0.2, E[2] + 0.4, E[3] - 0.15, 9.0, hw - 0.9)).build());
}
function gsxSpPin() {
  var p = GSX_SP.pin.p, f = GSX_SP.pin.pk[5];
  return new U().add("steel", gsxTurnZ([[0, 0], [0, p[2]], [p[4] - f - 0.1, p[2]], [p[4] - f, p[2] - 0.1], [p[4] - f, p[3]], [p[4] - f - 0.2, p[3]], [p[4] - f - 0.2, 0]], 0, 0, 16)).build().map(function (it) {
    it.geo.rotateX(-Math.PI / 2); it.geo.translate(p[0], f - 0.02, p[1]); it.geo.computeBoundingBox(); it.geo.computeBoundingSphere(); return it;
  });
}
// the sights (S&W's photographs): the rear's block on its seat and in its dovetail, a square notch, two white dots
// and a set screw; the front's blade on its dovetail foot, one white dot on its sloped rear face
function gsxSpRear(night) {
  var b = new U(), M = GSX_SP, d = M.rd, ys = M.seat[1], w = 6.9, NS = M.ns;
  var prof = night ? NS.wing : [[6.6, ys], [25.9, ys], [25.9, 9.6, 0.3], [24.7, 10.6, 0.3], [21.3, 11.1, 0.5], [16.6, 13.7, 0.5], [6.6, 14.95, 1.3]];
  var notch = night ? NS.floor : [[6.6, ys], [25.9, ys], [25.9, 9.6, 0.3], [24.7, 10.5, 0.3], [8.7, 12.2, 0.3], [6.6, 12.0, 0.2]];
  b.add("black", q(N(prof, 0.2), -w, -1.8, 0.15, 1), q(N(prof, 0.2), 1.8, w, 0.15, 1), q(N(notch, 0.2), -1.9, 1.9, 0.12, 1));
  // the foot in the dovetail, flush with the chamfers
  var z0 = gsxSpChz(d[2]) - 0.05, z1 = gsxSpChz(ys) - 0.05;
  b.add("black", Pe(N([[-z0, d[2]], [z0, d[2]], [z1, ys + 0.02], [-z1, ys + 0.02]], 0.1), d[0] + 0.05, d[1] - 0.05, 0.1));
  var g = b.build();
  // the set screw's hex socket in the notch, ahead of the dovetail's middle
  var hx = new U().add("gsxEngrave", gsxTurnZ([[0, 0], [0, 1.0], [0.08, 1.0], [0.08, 0]], 0, 0, 6)).build().map(function (it) {
    it.geo.rotateX(-Math.PI / 2); it.geo.translate(20.4, (night ? 11.0 - (20.4 - 18.7) * 0.0678 : 12.2 - (20.4 - 8.7) * 0.106) + 0.01, 0); it.geo.computeBoundingBox(); it.geo.computeBoundingSphere(); return it;
  });
  var dots = new U();
  if (!night) { [-4.3, 4.3].forEach(function (zz) { dots.add("white", le(0.9, 6.55, 7.0, 12.6, zz, 16)); }); return g.concat(dots.build(), hx); }
  // the night sight's tritium vials, each in a dark ring, square to the rear face (which leans 5.7 degrees forward)
  var F = NS.face, lean = Math.atan2(F[2] - F[0], F[3] - F[1]), xf = F[0] + (NS.vy - F[1]) * Math.tan(lean);
  [-4.3, 4.3].forEach(function (zz) {
    [["rubber", 1.05, -0.03], ["tritium", 0.55, -0.05]].forEach(function (c) {
      var g2 = le(c[1], c[2], 0.45, 0, 0, 16); g2.rotateZ(-lean); g2.translate(xf, NS.vy, zz); dots.add(c[0], g2);
    });
  });
  return g.concat(dots.build(), hx);
}
function gsxSpFront(night) {
  var b = new U(), M = GSX_SP, d = M.fd;
  var z0 = gsxSpChz(d[2]) - 0.05, z1 = M.chZ - 0.05;
  b.add("black", Pe(N([[-z0, d[2]], [z0, d[2]], [z1, M.top - 0.03], [-z1, M.top - 0.03]], 0.1), d[0] + 0.05, d[1] - 0.05, 0.1));
  b.add("black", q(N([[137.0, 10.25], [146.9, 10.25], [146.4, 12.6, 0.6], [145.2, 13.8, 0.5], [138.4, 13.9, 0.3]], 0.15), -1.65, 1.65, 0.2, 1));
  var g = b.build();
  // the dot, square to the blade's rear face (which leans back 20.8 degrees)
  // (the night sight's: a tritium vial in an orange ring, S&W item 14095's top-rear photo)
  var dot = (night ? new U().add("gsxOrange", le(1.25, -0.03, 0.45, 0, 0, 16)).add("tritium", le(0.55, -0.05, 0.45, 0, 0, 16)) : new U().add("white", le(0.85, -0.05, 0.45, 0, 0, 16))).build().map(function (it) {
    it.geo.rotateZ(-20.8 * Math.PI / 180); it.geo.translate(137.79, 12.3, 0); it.geo.computeBoundingBox(); it.geo.computeBoundingSphere(); return it;
  });
  return g.concat(dot);
}
// the Performance Center's fiber optic sights (GSX_SP.fo): the rod's distance from a point, its axis through
// (R[0], R[1]) and (R[2], R[3]) at z = zc
function gsxSpRodD(R, zc) {
  var dx = R[2] - R[0], dy = R[3] - R[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  return function (x, y, z) { var px = x - R[0], py = y - R[1], t = px * ux + py * uy; return Math.hypot(px - t * ux, py - t * uy, z - zc); };
}
// the rear: two wings on the factory seat and in its dovetail, each a red rod from the rear face to stand out of the
// front, held by posts at the rear, middle and front and open over and beside it between them down to a sill under
// its axis (the wing's inner wall up to the axis); the rear face serrated across; a square notch over a flat floor
// with its set screw
function gsxSpFiberRear() {
  var M = GSX_SP, F = M.fo.rear, R = F.rod, sm = gsxGkSmax, wing = gsxShape(F.prof, 0, 0.15), flo = gsxShape(F.floor, 0, 0.15);
  var ry = function (x) { return R[1] + (x - R[0]) * (R[3] - R[1]) / (R[2] - R[0]); };
  var rd = [gsxSpRodD(R, -R[5]), gsxSpRodD(R, R[5])], wz = F.wz, Fr = F.frame, T = F.top;
  var yt = function (x) { return x < T[2] ? T[1] + (x - T[0]) * (T[3] - T[1]) / (T[2] - T[0]) : T[3]; };
  var body = { f: function (x, y, z) {
    var az = Math.abs(z), d = Math.min(sm(wing.d(x, y), Math.max(wz[0] - az, az - wz[1]), 0.3), sm(flo.d(x, y), az - wz[0] - 0.4, 0.2));
    var win = 1e9, ay = ry(x), sy = ay - F.sill, sw = yt(x) - Fr[1];
    for (var i = 0; i < F.win.length; i++) {
      var W = F.win[i], dx = Math.max(W[0] - x, x - W[1]);
      // open over the rod from the inner wall to the frame, down to the sill; over the rod's axis across the wing;
      // through the outer wall under the frame, its corners round
      var qx = Math.abs(x - (W[0] + W[1]) / 2) - ((W[1] - W[0]) / 2 - Fr[2]), qy = Math.abs(y - (sy + sw) / 2) - ((sw - sy) / 2 - Fr[2]);
      var side = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - Fr[2];
      win = Math.min(win, Math.max(dx, sy - y, wz[0] + F.wall - az, az - Fr[0]), Math.max(dx, ay - y, wz[0] - 0.01 - az, az - Fr[0]), Math.max(side, Fr[0] - 0.01 - az));
    }
    return Math.max(d, -win, R[4] + 0.05 - rd[z < 0 ? 0 : 1](x, y, z));
  }, b: [F.prof[0][0] - 0.5, F.prof[0][1] - 0.3, -wz[1] - 0.5, F.prof[1][0] + 0.5, 15.3, wz[1] + 0.5] };
  // the serrations on the rear face only (not on the posts' faces in the windows)
  var xr = F.prof[F.prof.length - 1][0] + 0.4;
  var tex = function (x, y, z, nx) { return nx < -0.75 && x < xr && y > F.prof[0][1] + 0.3 ? [3, 10, F.ser, 0.9] : null; };
  var out = gsxPart().sdf("black", body, 0.12, { lip: 1.0, tex: tex }).out();
  // the rods, their rear ends on the rear face, their front ends square
  var f0 = F.prof[0], f1 = F.prof[F.prof.length - 1], sl = (f1[0] - f0[0]) / (f1[1] - f0[1]), cs = 1 / Math.hypot(1, sl);
  [0, 1].forEach(function (k) {
    var zc = k ? R[5] : -R[5];
    out = out.concat(gsxPart().sdf("gsxFiberR", { f: function (x, y, z) {
      return Math.max(rd[k](x, y, z) - R[4], (f0[0] + (y - f0[1]) * sl - 0.03 - x) * cs, x - R[2]);
    }, b: [R[0] - 1.6, R[3] - R[4] - 0.4, zc - R[4] - 0.3, R[2] + 0.3, R[1] + R[4] + 0.4, zc + R[4] + 0.3] }, 0.08, { lip: 1.0 }).out());
  });
  // the foot in the dovetail, flush with the chamfers (as the factory rear's)
  var d = M.rd, ys = M.seat[1], z0 = gsxSpChz(d[2]) - 0.05, z1 = gsxSpChz(ys) - 0.05;
  var g = new U().add("black", Pe(N([[-z0, d[2]], [z0, d[2]], [z1, ys + 0.02], [-z1, ys + 0.02]], 0.1), d[0] + 0.05, d[1] - 0.05, 0.1)).build();
  // the set screw in the notch's floor: its head's rim and hex socket
  // (the top photo: a black head with its socket)
  var S = F.scr, yf = F.floor[4][1] + 0.01, hx = new U().add("rubber", gsxTurnZ([[0, 0], [0, 0.75], [0.06, 0.75], [0.06, 0]], 0, 0, 6))
    .add("gsxEngrave", gsxTurnZ([[0.75, 0], [0.75, 0.03], [S[1], 0.03], [S[1], 0]], 0, 0, 24)).build().map(function (it) {
    it.geo.rotateX(-Math.PI / 2); it.geo.translate(S[0], yf, 0); it.geo.computeBoundingBox(); it.geo.computeBoundingSphere(); return it;
  });
  return out.concat(g, hx);
}
// the front: a post on the factory dovetail foot, its green rod through it in two windows and under a slot along the
// top, the slot crossed over the middle post
function gsxSpFiberFront() {
  var M = GSX_SP, F = M.fo.front, R = F.rod, post = gsxShape(F.prof, 0, 0.15), rd = gsxSpRodD(R, 0), X = F.x;
  var ry = function (x) { return R[1] + (x - R[0]) * (R[3] - R[1]) / (R[2] - R[0]); };
  var xc = (X[0] + X[1]) / 2, hx = (X[1] - X[0]) / 2, k = F.slot / hx, kn = Math.sqrt(1 + k * k);
  var body = { f: function (x, y, z) {
    var az = Math.abs(z), d = gsxGkSmax(post.d(x, y), az - F.hw, 0.25), win = 1e9;
    for (var i = 0; i < F.win.length; i++) { var W = F.win[i]; win = Math.min(win, Math.max(W[0] - x, x - W[1], F.wy[0] - y, y - F.wy[1])); }
    var br = Math.max(Math.min(Math.abs(z - (x - xc) * k), Math.abs(z + (x - xc) * k)) / kn - X[2], Math.abs(x - xc) - hx);
    var slot = Math.max(F.win[0][0] - x, x - F.win[F.win.length - 1][1], az - F.slot, ry(x) - y, -br);
    return Math.max(d, -Math.min(win, slot), R[4] + 0.05 - rd(x, y, z));
  }, b: [F.prof[0][0] - 0.5, F.prof[0][1] - 0.3, -F.hw - 0.5, F.prof[1][0] + 0.5, 14.8, F.hw + 0.5] };
  var out = gsxPart().sdf("black", body, 0.1, { lip: 1.0 }).out();
  // the rod, its ends on the post's rear face and square at the front
  var p0 = F.prof[4], p1 = F.prof[3], sl = (p1[0] - p0[0]) / (p1[1] - p0[1]), cs = 1 / Math.hypot(1, sl);
  out = out.concat(gsxPart().sdf("gsxFiberG", { f: function (x, y, z) {
    return Math.max(rd(x, y, z) - R[4], (p0[0] + (y - p0[1]) * sl - 0.03 - x) * cs, x - R[2]);
  }, b: [R[0] - 0.6, R[3] - R[4] - 0.4, -R[4] - 0.3, R[2] + 0.3, R[1] + R[4] + 0.4, R[4] + 0.3] }, 0.08, { lip: 1.0 }).out());
  var d = M.fd, z0 = gsxSpChz(d[2]) - 0.05, z1 = M.chZ - 0.05;
  return out.concat(new U().add("black", Pe(N([[-z0, d[2]], [z0, d[2]], [z1, M.top - 0.03], [-z1, M.top - 0.03]], 0.1), d[0] + 0.05, d[1] - 0.05, 0.1)).build());
}
// the slide's rear plate: the M&P's textured plate and its open steps (GSX_MPP) to the Shield's narrower, shorter face
function gsxSpPlateTab() {
  var sz = 0.85, sy = function (y) { return -10.3 + (y + 10.7) * 18.3 / 19.4; };
  return { plate: GSX_MPP.plate.map(function (p) { return [p[0] * sz, sy(p[1]), p[2]]; }), open: GSX_MPP.open.map(function (r) { return [r[0] * sz, r[1] * sz, sy(r[2]), sy(r[3])]; }) };
}
// a mesh drawn flat ((x, y, z) = (z across the rear face, y up it, depth into the slide)) stood on the leaning rear face
function gsxSpFace(list) {
  var M = GSX_SP, y0 = M.bot - 0.6, k = (M.rear[1] - M.rear[0]) / (M.top - y0), xf = function (y) { return M.rear[0] + (y - y0) * k; };
  return list.map(function (it) {
    var g = it.geo.clone(), P = g.attributes.position, Nn = g.attributes.normal, i;
    for (i = 0; i < P.count; i++) {
      var x = P.getX(i), y = P.getY(i), z = P.getZ(i); P.setXYZ(i, xf(y) + z, y, x);
      if (Nn) { var nx = Nn.getX(i), ny = Nn.getY(i), nz = Nn.getZ(i), a = nz, b = ny - k * nz, c = nx, l = Math.sqrt(a * a + b * b + c * c) || 1; Nn.setXYZ(i, a / l, b / l, c / l); }
    }
    if (g.index) { var I = g.index.array; for (i = 0; i < I.length; i += 3) { var t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } g.index.needsUpdate = true; }
    P.needsUpdate = true; if (Nn) Nn.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere();
    return { geo: g, mat: it.mat };
  });
}
function gsxSpPlate() {
  var S = GSXS, T = gsxSpPlateTab(), O = gsxShape(T.plate, 0, 0.08);
  var plate = S.extrude(O, 0.5, 0.12, 0.35);
  plate = S.sub(plate, 0.06, { f: function (x, y, z) { return Math.max(O.d(x, y) + 0.5, -0.03 - z); }, b: [O.b[0], O.b[1], -1, O.b[2], O.b[3], 0.2] });
  var tex = function (x, y, z, nx, ny, nz) { return nz < -0.5 && O.d(x, y) < -0.6 ? [1, 0, 0.2, 1] : null; };
  var open = T.open.map(function (r) { return S.box(r[0], r[1], r[2], r[3], -0.04, 0.5, 0.05); });
  var dark = open.length > 1 ? S.union.apply(null, open) : open[0];
  return gsxSpFace(gsxPart().sdf("slide", plate, 0.1, { lip: 1.3, tex: tex }).out().concat(gsxPart().sdf("black", dark, 0.15, { lip: 1.3 }).out()));
}
// "9 SHIELD PLUS" on the left flat, reading front to rear, slanted
function gsxSpMarks() {
  var M = GSX_SP, K = M.mark, ins = gsxSpInset(), hw = M.hw;
  var w9 = gsxSpWord("9", K.h, K.sx[0]), wS = gsxSpWord("SHIELD", K.h, K.sx[1]), wP = gsxSpWord("PLUS", K.h, K.sx[2]);
  var x1 = K.x - w9.w - K.gap[0], x2 = x1 - wS.w - K.gap[1];
  return gsxMpLetters([[w9, K.x, K.y], [wS, x1, K.y], [wP, x2, K.y]], K.sl, function (x, y) { return [x, y, -(hw - ins(x, y)) - 0.05]; }, [0, 0, -1], true);
}
// "9MM" on the barrel's hood, reading rear to front from above, the letters' tops to the left
function gsxSpHood(yTop) {
  var H = GSX_SP.hood, w = gsxSpWord("9MM", H.h, 1, GSX_SPFH), s = (H.x1 - H.x0) / w.w;
  return gsxMpLetters([[w, 0, 0]], 0, function (x, y) { return [H.x0 - x * s, yTop + 0.04, H.z + H.h / 2 - y]; }, [0, 1, 0], true);
}
// S&W's barrel from the platform's: the hood 14 mm across with its top 9.5 over the slide's datum, the tube 13.5 mm
// across on the bore 0.48 mm under the datum (the muzzle's silhouette in S&W's photos of both models), the bore and
// chamber as they were; black. A threaded barrel: the hood as drawn, the tube stretched to the thread protector's
// seat, the thread brought inside the protector, the crown at 3.7 in (S&W item 14095)
function gsxSpBarrel(g0, bb, thr, tube, rb) {
  var M = GSX_SP, T = M.thr, X, xs = null, bore = function (it) { return it.mat === "rubber"; };
  // the bore's radius (rb: the .40's; else the platform's 9 mm, 4.5) and where the tube's radii start past it
  var kb = rb ? rb / 4.5 : 1, r0 = rb ? rb + 0.06 : 4.5;
  // the platform's thread starts where a point past the hood first stands out of its tube (7.2)
  if (thr) g0.forEach(function (it) {
    if (bore(it)) return;
    var q = it.geo.attributes.position;
    for (var j = 0; j < q.count; j++) { var x = q.getX(j); if (x > bb[0] + 40 && Math.hypot(q.getY(j), q.getZ(j)) > 7.35 && (xs === null || x < xs)) xs = x; }
  });
  if (thr && xs !== null) X = gsxSpLin([[bb[0], M.breech], [bb[0] + 36, M.breech + 36], [xs, T.seat], [bb[3], T.muz]]);
  else { var sx = thr ? 1 : (M.muz - M.breech) / (bb[3] - bb[0]); X = function (x) { return M.breech + (x - bb[0]) * sx; }; }
  var g = g0.map(function (it) {
    return (gsxPsMoved([it], 0, 0, function (x, y, z) {
      var xx = X(x);
      if (bore(it)) return [xx, y * kb + M.bore, z * kb];
      var r = Math.hypot(y, z), t = gsxSs(104.4, 106.5, x), s = gsxSs(5.0, 6.5, r);
      var hy = y + ((y > 0 ? y * 0.978 : y * 0.786) - y) * s + M.bore, hz = z + (z * 0.814 - z) * s;
      // the tube's radii past the bore's: 7.2 to S&W's (6.75, the threaded model's 6.95); the thread (7.5 to 8) to 6.1
      // to 6.35, inside the protector
      var k = r <= 4.55 ? kb : (r > 7.3 ? 6.35 - (8.0 - r) * 0.54 : r0 + (r - 4.55) * (tube - r0) / 2.65) / r;
      return [xx, hy + (y * k + M.bore - hy) * t, hz + (z * k - hz) * t];
    }) || [it])[0];
  });
  return g.map(function (it) { return it.mat === "steel" ? Object.assign({}, it, { mat: "black" }) : it; });
}
// S&W's thread protector on the threaded model (item 14095's right photo): 14.9 mm across, from its seat 8.4 mm ahead
// of the nose to 4.2 mm past the crown, diamond knurled between edges rounded 0.5, its front face round a 10.6 mm hole
function gsxSpProtector() {
  // (its rear face 0.05 mm behind the seat, inside the tube, so no sliver of the thread shows)
  var M = GSX_SP, T = M.thr, P = T.prot, x0 = P[0] - 0.05, x1 = P[1], R = P[2], e = 0.5, i;
  // (drawn on gsxMpLathe, which knows each face's outside: the base's lathe turned the front piece inside out)
  var turn = function (prof) { var g = gsxMpLathe(prof, 72); g.translate(0, M.bore, 0); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
  var arc = function (cx, cr, a0, a1) { var o = []; for (i = 0; i <= 6; i++) { var a = (a0 + (a1 - a0) * i / 6) * Math.PI / 180; o.push([cx + e * Math.cos(a), cr + e * Math.sin(a)]); } return o; };
  var rear = [[x0, 6.4]].concat(arc(x0 + e, R - e, 180, 90));
  var front = arc(x1 - e, R - e, 90, 0).concat([[x1, P[3] + 0.3], [x1 - 0.3, P[3]], [T.muz + 0.06, P[3]], [T.muz + 0.06, 6.4]]);
  var band = gsxTex(turn([[x0 + e, R], [x1 - e, R]]), [8, M.bore, T.kn[0] * 1000 + T.kn[1]]);
  return [{ geo: bht(turn(rear)), mat: "black" }, { geo: band, mat: "black" }, { geo: bht(turn(front)), mat: "black" }];
}
// after the platform has assembled a Shield Plus: S&W's slide and the parts in it on the factory slide, S&W's frame
// parts on its frame (gsxSpTag); true for the Shield Plus (gsxMpPost then leaves it)
function gsxSpPost(res, t) {
  var M = GSX_SP;
  if (!t || !M.ids[t.firearmId]) return false;
  if (!res || !res.parts) return true;
  var P = res.parts, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var cache = function (k, fn) { return H("pistol/sp/" + k, function () { return gsxSpTry(k, fn); }); };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var sl = Ko(t, "slide"), slp = sl && sl.p;
  if (!(slp && slp.mat !== "stainless" && /^pf-sl-/.test(sl.id))) return true;
  var ps = by("slide"); if (!ps || !ps.geo) return true;
  // an optic-cut slide is S&W's optics-ready one (items 14095 and 13534)
  var v = Object.assign({}, M.vars[t.firearmId] || {}, { or: !!slp.optic, optic: !!by("optic") }), or = v.or;
  // the M2.0 (GSX_SH): its own lettering, and on the .40 the hood's "40 S&W" and the bore
  var m2 = typeof GSX_SH !== "undefined" ? GSX_SH.ids[t.firearmId] : null, marks = m2 ? function () { return gsxShMarks(m2); } : gsxSpMarks;
  put("slide", cache("slide/" + (v.tube || M.tube) + (or ? "/or" + (v.optic ? "o" : "") : "") + (v.pc ? "/pc" : "") + (m2 ? "/m" + m2 : ""), function () { return gsxSpSlide(v).concat(gsxSpTry("marks", marks) || []); }));
  put("extractor", cache("extractor" + (or ? "/or" : ""), function () { return gsxSpExtractor().concat(or ? [] : gsxSpTry("pin", gsxSpPin) || []); }));
  // its cover plate in the platform's place for one; with an optic on, the optic stands in S&W's cut
  if (or) {
    put("optic-cover", cache("cover", function () { return gsxSpCoverPart(v); }));
    var opt = by("optic"); if (opt) opt.at = [(M.plate.x0 + M.plate.x1) / 2, Ds.DECK_Y, 0];
  }
  if (!Ko(t, "backplate")) put("slide-cover-plate", cache("plate", gsxSpPlate));
  gsxMpStrikerIn(P);
  var si = Ko(t, "sights");
  if (!si || /^gx-si-factory/.test(si.id)) {
    // the Performance Center's fiber optic sights (the factory pick on it, or the factory fiber pick on any of them)
    var fiber = !!((v.fiber && !(si && /night/.test(si.id))) || (si && /fiber/.test(si.id)));
    var night = !fiber && !!(v.night || (si && /night/.test(si.id)));
    put("rear-sight", fiber ? cache("rear/f", gsxSpFiberRear) : cache("rear" + (night ? "/n" : ""), function () { return gsxSpRear(night); }));
    // drawn where it stands: the platform's offset for its slide's length (at) is cleared
    var fsp = put("front-sight", fiber ? cache("front/f", gsxSpFiberFront) : cache("front" + (night ? "/n" : ""), function () { return gsxSpFront(night); }));
    if (fsp) fsp.at = [0, 0, 0];
  }
  if (gsxSpTag(t)) gsxSpFrameParts(P, t);
  // the barrel: its hood's rear end at the breech face, its crown 0.7 mm proud of the nose (a threaded barrel's 15.24 mm
  // further, under S&W's thread protector unless a muzzle device is on), black; "9MM" on the hood
  var bp = by("barrel"), bbl = Ko(t, "barrel");
  if (bp && bp.geo && (!bbl || /^pf-bbl-/.test(bbl.id))) {
    var bb = gsxMpBox(bp), thr = bb[3] > M.N + 8, cap = thr && !Ko(t, "muzzle"), g0 = bp.geo;
    var tube = (v && v.tube) || M.tube, rB = m2 === "40" ? GSX_SH.bore : 0;
    bp.geo = H("pistol/sp/barrel/" + ((g0[0] && g0[0].geo && g0[0].geo.uuid) || "x") + "/" + tube + (cap ? "/p" : "") + (rB ? "/40" : ""), function () {
      var g = gsxSpBarrel(g0, bb, thr, tube, rB), yt = -1e9;
      // the hood's top (one flat face from the breech to the hood's front, so only its corners are in the mesh)
      g.forEach(function (it) { var q2 = it.geo.attributes.position; for (var j = 0; j < q2.count; j++) { var xx = q2.getX(j); if (xx < 106 && Math.abs(q2.getZ(j)) < 7.5) yt = Math.max(yt, q2.getY(j)); } });
      if (yt > 5) g = g.concat(gsxSpTry("hood", function () { return rB ? gsxShHood(yt) : gsxSpHood(yt); }) || []);
      if (cap) g = g.concat(gsxSpTry("protector", gsxSpProtector) || []);
      return gsxByMat(g);
    });
    var rs = by("recoil-spring");
    // the recoil spring's rod up onto the spring hole's line, its end 0.3 mm inside the nose
    if (rs && rs.geo) { var rb = gsxMpBox(rs), g1 = rs.geo, rdx = M.N - 0.3 - rb[3], rdy = Ds.SPRING_Y - (rb[1] + rb[4]) / 2; rs.geo = H("pistol/sp/spring/" + ((g1[0] && g1[0].geo && g1[0].geo.uuid) || "x"), function () { return gsxPsMoved(g1, rdx, rdy); }); }
  }
  return true;
}

// ---- the frame: S&W's outline traced from the right photograph (its silhouette's contours and edges): the
// beavertail over the web, the back strap's swell, the front strap at 18 degrees, the smooth heel stepping up to the
// magazine well's mouth; the guard, rounded at its foot and slanting up its front; the dust cover's slanted facet
// where it narrows, its front bevel and the step under the nose. The grip is stippled in S&W's three fields: behind the
// long groove that runs from the web round the palm swell to the heel, between it and the strip by the front strap,
// and on the front strap; smooth round the magazine release, on the web, the heel band, the rim at the foot and the
// logo's plate (the logo itself is not drawn). The serial number plate's window on the right holds a plain plate.
var GSX_SPFR = {
  F: 149.7, hwB: 11.5, hwD: 10.5, hwG: 11.8,
  out: [[149.7, -11.6, "c"], [-0.3, -11.6, "c"], [-2.0, -19.2], [-0.6, -20.9], [3.5, -21.2], [6.6, -21.8], [10.3, -23.5], [12.1, -24.7], [14.3, -27.0], [15.9, -29.8], [17.2, -33.9], [17.2, -36.3],
    [16.5, -40.1], [14.4, -45.6], [9.9, -55.2], [6.2, -61.7], [4.6, -65.9], [3.4, -68.0], [2.4, -71.1], [0.0, -77.1], [-2.1, -84.5], [-3.7, -92.7], [-3.1, -94.1], [-1.8, -94.5, "s"], [6.9, -94.5],
    [7.5, -93.0], [8.0, -90.45, "c"], [44.0, -94.15], [47.0, -94.3, "c"], [47.6, -93.5], [52.4, -79.6], [57.3, -62.0], [58.66, -59.8], [60.5, -57.0], [63.5, -54.0],
    [65.8, -50.5], [66.17, -48.33], [65.49, -45.73], [65.35, -43.28], [65.76, -41.5], [66.44, -40.96], [68.35, -40.82], [69.31, -40.0], [69.58, -38.63], [68.9, -37.13], [70.81, -35.63], [71.5, -33.3],
    [72.6, -32.6, "s"], [88.0, -32.3], [95.8, -31.54], [100.0, -31.4], [110.0, -30.5], [121.87, -29.22, "s"], [143.4, -29.5, "c"], [146.3, -22.7, "c"], [148.6, -22.8], [149.3, -22.3], [149.7, -16.5]],
  // the guard's outer line (closed through the frame) and its opening
  gO: [[57.2, -61.0], [58.66, -59.8], [61.39, -57.34], [64.67, -56.11], [68.9, -56.38], [72.31, -58.02], [75.59, -59.11], [81.19, -60.2, "s"], [96.2, -60.34], [99.75, -59.52], [103.44, -57.47], [106.03, -54.33],
    [107.13, -52.15, "s"], [112.18, -36.45], [114.09, -33.58], [116.27, -31.54], [118.59, -30.17], [121.87, -29.22], [124.5, -27.5, "cs"], [64.0, -27.5, "cs"], [57.0, -50.0, "cs"]],
  gI: [[106.31, -38.63], [106.58, -40.41], [106.44, -42.87, "s"], [103.44, -51.88], [102.48, -53.38], [100.85, -55.02], [97.16, -56.66, "s"], [82.01, -56.66], [78.87, -56.25], [75.04, -55.29], [71.36, -53.65], [68.22, -51.47],
    [66.99, -49.97], [66.17, -48.33], [65.49, -45.73], [65.35, -43.28], [65.76, -41.5], [66.44, -40.96], [68.35, -40.82], [69.31, -40.0], [69.58, -38.63], [68.9, -37.13], [70.81, -35.63], [71.5, -33.3], [72.6, -32.6, "s"],
    [88.0, -32.3], [95.8, -31.54], [99.62, -31.95], [101.94, -32.9], [103.58, -34.13], [105.35, -36.31]],
  // the back strap (x by height), the frame's foot (y by x: straight, 5.9 degrees down to the front, the right photos of
  // items 13248 and 14280 within 0.3 mm), the rim's top (the stipple's foot, 2.5 mm over the foot)
  back: [[-94, -3.9], [-92.7, -3.7], [-84.5, -2.1], [-77.1, 0.0], [-71.1, 2.4], [-65.9, 4.6], [-61.7, 6.2], [-55.2, 9.9], [-45.6, 14.4], [-40.1, 16.5], [-35.0, 17.2]],
  foot: [[-6, -94.5], [7.0, -94.5], [8.0, -90.45], [44.0, -94.15], [47.0, -94.3], [50, -94.3]],
  rim: [[8.0, -88.1], [14.0, -88.5], [16.6, -89.05], [30.0, -90.25], [37.0, -90.85], [38.4, -91.05], [40.5, -91.1], [60, -91.1]],
  well: [2.6, 36.6, 9.5, 3.0],         // the magazine well: front and rear walls behind the front strap, half width, corners
  ser: [25.4, 48.6, -20.1, -13.75],    // the serial number plate's window (right)
  logo: [24.0, 37.5, -88.5, -81.75],   // the logo's plate: smooth, nothing drawn in it
  // the grooves: the long one from the web round the palm swell to the heel, the strip behind the front strap's field
  grooves: [
    { p: [[28.0, -41.6], [30.3, -44.0], [31.4, -46.0], [32.1, -48.0], [33.0, -51.0], [33.6, -54.0], [34.0, -57.0], [34.2, -60.0], [34.2, -63.0], [33.9, -65.5], [33.3, -67.5], [31.9, -70.4], [29.6, -73.9], [27.3, -76.9], [24.5, -79.4], [21.7, -81.4], [18.7, -82.9], [15.6, -83.9], [12.1, -84.7], [10.0, -85.0]], w: 0.55, d: 0.4, s: 0.3 },
    { p: [[48.75, -55.0], [48.9, -59.2], [49.0, -63.1], [48.9, -66.9], [48.5, -70.8], [47.9, -73.1], [47.35, -76.9], [46.6, -78.5], [45.65, -81.5], [44.5, -84.2], [43.3, -86.3], [42.2, -87.2], [40.4, -89.2]], w: 0.65, d: 0.35, s: 0.1 }
  ],
  // the stipple's fields (right side; the left mirrors it): behind the long groove, between it and the strip, the front strap's
  fields: [
    [[-10, -37.6], [16.9, -37.6], [24.5, -38.0], [27.5, -40.5], [28.0, -41.6], [30.3, -44.0], [31.4, -46.0], [32.1, -48.0], [33.0, -51.0], [33.6, -54.0], [34.0, -57.0], [34.2, -60.0], [34.2, -63.0], [33.9, -65.5], [33.3, -67.5], [31.9, -70.4], [29.6, -73.9], [27.3, -76.9], [24.5, -79.4], [21.7, -81.4], [18.7, -82.9], [15.6, -83.9], [12.1, -84.7], [10.0, -85.0], [8.6, -85.6], [7.6, -87.6], [6.8, -90.0], [4.5, -90.8], [-10, -90.8]],
    [[32.2, -46.0], [33.0, -44.0], [34.5, -42.5], [36.5, -41.4], [38.5, -41.1], [46.0, -41.0], [46.8, -42.3], [47.5, -46.2], [47.7, -51.5], [48.3, -59.2], [48.3, -66.9], [47.5, -73.1], [46.4, -78.5], [44.5, -83.1], [42.2, -86.2], [40.6, -87.7], [39.5, -88.8], [38.4, -90.0], [37.0, -90.75], [30.0, -90.15], [16.6, -88.95], [15.3, -88.4], [14.6, -86.5], [14.9, -85.0], [15.6, -84.2], [18.7, -82.9], [21.7, -81.4], [24.5, -79.4], [27.3, -76.9], [29.6, -73.9], [31.9, -70.4], [33.3, -67.5], [33.9, -65.5], [34.2, -63.0], [34.2, -60.0], [34.0, -57.0], [33.6, -54.0], [33.0, -51.0], [32.1, -48.0]],
    [[49.8, -63.1], [49.9, -60.0], [50.5, -57.6], [52.0, -56.9], [54.0, -57.0], [56.0, -57.8], [57.0, -59.0], [62.0, -64.0], [62.0, -100], [40.6, -100], [40.6, -90.0], [42.2, -88.1], [44.5, -85.4], [46.8, -81.5], [48.3, -76.9], [49.5, -70.8]]
  ],
  // the 10-round magazine's flush base pad (S&W's photographs of item 14280, laid on item 13248's by the grip's texture):
  // its top 0.3 mm under the foot, its rear face leaning under the heel's step; the line the magazine is cut off at
  pad: [[8.5, -90.8, 0.15], [8.3, -92.0], [7.25, -95.0, 0.4], [7.6, -95.55, 0.4], [9.0, -95.75], [40.0, -99.55, 1.2], [43.4, -99.6, 0.6], [44.75, -98.9, 0.4], [45.15, -96.5, 0.3], [44.5, -94.5, 0.15]],
  flat: [[8.6, -92.0], [45.9, -95.85]],
  // the platform's magazine turned from its 20 degrees to the Shield's 18 about piv, then moved by d
  mag: { rot: 2, piv: [66, -38], d: [-0.67, 0.22], foot: [9.6, 44.6, 7.1] }
};
// the Shield's grip coordinates: e back from the front strap's line, t down it from the front strap's top
function gsxSpE(x, y) { return -(x - 58.7) * 0.9511 + (y + 59.8) * 0.309; }
function gsxSpT(x, y) { return -(x - 58.7) * 0.309 - (y + 59.8) * 0.9511; }
// whether a build gets S&W's frame: a Shield Plus on its factory frame with no magwell or base plate of another make
function gsxSpTag(t) {
  var id = t && t.firearmId;
  if (!id || !GSX_SP.ids[id]) return "";
  try { var f = pT(t); if (!f || !/^pf-fr-slim/.test(f.id)) return ""; } catch (e) { return ""; }
  var pk = t.picks || {};
  return pk.baseplate || pk.magwell ? "" : "sp" + GSX_SP.N + (typeof GSX_SH !== "undefined" && GSX_SH.ids[id] ? "m" : "") + (GSX_SP.ts[id] ? "t" : "") + "/";
}
function gsxSpFrame(t) {
  // the M2.0 ("m" in the tag): its narrower grip and well (GSX_SH.fr) and its release's recesses
  var m2 = /^sp[0-9.]+m/.test(String(t.gk || "")), Q = m2 ? Object.assign({}, GSX_SPFR, GSX_SH.fr) : GSX_SPFR, c = -11.6, F = Q.F, hwB = Q.hwB, hwD = Q.hwD, hwG = Q.hwG;
  var S = GSXS.shape(gsxCurve(Q.out, true, 0.4), 0.25);
  var xbS = gsxTab(Q.back), ybot = gsxSpLin(Q.foot), xfS = function (y) { return 58.7 + (y + 59.8) * 0.329; };
  var frac = function (x, y) { var f0 = xfS(y), b0 = xbS(y); return Math.min(1, Math.max(0, (f0 - x) / Math.max(5, f0 - b0))); };
  // ---- widths: the upper frame, narrowing at the dust cover's slanted facet; the grip
  var wf = function (x, y) {
    var wU = hwB - (hwB - hwD) * gsxSs(-0.7, 0.7, x - 112 - Math.max(0, c - y) * 0.73);
    if (x < 5) wU -= 1.2 * gsxSm((5 - x) / 7);
    var g = gsxSm((-31 - y) / 9);
    return g <= 0 ? wU : wU + (hwG - wU) * g;
  };
  var rf = function (x, y) {
    var rLow = 3.0 + (2.2 - 3.0) * gsxSs(112, 120, x);
    var rU = 0.7 + (rLow - 0.7) * gsxSs(-14, -19, y);
    if (x < 8) rU = Math.max(rU, 3.0 * gsxSm((8 - x) / 7));
    var g = gsxSm((-31 - y) / 9);
    if (g <= 0) return rU;
    var rFront = 1.5 + (4.5 - 1.5) * gsxSs(-58, -62, y), rg = rFront + (6.0 - rFront) * gsxSm(frac(x, y)), dB = y - ybot(x);
    if (dB < 7) rg = Math.min(rg, 1.2 + (rg - 1.2) * gsxSm((dB - 1) / 6));
    return rU + (rg - rU) * g;
  };
  var body = GSXS.extrude(S, wf, rf);
  var guard = GSXS.extrude(GSXS.shape([gsxCurve(Q.gO, true, 0.4), gsxCurve(Q.gI, true, 0.4)], 0.25), 6.4, 2.2);
  var frame = GSXS.blend(1.0, body, guard);
  // ---- cuts
  var cuts = [], W = Q.well;
  // the magazine well, at the grip's 18 degrees, open at the foot and up into the slide's channel
  cuts.push({ f: function (x, y, z) {
    var e = gsxSpE(x, y), de2 = Math.max(W[0] - e, e - W[1]) + W[3], dz = Math.abs(z) - W[2] + W[3], oe = Math.max(de2, 0), oz = Math.max(dz, 0);
    return Math.sqrt(oe * oe + oz * oz) + Math.min(Math.max(de2, dz), 0) - W[3];
  }, b: [-14, -110, -W[2] - 2, 80, c + 6, W[2] + 2] });
  // the channels the slide's underside and its chin run in, the slot the trigger hangs through
  cuts.push(GSXS.box(1.6, 118, -20.6, c + 6, -7.6, 7.6, 0.6), GSXS.box(112, F + 6, -18.0, c + 6, -6.6, 6.6, 0.6));
  cuts.push(GSXS.box(70.4, 90.0, -40.0, -17.6, -3.3, 3.3, 0.5));
  // recesses: the slide stop's and the take-down lever's on the left (the take-down's front a step); the magazine
  // release's teardrop on both sides, 0.5 mm bigger than the release; the serial number plate's window on the right
  var rec = function (pts, side, d, rd, w) { var sh = gsxShape(pts, 0, 0.25); return GSXS.extrude(sh, 3, rd || 0.8, side * ((w || hwB) + 3 - d)); };
  cuts.push(rec([[48.5, -11.0, 0.5], [63.0, -11.0, 0.5], [63.0, -20.8, 1.2], [48.5, -20.8, 1.5]], -1, 0.9));
  cuts.push(rec([[73.0, -11.0, 0.5], [97.5, -11.0, 0.3], [97.5, -21.0, 1.0], [74.0, -21.0, 1.0], [72.3, -16.0, 0.5]], -1, 0.9, 0.5));
  // the thumb safety's pocket on the left, open at the top (the "t" in the tag)
  if (/t\/$/.test(String(t.gk || ""))) cuts.push(rec(GSX_SPTS.pocket, -1, 0.9));
  // (cut on their own, the rims and the floors' edges rounded 0.8: rounded 0.4 a 1 mm wall's two edges fell within two
  // of the frame's 0.55 cells and meshed saw-toothed). The M2.0's right side: the release's end in a hole 2 mm deep, its
  // rim rounded 0.6, so the narrow gap round it reads dark as in S&W's right photo
  var rcut = [], hcut = [];
  if (m2) {
    rcut.push(GSXS.extrude(gsxShape(GSX_SHR.recL, 0, 0.15), 3, 0.8, -(hwG + 3 - 1.0)));
    hcut.push(GSXS.extrude(gsxShape(GSX_SHR.recR, 0, 0.15), 3, 0.4, hwG + 3 - 2.0));
  } else {
    var TD = gsxShape(GSX_SPR.td, 0, 0.15), TDo = { d: function (x, y) { return TD.d(x, y) - 0.5; }, b: [TD.b[0] - 0.6, TD.b[1] - 0.6, TD.b[2] + 0.6, TD.b[3] + 0.6] };
    [1, -1].forEach(function (s) { rcut.push(GSXS.extrude(TDo, 3, 0.8, s * (hwG + 3 - 1.0))); });
  }
  var sr = Q.ser;
  cuts.push(rec([[sr[0], sr[3], 0.6], [sr[1], sr[3], 0.6], [sr[1], sr[2], 0.6], [sr[0], sr[2], 0.6]], 1, 0.5, 0.2));
  // the pins' holes
  GSX_SPP.forEach(function (n) { cuts.push(GSXS.cyl("z", -20, 20, n[0], n[1], n[2] + 0.05)); });
  frame = GSXS.sub.apply(null, [GSXS.sub.apply(null, [frame, 0.4].concat(cuts)), 0.8].concat(rcut));
  if (hcut.length) frame = GSXS.sub.apply(null, [frame, 0.6].concat(hcut));
  // the grooves cut into the surface along their lines; the logo's plate sunk 0.3 mm
  var G = Q.grooves, bands = G.map(function (g) { return gsxMpBand(g.p, g.w); }), fr0 = frame;
  var gcut = bands.map(function (Bd, i) { var dd = G[i].d; return { f: function (x, y, z) { return Math.max(Bd.d(x, y), -dd - fr0.f(x, y, z)); }, b: [Bd.b[0] - 1, Bd.b[1] - 1, -20, Bd.b[2] + 1, Bd.b[3] + 1, 20] }; });
  var lg = Q.logo, LB = gsxShape([[lg[0], lg[2], 1.0], [lg[1], lg[2], 1.0], [lg[1], lg[3], 1.0], [lg[0], lg[3], 1.0]], 0, 0.25);
  gcut.push({ f: function (x, y, z) { return Math.max(LB.d(x, y), -0.3 - fr0.f(x, y, z)); }, b: [lg[0] - 1, lg[2] - 1, -20, lg[1] + 1, lg[3] + 1, 20] });
  frame = GSXS.sub.apply(null, [frame, 0.2].concat(gcut));
  // ---- S&W's stipple in its three fields, off the grooves, the logo's plate and the rim
  var FS = Q.fields.map(function (f) { return gsxShape(f, 0, 0.25); }), rim = gsxSpLin(Q.rim);
  var tex = function (x, y, z, nx, ny, nz) {
    if (y > -37.2) return null;
    var d = Math.min(FS[0].d(x, y), FS[1].d(x, y), FS[2].d(x, y));
    if (d > 0) return null;
    var rm = y - rim(x); if (rm < 0) return null;
    if (LB.d(x, y) < 0.4) return null;
    for (var i = 0; i < bands.length; i++) if (bands[i].d(x, y) < G[i].s) return null;
    return [1, 0, 0.95, Math.min(1, -d / 0.8, rm / 0.8)];
  };
  return gsxPart().sdf("frame", frame, 0.55, { lip: 1.3, tex: tex }).out();
}
// ---- the frame's parts
// the flat-faced trigger (S&W's photographs at 7.3 px a mm, both sides): the shoe with its two hinge pins, the pocket
// moulded between them and the panel line down the shoe's face, the ring on its left face, and the hinged safety in
// front of the shoe, its tip standing forward under it, with three openings
var GSX_SPT = {
  body: [[72.0, -27.0], [71.6, -32.0], [70.9, -35.5], [71.8, -36.4], [70.9, -37.4], [72.7, -39.0], [74.5, -39.9], [75.0, -41.0], [76.0, -42.3], [76.3, -43.3], [75.9, -44.6], [76.1, -45.6], [78.6, -47.2], [80.2, -48.7],
    [80.9, -49.6], [82.3, -51.5], [83.4, -53.5], [83.9, -54.9], [84.5, -55.4, 0.4], [85.3, -55.7], [88.4, -55.6, 0.3], [88.7, -54.6], [88.0, -53.1], [87.6, -52.2], [86.95, -50.0], [86.2, -48.0], [85.9, -46.0], [85.45, -44.0],
    [85.15, -40.0], [85.0, -38.0], [85.2, -36.4], [85.8, -35.6], [86.4, -34.3], [87.3, -33.2], [88.8, -32.1], [89.6, -30.0], [89.8, -27.0]],
  pocket: [[77.25, -39.0, 0.4], [78.0, -38.6], [82.0, -38.6, 0.4], [82.2, -40.0], [83.3, -46.0, 0.4], [78.35, -46.0, 0.4]],
  panel: [[82.2, -40.0], [83.3, -46.0], [83.75, -48.0], [84.3, -50.0], [84.95, -52.0], [85.65, -54.0], [86.05, -55.0]],
  circ: [80.7, -44.9, 1.5],
  safe: [[85.15, -36.45], [85.4, -37.3], [85.8, -39.2], [86.65, -41.4], [87.3, -43.4], [87.9, -44.6], [88.7, -46.3], [89.4, -47.5], [89.9, -48.5], [90.6, -49.6], [92.25, -52.0], [91.97, -52.4], [91.15, -52.7], [90.06, -52.97],
    [88.83, -52.97], [87.88, -52.29], [86.6, -50.0], [85.8, -47.0], [85.2, -44.0], [84.8, -40.0], [84.6, -37.0]],
  holes: [[[85.69, -43.69], [85.97, -43.96], [86.10, -44.51], [86.38, -44.91], [86.38, -45.05], [85.97, -45.46], [85.83, -45.32], [85.69, -44.23], [85.56, -44.10], [85.56, -43.82]],
    [[86.38, -46.14], [86.78, -46.14], [87.06, -46.42], [87.60, -47.51], [87.88, -47.78], [88.29, -48.74], [88.56, -49.01], [88.56, -49.69], [88.29, -49.97], [87.88, -49.97], [87.60, -49.83], [86.65, -48.87], [86.51, -48.05], [86.24, -47.37], [86.24, -46.83], [86.10, -46.42]],
    [[88.70, -50.24], [89.11, -50.24], [89.65, -50.78], [90.33, -51.88], [90.06, -52.29], [89.65, -52.29], [88.42, -50.78], [88.42, -50.51]]],
  pins: [[80.9, -35.8, 1.07], [83.1, -38.9, 0.68]],
  w: 3.0, ws: 2.0
};
function gsxSpTrigger() {
  var T = GSX_SPT, w = T.w, S = GSXS;
  var body = S.extrude(gsxShape(T.body, 0, 0.12), w, 0.7);
  var face = function (sh, d) { return { f: function (x, y, z) { return Math.max(sh.d(x, y), w - d - Math.abs(z)); }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, -w - 1, sh.b[2] + 0.5, sh.b[3] + 0.5, w + 1] }; };
  var cuts = [face(gsxShape(T.pocket, 0, 0.1), 0.5), face(gsxMpBand(T.panel, 0.22), 0.3)];
  T.pins.forEach(function (p) { var cx = p[0], cy = p[1], r = p[2]; cuts.push({ f: function (x, y, z) { var d = Math.hypot(x - cx, y - cy); return Math.max(d - r - 0.3, r - d, w - 0.3 - Math.abs(z)); }, b: [cx - r - 1, cy - r - 1, -w - 1, cx + r + 1, cy + r + 1, w + 1] }); });
  var C = T.circ;
  cuts.push({ f: function (x, y, z) { var d = Math.hypot(x - C[0], y - C[1]); return Math.max(Math.abs(d - C[2]) - 0.18, w - 0.3 + z); }, b: [C[0] - C[2] - 1, C[1] - C[2] - 1, -w - 1, C[0] + C[2] + 1, C[1] + C[2] + 1, 0] });
  body = S.sub.apply(null, [body, 0.12].concat(cuts));
  var safe = S.extrude(S.shape([T.safe].concat(T.holes), 0.06), T.ws, 0.35);
  var gs = gsxPart().sdf("polymer", body, 0.16, { lip: 1.3 }).out().concat(gsxPart().sdf("polymer", safe, 0.1, { lip: 1.3 }).out()).map(function (it) { return it.geo; });
  var b = new U();
  T.pins.forEach(function (p) { var h = w - 0.12, r = p[2]; b.add("steel", gsxTurnZ([[-h, 0], [-h, r - 0.12], [-h + 0.12, r], [h - 0.12, r], [h, r - 0.12], [h, 0]], p[0], p[1], 16)); });
  return [{ geo: gsxMergeGeos(gs), mat: "polymer" }].concat(b.build());
}
// the slide stop on the left: its pad, a smooth band at the top and eight ridges
function gsxSpStop() {
  var b = new U(), w = GSX_SPFR.hwB, zo = w + 1.9, y;
  b.add("black", q(N([[49.5, -12.8, 1.0], [62.2, -12.8, 0.8], [60.8, -19.8, 1.0], [49.5, -19.8, 1.2]], 0.5), -zo, -(w - 0.9), 0.5, 2));
  for (y = -14.6; y > -19.4; y -= 0.62) b.add("black", z(50.3, 62.2 - 0.2 * (-12.8 - y) - 0.7, y - 0.2, y + 0.2, -(zo + 0.3), -(zo - 0.2), 0.12));
  return b.build();
}
// the take-down lever on the left: thirteen ridges at the rear, a smooth round front
function gsxSpTakedown() {
  var b = new U(), w = GSX_SPFR.hwB, zo = w + 1.5, pts = [[73.5, -11.0, 0.8]], y;
  for (var i = 0; i <= 12; i++) { var a = Math.PI / 2 - i * Math.PI / 12; pts.push([90.5 + 4.5 * Math.cos(a), -15.5 + 4.5 * Math.sin(a)]); }
  pts.push([73.5, -20.0, 1.0]);
  b.add("black", q(N(pts, 0), -zo, -(w - 0.9), 0.5, 2));
  for (y = -11.9; y > -19.5; y -= 0.62) b.add("black", z(74.2, 84.5, y - 0.18, y + 0.18, -(zo + 0.3), -(zo - 0.2), 0.1));
  return b.build();
}
// S&W's manual thumb safety (items 13246 and 13255, left photos laid over the standard model's): its pocket in the
// frame's left side, open at the top, and the lever drawn up on SAFE as S&W pictures it (S&W's manual: pushed "fully
// upward" is SAFE, lowered "fully" is FIRE; the pocket under it is the room it swings down into); the paddle, ridged
// along its length, stands 1.4 mm proud of the frame (the top photo), its body showing above it at the rear
var GSX_SPTS = {
  pocket: [[18.9, -11.0, 0.4], [29.6, -11.0, 0.4], [29.6, -20.4, 1.2], [18.9, -20.4, 1.2]],
  paddle: [[19.1, -12.45], [27.3, -11.5], [28.3, -15.2], [19.95, -16.95]],   // rear top, front top, front bottom, rear bottom
  body: [[19.3, -11.35, 0.2], [23.3, -11.35, 0.2], [23.3, -12.9, 0.3], [19.3, -12.9, 0.3]],
  face: 1.25, ridge: 0.18, n: 10
};
function gsxSpThumb() {
  var T = GSX_SPTS, w = GSX_SPFR.hwB, fl = w - 0.9, zo = w + T.face, P = T.paddle, b = new U(), i;
  b.add("black", q(N(P.map(function (p) { return [p[0], p[1], 0.6]; }), 0.25), -zo, -fl, 0.35, 2));
  b.add("black", q(N(T.body, 0.1), -(w + 0.4), -fl, 0.2, 1));
  // the ridges: n lines between the top and bottom edges, each from 4 % to 96 % of the length
  var L = function (a, c, f) { return [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f]; };
  for (i = 0; i < T.n; i++) {
    var f = (i + 0.5) / T.n, h = 0.4 / T.n;
    var r0 = L(L(P[0], P[3], f - h), L(P[1], P[2], f - h), 0.04), r1 = L(L(P[0], P[3], f - h), L(P[1], P[2], f - h), 0.96);
    var r2 = L(L(P[0], P[3], f + h), L(P[1], P[2], f + h), 0.96), r3 = L(L(P[0], P[3], f + h), L(P[1], P[2], f + h), 0.04);
    b.add("black", q(N([r0, r1, r2, r3], 0), -(zo + T.ridge), -(zo - 0.05), 0.06, 1));
  }
  return b.build();
}
// the magazine release: the teardrop lever flush on both sides; on the left its oval button, moulded rough; on the
// right the slotted head of the screw that holds it
var GSX_SPR = {
  td: [[48.8, -46.4], [50.5, -45.6], [54.5, -45.3], [58.0, -45.1], [60.8, -45.6], [62.4, -47.3], [62.7, -49.6], [62.0, -52.0], [60.2, -53.5], [58.0, -54.0], [55.6, -53.4], [53.2, -51.6], [50.8, -49.4], [49.0, -47.6]],
  btn: [56.9, -49.0, 3.9, 2.6, -20],   // the button: centre, semi-axes, the long axis's angle (its rear end higher)
  scr: [58.4, -49.6, 1.8, 65]          // the screw: centre, radius, the slot's angle
};
function gsxSpRelease() {
  var R = GSX_SPR, w = GSX_SPFR.hwG, b = new U(), i;
  b.add("polymer", q(N(R.td, 0.6), w - 1.0, w - 0.05, 0.35, 2), q(N(R.td, 0.6), -(w - 0.05), -(w - 1.0), 0.35, 2));
  var c = R.btn, a = c[4] * Math.PI / 180, e = [];
  for (i = 0; i < 32; i++) { var t = i / 32 * 2 * Math.PI, u = c[2] * Math.cos(t), v = c[3] * Math.sin(t); e.push([c[0] + u * Math.cos(a) - v * Math.sin(a), c[1] + u * Math.sin(a) + v * Math.cos(a)]); }
  b.add("polymer", gsxTex(q(N(e, 0), -(w + 1.0), -(w - 0.3), 0.6, 3), [1, 0, 0.55]));
  // the screw's head in two halves either side of its slot
  var s = R.scr, sa = s[3] * Math.PI / 180, g = 0.24, be = Math.asin(g / s[2]);
  [0, Math.PI].forEach(function (o) {
    var pts = [];
    for (var j = 0; j <= 16; j++) { var th = sa + o + be + (Math.PI - 2 * be) * j / 16; pts.push([s[0] + s[2] * Math.cos(th), s[1] + s[2] * Math.sin(th)]); }
    b.add("black", q(N(pts, 0), w - 0.3, w + 0.2, 0.12, 1));
  });
  return b.build();
}
// pins through the frame: the rear roll pin, the trigger pin (a plain head on the right, a flat disc round it on the
// left), the front roll pin; the roll pins hollow
var GSX_SPP = [[8.25, -16.3, 1.45, "roll"], [84.7, -21.1, 1.65, "head"], [92.8, -22.9, 1.55, "roll"]];
function gsxSpPins() {
  var b = new U(), h = GSX_SPFR.hwB - 0.05;
  GSX_SPP.forEach(function (n) {
    var r = n[2];
    if (n[3] === "roll") { var ri = r * 0.55; b.add("black", gsxTurnZ([[-h + 1.0, 0], [-h + 1.0, ri], [-h, ri], [-h, r - 0.2], [-h + 0.2, r], [h - 0.2, r], [h, r - 0.2], [h, ri], [h - 1.0, ri], [h - 1.0, 0]], n[0], n[1], 18)); }
    else b.add("black", gsxTurnZ([[-h, 0], [-h, r - 0.3], [-h + 0.3, r], [h - 0.3, r], [h, r - 0.3], [h, 0]], n[0], n[1], 18));
  });
  b.add("black", gsxTurnZ([[-(h + 0.35), 0], [-(h + 0.35), 2.35], [-(h + 0.15), 2.55], [-(h - 1.2), 2.55], [-(h - 1.2), 0]], 84.7, -21.1, 24));
  return b.build();
}
// S&W's flush 10-round base pad
function gsxSpBase() { return new U().add("polymer", q(N(GSX_SPFR.pad, 0.2), -10.6, 10.6, 1.2, 3)).build(); }
// strips along the frame's top edges inside the slide, closing the gap under the slide; the serial plate (plain)
function gsxSpRails() {
  var b = new U(), F = GSX_SPFR.F;
  [-1, 1].forEach(function (s) { b.add("black", z(2.0, F - 3.0, -11.75, -10.95, s < 0 ? -9.8 : 9.0, s < 0 ? -9.0 : 9.8, 0.15)); });
  return b.build();
}
function gsxSpSerial() {
  var S = GSX_SPFR.ser, w = GSX_SPFR.hwB;
  return new U().add("steel", q(N([[S[0] + 0.3, S[3] - 0.3], [S[1] - 0.3, S[3] - 0.3], [S[1] - 0.3, S[2] + 0.3], [S[0] + 0.3, S[2] + 0.3]], 0.5), w - 0.7, w - 0.25, 0.15, 1)).build();
}
// S&W's frame parts where the build carries S&W's frame: trigger, levers, release, pins, the magazine turned and moved
// into S&W's well under S&W's base pad, the frame's top strips and its serial plate
function gsxSpFrameParts(P, t) {
  var by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var cache = function (k, fn) { return H("pistol/sp/" + k, function () { return gsxSpTry(k, fn); }); };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var uid = function (p) { return (p && p.geo && p.geo[0] && p.geo[0].geo && p.geo[0].geo.uuid) || "x"; };
  var m2 = typeof GSX_SH !== "undefined" ? GSX_SH.ids[t.firearmId] : null;
  var tr = Ko(t, "trigger"); if (!tr || /^gx-tr-factory(-flat)?$/.test(tr.id)) put("trigger", m2 ? cache("trigger/m2", gsxShTrigger) : cache("trigger", gsxSpTrigger));
  if (!Ko(t, "controls")) { put("slide-stop", cache("stop", gsxSpStop)); put("slide-lock", cache("takedown", gsxSpTakedown)); }
  put("mag-catch", m2 ? cache("release/m2", gsxShRelease) : cache("release", gsxSpRelease));
  put("frame-pins", cache("pins", gsxSpPins));
  if (GSX_SP.ts[t.firearmId] && !by("thumb-safety")) {
    var tg = gsxSpTry("thumb", function () { return H("pistol/sp/thumb", gsxSpThumb); });
    if (tg) P.push({ key: "thumb-safety", name: "Thumb safety", group: "Frame", blurb: "S&W's manual safety on the left of the frame. Pushed fully up it is on SAFE; lowered fully, FIRE.", geo: tg, explode: [0, -8, -48], at: [0, 0, 0] });
  }
  var mg = by("magazine"), Q = GSX_SPFR;
  if (mg && mg.geo) {
    // the M2.0's factory magazine: S&W's grip sleeve and base pad (GSX_SHM) for the Plus's flush pad
    var g2 = mg.geo, MG = Q.mag, mk = Ko(t, "magazine"), ext = !!(m2 && mk && mk.id === GSX_SH.ext[m2]);
    mg.geo = H("pistol/sp/mag/" + (ext ? "x/" : "") + uid(mg), function () {
      var g = g2.map(function (it) { var q2 = it.geo.clone(); q2.translate(-MG.piv[0], -MG.piv[1], 0); q2.rotateZ(MG.rot * Math.PI / 180); q2.translate(MG.piv[0] + MG.d[0], MG.piv[1] + MG.d[1], 0); q2.computeBoundingBox(); q2.computeBoundingSphere(); return { geo: q2, mat: it.mat }; });
      var L0 = ext ? GSX_SHM.flat : Q.flat, line = function (x) { return L0[0][1] + (x - L0[0][0]) * (L0[1][1] - L0[0][1]) / (L0[1][0] - L0[0][0]); };
      // under the line everything (the platform's own base pad too) is gathered onto the tube's foot, inside S&W's pad
      var ft = MG.foot, flat = gsxPsMoved(g, 0, 0, function (x, y, z) { var m = line(x); return y < m ? [Math.min(ft[1], Math.max(ft[0], x)), line(Math.min(ft[1], Math.max(ft[0], x))), Math.min(ft[2], Math.max(-ft[2], z))] : [x, y, z]; });
      return gsxByMat(flat.concat((ext ? gsxSpTry("sleeve", gsxShMag) : gsxSpTry("base", gsxSpBase)) || []));
    });
  }
  var fr = by("frame");
  if (fr && fr.geo) { var g1 = fr.geo; fr.geo = H("pistol/sp/rails/" + uid(fr), function () { return g1.concat(gsxSpTry("rails", gsxSpRails) || [], gsxSpTry("serial", gsxSpSerial) || []); }); }
}
// test hook (automated browsers only)
try { if (typeof window !== "undefined" && typeof navigator !== "undefined" && navigator.webdriver) window.__gsxSp = { M: GSX_SP, FR: GSX_SPFR, T: GSX_SPT, slide: gsxSpSlide, sdf: gsxSpSdf, frame: gsxSpFrame, trigger: gsxSpTrigger, tag: gsxSpTag, E: gsxSpE, T2: gsxSpT }; } catch (e) {}
