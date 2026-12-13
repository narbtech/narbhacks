// usage: node tools/sdf_edges.js   (DBG=<name part> lists curvature outliers and folded triangles of that shape)
// The mesher's sharp-edge handling on test solids: snapped vertices, the ring beside each edge (distance in cells),
// triangles that face backwards (flips), collapsed ones (slivers) and the range of the curvature attribute.
const fs = require('fs');
const GSXS = new Function(fs.readFileSync(require('path').join(__dirname, '..', 'src', 'sdf.js'), 'utf8') + '\nreturn GSXS;')();
const core = fs.readFileSync(require('path').join(__dirname, '..', 'src', 'real_core.js'), 'utf8');
const gsxCurv = new Function(core.slice(core.indexOf('function gsxCurv'), core.indexOf('// SDF -> indexed BufferGeometry')) + '\nreturn gsxCurv;')();
function check(name, s, h, opt) {
  var o = Object.assign({ iters: 1 }, opt || {}), t0 = Date.now(), m = GSXS.mesh(s, h, o), ms = Date.now() - t0, H = gsxCurv(m);
  var P = m.pos, N = m.nor, I = m.idx, fl = m.fl, nv = m.verts, nt = I.length / 3;
  // ring-1 distance to the nearest flagged neighbour polyline (brute force over flagged-flagged mesh edges)
  var segs = [], ring = new Uint8Array(nv);
  for (var t = 0; t < nt; t++) {
    var a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2], q = [a, b, c];
    for (var k = 0; k < 3; k++) { var u = q[k], v = q[(k + 1) % 3]; if (fl[u] && fl[v] && u < v) segs.push([u, v]); }
    if (fl[a] || fl[b] || fl[c]) q.forEach(function (x) { if (!fl[x]) ring[x] = 1; });
  }
  var ds = [], bad = 0, flips = 0, slivers = 0;
  for (var r = 0; r < nv; r++) {
    if (!ring[r]) continue;
    var best = 1e9;
    for (var j = 0; j < segs.length; j++) {
      var u2 = segs[j][0] * 3, v2 = segs[j][1] * 3, dx = P[v2] - P[u2], dy = P[v2 + 1] - P[u2 + 1], dz = P[v2 + 2] - P[u2 + 2], dl = dx * dx + dy * dy + dz * dz;
      var s2 = dl > 1e-18 ? ((P[r * 3] - P[u2]) * dx + (P[r * 3 + 1] - P[u2 + 1]) * dy + (P[r * 3 + 2] - P[u2 + 2]) * dz) / dl : 0; s2 = Math.max(0, Math.min(1, s2));
      var ex = P[r * 3] - P[u2] - dx * s2, ey = P[r * 3 + 1] - P[u2 + 1] - dy * s2, ez = P[r * 3 + 2] - P[u2 + 2] - dz * s2, d = Math.sqrt(ex * ex + ey * ey + ez * ez);
      if (d < best) best = d;
    }
    ds.push(best / h);
  }
  for (t = 0; t < nt; t++) {
    var i0 = I[t * 3] * 3, i1 = I[t * 3 + 1] * 3, i2 = I[t * 3 + 2] * 3;
    var ux = P[i1] - P[i0], uy = P[i1 + 1] - P[i0 + 1], uz = P[i1 + 2] - P[i0 + 2], vx = P[i2] - P[i0], vy = P[i2 + 1] - P[i0 + 1], vz = P[i2 + 2] - P[i0 + 2];
    var cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx, cl = Math.sqrt(cx * cx + cy * cy + cz * cz);
    if (cl < 2e-4) { slivers++; continue; }
    var sx = N[i0] + N[i1] + N[i2], sy = N[i0 + 1] + N[i1 + 1] + N[i2 + 1], sz = N[i0 + 2] + N[i1 + 2] + N[i2 + 2];
    if (cx * sx + cy * sy + cz * sz < 0) flips++;
  }
  ds.sort(function (x, y) { return x - y; });
  var qq = function (p) { return ds.length ? ds[Math.min(ds.length - 1, Math.floor(p * ds.length))].toFixed(2) : '-'; };
  var hs = Array.from(H), mn = Math.min.apply(null, hs), mx = Math.max.apply(null, hs), nfl = 0, ncc = 0;
  for (r = 0; r < nv; r++) { if (fl[r]) nfl++; if (fl[r] & 4) ncc++; }
  console.log(name.padEnd(34), 'v', nv, 'flag', nfl, 'ccv', ncc, 'ring', ds.length, 'd/h min', qq(0), 'p5', qq(0.05), 'med', qq(0.5), 'p95', qq(0.95), 'max', qq(0.999), '| flips', flips, 'slivers', slivers, '| H', mn.toFixed(2), mx.toFixed(2), '|', ms, 'ms');
  if (process.env.DBG && name.indexOf(process.env.DBG) >= 0) {
    var n = 0;
    for (r = 0; r < nv && n < 14; r++) if (Math.abs(H[r]) > 1.7) { n++; console.log('   H', H[r].toFixed(2), 'fl', fl[r], 'p', P[r * 3].toFixed(3), P[r * 3 + 1].toFixed(3), P[r * 3 + 2].toFixed(3), 'n', N[r * 3].toFixed(2), N[r * 3 + 1].toFixed(2), N[r * 3 + 2].toFixed(2)); }
    n = 0;
    for (t = 0; t < nt && n < 6; t++) {
      var i0 = I[t * 3] * 3, i1 = I[t * 3 + 1] * 3, i2 = I[t * 3 + 2] * 3;
      var ux = P[i1] - P[i0], uy = P[i1 + 1] - P[i0 + 1], uz = P[i1 + 2] - P[i0 + 2], vx = P[i2] - P[i0], vy = P[i2 + 1] - P[i0 + 1], vz = P[i2 + 2] - P[i0 + 2];
      var cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx, cl = Math.sqrt(cx * cx + cy * cy + cz * cz);
      if (cl < 2e-3) continue;
      var sx = N[i0] + N[i1] + N[i2], sy = N[i0 + 1] + N[i1 + 1] + N[i2 + 1], sz = N[i0 + 2] + N[i1 + 2] + N[i2 + 2];
      if (cx * sx + cy * sy + cz * sz < 0) { n++; console.log('   flip area', (cl / 2).toFixed(4)); [i0, i1, i2].forEach(function (q) { console.log('      fl', fl[q / 3], 'p', P[q].toFixed(3), P[q + 1].toFixed(3), P[q + 2].toFixed(3), 'n', N[q].toFixed(2), N[q + 1].toFixed(2), N[q + 2].toFixed(2)); }); }
    }
  }
  return m;
}
var B = function (r, deg) { return GSXS.rotZ(GSXS.box(-6.13, 6.13, -4.21, 4.21, -3.37, 3.37, r), deg === undefined ? 23 : deg, 0, 0); };
check('sharp box, no ring pass', B(0), 0.5, { bevel: 0 });
check('sharp box', B(0), 0.5);
check('sharp box aligned', B(0, 0), 0.5);
check('box r0.1', B(0.1), 0.5);
check('box r0.3', B(0.3), 0.5);
check('box r0.375', B(0.375), 0.5);
check('box r0.6', B(0.6), 0.5);
var hole = GSXS.sub(B(0), 0, GSXS.cyl('y', 0, 9, 0.2, 0.3, 2, 0), GSXS.box(-3, 3, -9, 9, 2.6, 9, 0));
check('box, blind hole + slot', hole, 0.5);
check('box, blind hole + slot h0.36', hole, 0.36);
var cyl = GSXS.sub(GSXS.cyl('x', -10, 10, 0, 0, 9.5, 0), 0, GSXS.box(-2.4, 2.4, 8.2, 12, -1.25, 1.25, 0), GSXS.cyl('x', -12, 12, 0, 0, 4.5, 0));
check('tube with a notch', cyl, 0.36);
check('tube with a notch, thin wall', GSXS.sub(GSXS.cyl('x', -10, 10, 0, 0, 9.5, 0), 0, GSXS.cyl('x', -12, 12, 0, 0, 8.9, 0)), 0.5);
