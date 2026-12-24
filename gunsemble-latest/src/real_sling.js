// ---------------------------------------------------------------------------------------------
// Slings drawn as real webbing (2026-12-21)
// The base drew a sling as thirty flat boxes laid along its hang: a seam every inch, one flat grey, and it read as a
// plastic chain. Here a sling is one smooth strap swept along the same hang, with a woven surface (texture zone 6,
// whose along and across coordinates ride in the zone attribute, so the weave follows the strap round its curve),
// folded round the bar of a push-button swivel, doubled back through its adjuster, sewn with a box-X at the fixed
// end, with the pull tab or the pad of each style.
// Sizes from the makers: Magpul MS1 Padded, 1.25 in tubular webbing that widens to a 1.85 in pad of closed-cell
// foam sewn inside it, polymer hardware, 10 in slider (magpul.com); Blue Force Gear Vickers, 1.25 in CORDURA
// webbing, glass-reinforced nylon hardware, push-button swivels, a pull tab (blueforcegear.com, VCAS-PB-200).
var GSX_SL = { half: 15.9, b: 1.0, cr: 0.16, wire: 1.7, bar: 21, padHalf: 23.5, padB: 3.3, body: 7.6, step: 2.5 };

function gsxV3(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
function gsxN3(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function gsxX3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function gsxD3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

// an indexed mesh with smooth normals; s, t are the strap's own coordinates in mm (along, across) for the weave
function gsxSlMesh() {
  var P = [], N = [], S = [], I = [];
  var M = {
    P: P, N: N,
    v: function (p, n, s, t) { P.push(p[0], p[1], p[2]); var q = gsxN3(n); N.push(q[0], q[1], q[2]); S.push(s || 0, t || 0); return P.length / 3 - 1; },
    tri: function (a, b, c) { I.push(a, b, c); },
    // a grid of vertex rows: the winding is taken from the first quad that has area, so that faces look out
    grid: function (rows) {
      var flip = null, i, j;
      for (i = 0; i + 1 < rows.length && flip === null; i++) for (j = 0; j + 1 < rows[i].length && flip === null; j++) {
        var a = rows[i][j], b = rows[i][j + 1], c = rows[i + 1][j];
        var e1 = [P[b * 3] - P[a * 3], P[b * 3 + 1] - P[a * 3 + 1], P[b * 3 + 2] - P[a * 3 + 2]];
        var e2 = [P[c * 3] - P[a * 3], P[c * 3 + 1] - P[a * 3 + 1], P[c * 3 + 2] - P[a * 3 + 2]];
        var g = gsxX3(e1, e2);
        if (Math.hypot(g[0], g[1], g[2]) < 1e-7) continue;
        flip = gsxD3(g, [N[a * 3] + N[b * 3] + N[c * 3], N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1], N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2]]) < 0;
      }
      for (i = 0; i + 1 < rows.length; i++) for (j = 0; j + 1 < rows[i].length; j++) {
        var q0 = rows[i][j], q1 = rows[i][j + 1], q2 = rows[i + 1][j], q3 = rows[i + 1][j + 1];
        if (!flip) { I.push(q0, q1, q2, q1, q3, q2); } else { I.push(q0, q2, q1, q1, q2, q3); }
      }
      return !!flip;
    },
    out: function (tex) {
      var n = P.length / 3; if (!n) return null;
      var g = new Cr();
      g.setAttribute("position", new pn(new Float32Array(P), 3));
      g.setAttribute("normal", new pn(new Float32Array(N), 3));
      var uv = new Float32Array(n * 2); for (var i = 0; i < n * 2; i++) uv[i] = S[i] * 0.04;
      g.setAttribute("uv", new pn(uv, 2));
      if (tex) { var T = new Float32Array(n * 4); for (i = 0; i < n; i++) { T[i * 4] = 1; T[i * 4 + 1] = 6; T[i * 4 + 2] = S[i * 2]; T[i * 4 + 3] = S[i * 2 + 1]; } g.setAttribute("gsxTx", new pn(T, 4)); }
      g.setIndex(new pn(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
      g.computeBoundingBox(); g.computeBoundingSphere();
      return g;
    }
  };
  return M;
}

// the section of a strap: a stadium of half width a and half thickness b (the edges are half rounds of radius b),
// the faces crowned by cr like flattened tubular webbing. It runs round from the middle of the bottom face and
// closes on itself there, so the across coordinate t can wrap.
function gsxSlRing(a, b, cr, nf, ne) {
  var c = Math.max(a - b, 0.05), R = [], t = 0, last = null, k, th, q;
  var add = function (w, d, nw, nd) { if (last) t += Math.hypot(w - last[0], d - last[1]); var l = Math.hypot(nw, nd) || 1; R.push({ w: w, d: d, nw: nw / l, nd: nd / l, t: t }); last = [w, d]; };
  var face = function (w, sg) { var u = w / c; return [w, sg * (b + cr * (1 - u * u)), 2 * cr * w / (c * c), sg]; };
  for (k = 0; k <= nf; k++) { q = face(c * k / nf, -1); add(q[0], q[1], q[2], q[3]); }
  for (k = 1; k < ne; k++) { th = -Math.PI / 2 + Math.PI * k / ne; add(c + b * Math.cos(th), b * Math.sin(th), Math.cos(th), Math.sin(th)); }
  for (k = 0; k <= 2 * nf; k++) { q = face(c - c * k / nf, 1); add(q[0], q[1], q[2], q[3]); }
  for (k = 1; k < ne; k++) { th = Math.PI / 2 + Math.PI * k / ne; add(-c + b * Math.cos(th), b * Math.sin(th), Math.cos(th), Math.sin(th)); }
  for (k = 0; k <= nf; k++) { q = face(-c + c * k / nf, -1); add(q[0], q[1], q[2], q[3]); }
  return R;
}
// the top of that section at w (its crown), for things sewn or laid on it
function gsxSlTop(a, b, cr, w) { var c = Math.max(a - b, 0.05), u = Math.min(Math.abs(w) / c, 1); return b + cr * (1 - u * u); }

// sweep a section along frames F[i] = { p, w, d, s } (w across, d through the strap; units, mm); ring(i) gives the
// section at frame i (the same point count every time). caps: frame indexes whose end is closed with a flat fan.
function gsxSlSweep(M, F, ring, caps) {
  var rows = [], i, j;
  for (i = 0; i < F.length; i++) {
    var f = F[i], R = ring(i), row = [];
    for (j = 0; j < R.length; j++) {
      var q = R[j];
      row.push(M.v([f.p[0] + f.w[0] * q.w + f.d[0] * q.d, f.p[1] + f.w[1] * q.w + f.d[1] * q.d, f.p[2] + f.w[2] * q.w + f.d[2] * q.d],
        [f.w[0] * q.nw + f.d[0] * q.nd, f.w[1] * q.nw + f.d[1] * q.nd, f.w[2] * q.nw + f.d[2] * q.nd], f.s, q.t));
    }
    rows.push(row);
  }
  M.grid(rows);
  (caps || []).forEach(function (k) {
    var f = F[k], R = ring(k), o = k === 0 ? F[1] : F[k - 1];
    var out = gsxN3([f.p[0] - o.p[0], f.p[1] - o.p[1], f.p[2] - o.p[2]]);
    var ids = [], c0 = M.v(f.p, out, f.s, 0);
    for (j = 0; j + 1 < R.length; j++) ids.push(M.v([f.p[0] + f.w[0] * R[j].w + f.d[0] * R[j].d, f.p[1] + f.w[1] * R[j].w + f.d[1] * R[j].d, f.p[2] + f.w[2] * R[j].w + f.d[2] * R[j].d], out, f.s, R[j].t));
    // fan winding: faces out of the end
    var a = ids[0], b = ids[1];
    var e1 = [M.P[a * 3] - M.P[c0 * 3], M.P[a * 3 + 1] - M.P[c0 * 3 + 1], M.P[a * 3 + 2] - M.P[c0 * 3 + 2]];
    var e2 = [M.P[b * 3] - M.P[c0 * 3], M.P[b * 3 + 1] - M.P[c0 * 3 + 1], M.P[b * 3 + 2] - M.P[c0 * 3 + 2]];
    var fl = gsxD3(gsxX3(e1, e2), out) < 0;
    for (j = 0; j < ids.length; j++) { var p = ids[j], n = ids[(j + 1) % ids.length]; if (fl) M.tri(c0, n, p); else M.tri(c0, p, n); }
  });
}

// a turned part: profile [[r, h], ...] round the axis ax through o (ref: any direction across the axis). Corners
// sharper than 35 degrees keep a hard edge; gentler ones are smoothed.
function gsxSlLathe(M, prof, seg, o, ax, ref) {
  ax = gsxN3(ax);
  var X = gsxN3(gsxX3(ax, ref)), Y = gsxX3(ax, X), V = [], i, k;
  var sn = []; for (i = 0; i + 1 < prof.length; i++) { var dr = prof[i + 1][0] - prof[i][0], dh = prof[i + 1][1] - prof[i][1], l = Math.hypot(dr, dh) || 1; sn.push([dh / l, -dr / l]); }
  for (i = 0; i < prof.length; i++) {
    var a = sn[Math.max(0, i - 1)], b = sn[Math.min(sn.length - 1, i)];
    if (i === 0 || i === prof.length - 1 || a[0] * b[0] + a[1] * b[1] > 0.82) V.push({ r: prof[i][0], h: prof[i][1], n: gsxN3([a[0] + b[0], a[1] + b[1], 0]) });
    else { V.push({ r: prof[i][0], h: prof[i][1], n: [a[0], a[1]] }); V.push({ r: prof[i][0], h: prof[i][1], n: [b[0], b[1]] }); }
  }
  var rows = [];
  for (k = 0; k <= seg; k++) {
    var al = 2 * Math.PI * k / seg, e = [X[0] * Math.cos(al) + Y[0] * Math.sin(al), X[1] * Math.cos(al) + Y[1] * Math.sin(al), X[2] * Math.cos(al) + Y[2] * Math.sin(al)], row = [];
    for (i = 0; i < V.length; i++) row.push(M.v([o[0] + e[0] * V[i].r + ax[0] * V[i].h, o[1] + e[1] * V[i].r + ax[1] * V[i].h, o[2] + e[2] * V[i].r + ax[2] * V[i].h],
      [e[0] * V[i].n[0] + ax[0] * V[i].n[1], e[1] * V[i].n[0] + ax[1] * V[i].n[1], e[2] * V[i].n[0] + ax[2] * V[i].n[1]], 0, 0));
    rows.push(row);
  }
  M.grid(rows);
}

// a round wire along a polyline in 3D whose corners are rounded with radius rc
function gsxSlWire(M, pts, rad, rc, nrm) {
  var P = [pts[0]], i, k;
  for (i = 1; i + 1 < pts.length; i++) {
    var a = pts[i - 1], b = pts[i], c = pts[i + 1];
    var u = gsxN3([a[0] - b[0], a[1] - b[1], a[2] - b[2]]), v = gsxN3([c[0] - b[0], c[1] - b[1], c[2] - b[2]]);
    var ang = Math.acos(Math.max(-1, Math.min(1, gsxD3(u, v)))), tn = rc / Math.tan(ang / 2);
    tn = Math.min(tn, 0.45 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), 0.45 * Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]));
    var p0 = gsxV3(b, u, tn), p1 = gsxV3(b, v, tn);
    for (k = 0; k <= 6; k++) { var f = k / 6, g = 1 - f; P.push([g * g * p0[0] + 2 * g * f * b[0] + f * f * p1[0], g * g * p0[1] + 2 * g * f * b[1] + f * f * p1[1], g * g * p0[2] + 2 * g * f * b[2] + f * f * p1[2]]); }
  }
  P.push(pts[pts.length - 1]);
  var F = [];
  for (i = 0; i < P.length; i++) {
    var t = gsxN3([P[Math.min(i + 1, P.length - 1)][0] - P[Math.max(i - 1, 0)][0], P[Math.min(i + 1, P.length - 1)][1] - P[Math.max(i - 1, 0)][1], P[Math.min(i + 1, P.length - 1)][2] - P[Math.max(i - 1, 0)][2]]);
    var w = gsxN3(gsxX3(nrm, t));
    F.push({ p: P[i], w: w, d: gsxX3(t, w), s: 0 });
  }
  var R = []; for (k = 0; k <= 10; k++) { var th = 2 * Math.PI * k / 10; R.push({ w: rad * Math.cos(th), d: rad * Math.sin(th), nw: Math.cos(th), nd: Math.sin(th), t: 0 }); }
  gsxSlSweep(M, F, function () { return R; }, []);
}

