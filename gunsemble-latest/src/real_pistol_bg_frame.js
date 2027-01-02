// Gunsemble photoreal pass, S&W Bodyguard 2.0: S&W's polymer frame and the parts in it (the slide: real_pistol_bg.js),
// traced from S&W's photographs on its page for item 13926 (they show the gun without its thumb safety) at their true
// scale: the right one for the outline (the gun's silhouette from the photograph's cut-out edge), the guard's opening,
// the trigger and the right side's parts; the left one for the left side's parts; the top one for the widths (the
// frame no wider than the slide under it, the grip 20.7 mm across, the slide stop and the take-down lever standing out
// on the left; that camera looks a little from behind, so the lower a part the further back it shows); the top-back
// and quarter ones for the steel block behind the slide, the back strap and the dust cover's panels. Moulded as S&W
// moulds it: a panel of coarse stipple behind the grip's middle, wrapping
// round the back strap, and another along the front strap, each edged by a fine raised bead, fine stipple between and
// over the rest of the frame, the plain medallion low on each side (S&W's logo is not drawn), a coarse panel sunk in
// each side of the dust cover, a flared lip round the grip's foot. The text moulded on the right is not drawn.
// The thumb-safety model (S&W's photographs of item 14614, the same gun with a gray frame): a pocket in each side of the
// frame's top behind the slide stop, open under the slide, and the safety's two levers in them (gsxBgThumb).
var GSX_BGFR = {
  cals: { 380: 1 }, top: -8.1, F: 129.4,
  // half widths: under the slide (the top photograph's outline there is the slide's), the grip (the outline behind the
  // guard: 20.7 mm across), the guard's bar (no photograph shows it from above or below: the Shield's 6.4 scaled by the
  // two grips' widths)
  hwU: 9.45, hwG: 10.35, hwT: 5.6,
  // the side outline (mm from the foot of the slide's rear face, up from the bore), the guard left out: the top under
  // the slide, the beavertail, the web and the back strap, the heel, the foot over the base pad, the front strap's lip
  // and the front strap, the guard's rear post up the opening's rear wall, over the opening's top (behind the trigger
  // the right photograph shows only the trigger: drawn on from the walls either side), down to the opening's front top,
  // out to the guard's front, the dust cover's foot and its front under the slide's chin
  out: [[129.4, -8.1, "c"], [0.0, -8.1, "c"], [-2.8, -7.95], [-3.5, -8.2], [-5.3, -8.9], [-6.2, -9.5], [-6.55, -10.6], [-6.8, -12.2],
    [-6.7, -13.1], [-6.5, -13.7], [-6.1, -14.5], [-5.3, -15.2], [-4.5, -15.6], [-3.6, -15.9], [-0.3, -16.0], [2.2, -16.3], [5.1, -16.9],
    [6.5, -17.5], [8.1, -18.4], [9.3, -19.4], [10.4, -20.3], [11.3, -21.0], [11.9, -22.5], [12.6, -24.2], [13.1, -25.8], [13.4, -27.8],
    [13.45, -29.4], [13.3, -31.0], [12.9, -32.7], [12.4, -34.5], [11.6, -36.8], [10.6, -39.2], [9.4, -41.5], [8.2, -43.6], [6.9, -45.9],
    [5.6, -48.4], [4.3, -51.0], [3.0, -54.0], [1.7, -57.2], [0.6, -60.0], [-0.4, -62.9], [-1.3, -66.0], [-2.1, -69.2], [-2.7, -72.0],
    [-3.15, -74.8], [-3.6, -77.6], [-3.95, -80.4], [-4.25, -83.0], [-4.4, -84.7], [-4.25, -85.5], [-4.0, -86.25, "c"],
    [38.0, -88.1, "c"], [38.6, -87.8], [38.95, -87.0], [38.9, -86.1], [38.65, -85.6], [39.0, -85.0], [39.45, -84.2], [39.9, -83.0],
    [40.5, -81.3], [41.3, -79.4], [42.2, -77.3], [43.1, -75.0], [43.9, -73.1], [44.6, -71.3], [45.3, -69.4], [46.0, -67.5], [46.6, -65.6],
    [47.2, -63.5], [47.8, -61.3], [48.3, -59.4], [48.8, -57.6], [49.2, -55.9], [49.6, -54.0], [49.95, -52.3], [50.25, -50.4], [50.6, -48.7],
    [51.0, -47.0], [51.4, -45.6], [52.0, -44.4], [52.8, -44.2], [54.2, -43.0], [55.6, -42.4], [57.4, -41.9, "c"],
    [59.4, -37.3], [58.8, -36.1], [58.4, -34.6], [58.2, -32.9], [58.4, -30.8], [59.1, -29.0], [59.9, -27.7], [60.6, -26.8], [62.0, -25.5],
    [64.5, -23.6], [68.0, -22.7], [72.0, -22.4], [77.8, -22.4], [81.9, -22.2], [85.2, -22.2], [87.2, -22.6], [89.4, -23.6], [90.6, -24.4],
    [91.5, -25.1], [92.4, -25.9], [93.2, -26.9], [94.3, -29.1], [95.0, -31.4, "c"],
    [99.8, -29.5], [100.4, -28.0], [101.4, -26.1], [101.8, -25.6], [103.2, -24.5], [104.9, -23.6], [107.2, -22.9, "s"], [123.2, -23.2],
    [125.2, -22.9], [125.8, -22.7], [126.5, -22.0], [127.1, -20.7], [127.7, -19.2], [128.6, -17.0], [129.3, -15.0], [129.4, -12.0, "s"]],
  // the trigger guard: its outline (closed inside the frame) and its opening (the right photograph's hole, the trigger
  // taken out of it; a step 2.8 mm high in the opening's rear foot, on both photographs)
  gO: [[58.0, -21.0, "c"], [99.0, -21.0, "c"], [100.5, -27.8], [99.8, -29.5, "s"], [96.9, -38.8], [96.1, -40.8], [95.3, -42.1], [94.3, -43.5],
    [93.0, -44.6], [92.1, -45.3], [90.8, -46.0], [89.5, -46.5], [86.8, -46.9, "s"], [72.6, -46.8], [70.1, -46.3], [67.3, -45.5], [64.0, -43.9],
    [61.2, -42.4], [60.3, -42.1], [59.0, -41.9], [57.4, -41.9], [56.6, -40.8, "c"]],
  gI: [[95.0, -31.4], [95.2, -32.8], [95.2, -34.1], [95.0, -35.4], [94.1, -38.6], [93.1, -40.7], [92.1, -42.0], [90.6, -43.2], [88.9, -44.0],
    [87.1, -44.3, "s"], [73.4, -44.2], [71.1, -43.9], [68.2, -42.9], [66.8, -42.4], [65.4, -41.6], [65.2, -41.2, "c"], [65.2, -39.3], [65.0, -39.0, "c"],
    [61.0, -39.0, "c"], [60.2, -38.3], [59.4, -37.3], [58.8, -36.1], [58.4, -34.6], [58.2, -32.9], [58.4, -30.8], [59.1, -29.0], [59.9, -27.7],
    [60.6, -26.8], [62.0, -25.5], [64.5, -23.6], [68.0, -22.7], [72.0, -22.4], [77.8, -22.4], [81.9, -22.2], [85.2, -22.2], [87.2, -22.6],
    [89.4, -23.6], [90.6, -24.4], [91.5, -25.1], [92.4, -25.9], [93.2, -26.9], [94.3, -29.1]],
  // the grip's foot over the base pad (the right photograph: falling 1.85 mm forward) and its lip (the width grows by
  // lip[2] from lip[1] mm over the foot to lip[0]); the magazine's front line (ang off upright, through ml: 3 mm behind
  // the front strap, parallel to it), the well back from it (from, to; half width low, high; rounding)
  foot: [[-4.0, -86.25], [38.0, -88.1]], lip: [1.0, 2.2, 0.35], ml: [35.8, -87.0], ang: 17.2, well: [0.0, 28.5, 8.4, 7.4, 2.5],
  // room under the slide for the barrel's lug (x from, to, floor, half width), the recoil spring (x from, floor, half
  // width), the trigger's slot (x from, to, y from, to, half width)
  lug: [71.0, 87.5, -13.3, 4.6], rsp: [86.0, -18.8, 4.8], tsl: [62.0, 78.4, -34.0, -15.5, 3.35],
  // the thumb safety (item 14614's left and right photographs at 8.72 px/mm, their brightness profiles across the edges
  // and the texture's local contrast; the top one for the levers' standout; both sides alike but for the steel in the
  // deeper recess): the pocket (its front wall leaning back 0.08 mm a mm as it goes down), d deep from the side's face,
  // open at the top; each lever's pad, black and textured, its top tilted 9 degrees, standing out to out off the centre
  // line and rising above the frame's top beside the slide (clear of the slide's side by cl: above y cl[0] the pad starts
  // at cl[1]); behind the pad and under its rear a deeper recess, dw from the face (its floor reads mid grey on the gray
  // frame, against the pad's black; on the right its bottom at wbR), its front edge curving forward as it goes down; in
  // it on the left a steel wire down
  // that edge (wire: its points, radius), on the right a steel hook (hk: its upright x from, to, y top; its foot x to,
  // y top; the bottom y; standing ht off the recess's floor). Drawn on SAFE, as S&W pictures it: the room in the pocket
  // ahead of the deeper recess is where the pad swings down to FIRE
  saf: { pk: [[18.0, -7.9, 0], [28.2, -7.9, 0], [27.5, -16.5, 1.0], [18.0, -16.5, 1.0]], d: 1.2,
    pad: [[27.3, -6.6, 0.6], [19.1, -7.8, 0.6], [20.0, -11.8, 0.6], [27.5, -10.4, 0.6]], out: 10.55, cl: [-8.0, 9.65],
    win: [[18.0, -7.9, 0], [22.05, -7.9, 0], [22.2, -11.9, 0.5], [22.6, -12.8, 0.8], [22.95, -13.4, 0.3], [22.95, -14.2, 0.4],
      [18.0, -14.2, 0.4]], dw: 2.05, wbR: -14.9,
    wire: [[22.05, -11.5], [22.25, -12.35], [22.55, -13.0], [22.8, -13.55]], wr: 0.15,
    hk: [20.5, 21.5, -12.3, 22.7, -13.6, -14.45], ht: 0.45 },
  // the beavertail's plan (the top photograph's outline, moved for its camera: half widths from its end)
  bt: { tip: -6.8, pl: [[-6.5, 4.0], [-5.5, 7.6], [-4.5, 8.7], [-3.5, 9.2], [-2.0, 9.45]], x: 7.0, y: -17.6 },
  // the grip's panels of coarse stipple: their beads' centre lines (both photographs agree), the rear panel's from the
  // back strap along its top and down its front edge to the lip, the front panel's from the front strap's top down its
  // rear edge and along its foot to the front strap; the bead's profile (across, height: a bright line 0.2 wide between
  // two dark ones, 0.6 in all)
  pan: { R: [[10.9, -20.6], [12.5, -19.95], [20.0, -19.9], [29.0, -19.9], [31.6, -20.6], [33.1, -22.3], [33.4, -25.3], [31.6, -27.6],
    [29.3, -29.8], [28.3, -31.3], [26.0, -33.5], [23.3, -37.3], [21.5, -41.0], [19.7, -44.0], [17.6, -47.0], [15.75, -50.0], [14.0, -53.8],
    [12.4, -56.8], [11.0, -59.8], [9.4, -62.8], [8.2, -65.8], [7.0, -68.8], [5.9, -71.8], [4.7, -74.8], [3.9, -77.8], [2.9, -80.6],
    [2.4, -82.8], [2.3, -84.6]],
    F: [[51.7, -44.75], [50.4, -45.6], [48.4, -46.9], [46.2, -48.2], [44.3, -49.4], [42.9, -50.9], [41.7, -52.4], [40.5, -53.9], [39.5, -55.4],
    [38.5, -56.9], [37.5, -58.4], [36.5, -59.9], [35.6, -61.4], [34.6, -62.9], [33.8, -64.4], [32.9, -65.9], [32.3, -67.4], [31.5, -68.9],
    [30.8, -70.4], [30.1, -71.9], [29.4, -73.4], [28.7, -74.9], [28.1, -76.4], [27.5, -77.9], [26.9, -79.4], [26.5, -80.9], [26.9, -82.4],
    [28.2, -84.0], [30.5, -84.9], [34.0, -84.9], [39.0, -84.9]],
    bead: [[-0.33, -0.12], [-0.27, 0.0], [-0.19, 0.08], [-0.1, 0.12], [0.1, 0.12], [0.19, 0.08], [0.27, 0.0], [0.33, -0.12]] },
  // the medallion (centre, outer radius, its bright rim's inner radius: R 70 to 505 px of a 4x crop, the rim from 5.35)
  logo: [16.1, -76.3, 6.2, 5.35],
  // the dust cover's panels (both sides: their ends lean forward 0.9 mm over their height), sunk ipD
  ip: [[89.6, -9.9, 1.6], [109.9, -9.9, 1.6], [108.9, -18.2, 1.6], [88.6, -18.2, 1.6]], ipD: 0.4,
  // pins through the frame (x, y, radius, the socket's or hollow's radius): the hex-socket pin over the guard's front,
  // the hollow pin in the beavertail, the hex-socket screw at the rear panel's top, the take-down lever's axle, a pin
  // under the lever (its right end small, its head on the left under the lever)
  pins: { hex: [98.1, -22.25, 1.45, 0.75], ring: [9.8, -14.85, 1.05, 0.5], scr: [20.9, -26.6, 1.1, 0.55], ax: [81.55, -12.05, 1.9], tp: [76.25, -15.75, 0.8, 1.9] },
  // the take-down lever on the left (the left photograph): a steel head with a round front end (centre, radius) and a
  // stippled polymer arm behind the joint, its rear end leaning; its face round across (crest 1.6 proud over the middle
  // yc, half height hy), its back 0.6 into a recess round it; the tab up in the slide's notch (steel)
  td: { pts: [[66.75, -8.05, 0.7], [77.6, -8.25, 0], [79.6, -8.35, 0], [83.0, -8.75, 0], [84.6, -10.3, 0], [85.2, -12.0, 0], [84.6, -13.7, 0],
    [83.0, -15.25, 0], [79.6, -15.7, 0], [75.6, -15.65, 0], [65.9, -15.45, 0.9]], joint: 75.6, yc: -11.95, hy: 4.05, up: 1.6, back: 0.6, gap: 0.5,
    tab: [69.9, 77.0, -8.25, -6.3, -9.5, -7.2] },
  // the slide stop on the left (the left photograph): its pocket, the bright plate under the lever, the lever (ridged,
  // its front edge leaning back at the top), standing 2.2 out, six grooves along it, and over it in the pocket's top a
  // red-painted block and a bright one
  sp: { pk: [[40.4, -7.9, 0], [53.9, -7.9, 0], [53.9, -15.6, 1.2], [52.7, -16.7, 0.9], [41.5, -16.7, 0.9], [40.4, -15.6, 1.2]], d: 1.2,
    plate: [[40.75, -10.3, 0.4], [52.45, -10.3, 0.4], [52.45, -16.25, 1.0], [40.75, -16.25, 1.0]],
    lev: [[41.3, -9.1, 0.6], [51.3, -9.1, 0.5], [52.1, -14.6, 0.6], [41.2, -14.6, 0.6]], out: 2.2, gr: [-9.92, -10.7, -11.48, -12.26, -13.04, -13.82],
    red: [45.5, 53.2, -9.8, -7.95], lt: [42.2, 45.4, -9.8, -7.95] },
  // the magazine release (both photographs): on the left S&W's button in a teardrop recess (round end: centre, radius;
  // tail: centre, radius), a stippled oval raised on it (centre, half axes, tilt in degrees); on the right the release's
  // other end, a teardrop housing 0.4 proud in a groove, with a round two-slot button (centre, radius; slots: angle,
  // width, apart)
  rel: { L: { c: [52.9, -35.8, 4.25], t: [46.6, -33.6, 1.65], gap: 0.35, up: 0.5, tail: 0.3, oval: [52.0, -35.6, 3.0, 2.4, -15] },
    R: { c: [53.2, -36.05, 4.15], t: [47.1, -33.85, 1.35], gap: 0.3, up: 0.4, btn: [53.25, -36.35, 1.6], sl: [60, 0.28, 0.95] } },
  // the steel block behind the slide (its side outline: the slide's leaning rear face 0.15 ahead of it; its ears at
  // the sides to ear[1], the middle lower, to y mid under the slide's cover plate; the top-back photograph)
  tang: { pts: [[-2.65, -8.6], [-2.5, -7.8], [-2.3, -7.1], [-1.5, -6.3], [-0.5, -4.8], [0.0, -4.4], [0.56, -4.4], [-0.1, -7.6], [-0.1, -8.6]], ear: [5.2, 7.3], mid: -7.1 },
  // S&W's trigger (the right photograph's opening round it; its upper part goes on up into the frame's slot): the
  // body, the safety blade in its face (hanging free below the gap at 36 mm), pins (x, y, radius), the trigger bar's
  // end on its upper rear corner (steel, both sides)
  trg: { body: [[62.4, -15.5, "c"], [62.5, -22.0], [62.35, -25.0], [62.5, -26.4], [62.1, -27.3], [63.8, -28.7], [65.2, -29.8], [66.6, -31.2],
    [68.2, -32.5], [69.5, -33.8], [70.4, -34.9], [71.3, -36.4], [72.1, -38.3], [72.7, -40.0], [72.8, -41.3], [73.3, -42.2], [74.0, -42.8],
    [74.8, -43.2], [76.4, -43.6], [77.8, -43.8], [78.6, -43.6], [78.85, -43.25], [78.4, -42.8], [77.8, -42.3], [77.8, -39.9], [77.0, -36.3, "c"],
    [75.7, -32.8], [74.7, -28.6], [74.6, -24.5], [75.2, -22.3], [75.5, -15.5, "c"]], w: 3.0,
    blade: [[74.9, -15.5, "c"], [77.6, -15.5, "c"], [77.9, -22.3], [76.7, -23.7], [76.0, -24.9], [75.5, -26.2], [75.4, -27.6, "cs"], [80.0, -38.0],
    [80.35, -39.0], [80.7, -40.55], [80.5, -40.85], [80.1, -40.95], [79.1, -40.45], [78.6, -39.2], [78.45, -38.5], [77.1, -36.1, "c"], [75.7, -32.6],
    [74.6, -28.2], [74.4, -24.0]], bw: 0.9,
    pins: [[70.7, -24.8, 0.9], [72.0, -29.3, 0.9]], bar: [62.3, 66.0, -28.2, -25.0, 3.25],
    // the trigger bar's end out of the trigger's back, a slanting wedge, satin steel (S&W's photos: about 1.8 times
    // the trigger's brightness, against 3 for the pins)
    barP: [[62.0, -25.9, "c"], [66.1, -28.6, "c"], [66.1, -29.9, "c"], [62.0, -27.7, "c"]],
    // the hinged shoe (S&W's photos, traced on both sides, which agree within 0.3 mm): its seam dips under the lower
    // pin, then runs down both faces about 1.2 mm inside the back edge and 1.0 to 1.5 inside the front, to the tip
    shoe: [[68.3, -31.3], [68.9, -32.0], [70.0, -33.0], [71.2, -34.0], [71.9, -35.0], [72.4, -36.0], [72.8, -37.0], [73.15, -38.0],
      [73.45, -39.0], [73.65, -40.0], [73.9, -41.0], [74.05, -42.0], [74.3, -43.3], [74.3, -45.0, "c"], [77.0, -45.0, "c"], [76.85, -43.8],
      [76.75, -42.0], [76.55, -41.0], [76.35, -40.0], [76.2, -39.0], [75.95, -38.0], [75.75, -37.0], [75.5, -36.0], [75.3, -35.0],
      [75.15, -34.0], [74.9, -33.0], [74.7, -32.0], [74.4, -31.1, "c"], [74.0, -30.93], [73.6, -31.02], [73.2, -31.25], [72.8, -31.52],
      [72.4, -31.67], [72.0, -31.72], [71.6, -31.68], [71.2, -31.58], [70.8, -31.45], [70.4, -31.17], [70.0, -30.7], [69.6, -30.47],
      [69.2, -30.45], [68.8, -30.47], [68.4, -30.9]] },
  // the platform's magazine moved up and back under S&W's breech (its top round's nose to the feed ramp, its top 0.2
  // under the breech face's foot); what is left below the foot flattened onto it, 0.5 up the well, under S&W's base
  // pad (the right photograph's outline: a thin tail under the heel, a notch, the foot falling forward, the front end
  // rounded; half width)
  mag: { d: [-6.3, 4.9], cut: -70, foot: [-2.5, 36.5, 9.4] },
  pad: [[-4.0, -86.4, 0.2], [-4.75, -86.75, 0.3], [-4.7, -87.2, 0.2], [-4.35, -88.0, 0.4], [-3.5, -88.5, 0.4], [-1.1, -88.8, 0.4], [2.0, -89.15, 0.25],
    [2.75, -88.75, 0.15], [3.4, -89.2, 0.25], [26.4, -91.2, 1.0], [34.9, -92.1, 0.8], [36.5, -92.2, 0.6], [37.5, -91.9, 0.5], [38.0, -90.8, 0.5],
    [38.1, -89.3, 0.4], [37.6, -88.7, 0.3], [35.0, -88.3, 0.2]], padW: 10.2,
  // the recoil spring fitted between the barrel's lug and the slide's chin (x from, to), the guide rod's head in the
  // chin's hole (x from, to, radius)
  spr: [86.8, 129.2], head: [129.6, 132.9, 3.95]
};
// the grip's coordinates: e back from the magazine's front line (ang off upright, through ml)
function gsxBgE(x, y) { var Q = GSX_BGFR, a = Q.ang * Math.PI / 180; return -(x - Q.ml[0]) * Math.cos(a) + (y - Q.ml[1]) * Math.sin(a); }
// whether a build gets S&W's frame: the Bodyguard 2.0 on its factory frame (the catalog's slimline subcompact one, no
// rail) with no magwell or base plate of another make
function gsxBgFrTag(t) {
  var id = t && t.firearmId;
  if (!id || !GSX_BG.ids[id] || !GSX_BGFR.cals[GSX_BG.ids[id]]) return "";
  try { var f = pT(t); if (!f || !/^(gx-fr-slim-sub$|pf-fr-full)/.test(f.id)) return ""; } catch (e) { return ""; }
  var pk = t.picks || {};
  return pk.baseplate || pk.magwell ? "" : "bg" + GSX_BG.ids[id] + (GSX_BG.ts && GSX_BG.ts[id] ? "t" : "") + "/";
}
// the foot line's height at x
function gsxBgFootY(x) { var F0 = GSX_BGFR.foot; return F0[0][1] + (x - F0[0][0]) * (F0[1][1] - F0[0][1]) / (F0[1][0] - F0[0][0]); }
// a teardrop in the side plane (iq's uneven capsule): round end C (radius R), tail end T (radius r)
function gsxBgTear(C, R, T, r) {
  var bx = T[0] - C[0], by = T[1] - C[1], h = bx * bx + by * by, b = R - r, cx = Math.sqrt(h - b * b), cy = b;
  return function (x, y) {
    var px = x - C[0], py = y - C[1], qx = Math.abs((px * by - py * bx) / h), qy = (px * bx + py * by) / h;
    var k = cx * qy - cy * qx, m = cx * qx + cy * qy, n = qx * qx + qy * qy;
    if (k < 0) return Math.sqrt(h * n) - R;
    if (k > cx) return Math.sqrt(h * (n + 1 - 2 * qy)) - r;
    return m - R;
  };
}
// where a field's surface is along z at (x, y), from outside on the side s (+1 right, -1 left)
function gsxBgFaceZ(fld, x, y, s) {
  var z = s * 14, f;
  for (var it = 0; it < 90; it++) { f = fld(x, y, z); if (Math.abs(f) < 0.0008) break; z -= s * f * 0.85; if (s * z < 0) return 0; }
  return z;
}
// the frame's body: the side outline extruded to its widths with its edges rounded; behind x 7 and over the web the
// sides are the beavertail's plan outline
function gsxBgFrBody() {
  var Q = GSX_BGFR, S = GSXS, SH = S.shape(gsxCurve(Q.out, true, 0.4), 0.25), BT = Q.bt, LP = Q.lip;
  var wf = S.bake2(SH, function (x, y) {
    var w = Q.hwU + (Q.hwG - Q.hwU) * gsxSs(-18, -28, y) * (1 - gsxSs(52, 60, x)), dB = y - gsxBgFootY(x);
    if (dB < LP[1] + 0.5) w += LP[2] * (1 - gsxSs(LP[0], LP[1], dB));
    return w;
  });
  var rf = S.bake2(SH, function (x, y) {
    var r = 0.45 + (2.2 - 0.45) * gsxSs(-9.5, -15, y);
    if (x > 100) r = Math.min(r, 1.2);
    var g = gsxSs(-24, -34, y) * (1 - gsxSs(50, 55, x));
    if (g > 0) {
      var rg = 5.0, dB = y - gsxBgFootY(x);
      if (dB < 5) rg = Math.min(rg, 0.9 + (rg - 0.9) * gsxSm((dB - 0.3) / 4.7));
      r += (rg - r) * g;
    }
    // round the guard's opening and the front strap's top a small round (S&W's side photos show a crisp edge there,
    // its highlight under half a millimetre)
    var go = gsxSs(53, 57, x) * (1 - gsxSs(97, 101, x)) * gsxSs(-47, -44, y);
    if (go > 0 && r > 0.6) r += (0.6 - r) * go;
    return r;
  });
  var pl = BT.pl, P2 = [[BT.tip, 0]].concat(pl.map(function (p) { return [p[0], p[1]]; }));
  P2.push([pl[pl.length - 1][0] + 1.5, Q.hwU, "s"], [30, Q.hwU, "c"], [30, -Q.hwU, "cs"], [pl[pl.length - 1][0] + 1.5, -Q.hwU]);
  for (var k = pl.length - 1; k >= 0; k--) P2.push([pl[k][0], -pl[k][1]]);
  var PL = S.shape(gsxCurve(P2, true, 0.25), 0.15), wm = Q.hwG + LP[2] + 0.3;
  return { f: function (x, y, z) {
    var d2 = SH.d(x, y), rr = rf(x, y), g;
    if (x < BT.x && y > BT.y) g = PL.d(x, z);
    else { var ww = wf(x, y); if (rr > ww) rr = ww; g = Math.abs(z) - ww; }
    var qx = d2 + rr, qy = g + rr, ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.min(Math.max(qx, qy), 0) + Math.sqrt(ox * ox + oy * oy) - rr;
  }, b: [SH.b[0], SH.b[1], -wm, SH.b[2], SH.b[3], wm] };
}
// the take-down lever's outline, and the left release's and right housing's teardrops
function gsxBgTdShape() { return gsxShape(GSX_BGFR.td.pts, 0, 0.08); }
function gsxBgRelT(side, inset) { var R = GSX_BGFR.rel[side]; return gsxBgTear(R.c, R.c[2] - inset, R.t, R.t[2] - inset); }
// the frame's field and its texture callback
function gsxBgFrSdf(ts) {
  var Q = GSX_BGFR, S = GSXS, c = Q.top, F = Q.F;
  var guard = S.extrude(S.shape([gsxCurve(Q.gO, true, 0.4), gsxCurve(Q.gI, true, 0.3)], 0.2), Q.hwT, 0.7);
  var frame = S.blend(1.0, gsxBgFrBody(), guard), base = frame;
  var cuts = [], W = Q.well;
  // the magazine well (grip coordinates), narrower at the top where the magazine's top sits under the slide
  cuts.push({ f: function (x, y, z) {
    var e = gsxBgE(x, y), hw = W[2] + (W[3] - W[2]) * gsxSs(-26, -20, y), de2 = Math.max(W[0] - e, e - W[1]) + W[4], dz = Math.abs(z) - hw + W[4], oe = Math.max(de2, 0), oz = Math.max(dz, 0);
    return Math.sqrt(oe * oe + oz * oz) + Math.min(Math.max(de2, dz), 0) - W[4];
  }, b: [2, -95, -W[2] - 1, 62, c + 3, W[2] + 1] });
  var LG = Q.lug, RS = Q.rsp, TS = Q.tsl;
  cuts.push(S.box(LG[0], LG[1], LG[2], c + 4, -LG[3], LG[3], 0.5), S.box(RS[0], F + 4, RS[1], c + 4, -RS[2], RS[2], 0.5), S.box(TS[0], TS[1], TS[2], TS[3], -TS[4], TS[4], 0.4));
  // the guard's opening, through (it rounds the body's walls round it too)
  var GI = S.shape(gsxCurve(Q.gI, true, 0.3), 0.2);
  cuts.push({ f: function (x, y, z) { return GI.d(x, y); }, b: [GI.b[0] - 0.5, GI.b[1] - 0.5, -16, GI.b[2] + 0.5, GI.b[3] + 0.5, 16] });
  // recesses: rec(shape, side, depth, rounding, the surface's half width there)
  var recS = function (sh, side, d, rd, w) { return S.extrude(sh, 3, rd || 0.5, side * (w + 3 - d)); };
  cuts.push(recS(gsxShape(Q.sp.pk, 0, 0.15), -1, Q.sp.d, 0.4, Q.hwU));
  // the thumb safety's pockets, both sides (the "t" in the tag)
  if (ts) [1, -1].forEach(function (s) {
    var wn = s > 0 ? Q.saf.win.map(function (p, k) { return k >= 5 ? [p[0], Q.saf.wbR, p[2]] : p; }) : Q.saf.win;
    cuts.push(recS(gsxShape(Q.saf.pk, 0, 0.15), s, Q.saf.d, 0.4, Q.hwU), recS(gsxShape(wn, 0, 0.1), s, Q.saf.dw, 0.3, Q.hwU));
  });
  var TDs = gsxBgTdShape(), TG = Q.td.gap;
  cuts.push(recS({ d: function (x, y) { return TDs.d(x, y) - TG; }, b: [TDs.b[0] - TG, TDs.b[1] - TG, TDs.b[2] + TG, TDs.b[3] + TG] }, -1, Q.td.back, 0.3, Q.hwU));
  [1, -1].forEach(function (s) { cuts.push(recS(gsxShape(Q.ip, 0, 0.15), s, Q.ipD, 0.3, Q.hwU)); });
  // the release: the left button's recess (1.6 deep), the groove round the right housing (0.8 deep), from the faces
  var RL = gsxBgRelT("L", 0), RR = gsxBgRelT("R", -Q.rel.R.gap), rc = Q.rel.L.c;
  cuts.push({ f: function (x, y, z) { return Math.max(RL(x, y), z + 8.72); }, b: [44.5, -40.6, -14, 57.6, -31.0, -8.0] });
  cuts.push({ f: function (x, y, z) { return Math.max(RR(x, y), 9.52 - z); }, b: [45.2, -40.6, 8.8, 57.8, -31.6, 14] });
  // the medallion's seat (0.3 deep) on both sides
  var LO = Q.logo;
  [1, -1].forEach(function (s) { cuts.push(S.cyl("z", s * (Q.hwG - 0.3), s * (Q.hwG + 3), LO[0], LO[1], LO[2] + 0.05, 0)); });
  // the pins' holes, a 0.2 chamfer at the faces (the base field gives how far under the face)
  var PN = Q.pins, hole = function (n, r, sOnly) {
    cuts.push({ f: function (x, y, z) { if (sOnly && sOnly * z < 0) return 9; var fb = base.f(x, y, z); return (Math.hypot(x - n[0], y - n[1]) - r - 0.05 - Math.max(0, 0.2 + fb)) * 0.7071; },
      b: [n[0] - r - 0.6, n[1] - r - 0.6, -14, n[0] + r + 0.6, n[1] + r + 0.6, 14] });
  };
  hole(PN.hex, PN.hex[2]); hole(PN.ring, PN.ring[2]); hole(PN.scr, PN.scr[2]); hole(PN.ax, PN.ax[2]); hole(PN.tp, PN.tp[2]);
  cuts.push(S.cyl("z", -(Q.hwU - 0.4), -(Q.hwU + 3), PN.tp[0], PN.tp[1], PN.tp[3] + 0.05, 0));
  frame = S.sub.apply(null, [frame, 0.3].concat(cuts));
  // ---- S&W's textures
  var PRc = S.shape(gsxCurve(Q.pan.R.concat([[2.3, -90], [-12, -90], [-12, -21.0]]), true, 0.3), 0.15);
  var PFc = S.shape(gsxCurve(Q.pan.F.concat([[60, -84.9], [60, -44.75]]), true, 0.3), 0.15);
  var IP = gsxShape(Q.ip, 0, 0.15);
  var tex = function (x, y, z, nx, ny, nz) {
    if (y > -8.7 && ny > 0.6) return null;
    // (type 1 here always carries 2 (domes) to 3 (S&W's points, on a lattice 2.2 times the pitch: 0.88 mm) in its
    // angle slot: the slot is the points' share, and never passes through 0 to 1, where the shader turns domes into
    // burnt pits; the pitch stays 0.4 throughout, so a border never scrambles the pattern)
    // the dust cover's sunk panels
    // (a coarse zone runs in from the fine stipple's own pitch and strength at its edge, so the long thin triangles the
    // mesh's thinning leaves along the frame never mix two patterns: where they did, a smooth streak showed)
    var fs = 0.15 + 0.13 * gsxSs(-21, -27, y) * (1 - gsxSs(52, 58, x));
    if (y < -9.0 && y > -19.2 && x > 87.5 && x < 111 && Math.abs(nz) > 0.6) { var di = IP.d(x, y); if (di < -0.25) { var ti = Math.min(1, (-di - 0.25) / 0.4); return [1, 2 + ti, 0.4, 0.15 + 0.7 * ti]; } }
    // the lip round the foot: nearly smooth
    var dB = y - gsxBgFootY(x);
    if (dB < Q.lip[1] - 0.3) return [1, 2, 0.4, 0.05];
    // off the medallion
    if (Math.hypot(x - LO[0], y - LO[1]) < LO[2] + 0.35) return [1, 2, 0.4, 0.05];
    // the grip's coarse panels, inside their beads
    var mR = -PRc.d(x, y) - 0.45, mF = -PFc.d(x, y) - 0.45, m = Math.max(mR, mF);
    if (m > 0 && y < -19.5) { var tm = Math.min(1, m / 0.5); return [1, 2 + tm, 0.4, fs + (0.85 - fs) * tm]; }
    // fine stipple elsewhere, stronger on the grip
    return [1, 2, 0.4, fs];
  };
  return { f: frame, tex: tex, base: base };
}
function gsxBgFrSdfC(ts) { return ts ? H("pistol/bg/fr/sdf/t", function () { return gsxBgFrSdf(true); }) : H("pistol/bg/fr/sdf", function () { return gsxBgFrSdf(false); }); }
// a profile swept along a run of points (x, y) on the frame's side, laid on the frame's own surface (found along z by
// the field), its ends sinking under the surface over 0.8 mm: prof [across, height over the surface]; s +1 right, -1 left
function gsxBgSweepS(pts, prof, fld, s) {
  var P = gsxCurve(pts, false, 0.25), n = P.length, m = prof.length, pos = [], nor = [], idx = [], i, k;
  var pn = prof.map(function (p, j) { var a = prof[Math.max(j - 1, 0)], b = prof[Math.min(j + 1, m - 1)], ds = b[0] - a[0], dh = b[1] - a[1], L = Math.sqrt(ds * ds + dh * dh) || 1; return [-dh / L, ds / L]; });
  var SP = P.map(function (p) {
    var x = p[0], y = p[1], z = gsxBgFaceZ(fld, x, y, s), h = 0.03;
    var gx = fld(x + h, y, z) - fld(x - h, y, z), gy = fld(x, y + h, z) - fld(x, y - h, z), gz = fld(x, y, z + h) - fld(x, y, z - h), gl = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
    return [x, y, z, gx / gl, gy / gl, gz / gl];
  });
  var sl = [0]; for (i = 1; i < n; i++) sl.push(sl[i - 1] + Math.hypot(SP[i][0] - SP[i - 1][0], SP[i][1] - SP[i - 1][1], SP[i][2] - SP[i - 1][2]));
  var Ls = sl[n - 1];
  for (i = 0; i < n; i++) {
    var A = SP[Math.max(i - 1, 0)], B = SP[Math.min(i + 1, n - 1)], C = SP[i], tx = B[0] - A[0], ty = B[1] - A[1], tz = B[2] - A[2];
    var td = tx * C[3] + ty * C[4] + tz * C[5]; tx -= td * C[3]; ty -= td * C[4]; tz -= td * C[5];
    var tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    var bx = C[4] * tz - C[5] * ty, by = C[5] * tx - C[3] * tz, bz = C[3] * ty - C[4] * tx;
    var e = gsxSm(Math.min(1, sl[i] / 0.8, (Ls - sl[i]) / 0.8));
    for (k = 0; k < m; k++) {
      var ac = prof[k][0], hc = prof[k][1] * e + prof[0][1] * (1 - e);
      pos.push(C[0] + bx * ac + C[3] * hc, C[1] + by * ac + C[4] * hc, C[2] + bz * ac + C[5] * hc);
      nor.push(bx * pn[k][0] + C[3] * pn[k][1], by * pn[k][0] + C[4] * pn[k][1], bz * pn[k][0] + C[5] * pn[k][1]);
    }
  }
  // the winding from the middle of the run: its face normal along the surface's
  var im = Math.floor(n / 2), km = Math.floor(m / 2) - 1, o0 = im * m + km, o1 = o0 + 1, o2 = o0 + m;
  var ux = pos[o1 * 3] - pos[o0 * 3], uy = pos[o1 * 3 + 1] - pos[o0 * 3 + 1], uz = pos[o1 * 3 + 2] - pos[o0 * 3 + 2];
  var vx = pos[o2 * 3] - pos[o0 * 3], vy = pos[o2 * 3 + 1] - pos[o0 * 3 + 1], vz = pos[o2 * 3 + 2] - pos[o0 * 3 + 2];
  var flip = ((uy * vz - uz * vy) * SP[im][3] + (uz * vx - ux * vz) * SP[im][4] + (ux * vy - uy * vx) * SP[im][5]) < 0;
  for (i = 0; i < n - 1; i++) for (k = 0; k < m - 1; k++) {
    var a0 = i * m + k, a1 = a0 + 1, b0 = a0 + m, b1 = b0 + 1;
    if (flip) idx.push(a0, b0, a1, a1, b0, b1); else idx.push(a0, a1, b0, a1, b1, b0);
  }
  var g = new pt.BufferGeometry();
  g.setAttribute("position", new pt.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new pt.Float32BufferAttribute(nor, 3));
  g.setIndex(idx); g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}
