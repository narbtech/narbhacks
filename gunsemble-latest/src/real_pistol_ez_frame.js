// Gunsemble photoreal pass: S&W's M&P Shield EZ frame, both catalog models, drawn at true size from S&W's
// photographs of item 12437 (right, left, top, top-rear and three-quarter views). Heights and lengths are read on the
// two side photographs with their nose-down turn taken out (GSX_EZ in real_pistol_ez.js has the coordinates: x from
// the slide's rear-face foot, y from the bore), widths on the top one. Drawn: the frame with its beavertail over the
// grip safety, the three stipple fields S&W's two long grooves part, the smooth plate S&W's logo sits on (nothing is
// drawn in it), the rim at the foot and the heel behind the base pad; the trigger guard; the upper frame standing
// 0.85 mm proud of the slide each side, the dust cover narrower, with its two panels (the right one S&W's code plate,
// drawn plain) and the three-slot rail; the grip safety as its own part; the curved trigger with the rings on its left
// face; the slide stop with its red mark, the take-down lever and the head of its shaft, the reversible magazine
// release, the pins; the magazine turned to S&W's grip angle in S&W's well under S&W's base pad. No logo, maker's
// name, warning text, serial or code is drawn.
var GSX_EZFR = {
  cals: { 9: 1, 380: 1 }, top: -10.15, F: 163.6, hwU: 13.1, hwD: 11.7, hwG: 13.1, hwT: 6.4,
  // the side outline (both photographs' cut-out outlines; the grip safety's place included, cut out below; the dust
  // cover's front where its stipple meets the slide's chin in both photographs: upright down to 14.5 mm under the bore,
  // then curving back to the rail)
  out: [[163.6, -10.15, "c"], [0.62, -10.15, "c"], [0.2, -12.18], [-0.5, -12.8], [-3.1, -13.5], [-3.9, -14.0], [-4.3, -14.4], [-4.6, -15.4], [-4.6, -16.5], [-4.3, -17.5], [-3.5, -18.6], [-2.0, -19.1],
    [0.3, -19.2], [1.7, -19.5], [5.8, -21.1], [7.8, -22.2], [9.1, -23.3], [10.7, -25.0], [12.3, -27.2], [13.4, -27.9], [14.0, -28.4, "c"], [13.9, -28.6, "c"], [10.6, -28.4], [10.0, -28.5], [8.7, -29.2],
    [8.1, -30.3], [8.1, -31.4], [9.3, -34.0], [9.9, -36.2], [10.3, -40.9], [9.7, -44.9], [8.8, -49.0], [7.0, -62.3], [5.9, -74.4], [6.4, -75.2, "c"], [5.0, -76.2, "c"], [4.9, -77.5], [3.9, -82.2],
    [3.4, -86.4], [2.9, -88.7], [2.5, -91.5], [2.2, -94.5], [1.6, -97.8], [2.3, -98.7, "c"], [2.3, -104.7], [2.9, -105.7], [4.2, -106.3], [8.3, -107.2], [9.5, -106.9], [9.8, -106.5], [10.2, -105.2],
    [11.0, -104.4], [12.2, -100.3, "c"], [51.2, -100.7, "c"], [50.6, -98.5], [50.8, -94.4], [51.5, -92.1], [52.9, -87.1], [54.5, -82.1], [55.8, -77.9], [57.1, -73.4], [58.1, -69.4], [59.5, -64.0],
    [60.9, -59.4], [61.7, -56.4], [63.5, -54.0], [66.2, -51.4], [68.6, -48.6], [69.6, -45.4], [68.5, -42.7], [68.1, -40.8], [68.0, -38.8], [68.3, -37.1], [68.7, -36.3], [70.1, -36.0], [70.8, -35.2],
    [70.8, -33.9], [70.4, -33.0], [70.8, -32.3], [70.8, -31.7], [71.2, -31.2, "c"], [72.4, -27.5, "c"], [99.4, -27.5], [101.6, -27.9], [103.8, -28.9], [105.6, -30.4], [107.0, -31.0], [112.0, -28.6],
    [116.0, -27.2], [120.2, -26.5, "c"], [158.5, -26.7, "c"], [160.5, -25.6], [160.9, -24.8], [161.2, -23.0], [161.15, -21.7], [161.25, -20.6], [161.6, -19.9], [162.0, -19.2], [162.45, -18.4],
    [162.75, -17.5], [163.05, -16.2], [163.35, -15.2], [163.55, -14.5], [163.6, -13.5]],
  // the trigger guard: its outer line (closed through the frame) and the opening
  gO: [[61.5, -57.4, "c"], [61.7, -56.3], [63.8, -54.0], [66.2, -52.5], [68.1, -52.0], [70.9, -52.2], [75.1, -53.8], [79.0, -54.3], [87.8, -53.5], [98.8, -53.5], [100.5, -53.2], [102.1, -52.6], [104.1, -51.5],
    [105.6, -50.4], [107.4, -47.9], [108.3, -45.9, "s"], [112.8, -31.8], [113.9, -30.0], [115.9, -28.0], [118.2, -26.8], [120.2, -26.4, "c"], [121.0, -23.0, "c"], [64.0, -23.0, "c"]],
  gI: [[72.4, -27.5, "c"], [99.4, -27.5], [101.6, -27.9], [103.8, -28.9], [105.6, -30.4], [106.6, -31.9], [107.3, -34.7], [107.2, -37.4, "s"], [104.9, -44.5], [104.0, -46.3], [102.6, -47.9], [101.2, -48.9],
    [99.8, -49.5], [98.2, -49.8, "s"], [87.1, -49.6], [77.9, -50.2], [76.1, -50.0], [74.4, -49.4], [72.2, -48.1], [70.9, -47.0], [69.6, -45.4], [68.5, -42.7], [68.1, -40.8], [68.0, -38.8], [68.3, -37.1],
    [68.7, -36.3], [70.1, -36.0], [70.8, -35.2], [70.8, -33.9], [70.4, -33.0], [70.8, -32.3], [70.8, -31.7], [71.2, -31.2, "c"]],
  // the tab under the slide's rear notch: its rear face's x at the frame's top and lean, its top, front, half width
  tab: [0.6, 0.27, -7.25, 4.0, 3.4],
  // the grip safety (both photographs, row by row): its head under the beavertail (the gap's line in front of it, by
  // height), the paddle below in the back strap 0.35 mm under the frame's surface (the seam along its side), its end
  gs: { head: [[-39.4, 16.5], [-38.4, 16.9], [-37.0, 16.95], [-35.5, 16.85], [-34.0, 16.7], [-33.0, 16.5], [-32.0, 16.25], [-31.0, 15.9], [-30.0, 15.3], [-28.55, 14.15]],
    seam: [[-75.2, 7.1], [-74.0, 7.5], [-72.0, 7.9], [-70.0, 8.2], [-67.0, 8.5], [-65.0, 8.8], [-63.0, 9.15], [-61.0, 9.7], [-59.0, 10.3], [-57.0, 10.95], [-55.0, 11.5], [-53.0, 12.1], [-51.0, 12.8],
      [-49.0, 13.4], [-47.0, 14.05], [-45.0, 14.7], [-43.0, 15.35], [-41.0, 15.9], [-40.0, 16.0], [-39.55, 16.1]],
    end: -75.65, rec: 0.35, gap: 0.3,
    // the frame's edge over the paddle, the tail under the seam, the part's box, the head's step, the stipple's rear limits
    top: [[-8, -27.4, 0], [8.0, -27.6, 0], [12.0, -28.05, 0], [13.6, -28.35, 0]], tail: [[7.1, -75.2, 0.8], 6.2], bx: [-5.0, 18.5, -27.5], hr: [-39.3, -39.9], hy: -39.5, sy: -76.4 },
  // the magazine well at S&W's 18 degrees: front and rear walls back from the grip line, half width, corners
  well: [-0.3, 32.3, 8.1, 2.5],
  // the stipple (row and column profiles of both photographs): the fields' top edges (rear -34.8, dipping into the S
  // groove, middle -35.8), the front field's top, the two grooves (bright bands with a sharp front edge), the middle
  // field's front edge above the second groove, the smooth rim at the foot, the plate S&W's logo stands on (plain)
  ftop: [[17.6, -37.2], [18.0, -36.0], [18.8, -35.2], [19.8, -34.8], [27.0, -34.8], [29.5, -35.6], [31.3, -37.4], [32.3, -38.6], [33.3, -37.6], [34.8, -36.3], [36.5, -35.8], [47.5, -35.8], [49.0, -36.6],
    [49.6, -37.5]], ftopF: -51.6,
  grooves: [
    { p: [[32.0, -38.0], [33.1, -40.0], [34.3, -42.0], [35.65, -44.0], [36.85, -46.0], [37.8, -48.0], [38.45, -50.0], [38.95, -52.0], [39.2, -54.0], [39.45, -56.0], [39.45, -58.0], [39.25, -60.0], [38.9, -62.0],
      [38.35, -64.0], [37.8, -66.0], [36.9, -68.0], [35.8, -70.0], [34.5, -72.0], [32.8, -74.0], [30.7, -76.0], [28.0, -78.0], [26.0, -79.25], [24.0, -80.25], [22.0, -81.0], [20.0, -81.65], [18.0, -82.5],
      [16.0, -83.75], [14.0, -85.35], [12.3, -87.5], [11.0, -90.0], [10.6, -92.5], [10.9, -95.2]], w: 0.7, d: 0.4 },
    { p: [[49.65, -51.6], [49.5, -54.0], [49.1, -56.0], [49.0, -58.0], [48.9, -60.0], [48.5, -62.0], [48.2, -64.0], [47.7, -66.0], [47.05, -68.0], [46.3, -70.0], [45.5, -72.0], [44.45, -74.0], [43.3, -76.0],
      [41.9, -78.0], [40.35, -80.0], [38.5, -82.0], [36.3, -84.0], [34.2, -86.0], [33.0, -88.0], [32.45, -90.0], [32.4, -92.0], [32.7, -94.0], [33.4, -96.5]], w: 0.7, d: 0.4 }
  ],
  mEdge: 49.4,
  rim: [[1.0, -94.9], [9.0, -95.0], [11.5, -97.0], [14.0, -98.2], [30.0, -98.4], [40.0, -98.7], [52.0, -99.0]],
  logo: [[13.8, -87.0, 2.0], [30.3, -88.2, 2.0], [30.3, -96.4, 2.0], [13.8, -95.3, 2.0]],
  // the slide stop's recess (left, open at the top); the take-down lever (left: its recess 0.55 mm round it) and the
  // round head below it; the two panels on the dust cover (both sides; the right one holds S&W's code plate, drawn
  // plain); the release's teardrop (both sides); the right head of the take-down shaft in its counterbore
  rStop: [[44.2, -9.0, 0], [66.8, -9.0, 0], [66.4, -12.0, 1.2], [63.6, -19.0, 1.2], [62.2, -20.6, 1.0], [52.0, -20.6, 1.0], [50.6, -19.0, 1.0], [48.6, -15.0, 1.5], [45.6, -11.2, 1.2]],
  lever: [[81.1, -10.95, 0.3], [101.4, -10.95, 1.0], [102.4, -11.9, 0.6], [102.4, -14.7, 0.6], [100.6, -16.3, 0.8], [100.2, -18.5, 0.6], [99.6, -20.6, 1.2], [97.5, -21.4, 1.0], [95.6, -21.3, 0.8],
    [94.0, -20.1, 0.6], [93.0, -19.8, 0.3], [80.1, -19.8, 0.5]],
  hub: [89.4, -21.1, 2.3, 2.75],
  p1: [[126.5, -12.0, 0.9], [135.2, -12.0, 0.9], [134.6, -17.9, 0.9], [125.9, -17.9, 0.9]],
  p2: [[137.15, -13.2, 1.2], [150.35, -13.2, 1.2], [150.0, -17.6, 1.2], [136.6, -17.6, 1.2]],
  // the dust cover's front walls bevelled, carrying the slide's nose bevel down to the rail's groove (both side
  // photographs: the crease's dark line; taken in as the slide's, so the walls' fronts, where the photographs' stipple
  // meets the slide's chin, stay 0.7-1.9 mm thick)
  bev: { pts: [[158.7, -9.0], [158.65, -11.75], [158.6, -12.5], [156.2, -18.5], [154.6, -22.5]], k: 0.92, y0: -22.3, y1: -9.0 },
  td: [[53.0, -44.8, 0.5], [56.6, -42.6, 2.0], [61.2, -41.8, 3.0], [66.0, -43.2, 3.0], [67.0, -47.0, 3.0], [65.2, -50.6, 3.0], [61.0, -51.2, 3.0], [56.8, -49.0, 2.0]],
  tdHead: [97.2, -17.9, 3.85, 3.0],
  // the rail's three slots and the groove along each side above them
  slots: [[128.8, 132.5], [138.7, 142.3], [148.7, 151.9]], slotTop: -23.9, rg: [-22.3, -20.1, 1.1, 121.0],
  // the 8-round magazine's base pad (outline from both photographs), and where the magazine is cut off
  pad: [[13.1, -100.5, 0.2], [11.7, -106.4, 0.3], [11.7, -107.2, 0.4], [12.4, -107.8, 0.5], [44.1, -110.5, 1.5], [49.6, -110.4, 0.8], [51.8, -109.7, 0.5], [52.0, -109.3, 0.3], [51.6, -103.9, 0.4],
    [51.2, -103.4, 0.3], [49.9, -102.7, 0.3], [50.9, -102.2, 0.3], [51.3, -101.6, 0.3], [51.2, -100.7, 0.2]], padW: 11.6,
  flat: [[13.0, -100.2], [51.0, -100.6]],
  // the platform's magazine turned from its 20 degrees to S&W's 18 about piv, then moved by d
  mag: { rot: 2, piv: [63.8, -38], d: [2.8, 0], foot: [13.6, 49.8, 7.2] },
  // the magazine's front line (18 degrees through this point), the foot's line, where the width and the edges' rounding
  // narrow to the dust cover's, the front strap's line for the grip's rounding, the channels and notches cut in the top,
  // the stipple's limits, the slide stop's thumb piece, ridges and red bar, the take-down lever's ridges and the line on
  // its shaft's head
  ml: [46.2, -100], foot: [[12.2, -100.3], [51.3, -100.7]], wT: [104, 114], rT: [108, 118], fx: [51.0, 0.27], bx: 6.0,
  ch: [1.6, 118, -20.6, 7.8], rsp: [100, -18.6, 4.7], chinN: [159.6, -22.2, 5.3], tsl: [70.9, 90.0, -40.0, -17.6, 3.6], tx: [-34.6, -99.5, 17.6],
  stop: { th: [[53.7, -11.8, 0.8], [64.3, -11.8, 0.8], [63.5, -19.5, 1.0], [53.9, -19.6, 1.0]], zo: 15.2, rid: [-12.4, -19.0, 0.7, 54.6, 63.2, 0.11],
    red: [[53.6, -10.25, 0.9], [65.4, -10.25, 0.2], [65.4, -13.8, 0.4], [64.4, -13.8, 0.2], [64.4, -12.0, 0], [53.6, -12.0, 0.9]] },
  tdr: [-11.45, -19.5, 0.75, 81.1, -10.95, 0.113, 0.45, 93.7, 0.21], tdA: 53.5
};
// S&W's M&P380 Shield EZ (SKU 180023): its own frame, read the same way on S&W's photographs of it (the 9mm's traced
// lines moved onto them and checked against each edge). Its grip sits about 4 mm further back under the same slide
// line, its magazine and base pad 4 mm shorter, its trigger guard 3.5 mm further back, its rail 0.9 mm lower; along
// the dust cover an open gap shows light under the slide. Only what differs from the 9mm's table is here.
var GSX_EZFR3 = {
  F: 160.4, bev: null, hwU: 13.35, hwD: 11.3, hwG: 13.25,
  out: [[160.4, -10.15, "c"], [0.34, -10.15, "c"], [-0.07, -12.08], [-0.68, -12.67], [-3.17, -13.34], [-3.97, -13.89], [-4.35, -14.34], [-4.67, -15.32], [-4.66, -16.4], [-4.27, -17.37], [-3.37, -18.45], [-1.84, -18.91], [0.58, -19.05], [1.92, -19.26], [5.17, -20.27], [8.05, -22.23], [9.44, -23.36], [10.4, -24.3], [11.59, -25.75], [12.38, -26.92], [12.78, -27.66, "c"], [12.77, -27.67, "c"], [8.34, -27.02], [7.67, -26.92], [6.37, -27.41], [5.88, -28.42], [5.96, -29.4], [7.09, -31.79], [7.57, -33.76], [7.77, -38.26], [6.53, -43.7], [4.76, -51.56], [2.86, -64.34], [2.0, -75.16], [2.18, -76.13, "c"], [1.11, -76.92, "c"], [0.81, -78.23], [-0.15, -83.25], [-1.02, -87.34], [-1.32, -90.36], [-1.88, -92.75], [-2.59, -95.74], [-2.81, -98.73], [-2.28, -99.54, "c"], [-2.17, -105.0], [-1.72, -106.89], [-0.6, -107.48], [6.72, -108.78], [9.2, -108.8], [9.55, -108.37], [9.99, -107.03], [11.36, -106.48], [11.86, -102.49, "c"], [47.46, -101.81, "c"], [46.62, -99.22], [46.99, -94.81], [47.53, -92.32], [49.01, -87.11], [50.6, -82.22], [51.83, -78.27], [52.79, -74.87], [53.83, -71.05], [55.67, -63.87], [56.73, -60.47], [57.96, -57.43], [60.34, -54.48], [63.83, -52.41], [64.76, -48.37], [65.96, -44.55], [65.04, -42.69], [64.55, -40.93], [64.5, -39.07], [64.85, -37.16], [65.12, -36.39], [65.53, -35.41], [65.71, -35.05], [65.98, -34.53], [66.4, -33.8], [67.46, -32.33], [68.51, -31.26], [69.57, -30.49, "c"], [68.79, -27.23, "c"], [95.92, -28.24], [97.95, -28.5], [100.09, -29.42], [102.17, -31.18], [103.68, -31.99], [108.62, -29.36], [112.72, -28.68], [117.08, -27.39, "c"], [155.59, -27.92, "c"], [157.5, -26.65], [158.05, -25.0], [158.5, -23.4], [159.0, -22.2, "c"], [160.4, -12.3]],
  gO: [[57.39, -58.53, "c"], [57.97, -57.3], [60.49, -54.33], [63.29, -52.6], [65.93, -51.9], [69.12, -52.05], [73.27, -53.18], [81.33, -54.17], [83.14, -54.17], [95.07, -54.31], [96.96, -53.94], [98.75, -53.3], [100.85, -52.15], [102.34, -50.94], [104.17, -48.54], [105.07, -46.51, "s"], [109.51, -32.72], [110.59, -30.79], [112.44, -28.89], [114.86, -27.69], [117.12, -27.41, "c"], [117.9, -23.78, "c"], [60.09, -23.7, "c"]],
  gI: [[68.79, -27.23, "c"], [95.92, -28.24], [97.95, -28.5], [100.09, -29.42], [102.18, -31.18], [103.22, -32.88], [103.99, -35.58], [103.86, -38.08, "s"], [101.6, -45.16], [100.8, -47.08], [99.36, -48.75], [97.77, -49.8], [96.21, -50.36], [94.67, -50.53, "s"], [84.94, -50.46], [77.23, -50.15], [74.29, -49.62], [72.46, -49.09], [70.01, -45.54], [66.43, -45.18], [65.84, -44.36], [65.04, -42.69], [64.55, -40.93], [64.5, -39.07], [64.85, -37.16], [65.12, -36.39], [65.53, -35.41], [65.71, -35.05], [65.98, -34.53], [66.4, -33.8], [67.46, -32.33], [68.51, -31.26], [69.57, -30.49, "c"]],
  gs: { head: [[-38.78, 14.74], [-37.58, 15.23], [-36.13, 15.44], [-34.56, 15.46], [-33.07, 15.31], [-32.16, 15.07], [-31.18, 14.76], [-30.11, 14.37], [-29.05, 13.75], [-27.69, 13.16]],
    seam: [[-76.3, 2.6], [-75.0, 2.85], [-73.5, 3.2], [-70.69, 3.76], [-67.59, 4.55], [-64.78, 5.27], [-63.03, 5.84], [-61.33, 6.43], [-59.43, 6.99], [-57.19, 7.79], [-54.98, 8.6], [-52.48, 9.45], [-50.42, 10.17], [-46.95, 11.46], [-45.27, 12.12], [-43.71, 12.79], [-40.5, 14.0], [-39.28, 14.15], [-38.91, 14.52]],
    end: -76.8, rec: 0.35, gap: 0.3, top: [[-9.42, -26.56, 0], [5.95, -26.1, 0], [10.54, -26.84, 0], [12.46, -27.5, 0]], tail: [[2.6, -76.3, 0.8], 1.7], bx: [-9.0, 18.5, -25.9], hr: [-38.68, -39.28], hy: -38.88, sy: -77.55 },
  well: [-0.3, 28.1, 8.1, 2.5],
  ftop: [[15.55, -36.07], [17.16, -35.91], [17.8, -35.74], [18.91, -34.85], [24.54, -37.78], [24.48, -37.87], [24.91, -38.25], [26.85, -39.06], [28.3, -37.9], [29.7, -36.84], [31.43, -35.41], [42.75, -35.63], [44.94, -36.05], [45.96, -36.7]], ftopF: -51.7,
  grooves: [{ p: [[26.35, -37.93], [27.66, -39.18], [28.51, -40.26], [29.53, -42.03], [31.73, -45.95], [32.36, -47.21], [32.83, -48.01], [33.91, -50.68], [34.37, -54.08], [34.96, -56.33], [34.82, -57.79], [34.93, -59.49], [34.5, -62.78], [33.48, -65.56], [32.75, -67.23], [32.56, -67.59], [31.88, -69.16], [30.55, -71.83], [27.75, -74.99], [25.74, -76.95], [23.31, -78.96], [21.11, -79.96], [19.23, -80.97], [17.24, -81.84], [15.49, -82.45], [14.08, -82.98], [10.94, -84.77], [9.45, -86.2], [7.9, -88.49], [6.65, -90.31], [5.48, -93.37], [5.65, -96.6]], w: 0.7, d: 0.4 },
    { p: [[46.4, -51.7], [46.1, -54.0], [45.7, -55.9], [45.2, -58.1], [44.58, -60.0], [44.57, -60.71], [44.06, -63.15], [43.7, -66.3], [42.62, -68.88], [41.65, -71.48], [40.64, -73.47], [39.56, -75.42], [38.94, -76.43], [37.28, -78.97], [35.29, -81.38], [33.32, -83.46], [31.47, -85.02], [29.64, -86.66], [28.55, -88.69], [27.69, -90.86], [27.68, -92.88], [28.18, -94.94], [29.24, -97.41]], w: 0.7, d: 0.4 }],
  mEdge: 46.8,
  rim: [[-3.56, -94.85], [4.79, -95.04], [6.87, -97.76], [10.12, -98.63], [25.76, -99.71], [35.3, -100.51], [48.11, -101.28]],
  logo: [[10.0, -88.2, 2.0], [25.8, -89.0, 2.0], [25.8, -96.5, 2.0], [10.0, -96.0, 2.0]],
  // the left side's controls traced on S&W's left photograph, put on the right one's coordinates (x = 0.996 x - 0.37,
  // y + 0.15: the pins through the frame then meet on both)
  lever: [[84.3, -11.1, 0.3], [104.8, -11.1, 1.0], [105.5, -11.8, 0.6], [105.5, -14.3, 0.8], [103.7, -16.3, 0.8], [103.2, -18.3, 0.6], [102.7, -19.4, 0.6], [98.2, -19.6, 0.6], [96.4, -19.6, 0.4], [89.8, -19.4, 0.3], [82.8, -19.35, 0.5]],
  hub: [92.0, -21.0, 2.25, 2.7],
  rStop: [[45.0, -9.0, 0], [62.5, -9.0, 0], [62.2, -12.0, 0.8], [62.1, -18.0, 1.6], [60.4, -19.6, 1.2], [47.2, -19.6, 1.2], [45.5, -18.0, 1.6], [45.4, -12.0, 0.8]],
  stop: { th: [[50.4, -10.1, 0.6], [59.9, -10.1, 0.6], [59.9, -18.05, 1.0], [50.45, -18.05, 1.0]], zo: 15.9, rid: [-11.35, -17.6, 0.67, 51.0, 59.4, 0],
    red: [[58.05, -10.1, 0.2], [62.75, -10.1, 0.2], [62.75, -10.85, 0.2], [61.55, -10.85, 0], [61.55, -12.5, 0.2], [60.95, -12.5, 0.2], [60.95, -10.85, 0], [58.05, -10.85, 0.2]] },
  p1: [[123.3, -12.6, 0.9], [131.9, -12.6, 0.9], [131.4, -19.0, 0.9], [122.6, -19.0, 0.9]],
  p2: [[133.6, -13.6, 1.2], [147.6, -13.6, 1.2], [147.4, -18.9, 1.2], [132.9, -18.9, 1.2]],
  td: [[48.96, -45.19, 0.5], [52.16, -42.62, 2], [57.13, -42.7, 3], [61.69, -44.04, 3], [62.54, -47.09, 3], [61.17, -50.94, 3], [56.99, -51.85, 3], [52.42, -49.58, 2]],
  tdHead: [99.67, -18.17, 3.85, 3.0],
  slots: [[125.0, 130.2, -24.5], [135.2, 140.0, -24.7], [145.3, 150.0, -24.9]], slotTop: -24.7, rg: [-23.2, -21.0, 1.1, 117.9],
  pad: [[13.13, -102.41, 0.2], [11.48, -108.25, 0.3], [11.48, -108.93, 0.4], [12.25, -109.45, 0.5], [38.56, -111.31, 1.5], [43.86, -111.19, 0.8], [46.3, -110.38, 0.5], [46.55, -109.92, 0.3], [47.54, -104.89, 0.4], [47.49, -104.63, 0.3], [46.27, -103.98, 0.3], [47.31, -103.51, 0.3], [47.68, -102.87, 0.3], [47.46, -101.81, 0.2]],
  flat: [[12.99, -102.08], [47.24, -101.68]],
  mag: { rot: 2, piv: [63.8, -38], d: [-1.2, 0], foot: [13.4, 45.5, 7.2] },
  ml: [41.84, -101.04], foot: [[11.86, -102.49], [47.46, -101.81]], wT: [102, 112], rT: [106, 116], fx: [46.9, 0.268], bx: 2.0,
  chinN: [158.4, -22.5, 5.3], tsl: [69.0, 92.7, -40.0, -17.6, 3.6], tx: [-34.6, -100.8, 15.5],
  tdr: [-11.85, -18.4, 0.62, 84.34, -11.1, -0.186, 0.45, 95.75, 0.2],
  // the gap's floor along the dust cover (S&W's cut-out is open from 110 to 155.6 mm)
  dcGap: { p: [[110.0, -11.5], [114.0, -11.6], [126.5, -11.6], [132.5, -11.7], [140.5, -11.8], [150.0, -11.85], [151.0, -12.0], [153.0, -12.1], [155.6, -12.3]], lo: -12.5 },
  T: { body: [[69.6, -24.0], [69.6, -28.8], [70.19, -29.61], [73.23, -31.39], [74.85, -32.15], [75.18, -32.53], [73.78, -37.78], [73.83, -40.54], [74.26, -42.5], [75.13, -44.49], [76.38, -46.31], [78.23, -48.31], [80.01, -49.57], [82.2, -50.01, 0.3], [83.5, -49.58, 0.3], [83.77, -49.11, 0.3], [83.71, -48.6, 0.3], [81.14, -46.38], [79.85, -44.6], [79.19, -42.97], [78.85, -40.94], [78.93, -38.71], [79.57, -36.51], [85.5, -28.3], [85.5, -24.0]], rings: [], w: 3.2 },
  R: { btn: [57.55, -47.25, 4.75, 4.25], tab: [[49.3, -45.2, 0.4], [51.3, -43.75, 0.3], [53.6, -43.6, 0.3], [53.6, -47.4, 0], [51.6, -47.7, 0.3], [50.0, -46.6, 0.4]], scr: null },
  P: [[8.23, -15.43, 1.0, "roll", 1.6], [7.57, -72.43, 1.0, "roll", 1.6], [92.0, -21.0, 1.2, "head", 0]]
};
// the table for the build in hand: gsxEzCal (real_pistol_ez.js) is set by each entry (frame, parts, post hook)
var GSX_EZFR3M = null;
function gsxEzQ() { if (gsxEzCal !== 380 || typeof GSX_EZFR3 === "undefined") return GSX_EZFR; return GSX_EZFR3M || (GSX_EZFR3M = Object.assign({}, GSX_EZFR, GSX_EZFR3)); }
// the grip coordinates: e back from the magazine's front line (18 degrees, through (46.2, -100))
function gsxEzE(x, y) { var L = gsxEzQ().ml; return -(x - L[0]) * 0.9511 + (y - L[1]) * 0.309; }
function gsxEzSmax(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; }
// whether a build gets S&W's frame: a Shield EZ on its factory frame with no magwell or base plate of another make
function gsxEzFrTag(t) {
  var id = t && t.firearmId;
  if (!id || !GSX_EZ.ids[id]) return "";
  try { var f = pT(t); if (!f || !/^pf-fr-slim/.test(f.id)) return ""; } catch (e) { return ""; }
  if (!GSX_EZFR.cals[GSX_EZ.ids[id]]) return "";
  var pk = t.picks || {};
  return pk.baseplate || pk.magwell ? "" : "ez" + GSX_EZ.ids[id] + "/";
}
// the grip safety's outline on the side (the gap's centre line): head, paddle, end; behind it everything back to the
// back strap
var gsxEzGsR = {};
function gsxEzGsShape() {
  if (gsxEzGsR[gsxEzCal]) return gsxEzGsR[gsxEzCal];
  var G = gsxEzQ().gs, n = G.head.length, pts = G.top.map(function (p) { return p.slice(); });
  G.head.slice().reverse().forEach(function (p, i) { pts.push([p[1], p[0], i === 0 ? 0.3 : (i === n - 2 ? 0.5 : (i === n - 1 ? 0.3 : 0))]); });
  G.seam.slice().reverse().forEach(function (p, i) { pts.push([p[1], p[0], i === 0 ? 0.2 : 0]); });
  pts.push(G.tail[0].slice(), [G.tail[1], G.end, 0], [-8, G.end, 0]);
  // the duplicate seam end (-75.2) from the table is dropped
  var q2 = []; pts.forEach(function (p) { var l = q2[q2.length - 1]; if (!l || Math.abs(l[0] - p[0]) + Math.abs(l[1] - p[1]) > 0.05) q2.push(p); });
  gsxEzGsR[gsxEzCal] = gsxShape(q2, 0, 0.2);
  return gsxEzGsR[gsxEzCal];
}
// the frame's body: the side outline extruded to its widths with its edges rounded
function gsxEzBody() {
  var Q = gsxEzQ(), S = GSXS;
  var SH = S.shape(gsxCurve(Q.out, true, 0.4), 0.25), foot = gsxSpLin(Q.foot);
  // widths: the upper frame (0.85 mm proud of the slide each side), its rear rounded in plan, narrowing to the dust
  // cover; the grip
  var wf = function (x, y) {
    var w = Q.hwU - (Q.hwU - Q.hwD) * gsxSs(Q.wT[0], Q.wT[1], x);
    if (x < 3) w -= 0.55 * (3 - x);
    var g = gsxSm((-31 - y) / 9);
    return g <= 0 ? w : w + (Q.hwG - w) * g;
  };
  var rf = function (x, y) {
    var rLow = 3.0 + (2.2 - 3.0) * gsxSs(Q.rT[0], Q.rT[1], x);
    var rU = 0.6 + (rLow - 0.6) * gsxSs(-13.5, -19, y);
    if (x < 6) rU = Math.max(rU, 3.0 * gsxSm((6 - x) / 6));
    var g = gsxSm((-31 - y) / 9);
    if (g <= 0) return rU;
    // the grip: rounder toward the back strap, the foot's edge tighter
    var fx = Q.fx[0] + (y + 100) * Q.fx[1], bx = Q.bx, fr = Math.min(1, Math.max(0, (fx - x) / Math.max(8, fx - bx)));
    var rg = 4.2 + (6.2 - 4.2) * gsxSm(fr), dB = y - foot(x);
    if (dB < 6) rg = Math.min(rg, 1.4 + (rg - 1.4) * gsxSm((dB - 0.5) / 5.5));
    return rU + (rg - rU) * g;
  };
  return S.extrude(SH, wf, rf);
}
function gsxEzFrame(t) {
  gsxEzCal = /^ez380/.test((t && t.gk) || "") ? 380 : 9;
  var Q = gsxEzQ(), S = GSXS, c = Q.top, F = Q.F;
  var rim = gsxSpLin(Q.rim);
  var guard = S.extrude(S.shape([gsxCurve(Q.gO, true, 0.4), gsxCurve(Q.gI, true, 0.4)], 0.25), Q.hwT, 2.2);
  var frame = S.blend(1.0, gsxEzBody(), guard);
  // ---- cuts
  var cuts = [], W = Q.well;
  cuts.push({ f: function (x, y, z) {
    var e = gsxEzE(x, y), de2 = Math.max(W[0] - e, e - W[1]) + W[3], dz = Math.abs(z) - W[2] + W[3], oe = Math.max(de2, 0), oz = Math.max(dz, 0);
    return Math.sqrt(oe * oe + oz * oz) + Math.min(Math.max(de2, dz), 0) - W[3];
  }, b: [-6, -112, -W[2] - 2, 82, c + 6, W[2] + 2] });
  // the channel the slide's internals run in, the one for the recoil spring, the notch for the slide's chin, the slot
  // the trigger hangs through
  var CH = Q.ch, RS = Q.rsp, CN = Q.chinN, TS = Q.tsl;
  cuts.push(S.box(CH[0], CH[1], CH[2], c + 6, -CH[3], CH[3], 0.6), S.box(RS[0], F + 6, RS[1], c + 6, -RS[2], RS[2], 0.6), S.box(CN[0], F + 6, CN[1], c + 6, -CN[2], CN[2], 0.5));
  cuts.push(S.box(TS[0], TS[1], TS[2], TS[3], -TS[4], TS[4], 0.5));
  // recesses: rec(points, side, depth, rounding, the surface's half width there); grow(shape, by)
  var grow = function (sh, g) { return { d: function (x, y) { return sh.d(x, y) - g; }, b: [sh.b[0] - g - 0.1, sh.b[1] - g - 0.1, sh.b[2] + g + 0.1, sh.b[3] + g + 0.1] }; };
  var recS = function (sh, side, d, rd, w) { return S.extrude(sh, 3, rd || 0.5, side * (w + 3 - d)); };
  var rec = function (pts, side, d, rd, w) { return recS(gsxShape(pts, 0, 0.2), side, d, rd, w); };
  cuts.push(rec(Q.rStop, -1, 1.3, 0.5, Q.hwU), recS(grow(gsxShape(Q.lever, 0, 0.2), 0.55), -1, 1.1, 0.4, Q.hwU));
  var hb = Q.hub; cuts.push(S.cyl("z", -(Q.hwU + 2), -(Q.hwU - 0.9), hb[0], hb[1], hb[3], 0.3));
  [1, -1].forEach(function (s) {
    cuts.push(rec(Q.p1, s, s > 0 ? 0.5 : 0.6, 0.3, Q.hwD), rec(Q.p2, s, 0.6, 0.3, Q.hwD), rec(Q.td, s, 1.1, 0.4, Q.hwG));
    // the rail's groove along the side
    var R = Q.rg;
    cuts.push(S.box(R[3], F + 2, R[0], R[1], s > 0 ? Q.hwD - R[2] : -Q.hwD - 3, s > 0 ? Q.hwD + 3 : -Q.hwD + R[2], 0.35));
  });
  var th = Q.tdHead; cuts.push(S.cyl("z", Q.hwU - 0.8, Q.hwU + 2, th[0], th[1], th[2], 0.3));
  Q.slots.forEach(function (sl) { cuts.push(S.box(sl[0], sl[1], -32, sl.length > 2 ? sl[2] : Q.slotTop, -16, 16, 0.25)); });
  // the .380's open gap under the slide along the dust cover: the top cut down to the gap's floor (S&W's photographs
  // show light through it)
  if (Q.dcGap) { var DG = Q.dcGap, gl = gsxSpLin(DG.p); cuts.push({ f: function (x, y, z) { return Math.max(DG.p[0][0] - x, x - DG.p[DG.p.length - 1][0], gl(x) - y); }, b: [DG.p[0][0] - 1, DG.lo - 1, -20, DG.p[DG.p.length - 1][0] + 1, c + 6, 20] }); }
  // the pins' holes
  (Q.P || GSX_EZP).forEach(function (n) { cuts.push(S.cyl("z", -20, 20, n[0], n[1], n[2] + 0.05)); });
  frame = S.sub.apply(null, [frame, 0.35].concat(cuts));
  // the dust cover's bevelled front walls (their own, softer cut: the walls' thin fronts meshed ragged under the 0.35 one)
  if (Q.bev) frame = S.sub(frame, 0.6, gsxEzBev(Q.bev, Q.hwD, F + 1));
  // the tab that rises into the slide's rear notch (after the channel's cut, which would take its front)
  var TB = Q.tab;
  frame = S.blend(0.3, frame, { f: function (x, y, z) { return Math.max(TB[0] + (y - c) * TB[1] - x, x - TB[3], y - TB[2], Math.abs(z) - TB[4], c - 1.0 - y); }, b: [-0.5, c - 1.5, -TB[4] - 0.5, TB[3] + 0.5, TB[2] + 0.5, TB[4] + 0.5] });
  // the grip safety's place, cut out with the gap round it (the part itself: gsxEzGripSafety)
  var GR = gsxEzGsShape(), g2 = Q.gs.gap / 2;
  frame = S.sub(frame, 0.15, { f: function (x, y, z) { return GR.d(x, y) - g2; }, b: [GR.b[0] - 1, GR.b[1] - 1, -16, GR.b[2] + 1, GR.b[3] + 1, 16] });
  // the grooves along their lines and the logo's plate sunk 0.3 mm
  var fr0 = frame, bands = Q.grooves.map(function (g) { return gsxMpBand(g.p, g.w); });
  var gc = bands.map(function (Bd, i) { var dd = Q.grooves[i].d; return { f: function (x, y, z) { return Math.max(Bd.d(x, y), -dd - fr0.f(x, y, z)); }, b: [Bd.b[0] - 1, Bd.b[1] - 1, -20, Bd.b[2] + 1, Bd.b[3] + 1, 20] }; });
  var LB = gsxShape(Q.logo, 0, 0.2);
  gc.push({ f: function (x, y, z) { return Math.max(LB.d(x, y), -0.3 - fr0.f(x, y, z)); }, b: [LB.b[0] - 1, LB.b[1] - 1, -20, LB.b[2] + 1, LB.b[3] + 1, 20] });
  frame = S.sub.apply(null, [frame, 0.2].concat(gc));
  // ---- S&W's stipple: under the fields' top edges, in front of the grip safety, off the grooves, the logo's plate
  // and the rim
  var ftop = gsxSpLin(Q.ftop), hd = gsxSpLin(Q.gs.head), sm = gsxSpLin(Q.gs.seam);
  var GS = Q.gs, TX = Q.tx, smE = sm(GS.tail[0][1]) + 1.3;
  var rearX = function (y) { if (y > GS.hy) return hd(y) + 0.7; if (y > GS.end) return sm(y) + 1.3; if (y > GS.sy) return smE; return -99; };
  var tex = function (x, y, z) {
    if (y > TX[0] || y < TX[1]) return null;
    var lim = x > Q.mEdge ? Q.ftopF : ftop(Math.max(TX[2], x));
    var m = Math.min(lim - y, y - rim(x) - 0.2, x - rearX(y));
    if (m <= 0) return null;
    for (var i = 0; i < bands.length; i++) m = Math.min(m, bands[i].d(x, y) - 0.15);
    m = Math.min(m, LB.d(x, y) - 0.45);
    if (m <= 0) return null;
    return [1, 0, 0.95, Math.min(1, m / 0.7)];
  };
  return gsxPart().sdf("frame", frame, 0.55, { lip: 1.3, tex: tex }).out();
}
// the grip safety: the frame's own surface behind the gap, its head standing proud of the paddle below, which lies
// 0.35 mm under the frame's surface in the back strap
function gsxEzGripSafety() {
  var Q = gsxEzQ(), G = Q.gs, body = gsxEzBody(), GR = gsxEzGsShape(), g2 = G.gap / 2;
  var gs = { f: function (x, y, z) {
    return gsxEzSmax(body.f(x, y, z) + G.rec * gsxSs(G.hr[0], G.hr[1], y), GR.d(x, y) + g2, 0.5);
  }, b: [G.bx[0], G.end - 1, -14, G.bx[1], G.bx[2], 14] };
  return gsxPart().sdf("frame", gs, 0.3, { lip: 1.3 }).out();
}
// the curved trigger (both photographs' outlines): its upper body in the frame's slot, the blade curving down to its
// tip; on its left face the two rings S&W's left photograph shows
var GSX_EZT = {
  body: [[71.6, -24.0], [71.6, -28.8], [71.4, -31.0], [73.5, -32.2], [75.2, -32.6], [75.4, -32.9], [75.0, -35.6], [75.2, -38.7], [75.8, -41.1], [76.8, -43.3], [78.1, -45.1], [80.3, -47.2], [82.6, -48.7],
    [84.3, -49.2, 0.3], [85.2, -48.7, 0.3], [85.5, -48.3, 0.3], [85.5, -47.8, 0.3], [83.4, -45.8], [81.6, -43.4], [80.6, -41.1], [80.2, -38.7], [80.3, -35.8], [81.3, -32.2], [82.4, -29.9], [82.6, -27.5], [82.8, -24.0]],
  rings: [[78.4, -31.0, 2.1], [77.6, -26.5, 1.5]],
  w: 3.2
};
function gsxEzTrigger() {
  var T = gsxEzQ().T || GSX_EZT, w = T.w, S = GSXS;
  var body = S.extrude(gsxShape(T.body, 0, 0.12), w, 0.9);
  var cuts = T.rings.map(function (C) { return { f: function (x, y, z) { var d = Math.hypot(x - C[0], y - C[1]); return Math.max(Math.abs(d - C[2]) - 0.16, w - 0.25 + z); }, b: [C[0] - C[2] - 1, C[1] - C[2] - 1, -w - 1, C[0] + C[2] + 1, C[1] + C[2] + 1, 0] }; });
  if (cuts.length) body = S.sub.apply(null, [body, 0.1].concat(cuts));
  return gsxPart().sdf("polymer", body, 0.14, { lip: 1.3 }).out();
}
// the slide stop on the left (top photograph: its thumb piece 2.4 mm proud of the frame): the thumb piece, ridged, in
// the recess; above it, under the slide, the lever's upper bar, red on its face
function gsxEzStop() {
  var Q = gsxEzQ(), ST = Q.stop, RD = ST.rid, b = new U(), w = Q.hwU, zo = ST.zo, y, i = 0;
  b.add("black", q(N(ST.th, 0.4), -zo, -(w - 1.2), 0.5, 2));
  for (y = RD[0]; y > RD[1]; y -= RD[2], i++) { var x1 = RD[4] - (y - RD[0]) * RD[5]; b.add("black", z(RD[3], x1, y - 0.2, y + 0.2, -(zo + 0.3), -(zo - 0.2), 0.1)); }
  b.add("gsxRedPaint", q(N(ST.red, 0.2), -(w + 0.1), -(w - 1.0), 0.2, 1));
  return b.build();
}
// the take-down lever on the left, flush with the frame: ridged at its rear, its front smooth with the notch S&W's
// photographs show; the round head below it; on the right the steel head of the shaft in its counterbore, the line
// across it
function gsxEzTakedown() {
  var Q = gsxEzQ(), TR = Q.tdr, b = new U(), w = Q.hwU, y, i = 0;
  b.add("black", q(N(Q.lever, 0), -(w - 0.05), -(w - 1.0), 0.35, 2));
  for (y = TR[0]; y > TR[1]; y -= TR[2], i++) { var x0 = TR[3] - (y - TR[4]) * TR[5] + TR[6], x1 = TR[7] + (y - TR[0]) * TR[8]; b.add("black", z(x0, x1, y - 0.16, y + 0.16, -(w + 0.08), -(w - 0.2), 0.06)); }
  var hb = Q.hub; b.add("black", gsxTurnZ([[-(w - 0.15), 0], [-(w - 0.15), hb[2] - 0.4], [-(w - 0.35), hb[2]], [-(w - 0.9), hb[2]], [-(w - 0.9), 0]], hb[0], hb[1], 28));
  var th = Q.tdHead, r = th[3];
  b.add("steel", gsxTurnZ([[w - 0.8, 0], [w - 0.8, r], [w - 0.25, r], [w - 0.05, r - 0.25], [w - 0.05, 0]], th[0], th[1], 40));
  var ca = Math.cos(Q.tdA * Math.PI / 180), sa = Math.sin(Q.tdA * Math.PI / 180), hl = r - 0.35, hw2 = 0.12;
  b.add("gsxEngrave", q(N([[th[0] - ca * hl - sa * hw2, th[1] - sa * hl + ca * hw2], [th[0] + ca * hl - sa * hw2, th[1] + sa * hl + ca * hw2], [th[0] + ca * hl + sa * hw2, th[1] + sa * hl - ca * hw2], [th[0] - ca * hl + sa * hw2, th[1] - sa * hl - ca * hw2]], 0), w - 0.12, w - 0.03, 0.02, 1));
  return b.build();
}
// the reversible magazine release (both photographs): S&W's oval button with its tab to the rear, in the teardrop
// recess on both sides; on the left the button stands 0.8 mm proud, moulded rough; on the right it is flush, the head
// of the screw that holds it in its middle, slotted
var GSX_EZR = { btn: [61.1, -46.55, 5.0, 3.95], tab: [[53.4, -44.3, 0.4], [57.6, -43.8, 0.3], [58.6, -44.6, 0], [58.6, -45.8, 0], [57.4, -46.2, 0.3], [53.9, -45.9, 0.4]], scr: [62.7, -46.5, 1.6, 75] };
function gsxEzRelease() {
  var Q = gsxEzQ(), R = Q.R || GSX_EZR, w = Q.hwG, b = new U(), i;
  var c = R.btn, e = [];
  for (i = 0; i < 40; i++) { var t = i / 40 * 2 * Math.PI; e.push([c[0] + c[2] * Math.cos(t), c[1] + c[3] * Math.sin(t)]); }
  b.add("polymer", q(N(e, 0), w - 1.0, w - 0.02, 0.45, 3), q(N(R.tab, 0), w - 1.0, w - 0.3, 0.25, 2), q(N(R.tab, 0), -(w + 0.3), -(w - 1.0), 0.25, 2));
  b.add("polymer", gsxTex(q(N(e, 0), -(w + 0.8), -(w - 1.0), 0.6, 3), [1, 0, 0.5]));
  // the screw: a round head, one slot across it (none shows on the .380's)
  if (!R.scr) return b.build();
  var s = R.scr, hd = [], ang = s[3] * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang);
  for (i = 0; i < 32; i++) { var a = i / 32 * 2 * Math.PI; hd.push([s[0] + s[2] * Math.cos(a), s[1] + s[2] * Math.sin(a)]); }
  b.add("black", q(N(hd, 0), w - 0.4, w + 0.12, 0.15, 1));
  var hl = s[2] - 0.2, hw2 = 0.38;
  b.add("gsxEngrave", q(N([[s[0] - ca * hl - sa * hw2, s[1] - sa * hl + ca * hw2], [s[0] + ca * hl - sa * hw2, s[1] + sa * hl + ca * hw2], [s[0] + ca * hl + sa * hw2, s[1] + sa * hl - ca * hw2], [s[0] - ca * hl + sa * hw2, s[1] - sa * hl - ca * hw2]], 0), w + 0.05, w + 0.14, 0.02, 1));
  return b.build();
}
// pins through the frame: the beavertail's and the one low in the grip (roll pins, hollow, a ring round each end),
// the one by the take-down lever's head
var GSX_EZP = [[8.3, -15.4, 1.0, "roll", 1.6], [13.0, -71.7, 1.0, "roll", 1.6], [89.7, -20.9, 1.05, "head", 0]];
function gsxEzPins() {
  var b = new U(), Q = gsxEzQ();
  (Q.P || GSX_EZP).forEach(function (n) {
    var r = n[2], h = n[1] > -30 ? Q.hwU - 0.15 : Q.hwG - 0.35;
    if (n[3] === "roll") {
      var ri = r * 0.55;
      b.add("black", gsxTurnZ([[-h + 1.0, 0], [-h + 1.0, ri], [-h, ri], [-h, r - 0.15], [-h + 0.15, r], [h - 0.15, r], [h, r - 0.15], [h, ri], [h - 1.0, ri], [h - 1.0, 0]], n[0], n[1], 18));
      var hr = n[1] > -30 ? Q.hwU : Q.hwG - 0.25;
      [1, -1].forEach(function (s) { b.add("black", gsxTurnZ([[s * (hr - 0.5), r + 0.06], [s * (hr - 0.5), n[4]], [s * (hr - 0.05), n[4]], [s * (hr - 0.05), r + 0.06]], n[0], n[1], 24)); });
    } else b.add("black", gsxTurnZ([[-h, 0], [-h, r - 0.2], [-h + 0.2, r], [h - 0.2, r], [h, r - 0.2], [h, 0]], n[0], n[1], 18));
  });
  return b.build();
}
// S&W's flush 8-round base pad
function gsxEzBase() { var Q = gsxEzQ(); return new U().add("polymer", q(N(Q.pad, 0.2), -Q.padW, Q.padW, 1.3, 3)).build(); }
// S&W's code plate on the right panel, plain
function gsxEzPlate() {
  var Q = gsxEzQ(), P = Q.p1, w = Q.hwD, cx = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, cy = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4;
  var pts = P.map(function (p, i) { return [cx + (p[0] - cx) * 0.86, cy + (p[1] - cy) * 0.82, 0.5]; });
  return new U().add("steel", q(N(pts, 0.2), w - 0.5, w - 0.12, 0.1, 1)).build();
}
// S&W's frame parts where the build carries S&W's frame: trigger, levers, release, pins, the grip safety, the magazine
// turned and moved into S&W's well under S&W's base pad, the code plate
function gsxEzFrameParts(P, t) {
  var by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  gsxEzCal = (t && GSX_EZ.ids[t.firearmId]) || 9;
  var cal = gsxEzCal, cache = function (k, fn) { return H("pistol/ez/fr/" + cal + "/" + k, function () { return gsxEzTry(k, fn); }); };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var uid = function (p) { return (p && p.geo && p.geo[0] && p.geo[0].geo && p.geo[0].geo.uuid) || "x"; };
  var tr = Ko(t, "trigger"); if (!tr || /^gx-tr-factory(-flat)?$/.test(tr.id)) put("trigger", cache("trigger", gsxEzTrigger));
  // the platform's "slide lock" is GLOCK's pair of takedown tabs: here it is S&W's take-down lever (S&W: "Disassembles
  // without pulling trigger"), and the pins are S&W's, the grip safety's at the foot of the back strap
  if (!Ko(t, "controls")) {
    put("slide-stop", cache("stop", gsxEzStop));
    var tdg = cache("takedown", gsxEzTakedown), tdp = put("slide-lock", tdg);
    if (tdp && tdg) { tdp.name = "Take-down lever"; tdp.blurb = "With the slide locked open, turning this lever lets the slide come forward off the frame. The EZ comes apart without pulling the trigger."; }
  }
  put("mag-catch", cache("release", gsxEzRelease));
  var png = cache("pins", gsxEzPins), pnp = put("frame-pins", png);
  if (pnp && png) pnp.blurb = "Steel pins through the polymer frame, among them the grip safety's hinge pin at the bottom of the back strap.";
  if (!by("grip-safety")) {
    var gg = cache("gripsafety", gsxEzGripSafety);
    if (gg) P.push({ key: "grip-safety", name: "Grip safety", group: "Frame", blurb: "S&W's grip safety, hinged at the bottom of the back strap: until the hand squeezes it in, the trigger bar is out of play and a safety in the slide blocks the firing pin.", geo: gg, explode: [-26, 0, 0], at: [0, 0, 0] });
  }
  var mg = by("magazine"), Q = gsxEzQ();
  if (mg && mg.geo) {
    var g2 = mg.geo, MG = Q.mag;
    mg.geo = H("pistol/ez/mag/" + cal + "/" + uid(mg), function () {
      var g = g2.map(function (it) { var q2 = it.geo.clone(); q2.translate(-MG.piv[0], -MG.piv[1], 0); q2.rotateZ(MG.rot * Math.PI / 180); q2.translate(MG.piv[0] + MG.d[0], MG.piv[1] + MG.d[1], 0); q2.computeBoundingBox(); q2.computeBoundingSphere(); return { geo: q2, mat: it.mat }; });
      var L0 = Q.flat, line = function (x) { return L0[0][1] + (x - L0[0][0]) * (L0[1][1] - L0[0][1]) / (L0[1][0] - L0[0][0]); };
      var ft = MG.foot, flat = gsxPsMoved(g, 0, 0, function (x, y, z) { var m = line(x); return y < m ? [Math.min(ft[1], Math.max(ft[0], x)), line(Math.min(ft[1], Math.max(ft[0], x))), Math.min(ft[2], Math.max(-ft[2], z))] : [x, y, z]; });
      return gsxByMat(flat.concat(gsxEzTry("base", gsxEzBase) || []));
    });
  }
  var fr = by("frame");
  if (fr && fr.geo) { var g1 = fr.geo; fr.geo = H("pistol/ez/plate/" + cal + "/" + uid(fr), function () { return gsxByMat(g1.concat(gsxEzTry("plate", gsxEzPlate) || [])); }); }
}
// test hook (automated browsers only)
try { if (typeof window !== "undefined" && typeof navigator !== "undefined" && navigator.webdriver) window.__gsxEzFr = { FR: GSX_EZFR, Q: gsxEzQ, T: GSX_EZT, frame: gsxEzFrame, trigger: gsxEzTrigger, gs: gsxEzGripSafety, gsShape: gsxEzGsShape, tag: gsxEzFrTag }; } catch (e) {}