// a sewn thread on a surface: a row of short raised stitches from a to b (world points), lying on the face whose
// normal is n
function gsxSlStitches(M, a, b, n, pitch) {
  var L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), cnt = Math.max(2, Math.round(L / pitch)), dir = gsxN3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  var w = gsxN3(gsxX3(n, dir)), half = 0.4 * L / cnt;
  var sc = [0.15, 0.75, 1, 0.75, 0.15], ofs = [-1, -0.62, 0, 0.62, 1];
  for (var k = 0; k < cnt; k++) {
    var c = gsxV3(a, dir, L * (k + 0.5) / cnt), F = [];
    for (var i = 0; i < 5; i++) F.push({ p: gsxV3(c, dir, half * ofs[i]), w: w, d: n, s: 0, sc: sc[i] });
    gsxSlSweep(M, F, function (i) {
      var R = [], s = F[i].sc; for (var j = 0; j <= 6; j++) { var th = Math.PI * 2 * j / 6; R.push({ w: 0.5 * s * Math.cos(th), d: 0.34 * s * Math.sin(th), nw: Math.cos(th) / 0.5, nd: Math.sin(th) / 0.34, t: 0 }); }
      return R;
    }, []);
  }
}

// kit pieces placed in a strap frame: x along the strap, y across it, z through it
function gsxSlPut(g, f) {
  var P = g.attributes.position, N = g.attributes.normal, i, x, y, z;
  for (i = 0; i < P.count; i++) {
    x = P.getX(i); y = P.getY(i); z = P.getZ(i);
    P.setXYZ(i, f.p[0] + f.T[0] * x + f.w[0] * y + f.d[0] * z, f.p[1] + f.T[1] * x + f.w[1] * y + f.d[1] * z, f.p[2] + f.T[2] * x + f.w[2] * y + f.d[2] * z);
    if (N) { x = N.getX(i); y = N.getY(i); z = N.getZ(i); N.setXYZ(i, f.T[0] * x + f.w[0] * y + f.d[0] * z, f.T[1] * x + f.w[1] * y + f.d[1] * z, f.T[2] * x + f.w[2] * y + f.d[2] * z); }
  }
  P.needsUpdate = true; if (N) N.needsUpdate = true;
  return g;
}

