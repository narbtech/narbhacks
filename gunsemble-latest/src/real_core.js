// Gunsemble realism pass (2026-12-06), core: errors fall back to the original builder, SDF meshes become
// the same {geo, mat} pieces the original builders return, and mesh density follows the quality setting.
var gsxRErrs = [];
function gsxRErr(fn, e) {
  try { gsxRErrs.push(fn + ": " + (e && e.message ? e.message : e)); if (gsxRErrs.length < 30) console.warn("gsx real", fn, e); } catch (x) {}
}
// mesh spacing in mm for a part; phones and lite mode get a coarser mesh
function gsxRes(h) {
  var q = "high";
  try { q = ue.getState().quality || "high"; } catch (e) {}
  return q === "lite" ? h * 1.7 : q === "balanced" ? h * 1.3 : h;
}
function gsxSm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
function gsxLerp(a, b, t) { return a + (b - a) * t; }
// Mean curvature at each vertex of an SDF mesh, in 1/mm, convex positive: the surface layer puts wear on tight
// convex edges and dust in tight recesses, and reads where those are from this (a measure taken per triangle on
// screen shows the triangles). Two estimates are combined. How the neighbours' normals turn is true on any mesh,
// because the normals are the solid's own. How the vertex's own triangles fold is zero when they lie in one
// plane, so a vertex of a flat face beside an edge gets none. A vertex snapped onto a sharp edge gets a fixed
// peak that follows the edge's angle, so the band along the edge is even.
function gsxCurv(m) {
  var P = m.pos, Nn = m.nor, I = m.idx, nv = m.verts, nt = I.length / 3, fl = m.fl || null;
  var S = new Float64Array(nv * 6), G = new Float64Array(nv * 3), A = new Float64Array(nv), MD = fl ? new Float32Array(nv).fill(1) : null, H = new Float32Array(nv), t, c, i;
  for (t = 0; t < nt; t++) {
    var i0 = I[t * 3], i1 = I[t * 3 + 1], i2 = I[t * 3 + 2];
    for (c = 0; c < 3; c++) {
      var va = c === 0 ? i0 : c === 1 ? i1 : i2, vb = c === 0 ? i1 : c === 1 ? i2 : i0;
      if (fl && (fl[va] || fl[vb])) continue;
      var a = va * 3, b = vb * 3, nx = Nn[a], ny = Nn[a + 1], nz = Nn[a + 2];
      // a tangent frame fixed by the normal alone
      var t1x, t1y, t1z;
      if (Math.abs(nx) < 0.6) { t1x = 0; t1y = nz; t1z = -ny; } else { t1x = -nz; t1y = 0; t1z = nx; }
      var tl = 1 / Math.sqrt(t1x * t1x + t1y * t1y + t1z * t1z); t1x *= tl; t1y *= tl; t1z *= tl;
      var t2x = ny * t1z - nz * t1y, t2y = nz * t1x - nx * t1z, t2z = nx * t1y - ny * t1x;
      var ex = P[b] - P[a], ey = P[b + 1] - P[a + 1], ez = P[b + 2] - P[a + 2], dx = Nn[b] - nx, dy = Nn[b + 1] - ny, dz = Nn[b + 2] - nz;
      var u = ex * t1x + ey * t1y + ez * t1z, v = ex * t2x + ey * t2y + ez * t2z, du = dx * t1x + dy * t1y + dz * t1z, dv = dx * t2x + dy * t2y + dz * t2z;
      var q = va * 6;
      S[q] += u * u; S[q + 1] += u * v; S[q + 2] += v * v; S[q + 3] += u * du; S[q + 4] += v * du + u * dv; S[q + 5] += v * dv;
    }
    var pa = i0 * 3, pb = i1 * 3, pc = i2 * 3;
    var e1x = P[pb] - P[pa], e1y = P[pb + 1] - P[pa + 1], e1z = P[pb + 2] - P[pa + 2], e2x = P[pc] - P[pa], e2y = P[pc + 1] - P[pa + 1], e2z = P[pc + 2] - P[pa + 2];
    var fx = e1y * e2z - e1z * e2y, fy = e1z * e2x - e1x * e2z, fz = e1x * e2y - e1y * e2x, fa = Math.sqrt(fx * fx + fy * fy + fz * fz);
    if (!(fa > 1e-12)) continue;
    fx /= fa; fy /= fa; fz /= fa;
    var ar = fa / 6;
    A[i0] += ar; A[i1] += ar; A[i2] += ar;
    // the gradient of a triangle's area at a corner is half of (normal x opposite edge)
    var ox = P[pc] - P[pb], oy = P[pc + 1] - P[pb + 1], oz = P[pc + 2] - P[pb + 2];
    G[pa] += 0.5 * (fy * oz - fz * oy); G[pa + 1] += 0.5 * (fz * ox - fx * oz); G[pa + 2] += 0.5 * (fx * oy - fy * ox);
    G[pb] += 0.5 * (fz * e2y - fy * e2z); G[pb + 1] += 0.5 * (fx * e2z - fz * e2x); G[pb + 2] += 0.5 * (fy * e2x - fx * e2y);
    G[pc] += 0.5 * (fy * e1z - fz * e1y); G[pc + 1] += 0.5 * (fz * e1x - fx * e1z); G[pc + 2] += 0.5 * (fx * e1y - fy * e1x);
    if (fl && (fl[i0] || fl[i1] || fl[i2])) {
      for (c = 0; c < 3; c++) {
        var vf = c === 0 ? i0 : c === 1 ? i1 : i2;
        if (!fl[vf]) continue;
        var dd = fx * Nn[vf * 3] + fy * Nn[vf * 3 + 1] + fz * Nn[vf * 3 + 2];
        if (dd < MD[vf]) MD[vf] = dd;
      }
    }
  }
  for (i = 0; i < nv; i++) {
    var hg = A[i] > 1e-9 ? (G[i * 3] * Nn[i * 3] + G[i * 3 + 1] * Nn[i * 3 + 1] + G[i * 3 + 2] * Nn[i * 3 + 2]) / (2 * A[i]) : 0;
    if (fl && fl[i]) {
      // half the angle of the fold, from the triangle that leans furthest from the vertex's own normal
      var sh = Math.sqrt(Math.max(0, 1 - MD[i] * MD[i]));
      H[i] = (fl[i] & 4 ? -1.6 : 1.6) * Math.min(1, sh / 0.5);
      continue;
    }
    var k = i * 6, lam = 1e-5 * (S[k] + S[k + 2]) + 1e-12;
    var m00 = S[k] + lam, m01 = S[k + 1], m11 = S[k] + S[k + 2] + lam, m22 = S[k + 2] + lam, r0 = S[k + 3], r1 = S[k + 4], r2 = S[k + 5];
    // least squares for the symmetric 2x2 that maps a step along the surface to the change of the normal:
    // [m00 m01 0; m01 m11 m01; 0 m01 m22] (a, b, c) = (r0, r1, r2); the mean curvature is (a + c) / 2
    var det = m00 * (m11 * m22 - m01 * m01) - m01 * (m01 * m22), hs = 0;
    if (Math.abs(det) > 1e-18) hs = 0.5 * ((r0 * (m11 * m22 - m01 * m01) - m01 * (r1 * m22 - m01 * r2)) + (m00 * (m11 * r2 - m01 * r1) - m01 * (m01 * r2))) / det;
    // (and never sharper than a snapped edge reads: two face vertices that ended at one place would)
    var lim = Math.min(2 * Math.abs(hg), 1.6);
    H[i] = hs > lim ? lim : hs < -lim ? -lim : hs;
  }
  return H;
}
// SDF -> indexed BufferGeometry with gradient normals and box-projected uvs (same scale as the kit's)
var gsxGeoT = [0, 0, 0];      // last mesh: milliseconds meshing, milliseconds thinning, triangles before thinning
function gsxGeo(sdf, h, opt) {
  // On the high setting a vertex that is not on a flat face is moved onto the true surface (one projection step) and
  // takes its normal there: small radii, thin straps and cut edges come out clean instead of nibbled.
  var mo = opt;
  if (!(opt && opt.iters !== undefined) && gsxRes(1) === 1) { mo = {}; for (var ok in (opt || {})) mo[ok] = opt[ok]; mo.iters = 1; }
  var t0 = performance.now(), m = GSXS.mesh(sdf, gsxRes(h), mo), t1 = performance.now(), tb = m.tris;
  // a moulded or cut texture (stipple, checkering, ribs) is drawn by the surface shader where a vertex says so:
  // opt.tex is [type, angle, pitch] for the whole piece or a function of position and normal giving that or null
  var TX = null, tex = opt && opt.tex, cls = null;
  if (tex) {
    TX = new Float32Array(m.verts * 4); cls = new Uint8Array(m.verts);
    for (var ti = 0; ti < m.verts; ti++) {
      var tq = typeof tex === "function" ? tex(m.pos[ti * 3], m.pos[ti * 3 + 1], m.pos[ti * 3 + 2], m.nor[ti * 3], m.nor[ti * 3 + 1], m.nor[ti * 3 + 2]) : tex;
      // a fourth number is the pattern's strength there (0..1), for a zone that fades out at its border
      if (tq) { var tw = tq.length > 3 ? Math.max(0.03, Math.min(1, tq[3])) : 1; TX[ti * 4] = tw; TX[ti * 4 + 1] = tq[0]; TX[ti * 4 + 2] = tq[1]; TX[ti * 4 + 3] = tq[2]; cls[ti] = 1 + Math.floor(tw * 5); }
    }
    m.cls = cls;
  }
  var CV = null;
  try { CV = gsxCurv(m); m.cv = CV; } catch (e) { gsxRErr("gsxCurv", e); }
  if (!(opt && opt.dense) && m.tris > 3000) { try { m = gsxThin(m, gsxRes(h), TX); } catch (e) { gsxRErr("gsxThin", e); } }
  if (m.tx) TX = m.tx;
  if (m.cv) CV = m.cv;
  gsxGeoT = [Math.round(t1 - t0), Math.round(performance.now() - t1), tb];
  var n = m.verts, P = m.pos, Nn = m.nor, I = m.idx, i;
  // opt.uv(x, y, z) gives a piece its own texture coordinates in millimetres (wood grain along a pistol grip)
  var uvf = opt && opt.uv, side = null;
  if (!uvf) {
    // Otherwise the coordinates are a box projection, and each triangle takes the side of the box that its corners
    // face together. A vertex on the line between two sides is doubled, one for each side: a triangle stretched
    // from one projection to another smears the surface texture, which shows as a row of odd facets along every
    // edge and round.
    var nt = I.length / 3, more = null, add = [], addk = [], t, e, I2 = null;
    side = new Int8Array(n).fill(-1);
    for (t = 0; t < nt; t++) {
      var qa = I[t * 3] * 3, qb = I[t * 3 + 1] * 3, qc = I[t * 3 + 2] * 3;
      var sx = Math.abs(Nn[qa] + Nn[qb] + Nn[qc]), sy = Math.abs(Nn[qa + 1] + Nn[qb + 1] + Nn[qc + 1]), sz = Math.abs(Nn[qa + 2] + Nn[qb + 2] + Nn[qc + 2]);
      var sk = sx >= sy && sx >= sz ? 0 : sy >= sz ? 1 : 2;
      for (e = 0; e < 3; e++) {
        var sv = I[t * 3 + e];
        if (side[sv] < 0) side[sv] = sk;
        else if (side[sv] !== sk) {
          if (!more) { more = new Map(); I2 = new Uint32Array(I); }
          var skey = sv * 3 + sk, sw = more.get(skey);
          if (sw === undefined) { sw = n + add.length; more.set(skey, sw); add.push(sv); addk.push(sk); }
          I2[t * 3 + e] = sw;
        }
      }
    }
    if (more) {
      var n2 = n + add.length, P2 = new Float32Array(n2 * 3), N2 = new Float32Array(n2 * 3), S2 = new Int8Array(n2), TX2 = TX ? new Float32Array(n2 * 4) : null, CV2 = CV && CV.length === n ? new Float32Array(n2) : null;
      P2.set(P.subarray(0, n * 3)); N2.set(Nn.subarray(0, n * 3)); S2.set(side);
      if (TX2) TX2.set(TX.subarray(0, n * 4));
      if (CV2) CV2.set(CV);
      for (i = 0; i < add.length; i++) {
        var so = add[i], sn = n + i;
        P2[sn * 3] = P[so * 3]; P2[sn * 3 + 1] = P[so * 3 + 1]; P2[sn * 3 + 2] = P[so * 3 + 2];
        N2[sn * 3] = Nn[so * 3]; N2[sn * 3 + 1] = Nn[so * 3 + 1]; N2[sn * 3 + 2] = Nn[so * 3 + 2];
        S2[sn] = addk[i];
        if (TX2) { TX2[sn * 4] = TX[so * 4]; TX2[sn * 4 + 1] = TX[so * 4 + 1]; TX2[sn * 4 + 2] = TX[so * 4 + 2]; TX2[sn * 4 + 3] = TX[so * 4 + 3]; }
        if (CV2) CV2[sn] = CV[so];
      }
      P = P2; Nn = N2; side = S2; I = I2; n = n2;
      if (TX2) TX = TX2;
      if (CV2) CV = CV2;
    }
  }
  var uv = new Float32Array(n * 2);
  for (i = 0; i < n; i++) {
    var x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    if (uvf) { var uq = uvf(x, y, z); uv[i * 2] = uq[0] / QA; uv[i * 2 + 1] = uq[1] / QA; continue; }
    var sd = side[i];
    if (sd < 0) { var ax = Math.abs(Nn[i * 3]), ay = Math.abs(Nn[i * 3 + 1]), az = Math.abs(Nn[i * 3 + 2]); sd = ax >= ay && ax >= az ? 0 : ay >= az ? 1 : 2; }
    if (sd === 0) { uv[i * 2] = z / QA; uv[i * 2 + 1] = y / QA; }
    else if (sd === 1) { uv[i * 2] = x / QA; uv[i * 2 + 1] = z / QA; }
    else { uv[i * 2] = x / QA; uv[i * 2 + 1] = y / QA; }
  }
  var g = new Cr();
  g.setAttribute("position", new pn(new Float32Array(P), 3));
  g.setAttribute("normal", new pn(new Float32Array(Nn), 3));
  g.setAttribute("uv", new pn(uv, 2));
  if (TX) g.setAttribute("gsxTx", new pn(TX, 4));
  // curvature, and a 1 that tells the shader the piece carries it
  if (CV && CV.length === n) { var C2 = new Float32Array(n * 2); for (i = 0; i < n; i++) { C2[i * 2] = CV[i]; C2[i * 2 + 1] = 1; } g.setAttribute("gsxCv", new pn(C2, 2)); }
  g.setIndex(new pn(n < 65536 ? new Uint16Array(I) : new Uint32Array(I), 1));
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}
// Flat faces of an SDF mesh do not need a vertex every half millimetre. A vertex whose neighbours all share its
// normal lies inside a flat face: it is folded into a neighbour (an edge collapse inside the plane), which leaves
// the face with large triangles while its rim, and every curved surface, keep the full mesh. New triangles must
// agree with the normals of their corners, so gently curved surfaces only thin out as far as they stay true.
// Thin a surface-nets mesh without changing what is seen. A vertex is merged into a neighbour when (1) the neighbour
// lies within a few hundredths of a millimetre of every face plane the vertex has stood for (a running quadric),
// (2) no triangle turns away from the face it started as, and (3) no triangle ends up at a worse angle to the
// normals at its corners than before. So flat faces lose their inner vertices, and tubes, fillets and creases are
// thinned along their straight direction only; anything curved both ways keeps every vertex.
function gsxThin(m, h, TX) {
  var P = m.pos, Nn = m.nor, I = new Uint32Array(m.idx), nv = m.verts, nt = I.length / 3, i, k, c, t;
  var E2 = Math.pow(0.03 * (h || 0.6), 2), CN = 0.9994, CR = 0.9995, SL = 0.0004, RIM = Math.pow(2.6 * (h || 0.6), 2);
  var cls = m.cls || null, CV = m.cv || null, RIMC = Math.pow(1.6 * (h || 0.6), 2);
  // a vertex on a sharp edge, and each vertex next to one, stays: the edge keeps its narrow, even bevel
  var keep = null;
  if (m.fl) {
    keep = new Uint8Array(nv);
    for (t = 0; t < nt; t++) { var k0 = I[t * 3], k1 = I[t * 3 + 1], k2 = I[t * 3 + 2]; if (m.fl[k0] || m.fl[k1] || m.fl[k2]) { keep[k0] = 1; keep[k1] = 1; keep[k2] = 1; } }
  }
  var Qd = new Float64Array(nv * 10), RN = new Float32Array(nt * 3), cnt = new Uint32Array(nv + 1);
  for (t = 0; t < nt; t++) {
    var a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, d = I[t * 3 + 2] * 3;
    cnt[I[t * 3]]++; cnt[I[t * 3 + 1]]++; cnt[I[t * 3 + 2]]++;
    var e1x = P[b] - P[a], e1y = P[b + 1] - P[a + 1], e1z = P[b + 2] - P[a + 2], e2x = P[d] - P[a], e2y = P[d + 1] - P[a + 1], e2z = P[d + 2] - P[a + 2];
    var nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x, nl = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (!(nl > 1e-12)) continue;
    nx /= nl; ny /= nl; nz /= nl;
    RN[t * 3] = nx; RN[t * 3 + 1] = ny; RN[t * 3 + 2] = nz;
    var pd = -(nx * P[a] + ny * P[a + 1] + nz * P[a + 2]);
    for (c = 0; c < 3; c++) {
      var q = I[t * 3 + c] * 10;
      Qd[q] += nx * nx; Qd[q + 1] += nx * ny; Qd[q + 2] += nx * nz; Qd[q + 3] += nx * pd; Qd[q + 4] += ny * ny;
      Qd[q + 5] += ny * nz; Qd[q + 6] += ny * pd; Qd[q + 7] += nz * nz; Qd[q + 8] += nz * pd; Qd[q + 9] += pd * pd;
    }
  }
  // triangles round each vertex, in fixed slots (CAP per vertex) so the work stays in flat arrays
  var CAP = 24, VN = new Uint8Array(nv), VT = new Int32Array(nv * CAP);
  for (i = 0; i < nv; i++) if (cnt[i] > CAP) return m;
  for (t = 0; t < nt; t++) for (c = 0; c < 3; c++) { var vq = I[t * 3 + c]; VT[vq * CAP + VN[vq]++] = t; }
  var alive = new Uint8Array(nt).fill(1), mark = new Int32Array(nv).fill(-1), mark2 = new Int32Array(nv).fill(-1), stamp = 0, gone = 0;
  var dirty = new Uint8Array(nv).fill(1), WO = new Float32Array(nt).fill(2);
  var rm = function (vert, tri) { var o = vert * CAP, n = VN[vert]; for (var q = 0; q < n; q++) if (VT[o + q] === tri) { VT[o + q] = VT[o + n - 1]; VN[vert] = n - 1; return; } };
  for (var pass = 0; pass < 12; pass++) {
    var did = 0;
    for (var v = 0; v < nv; v++) {
      if (!dirty[v]) continue;
      if (keep && keep[v]) { dirty[v] = 0; continue; }
      var tb = v * CAP, nd = VN[v];
      if (nd < 3) { dirty[v] = 0; continue; }
      for (k = 0; k < nd; k++) { t = VT[tb + k] * 3; mark[I[t]] = v; mark[I[t + 1]] = v; mark[I[t + 2]] = v; }
      var best = -1, qv = v * 10;
      // a vertex on the border of a textured zone stays, so the border keeps its line
      if (cls) { var mixed = false; for (k = 0; k < nd && !mixed; k++) { t = VT[tb + k] * 3; if (cls[I[t]] !== cls[v] || cls[I[t + 1]] !== cls[v] || cls[I[t + 2]] !== cls[v]) mixed = true; } if (mixed) { dirty[v] = 0; continue; } }
      for (k = 0; k < nd && best < 0; k++) {
        for (c = 0; c < 3 && best < 0; c++) {
          var u = I[VT[tb + k] * 3 + c];
          if (u === v) continue;
          // a neighbour whose own normal points elsewhere cannot stand in for this vertex: skip it before the costly tests
          if (Nn[v * 3] * Nn[u * 3] + Nn[v * 3 + 1] * Nn[u * 3 + 1] + Nn[v * 3 + 2] * Nn[u * 3 + 2] < 0.9986) continue;
          var ux = P[u * 3], uy = P[u * 3 + 1], uz = P[u * 3 + 2];
          var cost = Qd[qv] * ux * ux + Qd[qv + 4] * uy * uy + Qd[qv + 7] * uz * uz + 2 * (Qd[qv + 1] * ux * uy + Qd[qv + 2] * ux * uz + Qd[qv + 5] * uy * uz + Qd[qv + 3] * ux + Qd[qv + 6] * uy + Qd[qv + 8] * uz) + Qd[qv + 9];
          if (cost > E2) continue;
          var ub = u * CAP, nu = VN[u];
          // the merged fan is nu + nd - 4 triangles, but while it is merged v's triangles may join u's list before the two
          // on the edge leave it, so the list must hold two more: past its slots it wrote over the next vertex's list,
          // whose later merges then opened gaps in the surface (long see-through slivers on a flat face)
          if (nu + nd - 2 > CAP) continue;
          // the edge v-u must be an ordinary inside edge: two triangles on it, and no other shared neighbour
          var shared = 0, common = 0, j, w;
          stamp++;
          for (j = 0; j < nu; j++) {
            t = VT[ub + j] * 3;
            if (I[t] === v || I[t + 1] === v || I[t + 2] === v) shared++;
            for (var e = 0; e < 3; e++) { w = I[t + e]; if (w !== u && w !== v && mark[w] === v && mark2[w] !== stamp) { mark2[w] = stamp; common++; } }
          }
          if (shared !== 2 || common !== 2) continue;
          var ok = true;
          for (j = 0; j < nd && ok; j++) {
            var tj = VT[tb + j]; t = tj * 3;
            var i0 = I[t], i1 = I[t + 1], i2 = I[t + 2];
            if (i0 === u || i1 === u || i2 === u) continue;
            var ax, ay, az, bx, by, bz, cx, cy, cz, cl, wo = WO[tj];
            if (wo > 1.5) {
              // the triangle as it is, for its present angle to the corner normals (kept until the triangle changes)
              ax = P[i1 * 3] - P[i0 * 3]; ay = P[i1 * 3 + 1] - P[i0 * 3 + 1]; az = P[i1 * 3 + 2] - P[i0 * 3 + 2];
              bx = P[i2 * 3] - P[i0 * 3]; by = P[i2 * 3 + 1] - P[i0 * 3 + 1]; bz = P[i2 * 3 + 2] - P[i0 * 3 + 2];
              cx = ay * bz - az * by; cy = az * bx - ax * bz; cz = ax * by - ay * bx; cl = Math.sqrt(cx * cx + cy * cy + cz * cz) || 1e-12;
              cx /= cl; cy /= cl; cz /= cl;
              wo = WO[tj] = Math.min(cx * Nn[i0 * 3] + cy * Nn[i0 * 3 + 1] + cz * Nn[i0 * 3 + 2], cx * Nn[i1 * 3] + cy * Nn[i1 * 3 + 1] + cz * Nn[i1 * 3 + 2], cx * Nn[i2 * 3] + cy * Nn[i2 * 3 + 1] + cz * Nn[i2 * 3 + 2]);
            }
            if (i0 === v) i0 = u; else if (i1 === v) i1 = u; else i2 = u;
            ax = P[i1 * 3] - P[i0 * 3]; ay = P[i1 * 3 + 1] - P[i0 * 3 + 1]; az = P[i1 * 3 + 2] - P[i0 * 3 + 2];
            bx = P[i2 * 3] - P[i0 * 3]; by = P[i2 * 3 + 1] - P[i0 * 3 + 1]; bz = P[i2 * 3 + 2] - P[i0 * 3 + 2];
            cx = ay * bz - az * by; cy = az * bx - ax * bz; cz = ax * by - ay * bx; cl = Math.sqrt(cx * cx + cy * cy + cz * cz);
            var l1 = ax * ax + ay * ay + az * az, l2 = bx * bx + by * by + bz * bz, l3 = (ax - bx) * (ax - bx) + (ay - by) * (ay - by) + (az - bz) * (az - bz), lm = Math.max(l1, l2, l3);
            if (!(cl > 0.012 * lm)) { ok = false; break; }
            if (CV && lm > RIMC) {
              // A triangle may be long only along the direction in which nothing changes. Curvature (which the surface
              // layer draws wear and dust from) and the normal are spread evenly over a triangle, so a step in either
              // must stay as narrow as the mesh made it: its width is the difference between the corners over the
              // slope across the triangle. Otherwise a rounded rim combs out over the face beside it, and polished
              // metal shows a row of teeth there. A normal that turns no faster than the flattest corner's own
              // curvature accounts for is the surface bending evenly, and may span any length.
              var g12 = 0.5 * (l1 + l2 - l3), dt = cl * cl;
              var h0 = CV[i0], h1 = CV[i1], h2 = CV[i2], hx = Math.max(h0, h1, h2), hn = Math.min(h0, h1, h2), hs = hx - hn;
              if (hs > 0.12 && (hx > 0.25 || hn < -0.2)) {
                var d1 = h1 - h0, d2 = h2 - h0;
                if (hs * hs * dt > RIMC * (d1 * d1 * l2 - 2 * d1 * d2 * g12 + d2 * d2 * l1)) { ok = false; break; }
              }
              var n1x = Nn[i1 * 3] - Nn[i0 * 3], n1y = Nn[i1 * 3 + 1] - Nn[i0 * 3 + 1], n1z = Nn[i1 * 3 + 2] - Nn[i0 * 3 + 2];
              var n2x = Nn[i2 * 3] - Nn[i0 * 3], n2y = Nn[i2 * 3 + 1] - Nn[i0 * 3 + 1], n2z = Nn[i2 * 3 + 2] - Nn[i0 * 3 + 2];
              var D11 = n1x * n1x + n1y * n1y + n1z * n1z, D22 = n2x * n2x + n2y * n2y + n2z * n2z, D12 = n1x * n2x + n1y * n2y + n1z * n2z;
              var ns = Math.max(D11, D22, D11 + D22 - 2 * D12);
              if (ns > 8e-5) {
                var gn = D11 * l2 - 2 * D12 * g12 + D22 * l1, hm = Math.min(Math.abs(h0), Math.abs(h1), Math.abs(h2));
                if (ns * dt > RIMC * gn && gn > 16 * hm * hm * dt) { ok = false; break; }
              }
            }
            cx /= cl; cy /= cl; cz /= cl;
            if (cx * RN[t] + cy * RN[t + 1] + cz * RN[t + 2] < CR) { ok = false; break; }
            var w0 = cx * Nn[i0 * 3] + cy * Nn[i0 * 3 + 1] + cz * Nn[i0 * 3 + 2], w1 = cx * Nn[i1 * 3] + cy * Nn[i1 * 3 + 1] + cz * Nn[i1 * 3 + 2], w2 = cx * Nn[i2 * 3] + cy * Nn[i2 * 3 + 1] + cz * Nn[i2 * 3 + 2];
            var wn = Math.min(w0, w1, w2);
            if (wn < CN && wn < wo - SL) ok = false;
            // a triangle of a flat face that reaches the start of a rounded edge stays small: a large one would spread
            // that corner's slight tilt over the face, which shows on polished metal as a row of teeth along the edge
            else if (!CV && wn < 0.99996 && lm > RIM && Math.max(w0, w1, w2) > 0.999995) ok = false;
          }
          if (ok) best = u;
        }
      }
      if (best < 0) { dirty[v] = 0; continue; }
      for (k = 0; k < nd; k++) {
        var tr = VT[tb + k], q0 = I[tr * 3], q1 = I[tr * 3 + 1], q2 = I[tr * 3 + 2];
        dirty[q0] = 1; dirty[q1] = 1; dirty[q2] = 1;
        if (q0 === best || q1 === best || q2 === best) {
          alive[tr] = 0;
          if (q0 !== v) rm(q0, tr);
          if (q1 !== v) rm(q1, tr);
          if (q2 !== v) rm(q2, tr);
        } else {
          if (q0 === v) I[tr * 3] = best; else if (q1 === v) I[tr * 3 + 1] = best; else I[tr * 3 + 2] = best;
          VT[best * CAP + VN[best]++] = tr; WO[tr] = 2;
        }
      }
      var qb = best * 10;
      for (k = 0; k < 10; k++) Qd[qb + k] += Qd[qv + k];
      VN[v] = 0; dirty[v] = 0; gone++; did++;
    }
    if (did < nv * 0.003) break;
  }
  if (!gone) return m;
  var map = new Int32Array(nv).fill(-1), n2 = 0, ni = 0, out = new Uint32Array((nt - gone * 2) * 3 + 6);
  for (t = 0; t < nt; t++) {
    if (!alive[t]) continue;
    for (c = 0; c < 3; c++) { var vv = I[t * 3 + c]; if (map[vv] < 0) map[vv] = n2++; out[ni++] = map[vv]; }
  }
  var P2 = new Float32Array(n2 * 3), N2 = new Float32Array(n2 * 3);
  for (i = 0; i < nv; i++) { var o = map[i]; if (o < 0) continue; P2[o * 3] = P[i * 3]; P2[o * 3 + 1] = P[i * 3 + 1]; P2[o * 3 + 2] = P[i * 3 + 2]; N2[o * 3] = Nn[i * 3]; N2[o * 3 + 1] = Nn[i * 3 + 1]; N2[o * 3 + 2] = Nn[i * 3 + 2]; }
  var T2 = null;
  if (TX) { T2 = new Float32Array(n2 * 4); for (i = 0; i < nv; i++) { var o4 = map[i]; if (o4 >= 0) { T2[o4 * 4] = TX[i * 4]; T2[o4 * 4 + 1] = TX[i * 4 + 1]; T2[o4 * 4 + 2] = TX[i * 4 + 2]; T2[o4 * 4 + 3] = TX[i * 4 + 3]; } } }
  var C3 = null;
  if (m.cv) { C3 = new Float32Array(n2); for (i = 0; i < nv; i++) { var o5 = map[i]; if (o5 >= 0) C3[o5] = m.cv[i]; } }
  return { pos: P2, nor: N2, idx: out.subarray(0, ni), verts: n2, tris: ni / 3, tx: T2, cv: C3 };
}
// mirror an indexed or plain geometry across z = 0 and keep it facing outwards
function gsxMirror(g) {
  var c = g.clone();
  c.scale(1, 1, -1);
  if (c.index) {
    var a = c.index.array;
    for (var i = 0; i < a.length; i += 3) { var t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; }
    c.index.needsUpdate = true;
  } else E2(c);
  c.computeBoundingBox(); c.computeBoundingSphere();
  return c;
}
// outline points [x, y] or [x, y, r] (r = corner radius, defaults to rr) -> filleted polyline -> distance raster
function gsxShape(pts, rr, cs) {
  var q = pts.map(function (p) { return [p[0], p[1], p.length > 2 ? p[2] : rr || 0]; });
  return GSXS.shape(GSXS.fillet(q), cs || 0.35);
}
// merge geometries that share a material into one (the renderer keys a part's meshes by material name, so a
// part must hand back exactly one geometry per material). Indexed SDF meshes stay indexed when they are alone.
function gsxMergeGeos(list) {
  if (list.length === 1) return list[0];
  var anyFlat = list.some(function (g) { return !g.index; });
  var parts = anyFlat ? list.map(function (g) { return g.index ? g.toNonIndexed() : g; }) : list;
  var nv = 0, ni = 0;
  parts.forEach(function (g) { nv += g.attributes.position.count; if (!anyFlat) ni += g.index.count; });
  var P = new Float32Array(nv * 3), Nn = new Float32Array(nv * 3), UV = new Float32Array(nv * 2), I = anyFlat ? null : (nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni));
  var TX = parts.some(function (g) { return g.attributes.gsxTx; }) ? new Float32Array(nv * 4) : null;
  var CVm = parts.some(function (g) { return g.attributes.gsxCv; }) ? new Float32Array(nv * 2) : null;
  var ov = 0, oi = 0;
  parts.forEach(function (g) {
    var c = g.attributes.position.count;
    P.set(g.attributes.position.array.subarray(0, c * 3), ov * 3);
    if (g.attributes.normal) Nn.set(g.attributes.normal.array.subarray(0, c * 3), ov * 3);
    if (g.attributes.uv) UV.set(g.attributes.uv.array.subarray(0, c * 2), ov * 2);
    if (TX && g.attributes.gsxTx) TX.set(g.attributes.gsxTx.array.subarray(0, c * 4), ov * 4);
    if (CVm && g.attributes.gsxCv) CVm.set(g.attributes.gsxCv.array.subarray(0, c * 2), ov * 2);
    if (I) { var src = g.index.array; for (var k = 0; k < src.length; k++) I[oi + k] = src[k] + ov; oi += src.length; }
    ov += c;
  });
  var m = new Cr();
  m.setAttribute("position", new pn(P, 3)); m.setAttribute("normal", new pn(Nn, 3)); m.setAttribute("uv", new pn(UV, 2));
  if (TX) m.setAttribute("gsxTx", new pn(TX, 4));
  if (CVm) m.setAttribute("gsxCv", new pn(CVm, 2));
  if (I) m.setIndex(new pn(I, 1));
  m.computeBoundingBox(); m.computeBoundingSphere();
  return m;
}
// mark a whole kit geometry as textured: spec is [type, angle, pitch] (1 stipple, 2 checkering, 3 ribs)
function gsxTex(geo, spec) {
  var n = geo.attributes.position.count, T = new Float32Array(n * 4);
  for (var i = 0; i < n; i++) { T[i * 4] = 1; T[i * 4 + 1] = spec[0]; T[i * 4 + 2] = spec[1]; T[i * 4 + 3] = spec[2]; }
  geo.setAttribute("gsxTx", new pn(T, 4));
  return geo;
}
function gsxByMat(pieces) {
  var order = [], map = {};
  pieces.forEach(function (p) { if (!map[p.mat]) { map[p.mat] = []; order.push(p.mat); } map[p.mat].push(p.geo); });
  return order.map(function (m) { return { geo: gsxMergeGeos(map[m]), mat: m }; });
}
// a part made of SDF pieces and ordinary kit pieces: sdf(mat, sdf, h, opt, xf) / kit(mat, ...geos) / out()
// xf(geo) transforms the finished SDF mesh (meshing in local coordinates keeps the grid tight)
var gsxTimes = [];
function gsxPart() {
  var sd = [], kb = new U(), any = false, tx = [];
  var P = {
    // kit pieces that carry a cut or moulded texture all over: spec is [type, angle, pitch]
    tex: function (mat, spec) { tx.push({ mat: mat, spec: spec, geos: Array.prototype.slice.call(arguments, 2) }); return P; },
    sdf: function (mat, s, h, opt, xf) { if (s) sd.push({ mat: mat, s: s, h: h || 0.7, opt: opt, xf: xf }); return P; },
    // one SDF meshed once and split into two materials along fn's zero line (fn < 0 -> matIn)
    split: function (matIn, matOut, s, h, opt, fn, xf) { if (s) sd.push({ mat: matOut, matIn: matIn, s: s, h: h || 0.7, opt: opt, fn: fn, xf: xf }); return P; },
    kit: function (mat) { var a = Array.prototype.slice.call(arguments, 1); kb.add.apply(kb, [mat].concat(a)); any = true; return P; },
    out: function () {
      var r = any ? kb.build() : [];
      tx.forEach(function (q) { var b = new U(); b.add.apply(b, [q.mat].concat(q.geos)); b.build().forEach(function (o) { r.push({ geo: gsxTex(o.geo, q.spec), mat: o.mat }); }); });
      for (var i = 0; i < sd.length; i++) {
        var t0 = performance.now(), g = gsxGeo(sd[i].s, sd[i].h, sd[i].opt);
        gsxTimes.push([sd[i].mat, Math.round(performance.now() - t0), g.index ? g.index.count / 3 : g.attributes.position.count / 3].concat(gsxGeoT));
        if (gsxTimes.length > 400) gsxTimes.splice(0, 200);
        if (sd[i].fn) {
          var sp = gsxSplitGeo(g, sd[i].fn, sd[i].opt && sd[i].opt.keepTx);
          if (sd[i].xf) sp = sp.map(function (q) { if (!q) return q; q = sd[i].xf(q) || q; q.computeBoundingBox(); q.computeBoundingSphere(); return q; });
          if (sp[0]) r.push({ geo: sp[0], mat: sd[i].matIn });
          if (sp[1]) r.push({ geo: sp[1], mat: sd[i].mat });
          continue;
        }
        if (sd[i].xf) { g = sd[i].xf(g) || g; g.computeBoundingBox(); g.computeBoundingSphere(); }
        r.push({ geo: g, mat: sd[i].mat });
      }
      return gsxByMat(r);
    }
  };
  return P;
}
function gsxBoth(g) { return [g, Ur(g)]; }
// split an indexed SDF mesh along the zero line of fn(x,y,z): triangles where fn < 0 go to the first geometry
// (non-indexed, per-face box uvs like the kit's, so coarse surface textures do not smear on curved faces), the
// rest to the second (indexed). Border triangles are cut exactly, so the two meshes meet without gaps. With keepTx
// both keep the mesher's texture attribute (gsxTx: strength, type, angle, pitch), for a split through a stipple.
function gsxSplitGeo(g, fn, keepTx) {
  var P = g.attributes.position.array, Nn = g.attributes.normal.array, UV = g.attributes.uv.array, I = g.index.array;
  var CVs = g.attributes.gsxCv ? g.attributes.gsxCv.array : null, xc = [];
  var TXs = keepTx && g.attributes.gsxTx ? g.attributes.gsxTx.array : null, xt = [];
  var nv = P.length / 3, gv = new Float32Array(nv);
  for (var i = 0; i < nv; i++) gv[i] = fn(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
  var xp = [], xn = [], xu = [], emap = new Map(), inT = [], outT = [];
  var vid = function (a, b) {
    var key = a < b ? a * nv + b : b * nv + a, k = emap.get(key);
    if (k !== undefined) return k;
    var t = gv[a] / (gv[a] - gv[b]);
    var px = P[a * 3] + (P[b * 3] - P[a * 3]) * t, py = P[a * 3 + 1] + (P[b * 3 + 1] - P[a * 3 + 1]) * t, pz = P[a * 3 + 2] + (P[b * 3 + 2] - P[a * 3 + 2]) * t;
    var mx = Nn[a * 3] + (Nn[b * 3] - Nn[a * 3]) * t, my = Nn[a * 3 + 1] + (Nn[b * 3 + 1] - Nn[a * 3 + 1]) * t, mz = Nn[a * 3 + 2] + (Nn[b * 3 + 2] - Nn[a * 3 + 2]) * t, L = Math.sqrt(mx * mx + my * my + mz * mz) || 1;
    xp.push(px, py, pz); xn.push(mx / L, my / L, mz / L); xu.push(UV[a * 2] + (UV[b * 2] - UV[a * 2]) * t, UV[a * 2 + 1] + (UV[b * 2 + 1] - UV[a * 2 + 1]) * t);
    if (CVs) xc.push(CVs[a * 2] + (CVs[b * 2] - CVs[a * 2]) * t, 1);
    // (the strength blends along the edge; type, angle and pitch come from whichever end carries the pattern)
    if (TXs) { var ta = TXs[a * 4] > 0 ? a : b; xt.push(TXs[a * 4] + (TXs[b * 4] - TXs[a * 4]) * t, TXs[ta * 4 + 1], TXs[ta * 4 + 2], TXs[ta * 4 + 3]); }
    k = nv + xp.length / 3 - 1; emap.set(key, k);
    return k;
  };
  for (var f = 0; f < I.length; f += 3) {
    var a = I[f], b = I[f + 1], c = I[f + 2], sa = gv[a] < 0, sb = gv[b] < 0, sc = gv[c] < 0;
    if (sa === sb && sb === sc) { (sa ? inT : outT).push(a, b, c); continue; }
    var L0, M0, N0;
    if (sa !== sb && sa !== sc) { L0 = a; M0 = b; N0 = c; } else if (sb !== sa && sb !== sc) { L0 = b; M0 = c; N0 = a; } else { L0 = c; M0 = a; N0 = b; }
    var p1 = vid(L0, M0), p2 = vid(L0, N0), lin = gv[L0] < 0;
    (lin ? inT : outT).push(L0, p1, p2);
    (lin ? outT : inT).push(p1, M0, N0, p1, N0, p2);
  }
  var tot = nv + xp.length / 3, AP = new Float32Array(tot * 3), AN = new Float32Array(tot * 3), AU = new Float32Array(tot * 2);
  AP.set(P); AP.set(xp, nv * 3); AN.set(Nn); AN.set(xn, nv * 3); AU.set(UV); AU.set(xu, nv * 2);
  var AC = null;
  if (CVs) { AC = new Float32Array(tot * 2); AC.set(CVs); AC.set(xc, nv * 2); }
  var AT = null;
  if (TXs) { AT = new Float32Array(tot * 4); AT.set(TXs); AT.set(xt, nv * 4); }
  var mk = function (T, flat) {
    var m = new Cr();
    if (flat) {
      var n3 = T.length, FP = new Float32Array(n3 * 3), FN = new Float32Array(n3 * 3);
      for (var j = 0; j < n3; j++) { var v = T[j]; FP[j * 3] = AP[v * 3]; FP[j * 3 + 1] = AP[v * 3 + 1]; FP[j * 3 + 2] = AP[v * 3 + 2]; FN[j * 3] = AN[v * 3]; FN[j * 3 + 1] = AN[v * 3 + 1]; FN[j * 3 + 2] = AN[v * 3 + 2]; }
      m.setAttribute("position", new pn(FP, 3)); m.setAttribute("normal", new pn(FN, 3)); bht(m);
      if (AC) { var FC = new Float32Array(n3 * 2); for (j = 0; j < n3; j++) { FC[j * 2] = AC[T[j] * 2]; FC[j * 2 + 1] = 1; } m.setAttribute("gsxCv", new pn(FC, 2)); }
      if (AT) { var FT = new Float32Array(n3 * 4); for (j = 0; j < n3; j++) { var w4 = T[j] * 4; FT[j * 4] = AT[w4]; FT[j * 4 + 1] = AT[w4 + 1]; FT[j * 4 + 2] = AT[w4 + 2]; FT[j * 4 + 3] = AT[w4 + 3]; } m.setAttribute("gsxTx", new pn(FT, 4)); }
    } else {
      m.setAttribute("position", new pn(AP, 3)); m.setAttribute("normal", new pn(AN, 3)); m.setAttribute("uv", new pn(AU, 2));
      if (AC) m.setAttribute("gsxCv", new pn(AC, 2));
      if (AT) m.setAttribute("gsxTx", new pn(AT, 4));
      m.setIndex(new pn(tot < 65536 ? new Uint16Array(T) : new Uint32Array(T), 1));
    }
    m.computeBoundingBox(); m.computeBoundingSphere();
    return m;
  };
  return [inT.length ? mk(inT, true) : null, outT.length ? mk(outT, false) : null];
}
// a smooth function through a table [[x, y], ...]: cubic between the knots, level beyond the first and the last
function gsxTab(T) {
  var n = T.length;
  return function (x) {
    if (x <= T[0][0]) return T[0][1];
    if (x >= T[n - 1][0]) return T[n - 1][1];
    var i = 0; while (i < n - 2 && x > T[i + 1][0]) i++;
    var x0 = T[i][0], x1 = T[i + 1][0], y0 = T[i][1], y1 = T[i + 1][1], h = x1 - x0, s = (x - x0) / h;
    var m0 = i > 0 ? (y1 - T[i - 1][1]) / (x1 - T[i - 1][0]) : 0, m1 = i < n - 2 ? (T[i + 2][1] - y0) / (T[i + 2][0] - x0) : 0;
    var s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * y0 + (s3 - 2 * s2 + s) * h * m0 + (-2 * s3 + 3 * s2) * y1 + (s3 - s2) * h * m1;
  };
}
// A smooth outline through traced points, for GSXS.shape: a centripetal Catmull-Rom curve sampled about every
// `step` mm. A third entry holds flags: "s" makes the run from this point to the next one straight (the curve
// turns into it within a couple of millimetres), "c" is a corner that the curve does not round.
function gsxCurve(list, closed, step) {
  step = step || 0.5;
  var pts = [], n = list.length, i, k;
  for (i = 0; i < n; i++) {
    var a = list[i], b = list[(i + 1) % n], fl = typeof a[2] === "string" ? a[2] : "";
    pts.push([a[0], a[1], fl.indexOf("c") >= 0]);
    if (fl.indexOf("s") >= 0 && (closed || i < n - 1)) {
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), d = Math.min(2.5, L * 0.22);
      if (L > 1.2) { pts.push([a[0] + dx * d / L, a[1] + dy * d / L, false]); pts.push([b[0] - dx * d / L, b[1] - dy * d / L, false]); }
    }
  }
  pts = pts.filter(function (p, j) { var q = pts[(j + pts.length - 1) % pts.length]; return j === 0 || Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1e-6; });
  n = pts.length;
  var out = [], run = function (R, loop) {
    // one run of the curve; its last point is left for the next run (or the closing) to give
    var m = R.length, segs = loop ? m : m - 1;
    if (m < 3) { out.push([R[0][0], R[0][1]]); return; }
    var cur = new pt.CatmullRomCurve3(R.map(function (p) { return new pt.Vector3(p[0], p[1], 0); }), !!loop, "centripetal"), v = new pt.Vector3();
    for (var s = 0; s < segs; s++) {
      var p0 = R[s], p1 = R[(s + 1) % m], len = Math.sqrt((p1[0] - p0[0]) * (p1[0] - p0[0]) + (p1[1] - p0[1]) * (p1[1] - p0[1])), cnt = Math.max(1, Math.ceil(len / step));
      for (var q = 0; q < cnt; q++) { cur.getPoint((s + q / cnt) / segs, v); out.push([v.x, v.y]); }
    }
  };
  var first = -1;
  for (i = 0; i < n; i++) if (pts[i][2]) { first = i; break; }
  if (closed && first < 0) { run(pts, true); return out; }
  if (!closed) {
    var st = 0;
    for (i = 1; i < n; i++) if (pts[i][2] || i === n - 1) { run(pts.slice(st, i + 1), false); st = i; }
    out.push([pts[n - 1][0], pts[n - 1][1]]);
    return out;
  }
  // closed, with corners: start at a corner and close each run on the next corner
  var rot = pts.slice(first).concat(pts.slice(0, first)), s0 = 0;
  for (k = 1; k <= n; k++) if (k === n || rot[k][2]) { run(rot.slice(s0, k).concat([rot[k % n]]), false); s0 = k; }
  return out;
}
