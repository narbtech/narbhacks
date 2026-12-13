// usage: node tools/sdf_thin.js
// Mesh thinning with and without the curvature attribute, on solids like the real parts: triangles kept, how many
// long triangles carry a curvature step wider than the mesh made it (comb), and how often each rule refused a merge.
const fs = require('fs');
const GSXS = new Function(fs.readFileSync(require('path').join(__dirname, '..', 'src', 'sdf.js'), 'utf8') + '\nreturn GSXS;')();
const core = fs.readFileSync(require('path').join(__dirname, '..', 'src', 'real_core.js'), 'utf8');
const gsxCurv = new Function(core.slice(core.indexOf('function gsxCurv'), core.indexOf('// SDF -> indexed BufferGeometry')) + '\nreturn gsxCurv;')();
let thinSrc = core.slice(core.indexOf('function gsxThin'), core.indexOf('// mirror an indexed or plain geometry'));
thinSrc = thinSrc.replace("d2 * d2 * l1)) { ok = false; break; }", "d2 * d2 * l1)) { CNT[0]++; ok = false; break; }")
  .replace("gn > 16 * hm * hm * dt) { ok = false; break; }", "gn > 16 * hm * hm * dt) { CNT[1]++; ok = false; break; }");
if (thinSrc.indexOf('CNT[0]++') < 0 || thinSrc.indexOf('CNT[1]++') < 0) throw new Error('anchors');
const CNT = [0, 0];
const gsxThin = new Function('CNT', thinSrc + '\nreturn gsxThin;')(CNT);
function stats(m, h, cv) {
  var I = m.idx, P = m.pos, nt = I.length / 3, long = 0, comb = 0, worst = 0, R = Math.pow(1.6 * h, 2);
  for (var t = 0; t < nt; t++) {
    var a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2];
    var l = function (u, v) { var x = P[u * 3] - P[v * 3], y = P[u * 3 + 1] - P[v * 3 + 1], z = P[u * 3 + 2] - P[v * 3 + 2]; return x * x + y * y + z * z; };
    var l1 = l(a, b), l2 = l(a, c), l3 = l(b, c), lm = Math.max(l1, l2, l3);
    if (lm <= R) continue;
    long++;
    var hx = Math.max(cv[a], cv[b], cv[c]), hn = Math.min(cv[a], cv[b], cv[c]), hs = hx - hn;
    if (hs > 0.12 && (hx > 0.25 || hn < -0.2)) {
      var g12 = 0.5 * (l1 + l2 - l3), dt = l1 * l2 - g12 * g12, d1 = cv[b] - cv[a], d2 = cv[c] - cv[a], g2 = (d1 * d1 * l2 - 2 * d1 * d2 * g12 + d2 * d2 * l1) / dt, ext = hs / Math.sqrt(g2) / h;
      if (ext > 1.6) { comb++; worst = Math.max(worst, ext); }
    }
  }
  return 'long ' + long + ' comb ' + comb + ' widest ' + worst.toFixed(1) + 'h';
}
function run(name, s, h) {
  var m = GSXS.mesh(s, h, { iters: 1 }), H = gsxCurv(m);
  m.cv = null; var t0 = Date.now(); var a = gsxThin(m, h, null); var ta = Date.now() - t0;
  // curvature carried by hand for the statistics of the plain run
  m.cv = H; CNT[0] = CNT[1] = 0; t0 = Date.now(); var b = gsxThin(m, h, null); var tb = Date.now() - t0;
  // for the plain run, redo with cv carried but the rules off: emulate by a copy of the routine without CV
  console.log(name.padEnd(30), 'raw', m.tris, '| plain', a.tris, ta + 'ms', '| rules', b.tris, tb + 'ms', stats(b, h, b.cv), '| refused spread', CNT[0], 'uneven', CNT[1]);
}
var S = GSXS;
run('tube r1', S.cyl('x', -15, 15, 0.13, 0.21, 1, 0.2), 0.4);
run('tube r3', S.cyl('x', -15, 15, 0.13, 0.21, 3, 0.4), 0.4);
run('tube r3 skew', S.rotZ(S.cyl('x', -15, 15, 0.13, 0.21, 3, 0.4), 17, 0, 0), 0.4);
run('drum r19 rim .45', S.cyl('x', -6, 6, 0.13, 0.21, 19, 0.45), 0.36);
run('drum r19 sharp', S.cyl('x', -6, 6, 0.13, 0.21, 19, 0), 0.36);
run('box r1.5', S.rotZ(S.box(-12.13, 12.13, -8.21, 8.21, -3.37, 3.37, 1.5), 23, 0, 0), 0.5);
run('box r0', S.rotZ(S.box(-12.13, 12.13, -8.21, 8.21, -3.37, 3.37, 0), 23, 0, 0), 0.5);
run('plate with a bulge', S.smax ? S.union(S.box(-15, 15, -15, 15, -3, 0, 0.6), S.ellipsoid(0, 0, -6, 9, 12, 8)) : S.box(-15, 15, -15, 15, -3, 0, 0.6), 0.42);
run('plate, blended bulge', S.blend(1.6, S.box(-15, 15, -15, 15, -3, 0, 0.6), S.ellipsoid(0, 0, -6, 9, 12, 8)), 0.42);