// the hang of a sling: fn(m) for m in 0..1, sampled by length. at(s) gives the frame at s mm from the front end;
// the strap's faces look along `face` (the sling hangs in a plane across it)
function gsxSlPath(fn, face) {
  var n = 600, P = [], S = [0], k;
  for (k = 0; k <= n; k++) P.push(fn(k / n));
  for (k = 1; k <= n; k++) S.push(S[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1], P[k][2] - P[k - 1][2]));
  var L = S[n];
  var pos = function (s) {
    s = Math.max(0, Math.min(L, s));
    var lo = 0, hi = n; while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (S[mid] <= s) lo = mid; else hi = mid; }
    var f = (s - S[lo]) / Math.max(S[hi] - S[lo], 1e-9);
    return [P[lo][0] + (P[hi][0] - P[lo][0]) * f, P[lo][1] + (P[hi][1] - P[lo][1]) * f, P[lo][2] + (P[hi][2] - P[lo][2]) * f];
  };
  var tw = !Array.isArray(face);
  var at = function (s) {
    var p = pos(s), a = pos(Math.max(0, s - 1.5)), b = pos(Math.min(L, s + 1.5));
    var T = gsxN3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), w;
    if (tw) {
      // "twist": swivels under the gun take the strap with its width across the gun (z); it turns a quarter turn
      // over the first and last stretch (face.ends of the length) so that it hangs face out in between, the face the
      // tails and hardware lie on looking to +z (the side the hero view shows); face.sg -1 turns it the other way
      var m = s / Math.max(L, 1e-6), e = face.ends || 0.14, S = Math.PI / 2 * gsxSm(m / e) * gsxSm((1 - m) / e) * (face.sg || 1);
      var wr = gsxN3(gsxV3([0, 0, 1], T, -T[2])), wf = gsxN3(gsxX3([0, 0, 1], T));
      w = gsxN3([wr[0] * Math.cos(S) + wf[0] * Math.sin(S), wr[1] * Math.cos(S) + wf[1] * Math.sin(S), wr[2] * Math.cos(S) + wf[2] * Math.sin(S)]);
    } else w = gsxN3(gsxX3(face, T));
    return { p: p, T: T, w: w, d: gsxX3(T, w), s: s };
  };
  return { L: L, at: at, sOf: function (m) { return S[Math.max(0, Math.min(n, Math.round(m * n)))]; } };
}

// frames along the path from s0 to s1 at an offset off through the strap
function gsxSlFrames(H, s0, s1, off, step) {
  var cnt = Math.max(2, Math.ceil(Math.abs(s1 - s0) / (step || GSX_SL.step))), F = [];
  for (var k = 0; k <= cnt; k++) { var s = s0 + (s1 - s0) * k / cnt, f = H.at(s); F.push({ p: gsxV3(f.p, f.d, off), w: f.w, d: f.d, s: s, T: f.T }); }
  return F;
}

// the strap folded round a swivel's bar at sb: from the main layer (off -rw) round the bar to the tail (off +rw).
// dir -1: the swivel is towards the front end (smaller s), +1 towards the back.
function gsxSlFold(M, H, sb, dir, ring, rw) {
  var f = H.at(sb), F = [];
  for (var k = 0; k <= 14; k++) {
    var ph = Math.PI * k / 14, sp = Math.sin(ph), cp = Math.cos(ph);
    var u = [dir * f.T[0] * sp - f.d[0] * cp, dir * f.T[1] * sp - f.d[1] * cp, dir * f.T[2] * sp - f.d[2] * cp];
    F.push({ p: gsxV3(f.p, u, rw), w: f.w, d: u, s: sb + dir * rw * ph });
  }
  gsxSlSweep(M, F, function () { return ring; }, []);
}

