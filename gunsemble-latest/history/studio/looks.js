// Gunsemble studio pass 2 (2026-12-04): the lower dims while the upper lifts away, an x-ray view that turns
// the outer shells to glass so the parts inside show, and callouts that pop up on the key parts once the
// gun is fully apart, laid out so they don't collide, with leaders drawn like the studio clip.
var gsxDimCache = new Map(), gsxXrCache = new Map(), gsxLookQ = null, gsxGhostCol = null;
var GSX_METAL = { steel: 1, steelBright: 1, nickel: 1, stainless: 1, brass: 1, copper: 1, gold: 1, blued: 1, aluminum: 1, parkerized: 1, barrel: 1, glass: 1, lensDark: 1, red: 1, green: 1, amber: 1, white: 1, tritium: 1, shellRed: 1 };
// Per assembly: which parts make up the lower half (dimmed during the split) and which are shells that
// enclose other parts (see-through in x-ray). Runs once per assembly, from gsxExPrep.
function gsxLookPrep(a) {
  try {
    var parts = a.parts, anyUp = false, boxes = [];
    for (var p of parts) { var v = p.explode || [0, 0, 0]; if ((v[1] || 0) > 1) anyUp = true; }
    for (var q of parts) {
      var v2 = q.explode || [0, 0, 0], y = v2[1] || 0, still = !(v2[0] || v2[1] || v2[2]);
      q.__gsxLow = anyUp && (y < -1 || still);
      var b = null, vol = {}, at = q.at || [0, 0, 0];
      for (var g of q.geo || []) {
        if (!g.geo.boundingBox) g.geo.computeBoundingBox();
        var bb = g.geo.boundingBox; if (!bb || bb.isEmpty()) continue;
        b = b ? b.union(bb) : bb.clone();
        var s = g.geo.attributes && g.geo.attributes.position ? g.geo.attributes.position.count : 1;
        vol[g.mat] = (vol[g.mat] || 0) + s;
      }
      var dom = null, dn = -1; for (var m in vol) if (vol[m] > dn) { dn = vol[m]; dom = m; }
      if (b) { b.min.x += at[0]; b.max.x += at[0]; b.min.y += at[1]; b.max.y += at[1]; b.min.z += at[2]; b.max.z += at[2]; }
      q.__gsxBox = b; q.__gsxDom = dom;
      boxes.push(b);
    }
    for (var i = 0; i < parts.length; i++) {
      var P = parts[i], B = boxes[i]; P.__gsxShell = false;
      if (!B || GSX_METAL[P.__gsxDom] || /barrel/i.test(P.name || "")) continue;
      var sv = (B.max.x - B.min.x) * (B.max.y - B.min.y) * (B.max.z - B.min.z), c = 0;
      for (var j = 0; j < parts.length; j++) {
        if (j === i || !boxes[j]) continue;
        var Q = boxes[j], qv = (Q.max.x - Q.min.x) * (Q.max.y - Q.min.y) * (Q.max.z - Q.min.z);
        if (qv > sv * 0.6) continue;
        var cx = (Q.min.x + Q.max.x) / 2, cy = (Q.min.y + Q.max.y) / 2, cz = (Q.min.z + Q.max.z) / 2;
        if (cx > B.min.x + .5 && cx < B.max.x - .5 && cy > B.min.y + .5 && cy < B.max.y - .5 && cz > B.min.z + .5 && cz < B.max.z - .5) c++;
      }
      P.__gsxShell = c > 0;
    }
  } catch (e) {}
}
// How far a lower-half part is faded at explode e: in while the halves split, out again as the part
// starts its own move (parts that slide along the bore first, the rest as they drop away).
function gsxDimAmt(p, e) {
  if (!p.__gsxLow || !(e > 0.001) || e >= 0.999) return 0;
  var v = p.explode || [0, 0, 0], ts = Math.abs(v[0] || 0) > 60 ? 0.34 : 0.58;
  var up = gsxEase((e - 0.02) / 0.2), dn = 1 - gsxEase((e - ts) / 0.2);
  return Math.max(0, Math.min(up, dn));
}
function gsxLookReset() {
  for (var m of gsxDimCache.values()) m.dispose();
  for (var n of gsxXrCache.values()) n.dispose();
  gsxDimCache.clear(); gsxXrCache.clear();
}
function gsxDimMat(base, key, d) {
  var k = base.uuid + "|" + key, m = gsxDimCache.get(k);
  if (!m) {
    m = base.clone(); m.transparent = true; m.depthWrite = true;
    m.userData = { gsxBase: base, c0: base.color.clone() };
    gsxDimCache.set(k, m);
  }
  if (!gsxGhostCol) gsxGhostCol = base.color.clone().setRGB(0.42, 0.45, 0.49);
  m.opacity = 1 - 0.7 * d;
  m.color.copy(m.userData.c0).lerp(gsxGhostCol, 0.45 * d);
  return m;
}
// X-ray glass: the shell keeps its lighting but turns see-through, more opaque at grazing angles so the
// outline still reads, the way a studio x-ray pass does.
function gsxXrMat(base) {
  var m = gsxXrCache.get(base.uuid);
  if (!m) {
    m = base.clone(); m.transparent = true; m.depthWrite = false; m.side = 2;
    m.userData = { gsxBase: base };
    m.onBeforeCompile = function (sh) {
      sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>",
        "#include <opaque_fragment>\n{ float gsxF = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition))); gsxF = gsxF * gsxF;" +
        " gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.58, 0.63, 0.7), 0.3);" +
        " gl_FragColor.a = clamp(0.06 + 0.62 * gsxF, 0.0, 0.8); }");
    };
    m.customProgramCacheKey = function () { return "gsx-xray"; };
    gsxXrCache.set(base.uuid, m);
  }
  return m;
}
// Runs every frame for every part, after its position is set: swaps each mesh to the dimmed or x-ray
// variant of the material React gave it, or back.
function gsxLook(T, p) {
  try {
    var st = ue.getState();
    if (st.quality !== gsxLookQ) { gsxLookReset(); gsxLookQ = st.quality; }
    var xr = !!st.gsxXray && !!p.__gsxShell;
    var d = st.gsxXray || st.selected === p.key || st.hovered === p.key ? 0 : gsxDimAmt(p, st.explode);
    var gm = p.__gsxGM;
    if (!gm) { gm = new Map(); for (var g of p.geo || []) gm.set(g.geo, g.mat); p.__gsxGM = gm; }
    for (var c of T.children) {
      if (!c.isMesh) continue;
      var key = gm.get(c.geometry); if (key === undefined) continue;
      var cur = c.material; if (!cur) continue;
      var base = cur.userData && cur.userData.gsxBase ? cur.userData.gsxBase : cur;
      if (base === ADe || base.transparent) { if (cur !== base) c.material = base; continue; }
      var want = xr ? gsxXrMat(base) : d > 0.004 ? gsxDimMat(base, p.key, d) : base;
      if (cur !== want) c.material = want;
      var cs = !xr && key !== "glass";
      if (c.castShadow !== cs) c.castShadow = cs;
    }
  } catch (e) {}
}
function gsxSetXray(on) {
  ue.setState({ gsxXray: !!on });
  try { lu(); } catch (e) {}
}
function gsxXrayIcon(size) {
  return gsxH("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", style: { flexShrink: 0 } },
    gsxH("rect", { x: 3, y: 6.5, width: 18, height: 11, rx: 2, strokeDasharray: "3 2.4" }),
    gsxH("path", { d: "M7 12h10" }), gsxH("circle", { cx: 9.5, cy: 12, r: 1.4, fill: "currentColor" }));
}
function gsxXrayChip(props) {
  var on = ue(function (s) { return !!s.gsxXray; });
  return gsxH("button", { type: "button", "aria-pressed": on, onClick: function () { gsxSetXray(!on); }, title: on ? "Turn x-ray off" : "See inside: x-ray view", style: { display: "inline-flex", alignItems: "center", gap: "5px" }, className: xe("shrink-0 rounded-full border px-3 text-xs transition-colors active:bg-accent/30", props.big ? "min-h-10 text-sm" : "min-h-8", on ? "border-accent/70 bg-accent/15 text-fog-50" : "border-ink-500 bg-ink-900/80 text-fog-300 hover:text-fog-50") }, gsxXrayIcon(13), "X-ray");
}
function gsxXrayTool() {
  var on = ue(function (s) { return !!s.gsxXray; });
  return gsxH(ob, { label: on ? "Turn x-ray off" : "X-ray view", pressed: on, onClick: function () { gsxSetXray(!on); } }, gsxXrayIcon(18));
}

