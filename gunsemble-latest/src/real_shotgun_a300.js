// ---------- Beretta A300 Ultima Patrol (FA0007, 12 gauge, 19.1 in), drawn after the straight right-side photo in Beretta's own A300 manual (2026-12-28) ----------
// Shape only, no markings: Beretta's logo and name on the receiver, the model and gauge lettering, the address,
// "MADE IN THE USA", the serial, the barrel's lettering and the bolt's letters are not drawn. Sources: the A300
// user manual (dam.beretta.com, UQAN3953 rev 0), page 13, "A300 Patrol": a straight right-side photo, 1917 px wide,
// turned 0.43 degrees level; 1.755 px/mm from the receiver rail's eight teeth (10.0 mm apart), checked on the
// barrel (21.1 mm across at the muzzle); the right-side close-up on the same page; and Beretta's six product
// photos of the black Patrol (FA0007, all at an angle) for the controls: the long ribbed bolt-release paddle
// standing out of its pocket, the ring at the handle slot's rear end, the round safety, the checkered forend
// panel and the textured grip. Numbers are in the shotgun builder's frame: x from the receiver's front
// (photo x = (px - 968.7) / 1.755), y from the bore (y = (227.1 - py) / 1.755).
// What the photo showed against the generic semi-auto drawing: a tang safety and a pump gun's receiver (the A300's
// is 210 mm long and 71 tall at the front, flat-sided between two creases, the cross-bolt safety at the guard's
// front, a long port with the cocking handle at its front and the handle's slot behind it, the release paddle
// below the port); a plain field stock (the Patrol's has a comb with a raised nose, the butt standing proud of
// the wrist along a slanting ridge, a deep pistol grip with a textured panel, a thin pad); a slotted grey forend
// (the Patrol's is a U with a bevelled upper side, one long and one short M-LOK slot at the front, the checkered
// panel low down, a smooth rear collar and a deeper front end); the cap short (it runs to the muzzle); no clamp
// sight wings (the front sight stands in protective wings); the ghost ring at the receiver's rear (it sits on its
// own base behind the rail).
var GSX_A3 = {
  id: "beretta-a300-ultima-patrol",
  tubeY: -30.8,                                        // the magazine cap's axis (30.6 mm across)
  muzzle: 467.4,
  // receiver: the top 20.0 over the bore under the rail, sloping down to the stock's seam; flat sides 35 mm apart
  // between an upper crease (about 10 over the bore at the front, falling to the seam) and a lower one at -30; the
  // bevels above and below them; the bottom 41 under the bore, falling to 51.5 at the front round the tube
  rcv: { T: 20.0, H: 17.5, tw: 10.0, low: -30.0, bw: 14.0, B: -41.0, Bf: -51.5, wall: 2.6, card: [20, -2.0],
    top: [[-209.5, 3.5], [-205.0, 6.0], [-195.0, 10.6], [-184.4, 14.3], [-172.0, 17.5], [-160.0, 19.4], [-145.0, 20.0], [0, 20.0]],
    creR: [[-207.0, -1.5], [-190.0, 3.5], [-170.0, 6.8], [-140.0, 8.6], [-100.0, 9.4], [0, 10.2]],
    creL: [[-207.0, -1.5], [-190.0, 3.5], [-170.0, 6.8], [-140.0, 8.6], [-100.0, 9.4], [0, 10.2]],
    seam: [[-209.5, 3.5], [-200.3, -40.0]] },
  port: [-97.3, -11.0, -22.7, 12.6], portR: 3.0, portRr: 7.0,   // ejection port (right side): the rear top corner rounder
  slot: [-143.0, -6.6, -97.3, -0.6],                   // the cocking handle's slot behind the port
  ring: [-140.4, -3.6, 5.4, 2.4],                      // the ring at the slot's rear end (Beretta's close-up of the black Patrol)
  knob: [-42.3, -2.4, 5.3],                            // cocking handle at the port's front: x, y, radius
  // bolt release: the pocket at the rear, the long ribbed paddle standing out of it and forward along the side
  rel: { pocket: [[-47.0, -20.4, 5], [-31.0, -20.4, 5], [-31.0, -31.1, 5], [-47.0, -31.1, 5]],
    pad: [[-44.5, -21.6, 3.4], [-8.0, -21.6, 3.4], [-8.0, -29.9, 3.4], [-44.5, -29.9, 3.4]], rib: [-37.0, -13.0], n: 11 },
  pins: [[-133.3, -28.3, 2.2], [-47.4, -36.4, 1.4]],   // the trigger guard's retaining pin and the carrier latch pin
  rail: { x0: -81.5, x1: -1.5, t0: -77.5, n: 8, top: 27.0, opticDx: 63.5 },   // 8 teeth 10 mm apart; 45-degree ends
  // the ghost ring's base behind the rail, its two protective wings, the aperture between them
  rs: { out: [[-140.4, 19.5, 0], [-140.2, 25.0, 2.5], [-137.5, 28.0, 2.0], [-127.6, 28.0, 0.8], [-124.0, 33.5, 1.5], [-121.5, 38.8, 1.5],
      [-112.6, 38.8, 1.5], [-99.0, 33.0, 2.0], [-96.8, 28.0, 0.8], [-87.0, 28.0, 2.0], [-84.2, 25.0, 2.0], [-84.0, 19.5, 0]],
    hw: 10.0, ears: [-128.5, -96.0, 28.6, 4.8], ap: [-116.5, 33.0, 4.2, 2.2] },
  // front sight: base on the barrel, the two wings with their window, the post between them
  fs: { base: [413.6, 454.3, 8.8, 12.4, 5.8],
    out: [[413.0, 9.0, 0], [413.6, 11.5, 0.6], [415.8, 17.0, 1.0], [415.8, 29.5, 1.0], [418.5, 33.4, 1.5], [446.0, 33.4, 1.5],
      [449.3, 22.3, 2.0], [454.3, 12.5, 0.8], [455.0, 9.0, 0]],
    win: [[421.0, 21.0, 1.2], [437.0, 21.0, 1.2], [437.0, 28.7, 1.2], [421.0, 28.7, 1.2]],
    post: [[424.8, 12.0, 0], [424.8, 32.0, 1.2], [426.5, 35.2, 1.0], [436.5, 35.2, 1.0], [438.2, 32.0, 1.2], [438.2, 12.0, 0]],
    wing: [2.9, 5.8], pw: 1.6 },
  // barrel clamp round the barrel and the cap: its outline, the M-LOK slot at the barrel's height, a screw, the QD cup
  clamp: { out: [[373.6, 12.9, 2.5], [411.4, 12.9, 2.5], [412.2, -5.0, 8], [407.0, -46.6, 5], [380.0, -46.6, 5], [372.8, -10.0, 8]],
    rTop: 13.0, rBot: 16.8, mlok: [380.0, -0.9, 410.7, 7.0], screws: [[401.7, -12.0]], qd: [395.7, -25.9, 8.4, 4.8] },
  // the magazine cap: a ring at its rear, the body 30.6 across to the rounded nose level with the muzzle
  cap: { prof: [[330.6, 0, 0], [330.6, 16.0, 0.4], [331.1, 16.4, 0.3], [340.0, 16.4, 0.3], [340.6, 15.4, 0.3], [460.5, 15.4, 5.0], [468.0, 9.5, 3.0], [468.0, 0, 0]] },
  // forend: a U round the barrel's lower half and the tube, 41 mm across; the bevelled upper side above a crease
  // that rises at both ends; the smooth rear collar; one long and one short M-LOK slot at the front; the
  // checkered panel low down; the bottom 3.4 mm deeper in front of x 255
  fe: { x1: 330.0, top: 0.8, bot0: -53.2, bot1: -56.6, stepX: 252.5, hw: 20.5, rb: 9.0, rt: 3.5,
    side: [[-0.5, 0.8, 0], [322.0, 0.8, 2.5], [330.0, -6.0, 2.5], [330.0, -53.5, 3], [326.5, -56.6, 2.5], [258.5, -56.6, 2.5], [252.5, -53.2, 2.5], [-0.5, -53.2, 0]],
    bev: [[0, 0.8], [55.0, 0.8], [64.0, -3.5], [72.0, -8.5], [82.0, -10.8], [100.0, -11.3], [244.0, -11.4], [251.0, -9.0], [257.0, -4.5], [263.0, -1.8], [400, -1.8]], bevT: 0.36,
    collar: [[26.5, 1.5], [28.5, -8.0], [32.5, -20.0], [35.5, -30.0], [36.0, -54.5]],
    mlok: [[268.6, -16.1, 302.0, -9.2], [309.0, -16.1, 327.0, -9.2]], lightAt: [77.3, -0.65, -11.3],
    kn: [[52.0, -31.4, 4], [306.0, -31.4, 3], [311.5, -34.0, 2], [302.0, -49.4, 3], [52.0, -49.4, 4], [45.5, -40.4, 6]] },
  // trigger group: the guard with its long sloping web in front, its opening, the trigger, the round cross-bolt
  // safety at the opening's front corner (a big head on the right, a small one on the left)
  tg: {
    outer: [[-196.5, -39.5, 0], [-195.5, -41.5, 1], [-193.0, -43.2, 2], [-184.4, -45.0, 2], [-181.3, -48.5, 2], [-181.0, -59.2, 4], [-178.2, -64.9, 4],
      [-172.0, -70.0, 5], [-163.4, -72.9, 4], [-157.7, -74.6, 4], [-145.1, -74.6, 4], [-138.9, -72.9, 4], [-134.9, -70.6, 3], [-124.0, -59.2, 6],
      [-114.4, -52.4, 5], [-103.5, -48.9, 6], [-91.0, -43.2, 4], [-84.0, -41.0, 1.5], [-82.0, -39.5, 0]],
    open: [[-163.4, -42.2, 0], [-150.8, -42.2, 0], [-146.8, -43.8, 2], [-140.0, -46.7, 3], [-134.3, -51.8, 3], [-132.6, -57.0, 3], [-133.7, -62.1, 3],
      [-138.3, -67.2, 3], [-146.8, -71.2, 4], [-156.0, -71.7, 4], [-163.9, -70.0, 4], [-171.3, -67.2, 4], [-175.9, -62.6, 3], [-177.3, -57.0, 3],
      [-175.3, -49.5, 3], [-171.3, -45.5, 3], [-166.8, -43.2, 2]],
    trig: [[-163.2, -41.0, 0], [-163.4, -42.7, 0.5], [-169.1, -48.9, 3], [-171.3, -55.8, 4], [-171.0, -61.0, 3], [-168.5, -65.5, 2], [-166.3, -67.3, 0.8],
      [-164.9, -66.3, 0.8], [-166.8, -63.2, 2], [-167.6, -58.0, 4], [-166.2, -51.2, 4], [-162.2, -47.2, 3], [-157.5, -45.0, 2], [-152.0, -43.5, 1.5], [-151.5, -41.0, 0]],
    safety: [-131.6, -43.1, 5.0, 4.0], gw: 6.5 },
  // stock: the photo's outline from the seam along the wrist, the comb's raised nose and the straight comb to the
  // pad, down the pad's joint, the belly, the grip's long foot, the grip's front to the guard; the slanting ridge
  // where the butt stands proud of the wrist; the textured grip panel; the pad's outline
  st: {
    body: [[-209.5, 3.5, 0], [-221.5, -5.1, 6], [-238.0, -13.6, 8], [-254.0, -19.3, 8], [-271.6, -23.9, 6], [-284.7, -23.9, 4], [-290.4, -22.2, 3],
      [-300.7, -16.5, 3], [-310.9, -16.5, 4], [-506.8, -36.6, 2], [-503.6, -163.0, 2], [-498.0, -165.6, 2], [-489.9, -163.5, 4], [-441.4, -143.0, 8],
      [-422.6, -134.4, 8], [-383.3, -116.2, 8], [-354.2, -106.5, 6], [-317.8, -109.0, 6], [-263.6, -110.5, 3], [-262.0, -104.0, 3], [-262.5, -94.5, 4],
      [-261.4, -88.3, 4], [-258.5, -80.3, 4], [-251.7, -68.9, 5], [-245.4, -62.1, 5], [-234.6, -54.1, 5], [-227.7, -50.7, 4], [-212.9, -46.7, 3],
      [-201.5, -45.5, 1.5], [-200.3, -40.0, 0]],
    pad: [[-506.8, -36.6, 0], [-512.0, -38.0, 2], [-516.1, -40.4, 2.5], [-518.3, -63.2, 8], [-516.1, -94.0, 8], [-508.7, -162.3, 3], [-505.8, -166.9, 2],
      [-500.5, -167.4, 1], [-498.0, -165.6, 0], [-503.6, -163.0, 0]],
    ridge: [[-115.0, -356.0], [-100.0, -354.5], [-78.0, -348.0], [-55.0, -334.0], [-35.0, -318.0], [-16.0, -301.0]],   // x of the ridge's crest as a function of y
    panel: [[-311.0, -90.0, 8], [-298.0, -67.0, 10], [-275.0, -52.5, 10], [-240.0, -44.5, 8], [-214.0, -42.0, 4], [-214.5, -48.5, 2], [-231.0, -53.5, 4],
      [-245.5, -64.5, 4], [-254.0, -74.5, 4], [-258.5, -85.0, 4], [-259.0, -98.0, 4], [-266.0, -106.0, 4], [-300.0, -105.0, 6]] }
};