// the round-wire loop of a swivel from o along the strap to the bar at fb, wide enough for a strap of half width A;
// its legs start at +-y0 inside the swivel's body
function gsxSlLoop(M, o, fb, face, A, y0) {
  var T = gsxN3([fb.p[0] - o[0], fb.p[1] - o[1], fb.p[2] - o[2]]), Lb = Math.hypot(fb.p[0] - o[0], fb.p[1] - o[1], fb.p[2] - o[2]);
  // the bar lies along the strap's width where it folds round it
  var W = Array.isArray(face) ? gsxN3(gsxX3(face, T)) : gsxN3(gsxV3(fb.w, T, -gsxD3(fb.w, T))), y = A + 1.3 + GSX_SL.wire;
  var P = function (x, yy) { return [o[0] + T[0] * x + W[0] * yy, o[1] + T[1] * x + W[1] * yy, o[2] + T[2] * x + W[2] * yy]; };
  gsxSlWire(M, [P(0.5, y0), P(6.5, y0 + 2), P(Math.max(10, Lb - 8), y), P(Lb, y), P(Lb, -y), P(Math.max(10, Lb - 8), -y), P(6.5, -y0 - 2), P(0.5, -y0)], GSX_SL.wire, 3.0, Array.isArray(face) ? face : gsxN3(gsxX3(T, W)));
  return T;
}
// a push-button swivel at the sling point o: a drum in the gun's QD cup (axis along face), its loop reaching along
// the strap to the bar at H.at(sb)
function gsxSlSwivel(M, H, o, sb, face, A) {
  var T = gsxSlLoop(M, o, H.at(sb), face, A, 6.2), R = GSX_SL.body;
  // the drum's axis points out of the gun (the stem, at -h, goes into the cup)
  face = [0, 0, o[2] < 0 ? -1 : 1];
  // drum with a chamfered face, a groove, the stem into the socket and the push button outside
  gsxSlLathe(M, [[0, -6.1], [2.6, -6.1], [3.3, -5.5], [3.3, -4.7], [6.9, -4.7], [R, -4.0], [R, 0.6], [R - 0.7, 1.1], [R - 0.7, 2.1], [R, 2.6], [R, 4.6], [R - 0.6, 5.2], [5.0, 5.2], [5.0, 8.0], [0, 8.0]], 32, o, face, T);
}
// a stud swivel under a stock: the stud comes down from the wood (along -up) to an eye at o, a cross pin through the
// eye, and the loop swinging on it out to the bar
function gsxSlStudSwivel(M, H, o, sb, face, up, A, own) {
  var T = gsxSlLoop(M, o, H.at(sb), face, A, 3.2);
  if (!Array.isArray(face)) face = [0, 0, 1];
  gsxSlLathe(M, [[0, -3.6], [3.6, -3.6], [4.5, -2.7], [4.5, 2.7], [3.6, 3.6], [0, 3.6]], 24, o, face, T);
  // own: the gun draws the stud (its eye at o), so only the swivel's body round the eye and the pin are drawn
  if (!own) gsxSlLathe(M, [[0, 4.0], [3.1, 4.0], [3.1, 9.4], [4.6, 10.4], [4.6, 12.5], [0, 12.5]], 20, o, up, T);
  gsxSlLathe(M, [[0, -5.2], [2.0, -5.2], [2.0, 5.2], [0, 5.2]], 12, o, face, T);
}

// a loop fixed to the gun's side (the AK's sling loops): a round-wire staple whose bar the strap folds round at
// H.at(sb), its legs running straight to the gun's surface at z = zs, peened over a small plate there
function gsxSlStaple(M, kit, H, sb, zs, A) {
  var f = H.at(sb), y = A + 1.3 + GSX_SL.wire, sg = zs > f.p[2] ? 1 : -1, Z = [0, 0, sg], L = Math.abs(zs + 0.4 * sg - f.p[2]);
  var b1 = gsxV3(f.p, f.w, y), b2 = gsxV3(f.p, f.w, -y), e1 = gsxV3(b1, Z, L), e2 = gsxV3(b2, Z, L);
  gsxSlWire(M, [e1, b1, b2, e2], GSX_SL.wire, 3.0, f.T);
  // the plate on the surface (into the gun by 0.6, standing 1.6 proud) and the peened heads of the legs on it
  var Tp = gsxN3([f.T[0], f.T[1], 0]), Wp = gsxN3(gsxX3([0, 0, 1], Tp)), fr = { p: [f.p[0], f.p[1], zs], T: Tp, w: Wp, d: [0, 0, sg] };
  kit.add("steel", gsxSlPut(z(-5.5, 5.5, -(y + 4.5), y + 4.5, -1.6, 0.6, 1.1), fr));
  [e1, e2].forEach(function (e) { gsxSlLathe(M, [[0, 0], [2.7, 0], [2.4, 0.7], [1.5, 1.2], [0, 1.4]], 16, [e[0], e[1], zs - 1.6 * sg], [0, 0, -sg], Tp); });
}

// stitches on the outer face of a layer (off through the strap) between path positions: a box with an X
function gsxSlBoxX(M, H, s0, s1, off, half, Sp) {
  var top = off + gsxSlTop(Sp.A, Sp.B, Sp.cr, half) - 0.02;
  var pt = function (s, w) { var f = H.at(s); return [f.p[0] + f.w[0] * w + f.d[0] * top, f.p[1] + f.w[1] * w + f.d[1] * top, f.p[2] + f.w[2] * w + f.d[2] * top]; };
  var n = H.at((s0 + s1) / 2).d;
  [[s0, -half, s1, -half], [s0, half, s1, half], [s0, -half, s0, half], [s1, -half, s1, half], [s0, -half, s1, half], [s0, half, s1, -half]].forEach(function (l) {
    gsxSlStitches(M, pt(l[0], l[1]), pt(l[2], l[3]), n, 3.1);
  });
}

// an M1907 claw hook on the end of a strap, in the strap frame (the strap's end at x = 9 cd, its outer face at top,
// the face it hooks into drop mm lower): a plate riveted to the strap's end with three bevel-headed rivets
// (atthefront.com: claw hooks "secured with 3 bevel headed rivets"), its claw bending down past the end into a pair
// of holes
function gsxSlFrog(A, top, cd, drop) {
  var w = A - 2.6, P = [], X = function (a, b) { return cd > 0 ? [a, b] : [-b, -a]; };
  var x0 = X(-16, 8.6), x1 = X(6.4, 10.6), wc = w - 3.5;
  P.push(z(x0[0], x0[1], -w, w, top + 0.05, top + 1.3, 0.6));
  P.push(z(x1[0], x1[1], -wc, wc, top - drop - 1.2, top + 1.3, 1.0));
  P.push(de(1.9, -wc, wc, cd * 8.6, top + 0.6, 14));
  [[-12, 0], [-4.5, -7], [-4.5, 7]].forEach(function (q) {
    P.push(Q(2.5, top + 1.0, top + 1.5, cd * q[0], q[1], 14), Q(1.8, top + 1.4, top + 2.0, cd * q[0], q[1], 14));
  });
  return P;
}

