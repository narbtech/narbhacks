// Gunsemble realism, sculpted stocks and forends (2026-12-23). The original builders draw most long guns' stocks
// and forends as one side outline pushed straight through: a slab with a small bevel, which reads as a CAD
// cut-out next to the redrawn AR-15. After each assembly a slab-like stock, forend or handguard piece is made
// again as a solid with the same side outline (sliced through its middle and both side walls) and the same thickness
// at every point (read from the piece, so combs, pads and thin wrists keep their size), but with the rounded
// cross-section of a real stock: wood and moulded stocks round over generously, chassis stocks keep tight
// machined edges. A piece that does not look like a slab (flat sides, outline covering its side view), or
// anything that fails, keeps the original drawing; so do flat-sided chassis, whose real ones are machined slabs.
var GSX_SC = {
  // (the bullpup's shell was tried 12-23: its inset panels and slots blur away, so it stays as drawn)
  plats: { bolt: 1, shotgun: 1, lever: 1, rimfire: 1, classic: 1, breakaction: 1, ak: 1, pcc: 1 },
  slots: { stock: 1, forend: 1, handguard: 1 },
  keys: {},                              // parts without a slot to include by key
  mats: { furniture: 1, furnitureCheck: 1, polymer: 1 },
  // how far the edges round over, as a share of the local half thickness and at most (mm)
  wood: [0.62, 13], moulded: [0.48, 9], chassis: [0.2, 2.4],
  cs: 0.6, cover: 0.9, flat: 0.25,
  // left as drawn: the lever forend's inset checkered panel would be lost and its round section reads well already
  skip: { "lever:forend": 1 },
  // texture panels, placed from the trigger: cut checkering on wood (the wrist and, on one-piece stocks, the forend),
  // a moulded stipple on synthetic grips; chassis stay plain. 0 = none (the M1 and AK furniture is plain wood),
  // 1 = wood checkered and synthetic stippled, 2 = synthetic stippled only (a 10/22-type walnut stock is plain)
  panels: { bolt: 1, shotgun: 1, lever: 1, breakaction: 1, rimfire: 2, classic: 0, ak: 0 },
  check: { type: 2, pitch: 1.3, border: 5.5 }, stip: { type: 1, pitch: 0.9, border: 6 },
  // stocks whose head is fitted to the action: flat sides and small radii at the front (x0 and forward, a share f of
  // the usual round), rounding over to the full amount by x1. The over/under's head fills the action's concave
  // arc flush with its sides (real_ba_rcv.js)
  head: { breakaction: [-76, -118, 0.14] },
  // stocks whose side walls stand either side of a wide receiver channel, sliced through those walls too (see gsxScPiece)
  walls: { rimfire: 1 }
};
var GSX_SC_C = new Map();
function gsxScStyle(p) {
  var pr = p && p.product, s = ((pr && (pr.id || "")) + " " + (pr && (pr.name || ""))).toLowerCase();
  if (/chassis|krg|folding|precision|mdt|xlr|accuracy/.test(s)) return "chassis";
  if (/wood|walnut|boyds|monte|thumbhole|laminate|birch|field|sporting/.test(s)) return "wood";
  return "moulded";
}
// share of the surface that faces along z (the flat sides of a slab), and the bounds
function gsxScFlat(g) {
  var P = g.attributes.position.array, I = g.index ? g.index.array : null, nt = I ? I.length / 3 : P.length / 9, az = 0, at = 0;
  for (var t = 0; t < nt; t++) {
    var a = I ? I[3 * t] : 3 * t, b = I ? I[3 * t + 1] : 3 * t + 1, c = I ? I[3 * t + 2] : 3 * t + 2;
    var ax = P[3 * b] - P[3 * a], ay = P[3 * b + 1] - P[3 * a + 1], aZ = P[3 * b + 2] - P[3 * a + 2];
    var bx = P[3 * c] - P[3 * a], by = P[3 * c + 1] - P[3 * a + 1], bZ = P[3 * c + 2] - P[3 * a + 2];
    var cx = ay * bZ - aZ * by, cy = aZ * bx - ax * bZ, cz = ax * by - ay * bx, A = Math.sqrt(cx * cx + cy * cy + cz * cz);
    at += A; if (Math.abs(cz) > 0.97 * A) az += A;
  }
  return at > 0 ? az / at : 0;
}
// the piece cut by the plane z = zc: closed loops of [x, y]
function gsxScSlice(g, zc) {
  var P = g.attributes.position.array, I = g.index ? g.index.array : null, nt = I ? I.length / 3 : P.length / 9;
  var segs = [], key = function (x, y) { return Math.round(x * 1e4) + "," + Math.round(y * 1e4); };
  function cut(i, j) {
    var a = i, b = j;
    if (P[3 * a] > P[3 * b] || (P[3 * a] === P[3 * b] && (P[3 * a + 1] > P[3 * b + 1] || (P[3 * a + 1] === P[3 * b + 1] && P[3 * a + 2] > P[3 * b + 2])))) { a = j; b = i; }
    var da = P[3 * a + 2] - zc, db = P[3 * b + 2] - zc, t = da / (da - db);
    return [P[3 * a] + (P[3 * b] - P[3 * a]) * t, P[3 * a + 1] + (P[3 * b + 1] - P[3 * a + 1]) * t];
  }
  for (var t = 0; t < nt; t++) {
    var v = [I ? I[3 * t] : 3 * t, I ? I[3 * t + 1] : 3 * t + 1, I ? I[3 * t + 2] : 3 * t + 2], pts = [];
    for (var e = 0; e < 3; e++) {
      var i = v[e], j = v[(e + 1) % 3], di = P[3 * i + 2] - zc, dj = P[3 * j + 2] - zc;
      if ((di < 0 && dj >= 0) || (di >= 0 && dj < 0)) pts.push(cut(i, j));
    }
    if (pts.length === 2) segs.push(pts);
  }
  var at = new Map();
  segs.forEach(function (s, k) { [0, 1].forEach(function (e) { var q = key(s[e][0], s[e][1]); if (!at.has(q)) at.set(q, []); at.get(q).push(k); }); });
  var used = new Uint8Array(segs.length), loops = [];
  for (var s0 = 0; s0 < segs.length; s0++) {
    if (used[s0]) continue;
    used[s0] = 1;
    var L = [segs[s0][0], segs[s0][1]], end = segs[s0][1], start = key(segs[s0][0][0], segs[s0][0][1]), ok = false;
    for (var guard = 0; guard < segs.length; guard++) {
      var kq = key(end[0], end[1]);
      if (kq === start) { ok = true; break; }
      var nx = (at.get(kq) || []).filter(function (k) { return !used[k]; });
      if (!nx.length) break;
      var sn = segs[nx[0]]; used[nx[0]] = 1;
      end = key(sn[0][0], sn[0][1]) === kq ? sn[1] : sn[0];
      L.push(end);
    }
    if (ok && L.length > 3) { L.pop(); loops.push(L); }
  }
  return loops;
}
// thickness raster: for each cell the piece's furthest surface from zc, widened over its own bevel
function gsxScWidth(g, b, zc, cs) {
  var P = g.attributes.position.array, I = g.index ? g.index.array : null, nt = I ? I.length / 3 : P.length / 9;
  var x0 = b.min.x - 2 * cs, y0 = b.min.y - 2 * cs, nx = Math.ceil((b.max.x - x0) / cs) + 3, ny = Math.ceil((b.max.y - y0) / cs) + 3;
  var W = new Float32Array(nx * ny);
  for (var t = 0; t < nt; t++) {
    var a = I ? I[3 * t] : 3 * t, bb = I ? I[3 * t + 1] : 3 * t + 1, c = I ? I[3 * t + 2] : 3 * t + 2;
    var ax = P[3 * a], ay = P[3 * a + 1], az = P[3 * a + 2], bx = P[3 * bb], by = P[3 * bb + 1], bz = P[3 * bb + 2], cx = P[3 * c], cy = P[3 * c + 1], cz = P[3 * c + 2];
    var den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 1e-9) continue;
    var i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - x0) / cs)), i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx, cx) - x0) / cs));
    var j0 = Math.max(0, Math.floor((Math.min(ay, by, cy) - y0) / cs)), j1 = Math.min(ny - 1, Math.ceil((Math.max(ay, by, cy) - y0) / cs));
    for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) {
      var px = x0 + i * cs, py = y0 + j * cs;
      var l1 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den, l2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den, l3 = 1 - l1 - l2;
      if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
      var w = Math.abs(l1 * az + l2 * bz + l3 * cz - zc);
      if (w > W[j * nx + i]) W[j * nx + i] = w;
    }
  }
  // widen by about the bevel (3 mm): the flat side runs out to the outline and the new rounding does the rest
  var R = Math.max(1, Math.round(3 / cs)), T = new Float32Array(nx * ny), D = new Float32Array(nx * ny);
  for (var j2 = 0; j2 < ny; j2++) for (var i2 = 0; i2 < nx; i2++) { var m = 0; for (var k = -R; k <= R; k++) { var ii = i2 + k; if (ii >= 0 && ii < nx) m = Math.max(m, W[j2 * nx + ii]); } T[j2 * nx + i2] = m; }
  for (var i3 = 0; i3 < nx; i3++) for (var j3 = 0; j3 < ny; j3++) { var m2 = 0; for (var k2 = -R; k2 <= R; k2++) { var jj = j3 + k2; if (jj >= 0 && jj < ny) m2 = Math.max(m2, T[jj * nx + i3]); } D[j3 * nx + i3] = m2; }
  // the original builders step a rounded stock's thickness in layers: a wide, normalised blur (inside cells only,
  // so the outline keeps its full thickness) turns the steps back into one smooth surface
  var Rb = Math.max(2, Math.round(5 / cs));
  function blur(A, M) {
    var o = new Float32Array(nx * ny), om = new Float32Array(nx * ny), a, m, jj, ii;
    for (jj = 0; jj < ny; jj++) { a = 0; m = 0; for (ii = -Rb; ii < nx + Rb; ii++) { var ia = ii + Rb, ib = ii - Rb - 1; if (ia < nx && ia >= 0) { a += A[jj * nx + ia]; m += M[jj * nx + ia]; } if (ib >= 0 && ib < nx) { a -= A[jj * nx + ib]; m -= M[jj * nx + ib]; } if (ii >= 0 && ii < nx) { o[jj * nx + ii] = a; om[jj * nx + ii] = m; } } }
    var o2 = new Float32Array(nx * ny), om2 = new Float32Array(nx * ny);
    for (ii = 0; ii < nx; ii++) { a = 0; m = 0; for (jj = -Rb; jj < ny + Rb; jj++) { var ja = jj + Rb, jb = jj - Rb - 1; if (ja < ny && ja >= 0) { a += o[ja * nx + ii]; m += om[ja * nx + ii]; } if (jb >= 0 && jb < ny) { a -= o[jb * nx + ii]; m -= om[jb * nx + ii]; } if (jj >= 0 && jj < ny) { o2[jj * nx + ii] = a; om2[jj * nx + ii] = m; } } }
    return [o2, om2];
  }
  var Mk = new Float32Array(nx * ny), Dm = new Float32Array(nx * ny);
  for (var q = 0; q < nx * ny; q++) { Mk[q] = D[q] > 0.4 ? 1 : 0; Dm[q] = D[q] * Mk[q]; }
  var B1 = blur(Dm, Mk), B2 = blur(B1[0], B1[1]);
  for (var q2 = 0; q2 < nx * ny; q2++) D[q2] = B2[1][q2] > 0.5 ? B2[0][q2] / B2[1][q2] : 0;
  var fn = function (x, y) {
    var fx = (x - x0) / cs, fy = (y - y0) / cs, i = Math.floor(fx), j = Math.floor(fy);
    if (i < 0 || j < 0 || i >= nx - 1 || j >= ny - 1) return 0;
    var u = fx - i, v = fy - j, k = j * nx + i;
    return (D[k] * (1 - u) + D[k + 1] * u) * (1 - v) + (D[k + nx] * (1 - u) + D[k + nx + 1] * u) * v;
  };
  // share of the side view (cells any triangle covers) that lies inside outline S
  fn.cover = function (S) {
    var n = 0, inn = 0;
    for (var j4 = 0; j4 < ny; j4 += 2) for (var i4 = 0; i4 < nx; i4 += 2) if (W[j4 * nx + i4] > 0) { n++; if (S.d(x0 + i4 * cs, y0 + j4 * cs) < 0.5) inn++; }
    return n ? inn / n : 0;
  };
  return fn;
}
// union of several outlines (each a GSXS.shape on the same cell size), baked on one grid; same fields as a shape
function gsxScUnion(Ss) {
  if (Ss.length === 1) return Ss[0];
  var cs = Ss[0].cs, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, b = [Infinity, Infinity, -Infinity, -Infinity];
  Ss.forEach(function (S) {
    x0 = Math.min(x0, S.x0); y0 = Math.min(y0, S.y0); x1 = Math.max(x1, S.x0 + (S.nx - 1) * S.cs); y1 = Math.max(y1, S.y0 + (S.ny - 1) * S.cs);
    b[0] = Math.min(b[0], S.b[0]); b[1] = Math.min(b[1], S.b[1]); b[2] = Math.max(b[2], S.b[2]); b[3] = Math.max(b[3], S.b[3]);
  });
  var nx = Math.ceil((x1 - x0) / cs) + 1, ny = Math.ceil((y1 - y0) / cs) + 1, G = new Float32Array(nx * ny);
  for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
    var d = 1e9, x = x0 + i * cs, y = y0 + j * cs;
    for (var k = 0; k < Ss.length; k++) { var v = Ss[k].d(x, y); if (v < d) d = v; }
    G[j * nx + i] = d;
  }
  return {
    x0: x0, y0: y0, nx: nx, ny: ny, cs: cs, b: b,
    d: function (x, y) {
      var fx = (x - x0) / cs, fy = (y - y0) / cs, ox = 0, oy = 0;
      if (fx < 0) { ox = -fx * cs; fx = 0; } else if (fx > nx - 1.001) { ox = (fx - nx + 1.001) * cs; fx = nx - 1.001; }
      if (fy < 0) { oy = -fy * cs; fy = 0; } else if (fy > ny - 1.001) { oy = (fy - ny + 1.001) * cs; fy = ny - 1.001; }
      var i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, o = j * nx + i;
      var dd = (G[o] * (1 - u) + G[o + 1] * u) * (1 - v) + (G[o + nx] * (1 - u) + G[o + nx + 1] * u) * v;
      return (ox || oy) ? dd + Math.sqrt(ox * ox + oy * oy) : dd;
    }
  };
}
// the panels for one piece: zones in the side view (x along the bore), from the trigger's place
function gsxScPanels(def, res, style) {
  var mode = GSX_SC.panels[def.id] || 0;
  if (!mode || style === "chassis" || (mode === 2 && style === "wood")) return null;
  var tp = null;
  res.parts.forEach(function (p) { if (!tp && (p.key === "trigger" || p.key === "trigger-group") && p.geo && p.geo.length) tp = p; });
  if (!tp) return null;
  var x0 = Infinity, x1 = -Infinity;
  tp.geo.forEach(function (o) { var g = o.geo; if (!g || !g.attributes.position) return; g.computeBoundingBox(); x0 = Math.min(x0, g.boundingBox.min.x); x1 = Math.max(x1, g.boundingBox.max.x); });
  if (!isFinite(x0)) return null;
  var xT = (x0 + x1) / 2, sp = style === "wood" ? GSX_SC.check : GSX_SC.stip;
  // the wrist and pistol grip just behind the trigger; on wood, a panel along each side of a one-piece stock's forend
  var zones = [{ xc: xT - 82, a: 46, b: 34, ang: 1.05 }];
  if (style === "wood") zones.push({ xc: xT + 205, a: 72, b: 140, ang: 0 });
  return { type: sp.type, pitch: sp.pitch, border: sp.border, zones: zones, key: sp.type + "@" + xT.toFixed(1) };
}
// write the panels into the new solid's texture attribute (weight, type, angle, pitch per vertex)
function gsxScTex(ng, S, b, pan) {
  var P = ng.attributes.position, Nm = ng.attributes.normal, n = P.count, T = new Float32Array(n * 4), any = false;
  // each zone's centre height: the middle of the outline at its centre
  pan.zones.forEach(function (zn) {
    var lo = Infinity, hi = -Infinity;
    for (var y = b.min.y; y <= b.max.y; y += 1) if (S.d(zn.xc, y) < 0) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
    zn.yc = isFinite(lo) ? (lo + hi) / 2 : null;
  });
  for (var i = 0; i < n; i++) {
    var x = P.getX(i), y = P.getY(i), nz = Math.abs(Nm.getZ(i)), side = Math.min(1, Math.max(0, (nz - 0.42) / 0.26));
    var w = 0, ang = 0;
    if (side > 0) {
      var din = -S.d(x, y) - pan.border;
      for (var k = 0; k < pan.zones.length; k++) {
        var zn = pan.zones[k]; if (zn.yc === null) continue;
        var ex = (x - zn.xc) / zn.a, ey = (y - zn.yc) / zn.b, el = (1 - Math.sqrt(ex * ex + ey * ey)) * Math.min(zn.a, zn.b);
        var wk = Math.min(1, Math.max(0, Math.min(din, el) / 1.6));   // the ramp spans about one mesh cell
        if (wk > w) { w = wk; ang = zn.ang; }
      }
    }
    w *= side;
    if (w > 0) any = true;
    T[i * 4] = w; T[i * 4 + 1] = pan.type; T[i * 4 + 2] = ang; T[i * 4 + 3] = pan.pitch;
  }
  if (any) ng.setAttribute("gsxTx", new pt.Float32BufferAttribute(T, 4));
}
function gsxScPiece(g, style, quiet, pan, hd, wl) {
  if (!g || !g.attributes || !g.attributes.position) return null;
  g.computeBoundingBox();
  var b = g.boundingBox, sx = b.max.x - b.min.x, sy = b.max.y - b.min.y, sz = b.max.z - b.min.z;
  if (sx < 60 || sz < 6 || sz > 90) return null;
  var P = g.attributes.position.array, sig = 0;
  for (var i = 0; i < Math.min(P.length, 90); i++) sig += P[i] * (i + 1);
  var key = style + "/" + (pan ? pan.key : "-") + "/" + (hd ? hd.join(",") : "-") + "/" + (wl ? "w" : "-") + "/" + gsxRes(1) + "/" + P.length + "/" + [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z].map(function (v) { return v.toFixed(2); }).join(",") + "/" + sig.toFixed(3);
  if (GSX_SC_C.has(key)) return GSX_SC_C.get(key);
  if (quiet) return null;
  var res = null;
  if (gsxScFlat(g) >= GSX_SC.flat) {
    // the outline is the union of three slices, the middle one and one through each side wall: a forend or stock
    // that is hollow in the middle (barrel channel, magazine tube) keeps its full height. Stocks whose walls stand
    // only either side of a wide channel (GSX_SC.walls: the 10/22's round the receiver, walls 2-3.5 mm thick at
    // |z| 14.3-17.8, outside the 0.7 slices, which had cut the stock down below the receiver and bared the magazine)
    // are sliced twice more through each wall
    var zc = (b.min.z + b.max.z) / 2, Ss = [];
    (wl ? [0, 0.7, -0.7, 0.78, -0.78, 0.86, -0.86] : [0, 0.7, -0.7]).forEach(function (f) { var L = gsxScSlice(g, zc + f * sz / 2); if (L.length) Ss.push(GSXS.shape(L, 0.5)); });
    if (Ss.length) {
      var S = gsxScUnion(Ss), wf = gsxScWidth(g, b, zc, GSX_SC.cs), k = GSX_SC[style] || GSX_SC.moulded;
      // a piece hollow right through its side walls (a lever forend round its magazine tube) is left as it was
      var cv = wf.cover(S); gsxTimes.push(["sculpt cover", Math.round(100 * cv), cv >= GSX_SC.cover ? 1 : 0]);
      if (cv < GSX_SC.cover) Ss = null;
    }
    if (Ss && Ss.length) {
      var w = function (x, y) { var v = wf(x, y); return v > 0.4 ? v : sz / 2; };
      var r = function (x, y) { var v = Math.min(k[0] * w(x, y), k[1]); return hd ? v * (hd[2] + (1 - hd[2]) * gsxSm((hd[0] - x) / (hd[0] - hd[1]))) : v; };
      // smooth, gently curved surfaces: a coarser mesh than a machined part needs (and half the time)
      var h = sx > 420 ? 1.5 : 1.2;
      var out = gsxPart().sdf("x", GSXS.extrude(S, w, r, zc), h, { lip: 1.4 }).out();
      // keep the original unless the new solid is whole and fills the same box
      var ng = out.length && out[0].geo, nb = null;
      if (ng && ng.attributes.position && ng.attributes.position.count > 300) { ng.computeBoundingBox(); nb = ng.boundingBox; }
      if (nb && isFinite(nb.min.x + nb.max.x + nb.min.y + nb.max.y) && nb.max.x - nb.min.x > 0.9 * sx && nb.max.y - nb.min.y > 0.85 * sy) res = ng;
      if (res && pan) { try { gsxScTex(res, S, b, pan); } catch (e) { gsxRErr("gsxScTex", e); } }
    }
  }
  GSX_SC_C.set(key, res);
  if (GSX_SC_C.size > 60) GSX_SC_C.delete(GSX_SC_C.keys().next().value);
  return res;
}
function gsxScPost(res, def) {
  if (!res || !res.parts || !def || !GSX_SC.plats[def.id]) return null;
  // while the accessory picker draws its part pictures (real_pick.js sets gsxPkBusy) only stocks already made are
  // used: a picture is small, and making every stock on the list would hold up the picker for seconds
  var hit = false, quiet = typeof gsxPkBusy !== "undefined" && !!gsxPkBusy;
  res.parts.forEach(function (p) {
    if (!(GSX_SC.slots[p.slot] || GSX_SC.keys[p.key]) || GSX_SC.skip[def.id + ":" + (p.slot || p.key)] || !p.geo || !p.geo.length) return;
    var style = gsxScStyle(p), pan = p.slot === "stock" ? gsxScPanels(def, res, style) : null, hd = p.slot === "stock" ? GSX_SC.head[def.id] : null, wl = !!GSX_SC.walls[def.id];
    p.geo = p.geo.map(function (o) {
      if (!GSX_SC.mats[o.mat] || (o.geo && o.geo.userData && o.geo.userData.gsxSolid)) return o;   // (gsxSolid: already drawn as a solid)
      var t0 = performance.now(), ng = null;
      try { ng = gsxScPiece(o.geo, style, quiet, pan, hd, wl); } catch (e) { gsxRErr("gsxScPiece", e); ng = null; }
      gsxTimes.push(["sculpt " + (p.slot || p.key) + (quiet ? " (picture)" : ""), Math.round(performance.now() - t0), ng ? 1 : 0]);
      if (!ng) return o;
      hit = true;
      return { geo: ng, mat: o.mat };
    });
    // pieces drawn to join the stock once it is sculpted (the over/under's head, real_ba_rcv.js gsxBaHead): merged
    // into the stock's own wood so both are cut from one blank
    var jn = p.geo.filter(function (o) { return o && o.geo && o.geo.userData && o.geo.userData.gsxJoin; });
    if (jn.length) {
      var rest = p.geo.filter(function (o) { return jn.indexOf(o) < 0; });
      jn.forEach(function (j) {
        var bi = -1, bn = 0;
        rest.forEach(function (o, i) { var c = o.mat === j.mat && o.geo && o.geo.attributes.position ? o.geo.attributes.position.count : 0; if (c > bn) { bn = c; bi = i; } });
        if (bi >= 0) rest[bi] = { geo: gsxMergeGeos([rest[bi].geo, j.geo]), mat: rest[bi].mat }; else rest.push(j);
      });
      p.geo = rest; hit = true;
    }
  });
  if (hit) gsxExPrep(res);
  return null;
}
// one hook after each assembly (rse) for both: the T-2 on its mount (real_ar.js) and the sculpted stocks
function gsxRsePost(res, def, build) {
  try { gsxT2Post(res, def, build); } catch (e) { gsxRErr("gsxT2Post", e); }
  try { gsxScPost(res, def, build); } catch (e) { gsxRErr("gsxScPost", e); }
  return null;
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) { window.__gsxSc = { piece: gsxScPiece, slice: gsxScSlice, flat: gsxScFlat, C: GSX_SC_C, cfg: GSX_SC }; } } catch (e) {}
