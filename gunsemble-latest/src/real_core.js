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
// SDF -> indexed BufferGeometry with gradient normals and box-projected uvs (same scale as the kit's)
var gsxGeoT = [0, 0, 0];      // last mesh: milliseconds meshing, milliseconds thinning, triangles before thinning
function gsxGeo(sdf, h, opt) {
  var t0 = performance.now(), m = GSXS.mesh(sdf, gsxRes(h), opt), t1 = performance.now(), tb = m.tris;
  // a moulded or cut texture (stipple, checkering, ribs) is drawn by the surface shader where a vertex says so:
  // opt.tex is [type, angle, pitch] for the whole piece or a function of position and normal giving that or null
  var TX = null, tex = opt && opt.tex, cls = null;
  if (tex) {
    TX = new Float32Array(m.verts * 4); cls = new Uint8Array(m.verts);
    for (var ti = 0; ti < m.verts; ti++) {
      var tq = typeof tex === "function" ? tex(m.pos[ti * 3], m.pos[ti * 3 + 1], m.pos[ti * 3 + 2], m.nor[ti * 3], m.nor[ti * 3 + 1], m.nor[ti * 3 + 2]) : tex;
      if (tq) { TX[ti * 4] = 1; TX[ti * 4 + 1] = tq[0]; TX[ti * 4 + 2] = tq[1]; TX[ti * 4 + 3] = tq[2]; cls[ti] = 1; }
    }
    m.cls = cls;
  }
  if (!(opt && opt.dense) && m.tris > 3000) { try { m = gsxThin(m, gsxRes(h), TX); } catch (e) { gsxRErr("gsxThin", e); } }
  if (m.tx) TX = m.tx;
  gsxGeoT = [Math.round(t1 - t0), Math.round(performance.now() - t1), tb];
  var n = m.verts, P = m.pos, Nn = m.nor, uv = new Float32Array(n * 2);
  for (var i = 0; i < n; i++) {
    var ax = Math.abs(Nn[i * 3]), ay = Math.abs(Nn[i * 3 + 1]), az = Math.abs(Nn[i * 3 + 2]);
    var x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    if (ax >= ay && ax >= az) { uv[i * 2] = z / QA; uv[i * 2 + 1] = y / QA; }
    else if (ay >= az) { uv[i * 2] = x / QA; uv[i * 2 + 1] = z / QA; }
    else { uv[i * 2] = x / QA; uv[i * 2 + 1] = y / QA; }
  }
  var g = new Cr();
  g.setAttribute("position", new pn(new Float32Array(P), 3));
  g.setAttribute("normal", new pn(new Float32Array(Nn), 3));
  g.setAttribute("uv", new pn(uv, 2));
  if (TX) g.setAttribute("gsxTx", new pn(TX, 4));
  g.setIndex(new pn(n < 65536 ? new Uint16Array(m.idx) : new Uint32Array(m.idx), 1));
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
  var E2 = Math.pow(0.03 * (h || 0.6), 2), CN = 0.9994, CR = 0.9995, SL = 0.0004;
  var cls = m.cls || null;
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
          if (nu + nd - 4 > CAP) continue;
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
            var l1 = ax * ax + ay * ay + az * az, l2 = bx * bx + by * by + bz * bz, l3 = (ax - bx) * (ax - bx) + (ay - by) * (ay - by) + (az - bz) * (az - bz);
            if (!(cl > 0.012 * Math.max(l1, l2, l3))) { ok = false; break; }
            cx /= cl; cy /= cl; cz /= cl;
            if (cx * RN[t] + cy * RN[t + 1] + cz * RN[t + 2] < CR) { ok = false; break; }
            var wn = Math.min(cx * Nn[i0 * 3] + cy * Nn[i0 * 3 + 1] + cz * Nn[i0 * 3 + 2], cx * Nn[i1 * 3] + cy * Nn[i1 * 3 + 1] + cz * Nn[i1 * 3 + 2], cx * Nn[i2 * 3] + cy * Nn[i2 * 3 + 1] + cz * Nn[i2 * 3 + 2]);
            if (wn < CN && wn < wo - SL) ok = false;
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
  return { pos: P2, nor: N2, idx: out.subarray(0, ni), verts: n2, tris: ni / 3, tx: T2 };
}
function gsxFlatten(m) {
  var P = m.pos, Nn = m.nor, I = new Uint32Array(m.idx), nv = m.verts, nt = I.length / 3, i, k, c, t;
  var CT = 0.99996, CN = 0.9999;
  var flat = new Uint8Array(nv).fill(1), vt = new Array(nv);
  for (i = 0; i < nv; i++) vt[i] = [];
  for (t = 0; t < nt; t++) {
    var a = I[t * 3], b = I[t * 3 + 1], d = I[t * 3 + 2];
    vt[a].push(t); vt[b].push(t); vt[d].push(t);
    var a3 = a * 3, b3 = b * 3, d3 = d * 3;
    if (Nn[a3] * Nn[b3] + Nn[a3 + 1] * Nn[b3 + 1] + Nn[a3 + 2] * Nn[b3 + 2] <= CT) { flat[a] = 0; flat[b] = 0; }
    if (Nn[b3] * Nn[d3] + Nn[b3 + 1] * Nn[d3 + 1] + Nn[b3 + 2] * Nn[d3 + 2] <= CT) { flat[b] = 0; flat[d] = 0; }
    if (Nn[a3] * Nn[d3] + Nn[a3 + 1] * Nn[d3 + 1] + Nn[a3 + 2] * Nn[d3 + 2] <= CT) { flat[a] = 0; flat[d] = 0; }
  }
  var alive = new Uint8Array(nt).fill(1), mark = new Int32Array(nv).fill(-1), mark2 = new Int32Array(nv).fill(-1), stamp = 0, gone = 0;
  var rm = function (list, tri) { var q = list.indexOf(tri); if (q >= 0) { list[q] = list[list.length - 1]; list.pop(); } };
  for (var pass = 0; pass < 5; pass++) {
    var did = 0;
    for (var v = 0; v < nv; v++) {
      if (!flat[v]) continue;
      var tv = vt[v], nd = tv.length;
      if (nd < 3) continue;
      for (k = 0; k < nd; k++) { t = tv[k] * 3; mark[I[t]] = v; mark[I[t + 1]] = v; mark[I[t + 2]] = v; }
      var best = -1;
      for (k = 0; k < nd && best < 0; k++) {
        for (c = 0; c < 3 && best < 0; c++) {
          var u = I[tv[k] * 3 + c];
          if (u === v) continue;
          var tu = vt[u];
          if (tu.length > 26) continue;
          // the edge v-u must be an ordinary inside edge: two triangles on it, and no other shared neighbour
          var shared = 0, common = 0, j, w;
          stamp++;
          for (j = 0; j < tu.length; j++) {
            t = tu[j] * 3;
            var hasV = I[t] === v || I[t + 1] === v || I[t + 2] === v;
            if (hasV) shared++;
            for (var e = 0; e < 3; e++) { w = I[t + e]; if (w !== u && w !== v && mark[w] === v && mark2[w] !== stamp) { mark2[w] = stamp; common++; } }
          }
          if (shared !== 2 || common !== 2) continue;
          var ok = true, ux = P[u * 3], uy = P[u * 3 + 1], uz = P[u * 3 + 2];
          for (j = 0; j < nd && ok; j++) {
            t = tv[j] * 3;
            var i0 = I[t], i1 = I[t + 1], i2 = I[t + 2];
            if (i0 === u || i1 === u || i2 === u) continue;
            if (i0 === v) i0 = u; else if (i1 === v) i1 = u; else i2 = u;
            var ax = P[i1 * 3] - P[i0 * 3], ay = P[i1 * 3 + 1] - P[i0 * 3 + 1], az = P[i1 * 3 + 2] - P[i0 * 3 + 2];
            var bx = P[i2 * 3] - P[i0 * 3], by = P[i2 * 3 + 1] - P[i0 * 3 + 1], bz = P[i2 * 3 + 2] - P[i0 * 3 + 2];
            var cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, cl = Math.sqrt(cx * cx + cy * cy + cz * cz);
            var l1 = ax * ax + ay * ay + az * az, l2 = bx * bx + by * by + bz * bz, l3 = (ax - bx) * (ax - bx) + (ay - by) * (ay - by) + (az - bz) * (az - bz);
            if (!(cl > 0.012 * Math.max(l1, l2, l3))) { ok = false; break; }
            cx /= cl; cy /= cl; cz /= cl;
            if (cx * Nn[i0 * 3] + cy * Nn[i0 * 3 + 1] + cz * Nn[i0 * 3 + 2] < CN || cx * Nn[i1 * 3] + cy * Nn[i1 * 3 + 1] + cz * Nn[i1 * 3 + 2] < CN || cx * Nn[i2 * 3] + cy * Nn[i2 * 3 + 1] + cz * Nn[i2 * 3 + 2] < CN) ok = false;
          }
          if (ok) best = u;
        }
      }
      if (best < 0) continue;
      for (k = 0; k < nd; k++) {
        var tr = tv[k], q0 = I[tr * 3], q1 = I[tr * 3 + 1], q2 = I[tr * 3 + 2];
        if (q0 === best || q1 === best || q2 === best) {
          alive[tr] = 0;
          if (q0 !== v) rm(vt[q0], tr);
          if (q1 !== v) rm(vt[q1], tr);
          if (q2 !== v) rm(vt[q2], tr);
        } else {
          if (q0 === v) I[tr * 3] = best; else if (q1 === v) I[tr * 3 + 1] = best; else I[tr * 3 + 2] = best;
          vt[best].push(tr);
        }
      }
      vt[v] = []; flat[v] = 0; gone++; did++;
    }
    if (did < nv * 0.004) break;
  }
  if (!gone) return m;
  var map = new Int32Array(nv).fill(-1), n2 = 0, ni = 0, out = new Uint32Array((nt - gone * 2) * 3 + 6);
  for (t = 0; t < nt; t++) {
    if (!alive[t]) continue;
    for (c = 0; c < 3; c++) { var vv = I[t * 3 + c]; if (map[vv] < 0) map[vv] = n2++; out[ni++] = map[vv]; }
  }
  var P2 = new Float32Array(n2 * 3), N2 = new Float32Array(n2 * 3);
  for (i = 0; i < nv; i++) { var o = map[i]; if (o < 0) continue; P2[o * 3] = P[i * 3]; P2[o * 3 + 1] = P[i * 3 + 1]; P2[o * 3 + 2] = P[i * 3 + 2]; N2[o * 3] = Nn[i * 3]; N2[o * 3 + 1] = Nn[i * 3 + 1]; N2[o * 3 + 2] = Nn[i * 3 + 2]; }
  return { pos: P2, nor: N2, idx: out.subarray(0, ni), verts: n2, tris: ni / 3 };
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
  var ov = 0, oi = 0;
  parts.forEach(function (g) {
    var c = g.attributes.position.count;
    P.set(g.attributes.position.array.subarray(0, c * 3), ov * 3);
    if (g.attributes.normal) Nn.set(g.attributes.normal.array.subarray(0, c * 3), ov * 3);
    if (g.attributes.uv) UV.set(g.attributes.uv.array.subarray(0, c * 2), ov * 2);
    if (TX && g.attributes.gsxTx) TX.set(g.attributes.gsxTx.array.subarray(0, c * 4), ov * 4);
    if (I) { var src = g.index.array; for (var k = 0; k < src.length; k++) I[oi + k] = src[k] + ov; oi += src.length; }
    ov += c;
  });
  var m = new Cr();
  m.setAttribute("position", new pn(P, 3)); m.setAttribute("normal", new pn(Nn, 3)); m.setAttribute("uv", new pn(UV, 2));
  if (TX) m.setAttribute("gsxTx", new pn(TX, 4));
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
  var sd = [], kb = new U(), any = false;
  var P = {
    sdf: function (mat, s, h, opt, xf) { if (s) sd.push({ mat: mat, s: s, h: h || 0.7, opt: opt, xf: xf }); return P; },
    // one SDF meshed once and split into two materials along fn's zero line (fn < 0 -> matIn)
    split: function (matIn, matOut, s, h, opt, fn, xf) { if (s) sd.push({ mat: matOut, matIn: matIn, s: s, h: h || 0.7, opt: opt, fn: fn, xf: xf }); return P; },
    kit: function (mat) { var a = Array.prototype.slice.call(arguments, 1); kb.add.apply(kb, [mat].concat(a)); any = true; return P; },
    out: function () {
      var r = any ? kb.build() : [];
      for (var i = 0; i < sd.length; i++) {
        var t0 = performance.now(), g = gsxGeo(sd[i].s, sd[i].h, sd[i].opt);
        gsxTimes.push([sd[i].mat, Math.round(performance.now() - t0), g.index ? g.index.count / 3 : g.attributes.position.count / 3].concat(gsxGeoT));
        if (gsxTimes.length > 400) gsxTimes.splice(0, 200);
        if (sd[i].fn) {
          var sp = gsxSplitGeo(g, sd[i].fn);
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
// rest to the second (indexed). Border triangles are cut exactly, so the two meshes meet without gaps.
function gsxSplitGeo(g, fn) {
  var P = g.attributes.position.array, Nn = g.attributes.normal.array, UV = g.attributes.uv.array, I = g.index.array;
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
  var mk = function (T, flat) {
    var m = new Cr();
    if (flat) {
      var n3 = T.length, FP = new Float32Array(n3 * 3), FN = new Float32Array(n3 * 3);
      for (var j = 0; j < n3; j++) { var v = T[j]; FP[j * 3] = AP[v * 3]; FP[j * 3 + 1] = AP[v * 3 + 1]; FP[j * 3 + 2] = AP[v * 3 + 2]; FN[j * 3] = AN[v * 3]; FN[j * 3 + 1] = AN[v * 3 + 1]; FN[j * 3 + 2] = AN[v * 3 + 2]; }
      m.setAttribute("position", new pn(FP, 3)); m.setAttribute("normal", new pn(FN, 3)); bht(m);
    } else {
      m.setAttribute("position", new pn(AP, 3)); m.setAttribute("normal", new pn(AN, 3)); m.setAttribute("uv", new pn(AU, 2));
      m.setIndex(new pn(tot < 65536 ? new Uint16Array(T) : new Uint32Array(T), 1));
    }
    m.computeBoundingBox(); m.computeBoundingSphere();
    return m;
  };
  return [inT.length ? mk(inT, true) : null, outT.length ? mk(outT, false) : null];
}