// a whole sling along fn (front end at m 0, back end at m 1); the strap's faces look along `face`.
// opt: half (strap half width, mm), b (half thickness), mat (strap material: webbing and canvas are woven, leather
// and rubber are not), swivel ("qd" drums in side cups, "stud" swivels under a stock, with up pointing into the
// stock, "staple" loops fixed to the gun's side, its surface at z = zs [front, back]), bar (mm from a sling point to
// the bar the strap folds round),
// adj (m of the adjuster; null: the front end is sewn like the back), hw (adjuster material), tab (pull tab),
// pad ([m0, m1] of a shoulder pad), padHalf, padB, padMat, buckle (a metal buckle's material instead of a slider),
// edge (stitched edges).
// Per end ([front, back]): swivels (kinds, "none" where the gun draws its own loop and the strap folds round its
// bar at the path's end), bars (mm to the bar), ups (stud directions); ownStud: the gun draws the studs.
// M1907-style leather: frog (the hooks' material; the front tail ends in a hook at adj), frogR (m where the back
// tail ends in a hook), layer ([m0, m1] of a second strap on the outer face, hooked at its front end, a D ring at its
// back end), keepers (m of leather keepers round the strap), holes (the adjustment holes)
function gsxSlBuild(fn, face, opt) {
  var H = gsxSlPath(fn, face), L = H.L, Lb = opt.bar == null ? GSX_SL.bar : opt.bar;
  var A = opt.half || GSX_SL.half, B = opt.b || GSX_SL.b, mat = opt.mat || "webbing", woven = mat === "webbing" || mat === "canvas";
  var cr = woven ? GSX_SL.cr : 0.08, rw = GSX_SL.wire + B, Sp = { A: A, B: B, cr: cr };
  var web = gsxSlMesh(), thr = gsxSlMesh(), met = gsxSlMesh(), kit = new U(), ring = gsxSlRing(A, B, cr, 3, 6);
  var R1 = function () { return ring; };
  var sF = opt.bars ? opt.bars[0] : Lb, sR = L - (opt.bars ? opt.bars[1] : Lb);
  // the main layer, end to end
  gsxSlSweep(web, gsxSlFrames(H, sF, sR, -rw), R1, []);
  // a sewn end: folded round the swivel's bar and sewn down with a box-X
  var sewn = function (sb, dir) {
    gsxSlFold(web, H, sb, dir, ring, rw);
    var tl = 52, FT = gsxSlFrames(H, sb, sb - dir * tl, rw);
    gsxSlSweep(web, FT, R1, [FT.length - 1]);
    var a = sb - dir * (tl - 8), b = sb - dir * 12;
    gsxSlBoxX(thr, H, Math.min(a, b), Math.max(a, b), rw, A - 3.4, Sp);
  };
  var top = rw + B + cr, bot = -rw - B - cr;
  if (opt.frogR != null) {
    gsxSlFold(web, H, sR, 1, ring, rw);
    var sAR = Math.min(sR - 40, H.sOf(opt.frogR)), FR = gsxSlFrames(H, sR, sAR - 9, rw);
    gsxSlSweep(web, FR, R1, [FR.length - 1]);
    var hkR = gsxSlFrog(A, top, -1, 2 * rw); hkR.forEach(function (g) { gsxSlPut(g, H.at(sAR)); }); kit.add(opt.frog || "brass", hkR);
  } else sewn(sR, 1);
  // a leather strap's edges are sewn through: a row of stitches 3 mm in from each edge, on both faces
  if (opt.edge) {
    var eT = gsxSlTop(A, B, cr, A - 3) - 0.02;
    for (var eg = -1; eg <= 1; eg += 2) for (var ef = -1; ef <= 1; ef += 2) {
      for (var es = sF + 4; es < sR - 5; es += 24) {
        var ee = Math.min(es + 24, sR - 4), fa0 = H.at(es), fa1 = H.at(ee);
        gsxSlStitches(thr, gsxV3(gsxV3(fa0.p, fa0.w, eg * (A - 3)), fa0.d, -rw + ef * eT), gsxV3(gsxV3(fa1.p, fa1.w, eg * (A - 3)), fa1.d, -rw + ef * eT), [fa0.d[0] * ef, fa0.d[1] * ef, fa0.d[2] * ef], 3.4);
      }
    }
  }
  if (opt.adj == null) sewn(sF, -1);
  else {
    // the front end runs through its swivel and back to the adjuster
    gsxSlFold(web, H, sF, -1, ring, rw);
    var sA = Math.max(sF + 40, H.sOf(opt.adj)), tailF = sA + (opt.frog ? 9 : opt.tab ? 36 : 30);
    var FT = gsxSlFrames(H, sF, tailF, rw);
    gsxSlSweep(web, FT, R1, [FT.length - 1]);
    // the tail's end is folded under and sewn: a bar tack across it (under the pull tab when there is one)
    if (!opt.tab && !opt.frog) {
      var fe = H.at(tailF - 6), topT = rw + gsxSlTop(A, B, cr, 0) - 0.02;
      gsxSlStitches(thr, gsxV3(gsxV3(fe.p, fe.d, topT), fe.w, -(A - 4)), gsxV3(gsxV3(fe.p, fe.d, topT), fe.w, A - 4), fe.d, 2.2);
    }
    var fa = H.at(sA), hs = rw + B + 0.25, yo = A + 3.9, yi = A + 0.4, z0 = hs, z1 = hs + 2.7, adj;
    if (opt.frog) adj = gsxSlFrog(A, top, 1, 2 * rw);
    else if (opt.buckle) {
      // a cast buckle: frame and centre bar, thinner and with smaller radii than a moulded slider
      yo = A + 2.8; z1 = hs + 1.8;
      adj = [z(-8.5, -5.3, -yo, yo, -z1, z1, 0.8), z(5.3, 8.5, -yo, yo, -z1, z1, 0.8), z(-1.1, 1.1, -yo, yo, z0 - 0.2, z1, 0.5),
        z(-8.5, 8.5, yi, yo, -z1, z1, 0.8), z(-8.5, 8.5, -yo, -yi, -z1, z1, 0.8)];
    } else {
      // a moulded slider round both layers, two bars across each face
      adj = [
        z(-10.5, -3.4, -yo, yo, z0, z1, 1.2), z(3.4, 10.5, -yo, yo, z0, z1, 1.2),
        z(-10.5, -3.4, -yo, yo, -z1, -z0, 1.2), z(3.4, 10.5, -yo, yo, -z1, -z0, 1.2),
        z(-1.5, 1.5, -yo, yo, z0 - 0.1, z1 - 0.6, 0.7),
        z(-10.5, 10.5, yi, yo, -z1, z1, 1.4), z(-10.5, 10.5, -yo, -yi, -z1, z1, 1.4)
      ];
    }
    adj.forEach(function (g) { gsxSlPut(g, fa); });
    kit.add(opt.frog || opt.buckle || opt.hw || "polymer", adj);
    // pull tab: a moulded tab on the end of the tail, ribbed for the fingers
    if (opt.tab) {
      var ft = H.at(tailF - 2), tz = rw, th = Math.min(13, A - 2.9);
      var tab = [z(-14, 16, -th, th, tz - 2.4, tz + 2.6, 2.2)];
      for (var r = 0; r < 4; r++) tab.push(z(-6 + r * 5.5, -4 + r * 5.5, -(th - 2.5), th - 2.5, tz + 2.2, tz + 3.4, 0.6));
      tab.forEach(function (g) { gsxSlPut(g, ft); });
      kit.add("rubber", tab);
    }
  }
  // a second strap on the outer face (the M1907's short strap where it lies along the long one), hooked into the
  // long strap at its front end
  var hm = gsxSlMesh(), bm = gsxSlMesh();
  if (opt.layer) {
    var l0 = H.sOf(opt.layer[0]), l1 = H.sOf(opt.layer[1]), FL = gsxSlFrames(H, l0, l1, rw);
    gsxSlSweep(web, FL, R1, [0, FL.length - 1]);
    var hkL = gsxSlFrog(A, top, -1, 2 * rw); hkL.forEach(function (g) { gsxSlPut(g, H.at(l0 + 9)); }); kit.add(opt.frog || "brass", hkL);
    // the D ring round both straps at the short strap's back end, its end stitched down over about 2 in
    var fd = H.at(l1 + 2), yd = A + 2.4, dT = top + 2.2, dB = bot - 2.2;
    var DP = function (y, d) { return gsxV3(gsxV3(fd.p, fd.w, y), fd.d, d); };
    gsxSlWire(bm, [DP(0, dT), DP(yd, dT), DP(yd, dB + 4), DP(yd - 4, dB), DP(-yd + 4, dB), DP(-yd, dB + 4), DP(-yd, dT), DP(0, dT)], 1.5, 3.0, fd.T);
    gsxSlBoxX(thr, H, l1 - 52, l1 - 8, rw, A - 3.4, Sp);
  }
  // M1907 adjustment holes: pairs 1.25 in apart along the strap's middle, the holes of a pair 0.5 in apart
  // (atthefront.com), in the long strap and the short one
  if (opt.holes) {
    var hole = function (s, off) { var f = H.at(s); gsxSlLathe(hm, [[0, 0], [1.9, 0], [1.9, 0.05], [0, 0.05]], 12, gsxV3(f.p, f.d, off + 0.02), f.d, f.T); };
    for (var hs = sF + 70; hs < sR - 70; hs += 31.75) { hole(hs, -rw + B + cr); hole(hs + 12.7, -rw + B + cr); }
    if (opt.layer) for (hs = l0 + 40; hs < l1 - 60; hs += 31.75) { hole(hs, rw + B + cr); hole(hs + 12.7, rw + B + cr); }
  }
  // leather keepers (5/8 in wide, atthefront.com): a loop of leather round the strap and whatever lies on it
  (opt.keepers || []).forEach(function (m) {
    var kp = z(-7.9, 7.9, -(A + 1.5), A + 1.5, bot - 1.5, top + 1.5, 1.3);
    gsxSlPut(kp, H.at(H.sOf(m))); kit.add(mat, [kp]);
  });
  // shoulder pad: wider and thicker round a foam core, tapering into the strap at both ends, sewn across and along
  // its edges
  if (opt.pad) {
    var ph = opt.padHalf || GSX_SL.padHalf, pb = opt.padB || GSX_SL.padB, pmat = opt.padMat || mat, pcr = pmat === "webbing" ? 1.3 : 0.9;
    var p0 = H.sOf(opt.pad[0]), p1 = H.sOf(opt.pad[1]), FP = gsxSlFrames(H, p0, p1, -rw), tp = 24;
    var rings = FP.map(function (f) {
      var e = gsxSm(Math.min(f.s - p0, p1 - f.s) / tp);
      return gsxSlRing(A + 0.5 + (ph - A - 0.5) * e, B + 0.3 + (pb - B - 0.3) * e, 0.2 + (pcr - 0.2) * e, 3, 6);
    });
    var pm = pmat === mat ? web : gsxSlMesh();
    gsxSlSweep(pm, FP, function (i) { return rings[i]; }, [0, FP.length - 1]);
    var pt = function (s, w) { var f = H.at(s), d = -rw + gsxSlTop(ph, pb, pcr, w) - 0.05; return gsxV3(gsxV3(f.p, f.w, w), f.d, d); };
    var nP = H.at((p0 + p1) / 2).d;
    [p0 + tp + 4, p1 - tp - 4].forEach(function (s) { gsxSlStitches(thr, pt(s, -(ph - 3)), pt(s, ph - 3), nP, 3.1); });
    for (var sgn = -1; sgn <= 1; sgn += 2) {
      for (var s = p0 + tp + 4; s < p1 - tp - 4 - 1; s += 30) gsxSlStitches(thr, pt(s, sgn * (ph - 3)), pt(Math.min(s + 30, p1 - tp - 4), sgn * (ph - 3)), nP, 3.1);
    }
  }
  // swivels at both sling points
  [[H.at(0).p, sF, 0], [H.at(L).p, sR, 1]].forEach(function (q) {
    var kind = opt.swivels ? opt.swivels[q[2]] : opt.swivel;
    if (kind === "none") return;
    if (kind === "staple") gsxSlStaple(met, kit, H, q[1], q[2] ? opt.zs[1] : opt.zs[0], A);
    else if (kind === "stud") gsxSlStudSwivel(met, H, q[0], q[1], face, opt.ups ? opt.ups[q[2]] : opt.up || [0, 1, 0], A, opt.ownStud);
    else gsxSlSwivel(met, H, q[0], q[1], face, A);
  });
  var out = [{ geo: web.out(woven), mat: mat }, { geo: thr.out(false), mat: mat }, { geo: met.out(false), mat: "steel" },
    { geo: hm.out(false), mat: "black" }, { geo: bm.out(false), mat: opt.frog || "steel" }];
  if (opt.pad && pm !== web) out.push({ geo: pm.out(false), mat: pmat });
  out = out.filter(function (q) { return q.geo; });
  kit.build().forEach(function (q) { out.push(q); });
  return gsxByMat(out);
}

