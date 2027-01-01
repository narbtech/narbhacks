// Gunsemble photoreal pass, S&W SD9 VE and SD40 VE (Dominic, 12-29: "fix this and any of the other ones that do look
// like this ... every detail should show that is on the gun"). The app drew them on the striker platform's slide and
// frame, GLOCK's shapes, in black. This file draws S&W's own SD VE slide at its true size, and the barrel, sights,
// extractor, chamber indicator and end cap that ride in it (its frame: real_pistol_sd_frame.js), from S&W's product
// photographs of the SD9 VE, item 123903 (right, left, top and both three-quarter views). The two side photographs
// are 6.742 px/mm: S&W's 7.20 in length and 5.5 in height both hold only there (950 px tall, 1225-1233 px long). The
// left photograph is read through a fit to the right one's features (nose, port, pins, serrations), since its camera
// stands a little ahead of the gun and the right one's a little behind (it sees the barrel's crown face, the right one
// the end cap on the rear face). The top photograph gives the widths only: its lengths do not hold to one scale.
// Engraved as S&W engraves them, model and calibre only: "SD9 VE" on the left in S&W's outlined heavy italic (the rest
// of that line is S&W's name), "9 MM" between two dashes on the barrel's hood; S&W's logos, name, address, the
// indicator's warning words and the serial number are not drawn. Stainless slide and barrel, black frame, as S&W sells it.
// Measured (mm from the foot of the slide's rear face, and from the bore): the slide 178.75 long at its foot, 25.6 mm
// across, 10.1 over the bore and 11.3 under it; its top flat 15.5 mm across, the chamfers convex, falling 3.0 mm to the
// sides; the rear face leaning forward 17.6 degrees, its corners round in plan (3.5 mm) and at its top (1.3 mm); the
// nose upright, its top edge round and its side edges bevelled; a pocket milled 1.1 mm deep in each side from 63.3 mm to
// a slanted front end, its lower edge a concave round meeting the side 7.6 mm under the bore (the lettering on it, the
// port through the right one); five lands at the rear between V grooves (and a groove at each end of the row), two V
// grooves at the front, all leaning with the rear face; the port from 82.0 to 109.4 over the top and into the left
// chamfer, a notch at its top rear over the hood's tongue; the outside extractor in a slot in the right side; the
// chamber indicator's lever flush in the top, its cross pin's ends in two U slots in the chamfers and a screw in a
// recess on the right; dovetailed sights, the front's slot a dovetail that opens wider on the chamfers; a chin round the
// guide rod under the nose, between the frame's dust cover walls; the slide stop's notch in the left foot.
var GSX_SD = {
  // the catalog guns drawn here, by calibre
  ids: { "smith-wesson-sd9-ve": 9, "smith-wesson-sd40-ve": 40 },
  N: 178.75, top: 10.1, bot: -11.3, hw: 12.8, lean: 0.318,
  // the section: the top flat to zf off the centre line, a convex chamfer (bulging sg) down to the side ch under the top
  // (both side photographs: the chamfer's band 3.0 mm on the lands; the top photograph: the flat 105 px of 173)
  zf: 7.75, ch: 3.0, sg: 0.35,
  rr: 3.5, rt: 1.3,                    // the rear face's corners round in plan, its top edge round
  nt: 1.4, nb: [1.5, 1.3],             // the nose's top edge round; its side edges bevelled (along x, in z)
  // behind the rear sight's dovetail the top is lowered under the sight's overhang (the right photograph's outline)
  rl: [18.3, 9.1],
  // the pockets (both sides alike): the rear end and its corners, the front end on the slant through x1 at the bore's
  // height, corners r1; the floor d in from the side, its lower edge a concave round fr meeting the side at y0; the
  // outline's top yt over the chamfer (where the floor meets the chamfer is the pocket's top edge)
  pan: { x0: 63.3, r0: 3.5, x1: 157.0, r1: 2.5, y0: -7.6, yt: 8.7, d: 1.1, fr: 3.0 },
  // V grooves (centres at the bore's height, leaning with the rear face): the rear row's four between its five lands,
  // the row's two end grooves (smaller, single lines in both photographs), the front two; w wide at the side, d deep,
  // fading out up the chamfer below zt off the centre line
  gr: { w: 1.16, d: 0.45, we: 0.7, de: 0.25, zt: 10.4, rear: [17.54, 25.35, 33.14, 40.91], ends: [10.28, 48.12], front: [164.5, 172.1] },
  // the port: right side from x0 to x1 above y, its front lower corner rf, rear rr; over the top to zl; on the left the
  // chamfer cut down to yl; the notch over the hood's tongue (from tg[0], tg[1] off the centre line)
  port: { x0: 82.0, x1: 109.4, y: -4.5, rf: 3.7, rr: 0.8, zl: -7.8, yl: 6.5, tg: [78.5, 5.25] },
  // the outside extractor (right photograph: x 49.0-82.0, its rear end round), t thick
  ext: { x0: 49.0, x1: 82.0, y0: -3.78, y1: 1.27, t: 1.8 },
  // the chamber indicator's lever (top photograph), flush with the top, d deep; the U slots in both chamfers (from the
  // side to their round inner end at z, floor y) with the cross pin's ends (x, y, r) in them; the screw's recess in the
  // right chamfer (x from, to, inner end, floor), the screw's head radius
  lci: { x0: 51.5, x1: 80.4, hw: 1.6, d: 1.8 },
  us: { x0: 56.0, x1: 60.4, z: 7.25, y: 6.3 }, pin: [58.25, 8.3, 1.45],
  sc: { x0: 61.8, x1: 66.1, z: 6.0, y: 7.0, r: 1.75 },
  rd: [18.3, 29.8, 7.05],              // the rear sight's dovetail: x from, to, floor
  // the front sight's dovetail: centre, width at the top, floor, the walls' lean (mm out per mm down)
  fd: [171.7, 5.9, 8.8, 0.42],
  stopN: [58.0, 69.7, 1.2],            // the slide stop's notch in the left foot: x from, to, height
  // the chin round the guide rod under the nose (from x0, hw each side, down to bot, round r), the rod's hole
  chin: { x0: 160.0, hw: 5.0, bot: -19.0, r: 1.5 }, rod: [-14.5, 3.5],
  // the barrel: its rear end (the tongue's) and the breech face, the hood's full width part from the port's rear edge,
  // top, half width, the tongue's half width, the tube's radius, the crown proud of the nose
  // (bev: the hood's long top edges bevelled, plan width and drop: the top photograph's bright bands 1.8 mm wide, the left
  // photograph's dark band over the hood's side face 0.8 mm tall)
  bbl: { x0: 78.5, h0: 82.0, top: 10.05, hw: 7.7, tw: 5.15, tube: 7.35, crown: 0.33, bore: 4.5, bev: [1.8, 0.8] },
  // the end cap on the rear face (polymer, stippled): half width, from y0 to y1, out from the face by t, its middle tab
  // (half width) out by t2 more (top photograph)
  cap: { hw: 8.3, y0: -6.6, y1: 4.5, t: 1.6, tab: 2.9, t2: 0.9 },
  // the rear sight: its side outline (x, y, corner), half width, the notch (half width, floor), the dots (height, off the
  // centre line, radius) on its leaning rear face
  rs: { prof: [[10.2, 9.4, 0], [18.3, 9.4, 0], [18.3, 7.1, 0], [29.8, 7.1, 0], [29.8, 9.6, 0.3], [27.2, 10.2, 0.4], [27.2, 13.6, 1.2], [26.0, 14.25, 0.8], [11.9, 15.4, 0.6], [11.5, 15.3, 0.3]],
    hw: 9.1, notch: [2.1, 12.6], dot: [12.7, 3.9, 0.8] },
  // the front sight: its blade's side outline, half width; its foot in the dovetail (half width); the dot (height, radius)
  fs: { prof: [[165.2, 10.05], [175.1, 10.05], [175.1, 12.1, 2.0], [173.4, 14.16, 0.5], [166.7, 14.16, 0.3]], hw: 1.7, foot: 5.4, dot: [12.6, 0.75] }
};
// S&W's lettering (engraved as S&W engraves it: model and calibre; its name and logo, the address, the indicator's
// warning words and the serial are not drawn). side: "SD9 VE" or "SD40 VE" on the left pocket's floor, outlined (S&W
// cuts only the letters' edges), letter by letter between the ends read on S&W's left photograph with the letters stood
// upright (their stems come out straightest at a slant of 0.5, mm along per mm up), front end first; the cap height and
// each model's baseline from the same photographs (the SD40's 0.52 mm higher on the slide: item 123403's left
// photograph laid on item 123903's by their outlines, the slides then within 0.1 mm). hood: "9 MM" or "40 S&W" between
// two dashes on the barrel's hood, read on the top photographs against the hood's own ends and width: each letter's
// rear and front end (a shorter letter's height as a share of the cap), the letters' tops to the gun's left, their
// middle off the centre line by z; the dashes' ends, their width and height up the letters. The SD40's letters stand
// 4.2 mm tall (the SD9's 3.55), its dashes' grooves 6 px across in the photograph where the SD9's are 3.5, its "&"
// nine tenths of the cap.
var GSX_SDK = {
  side: { cap: 4.0, base: { 9: -1.85, 40: -1.33 }, sl: 0.5, z: -0.05,
    L: { 9: [["S", 93.27, 90.05], ["D", 89.55, 86.03], ["9", 85.59, 82.51], ["V", 80.61, 76.94], ["E", 76.36, 73.28]],
      40: [["S", 96.53, 93.18], ["D", 92.94, 89.3], ["4", 89.02, 85.81], ["0", 85.54, 82.33], ["V", 81.11, 77.53], ["E", 76.97, 73.68]] } },
  hood: { 9: { cap: 3.55, z: -0.15, g: [["9", 89.57, 92.25], ["M", 94.17, 97.0], ["M", 97.94, 100.8]], dash: [[86.24, 88.59], [102.11, 104.54]], dw: 0.45, dy: 0.45 },
    40: { cap: 4.2, z: 0, g: [["4", 86.63, 88.84], ["0", 89.09, 91.87], ["S", 93.57, 96.5], ["&", 96.75, 100.26, 0.9], ["W", 100.66, 104.45]], dash: [[83.52, 85.8], [104.92, 107.2]], dw: 0.75, dy: 0.5 } }
};
// the outlined letters: Inter Black's glyphs (cap 700 units) cut to rings 55 units wide along their edges (outer
// contours inward, holes outward): [advance, [[ring outline, ring hole], ...]]; the hood's in Barlow Regular, whose
// thin strokes and round "9" are closest to the photograph's stamp
var GSX_SDF = {"S":[641,[[[330,-8,362,-8,393,-5,422,0,449,6,474,14,497,23,519,34,538,47,555,62,570,78,583,95,594,115,602,135,609,158,612,182,614,207,613,226,610,245,607,263,601,280,594,297,585,312,574,327,562,341,548,354,532,367,514,378,494,388,472,398,448,407,423,414,395,421,337,433,314,439,295,445,278,452,266,459,256,468,249,477,245,488,243,500,245,513,250,524,258,534,270,542,286,548,305,552,328,553,350,552,368,548,384,542,397,534,407,524,414,512,419,497,422,481,604,481,603,506,599,530,593,553,584,575,574,595,561,614,546,631,529,647,510,661,490,673,467,684,442,693,416,700,388,705,359,708,328,709,297,708,268,705,240,700,214,693,189,684,165,674,144,662,124,648,106,632,91,616,77,597,66,578,57,557,50,534,46,511,45,487,46,467,49,448,53,430,59,413,66,398,76,383,86,370,98,357,112,345,127,334,143,325,161,316,180,308,200,301,222,295,244,289,315,274,342,268,364,261,382,254,396,246,407,238,414,228,419,218,420,207,418,194,414,183,406,173,396,164,383,157,367,152,348,149,327,148,308,148,290,151,274,155,260,161,247,168,236,177,226,188,219,200,213,214,210,229,208,246,27,246,29,214,33,185,40,157,49,132,61,109,75,88,92,70,110,53,131,38,154,26,179,15,206,7,234,0,264,-5,296,-8],[330,47,359,47,386,50,412,54,435,59,456,65,474,73,491,82,505,91,518,102,528,113,537,125,544,138,550,153,555,169,558,187,558,207,558,222,556,236,553,249,550,261,545,272,539,283,531,293,523,303,512,312,500,322,486,330,470,339,452,347,431,354,408,361,382,367,325,380,300,386,276,393,254,402,233,414,215,430,200,451,191,475,188,500,191,527,202,553,221,575,244,591,270,601,298,607,328,608,356,607,383,602,409,592,432,577,451,558,464,535,473,510,469,536,546,536,548,500,545,519,540,536,534,552,527,566,517,580,506,593,494,604,480,615,464,625,446,633,426,640,404,646,381,651,355,653,328,654,301,654,276,651,252,646,230,641,209,633,190,625,173,615,158,605,145,593,133,580,123,567,115,553,109,538,104,522,101,505,100,486,101,472,103,458,106,446,110,435,115,424,121,415,128,406,136,397,146,389,157,381,170,373,184,366,200,359,217,353,236,348,256,343,327,328,356,321,382,313,406,304,427,292,446,276,462,256,472,232,475,207,472,181,462,156,447,135,427,118,405,106,380,98,354,94,327,92,303,94,279,97,257,103,235,111,215,123,197,138,182,155,170,175,161,197,155,220,158,191,85,191,84,220,87,195,92,174,100,154,108,137,119,122,131,108,145,96,160,85,178,75,198,67,220,60,245,54,271,50,300,47]]]],"D":[695,[[[315,0,354,2,391,6,426,14,459,24,490,37,518,53,544,72,568,93,590,117,608,143,625,172,638,203,649,236,656,272,661,310,662,350,661,390,656,427,649,463,638,497,625,528,608,557,590,583,568,607,544,628,518,647,489,663,458,676,424,686,389,694,351,698,312,700,45,700,45,0],[314,55,349,56,382,60,412,67,440,76,465,86,489,100,510,115,530,132,547,151,562,172,575,196,586,222,595,250,602,281,606,314,607,350,606,385,602,418,595,449,586,478,575,503,562,527,547,548,529,568,510,585,488,600,465,613,439,624,410,633,380,640,347,644,311,645,100,645,100,55]],[[180,107,180,593,302,593,325,593,347,591,369,588,390,582,411,575,431,565,450,553,467,538,482,520,495,501,505,480,513,457,519,432,524,406,526,379,527,350,526,320,524,293,519,267,513,243,505,220,495,199,483,180,468,162,451,147,433,135,413,125,393,118,372,112,351,109,329,107,308,107],[235,162,235,538,302,538,322,538,340,536,358,534,375,530,390,524,404,517,416,509,428,499,438,487,447,474,454,458,461,441,465,421,469,400,471,376,472,350,471,323,469,300,465,278,461,258,454,241,447,226,438,212,429,201,417,191,405,182,392,176,377,170,361,166,344,164,326,162,307,162]]]],"9":[649,[[[312,-11,346,-10,378,-5,408,3,437,15,464,29,489,46,512,66,533,88,552,114,568,142,583,172,595,205,604,240,611,277,615,316,616,358,615,404,610,446,602,485,592,521,579,553,564,582,546,607,526,630,504,650,481,667,456,681,429,692,402,700,373,706,343,710,313,711,283,710,254,707,226,701,200,693,175,683,152,671,130,658,111,642,94,624,78,605,65,585,53,562,45,539,38,514,34,487,33,460,34,436,37,413,42,391,48,371,56,351,66,333,78,316,91,300,106,286,122,274,140,263,158,254,178,247,200,242,222,239,245,238,263,238,281,240,299,244,315,248,332,254,347,261,361,269,375,278,387,289,398,300,408,312,417,326,424,340,428,340,427,318,426,297,423,277,420,258,415,241,410,225,403,210,396,196,387,185,377,174,367,166,355,159,342,154,327,151,312,150,295,152,279,155,265,161,252,170,242,180,234,194,228,210,41,210,45,187,50,166,57,145,67,124,78,105,91,87,106,70,123,54,142,40,162,27,183,16,206,6,231,-1,256,-7,284,-10],[312,44,340,45,366,49,391,56,414,65,435,76,455,90,474,105,490,124,506,144,520,168,532,193,542,221,550,252,556,285,560,320,561,358,560,400,556,438,549,472,540,502,529,529,516,553,502,574,487,592,470,607,451,620,432,631,410,640,388,647,364,652,339,655,313,656,287,655,262,652,239,648,218,641,198,633,179,624,163,613,148,601,134,588,123,573,112,557,104,540,97,522,92,503,89,482,88,459,89,440,91,422,95,406,100,390,106,375,113,362,122,350,131,338,142,328,153,319,166,312,180,305,194,300,210,296,227,294,246,293,259,293,273,295,286,297,299,301,311,305,322,310,332,316,342,322,350,329,357,337,364,344,369,353,389,395,484,395,482,316,480,292,478,269,474,247,468,225,461,205,453,185,442,167,429,149,414,134,397,120,378,109,357,101,335,97,312,95,287,97,263,102,239,112,217,127,198,146,183,170,188,154,105,154,99,198,103,182,108,166,116,150,124,135,134,121,146,108,159,96,173,85,189,75,206,66,225,58,244,52,266,48,288,45]],[[315,311,290,313,266,319,244,328,224,340,205,356,190,374,178,395,169,417,164,441,162,466,164,491,169,515,178,537,190,558,206,576,224,592,244,604,266,613,290,619,315,621,340,619,363,613,386,604,406,591,424,576,439,557,451,537,460,514,465,491,467,466,465,441,460,418,451,395,439,375,424,356,406,341,386,328,363,319,340,313],[315,366,298,368,283,371,269,377,256,385,245,395,235,406,228,419,222,434,218,449,217,466,218,483,222,498,228,513,235,526,245,537,256,547,269,555,283,561,298,564,315,566,331,564,346,561,360,555,373,547,384,537,394,526,401,513,407,498,410,483,412,466,410,449,407,434,401,419,394,406,384,395,373,385,360,377,346,371,331,368]]]],"V":[765,[[[256,0,516,0,743,700,531,700,453,428,448,411,444,393,439,376,434,358,430,340,425,323,421,305,416,287,412,269,408,251,404,233,400,215,396,197,392,178,388,160,383,178,379,197,375,215,370,233,366,251,362,269,357,287,352,305,348,323,343,340,338,358,333,376,328,393,323,411,318,428,237,700,22,700],[296,55,476,55,668,645,572,645,506,414,501,396,497,379,492,362,487,344,483,327,478,309,474,292,470,274,466,256,461,239,457,221,453,203,449,185,445,167,389,23,330,166,326,184,321,202,317,220,313,238,308,256,304,273,299,291,295,309,290,326,285,344,280,361,276,378,270,395,265,413,196,645,98,645]]]],"E":[590,[[[45,0,548,0,548,153,235,153,235,279,523,279,523,428,235,428,235,547,550,547,550,700,45,700],[100,55,493,55,493,98,180,98,180,334,468,334,468,374,180,374,180,602,495,602,495,645,100,645]]]],"4":[676,[[[40,109,380,109,380,0,562,0,562,109,643,109,643,256,562,256,562,700,321,700,40,256],[94,164,435,164,435,55,507,55,507,164,588,164,588,202,507,202,507,645,352,645,94,240]],[[439,202,171,202,171,278,348,558,439,558],[384,256,226,256,226,262,379,503,384,503]]]],"0":[684,[[[342,-9,378,-8,411,-3,443,4,473,15,500,28,526,45,549,64,570,85,588,110,605,137,619,166,630,198,639,232,646,269,650,308,651,350,650,391,646,430,639,467,630,501,619,533,605,563,588,590,570,614,548,636,525,655,500,671,472,685,443,696,411,703,378,708,342,709,306,708,273,703,241,696,212,685,184,672,159,655,136,636,114,614,96,590,79,563,65,533,54,501,45,467,38,430,34,391,33,350,34,308,38,269,45,232,54,198,65,166,79,137,96,110,114,85,136,64,159,45,184,28,212,15,241,4,273,-3,306,-8],[342,46,373,47,401,51,427,57,451,66,473,76,493,89,511,104,528,121,543,141,556,163,568,187,578,214,586,244,591,277,595,312,596,350,595,387,591,422,586,455,578,485,568,512,556,537,543,559,528,578,511,596,493,611,473,624,451,634,427,643,401,649,373,653,342,654,311,653,283,649,257,643,233,634,211,624,191,611,173,596,156,578,141,559,128,537,116,512,106,485,98,455,93,422,89,387,88,350,89,312,93,277,98,244,106,214,116,187,128,163,141,141,156,121,173,104,191,89,211,76,233,66,257,57,283,51,311,47]],[[342,90,322,91,302,95,282,102,264,111,248,124,234,138,221,154,210,171,202,189,194,209,188,230,183,251,180,274,177,298,176,323,175,350,176,376,177,401,180,425,184,448,188,470,194,491,202,510,211,529,221,546,234,562,248,577,264,589,282,599,301,606,322,610,342,611,363,610,383,606,402,599,420,589,436,577,450,562,463,546,474,529,482,511,490,491,496,470,501,448,504,425,507,401,508,376,509,350,508,323,507,298,504,274,501,251,496,229,490,209,482,189,473,171,463,154,450,138,436,124,420,111,402,102,382,95,362,91],[342,145,329,146,316,148,305,152,294,158,284,165,275,174,266,185,259,197,252,211,246,226,242,243,237,261,234,281,232,303,231,325,230,350,231,374,232,397,234,418,238,438,242,456,247,473,252,489,259,503,267,515,275,526,284,535,294,543,305,549,317,553,329,555,342,556,355,555,368,553,379,549,390,543,400,535,409,526,418,515,425,503,432,489,438,474,442,457,446,438,450,418,452,397,453,374,454,350,453,325,452,303,450,281,446,261,442,243,438,226,432,211,425,197,418,185,409,174,400,165,390,158,379,152,368,148,355,146]]]]};
var GSX_SDFH = {"9":[521,[[[456,483,456,171,455,145,450,120,442,97,432,77,418,58,402,40,383,26,362,14,340,4,315,-3,289,-7,261,-8,234,-7,209,-3,185,4,163,13,143,25,124,40,108,56,95,74,85,94,78,116,73,138,72,163,72,177,74,184,82,187,133,187,140,184,143,177,143,169,145,145,151,123,162,103,176,86,194,72,214,62,236,56,261,54,287,56,310,62,331,73,350,88,365,106,376,126,383,150,385,176,385,322,384,324,383,324,381,324,380,323,364,305,346,290,325,279,302,271,276,266,248,264,224,265,201,268,180,274,160,282,142,292,123,307,105,326,90,347,78,371,70,389,65,409,60,432,58,457,57,485,58,514,61,540,65,564,72,585,81,607,93,627,106,645,122,661,140,675,159,687,180,695,203,702,228,706,254,707,282,706,308,701,332,695,355,685,376,672,394,658,410,641,424,622,435,600,444,577,449,556,453,534,455,509],[374,407,380,429,384,456,385,488,384,515,381,540,376,561,366,585,352,605,333,622,311,635,285,642,257,645,230,643,205,635,183,624,164,607,150,586,139,561,133,540,129,515,128,485,129,453,134,427,141,405,151,383,165,363,183,348,205,336,229,328,257,326,285,328,310,336,332,348,350,364,364,384]]]],"M":[715,[[[560,700,612,700,620,698,622,690,622,10,620,2,612,0,561,0,554,2,551,10,551,566,550,568,549,570,547,570,546,568,383,318,378,313,371,311,345,311,338,312,333,317,170,565,169,567,167,567,166,566,165,563,165,10,162,2,155,0,104,0,96,2,94,10,94,690,96,698,104,700,156,700,163,698,168,694,356,409,357,408,359,408,361,408,362,409,548,693,554,698]]]],"4":[551,[[[490,247,490,203,488,196,480,193,437,193,434,192,433,189,433,10,430,2,423,0,372,0,364,2,362,10,362,189,361,192,358,193,59,193,52,196,49,203,49,240,50,246,52,252,257,693,261,698,268,700,321,700,325,699,328,696,330,693,329,688,130,262,130,260,130,258,131,257,133,257,358,257,361,258,362,261,362,422,364,430,372,432,423,432,430,430,433,422,433,261,434,258,437,257,480,257,488,254]]]],"0":[565,[[[71,192,71,508,72,534,76,558,81,580,90,601,100,620,113,638,128,654,145,669,164,681,184,691,206,699,229,705,254,708,281,709,308,708,333,705,357,699,379,691,400,681,419,669,436,654,451,638,464,620,475,600,483,579,489,557,493,533,494,508,494,192,493,166,489,142,483,120,475,99,464,79,451,61,436,45,419,30,400,18,379,8,357,0,333,-6,308,-9,281,-10,254,-9,229,-6,206,0,184,8,164,18,145,30,128,45,113,61,100,79,90,99,81,120,76,142,72,166],[423,188,423,511,421,534,417,556,409,576,398,593,384,609,368,622,349,633,329,640,306,645,281,646,257,645,235,640,214,633,196,622,180,609,166,593,156,576,148,556,144,534,142,511,142,188,144,164,148,142,156,123,166,105,180,89,196,76,214,65,235,58,257,53,281,52,306,53,328,58,349,65,367,76,384,89,398,105,409,123,417,142,421,164]]]],"S":[584,[[[52,179,52,210,54,218,62,220,111,220,118,218,121,210,121,183,123,161,129,140,138,122,152,105,169,90,186,79,205,70,226,63,249,58,275,55,302,54,331,55,358,59,381,66,402,75,419,86,436,104,449,124,456,147,459,173,457,195,451,215,440,233,426,249,407,265,384,280,367,289,348,299,326,309,302,320,275,331,246,343,220,354,197,364,176,374,158,384,139,396,121,409,105,425,92,442,80,460,72,482,68,505,66,531,68,558,72,583,81,606,92,626,107,645,124,662,142,674,161,684,183,693,206,699,230,704,257,707,285,708,316,707,345,704,372,698,397,691,420,681,441,670,460,656,477,640,491,624,503,605,512,585,519,564,523,542,524,518,524,496,522,488,514,486,464,486,456,488,454,496,454,514,452,536,447,557,438,576,425,593,408,609,389,622,366,633,341,640,313,645,282,646,255,645,230,641,209,636,190,627,173,617,156,601,144,582,137,559,135,533,137,510,143,491,154,474,168,458,185,445,206,432,222,425,240,417,261,408,286,398,313,387,341,375,367,364,390,352,412,342,430,331,452,317,471,302,488,286,502,268,515,248,523,226,528,202,530,176,528,149,523,124,514,100,502,79,487,60,468,42,449,29,429,18,406,8,381,1,355,-4,326,-7,296,-8,268,-7,242,-5,218,-1,195,5,173,12,153,21,135,31,118,43,100,58,85,75,73,93,64,112,57,133,53,155]]]],"&":[658,[[[596,6,596,4,594,2,592,0,588,0,529,0,523,2,517,6,499,26,484,44,470,60,459,74,456,76,453,74,434,58,415,43,395,31,376,20,356,12,332,3,306,-3,278,-7,250,-8,221,-7,195,-3,170,2,147,10,126,21,106,34,90,48,76,65,66,84,58,106,54,129,52,154,54,181,58,206,66,230,77,252,92,272,106,288,121,305,139,321,158,337,179,353,202,369,205,371,203,374,181,401,163,425,147,447,135,466,126,482,115,506,109,531,107,556,109,582,114,606,124,628,136,648,153,666,173,681,195,693,219,701,246,706,275,708,300,707,323,703,344,697,364,689,383,678,400,666,418,647,431,627,441,605,447,581,449,555,448,531,443,509,436,488,425,468,412,449,396,431,378,413,357,395,334,376,308,358,306,356,307,353,321,336,335,319,351,300,367,281,384,260,403,239,422,217,443,191,456,176,459,174,462,176,481,200,498,222,513,243,527,262,534,267,541,265,579,243,584,236,582,229,565,205,549,183,533,162,517,143,502,125,502,123,503,120,506,115,508,113,515,104,529,88,550,63,576,32,594,12,596,10],[178,551,182,526,193,500,203,484,217,464,235,440,258,411,261,409,264,410,290,429,313,447,332,464,348,481,361,498,371,516,376,535,378,555,375,579,366,600,350,618,329,631,305,639,277,642,249,639,225,631,205,618,190,599,181,577],[411,123,412,126,411,129,376,171,359,191,346,207,335,219,251,316,249,318,246,317,224,301,204,286,186,271,170,255,156,240,143,220,133,200,127,177,125,154,127,131,134,111,144,94,159,80,178,68,199,60,224,55,252,53,273,54,294,57,314,63,334,70,353,80,372,92,392,107]]]],"W":[878,[[[220,8,28,689,27,692,30,698,37,700,90,700,97,698,101,692,253,144,254,142,256,142,257,142,258,144,399,691,403,698,410,700,464,700,471,698,475,691,622,144,623,142,624,142,626,142,627,144,779,692,783,698,790,700,841,700,845,699,848,697,850,694,850,689,661,8,657,2,650,0,597,0,590,2,586,9,440,569,439,570,438,571,436,570,435,569,292,9,289,2,281,0,231,0,224,2]]]],"5":[514,[[[464,216,463,192,462,170,459,150,455,132,447,107,436,85,422,65,406,47,387,30,366,17,343,7,318,-1,292,-6,264,-7,236,-6,211,-1,186,6,164,16,143,29,124,44,108,62,95,81,83,102,75,125,69,147,66,169,66,171,68,177,75,179,128,179,136,176,139,169,140,161,143,149,149,129,158,110,170,94,184,80,201,69,220,61,240,57,263,55,286,57,307,62,326,70,344,82,358,97,370,114,380,134,386,156,389,173,391,193,392,216,391,238,390,260,387,281,382,303,374,322,362,338,347,351,330,362,310,369,288,374,265,375,244,374,223,370,204,364,186,355,165,340,150,323,141,302,137,295,130,293,76,293,68,296,66,303,66,690,68,698,76,700,426,700,434,698,436,690,436,648,434,640,426,638,141,638,138,637,137,634,136,392,136,390,138,389,139,389,141,390,159,404,178,416,200,426,223,432,247,437,272,438,300,437,325,432,349,426,372,416,392,404,410,389,426,371,438,352,448,330,455,306,459,284,462,262,463,239]]]],"A":[607,[[[497,8,457,134,456,136,453,137,154,137,152,136,150,134,110,8,106,2,98,0,44,0,36,3,36,11,257,692,262,698,269,700,337,700,344,698,349,692,571,11,572,7,570,2,563,0,509,0,502,2],[174,195,432,195,434,195,436,196,436,198,436,200,306,608,305,610,303,610,301,610,300,608,170,200,170,198,170,196,172,195]]]],"U":[648,[[[86,216,86,690,88,698,96,700,147,700,154,698,157,690,157,214,159,187,164,161,174,138,186,117,203,98,223,82,244,70,269,61,295,56,324,54,353,56,379,61,404,70,425,82,445,98,462,117,474,138,484,161,489,187,491,214,491,690,494,698,501,700,552,700,560,698,562,690,562,216,561,190,557,165,551,142,543,119,532,98,520,79,505,62,488,46,470,32,449,20,427,10,403,2,378,-4,352,-7,324,-8,297,-7,271,-4,246,2,222,10,200,20,179,32,161,46,144,62,129,79,116,98,105,119,97,142,91,165,87,190]]]],"T":[569,[[[526,690,526,647,524,640,516,637,320,637,317,636,316,633,316,10,314,2,306,0,255,0,248,2,245,10,245,633,244,636,241,637,53,637,46,640,43,647,43,690,46,698,53,700,516,700,524,698]]]],"O":[622,[[[72,224,72,476,73,503,77,529,83,553,91,576,102,598,114,618,129,636,146,652,164,666,185,679,207,689,231,698,256,703,282,707,310,708,338,707,364,703,389,698,413,689,436,679,456,666,475,652,492,636,507,618,520,598,530,576,538,553,544,529,548,503,549,476,549,224,548,197,544,171,538,147,530,124,520,102,507,82,492,64,475,48,456,34,436,21,413,11,389,2,364,-3,338,-7,310,-8,282,-7,256,-3,231,2,207,11,185,21,164,34,146,48,129,64,114,82,102,102,91,124,83,147,77,171,73,197],[478,221,478,477,477,502,473,524,466,546,458,565,446,583,432,600,416,614,398,625,378,634,357,641,334,645,310,646,286,645,263,641,242,634,223,625,205,614,189,600,175,583,163,565,154,546,148,524,144,502,143,477,143,221,144,196,148,174,154,152,163,133,175,115,189,99,205,85,223,73,242,64,263,58,286,54,310,53,334,54,357,58,378,64,398,73,416,85,432,99,446,115,458,133,466,152,473,174,477,196]]]]};
function gsxSdTry(k, fn) { try { return fn(); } catch (e) { gsxRErr("gsxSd " + k, e); return null; } }
// the chamfer's arc in the section (y, |z|): d() its field inside its sector (else -1e9), z(y) its offset at height y
var gsxSdArcC = null;
function gsxSdArc() {
  if (gsxSdArcC) return gsxSdArcC;
  var M = GSX_SD, P1 = [M.zf, M.top], P2 = [M.hw, M.top - M.ch], cx = P2[0] - P1[0], cy = P2[1] - P1[1], c = Math.hypot(cx, cy), s = M.sg;
  var R = (c * c / 4 + s * s) / (2 * s), m = [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2], k = R - s, n = [-cy / c, cx / c];
  if (n[0] > 0) n = [-n[0], -n[1]];
  var C = [m[0] + k * n[0], m[1] + k * n[1]], a1 = Math.atan2(P1[1] - C[1], P1[0] - C[0]), a2 = Math.atan2(P2[1] - C[1], P2[0] - C[0]);
  gsxSdArcC = { C: C, R: R,
    d: function (y, az) { var a = Math.atan2(y - C[1], az - C[0]); return a <= a1 && a >= a2 ? Math.hypot(az - C[0], y - C[1]) - R : -1e9; },
    z: function (y) { var t = R * R - (y - C[1]) * (y - C[1]); return t > 0 ? C[0] + Math.sqrt(t) : C[0]; } };
  return gsxSdArcC;
}
// a rounded intersection of two fields (edge radius r)
function gsxSdRmax(a, b, r) { return Math.min(-r, Math.max(a, b)) + Math.hypot(Math.max(a + r, 0), Math.max(b + r, 0)); }
// the slide's body without its cuts: the section with its chamfers, the leaning rear face with its round corners, the
// nose with its round top edge and bevelled side edges, the lowered top behind the rear dovetail
function gsxSdBody() {
  var M = GSX_SD, N = M.N, hw = M.hw, top = M.top, bot = M.bot, ln = M.lean, cl = 1 / Math.sqrt(1 + ln * ln);
  var A = gsxSdArc(), rr = M.rr, rt = M.rt, nt = M.nt, RL = M.rl, bx = M.nb[1], bz = M.nb[0], bl = Math.hypot(bx, bz), rm = gsxSdRmax;
  return { f: function (x, y, z) {
    var az = Math.abs(z), dt = Math.max(y - (x < RL[0] ? RL[1] : top), A.d(y, az));
    var ds = az - hw, dr = (ln * (y - bot) - x) * cl, dn = x - N;
    var d = Math.max(rm(ds, dr, rr), rm(dt, dr, rt), rm(dt, dn, nt), bot - y);
    return Math.max(d, ((x - N + M.nb[0]) * bx + (az - hw) * bz) / bl);
  }, b: [-1, bot - 0.5, -hw - 0.5, N + 0.5, top + 0.5, hw + 0.5] };
}
// a pocket in one side (side +1 right, -1 left): the outline in (x, y), the floor, its lower edge's concave round
function gsxSdPocket(side) {
  var M = GSX_SD, P = M.pan, hw = M.hw, ln = M.lean, xf = function (y) { return P.x1 + ln * y; };
  var sh = gsxShape([[P.x0, P.y0, P.r0], [xf(P.y0), P.y0, P.r1], [xf(P.yt), P.yt, P.r1], [P.x0, P.yt, P.r0]], 0, 0.15);
  var yc = P.y0 + Math.sqrt(P.fr * P.fr - (P.fr - P.d) * (P.fr - P.d)), zc = hw - P.d + P.fr;
  return { f: function (x, y, z) {
    var w = side * z, df = y >= yc ? (hw - P.d) - w : Math.hypot(w - zc, y - yc) - P.fr;
    return Math.max(sh.d(x, y), df);
  }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, side > 0 ? hw - P.d - 0.6 : -hw - 3, sh.b[2] + 0.5, sh.b[3] + 0.5, side > 0 ? hw + 3 : -(hw - P.d - 0.6)] };
}
// the V grooves, cut into the surface (body: the field without cuts), fading out up the chamfer
function gsxSdGrooves(body) {
  var M = GSX_SD, G = M.gr, ln = M.lean, cl = 1 / Math.sqrt(1 + ln * ln), list = [];
  G.rear.concat(G.front).forEach(function (x) { list.push([x, G.w, G.d]); });
  G.ends.forEach(function (x) { list.push([x, G.we, G.de]); });
  return { f: function (x, y, z) {
    var az = Math.abs(z); if (az < G.zt - 1.3) return 1;
    var x0 = x - ln * y, best = 1e9, bi = 0;
    for (var i = 0; i < list.length; i++) { var u = Math.abs(x0 - list[i][0]); if (u < best) { best = u; bi = i; } }
    if (best > 2) return best - 1;
    var L = list[bi], k = 2 * L[2] / L[1], fd = gsxSs(G.zt - 1.0, G.zt, az);
    return (best * cl * k - L[2] * fd - body.f(x, y, z)) / Math.sqrt(1 + k * k);
  }, b: [0, M.bot - 1, -M.hw - 1, M.N + 1, M.top + 1, M.hw + 1] };
}
function gsxSdSdf() {
  var S = GSXS, M = GSX_SD, N = M.N, hw = M.hw, top = M.top, bot = M.bot, body = gsxSdBody();
  // the chin under the nose, blended into the foot
  var C = M.chin, cs = gsxShape([[C.x0, bot + 0.6, 0], [N, bot + 0.6, 0], [N, C.bot, C.r], [C.x0 + 2.5, C.bot, 2.0]], 0, 0.15);
  var chin = { f: function (x, y, z) { var a = cs.d(x, y), b = Math.abs(z) - C.hw, r = 0.8, pa = Math.max(a + r, 0), pb = Math.max(b + r, 0); return Math.max(Math.min(Math.max(a + r, b + r), 0) + Math.sqrt(pa * pa + pb * pb) - r, x - N); },
    b: [C.x0 - 0.5, C.bot - 0.5, -C.hw - 0.5, N + 0.5, bot + 1.2, C.hw + 0.5] };
  var a = S.blend(0.5, body, chin), cuts = [];
  // underneath: the channel over the frame's rails, the barrel's room behind the port's front wall, the tube's hole to
  // the nose, the firing pin's channel, the guide rod's hole through the chin
  var B = M.bbl, po = M.port;
  cuts.push(S.box(3.5, C.x0 + 0.5, -24, -5.6, -8.1, 8.1, 0.5));
  cuts.push(S.box(B.x0 - 0.15, po.x1, -8.5, 9.2, -B.hw - 0.2, B.hw + 0.2, 0.8));
  cuts.push(S.cyl("x", po.x1 - 1.5, N + 2, 0, 0, B.tube + 0.1, 0), S.cyl("x", -2, B.x0 - 5, 0, 0, 3.0, 0), S.cyl("x", C.x0 - 4, N + 2, M.rod[0], 0, M.rod[1], 0));
  // the port: through the right wall and over the top; the left chamfer cut down to yl; the notch over the tongue
  var ps = gsxShape([[po.x0, po.y, po.rr], [po.x1, po.y, po.rf], [po.x1, 30, 0], [po.x0, 30, 0]], 0, 0.15);
  var pl = gsxShape([[po.x0, po.yl, 0.5], [po.x1, po.yl, 0.5], [po.x1, 30, 0], [po.x0, 30, 0]], 0, 0.15);
  cuts.push({ f: function (x, y, z) { return Math.min(Math.max(ps.d(x, y), po.zl - z), pl.d(x, y)); }, b: [po.x0 - 1, po.y - 1, -hw - 2, po.x1 + 1, top + 2, hw + 2] });
  cuts.push(S.box(po.tg[0] - 0.1, po.x0 + 0.6, 9.0, top + 2, -po.tg[1], po.tg[1], 0.3));
  // the extractor's slot in the right side, its rear end round
  var E = M.ext, er = (E.y1 - E.y0) / 2 + 0.08, es = gsxShape([[E.x0 - 0.08, E.y0 - 0.08, er], [E.x1 + 1, E.y0 - 0.08, 0], [E.x1 + 1, E.y1 + 0.08, 0], [E.x0 - 0.08, E.y1 + 0.08, er]], 0, 0.1);
  cuts.push({ f: function (x, y, z) { return Math.max(es.d(x, y), hw - E.t - 0.1 - z); }, b: [E.x0 - 1, E.y0 - 1, hw - E.t - 0.6, E.x1 + 1.5, E.y1 + 1, hw + 2] });
  // the indicator's slot (round ends) in the top, the U slots in both chamfers, the screw's recess in the right one
  var L = M.lci, lr = L.hw + 0.08;
  cuts.push({ f: function (x, y, z) { var u = x < L.x0 + lr ? L.x0 + lr - x : (x > L.x1 - lr ? x - (L.x1 - lr) : 0); return Math.max(Math.hypot(u, z) - lr, top - L.d - y); }, b: [L.x0 - 0.5, top - L.d - 0.5, -lr - 0.5, L.x1 + 0.5, top + 1, lr + 0.5] });
  var U2 = M.us, ur = (U2.x1 - U2.x0) / 2, ux = (U2.x0 + U2.x1) / 2;
  cuts.push({ f: function (x, y, z) { var az = Math.abs(z), w = az < U2.z + ur ? Math.hypot(x - ux, az - (U2.z + ur)) - ur : Math.abs(x - ux) - ur; return Math.max(w, U2.y - y); }, b: [U2.x0 - 0.5, U2.y - 0.5, -hw - 1, U2.x1 + 0.5, top + 1, hw + 1] });
  var SC = M.sc, sr = (SC.x1 - SC.x0) / 2, sxc = (SC.x0 + SC.x1) / 2;
  cuts.push({ f: function (x, y, z) { var w = z < SC.z + sr ? Math.hypot(x - sxc, z - (SC.z + sr)) - sr : Math.abs(x - sxc) - sr; return Math.max(w, SC.y - y); }, b: [SC.x0 - 0.5, SC.y - 0.5, SC.z - 0.5, SC.x1 + 0.5, top + 1, hw + 1] });
  // the sights' dovetails (the front's walls leaning out going down, so its slot opens wider on the chamfers)
  cuts.push(S.box(M.rd[0], M.rd[1], M.rd[2], 14, -14, 14, 0));
  var FD = M.fd;
  cuts.push({ f: function (x, y, z) { return Math.max((Math.abs(x - FD[0]) - FD[1] / 2 - (top - y) * FD[3]) / Math.hypot(1, FD[3]), FD[2] - y); }, b: [FD[0] - FD[1] / 2 - 3, FD[2] - 0.5, -hw - 1, FD[0] + FD[1] / 2 + 3, top + 1, hw + 1] });
  // the slide stop's notch in the left foot
  var SN = M.stopN;
  cuts.push(S.box(SN[0], SN[1], bot - 2, bot + SN[2], -hw - 2, -hw + 2.6, 0.5));
  var core = S.sub.apply(null, [a, 0.25].concat(cuts));
  // the pockets, then the grooves (their own softer cuts)
  core = S.sub(core, 0.2, gsxSdPocket(1), gsxSdPocket(-1));
  return S.sub(core, 0.1, gsxSdGrooves(body));
}
function gsxSdSlide() { return gsxPart().sdf("slide", gsxSdSdf(), 0.3, { lip: 1.0 }).out(); }
// the end cap on the rear face: S&W's stippled polymer plate, its middle tab standing further out (top photograph)
function gsxSdCap() {
  var M = GSX_SD, K = M.cap, ln = M.lean, cl = 1 / Math.sqrt(1 + ln * ln), bot = M.bot, rm = gsxSdRmax;
  // in the rear face's frame: u out of the face (negative behind it), the plate and its middle tab as rounded boxes
  var blk = function (u, y, az, t, w) { return rm(Math.max(-t - u, u - 0.6), rm(az - w, Math.max(K.y0 - y, y - K.y1), 0.5), 0.45); };
  var cap = { f: function (x, y, z) { var u = (x - ln * (y - bot)) * cl, az = Math.abs(z); return Math.min(blk(u, y, az, K.t, K.hw), blk(u, y, az, K.t + K.t2, K.tab)); },
    b: [ln * (K.y0 - bot) - K.t - K.t2 - 1.5, K.y0 - 0.5, -K.hw - 0.5, ln * (K.y1 - bot) + 1.5, K.y1 + 0.5, K.hw + 0.5] };
  var tex = function (x, y, z, nx) { return nx < -0.6 ? [1, 0, 0.35, 1] : null; };
  return gsxPart().sdf("polymer", cap, 0.12, { lip: 1.2, tex: tex }).out();
}
// the outside extractor in its slot: a flat bar, its rear end round, its outer face flush with the side (standing out
// of the pocket's floor ahead of the pocket's rear end), its claw over the breech face
function gsxSdExtractor() {
  var M = GSX_SD, E = M.ext, hw = M.hw, r = (E.y1 - E.y0) / 2, es = gsxShape([[E.x0, E.y0, r], [E.x1, E.y0, 0.3], [E.x1, E.y1, 0.3], [E.x0, E.y1, r]], 0, 0.08);
  var bar = { f: function (x, y, z) { var a = es.d(x, y), b = Math.max(hw - E.t - z, z - (hw - 0.05)), rr = 0.25; return Math.min(-rr, Math.max(a, b)) + Math.hypot(Math.max(a + rr, 0), Math.max(b + rr, 0)); },
    b: [E.x0 - 0.5, E.y0 - 0.5, hw - E.t - 0.5, E.x1 + 0.5, E.y1 + 0.5, hw + 0.3] };
  // the claw: from the bar's front end in across the breech face to the case rim
  var claw = GSXS.box(M.bbl.x0 - 1.6, E.x1, E.y0 + 0.6, E.y1 - 0.4, 6.0, hw - E.t + 0.2, 0.3);
  return gsxPart().sdf("black", GSXS.blend(0.2, bar, claw), 0.1, { lip: 1.0 }).out();
}
// the indicator's lever flush in the top (black: its warning words are not drawn), the cross pin's ends in the U slots
// (a screwdriver slot across each), the screw's head in its recess (hex socket)
function gsxSdLci() {
  var S = GSXS, M = GSX_SD, L = M.lci, top = M.top, h = L.hw;
  var lev = { f: function (x, y, z) { var u = x < L.x0 + h ? L.x0 + h - x : (x > L.x1 - h ? x - (L.x1 - h) : 0); return Math.max(Math.hypot(u, z) - h, top - L.d + 0.1 - y, y - (top - 0.03)); },
    b: [L.x0 - 0.3, top - L.d - 0.3, -h - 0.3, L.x1 + 0.3, top + 0.3, h + 0.3] };
  var P = M.pin, U2 = M.us, pe = S.cyl("z", -(U2.z + 1.6), U2.z + 1.6, P[0], P[1], P[2], 0.2);
  var SC = M.sc, sxc = (SC.x0 + SC.x1) / 2, szc = SC.z + (SC.x1 - SC.x0) / 2, hd = S.cyl("y", SC.y - 0.5, SC.y + 0.55, sxc, szc, SC.r, 0.15);
  var b = new U();
  b.add("gsxEngrave", z(P[0] - 0.18, P[0] + 0.18, P[1] - P[2] * 0.8, P[1] + P[2] * 0.8, U2.z + 1.6, U2.z + 1.62, 0), z(P[0] - 0.18, P[0] + 0.18, P[1] - P[2] * 0.8, P[1] + P[2] * 0.8, -U2.z - 1.62, -U2.z - 1.6, 0));
  var hx = [];
  for (var i = 0; i < 6; i++) hx.push([sxc + 0.55 * Math.cos(i * Math.PI / 3), szc + 0.55 * Math.sin(i * Math.PI / 3)]);
  return gsxPart().sdf("black", lev, 0.1, { lip: 1.0 }).out().concat(gsxPart().sdf("slide", S.union(pe, hd), 0.1, { lip: 1.0 }).out(), b.build(),
    gsxSdFlat(hx, SC.y + 0.56, "gsxEngrave"));
}
// a flat polygon facing up at height y (points in x, z)
function gsxSdFlat(pts, y, mat) {
  var s = new pt.Shape(pts.map(function (p) { return new pt.Vector2(p[0], p[1]); })), g = new pt.ShapeGeometry(s, 1), P = g.attributes.position, Nn = g.attributes.normal, I = g.index.array, i;
  for (i = 0; i < P.count; i++) { var a = P.getX(i), c = P.getY(i); P.setXYZ(i, a, y, c); Nn.setXYZ(i, 0, 1, 0); }
  for (i = 0; i < I.length; i += 3) { var t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
  g.computeBoundingBox(); g.computeBoundingSphere();
  return [{ geo: g, mat: mat }];
}
// the sights (S&W's photographs): the rear's black body on its dovetail base, its U notch, two white dots on its leaning
// rear face; the front's black blade on its dovetail foot, one white dot
function gsxSdRear() {
  var M = GSX_SD, R = M.rs, sh = gsxShape(R.prof, 0, 0.12), hw = R.hw, NT = R.notch;
  var body = { f: function (x, y, z) {
    var a = sh.d(x, y), b = Math.abs(z) - hw, rr = 0.4, d = Math.min(-rr, Math.max(a, b)) + Math.hypot(Math.max(a + rr, 0), Math.max(b + rr, 0));
    return Math.max(d, -Math.max(Math.abs(z) - NT[0], NT[1] - y));
  }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, -hw - 0.5, sh.b[2] + 0.5, sh.b[3] + 0.5, hw + 0.5] };
  var out = gsxPart().sdf("black", body, 0.12, { lip: 1.0 }).out();
  var f1 = R.prof[9], lean = Math.atan2(f1[0] - R.prof[0][0], f1[1] - R.prof[0][1]), D = R.dot, xf = R.prof[0][0] + (D[0] - R.prof[0][1]) * Math.tan(lean), dots = new U();
  [-D[1], D[1]].forEach(function (zz) { var g2 = le(D[2], -0.05, 0.45, 0, 0, 16); g2.rotateZ(-lean); g2.translate(xf - 0.02, D[0], zz); dots.add("white", g2); });
  return out.concat(dots.build());
}
function gsxSdFront() {
  var M = GSX_SD, F = M.fs, FD = M.fd, top = M.top, sh = gsxShape(F.prof, 0, 0.1);
  var blade = { f: function (x, y, z) { var a = sh.d(x, y), b = Math.abs(z) - F.hw, rr = 0.25; return Math.min(-rr, Math.max(a, b)) + Math.hypot(Math.max(a + rr, 0), Math.max(b + rr, 0)); },
    b: [sh.b[0] - 0.5, sh.b[1] - 0.5, -F.hw - 0.5, sh.b[2] + 0.5, sh.b[3] + 0.5, F.hw + 0.5] };
  // the foot fills the dovetail across F.foot each side
  var foot = { f: function (x, y, z) { return Math.max((Math.abs(x - FD[0]) - FD[1] / 2 - (top - y) * FD[3]) / Math.hypot(1, FD[3]) + 0.03, FD[2] + 0.02 - y, y - top - 0.02, Math.abs(z) - F.foot); },
    b: [FD[0] - FD[1] / 2 - 1.5, FD[2] - 0.3, -F.foot - 0.3, FD[0] + FD[1] / 2 + 1.5, top + 0.3, F.foot + 0.3] };
  var out = gsxPart().sdf("black", GSXS.union(blade, foot), 0.1, { lip: 1.0 }).out();
  var p0 = F.prof[0], p1 = F.prof[4], lean = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]), xf = p0[0] + (F.dot[0] - p0[1]) * Math.tan(lean);
  var dot = new U().add("white", le(F.dot[1], -0.05, 0.45, 0, 0, 16)).build().map(function (it) { it.geo.rotateZ(-lean); it.geo.translate(xf - 0.02, F.dot[0], 0); it.geo.computeBoundingBox(); it.geo.computeBoundingSphere(); return it; });
  return out.concat(dot);
}
// S&W's barrel at its own size: the hood (its top flush with the slide's, its long top edges bevelled) from the port's
// rear edge to its locking face at the port's front, the tongue behind it under the indicator, the chamber and the cam
// lug under it, the tube to the crown 0.33 mm proud of the nose, the bore; "9 MM" or "40 S&W" between dashes on the hood (gsxSdHood)
function gsxSdBarrel(cal) {
  var S = GSXS, M = GSX_SD, B = M.bbl, po = M.port, N = M.N, cr = N + B.crown, bore = cal === 40 ? 5.1 : B.bore, bv = B.bev, bl = Math.hypot(bv[0], bv[1]);
  var hood = { f: function (x, y, z) {
    var az = Math.abs(z), w = x < B.h0 ? B.tw : B.hw;
    var d = Math.max(az - w, y - B.top, (bv[1] * (az - B.hw + bv[0]) + bv[0] * (y - B.top)) / bl, B.x0 - x, x - po.x1 + 0.05, -7.5 - y);
    return d;
  }, b: [B.x0 - 0.5, -8, -B.hw - 0.5, po.x1 + 0.5, B.top + 0.5, B.hw + 0.5] };
  var tube = S.cyl("x", B.x0 + 1, cr, 0, 0, B.tube, 0.5);
  // the cam lug under the chamber (its slot for the locking block's pin) and the feed ramp's lip
  var lug = S.box(B.h0 + 1.0, 101.0, -16.5, -5.0, -4.6, 4.6, 1.0);
  var bb = S.blend(0.6, S.union(hood, tube), lug);
  bb = S.sub(bb, 0.3, S.box(89.0, 95.5, -14.6, -10.6, -6, 6, 1.6));
  // the bore and the chamber (dark inside), the tongue's notch for the indicator lever's tip
  var hole = S.cyl("x", B.x0 - 2, cr + 2, 0, 0, bore, 0), ch = S.cyl("x", B.x0 - 2, B.x0 + 19, 0, 0, bore + 0.4, 0);
  var L = M.lci;
  bb = S.sub(bb, 0.15, hole, ch, S.box(B.x0 - 1, L.x1 + 0.1, B.top - 1.2, B.top + 1, -L.hw - 0.12, L.hw + 0.12, 0.2));
  var tex = null;
  // (the platform's "barrel" material: it takes the Barrel colour picked, stainless as S&W sells it)
  var steel = gsxPart().sdf("barrel", bb, 0.2, { lip: 1.1 }).out();
  // the bore's dark lining (the platform's "rubber" piece): a tube just inside the hole
  var lin = S.sub(S.cyl("x", B.x0 + 0.5, cr - 0.4, 0, 0, bore + 0.02, 0), 0, S.cyl("x", B.x0, cr, 0, 0, bore - 0.4, 0));
  return steel.concat(gsxPart().sdf("rubber", lin, 0.2, { lip: 1.1 }).out());
}
// "SD9 VE" or "SD40 VE" on the left pocket's floor, each letter stretched between its own measured ends, slanted as S&W's
function gsxSdMarks(cal) {
  var M = GSX_SD, K = GSX_SDK.side, L = K.L[cal]; if (!L) return [];
  var k = K.cap / 700, sh = [], z0 = -(M.hw - M.pan.d) + K.z, F = L[0][1];
  L.forEach(function (c) {
    var g = GSX_SDF[c[0]]; if (!g) return;
    var i0 = 1e9, i1 = -1e9;
    g[1].forEach(function (r) { for (var j = 0; j < r[0].length; j += 2) { i0 = Math.min(i0, r[0][j]); i1 = Math.max(i1, r[0][j]); } });
    var s = (c[1] - c[2]) / (i1 - i0);
    g[1].forEach(function (r) {
      sh.push(r.map(function (ring) { var pts = []; for (var j = 0; j < ring.length; j += 2) pts.push([F - c[1] + (ring[j] - i0) * s, ring[j + 1] * k]); return pts; }));
    });
  });
  return gsxMpLetters([[{ sh: sh }, F, K.base[cal]]], K.sl, function (x, y) { return [x, y, z0]; }, [0, 0, -1], true);
}
// "-9 MM-" or "-40 S&W-" on the hood, reading rear to front, the letters' tops to the gun's left
function gsxSdHood(cal) {
  var H = GSX_SDK.hood[cal]; if (!H) return [];
  var yT = GSX_SD.bbl.top + 0.04, out = [], zb = H.z + H.cap / 2;
  H.g.forEach(function (c) {
    var w = gsxSpWord(c[0], H.cap * (c[3] || 1), 1, GSX_SDFH), s = (c[2] - c[1]) / w.w;
    out = out.concat(gsxMpLetters([[w, 0, 0]], 0, function (x, y) { return [c[1] - x * s, yT, zb - y]; }, [0, 1, 0], true));
  });
  var zd = zb - H.dy * H.cap;
  H.dash.forEach(function (d) { out = out.concat(gsxSdFlat([[d[0], zd - H.dw / 2], [d[1], zd - H.dw / 2], [d[1], zd + H.dw / 2], [d[0], zd + H.dw / 2]], yT, "gsxEngrave")); });
  return gsxByMat(out);
}
// the platform's striker moved forward to sit 0.3 mm inside the leaning rear face over the heights it spans
function gsxSdStrikerIn(P) {
  var M = GSX_SD, st = null; P.forEach(function (p) { if (p && p.key === "striker") st = p; });
  if (!st || !st.geo || !st.geo.length) return;
  var sa = (st.at && st.at[0]) || 0, x0 = 1e9, y1 = -1e9;
  st.geo.forEach(function (it) { var A = it.geo.attributes.position; for (var i = 0; i < A.count; i++) { x0 = Math.min(x0, A.getX(i) + sa); y1 = Math.max(y1, A.getY(i)); } });
  var dx = Math.max(0, M.lean * (y1 - M.bot) + 0.3 - x0);
  if (!(dx > 0 && dx < 8)) return;
  var g0 = st.geo;
  st.geo = H("pistol/sd/striker/" + ((g0[0] && g0[0].geo && g0[0].geo.uuid) || "x") + "/" + dx.toFixed(2), function () {
    return g0.map(function (it) { var g = it.geo.clone(); g.translate(dx, 0, 0); g.computeBoundingBox(); g.computeBoundingSphere(); return { geo: g, mat: it.mat }; });
  });
}
// the platform's recoil spring and guide rod moved onto S&W's rod hole through the chin, the rod's end 0.2 mm inside
// the nose
function gsxSdSpring(P) {
  var M = GSX_SD, rp = null; P.forEach(function (p) { if (p && p.key === "recoil-spring") rp = p; });
  if (!rp || !rp.geo || !rp.geo.length) return;
  var b = gsxMpBox(rp), ax = (rp.at && rp.at[0]) || 0, ay = (rp.at && rp.at[1]) || 0;
  var dx = M.N - 0.2 - (b[3] + ax), dy = M.rod[0] - ((b[1] + b[4]) / 2 + ay);
  if (!(Math.abs(dx) < 12 && Math.abs(dy) < 6)) return;
  var g0 = rp.geo;
  rp.geo = H("pistol/sd/spring/" + ((g0[0] && g0[0].geo && g0[0].geo.uuid) || "x") + "/" + dx.toFixed(2) + "/" + dy.toFixed(2), function () {
    return g0.map(function (it) { var g = it.geo.clone(); g.translate(dx, dy, 0); g.computeBoundingBox(); g.computeBoundingSphere(); return { geo: g, mat: it.mat }; });
  });
}
// after the platform has assembled an SD VE: S&W's slide and the parts that ride in it, where the build carries a plain
// factory slide; S&W's barrel where it carries the factory barrel; the factory sights where it carries them
function gsxSdPost(res, t) {
  var M = GSX_SD;
  if (!t || !M.ids[t.firearmId]) return false;
  if (!res || !res.parts) return true;
  var P = res.parts, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var cache = function (k, fn) { return H("pistol/sd/" + k, function () { return gsxSdTry(k, fn); }); };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  // S&W's frame parts go with S&W's frame, whatever slide is on it
  if (typeof gsxSdFrameParts === "function" && gsxSdTag(t)) gsxSdTry("frame parts", function () { gsxSdFrameParts(P, t); });
  var sl = Ko(t, "slide"), slp = sl && sl.p, cal = M.ids[t.firearmId];
  if (!(slp && slp.mat !== "stainless" && !slp.optic && /^pf-sl-/.test(sl.id))) return true;
  var ps = by("slide"); if (!ps || !ps.geo) return true;
  put("slide", cache("slide/" + cal, function () { return gsxByMat(gsxSdSlide().concat(gsxSdTry("marks", function () { return gsxSdMarks(cal); }) || [], gsxSdTry("lci", gsxSdLci) || [])); }));
  put("extractor", cache("extractor", function () { return gsxByMat(gsxSdExtractor()); }));
  // S&W's end cap on the rear face (a back plate of another maker is left as it is)
  if (!Ko(t, "backplate")) put("slide-cover-plate", cache("cap", function () { return gsxByMat(gsxSdCap()); }));
  gsxSdStrikerIn(P);
  var si = Ko(t, "sights");
  if (!si || /^gx-si-factory/.test(si.id)) {
    put("rear-sight", cache("rear", function () { return gsxByMat(gsxSdRear()); }));
    var fsp = put("front-sight", cache("front", function () { return gsxByMat(gsxSdFront()); }));
    if (fsp) fsp.at = [0, 0, 0];
  }
  var bbl = Ko(t, "barrel");
  if (!bbl || /^pf-bbl-/.test(bbl.id)) put("barrel", cache("barrel/" + cal, function () { return gsxByMat(gsxSdBarrel(cal).concat(gsxSdTry("hood", function () { return gsxSdHood(cal); }) || [])); }));
  gsxSdSpring(P);
  return true;
}
// whether a build gets S&W's frame (real_pistol_sd_frame.js)
function gsxSdTag(t) { return typeof gsxSdFrTag === "function" ? gsxSdFrTag(t) : ""; }
// before an SD VE opens (hook on the base app's Om, with gsxFitPrep): its slide and barrel in stainless, as S&W sells it
function gsxSdPrep(def, faId) {
  try {
    if (!GSX_SD.ids[faId]) return null;
    var fa = typeof cr === "function" ? cr(faId) : null;
    if (fa && !fa.gsxSdFin) { fa.finishes = Object.assign({}, fa.finishes || {}, { slide: "stainless", barrel: "stainless" }); fa.gsxSdFin = 1; }
  } catch (e) {}
  return null;
}
// test hook (automated browsers only)
try { if (typeof window !== "undefined" && typeof navigator !== "undefined" && navigator.webdriver) window.__gsxSd = { M: GSX_SD, K: GSX_SDK, sdf: gsxSdSdf, body: gsxSdBody, marks: gsxSdMarks, hood: gsxSdHood, tag: gsxSdTag }; } catch (e) {}