// ---------- callouts
var gsxTagSt = new Map(), gsxTagKeys = new WeakMap(), gsxTagCv = null, gsxTagBox = null, gsxTagV = null;
var GSX_TAG_DIRS = [[0, -1], [0.7071, -0.7071], [-0.7071, -0.7071], [0, 1], [0.7071, 0.7071], [-0.7071, 0.7071], [1, 0], [-1, 0]];
var GSX_TAG_LENS = [24, 42, 64];
var GSX_KEY_NAMES = [/^(upper receiver|slide|receiver)$/i, /^(lower receiver|frame)$/i, /^barrel$/i, /^bolt carrier( group)?$|^bolt carrier and gas piston$|^bolt$/i, /^(handguard|forend|fore-end|lower handguard)$/i, /^magazine$/i, /^(stock|buttstock)$/i, /^(charging handle|cylinder|recoil spring assembly|striker assembly)$/i, /^(muzzle device|suppressor|compensator)$/i, /^trigger$/i];
// The parts that get a callout on their own once the gun is fully apart: the big, recognisable ones.
function gsxKeyParts(parts, max) {
  var s = gsxTagKeys.get(parts);
  if (s && s.max === max) return s;
  s = new Set(); s.max = max;
  for (var re of GSX_KEY_NAMES) {
    if (s.size >= max) break;
    for (var p of parts) if (re.test(p.name) && !s.has(p.key)) { s.add(p.key); break; }
  }
  gsxTagKeys.set(parts, s);
  return s;
}
function gsxTagCanvas(root, W, H) {
  if (!root) return null;
  if (!gsxTagCv || gsxTagCv.parentNode !== root) {
    gsxTagCv = document.createElement("canvas");
    gsxTagCv.setAttribute("aria-hidden", "true");
    gsxTagCv.style.cssText = "position:absolute;left:0;top:0;pointer-events:none";
    root.insertBefore(gsxTagCv, root.firstChild);
    root.classList.add("gsx-tags");
  }
  var dpr = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(W * dpr), ch = Math.round(H * dpr);
  if (gsxTagCv.width !== cw || gsxTagCv.height !== ch) {
    gsxTagCv.width = cw; gsxTagCv.height = ch;
    gsxTagCv.style.width = W + "px"; gsxTagCv.style.height = H + "px";
  }
  var ctx = gsxTagCv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  return ctx;
}
function gsxRectHit(a, b, pad) { return a[0] < b[2] + pad && a[2] > b[0] - pad && a[1] < b[3] + pad && a[3] > b[1] - pad; }
function gsxSegHit(x0, y0, x1, y1, r) {
  // does the segment cross rect r? (Liang-Barsky)
  var t0 = 0, t1 = 1, dx = x1 - x0, dy = y1 - y0, p = [-dx, dx, -dy, dy], q = [x0 - r[0], r[2] - x0, y0 - r[1], r[3] - y0];
  for (var i = 0; i < 4; i++) {
    if (p[i] === 0) { if (q[i] < 0) return false; continue; }
    var t = q[i] / p[i];
    if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return true;
}
function gsxOverlap(a, b) {
  var w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  return w > 0 && h > 0 ? w * h : 0;
}
// Where a part's callout ring sits: on the part itself, at the point of its outline nearest the middle of
// its box (a little above centre), so the ring lands on metal rather than in the air above a stock or lug.
function gsxTagPoint(p) {
  if (!p) return null;
  if (p.__gsxPt !== undefined) return p.__gsxPt;
  var b = null, g, pt = null;
  for (g of p.geo || []) { if (!g.geo.boundingBox) g.geo.computeBoundingBox(); var bb = g.geo.boundingBox; if (bb && !bb.isEmpty()) b = b ? b.union(bb) : bb.clone(); }
  if (b) {
    var cx = (b.min.x + b.max.x) / 2, cy = b.min.y + (b.max.y - b.min.y) * 0.6, cz = (b.min.z + b.max.z) / 2, bd = 1e18;
    for (g of p.geo || []) {
      if (g.mat === "glass") continue;
      var pos = g.geo.attributes && g.geo.attributes.position; if (!pos) continue;
      var n = pos.count, step = Math.max(1, Math.floor(n / 6000));
      for (var i = 0; i < n; i += step) {
        var x = pos.getX(i), y = pos.getY(i), d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (d < bd) { bd = d; pt = [x, y, cz]; }
      }
    }
  }
  p.__gsxPt = pt;
  return pt;
}
// Screen rectangle of a part's box, from its eight corners.
function gsxPartRect(p, anchor, cam, W, H) {
  var b = p.__gsxLocalBox;
  if (!b) {
    for (var g of p.geo || []) { if (!g.geo.boundingBox) g.geo.computeBoundingBox(); var bb = g.geo.boundingBox; if (bb && !bb.isEmpty()) b = b ? b.union(bb) : bb.clone(); }
    p.__gsxLocalBox = b || null;
    if (!b) return null;
  }
  if (!gsxTagV) gsxTagV = b.min.clone();
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (var i = 0; i < 8; i++) {
    gsxTagV.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z);
    anchor.group.localToWorld(gsxTagV).project(cam);
    if (gsxTagV.z > 1) return null;
    var sx = (gsxTagV.x * 0.5 + 0.5) * W, sy = (-gsxTagV.y * 0.5 + 0.5) * H;
    if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
  }
  return [x0, y0, x1, y1];
}
// Lays out every callout for this frame. Replaces the overlay's one-position-above placement: each label
// tries eight directions at three leader lengths and takes the one that hides the least of the gun and
// collides with nothing, keeping last frame's choice unless a clearly better one opens up.
function gsxTags(o) {
  var st = o.st, W = o.W, H = o.H, now = performance.now(), anchors = o.anchors, cam = o.cam;
  var auto = st.explode >= 0.97 && st.status === "ready" && !st.preview && !st.gsxPlay;
  var keys = auto ? gsxKeyParts(o.parts, W < 640 ? 5 : 8) : null;
  var byKey = new Map(); for (var p of o.parts) byKey.set(p.key, p);
  var order = o.order.slice();
  if (keys) order.sort(function (a, b) { return (keys.has(b) ? 1 : 0) - (keys.has(a) ? 1 : 0); });
  if (st.selected && order.indexOf(st.selected) > 0) { order.splice(order.indexOf(st.selected), 1); order.unshift(st.selected); }
  var want = [];
  for (var key of order) {
    var el = o.els.get(key); if (!el) continue;
    var A = anchors.get(key);
    var show = !!A && (st.labels || st.selected === key || (keys && keys.has(key))) && !st.hidden[key] && !(st.isolate && st.selected !== null && st.selected !== key);
    if (!show) { o.hide(el); gsxTagSt.delete(key); continue; }
    want.push(key);
  }
  var ctx = gsxTagCanvas(o.root, W, H);
  if (!want.length) return;
  // what the labels should keep off: every visible part's screen box, the slot markers and the UI
  var prs = [];
  for (var pk of o.order) {
    if (st.hidden[pk]) continue;
    var pa = anchors.get(pk), pp = byKey.get(pk);
    if (!pa || !pp) continue;
    var r = gsxPartRect(pp, pa, cam, W, H);
    if (r) prs.push(r);
  }
  var clear = o.clear, placed = [], drawn = [], rings = [], v = o.v3, fresh = 0, busy = false;
  for (var k2 of want) {
    var A2 = anchors.get(k2), pt = gsxTagPoint(byKey.get(k2));
    if (pt) v.set(pt[0], pt[1], pt[2]); else v.copy(A2.local);
    A2.group.localToWorld(v).project(cam);
    if (v.z > 1) { rings.push(null); continue; }
    rings.push([(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]);
  }
  for (var wi = 0; wi < want.length; wi++) {
    var k3 = want[wi], el3 = o.els.get(k3), ring = rings[wi];
    if (!ring) { o.hide(el3); gsxTagSt.delete(k3); continue; }
    var ax = ring[0], ay = ring[1];
    var tw = el3.__gsxW && now - el3.__gsxWt < 1500 ? el3.__gsxW : (el3.__gsxW = el3.offsetWidth || 60, el3.__gsxWt = now, el3.__gsxW), th = 22;
    var prev = gsxTagSt.get(k3), best = null, bestS = 1e9, sel = st.selected === k3;
    for (var li = 0; li < GSX_TAG_LENS.length; li++) {
      for (var di = 0; di < GSX_TAG_DIRS.length; di++) {
        var dx = GSX_TAG_DIRS[di][0], dy = GSX_TAG_DIRS[di][1], len = GSX_TAG_LENS[li];
        var ex = ax + dx * len, ey = ay + dy * len;
        var x0 = dx > 0.1 ? ex + 3 : dx < -0.1 ? ex - 3 - tw : ex - tw / 2;
        var y0 = dy < -0.1 ? ey - th + 3 : dy > 0.1 ? ey - 3 : ey - th / 2;
        var R = [x0, y0, x0 + tw, y0 + th];
        if (R[0] < 4 || R[1] < 4 || R[2] > W - 4 || R[3] > H - 4) continue;
        var bad = false, q2;
        for (q2 of placed) if (gsxRectHit(R, q2, 4)) { bad = true; break; }
        if (bad) continue;
        for (q2 of clear) if (gsxRectHit(R, q2, 2)) { bad = true; break; }
        if (bad) continue;
        for (q2 of placed) if (gsxSegHit(ax, ay, ex, ey, q2)) { bad = true; break; }
        if (bad) continue;
        var s = li * 0.07 + di * 0.035, area = tw * th, cov = 0;
        for (q2 of prs) cov += gsxOverlap(R, q2);
        s += Math.min(2, cov / area) * 0.9;
        for (q2 of prs) if (gsxSegHit(ax + dx * 7, ay + dy * 7, ex, ey, q2) && !(ax > q2[0] && ax < q2[2] && ay > q2[1] && ay < q2[3])) s += 0.12;
        for (var rr of rings) if (rr && rr !== ring && rr[0] > R[0] - 6 && rr[0] < R[2] + 6 && rr[1] > R[1] - 6 && rr[1] < R[3] + 6) s += 0.6;
        if (prev && prev.c === li * 8 + di) s -= 0.15;
        if (s < bestS) { bestS = s; best = { c: li * 8 + di, R: R, ex: ex, ey: ey, dx: dx, dy: dy }; }
      }
    }
    if (!best && sel) { var R0 = [ax - tw / 2, ay - 24 - th + 3, ax + tw / 2, ay - 24 + 3]; best = { c: 0, R: R0, ex: ax, ey: ay - 24, dx: 0, dy: -1 }; }
    if (!best) { o.hide(el3); gsxTagSt.delete(k3); continue; }
    var t0 = prev ? prev.t0 : now + (keys && keys.has(k3) && !st.labels ? (fresh++) * 70 : 0);
    var a = Math.max(0, Math.min(1, (now - t0) / 220));
    if (a < 1) busy = true;
    gsxTagSt.set(k3, { c: best.c, t0: t0 });
    placed.push(best.R);
    el3.style.visibility = a > 0 ? "visible" : "hidden";
    el3.style.opacity = String(a);
    el3.style.transform = "translate(" + Math.round(best.R[0]) + "px, " + Math.round(best.R[1] + (1 - a) * 5) + "px)";
    drawn.push([ax, ay, best.ex, best.ey, best.dx, best.dy, a, sel]);
  }
  if (ctx) {
    for (var dd of drawn) {
      var ax2 = dd[0], ay2 = dd[1], a2 = dd[6];
      if (a2 <= 0) continue;
      var ux = dd[2] - ax2, uy = dd[3] - ay2, ul = Math.hypot(ux, uy) || 1;
      ctx.lineWidth = 1;
      ctx.strokeStyle = dd[7] ? "rgba(242,163,58," + 0.9 * a2 + ")" : "rgba(236,235,231," + 0.62 * a2 + ")";
      ctx.beginPath(); ctx.moveTo(ax2 + ux / ul * 6, ay2 + uy / ul * 6); ctx.lineTo(dd[2], dd[3]); ctx.stroke();
      ctx.beginPath(); ctx.arc(ax2, ay2, 4.6, 0, Math.PI * 2);
      ctx.lineWidth = 3.2; ctx.strokeStyle = "rgba(0,0,0," + 0.45 * a2 + ")"; ctx.stroke();
      ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(242,163,58," + a2 + ")"; ctx.stroke();
      if (dd[7]) { ctx.fillStyle = "rgba(242,163,58," + a2 + ")"; ctx.beginPath(); ctx.arc(ax2, ay2, 2, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  if (busy) { try { lu(); } catch (e) {} }
}