// the back sling point of an AR stock: in the QD cup the stock is drawn with (src/real_ar.js: x -312, y -24 on the
// moulded stocks from the base's table, the sockets at -300, -12 on the SOPMOD), else on the solid band of its side
function gsxSlRearPt(st, fixed, half) {
  if (fixed) return [-420, -40, -(half + 5)];
  if (st === "sopmod") return [-300, -12, -(half + 5)];
  // the Magpul CTR as drawn to the real stock: its QD cup at the window's top rear corner (src/real_ar.js GSX_CTR)
  if (st === "ctr" && typeof GSX_CTR !== "undefined") return [GSX_CTR.qd[0], GSX_CTR.qd[1], -(GSX_CTR.qdHalf + 5)];
  // the BCM Mod 0 as drawn to the real stock: its QD cup in the boss on the strut (src/real_ar.js GSX_MOD0)
  if (st === "mod0" && typeof GSX_MOD0 !== "undefined") return [GSX_MOD0.qd[0], GSX_MOD0.qd[1], -(GSX_MOD0.qdHalf + 5)];
  // the M4 six-position stock as drawn to Mossberg's photo: through the sling slot in its web (src/real_ar_m4.js)
  if (st === "m4" && typeof GSX_M4 !== "undefined") return GSX_M4.sling.slice();
  if (typeof K6e !== "undefined" && K6e[st] && !(typeof GSX_AR_STOCKS !== "undefined" && GSX_AR_STOCKS[st])) return [-312, -24, -(half + 5)];
  return [-330, -21, -(half + 5)];
}
// AR-15: the same hang as the base's sling (a parabola from the front sling point to the back one, sagging 12% of
// the length between them), so it meets the same sockets
function gsxSlingAR(t, e, r) {
  try {
    var n = 0.12 * Math.abs(t[0] - e[0]);
    var fn = function (m) { return [t[0] + (e[0] - t[0]) * m, t[1] + (e[1] - t[1]) * m - n * 4 * m * (1 - m), t[2] + (e[2] - t[2]) * m]; };
    return gsxSlBuild(fn, [0, 0, 1], { adj: 0.18, hw: "polymer", tab: r === "vickers", pad: r === "ms1" ? [0.32, 0.68] : null });
  } catch (err) { gsxRErr("gsxSlingAR", err); return rMe(t, e, r); }
}
// bolt rifles: the base's hang (80 mm sag) from swivel studs under the stock. Vickers 1.25 in with slider and tab;
// Magpul RLS 1 in with its slider; oiled leather 28 mm, sewn at both ends, a steel buckle; Butler Creek Comfort
// Stretch: a wide neoprene pad
function gsxSlingBolt(t, e, r) {
  try {
    var fn = function (m) { return [e[0] + (r[0] - e[0]) * m, e[1] + (r[1] - e[1]) * m - 80 * Math.sin(Math.PI * m), 0]; };
    var o = { swivel: "stud", adj: 0.3, hw: "polymer" };
    if (t === "vickers") o.tab = true;
    else if (t === "rls") o.half = 12.7;
    else if (t === "leather") { o.half = 14; o.b = 1.7; o.mat = "leather"; o.adj = null; o.edge = true; }
    else if (t === "comfort") { o.half = 12.7; o.adj = 0.15; o.pad = [0.26, 0.76]; o.padHalf = 30; o.padB = 3.5; o.padMat = "rubber"; }
    return gsxSlBuild(fn, [0, 0, 1], o);
  } catch (err) { gsxRErr("gsxSlingBolt", err); return DAe(t, e, r); }
}
// AK: the base's hang (a curve from the gas block's loop to the stock's, 150 mm below the higher one, on the left
// side 10 mm off the receiver), round the gun's own loops. Factory canvas 35 mm (Arsenal: 1.38 in) with a steel
// buckle; Magpul MS1 with its pad; Vickers with slider and pull tab
function gsxSlingAK(t, e, r, n, a) {
  try {
    var hw = typeof sr !== "undefined" && sr.HALF ? sr.HALF : 15.5, zc = -hw - 10, cx = (e + n) / 2 - 40, cy = Math.max(r, a) - 150;
    var fn = function (m) { var u = 1 - m; return [u * u * e + 2 * u * m * cx + m * m * n, u * u * r + 2 * u * m * cy + m * m * a, zc]; };
    // the surfaces under the loops (probed in the drawn gun): gas block -11.5, stock -15.1, receiver -15.5
    var o = { swivel: "staple", zs: [-11.5, n > -250 ? -hw : -15.1], bar: GSX_SL.wire + 2.2, adj: 0.2, hw: "polymer" };
    if (t === "canvas") { o.half = 17.5; o.mat = "canvas"; o.buckle = "steel"; o.adj = 0.26; }
    else if (t === "ms1") o.pad = [0.34, 0.7];
    else o.tab = true;
    return gsxSlBuild(fn, [0, 0, 1], o);
  } catch (err) { gsxRErr("gsxSlingAK", err); return Kke(t, e, r, n, a); }
}
// shotguns: the base's hang (12% sag, at most 110 mm) from the magazine-tube cap to the stock. Vickers with tab, MS1
// with its pad, a leather carry strap with a brass buckle
function gsxSlingSG(t, e, r) {
  try {
    var o0 = Math.min(110, Math.hypot(r[0] - e[0], r[1] - e[1]) * 0.12);
    var fn = function (m) { return [e[0] + (r[0] - e[0]) * m, e[1] + (r[1] - e[1]) * m - o0 * 4 * m * (1 - m), 0]; };
    var o = { swivel: "stud", adj: 0.25, hw: "polymer" };
    if (t === "vickers") o.tab = true;
    else if (t === "ms1") o.pad = [0.32, 0.68];
    else if (t === "leather") { o.half = 17; o.b = 1.7; o.mat = "leather"; o.buckle = "brass"; o.edge = true; }
    return gsxSlBuild(fn, [0, 0, 1], o);
  } catch (err) { gsxRErr("gsxSlingSG", err); return NTe(t, e, r); }
}
// lever guns: the base's hang (60 mm sag) between the eyes of the gun's own studs (the front one on the barrel band,
// the back one in the butt, tilted by `ang` degrees), each taking a stud swivel; the strap twists from across the gun
// at the swivels to face out, and keeps 14 mm to the side of the lever loop. Leather 1 in with stitched edges and a
// brass buckle, nylon 1 in with a slider, or 1 in nylon with a neoprene shoulder pad
function gsxSlingLever(t, e, r, ang) {
  try {
    var a = (ang || 0) * Math.PI / 180;
    var fn = function (m) { return [t[0] + (e[0] - t[0]) * m, t[1] + (e[1] - t[1]) * m - 240 * m * (1 - m), -14 * gsxSm((m - 0.06) / 0.22) * gsxSm((0.94 - m) / 0.22)]; };
    var o = { swivel: "stud", ownStud: true, ups: [[0, 1, 0], [-Math.sin(a), Math.cos(a), 0]], half: 12.7, adj: 0.22, hw: "polymer" };
    if (r === "leather") { o.b = 1.7; o.mat = "leather"; o.buckle = "brass"; o.edge = true; }
    else if (r === "padded") { o.pad = [0.25, 0.75]; o.padHalf = 30; o.padB = 4; o.padMat = "rubber"; }
    return gsxSlBuild(fn, { ends: 0.14 }, o);
  } catch (err) { gsxRErr("gsxSlingLever", err); return XEe(t, e, r); }
}
// rimfire rifles: the base's hang (a curve from 12 mm under the forend stud to 12 mm under the butt stud, dipping
// 150 mm below the lower one at its middle point) with stud swivels on studs set into the stock, the strap twisting to
// face out and keeping 16 mm to the side of a long magazine. Butler Creek Comfort Stretch (1 in nylon, neoprene pad),
// a 1 in leather carry strap with a brass buckle, Magpul MS1 with its pad
function gsxSlingRF(t, e, r) {
  try {
    var a = [e[0], e[1] - 12], b = [r[0], r[1] - 12], c = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 150];
    var fn = function (m) { var u = 1 - m; return [u * u * a[0] + 2 * u * m * c[0] + m * m * b[0], u * u * a[1] + 2 * u * m * c[1] + m * m * b[1], -16 * gsxSm((m - 0.06) / 0.22) * gsxSm((0.94 - m) / 0.22)]; };
    var o = { swivel: "stud", adj: 0.2, hw: "polymer" };
    if (t === "comfort") { o.half = 12.7; o.adj = 0.15; o.pad = [0.26, 0.76]; o.padHalf = 30; o.padB = 3.5; o.padMat = "rubber"; }
    else if (t === "leather") { o.half = 12.7; o.b = 1.6; o.mat = "leather"; o.buckle = "brass"; o.adj = 0.18; o.edge = true; }
    else o.pad = [0.32, 0.68];
    return gsxSlBuild(fn, { ends: 0.14 }, o);
  } catch (err) { gsxRErr("gsxSlingRF", err); return JIe(t, e, r); }
}
// the classic: from the front swivel's bar (r) to the butt swivel's bar (e), both drawn by the gun with their bars
// across it, so the strap folds round them; the base's sag (leather 46, nylon 34) and its 14 mm step to the side in
// the middle. With a bipod on the forend stud the front end takes a stud swivel on a stud under the forend behind it.
// Leather M1907 (1.25 in, brass hooks, two keepers, the short strap along the long one) or a 1.25 in nylon strap with
// a steel friction buckle
function gsxSlingClassic(t, e, r, bip) {
  try {
    var n = t === "leather" ? 46 : 34, f = bip ? [r[0], r[1] + 1.5] : r;
    var fn = function (m) { return [f[0] + (e[0] - f[0]) * m, f[1] + (e[1] - f[1]) * m - n * Math.sin(Math.PI * m), -14 * gsxSm((m - 0.08) / 0.22) * gsxSm((0.92 - m) / 0.22)]; };
    var o = { swivels: [bip ? "stud" : "none", "none"], bars: [bip ? GSX_SL.bar : 0, 0] };
    if (t === "leather") { o.mat = "leather"; o.b = 1.6; o.adj = 0.2; o.frog = "brass"; o.frogR = 0.86; o.layer = [0.32, 0.7]; o.keepers = [0.14, 0.93]; o.holes = true; }
    else { o.adj = 0.36; o.buckle = "steel"; }
    return gsxSlBuild(fn, { ends: 0.14 }, o);
  } catch (err) { gsxRErr("gsxSlingClassic", err); return K9e(t, e, r); }
}
// pistol-calibre carbines: the base's hang (sag 132, padded 120) from the QD cup on the handguard to the stock's, the
// strap 5 mm off the side and bowing 18 mm out past the grip. Magpul MS4 GEN2 (1.25 in webbing, MS1 slider, QD
// swivels: magpul.com) and the padded Vickers (a 2.00 in padded section and a pull tab: blueforcegear.com); the
// single-point bungee keeps the base's drawing
function gsxSlingPCC(t, e) {
  if (t === "single") return WPe(t, e);
  try {
    var q = typeof QT !== "undefined" ? QT : [-200, 8, -18.2], bw = typeof ZV !== "undefined" ? ZV : 18, zc = q[2] - 5, c = t === "padded" ? 120 : 132;
    var a = [e, -10, zc], b = [q[0], q[1] - 2, zc];
    var fn = function (m) { return [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m - 4 * c * m * (1 - m), zc - bw * Math.sin(Math.PI * m)]; };
    var o = { adj: 0.2, hw: "polymer" };
    if (t === "padded") { o.tab = true; o.pad = [0.3, 0.7]; o.padHalf = 25.4; }
    return gsxSlBuild(fn, [0, 0, 1], o);
  } catch (err) { gsxRErr("gsxSlingPCC", err); return WPe(t, e); }
}
// the classic's sling swivels (M1 rifle pattern), redrawn so a 1.25 in strap fits (the base's loops were 27.8 mm
// inside): front, a loop pivoting on a pin through the gas-cylinder lug's block; back, a butt plate held by two
// screws, a post and a boss with the loop pivoting on a pin through it. Round wire with bent corners
function gsxClSwivel(rear) {
  var M = gsxSlMesh(), kit = new U(), yp = rear ? -7.5 : -0.5, yb = rear ? -16 : -12, zi = 17.6, zh = rear ? 5 : 5.5;
  if (rear) {
    kit.add("steel", z(-14, 14, -1.5, 1, -7, 7, 2), de(2.6, -8, -1, 0, 0, 10), z(-3, 3, -9, -6, -5, 5, 1));
    [-9, 9].forEach(function (x) { gsxSlLathe(M, [[0, 0], [2.3, 0], [2.15, 0.45], [1.5, 0.8], [0, 0.95]], 16, [x, -1.5, 0], [0, -1, 0], [1, 0, 0]); });
  } else kit.add("steel", z(-3, 3, -3, 2, -5.5, 5.5, 1));
  gsxSlLathe(M, [[0, -zh - 1], [2.3, -zh - 1], [2.6, -zh - 0.7], [2.6, zh + 0.7], [2.3, zh + 1], [0, zh + 1]], 16, [0, yp, 0], [0, 0, 1], [1, 0, 0]);
  gsxSlWire(M, [[0, yp, zh + 1.3], [0, yp - 2.2, zi], [0, yb, zi], [0, yb, -zi], [0, yp - 2.2, -zi], [0, yp, -zh - 1.3]], 1.6, 3.0, [1, 0, 0]);
  return gsxByMat([{ geo: M.out(false), mat: "steel" }].concat(kit.build()));
}
function gsxClSwivelF() { try { return gsxClSwivel(false); } catch (err) { gsxRErr("gsxClSwivelF", err); return b9e(); } }
function gsxClSwivelR() { try { return gsxClSwivel(true); } catch (err) { gsxRErr("gsxClSwivelR", err); return H9e(); } }