function gsxA3On(t) { return !!t && t.firearmId === GSX_A3.id; }
function gsxA3Pick(t, slot) { try { return t && t.picks && typeof Ha === "function" ? Ha(t, slot) : null; } catch (e) { return null; } }   // Ha: the shotgun's lookup
function gsxA3Fac(t, slot) { var c = gsxA3Pick(t, slot); return !!(c && c.p && c.p.gsxOnlyFa === GSX_A3.id); }
function gsxA3Try(k, fn) { try { return fn(); } catch (e) { gsxRErr("gsxA3 " + k, e); return null; } }   // null: put() keeps the part as it was
function gsxA3Rr(r) { return gsxShape([[r[0], r[1], r[4]], [r[2], r[1], r[4]], [r[2], r[3], r[4]], [r[0], r[3], r[4]]], 0, 0.25); }   // rounded rectangle [x0, y0, x1, y1, r]
// the receiver: the flat sides between the creases, the bevels above and below them, the top following the
// photo's line down to the stock, the slanted seam, the bottom falling round the tube at the front; the port, the
// handle's slot, the release pocket on the right; the loading port underneath; the pins' holes; the rail on top
// unless the optic's rail part draws it
function gsxA3Rcv(rail) {
  var S = GSXS, G = GSX_A3, R = G.rcv, H = R.H, tw = R.tw;
  var top = gsxB13Curve(R.top), cL = gsxB13Curve(R.creL), cR = gsxB13Curve(R.creR), sm = R.seam;
  var sx = sm[1][0] - sm[0][0], sy = sm[1][1] - sm[0][1], sl = Math.sqrt(sx * sx + sy * sy), snx = sy / sl, sny = -sx / sl;   // the seam's outward normal
  var lowK = Math.sqrt((H - R.bw) * (H - R.bw) + (R.low - R.B) * (R.low - R.B));
  var body = { f: function (x, y, z) {
    var az = Math.abs(z), T = Math.min(R.T, top(x)), c = Math.min(z >= 0 ? cR(x) : cL(x), T - 3), dy = T - c, dz = H - tw;
    var wall = az - H;
    var bev = ((y - c) * dz + (az - H) * dy) / Math.sqrt(dz * dz + dy * dy);
    var lowB = -((y - R.low) * (H - R.bw) - (az - H) * (R.low - R.B)) / lowK;
    var bot = R.B + (R.Bf - R.B) * gsxSm((x + 21) / 17) - y;
    var f = gsxB13Smax(wall, bev, 1.6);
    f = gsxB13Smax(f, y - T, 7 + 2 * gsxSm((-130 - x) / 40));
    f = gsxB13Smax(f, lowB * (1 - 0.6 * gsxSm((x + 21) / 17)), 1.6);   // the front's lower lip stays fuller round the tube
    f = gsxB13Smax(f, bot, 3);
    f = gsxB13Smax(f, x, 2.4);
    f = gsxB13Smax(f, snx * (x - sm[0][0]) + sny * (y - sm[0][1]), 1.2);
    return f;
  }, b: [-212, R.Bf - 1, -H - 1, 1, R.T + 1, H + 1] };
  // the hollow the bolt runs in: offset to the right (only the port side shows it), its top 14 with round corners
  // so the right bevel keeps a 3 mm wall, and 2.6 under the top where the top slopes down to the stock
  var inSec = gsxShape([[-10.0, -42.0, 0], [14.5, -42.0, 0], [14.5, 14.0, 6], [-10.0, 14.0, 3]], 0, 0.25);
  var hb = [-152, -42.5, -11, -6, 15, 15.5];
  var ends = { f: function (x, y, z) { var w = 0.25 * Math.abs(z); return Math.max(-151 + w - x, x - (-7 - w), y - (Math.min(R.T, top(x)) - R.wall)); }, b: hb };
  var hollow = S.inter({ f: function (x, y, z) { return inSec.d(z, y); }, b: hb }, ends, 0);
  var p = G.port, s = G.slot, pr = gsxShape([[p[0], p[1], G.portR], [p[2], p[1], G.portR], [p[2], p[3], G.portR], [p[0], p[3], G.portRr]], 0, 0.25);
  var hs = (s[3] - s[1]) / 2, sr = gsxShape([[s[0], s[1], hs - 0.05], [s[2] + 4, s[1], 0], [s[2] + 4, s[3], 0], [s[0], s[3], hs - 0.05]], 0, 0.25);
  // cut through the right wall with a 0.8 mm chamfer at the surface
  var cutR = function (sh, x0, y0, x1, y1) {
    return { f: function (x, y, z) { var dep = -body.f(x, y, z); return Math.max(sh.d(x, y) - Math.max(0, 0.8 - dep), 10 - z); }, b: [x0 - 2, y0 - 2, 10, x1 + 2, y1 + 2, H + 6] };
  };
  var pk = gsxShape(G.rel.pocket, 0, 0.25);
  var cuts = [hollow, cutR(pr, p[0], p[1], p[2], p[3]), cutR(sr, s[0], s[1], s[2] + 4, s[3]),
    gsxB13Pocket(pk, [-49, -33, -29, -18.5], H - 2.0, 1, 0.3),
    gsxBm4Lean(-92, -22, -52, -38, 11.5)];
  G.pins.forEach(function (q) { cuts.push(S.cyl("z", -H - 6, H + 6, q[0], q[1], q[2] + 0.15, 0)); });
  cuts.push(S.cyl("x", -9, 1, 0, 0, 12.8, 0), S.cyl("x", -9, 1, G.tubeY, 0, 13.0, 0));
  var rcv = S.sub.apply(null, [body, 0.5].concat(cuts));
  // the release paddle: rounded, 1.6 mm proud of the side, its rear end down in the pocket; ribs across its middle
  var pd = G.rel.pad, psh = gsxShape(pd, 0, 0.2), rb = G.rel.rib, n = G.rel.n, pitch = (rb[1] - rb[0]) / (n - 1);
  var pad0 = S.extrude(psh, 1.9, 0.9, H - 0.3);
  var rib = function (x) { var v = (x - rb[0]) / pitch, i = Math.round(v); if (i < 0 || i > n - 1) return 0; var q = Math.abs(v - i) * pitch / 0.75; return q < 1 ? 0.5 * (1 - q * q) * (1 - q * q) : 0; };
  var paddle = { f: function (x, y, z) { return pad0.f(x, y, z) + (z > H + 0.6 ? rib(x) : 0); }, b: pad0.b };
  var out = gsxPart().sdf("metal", rcv, 0.55, { lip: 1.0 }).sdf("black", paddle, 0.2, { lip: 1.0 });
  if (rail) out.sdf("black", gsxA3RailSdf(), 0.3, { lip: 1.0 });
  return out.out();
}
// the Picatinny rail: base sunk 0.5 into the top, the 45-degree flanks, 7 cross slots 5.23 mm wide and 3 mm deep
// between the 8 teeth; both ends slope at 45 degrees above the slots' floor
function gsxA3RailSdf() {
  var S = GSXS, Rl = GSX_A3.rail, T = GSX_A3.rcv.T, top = Rl.top, fl = top - 3.0;
  var sec = gsxShape([[-8, T - 0.5, 0], [8, T - 0.5, 0], [8, top - 6.4, 0], [10.6, top - 4.0, 0], [10.6, top - 3.0, 0], [8.9, top - 1.4, 0], [8.9, top, 0.4],
    [-8.9, top, 0.4], [-8.9, top - 1.4, 0], [-10.6, top - 3.0, 0], [-10.6, top - 4.0, 0], [-8, top - 6.4, 0]], 0, 0.2);
  var ends = { f: function (x, y, z) { var k = Math.max(0, y - fl) * 0.7071; return Math.max(Rl.x0 - x, x - Rl.x1) * 0.7071 + k; }, b: [Rl.x0 - 1, T - 1, -11, Rl.x1 + 1, top + 1, 11] };
  var body = S.inter({ f: function (x, y, z) { return sec.d(z, y); }, b: [Rl.x0 - 1, T - 1, -11, Rl.x1 + 1, top + 1, 11] }, ends, 0.6);
  var cuts = [];
  for (var i = 0; i < Rl.n - 1; i++) { var cx = Rl.t0 + 5 + 10 * i; cuts.push(S.box(cx - 2.615, cx + 2.615, fl, top + 4, -12, 12, 0.35)); }
  return S.sub.apply(null, [body, 0.3].concat(cuts));
}
function gsxA3Rail() { return gsxPart().sdf("black", gsxA3RailSdf(), 0.3, { lip: 1.0 }).out(); }
// the bolt seen through the port: black, its rounded top curving away above the port's middle, filling the port
// down to its lower edge (Beretta's close-up); the cocking handle at the port's front: a shaft through the port and
// a round knob standing 7.5 mm out of the side with three grooves round it
function gsxA3Bolt() {
  var S = GSXS, k = GSX_A3.knob, H = GSX_A3.rcv.H;
  var sec = gsxShape([[-9.5, -13.0, 1.5], [12.9, -13.0, 2.0], [12.9, 4.0, 9.0], [-9.5, 9.0, 4]], 0, 0.2);
  var body = S.inter({ f: function (x, y, z) { return sec.d(z, y); }, b: [-151, -13.5, -10, -18, 10, 13.5] }, S.box(-150, -19, -14, 11, -11, 14, 1.5), 0);
  var shaft = S.cyl("z", 11, H + 1.0, k[0], k[1], 3.2, 0.4);
  var grooves = function (z) { var v = (z - (H + 2.2)) / 1.9, i = Math.round(v); if (i < 0 || i > 2) return 0; var q = Math.abs(v - i) * 1.9 / 0.5; return q < 1 ? 0.45 * (1 - q * q) : 0; };
  var head0 = S.sub(S.cyl("z", H + 0.6, H + 8.1, k[0], k[1], k[2], 1.4), 0.4, S.cyl("z", H + 7.4, H + 10, k[0], k[1], k[2] - 2.6, 0));
  var head = { f: function (x, y, z) { return head0.f(x, y, z) + grooves(z); }, b: head0.b };
  return gsxPart().sdf("black", body, 0.4, { lip: 1.0 }).sdf("black", S.union(shaft, head), 0.25, { lip: 1.0 }).out();
}
// the trigger group: the guard with its long sloping web in front, the black trigger
function gsxA3Tg() {
  var S = GSXS, G = GSX_A3.tg;
  var guard = S.sub(S.extrude(gsxShape(G.outer, 0, 0.25), G.gw, 2.2), 0.6, S.extrude(gsxShape(G.open, 0, 0.25), 10, 0));
  var trig = S.extrude(gsxShape(G.trig, 0, 0.2), 3.2, 1.2);
  return gsxPart().sdf("black", guard, 0.36, { lip: 1.0 }).sdf("black", trig, 0.25, { lip: 1.0 }).out();
}
// the cross-bolt safety: a boss out of the guard's front, a big round head on the right with a raised rim, a small
// one on the left
function gsxA3Safety() {
  var S = GSXS, s = GSX_A3.tg.safety;
  var boss = S.cyl("z", 5, 14.0, s[0], s[1], s[2] + 1.5, 1.2);
  var head = S.sub(S.cyl("z", 12, 16.6, s[0], s[1], s[2], 1.0), 0.3, S.cyl("z", 16.1, 18, s[0], s[1], s[2] - 1.4, 0));
  var left = S.cyl("z", -14.8, -5, s[0], s[1], s[3], 0.8);
  return gsxPart().sdf("black", S.union(boss, head, left), 0.2, { lip: 1.0 }).out();
}
// the pins' heads through both sides, and the ring at the handle slot's rear end
function gsxA3Pins() {
  var S = GSXS, G = GSX_A3, H = G.rcv.H, u = new U(), r = G.ring;
  G.pins.forEach(function (p) { u.add("steel", Q(p[2], -H - 0.3, H + 0.3, p[0], p[1], 20)); });
  var ring = S.sub(S.cyl("z", H - 2.0, H + 0.9, r[0], r[1], r[2], 0.6), 0.3, S.cyl("z", H - 3, H + 3, r[0], r[1], r[3], 0));
  return u.build().concat(gsxPart().sdf("steel", ring, 0.2, { lip: 1.0 }).out());
}
// the stock: 32 mm across at the wrist, 29 in the grip, the butt 38 to 40 behind the ridge that curves down from
// the comb's nose to the belly (the photo's highlight line), the butt standing proud of the wrist with a soft crest
// along the ridge; edges well rounded; the textured grip panel pressed in a little; a fine moulded texture
// elsewhere; the thin rubber pad
function gsxA3Stock() {
  var S = GSXS, K = GSX_A3.st, rx = gsxB13Curve(K.ridge);
  var bw = function (x, y) {
    var wr = 16.0 - 0.8 * gsxSm((-225 - x) / 40);                 // the wrist
    var w0 = wr + (14.5 - wr) * gsxSm((-52 - y) / 22);             // into the grip
    var butt = 19.0 + 1.0 * gsxSm((-45 - y) / 70);                 // the butt, a little fuller low down
    var d = rx(y) - x, top = gsxSm((y + 112) / 8);                 // d > 0 behind the ridge; fades out at the belly
    return w0 + (butt - w0) * gsxSm((d + 4) / 14) + 0.8 * top * Math.exp(-((d - 5) / 5) * ((d - 5) / 5));
  };
  var bs = gsxShape(K.body, 0, 0.3);
  var body = S.extrude(bs, function (x, y) { return bw(x, y); }, function (x, y) { return Math.min(0.55 * bw(x, y), 8); });
  var pl = gsxShape(K.panel, 0, 0.25);
  var press = function (x, y) { if (x < -318 || x > -205 || y > -36 || y < -112) return 0; var d = pl.d(x, y); return d < 0 ? 0.45 * gsxSm(-d / 1.2) : 0; };
  var gbody = { f: function (x, y, z) { return (body.f(x, y, z) + press(x, y)) / 1.3; }, b: body.b };
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.3) return null;
    if (pl.d(x, y) < -0.8) return [1, 0, 0.75, 1];
    var d = -bs.d(x, y) - 1.5;
    return d > 0 ? [1, 0, 0.9, 0.3 * Math.min(1, d / 2)] : null;
  };
  var pad = S.extrude(gsxShape(K.pad, 0, 0.3), function (x, y) { return 19.6 + 0.6 * gsxSm((-45 - y) / 70); }, 4.5);
  var ptex = function (x, y, z, nx, ny, nz) { return nx < -0.6 ? [1, 0, 0.8, 0.5] : null; };
  var out = gsxPart().sdf("furniture", gbody, 0.7, { lip: 1.0, tex: tex }).out();
  var po = gsxPart().sdf("rubber", pad, 0.5, { lip: 1.0, tex: ptex }).out();
  return { stock: gsxM5Out(out, true), pad: gsxM5Out(po, true) };
}
// the barrel's radius along x: 14.5 out of the receiver, tapering to 10.45 by 190 mm, a little fuller round the
// choke at the muzzle
function gsxA3BarrelR(x) {
  if (x < 22) return 14.5;
  if (x < 190) return 14.5 - 4.05 * gsxSm((x - 22) / 168);
  return 10.45 + 0.45 * gsxSm((x - 440) / 12);
}
// the factory forend: a U round the barrel's lower half and the tube; the upper side bevelled in above a crease
// that curves up at both ends; the rear collar's line; two M-LOK slots at the front; the checkered panel low down
function gsxA3Forend() {
  var S = GSXS, F = GSX_A3.fe, ty = GSX_A3.tubeY, hw = F.hw;
  var yb = gsxB13Curve(F.bev), tk = Math.sqrt(1 + F.bevT * F.bevT);
  var shell = { f: function (x, y, z) {
    var az = Math.abs(z), bot = F.bot0 + (F.bot1 - F.bot0) * gsxSm((x - F.stepX) / 6);
    var cy = (F.top + bot) / 2, hh = (F.top - bot) / 2, r = y < cy ? F.rb : F.rt;
    var qx = az - (hw - r), qy = Math.abs(y - cy) - (hh - r);
    var d = Math.min(Math.max(qx, qy), 0) + Math.sqrt(Math.max(qx, 0) * Math.max(qx, 0) + Math.max(qy, 0) * Math.max(qy, 0)) - r;
    var bv = (az - hw + Math.max(0, y - yb(x)) * F.bevT) / tk;
    return gsxB13Smax(d, bv, 1.2);
  }, b: [-1, F.bot1 - 1, -hw - 1, F.x1 + 1, F.top + 1, hw + 1] };
  var side = S.extrude(gsxShape(F.side, 0, 0.25), hw + 3, 0);
  var body = S.inter(shell, side, 1.6);
  var bore = { f: function (x, y, z) { return Math.sqrt(y * y + z * z) - (gsxA3BarrelR(x) + 2.5); }, b: [-6, -18, -18, F.x1 + 6, 18, 18] };
  var fe0 = S.sub(body, 0.4, bore, S.cyl("x", -5, F.x1 + 5, ty, 0, 15.2, 0));
  var cuts = [];
  F.mlok.forEach(function (m) { var sh = gsxShape([[m[0], m[1], 3.4], [m[2], m[1], 3.4], [m[2], m[3], 3.4], [m[0], m[3], 3.4]], 0, 0.25);
    [1, -1].forEach(function (sg) { cuts.push(gsxB13Pocket(sh, [m[0] - 2, m[1] - 2, m[2] + 2, m[3] + 2], hw - 4.5, sg, 0.3)); }); });
  // the checkered panel: pressed 1.0 mm into the surface, walls leaning
  var kp = gsxShape(F.kn, 0, 0.25);
  cuts.push({ f: function (x, y, z) { var dep = -body.f(x, y, z); return Math.max(kp.d(x, y) + 0.35 * dep, dep - 1.0); }, b: [43, -51, -hw - 1, 314, -29, hw + 1] });
  var fe1 = S.sub.apply(null, [fe0, 0.3].concat(cuts));
  // the rear collar's front edge: a shallow pressed line down the side
  var cl = gsxMvLine(F.collar);
  var line = function (x, y) { if (x < 20 || x > 42) return 0; var q = cl(x, y) / 1.0; return q < 1 ? 0.45 * (1 - q * q) * (1 - q * q) : 0; };
  var fe = { f: function (x, y, z) { return fe1.f(x, y, z) + (Math.abs(z) > 10 ? line(x, y) : 0); }, b: fe1.b };
  // Beretta's close-up: bold pyramids in the panel, a leathery moulded texture on the body, the collar smooth
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.3 && ny > -0.5) return null;
    if (kp.d(x, y) < -0.6) return [2, 0, 2.6, 1];
    if (cl(x, y) < 1.2 || x < 27) return null;
    var c0 = F.collar, inC = x < c0[0][0] + (c0[c0.length - 1][0] - c0[0][0]) * gsxSm((c0[0][1] - y) / (c0[0][1] - c0[c0.length - 1][1]));
    return inC ? null : [1, 0, 1.1, 0.5];
  };
  return gsxM5Out(gsxPart().sdf("furniture", fe, 0.7, { lip: 1.0, tex: tex }).out(), true);
}
// the barrel: its breech in the receiver, the chamber's 29 mm out to 22 mm, tapering to 20.9, the choke's swell,
// the crown; open bore at the muzzle
function gsxA3Barrel(MZ) {
  var prof = [[-17.7, 0], [-17.0, 11.6], [-15.0, 12.4], [-0.6, 12.4], [0, 14.5], [22, 14.5], [60, 13.25], [100, 11.95], [140, 11.0], [170, 10.6], [190, 10.45],
    [440, 10.45], [452, 10.9], [MZ - 1.2, 10.9], [MZ, 10.4], [MZ, 9.4], [MZ - 60, 9.3], [MZ - 63, 0]];
  return new U().add("metal", fe(prof, 0, 0, 72)).build();
}
// the magazine tube (inside the forend) turned on a lathe
function gsxA3Tube() {
  var ty = GSX_A3.tubeY;
  return new U().add("metal", fe([[-22, 0], [-20, 12.2], [-19.5, 12.7], [331.5, 12.7], [332.0, 0]], ty, 0, 64)).build();
}
function gsxA3Cap() {
  var C = GSX_A3.cap;
  return gsxPart().sdf("metal", GSXS.revolveX(gsxShape(C.prof, 0, 0.2), GSX_A3.tubeY, 0), 0.4, { lip: 1.0 }).out();
}
// the barrel clamp: its section the hull of a ring round the barrel and a bigger one round the cap; the M-LOK slot
// at the barrel's height, a screw, the QD cup round the cap's middle
function gsxA3Clamp() {
  var S = GSXS, C = GSX_A3.clamp, ty = GSX_A3.tubeY, r1 = C.rBot, r2 = C.rTop, hh = -ty;
  var bb = (r1 - r2) / hh, aa = Math.sqrt(1 - bb * bb);
  var secD = function (z, y) { var px = Math.abs(z), py = y - ty, k = -bb * px + aa * py;
    if (k < 0) return Math.sqrt(px * px + py * py) - r1; if (k > aa * hh) return Math.sqrt(px * px + (py - hh) * (py - hh)) - r2; return px * aa + py * bb - r1; };
  var sec = { f: function (x, y, z) { return secD(z, y); }, b: [360, ty - r1 - 1, -r1 - 1, 420, r2 + 1, r1 + 1] };
  var body = S.inter(sec, S.extrude(gsxShape(C.out, 0, 0.25), r1 + 2, 0), 1.6);
  var m = C.mlok, ms = gsxShape([[m[0], m[1], 3.4], [m[2], m[1], 3.4], [m[2], m[3], 3.4], [m[0], m[3], 3.4]], 0, 0.25);
  var q = C.qd, cuts = [
    { f: function (x, y, z) { var dep = -sec.f(x, y, z); return Math.max(ms.d(x, y) + 0.3 * dep, dep - 3.0); }, b: [m[0] - 2, m[1] - 2, -r1 - 2, m[2] + 2, m[3] + 2, r1 + 2] }];
  [1, -1].forEach(function (sg) { cuts.push(S.cyl("z", sg > 0 ? 10 : -r1 - 4, sg > 0 ? r1 + 4 : -10, q[0], q[1], q[3], 0.4)); });
  var clamp = S.sub.apply(null, [S.sub(body, 0.4, S.cyl("x", 360, 420, 0, 0, 11.0, 0), S.cyl("x", 360, 420, ty, 0, 15.5, 0)), 0.3].concat(cuts));
  var rings = [], scr = [];
  [1, -1].forEach(function (sg) {
    rings.push(S.sub(S.cyl("z", sg > 0 ? r1 - 1.5 : -r1 - 1.2, sg > 0 ? r1 + 1.2 : -r1 + 1.5, q[0], q[1], q[2], 0.6), 0.2, S.cyl("z", -r1 - 5, r1 + 5, q[0], q[1], q[3], 0)));
    C.screws.forEach(function (p) { var zf = (r1 - (p[1] - ty) * bb) / aa, a0 = sg > 0 ? zf - 2.5 : -zf - 0.7, a1 = sg > 0 ? zf + 0.7 : -zf + 2.5;   // the head 0.7 proud of the side
      scr.push(S.sub(S.cyl("z", a0, a1, p[0], p[1], 2.2, 0.4), 0.2, sg > 0 ? S.cyl("z", zf + 0.1, zf + 3, p[0], p[1], 1.0, 0) : S.cyl("z", -zf - 3, -zf - 0.1, p[0], p[1], 1.0, 0)));
    });
  });
  return gsxPart().sdf("metal", clamp, 0.35, { lip: 1.0 }).sdf("steel", S.union.apply(null, rings), 0.25, { lip: 1.0 }).sdf("steel", S.union.apply(null, scr), 0.2, { lip: 1.0 }).out();
}
// the ghost ring: the base with its two protective wings (the gap between them turned a little so its faces are
// not edge-on in a side view), the aperture between the wings
function gsxA3Rs() {
  var S = GSXS, R = GSX_A3.rs, e = R.ears, a = R.ap;
  var base = S.extrude(gsxShape(R.out, 0, 0.2), R.hw, 1.2);
  var gap = { f: function (x, y, z) { var w = 0.25 * (e[3] - Math.abs(z)); return Math.max(e[0] + w - x, x - (e[1] - w), e[2] - y, Math.abs(z) - e[3]); }, b: [e[0] - 1, e[2] - 1, -e[3] - 0.5, e[1] + 1, 42, e[3] + 0.5] };
  var ring0 = S.sub(S.cyl("x", a[0] - 1.6, a[0] + 1.6, a[1], 0, a[2], 0.6), 0.2, S.cyl("x", a[0] - 4, a[0] + 4, a[1], 0, a[3], 0));
  var ca = Math.cos(0.1745), sa = Math.sin(0.1745);
  var ring = { f: function (x, y, z) { var dx = x - a[0]; return ring0.f(a[0] + dx * ca - z * sa, y, dx * sa + z * ca); }, b: [a[0] - 4, a[1] - a[2] - 1, -a[2] - 1, a[0] + 4, a[1] + a[2] + 1, a[2] + 1] };
  var stem = S.box(a[0] - 1.2, a[0] + 1.2, 28.0, a[1] - a[2] + 0.6, -1.6, 1.6, 0.4);
  return gsxPart().sdf("black", S.union(S.sub(base, 0.5, gap), ring, stem), 0.28, { lip: 1.0 }).out();
}
// the front sight: the base on the barrel, the two wings with the window through them, the post between them
function gsxA3Fs() {
  var S = GSXS, F = GSX_A3.fs, b = F.base, wg = F.wing;
  var frame = S.sub(S.extrude(gsxShape(F.out, 0, 0.2), wg[1], 0.8), 0.4, S.extrude(gsxShape(F.win, 0, 0.2), 10, 0));
  var mid = { f: function (x, y, z) { var w = 0.25 * (wg[0] - Math.abs(z)); return Math.max(412.5 + w - x, x - (456.0 - w), b[3] - y, Math.abs(z) - wg[0]); }, b: [412, b[3] - 0.5, -wg[0] - 0.5, 456.5, 40, wg[0] + 0.5] };
  var base = S.box(b[0], b[1], b[2], b[3], -b[4], b[4], 1.0);
  var post = S.extrude(gsxShape(F.post, 0, 0.2), F.pw, 0.6);
  return gsxPart().sdf("metal", S.union(S.sub(S.union(frame, base), 0.3, mid), post), 0.25, { lip: 1.0 }).out();
}
// the sling from a push-button swivel in the clamp's right QD cup (the cup's face 18 mm out) to the base's stud
// under the stock, with the base's hang (12% sag, at most 110 mm); the same straps as gsxSlingSG
function gsxA3Sling(t, r) {
  var q = GSX_A3.clamp.qd, e = [q[0], q[1], 23.0];
  var o0 = Math.min(110, Math.hypot(r[0] - e[0], r[1] - e[1]) * 0.12);
  var fn = function (m) { return [e[0] + (r[0] - e[0]) * m, e[1] + (r[1] - e[1]) * m - o0 * 4 * m * (1 - m), e[2] * (1 - gsxSm(m / 0.35))]; };
  var o = { swivels: ["qd", "stud"], adj: 0.25, hw: "polymer" };
  if (t === "vickers") o.tab = true;
  else if (t === "ms1") o.pad = [0.32, 0.68];
  else if (t === "leather") { o.half = 17; o.b = 1.7; o.mat = "leather"; o.buckle = "brass"; o.edge = true; }
  return gsxSlBuild(fn, [0, 0, 1], o);
}
// called in gsxSgAssemble after the 1301's: the A300 Ultima Patrol with its factory stock gets the photo's receiver
// (with the rail, or without it when an optic brings the rail as its own part), bolt, trigger group, safety, pins,
// stock and pad; its factory barrel and tube get theirs with the long cap and the clamp; the factory forend, ghost
// ring and front sight theirs. Optics drop onto the A300's rail in front of the ghost ring.
function gsxA3Post(res, t) {
  if (!res || !res.parts || !gsxA3On(t) || !gsxA3Fac(t, "stock")) return;
  var G = GSX_A3, P = res.parts, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var cache = function (k, fn) { return H("sg/a3/" + k, function () { return gsxA3Try(k, fn); }); };
  var shift = function (k, dx, dy, dz) { var p = by(k); if (p) { var a = p.at || [0, 0, 0]; p.at = [a[0] + dx, a[1] + dy, (a[2] || 0) + (dz || 0)]; } return p; };
  var narrow = function (k, sz) { var p = by(k); if (!p || !p.geo) return; var g0 = p.geo; p.geo = H("sg/a3/narrow/" + k + "/" + ((g0[0] && g0[0].geo && g0[0].geo.uuid) || "x"), function () {
    return g0.map(function (it) { var g = it.geo.clone(); g.scale(1, 1, sz); return Object.assign({}, it, { geo: g }); }); }); };
  var oRail = by("optic-rail");
  put("receiver", oRail ? cache("receiver/bare", function () { return gsxA3Rcv(false); }) : cache("receiver", function () { return gsxA3Rcv(true); }));
  if (oRail) { var rl = cache("rail", gsxA3Rail); if (rl) { oRail.geo = rl; oRail.at = [0, 0, 0]; } }
  put("trigger-group", cache("tg", gsxA3Tg));
  put("trigger-pin", cache("pins", gsxA3Pins));
  if (!gsxA3Pick(t, "safety")) { var sf = put("safety", cache("safety", gsxA3Safety)); if (sf) sf.at = [0, 0, 0]; }
  if (!gsxA3Pick(t, "chargingHandle")) { var bo = put("bolt", cache("bolt", gsxA3Bolt)); if (bo) bo.at = [0, 0, 0]; }
  var st = cache("stock", gsxA3Stock);
  if (st && st.stock) { put("stock", st.stock); put("recoil-pad", st.pad); }
  var bar = by("barrel"), M = null;
  if (bar && gsxA3Fac(t, "barrel") && gsxA3Fac(t, "tube")) {
    bar.geo.forEach(function (it) { it.geo.computeBoundingBox(); M = M == null ? it.geo.boundingBox.max.x : Math.max(M, it.geo.boundingBox.max.x); });
    put("barrel", cache("barrel", function () { return gsxA3Barrel(G.muzzle); }));
    put("tube", cache("tube", gsxA3Tube));
    var mc = put("mag-cap", cache("cap", gsxA3Cap)); if (mc) mc.at = [0, 0, 0];
    var bc = put("barrel-clamp", cache("clamp", gsxA3Clamp)); if (bc) bc.at = [0, 0, 0];
    ["spring", "follower", "gas-piston"].forEach(function (k) { shift(k, 0, G.tubeY - lt.TUBE_Y); });
    if (M != null) shift("choke", G.muzzle - M, 0);
    var si = gsxA3Pick(t, "sights"), fs = by("front-sight");
    if (fs && si && si.p && si.p.kind === "ghost" && gsxA3Fac(t, "sights")) { var fg = cache("fs", gsxA3Fs); if (fg) { fs.geo = fg; fs.at = [0, 0, 0]; } }
    else if (fs && M != null) shift("front-sight", G.muzzle - M, 0);
    // the sling's front end in the clamp's QD cup instead of under the cap
    var sl = by("sling"), slp = gsxA3Pick(t, "sling"), stp = gsxA3Pick(t, "stock");
    if (sl && slp && slp.p) {
      var sty = stp && stp.p && stp.p.style; if (!sty || !(sty in sV)) sty = "field";
      var rr = RTe(sty);
      var sg = H("sg/a3/sling/" + slp.p.kind + "/" + rr.join(","), function () { return gsxA3Try("sling", function () { return gsxA3Sling(slp.p.kind, rr); }); });
      if (sg) { sl.geo = sg; sl.at = [0, 0, 0]; }
    }
  }
  // the platform's action bars and slide run inside the port's lower edge: narrowed, and the bars lowered, they
  // stay out of sight but for the loading port
  narrow("bolt-slide", 0.7); narrow("action-bars", 0.85); shift("action-bars", 0, -3);
  if (gsxA3Fac(t, "forend")) {
    put("forend", cache("forend", gsxA3Forend));
    // the light's rail section on the long M-LOK slot, against the forend's side (the platform's forend is 12 mm wider)
    ["light-rail", "light"].forEach(function (k) { shift(k, G.fe.lightAt[0], G.fe.lightAt[1], G.fe.lightAt[2]); });
  }
  var rs = by("rear-sight"), s2 = gsxA3Pick(t, "sights");
  if (rs && s2 && s2.p && s2.p.kind === "ghost") { var rg = put("rear-sight", cache("rs", gsxA3Rs)); if (rg) rg.at = [0, 0, 0]; }
  // optics onto the A300's rail, in front of the ghost ring (the platform's rail top is 27, as the A300's)
  ["optic-mount", "optic"].forEach(function (k) { shift(k, G.rail.opticDx, G.rail.top - 27); });
  // the side saddle's card on the left side, centred on the receiver's flat side
  ["shell-carrier", "carrier-shells"].forEach(function (k) { shift(k, G.rcv.card[0], G.rcv.card[1], 0.3); });
}