// the panels' beads and the plain medallion (its bright rim, its field) on both sides
function gsxBgRim(fr) {
  var Q = GSX_BGFR, w = Q.hwG, LO = Q.logo, b = new U();
  [1, -1].forEach(function (s) {
    var mz = function (pr) { return s > 0 ? pr : pr.map(function (p) { return [-p[0], p[1]]; }).reverse(); };
    b.add("frame", gsxBgSweepS(Q.pan.R, Q.pan.bead, fr.f.f, s), gsxBgSweepS(Q.pan.F, Q.pan.bead, fr.f.f, s));
    b.add("steelBright", gsxTurnZ(mz([[w - 0.32, LO[3] + 0.01], [w - 0.32, LO[2] - 0.02], [w + 0.08, LO[2] - 0.02], [w + 0.13, LO[2] - 0.12], [w + 0.13, LO[3] + 0.1], [w + 0.06, LO[3] + 0.01], [w - 0.32, LO[3] + 0.01]]), LO[0], LO[1], 96));
    // (the field reads mid grey on S&W's photo, about 1.4 times the frame, against 2 to 3 times for the pins, the
    // take-down axle and the release's button: satin steel; the rim's edge is brighter, 1.7 times)
    b.add("gsxSatin", gsxTurnZ(mz([[w - 0.32, 0], [w - 0.32, LO[3] + 0.02], [w + 0.06, LO[3] + 0.02], [w + 0.06, 0]]), LO[0], LO[1], 96));
  });
  return b.build();
}
// the steel block behind the slide
function gsxBgTang() {
  var Q = GSX_BGFR, T = Q.tang, S = GSXS, SH = S.shape(gsxCurve(T.pts.map(function (p) { return [p[0], p[1], "c"]; }), true, 0.1), 0.05);
  var body = S.sub(S.extrude(SH, T.ear[1], 0.2), 0.15, S.box(-4, 2, T.mid, -3, -T.ear[0], T.ear[0], 0));
  return gsxPart().sdf("black", body, 0.08, { lip: 1.3 }).out();
}
function gsxBgFrame(t) {
  var ts = /t\/$/.test(String((t && t.gk) || "")), R = gsxBgFrSdfC(ts);
  return gsxByMat(gsxPart().sdf("frame", R.f, 0.45, { lip: 1.3, tex: R.tex }).out().concat(gsxBgTry("rim", function () { return gsxBgRim(R); }) || [], gsxBgTry("tang", gsxBgTang) || [],
    gsxBgTry("relief steel", gsxBgRlSteel) || [], ts ? gsxBgTry("safety steel", gsxBgSafSteel) || [] : []));
}
// S&W's trigger: the body, the safety blade in its face, ring grooves round its pins (steel, flush), the trigger bar's end
function gsxBgTrigger() {
  var Q = GSX_BGFR, T = Q.trg, S = GSXS, w = T.w;
  var body = S.extrude(S.shape(gsxCurve(T.body, true, 0.2), 0.08), w, 0.8);
  var blade = S.extrude(S.shape(gsxCurve(T.blade, true, 0.15), 0.06), T.bw, 0.35);
  var ring = function (c, r, side, d) { return { f: function (x, y, z) { return Math.max(Math.abs(Math.hypot(x - c[0], y - c[1]) - r) - 0.09, w - d - side * z); }, b: [c[0] - r - 1, c[1] - r - 1, side > 0 ? 0 : -w - 1, c[0] + r + 1, c[1] + r + 1, side > 0 ? w + 1 : 0] }; };
  var cuts = []; T.pins.forEach(function (n) { cuts.push(ring(n, n[2] + 0.06, 1, 0.3), ring(n, n[2] + 0.06, -1, 0.3)); });
  body = S.sub.apply(null, [body, 0.06].concat(cuts));
  // the shoe cut from the body with a 0.14 gap, both edges rounded, so the seam reads as the photos' fine dark line
  var shX = S.extrude(S.shape(gsxCurve(T.shoe, true, 0.12), 0.05), w + 1, 0);
  var grow = function (dd) { return { f: function (x, y, z) { return shX.f(x, y, z) - dd; }, b: [shX.b[0] - dd - 0.3, shX.b[1] - dd - 0.3, shX.b[2], shX.b[3] + dd + 0.3, shX.b[4] + dd + 0.3, shX.b[5]] }; };
  var shoe = S.inter(body, grow(-0.07), 0.12);
  body = S.sub(body, 0.12, grow(0.07));
  var b = new U();
  T.pins.forEach(function (n) { b.add("steelBright", gsxTurnZ([[-(w + 0.02), 0], [-(w + 0.02), n[2]], [w + 0.02, n[2]], [w + 0.02, 0]], n[0], n[1], 20)); });
  var out = gsxPart().sdf("polymer", body, 0.08, { lip: 1.3 }).out().concat(gsxPart().sdf("polymer", shoe, 0.07, { lip: 1.3 }).out(), gsxPart().sdf("polymer", blade, 0.07, { lip: 1.3 }).out());
  out = out.concat(gsxPart().sdf("gsxSatin", S.extrude(S.shape(gsxCurve(T.barP, true, 0.1), 0.05), T.bar[4], 0.3), 0.08, { lip: 1.3 }).out());
  return gsxByMat(out.concat(b.build()));
}
// S&W's thumb safety, drawn on SAFE: a lever each side, its pad round edged and covered in S&W's points, finer than the
// grip's as on the take-down lever's arm in the same photograph (Shooting Illustrated: the texture is on every
// control), black
function gsxBgThumb() {
  var Q = GSX_BGFR, K = Q.saf, fl = Q.hwU - K.d, PD = gsxShape(K.pad, 0, 0.08), out = [];
  [1, -1].forEach(function (s) {
    var zp = s > 0 ? [fl - 0.6, K.out + 0.5] : [-K.out - 0.5, -(fl - 0.6)];
    var pad = { f: function (x, y, z) {
      var u = s * z, f = Math.max(gsxSdRmax(PD.d(x, y), u - K.out, 0.35), fl - 0.15 - u);
      return Math.max(f, Math.min(y - K.cl[0], K.cl[1] - u));
    }, b: [PD.b[0] - 0.5, PD.b[1] - 0.5, zp[0], PD.b[2] + 0.5, PD.b[3] + 0.5, zp[1]] };
    var tx = function (x, y, z, nx, ny, nz) { return ny > -0.5 && (s * nz > 0.35 || ny > 0.5 || Math.abs(nx) > 0.6) ? [1, 3, 0.22, 0.9] : null; };
    out = out.concat(gsxPart().sdf("black", pad, 0.08, { lip: 1.3, tex: tx }).out());
  });
  return gsxByMat(out);
}
// the steel seen through the slide's relief in its lower right edge (S&W's right photographs of both models, brightness
// profiles: a bright block with a rounded top from 26.0 to 30.45, its foot showing back to 23.0 in the gap under the
// slide, a dull one from 31.15 to 33.3 and a small bright one from 33.75 to 34.9, standing on the frame's top inside
// the slide's wall; part of the frame)
function gsxBgRlSteel() {
  var S = GSXS, z0 = 7.4, z1 = 8.0, zc = (z0 + z1) / 2, hz = (z1 - z0) / 2;
  var blk = S.extrude(gsxShape([[23.0, -8.1, 0], [23.0, -7.88, 0], [25.9, -7.88, 0.15], [26.0, -7.6, 0.2], [27.0, -7.15, 0.5], [28.5, -6.8, 0.6], [29.4, -6.72, 0.4], [30.2, -7.1, 0.4], [30.45, -7.6, 0.2], [30.45, -8.1, 0]], 0, 0.05), hz, 0.12, zc);
  return gsxPart().sdf("steelBright", blk, 0.05, { lip: 1.3 }).out()
    .concat(gsxPart().sdf("gsxSatin", S.box(31.15, 33.3, -8.1, -7.15, z0, z1, 0.12), 0.05, { lip: 1.3 }).out(),
      gsxPart().sdf("steelBright", S.box(33.75, 34.9, -8.1, -7.05, z0, z1, 0.12), 0.05, { lip: 1.3 }).out());
}
// the steel seen in the thumb-safety model's deeper recesses (part of the frame: it stays when the levers come out):
// the wire on the left, the hook on the right
function gsxBgSafSteel() {
  var K = GSX_BGFR.saf, S = GSXS, wf = GSX_BGFR.hwU - K.dw, WI = K.wire, wu = -(wf + 0.35), wire = [], H = K.hk;
  for (var i = 0; i + 1 < WI.length; i++) wire.push(S.capsule(WI[i][0], WI[i][1], wu, WI[i + 1][0], WI[i + 1][1], wu, K.wr));
  var hook = S.extrude(gsxShape([[H[0], H[5], 0.15], [H[3], H[5], 0.15], [H[3], H[4], 0.15], [H[1], H[4], 0.1], [H[1], H[2], 0.15], [H[0], H[2], 0.15]], 0, 0.05),
    (K.ht + 0.1) / 2, 0.12, wf + (K.ht - 0.1) / 2);
  return gsxPart().sdf("steelBright", S.union.apply(null, wire), 0.04, { lip: 1.3 }).out().concat(gsxPart().sdf("steelBright", hook, 0.05, { lip: 1.3 }).out());
}
// the take-down lever on the left (steel head, stippled arm, its tab up in the slide's notch), its axle's end on the right
function gsxBgTakedown() {
  var Q = GSX_BGFR, T = Q.td, S = GSXS, OL = gsxBgTdShape(), w = Q.hwU, AX = Q.pins.ax;
  var fld = function (x, y, z) {
    var u = -z, t = (y - T.yc) / T.hy, s2 = Math.max(1e-3, 1 - t * t), uf = w + T.up * Math.sqrt(s2), du = -T.up * t / (T.hy * Math.sqrt(s2));
    return gsxSdRmax(gsxSdRmax(OL.d(x, y), (u - uf) / Math.sqrt(1 + du * du), 0.3), w - T.back - u, 0.15);
  };
  var bb = [OL.b[0] - 0.5, OL.b[1] - 0.5, -(w + T.up + 0.6), OL.b[2] + 0.5, OL.b[3] + 0.5, -(w - T.back - 0.5)];
  var head = { f: function (x, y, z) { return Math.max(fld(x, y, z), T.joint + 0.05 - x); }, b: bb };
  var arm = { f: function (x, y, z) { return Math.max(fld(x, y, z), x - T.joint + 0.05); }, b: bb };
  var tx = function (x, y, z, nx, ny, nz) { return nz < -0.35 ? [1, 0, 0.7, 1] : null; };
  var TB = T.tab, out = gsxPart().sdf("steelBright", head, 0.08, { lip: 1.3 }).out().concat(gsxPart().sdf("polymer", arm, 0.08, { lip: 1.3, tex: tx }).out());
  out = out.concat(gsxPart().sdf("steelBright", S.box(TB[0], TB[1], TB[2], TB[3], TB[4], TB[5], 0.2), 0.08, { lip: 1.3 }).out());
  var zr = gsxBgFaceZ(gsxBgFrSdfC().base.f, AX[0], AX[1], 1) - 0.03;
  var b = new U().add("steelBright", gsxTurnZ([[w - 1.2, 0], [w - 1.2, AX[2]], [zr - 0.2, AX[2]], [zr, AX[2] - 0.2], [zr, 0]], AX[0], AX[1], 40));
  return gsxByMat(out.concat(b.build()));
}
// the pins through the frame: steel, their ends 0.05 under the faces in the chamfers, a socket (a dark hexagon at its
// foot) or a hollow at each end; the pin under the take-down lever with its head on the left
function gsxBgPins() {
  var Q = GSX_BGFR, PN = Q.pins, fb = gsxBgFrSdfC().base.f, b = new U();
  var pin = function (n, hexS) {
    var r = n[2], rs = n[3], zr = gsxBgFaceZ(fb, n[0], n[1], 1) - 0.05, zl = gsxBgFaceZ(fb, n[0], n[1], -1) + 0.05;
    b.add("steelBright", gsxTurnZ([[zl + 0.35, 0], [zl + 0.35, rs], [zl, rs], [zl, r - 0.12], [zl + 0.12, r], [zr - 0.12, r], [zr, r - 0.12], [zr, rs], [zr - 0.35, rs], [zr - 0.35, 0]], n[0], n[1], 28));
    [[zr - 0.37, zr - 0.33], [zl + 0.33, zl + 0.37]].forEach(function (zz) { b.add("black", gsxTurnZ([[zz[0], 0], [zz[0], rs * 0.98], [zz[1], rs * 0.98], [zz[1], 0]], n[0], n[1], hexS ? 6 : 20)); });
  };
  pin(PN.hex, true); pin(PN.ring, false); pin(PN.scr, true);
  var T = PN.tp, zr = gsxBgFaceZ(fb, T[0], T[1], 1) - 0.05, zh = -(Q.hwU - 0.4);
  b.add("steelBright", gsxTurnZ([[zh - 0.35, 0], [zh - 0.35, T[3] - 0.15], [zh - 0.2, T[3]], [zh + 0.05, T[3]], [zh + 0.05, T[2]], [zr - 0.1, T[2]], [zr, T[2] - 0.1], [zr, 0.32], [zr - 0.3, 0.32], [zr - 0.3, 0]], T[0], T[1], 24));
  return b.build();
}
// the slide stop on the left: the bright plate in the pocket, the ridged lever on it, the red and bright blocks over it
function gsxBgStop() {
  var Q = GSX_BGFR, ST = Q.sp, S = GSXS, w = Q.hwU, fl = w - ST.d, ou = w + ST.out;
  var plate = S.extrude(gsxShape(ST.plate, 0, 0.08), (w + 0.05 - fl) / 2, 0.15, -(w + 0.05 + fl) / 2);
  var LV = gsxShape(ST.lev, 0, 0.06), lev = S.extrude(LV, (ou - w + 0.1) / 2, 0.45, -(ou + w - 0.1) / 2);
  var g = ST.gr.map(function (y) { return S.box(LV.b[0] - 1, LV.b[2] + 1, y - 0.19, y + 0.19, -ou - 1, -ou + 0.22, 0.1); });
  lev = S.sub.apply(null, [lev, 0.05].concat(g));
  var RD = ST.red, LT = ST.lt;
  var out = gsxPart().sdf("steelBright", plate, 0.1, { lip: 1.3 }).out().concat(gsxPart().sdf("black", lev, 0.07, { lip: 1.3 }).out());
  out = out.concat(gsxPart().sdf("gsxRedPaint", S.box(RD[0], RD[1], RD[2], RD[3], -(w - 0.1), -fl, 0.12), 0.1, { lip: 1.3 }).out());
  out = out.concat(gsxPart().sdf("steelBright", S.box(LT[0], LT[1], LT[2], LT[3], -(w - 0.1), -fl, 0.12), 0.1, { lip: 1.3 }).out());
  return gsxByMat(out);
}
// the magazine release: S&W's button on the left in its recess, standing out of it along the frame's own surface, its
// tail a little higher, the stippled oval raised on it; on the right the housing in its groove with the two-slot button
function gsxBgRelease() {
  var Q = GSX_BGFR, R = Q.rel, L = R.L, RR = R.R, S = GSXS, base = gsxBgFrSdfC().base, out = [];
  var TL = gsxBgRelT("L", L.gap), ov = L.oval, ca = Math.cos(ov[4] * Math.PI / 180), sa = Math.sin(ov[4] * Math.PI / 180);
  var oD = function (x, y) { var dx = x - ov[0], dy = y - ov[1], u = dx * ca + dy * sa, v = -dx * sa + dy * ca; return (Math.hypot(u / ov[2], v / ov[3]) - 1) * Math.min(ov[2], ov[3]); };
  var btn = { f: function (x, y, z) {
    var fb = base.f(x, y, z), up = L.up + L.tail * gsxSs(50.5, 48.0, x) + 0.2 * gsxSs(0.12, -0.12, oD(x, y));
    return Math.max(gsxSdRmax(TL(x, y), fb - up, 0.35), -fb - 1.5, z + 6);
  }, b: [44.6, -40.4, -13.5, 57.4, -31.2, -6] };
  var tx = function (x, y, z, nx, ny, nz) { var d = oD(x, y); return nz < -0.4 && d < -0.1 ? [1, 0, 0.5, Math.min(1, (-d - 0.1) / 0.3)] : null; };
  out = out.concat(gsxPart().sdf("polymer", btn, 0.08, { lip: 1.3, tex: tx }).out());
  var TR = gsxBgRelT("R", 0), BT = RR.btn, a = RR.sl[0] * Math.PI / 180, dxs = Math.cos(a), dys = Math.sin(a);
  var hous = { f: function (x, y, z) { var fb = base.f(x, y, z); return Math.max(gsxSdRmax(TR(x, y), fb - RR.up, 0.3), -fb - 1.3, 6 - z); }, b: [45.4, -40.4, 6, 57.6, -31.6, 13.5] };
  var but = { f: function (x, y, z) {
    var fh = base.f(x, y, z) - RR.up, dx = x - BT[0], dy = y - BT[1], along = dx * dxs + dy * dys, acr = -dx * dys + dy * dxs;
    var sl = Math.max(Math.min(Math.abs(acr - RR.sl[2] / 2), Math.abs(acr + RR.sl[2] / 2)) - RR.sl[1] / 2, -(fh + 0.4));
    return Math.max(Math.hypot(dx, dy) - BT[2], fh - 0.03, 8.8 - z, -sl);
  }, b: [BT[0] - BT[2] - 0.3, BT[1] - BT[2] - 0.3, 8.6, BT[0] + BT[2] + 0.3, BT[1] + BT[2] + 0.3, 12.5] };
  var hcut = S.sub(hous, 0.05, S.cyl("z", 8.0, 13.0, BT[0], BT[1], BT[2] + 0.06, 0));
  out = out.concat(gsxPart().sdf("black", hcut, 0.08, { lip: 1.3 }).out(), gsxPart().sdf("steelBright", but, 0.05, { lip: 1.3 }).out());
  return gsxByMat(out);
}
// S&W's base pad
function gsxBgPad() { var Q = GSX_BGFR; return new U().add("polymer", q(N(Q.pad, 0.2), -Q.padW, Q.padW, 1.0, 3)).build(); }
// S&W's frame parts where the build carries S&W's frame: trigger, levers, release, pins, the trigger bar kept inside
// the slimmer frame, the magazine moved under S&W's breech and S&W's base pad
function gsxBgFrameParts(P, t) {
  var by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var cache = function (k, fn) { return H("pistol/bg/fr/" + k, function () { return gsxBgTry(k, fn); }); };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var uid = function (p) { return (p && p.geo && p.geo[0] && p.geo[0].geo && p.geo[0].geo.uuid) || "x"; };
  var tr = Ko(t, "trigger"); if (!tr || /^gx-tr-factory(-flat)?$/.test(tr.id)) put("trigger", cache("trigger", gsxBgTrigger));
  if (!Ko(t, "controls")) { put("slide-lock", cache("takedown", gsxBgTakedown)); put("slide-stop", cache("stop", gsxBgStop)); }
  put("mag-catch", cache("release", gsxBgRelease));
  put("frame-pins", cache("pins", gsxBgPins));
  // the thumb-safety model's levers (the "t" in the frame's tag; Guns & Ammo: "that same safety" as S&W's Shield, whose
  // manual puts SAFE fully up and FIRE fully down)
  if (/t\/$/.test(gsxBgTag(t)) && !by("thumb-safety")) {
    var tg = cache("thumb", gsxBgThumb);
    if (tg) P.push({ key: "thumb-safety", name: "Thumb safety", group: "Frame", blurb: "S&W's manual thumb safety, a lever on each side of the frame behind the slide stop. Pushed up, as here, it is on SAFE; pushed down into the pocket below it, FIRE.", geo: tg, explode: [-42, 4, 0], at: [0, 0, 0] });
  }
  // the platform's trigger bar reaches 9.9 mm to the right: pressed in to 8.5 inside S&W's 9.45 (to 7.9 on the
  // thumb-safety model, under its right pocket's floor at 8.25, where its rear end showed through)
  var tb = by("trigger-bar"), tbT = /t\/$/.test(gsxBgTag(t)), tbK = tbT ? 0.8 : 0.86;
  if (tb && tb.geo) { var g3 = tb.geo; tb.geo = H("pistol/bg/tbar/" + (tbT ? "t/" : "") + uid(tb), function () { return gsxPsMoved(g3, 0, 0, function (x, y, z) { return [x, y, z > 0 ? z * tbK : z]; }); }); }
  var mg = by("magazine"), Q = GSX_BGFR;
  if (mg && mg.geo) {
    var g2 = mg.geo, MG = Q.mag, ft = MG.foot;
    mg.geo = H("pistol/bg/mag/" + uid(mg), function () {
      var g = gsxPsMoved(g2, 0, 0, function (x, y, z) {
        var X = x + MG.d[0], Y = y + MG.d[1];
        if (Y >= MG.cut) return [X, Y, z];
        var xc = Math.min(ft[1], Math.max(ft[0], X));
        return [xc, gsxBgFootY(xc) + 0.5, Math.min(ft[2], Math.max(-ft[2], z))];
      });
      return gsxByMat(g.concat(gsxBgTry("pad", gsxBgPad) || []));
    });
  }
}
// the recoil spring fitted between the barrel's lug and the slide's chin on S&W's rod line, the guide rod's head in the
// chin's hole
function gsxBgSpring(P, t) {
  var M = GSX_BG, Q = GSX_BGFR, rp = null; P.forEach(function (p) { if (p && p.key === "recoil-spring") rp = p; });
  if (!rp || !rp.geo || !rp.geo.length) return;
  var b = gsxMpBox(rp), ax = (rp.at && rp.at[0]) || 0, ay = (rp.at && rp.at[1]) || 0, az = (rp.at && rp.at[2]) || 0;
  var x0 = b[0] + ax, x1 = b[3] + ax, yc = (b[1] + b[4]) / 2 + ay, SP = Q.spr, HD = Q.head;
  if (!(x1 - x0 > 20 && x1 - x0 < 90)) return;
  var k = (SP[1] - SP[0]) / (x1 - x0), dy = M.rod[0] - yc, g0 = rp.geo;
  rp.geo = H("pistol/bg/spring/" + ((g0[0] && g0[0].geo && g0[0].geo.uuid) || "x") + "/" + k.toFixed(3) + "/" + dy.toFixed(2), function () {
    var g = gsxPsMoved(g0, 0, 0, function (x, y, z) { return [SP[0] + (x + ax - x0) * k - ax, y + dy, z]; });
    var hd = gsxPart().sdf("black", GSXS.cyl("x", HD[0], HD[1], M.rod[0], 0, HD[2], 0.3), 0.1, { lip: 1.3 }).out();
    hd.forEach(function (it) { it.geo.translate(-ax, -ay, -az); });
    return gsxByMat(g.concat(hd));
  });
}
// test hook (automated browsers only)
try { if (typeof window !== "undefined" && typeof navigator !== "undefined" && navigator.webdriver) window.__gsxBgFr = { FR: GSX_BGFR, frame: gsxBgFrame, sdf: gsxBgFrSdf, body: gsxBgFrBody, trigger: gsxBgTrigger, takedown: gsxBgTakedown, stop: gsxBgStop, release: gsxBgRelease, pins: gsxBgPins, pad: gsxBgPad, tang: gsxBgTang, rim: gsxBgRim, tag: gsxBgFrTag, faceZ: gsxBgFaceZ, thumb: gsxBgThumb, safSteel: gsxBgSafSteel }; } catch (e) {}
