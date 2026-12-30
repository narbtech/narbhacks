// =====================================================================================================
// Accessory picker (Dominic, 2026-12-23): "I want the names of them And I want the pictures Displayed there kind
// of like ... call of duty", "being able to pick which Accessory you want to customize and like having that visual
// display for it for the user". "Customize" on the 3D stage opens it: every slot of the firearm as a picture tile
// (what is on the gun now), and for the slot picked, every part that fits this firearm as a picture card with its
// maker, name and price; one tap fits it and the gun changes behind the cards. Parts the fit rules hide or call
// "No fit" are left out (src/real_fit*.js); "Check fit" parts stay, marked.
// The pictures are drawn by the app's own renderer from the same 3D parts as the gun (rse, SDe), in a small corner
// of its canvas just before a frame is drawn, so they follow every change to the parts and their finishes (the
// realism work in src/real_*.js) with nothing to keep in step. Names start gsxPk; hooks in src/hooks.py
// ("accessory picker"): the frame hook (gsxPkFrame), the stage (gsxPkStage), the desktop bottom bar (hidden while
// the picker is open).
// =====================================================================================================
var GSX_PK = {
  cw: 176, ch: 110,       // picture size in CSS px (drawn at up to 2 device px per CSS px)
  maxPr: 2,
  budget: 12,             // ms of picture drawing per frame (at least one picture a frame)
  fov: 16,                // a long lens, like a product photo
  dir: [0.34, 0.26, 1],   // seen from the gun's right side, a little from the front and above
  keep: 700               // pictures kept
};
var GSX_PK_GROUPS = [
  ["optics", "Optics and sights"], ["barrel", "Barrel and muzzle"], ["accessories", "Accessories"],
  ["stock", "Stock and grip"], ["magazine", "Magazine"], ["internals", "Inside the gun"], ["colors", "Colors"]
];
var gsxPkC = new Map(), gsxPkQ = [], gsxPkSeen = new Set(), gsxPkVer = 0, gsxPkSubs = new Set(), gsxPkR = null;
var gsxPkUi = { open: false, slot: null }, gsxPkUiSubs = new Set();

function gsxPkBump() { gsxPkVer++; gsxPkSubs.forEach(function (f) { try { f(gsxPkVer); } catch (e) {} }); }
function gsxPkSet(p) { gsxPkUi = Object.assign({}, gsxPkUi, p); gsxPkUiSubs.forEach(function (f) { try { f(gsxPkUi); } catch (e) {} }); }
function gsxPkWake() { try { lu(); } catch (e) {} }
function gsxPkFin(b) { var f = (b && b.finishes) || {}; return Object.keys(f).sort().map(function (k) { return k + "=" + f[k]; }).join(","); }
function gsxPkKey(def, b, slot, id) { return def.id + "|" + (b.firearmId || "") + "|" + slot + "|" + id + "|" + gsxPkFin(b); }

// the picture of a part on this build: {url} when drawn, {fail} when it has nothing to draw, null while queued
function gsxPkPic(def, b, slot, id, front) {
  if (!def || !b || !id) return null;
  var k = gsxPkKey(def, b, slot, id), c = gsxPkC.get(k);
  if (c) return c;
  if (!gsxPkSeen.has(k)) {
    gsxPkSeen.add(k);
    var j = { k: k, def: def, b: b, slot: slot, id: id };
    if (front) gsxPkQ.unshift(j); else gsxPkQ.push(j);
    gsxPkWake();
  } else if (front) {
    for (var i = 1; i < gsxPkQ.length; i++) if (gsxPkQ[i].k === k) { gsxPkQ.unshift(gsxPkQ.splice(i, 1)[0]); break; }
  }
  return null;
}
function gsxPkTrim() {
  if (gsxPkC.size <= GSX_PK.keep) return;
  var n = gsxPkC.size - GSX_PK.keep;
  for (var k of gsxPkC.keys()) {
    if (n-- <= 0) break;
    var c = gsxPkC.get(k);
    if (c && c.url) try { URL.revokeObjectURL(c.url); } catch (e) {}
    gsxPkC.delete(k); gsxPkSeen.delete(k);
  }
}

// the parts that slot draws with that product: the gun's own when it is fitted now, else a build with it fitted
function gsxPkParts(j) {
  var st = ue.getState(), b = j.b;
  var mine = function (asm, live) { return ((asm && asm.parts) || []).filter(function (p) { return p.slot === j.slot && (live || !p.product || p.product.id === j.id); }); };
  // a choice that is a state of the whole gun and draws no part of its own (an over/under's action closed or
  // open): the whole gun
  var all = function (asm) { return j.slot === "action" ? ((asm && asm.parts) || []).slice() : []; };
  if (st.def === j.def && st.build && st.assembly && st.build.firearmId === b.firearmId && st.build.picks[j.slot] === j.id) {
    j.fin = st.build.finishes;
    var lp = mine(st.assembly, true);
    return lp.length ? lp : all(st.assembly);
  }
  var nb = Object.assign({}, b, { picks: Object.assign({}, b.picks) });
  nb.picks[j.slot] = j.id;
  // the build as the builder would make it with that part: a part drawn only with another part it needs (an AK
  // stock adapter with an AR stock), a wood stock in its own wood (the fit rules set the furniture finish)
  if (typeof j.def.reconcile === "function") {
    try { var rb = j.def.reconcile(nb).build; if (rb && rb.picks[j.slot] === j.id) nb = rb; } catch (e) {}
  }
  j.fin = nb.finishes;
  var asm = rse(j.def, nb), parts = mine(asm);
  return parts.length ? parts : all(asm);
}
// the material a drawn part uses on the gun (another pass can route its own looks through here)
function gsxPkMat(k, p, fin) { return SDe(k.mat, fin); }

function gsxPkRig() {
  if (gsxPkR) return gsxPkR;
  // one key light, as on the gun (the photoreal shader patches the light loop for a single sun)
  var scn = new pt.Scene(), cam = new pt.PerspectiveCamera(GSX_PK.fov, 1.6, 0.01, 100), key = new pt.DirectionalLight(0xffffff, 2.2);
  scn.add(key, key.target);
  gsxPkR = { scn: scn, cam: cam, key: key };
  return gsxPkR;
}
// draws one picture into the bottom-left corner of the gun's own canvas and copies it out; the frame drawn
// right after covers the corner again
function gsxPkDraw(j, scene, gl) {
  var parts = gsxPkParts(j);
  if (!parts.length) return false;
  var cv = gl.domElement;
  if (!cv || cv.width < 80 || cv.height < 60) return null;
  var R = gsxPkRig(), fin = j.fin || j.b.finishes || {};
  var org = (gsxAimRig.y && gsxAimRig.y.current && gsxAimRig.y.current.origin) || new pt.Vector3();
  var G = new pt.Group();
  G.scale.setScalar(xf); G.position.set(-org.x * xf, -org.y * xf, -org.z * xf);
  parts.forEach(function (p) {
    var g = new pt.Group();
    g.rotation.x = ((p.roll || 0) * Math.PI) / 180;
    (p.geo || []).forEach(function (k) {
      if (!k || !k.geo || !k.geo.attributes || !k.geo.attributes.position) return;
      var m = new pt.Mesh(k.geo, gsxPkMat(k, p, fin));
      if (k.mat === "glass") m.renderOrder = 2;
      g.add(m);
    });
    G.add(g);
  });
  G.updateMatrixWorld(true);
  var box = new pt.Box3().setFromObject(G);
  if (box.isEmpty()) return false;
  var pr = gl.getPixelRatio() || 1, s = Math.min(pr, GSX_PK.maxPr) / pr, vw = GSX_PK.cw * s, vh = GSX_PK.ch * s;
  var fit = Math.min(1, cv.width / (vw * pr), cv.height / (vh * pr));
  vw *= fit; vh *= fit;
  var c = box.getCenter(new pt.Vector3()), d = new pt.Vector3(GSX_PK.dir[0], GSX_PK.dir[1], GSX_PK.dir[2]).normalize();
  var rgt = new pt.Vector3().crossVectors(new pt.Vector3(0, 1, 0), d).normalize(), upv = new pt.Vector3().crossVectors(d, rgt);
  var asp = vw / vh, th = Math.tan((GSX_PK.fov * Math.PI) / 360), mg = 0.14, D = 0, v = new pt.Vector3();
  for (var i = 0; i < 8; i++) {
    v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c);
    var z = v.dot(d);
    D = Math.max(D, z + Math.abs(v.dot(rgt)) / (th * asp * (1 - mg)), z + Math.abs(v.dot(upv)) / (th * (1 - mg)));
  }
  var rad = box.getSize(v).length() / 2 || 1, cam = R.cam;
  cam.fov = GSX_PK.fov; cam.aspect = asp;
  cam.position.copy(c).addScaledVector(d, D); cam.up.set(0, 1, 0); cam.lookAt(c);
  cam.near = Math.max(D - rad * 2.2, D * 0.02); cam.far = D + rad * 2.2; cam.updateProjectionMatrix();
  // the studio turns with the camera and the sun keeps its place in it, as on the gun (gsxPrEnvRot), so the same
  // panels catch the same edges
  cam.updateMatrixWorld();
  var e = cam.matrixWorld.elements, yaw = Math.atan2(-e[2], e[0]), el = Math.asin(Math.max(-1, Math.min(1, e[9]))), lim = 0.349;
  var pitch = el > lim ? el - lim : el < -lim ? el + lim : 0;
  var P = typeof GSX_PR !== "undefined" ? GSX_PR : {}, sk = P.sunAt || [-0.45, 0.85, 0.6];
  if (R.scn.environmentRotation) R.scn.environmentRotation.set((P.pitchSign || 1) * pitch, yaw, 0, "XYZ");
  var cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
  var y1 = sk[1] * cp + sk[2] * sp, z1 = -sk[1] * sp + sk[2] * cp, x2 = sk[0] * cy + z1 * sy, z2 = -sk[0] * sy + z1 * cy;
  var sn = Math.sqrt(x2 * x2 + y1 * y1 + z2 * z2) || 1, sun = typeof gsxPrSun !== "undefined" ? gsxPrSun : null;
  R.key.position.set(c.x + (x2 / sn) * D, c.y + (y1 / sn) * D, c.z + (z2 / sn) * D);
  R.key.target.position.copy(c); R.key.target.updateMatrixWorld();
  if (sun) { R.key.intensity = sun.intensity; R.key.color.copy(sun.color); }
  R.scn.environment = scene.environment || null;
  if (scene.environmentIntensity !== undefined) R.scn.environmentIntensity = scene.environmentIntensity;
  R.scn.add(G);
  var ctx = gl.getContext(), out = null;
  var pRT = gl.getRenderTarget(), pVp = gl.getViewport(new pt.Vector4()), pSc = gl.getScissor(new pt.Vector4()), pST = gl.getScissorTest();
  var pCC = gl.getClearColor(new pt.Color()), pCA = gl.getClearAlpha(), pAC = gl.autoClear;
  try {
    gl.setRenderTarget(null);
    gl.setViewport(0, 0, vw, vh); gl.setScissor(0, 0, vw, vh); gl.setScissorTest(true);
    gl.setClearColor(0x000000, 0); gl.autoClear = false;
    gl.clear(true, true, true);
    gl.render(R.scn, cam);
    var vp = ctx.getParameter(ctx.VIEWPORT), W = vp[2], H = vp[3];
    var c2 = document.createElement("canvas"); c2.width = W; c2.height = H;
    c2.getContext("2d").drawImage(cv, 0, cv.height - H, W, H, 0, 0, W, H);
    out = c2;
  } finally {
    gl.setScissorTest(pST); gl.setScissor(pSc); gl.setViewport(pVp); gl.setClearColor(pCC, pCA); gl.autoClear = pAC; gl.setRenderTarget(pRT);
    R.scn.remove(G);
  }
  var k = j.k, done = function (url) { gsxPkC.set(k, url ? { url: url, w: out.width, h: out.height } : { fail: true }); gsxPkTrim(); gsxPkBump(); };
  try { out.toBlob(function (bl) { done(bl ? URL.createObjectURL(bl) : null); }, "image/webp", 0.9); }
  catch (e) { done(out.toDataURL("image/png")); }
  return true;
}

// called from the scene's frame hook before the gun is drawn: a few pictures a frame, then another frame if more wait
// true while pictures are drawn, so another pass can skip slow work it would do for the gun itself (the realism
// branch's rounded stocks use only the ones it has already made)
var gsxPkBusy = false;
function gsxPkFrame(scene, gl) {
  if (!gsxPkQ.length || !scene || !gl) return;
  gsxPkBusy = true;
  try {
    var t0 = performance.now(), n = 0;
    while (gsxPkQ.length && (n === 0 || performance.now() - t0 < GSX_PK.budget)) {
      var j = gsxPkQ.shift(), r = null; n++;
      try { r = gsxPkDraw(j, scene, gl); } catch (e) { gsxRErr("gsxPkDraw", e); r = false; }
      if (r === null) { gsxPkQ.unshift(j); break; }       // the canvas is too small now: try again later
      if (r === false) { gsxPkC.set(j.k, { fail: true }); gsxPkBump(); }
    }
    if (gsxPkQ.length) gsxPkWake();
  } catch (e) { gsxRErr("gsxPkFrame", e); }
  gsxPkBusy = false;
}
function gsxPkUseVer() {
  var R = gsxR(), _v = R.useState(gsxPkVer), set = _v[1];
  R.useEffect(function () { var f = function (v) { set(v); }; gsxPkSubs.add(f); return function () { gsxPkSubs.delete(f); }; }, []);
  return _v[0];
}
function gsxPkUseUi() {
  var R = gsxR(), _u = R.useState(gsxPkUi), set = _u[1];
  R.useEffect(function () { var f = function (u) { set(u); }; gsxPkUiSubs.add(f); set(gsxPkUi); return function () { gsxPkUiSubs.delete(f); }; }, []);
  return _u[0];
}

// ---------- what each slot offers on this build (the lists the builder shows, less what does not fit)
function gsxPkAll(def, build, slot, hidden) {
  var cur = build.picks[slot.id];
  var list = slot.options.filter(function (v) { return v.id === cur || (!(hidden && hidden.has(v.id)) && !gsxFitHide(build, slot, v)); });
  list = gsxFitOrder(build, slot, list);
  return list.map(function (v) { return { p: v, v: gu(def, build, slot, v) }; });
}
function gsxPkOpts(def, build, slot, hidden) {
  var cur = build.picks[slot.id];
  return gsxPkAll(def, build, slot, hidden).filter(function (x) { return x.p.id === cur || !x.v || x.v.state !== "INCOMPATIBLE"; });
}
// the parts the builder lists for this gun that won't fit as it is built (another part is in the way, or a source rules
// them out), each with its reason: Dominic (12-28) wants the app to say what fits and what doesn't
function gsxPkNoFit(def, build, slot, hidden) {
  var cur = build.picks[slot.id];
  return gsxPkAll(def, build, slot, hidden).filter(function (x) { return x.p.id !== cur && x.v && x.v.state === "INCOMPATIBLE"; });
}
function gsxPkSlots(def, build, hidden) {
  var out = [];
  def.slots.forEach(function (s) {
    if (!gsxFitShown(def, s, "list")) return;
    var all = gsxPkAll(def, build, s, hidden), cur = build.picks[s.id];
    var o = all.filter(function (x) { return x.p.id === cur || !x.v || x.v.state !== "INCOMPATIBLE"; });
    var no = all.filter(function (x) { return x.p.id !== cur && x.v && x.v.state === "INCOMPATIBLE"; });
    var choices = o.length + (s.optional && cur ? 1 : 0);
    if (choices < 2 && !(s.optional && !cur && o.length)) return;   // nothing to choose here
    out.push({ s: s, o: o, no: no, g: K7(s) });
  });
  // the gun's colors, zone by zone (receivers, furniture, ...), as one more entry
  var zones = (def.finishZones || []).filter(function (z) { return (z.options || []).filter(function (f) { return Nm[f]; }).length > 1; });
  if (zones.length) out.push({ s: { id: "__colors", label: "Colors" }, o: [], g: "colors", zones: zones });
  var order = GSX_PK_GROUPS.map(function (g) { return g[0]; });
  return out.sort(function (a, b) { var x = order.indexOf(a.g), y = order.indexOf(b.g); return (x < 0 ? 9 : x) - (y < 0 ? 9 : y); });
}
function gsxPkName(o) {
  if (o.brand === "Gunsemble") return o.name;   // the app's own entries (a state of the gun), not a maker's part
  return typeof gsxFeatPartName === "function" ? gsxFeatPartName(o) : (o.brand ? o.brand + " " : "") + o.name;
}
function gsxPkShort(o) {
  if (!o) return "";
  var b = String(o.brand || ""), n = String(o.name || "");
  if (b && n.toLowerCase().indexOf(b.toLowerCase()) === 0) n = n.slice(b.length).replace(/^[\s:,-]+/, "");
  return n || b;
}
function gsxPkNoun(def) {
  var id = def && def.id;
  return /pistol|m1911|revolver|hammer/.test(id || "") ? "handgun" : /shotgun|breakaction/.test(id || "") ? "shotgun" : "rifle";
}

// ---------- the picture element: the drawn part, a soft shimmer while it is drawn, a plain mark when there is none
function GsxPkPic(props) {
  var def = props.def, b = props.b, slot = props.slot, id = props.id;
  gsxPkUseVer();
  if (!id) return gsxH("span", { className: "gsxpk-pic none", "aria-hidden": "true" }, gsxH("span", { className: "gsxpk-empty" }));
  var p = gsxPkPic(def, b, slot, id, props.front);
  if (p && p.url) return gsxH("span", { className: "gsxpk-pic" }, gsxH("img", { src: p.url, alt: "", draggable: false }));
  // nothing drawn: a "no base" kind of choice gets the empty mark, a part drawn only inside the gun its slot's name
  if (p && p.fail) return gsxH("span", { className: "gsxpk-pic none", "aria-hidden": "true" },
    /(^|[-\s])no(ne|[-\s]|base|rail|mount)|^none$/i.test(id + " " + (props.name || "")) ? gsxH("span", { className: "gsxpk-empty" }) : gsxH("span", { className: "gsxpk-inside" }, props.label || ""));
  return gsxH("span", { className: "gsxpk-pic wait", "aria-hidden": "true" });
}

function GsxPkCard(props) {
  var x = props.x, o = x && x.p, on = props.on;
  var fac = !!(o && typeof gsxIsFacPick === "function" && gsxIsFacPick(props.def, props.b, props.slot, o.id));
  // the gun's own factory part says so instead of a fit word; a state of the gun (an action open or closed, the app's
  // own "Gunsemble" entries) is not a part: no maker, price or fit word
  var state = !!(o && o.brand === "Gunsemble");
  var lv = !fac && !state && x && x.v && typeof gsxFitLevel === "function" ? gsxFitLevel(x.v) : null;
  var L = lv ? GSX_FIT_LV[lv] : null, no = lv === "no";
  return gsxH("button", {
    type: "button", className: "gsxpk-card" + (on ? " on" : "") + (o ? "" : " nil") + (no ? " no" : ""), "aria-pressed": no ? undefined : on, "data-pk-opt": o ? o.id : "none",
    "data-pk-fit": lv || (fac ? "factory" : ""),
    title: o ? gsxPkName(o) + (L ? " \u2014 " + L.long + (x.v ? ": " + gsxFitWhy(x.v) : "") : "") : "Leave this slot empty",
    onClick: function () { if (no) { if (props.onWhy) props.onWhy(o); return; } props.onPick(o ? o.id : null); },
    onMouseEnter: props.onHover ? function () { props.onHover(o || null); } : undefined
  },
    gsxH("span", { className: "gsxpk-frame" },
      gsxH(GsxPkPic, { def: props.def, b: props.b, slot: props.slot, id: o ? o.id : null, front: props.front, label: props.slotLabel, name: o ? o.name : "" }),
      on ? gsxH("span", { className: "gsxpk-on" }, "On the gun") : null,
      gsxH("i", { className: "gsxpk-c tl" }), gsxH("i", { className: "gsxpk-c tr" }), gsxH("i", { className: "gsxpk-c bl" }), gsxH("i", { className: "gsxpk-c br" })),
    gsxH("span", { className: "gsxpk-brand" }, o ? (state ? "" : o.brand || "") : "Empty"),
    gsxH("span", { className: "gsxpk-name" }, o ? gsxPkShort(o) : "None"),
    gsxH("span", { className: "gsxpk-foot" },
      state ? null : o ? gsxH(Vm, { product: o, gsxFac: fac }) : gsxH("span", { className: "gsxpk-free" }, "Leave it off"),
      L ? gsxH("span", { className: "gsxpk-fit " + lv }, gsxPkFitMark(lv), L.word) : null));
}
// the little mark before a fit word: a tick, an exclamation mark or a cross
function gsxPkFitMark(lv) {
  var d = lv === "no" ? "M6 6l12 12M18 6L6 18" : lv === "check" ? "M12 6v8M12 18v.5" : "M5 12.5l4.5 4.5L19 7.5";
  return gsxH("svg", { width: 11, height: 11, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, gsxH("path", { d: d }));
}
// one line under the cards: whether the part shown fits, and why
function GsxPkWhy(props) {
  var o = props.o, v = props.v; if (!o || !v) return null;
  var fac = typeof gsxIsFacPick === "function" && gsxIsFacPick(props.def, props.b, props.slot, o.id);
  if (o.brand === "Gunsemble") return null;
  var lv = fac ? "fits" : gsxFitLevel(v), L = GSX_FIT_LV[lv];
  var why = fac ? "It comes with this firearm from the factory." : gsxFitWhy(v);
  return gsxH("p", { className: "gsxpk-why " + lv, title: why }, gsxPkFitMark(lv), gsxH("b", null, fac ? "Fits" : L.long), why ? " " + why : "");
}

function gsxPkZoneFin(b, z) { return (b.finishes && b.finishes[z.id]) || z.defaultId || z.options[0]; }
function GsxPkTile(props) {
  var s = props.s, o = props.cur, on = props.on, zones = props.zones;
  var pic = zones ? gsxH("span", { className: "gsxpk-pic sw", "aria-hidden": "true" }, zones.slice(0, 4).map(function (z) {
    var F = Nm[gsxPkZoneFin(props.b, z)]; return gsxH("i", { key: z.id, style: { background: F ? F.color : "#555" } });
  })) : gsxH(GsxPkPic, { def: props.def, b: props.b, slot: s.id, id: o ? o.id : null, front: true, label: s.label, name: o ? o.name : "" });
  var sub = zones ? zones.map(function (z) { var F = Nm[gsxPkZoneFin(props.b, z)]; return F ? F.label : ""; }).filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(", ") : o ? gsxPkShort(o) : "None";
  return gsxH("button", {
    type: "button", className: "gsxpk-tile" + (on ? " on" : ""), "aria-pressed": on, "data-pk-slot": s.id,
    onClick: function () { props.onOpen(s.id); }
  }, pic,
    gsxH("span", { className: "gsxpk-tl" },
      gsxH("span", { className: "gsxpk-sl" }, s.label),
      gsxH("span", { className: "gsxpk-sn" + (o || zones ? "" : " none") }, sub)));
}
// the colors entry: each zone of the gun with the finishes it comes in; a tap paints that zone
function GsxPkColors(props) {
  var b = props.b;
  return gsxH("div", { className: "gsxpk-zones" }, props.zones.map(function (z) {
    var cur = gsxPkZoneFin(b, z);
    return gsxH("div", { key: z.id, className: "gsxpk-zone", role: "group", "aria-label": z.label },
      gsxH("span", { className: "gsxpk-zl" }, z.label),
      gsxH("span", { className: "gsxpk-sws" }, z.options.map(function (f) {
        var F = Nm[f]; if (!F) return null;
        var on = cur === f;
        return gsxH("button", { key: f, type: "button", className: "gsxpk-swb" + (on ? " on" : ""), "aria-pressed": on, "data-pk-fin": z.id + ":" + f, title: F.label,
          onClick: function () { try { ue.getState().setFinish(z.id, f); gsxPkWake(); } catch (e) {} } },
          gsxH("i", { style: { background: F.color } }), gsxH("span", null, F.label));
      })));
  }));
}

function gsxPkIcon(size) {
  return gsxH("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
    gsxH("rect", { x: 3, y: 3, width: 7.5, height: 7.5, rx: 1.5 }), gsxH("rect", { x: 13.5, y: 3, width: 7.5, height: 7.5, rx: 1.5 }),
    gsxH("rect", { x: 3, y: 13.5, width: 7.5, height: 7.5, rx: 1.5 }), gsxH("path", { d: "M17.25 14v6.5M14 17.25h6.5" }));
}

// ---------- filter chips: by kind where a slot holds more than one (red dots, prisms, LPVOs; muzzle devices or
// suppressors), else by maker on a long list; each with its count
var GSX_PK_KINDS = {
  "optic.reddot": "Red dots", "optic.holographic": "Holographic", "optic.prism": "Prisms", "optic.lpvo": "LPVOs", "optic.scope": "Scopes",
  "optic.magnifier": "Magnifiers", "optic.mount": "Mounts", "optic.plate": "Plates", "muzzle.device": "Muzzle devices", "muzzle.suppressor": "Suppressors",
  "muzzle.choke": "Chokes", "light.rifle": "Lights", "light.pistol": "Lights", "sight.iron": "Iron sights", "grip.fore": "Foregrips", "grip.rear": "Grips"
};
function gsxPkKind(o) {
  var c = (o && o.category) || "";
  if (GSX_PK_KINDS[c]) return GSX_PK_KINDS[c];
  var t = c.split(".").pop() || "Other";
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function gsxPkChips(list) {
  var by = function (f) { var m = new Map(); list.forEach(function (x) { var k = f(x.p); m.set(k, (m.get(k) || 0) + 1); }); return m; };
  var kinds = by(function (o) { return "k:" + gsxPkKind(o); });
  if (kinds.size > 1) return Array.from(kinds.entries());
  if (list.length < 8) return [];
  var makers = Array.from(by(function (o) { return "b:" + (o.brand || "Other"); }).entries()).sort(function (a, b) { return b[1] - a[1]; });
  if (makers.length < 2) return [];
  return makers.slice(0, 6);
}
// a maker's short name for its filter button
var GSX_PK_SHORT = { "Bravo Company Manufacturing": "BCM", "Geissele Automatics": "Geissele", "Midwest Industries": "Midwest", "Thunder Beast Arms": "Thunder Beast",
  "Smith & Wesson": "S&W", "Sig Sauer": "SIG", "SIG SAUER": "SIG", "Springfield Armory": "Springfield", "Heckler & Koch": "HK", "Daniel Defense": "Daniel Defense", "Primary Weapons Systems": "PWS",
  "Radian Weapons": "Radian", "Cloud Defensive": "Cloud", "Crimson Trace": "Crimson Trace", "Silencer Central": "Silencer Central", "Griffin Armament": "Griffin", "Strike Industries": "Strike" };
function gsxPkChipName(n) { return GSX_PK_SHORT[n] || (n.length > 18 ? n.split(" ")[0] : n); }
function gsxPkChipOk(o, chip) {
  if (!chip) return true;
  return chip.charAt(0) === "k" ? "k:" + gsxPkKind(o) === chip : "b:" + (o.brand || "Other") === chip;
}
// Dominic (12-28): "make the tabs and all the stuff you need to click on more user friendly and organized". One way to
// change parts: the builder's part tabs (the desktop bar, the phone's "Choose what to change" cards) open this picker on
// that group, instead of a second, list-style drawer. A group with nothing to choose here keeps the builder's drawer.
function gsxPkGroup(gid) {
  try {
    var st = ue.getState(); if (!st.def || !st.build || !gid || gid === "firearm") return false;
    var hid = ch.getState ? ch.getState().products : null, rows = gsxPkSlots(st.def, st.build, hid), want = gid === "finish" ? "colors" : gid;
    var r = rows.find(function (x) { return x.g === want; }); if (!r) return false;
    gsxPkSet({ open: true, slot: r.s.id });
    return true;
  } catch (e) { return false; }
}
// the part the camera moves to for a slot: its own part, else the part it fits on
var GSX_PK_NEAR = [
  [/optic|magnifier|sights|opticPlate|scopeBase|rings/i, ["upper-receiver", "receiver", "slide", "frame", "action", "barrel"]],
  [/foregrip|light|laser|bipod|railCovers|handguard|forend/i, ["handguard", "forend", "fore-end", "barrel", "frame"]],
  [/muzzle|suppress|choke|comp/i, ["muzzle", "barrel"]],
  [/stock|sling|endPlate|butt|cheek|recoil/i, ["stock", "buffer-tube", "receiver", "lower-receiver"]],
  [/grip|trigger|safety|magazine|mag/i, ["lower-receiver", "frame", "receiver"]]
];
function gsxPkNear(slotId) {
  try {
    var k = cOe(slotId);
    if (k) return k;
    var parts = (ue.getState().assembly || {}).parts || [];
    for (var i = 0; i < GSX_PK_NEAR.length; i++) {
      if (!GSX_PK_NEAR[i][0].test(slotId)) continue;
      for (var j = 0; j < GSX_PK_NEAR[i][1].length; j++) {
        var want = GSX_PK_NEAR[i][1][j], hit = parts.find(function (p) { return p.key === want; });
        if (hit) return hit.key;
      }
    }
  } catch (e) {}
  return null;
}
// a closer look at the slot's place on the gun, like a gunsmith bench; the whole gun again when the picker closes
function gsxPkLook(slotId) {
  var k = gsxPkNear(slotId);
  if (!k) { try { tr.fit(); } catch (e) {} return; }
  try { ue.setState(function (o) { return { focus: { key: k, n: ((o.focus && o.focus.n) || 0) + 1 } }; }); gsxPkWake(); } catch (e) {}
}

// ---------- the picker on the stage
function GsxPk(props) {
  var R = gsxR(), phone = props.layout === "phone";
  var ui = gsxPkUseUi();
  var def = ue(function (s) { return s.def; }), build = ue(function (s) { return s.build; });
  var hidden = ch().products;
  var _h = R.useState(null), hov = _h[0], setHov = _h[1];
  var _q = R.useState(""), q = _q[0], setQ = _q[1];
  var _c = R.useState(null), chip = _c[0], setChip = _c[1];
  var _w = R.useState(null), why = _w[0], setWhy = _w[1];   // a part that won't fit, tapped to see why
  var rows = R.useMemo(function () { return def && build ? gsxPkSlots(def, build, hidden) : []; }, [def, build, hidden]);
  var cur = ui.slot && rows.find(function (r) { return r.s.id === ui.slot; }) || null;
  if (!cur && rows.length) cur = rows.find(function (r) { return r.g === "optics" || r.g === "accessories"; }) || rows[0];
  var rowRef = R.useRef(null);
  // keep the gun clear of the panels: the camera frames it in the room left over
  R.useEffect(function () {
    if (!ui.open) return;
    var prev = Object.assign({}, tr.insets);
    var place = function () {
      var host = document.querySelector("[data-gsxpk-host]"), box = document.querySelector("[data-gsxpk-box]"), rail = document.querySelector("[data-gsxpk-rail]");
      if (!host || !box) return;
      var H = host.getBoundingClientRect(), B = box.getBoundingClientRect(), L = rail ? rail.getBoundingClientRect() : null;
      var ins = { bottom: Math.max(0, Math.round(H.bottom - B.top + 8)) };
      if (L && !phone) ins.left = Math.max(0, Math.round(L.right - H.left + 8));
      tr.setInsets(ins);
      // a 3D model's credit line (its licence asks for one) sits just above the box instead of under it
      document.documentElement.style.setProperty("--gsxpk-cr", Math.max(6, Math.round(window.innerHeight - B.top + 6)) + "px");
    };
    var t = setTimeout(place, 30), ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(place) : null;
    var box = document.querySelector("[data-gsxpk-box]"); if (ro && box) ro.observe(box);
    window.addEventListener("resize", place);
    var esc = function (e) { if (e.key === "Escape" && !(e.target && e.target.tagName === "INPUT" && e.target.value)) gsxPkSet({ open: false }); };
    window.addEventListener("keydown", esc);
    document.documentElement.setAttribute("data-gsxpk", phone ? "phone" : "desk");
    try { if (phone) Ze.setState({ phoneSheet: null }); else Ze.getState().setDrawer(null); } catch (e) {}
    // the pins on each part's mount point, as the reel shows them on the close-up; a tap opens that part here
    var hadPins = !!ue.getState().markers;
    if (!hadPins) ue.setState({ markers: true });
    // a tap on a part of the gun, or on its pin, opens that part's slot here (as in the reel: tap the part, its
    // choices show under the gun) instead of the builder's own drawer
    var un = ue.subscribe(function (s2, p2) {
      try {
        var hit = null;
        if (s2.selected && s2.selected !== p2.selected) {
          var pp = ((s2.assembly && s2.assembly.parts) || []).find(function (x) { return x.key === s2.selected; });
          hit = pp && pp.slot;
        }
        if (s2.openSlot && s2.openSlot !== p2.openSlot) hit = s2.openSlot;   // a tap on a slot's pin
        if (!hit || !gsxPkUi.open) return;
        setTimeout(function () {
          try {
            var u = ue.getState(); if (u.selected) u.select(null); if (u.openSlot) u.setOpenSlot(null);
            var d = Ze.getState(); if (d.drawer) d.setDrawer(null);
          } catch (e) {}
        }, 0);
        gsxPkSet({ slot: hit });
      } catch (e) {}
    });
    return function () {
      un();
      if (!hadPins) ue.setState({ markers: false });
      clearTimeout(t); if (ro) ro.disconnect(); window.removeEventListener("resize", place); window.removeEventListener("keydown", esc);
      document.documentElement.removeAttribute("data-gsxpk");
      document.documentElement.style.removeProperty("--gsxpk-cr");
      tr.setInsets(prev);
      try { tr.fit(); } catch (e) {}
    };
  }, [ui.open, phone]);
  // a new slot: the camera moves to it, its cards start from the first, filters clear
  R.useEffect(function () {
    if (!ui.open || !cur) return;
    var t = setTimeout(function () { gsxPkLook(cur.s.id); }, 60);
    var row = rowRef.current;
    if (row) {
      row.scrollLeft = 0;
      // the part on the gun in view (the order of the cards never changes, so a pick doesn't move them)
      var on = row.querySelector(".gsxpk-card.on");
      if (on && on.offsetLeft + on.offsetWidth > row.clientWidth) row.scrollLeft = Math.max(0, on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2);
    }
    // the slot's tile in view in the rail (a tab may open a group far down the list) or in the phone's slot row
    var tiles = document.querySelector(phone ? ".gsxpk-slots" : "[data-gsxpk-rail] .gsxpk-tiles"), tile = tiles && tiles.querySelector(".gsxpk-tile.on");
    if (tile) {
      var T = tiles.getBoundingClientRect(), E = tile.getBoundingClientRect();
      if (phone) { if (E.left < T.left || E.right > T.right) tiles.scrollLeft += E.left - T.left - 14; }
      else if (E.top < T.top || E.bottom > T.bottom) tiles.scrollTop += E.top - T.top - 40;
    }
    setHov(null); setQ(""); setChip(null); setWhy(null);
    return function () { clearTimeout(t); };
  }, [ui.open, cur && cur.s.id]);
  gsxPkCss();
  if (!def || !build || !rows.length) return null;
  if (!ui.open) return null;   // the part tabs open it (gsxPkGroup), and so does the home page's "Customize every part"
  var picks = build.picks, slot = cur.s, curId = cur.zones ? null : picks[slot.id];
  var fitted = cur.o.find(function (x) { return x.p.id === curId; }) || null;
  var pick = function (id) { gsxPkFit(slot.id, id); };
  var show = hov !== null && hov !== undefined ? hov : why || (fitted ? fitted.p : null);
  var noFit = cur.no || [], wontOn = chip === "x:no" && noFit.length > 0;
  var noun = gsxPkNoun(def), chips = gsxPkChips(cur.o), qq = q.trim().toLowerCase();
  var list = (wontOn ? noFit : cur.o).filter(function (x) { return (wontOn || gsxPkChipOk(x.p, chip)) && (!qq || (gsxPkName(x.p) + " " + (x.p.category || "")).toLowerCase().indexOf(qq) >= 0); });
  var showX = show ? cur.o.concat(noFit).find(function (x) { return x.p.id === show.id; }) || null : null;
  var cards = [];
  if (slot.optional && !qq && !chip) cards.push(gsxH(GsxPkCard, { key: "none", x: null, on: !curId, def: def, b: build, slot: slot.id, onPick: pick, onHover: phone ? null : setHov, slotLabel: slot.label }));
  list.forEach(function (x, i) {
    cards.push(gsxH(GsxPkCard, { key: x.p.id, x: x, on: x.p.id === curId, def: def, b: build, slot: slot.id, onPick: function (id) { setWhy(null); pick(id); }, onWhy: setWhy, onHover: phone ? null : setHov, front: i < 8, slotLabel: slot.label }));
  });
  if (!list.length) cards.push(gsxH("p", { key: "nil", className: "gsxpk-nomatch" }, "Nothing here matches \u201c" + q.trim() + "\u201d."));
  var tiles = [], lastG = null;
  rows.forEach(function (r) {
    if (phone && cur.g && r.g !== cur.g) return;   // a phone shows one group's slots, as its group card named them
    if (!phone && r.g !== lastG) {
      lastG = r.g;
      var gl = GSX_PK_GROUPS.find(function (g) { return g[0] === r.g; });
      tiles.push(gsxH("span", { key: "g-" + r.g, className: "gsxpk-gh" }, gl ? gl[1] : "Other parts"));
    }
    var co = r.o.find(function (x) { return x.p.id === picks[r.s.id]; });
    tiles.push(gsxH(GsxPkTile, { key: r.s.id, s: r.s, cur: co ? co.p : null, zones: r.zones || null, on: r.s.id === slot.id, def: def, b: build, onOpen: function (id) { gsxPkSet({ slot: id }); } }));
  });
  var done = gsxH("button", { type: "button", className: "gsxpk-done", "data-testid": "pk-done", onClick: function () { gsxPkSet({ open: false }); } }, phone ? "Done" : gsxIcon("x", 16), phone ? null : gsxH("span", { className: "sr" }, "Close the picker"));
  var back = phone ? gsxH("button", { type: "button", className: "gsxpk-back", "data-testid": "pk-back", "aria-label": "All parts",
    onClick: function () { gsxPkSet({ open: false }); try { Ze.setState({ drawer: null, optionDetails: null }); Ze.getState().setPhoneSheet("categories"); } catch (e) {} } },
    gsxH("svg", { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, gsxH("path", { d: "M15 5l-7 7 7 7" })), "Parts") : null;
  var head = gsxH("div", { className: "gsxpk-head" }, back,
    gsxH("h2", { className: "gsxpk-title" }, slot.label),
    phone ? null : gsxH("label", { className: "gsxpk-find" }, gsxH("svg", { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", "aria-hidden": "true" }, gsxH("circle", { cx: 11, cy: 11, r: 7 }), gsxH("path", { d: "M20 20l-3.5-3.5" })),
      gsxH("input", { type: "search", value: q, placeholder: "Search " + slot.label.toLowerCase(), "aria-label": "Search the " + slot.label.toLowerCase() + " choices", onChange: function (e) { setQ(e.target.value); } })),
    gsxH("span", { className: "gsxpk-count" }, cur.o.length + (cur.o.length === 1 ? " choice" : " choices") + " for this " + noun +
      (noFit.length ? " \u00b7 " + noFit.length + " won\u2019t fit" : "")),
    done);
  // the filter buttons: all, by kind or maker, and last the parts that won't fit as built (shown with the reason)
  var chipList = [["", "All", cur.o.length]].concat(chips.map(function (c) { return [c[0], c[0].slice(2), c[1]]; }));
  if (noFit.length) chipList.push(["x:no", "Won\u2019t fit", noFit.length]);
  var chipRow = chips.length || noFit.length ? gsxH("div", { className: "gsxpk-chips", role: "group", "aria-label": "Show" },
    chipList.map(function (c) {
      var on = (chip || "") === c[0];
      return gsxH("button", { key: c[0] || "all", type: "button", className: "gsxpk-chip" + (on ? " on" : "") + (c[0] === "x:no" ? " no" : ""), "aria-pressed": on, onClick: function () { setChip(c[0] || null); setWhy(null); if (rowRef.current) rowRef.current.scrollLeft = 0; } },
        c[0] === "x:no" ? c[1] : gsxPkChipName(c[1]), gsxH("b", null, c[2]));
    })) : null;
  var whyLine = gsxH(GsxPkWhy, { o: show, v: showX ? showX.v : null, def: def, b: build, slot: slot.id });
  var about = show ? gsxH("p", { className: "gsxpk-about" }, gsxH("b", null, gsxPkName(show)), show.blurb ? " " + show.blurb : "") :
    gsxH("p", { className: "gsxpk-about" }, slot.hint || (slot.optional ? "Nothing is fitted here. Tap a part to fit it." : ""));
  var box = cur.zones ? gsxH("section", { className: "gsxpk-box", "data-gsxpk-box": "", "aria-label": "Colors" },
    gsxH("div", { className: "gsxpk-head" }, gsxH("h2", { className: "gsxpk-title" }, "Colors"),
      gsxH("span", { className: "gsxpk-count" }, "The finishes each part of this " + noun + " is made in. Every picture shows the colors on the build."), done),
    gsxH(GsxPkColors, { b: build, zones: cur.zones })) :
    gsxH("section", { className: "gsxpk-box", "data-gsxpk-box": "", "aria-label": slot.label + " choices" },
    head, chipRow, gsxH("div", { className: "gsxpk-row", ref: rowRef, onWheel: gsxPkWheel }, cards), phone ? null : about, whyLine);
  if (phone) {
    return gsxH("div", { className: "gsxpk ph", "data-gsxpk-host": "" },
      gsxH("div", { className: "gsxpk-sheet" }, box,
        gsxH("nav", { className: "gsxpk-slots", "aria-label": "Parts to customize" }, tiles)));
  }
  return gsxH("div", { className: "gsxpk", "data-gsxpk-host": "" },
    gsxH("nav", { className: "gsxpk-rail", "data-gsxpk-rail": "", "aria-label": "Parts to customize" },
      gsxH("div", { className: "gsxpk-rh" }, gsxPkIcon(15), gsxH("span", null, "Customize"),
        gsxH("button", { type: "button", className: "gsxpk-x", onClick: function () { gsxPkSet({ open: false }); }, "aria-label": "Close the picker" }, gsxIcon("x", 14))),
      gsxH("div", { className: "gsxpk-tiles" }, tiles)),
    box);
}
function gsxPkWheel(e) {
  var el = e.currentTarget;
  if (!el || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || el.scrollWidth <= el.clientWidth) return;
  el.scrollLeft += e.deltaY;
}
// fits a part the way the builder's lists do (setPick runs the fit rules), without opening the side drawer that a
// selected part opens
function gsxPkFit(slotId, id) {
  try {
    ue.getState().setPick(slotId, id);
    if (ue.getState().selected) ue.getState().select(null);
    var d = Ze.getState(); if (d.drawer) d.setDrawer(null);
    gsxPkWake();
  } catch (e) { gsxRErr("gsxPkFit", e); }
}
// mounted by the hook in the stage (t6): every builder layout
function gsxPkStage(layout, variant) {
  try { return gsxH(GsxPk, { layout: layout, variant: variant }); } catch (e) { gsxRErr("gsxPkStage", e); return null; }
}
try {
  if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxPk = { C: gsxPkC, Q: gsxPkQ, ui: function () { return gsxPkUi; }, set: gsxPkSet, pic: gsxPkPic, slots: gsxPkSlots, opts: gsxPkOpts, K: GSX_PK, feat: function () { return typeof GSX_FEAT === "undefined" ? [] : GSX_FEAT.map(function (f) { return { id: f.id, tab: f.tab, plat: f.plat, code: gsxFeatCode(f) }; }); } };
} catch (e) {}

var GSX_PK_CSS = [
  "background:color-mix(in oklab,var(--color-ink-850) 90%,transparent);color:var(--color-fog-50);font:600 14px/1 var(--font-saira,'Saira'),system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;box-shadow:0 6px 22px #0007;backdrop-filter:blur(8px)}",
  ".gsxpk{position:absolute;inset:0;z-index:25;pointer-events:none;font-family:var(--font-inter,'Inter'),system-ui,sans-serif}",
  ".gsxpk-rail{pointer-events:auto;position:absolute;left:14px;top:calc(var(--gs-top-clear,72px) + 8px);bottom:14px;width:236px;display:flex;flex-direction:column;border-radius:14px;",
  "background:color-mix(in oklab,var(--color-ink-850) 92%,transparent);border:1px solid #ffffff14;box-shadow:0 10px 30px #0008;backdrop-filter:blur(10px);overflow:hidden}",
  ".gsxpk-rh{display:flex;align-items:center;gap:8px;padding:11px 10px 9px 14px;font:600 13px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--color-fog-50);border-bottom:1px solid #ffffff10}",
  ".gsxpk-rh svg{color:var(--color-accent)}.gsxpk-rh span{flex:1}",
  ".gsxpk-x{display:grid;place-items:center;width:30px;height:30px;border-radius:8px;border:0;background:transparent;color:var(--color-fog-300);cursor:pointer}.gsxpk-x:hover{background:#ffffff12;color:#fff}",
  ".gsxpk-tiles{overflow-y:auto;padding:4px 8px 10px;scrollbar-width:thin}",
  ".gsxpk-gh{display:block;padding:10px 6px 5px;font:600 10.5px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--color-fog-500)}",
  ".gsxpk-tile{display:flex;align-items:center;gap:10px;width:100%;padding:5px 8px 5px 5px;margin:2px 0;border-radius:10px;border:1px solid transparent;background:transparent;color:inherit;text-align:left;cursor:pointer}",
  ".gsxpk-tile:hover{background:#ffffff0a}.gsxpk-tile.on{background:color-mix(in oklab,var(--color-accent) 14%,transparent);border-color:color-mix(in oklab,var(--color-accent) 60%,transparent)}",
  ".gsxpk-tile .gsxpk-pic{width:72px;height:45px;flex:none;border-radius:7px}",
  ".gsxpk-tl{display:flex;flex-direction:column;gap:3px;min-width:0}",
  ".gsxpk-sl{font:600 10.5px/1.1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.13em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxpk-tile.on .gsxpk-sl{color:var(--color-accent)}",
  ".gsxpk-sn{font-size:13px;line-height:1.2;color:var(--color-fog-50);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:130px}.gsxpk-sn.none{color:var(--color-fog-500)}",
  ".gsxpk-pic{position:relative;display:block;overflow:hidden;background:radial-gradient(120% 95% at 50% 38%,#34414e 0%,#19202a 72%,#131920 100%)}",
  ".gsxpk-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 7px #0009)}",
  ".gsxpk-pic.wait::after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,#ffffff12 50%,transparent 70%);background-size:220% 100%;animation:gsxpkw 1.3s linear infinite}",
  "@keyframes gsxpkw{from{background-position:120% 0}to{background-position:-120% 0}}",
  "@media (prefers-reduced-motion:reduce){.gsxpk-pic.wait::after{animation:none}}",
  ".gsxpk-empty{position:absolute;inset:22% 34%;border:1.5px dashed #ffffff38;border-radius:6px}",
  ".gsxpk-inside{position:absolute;inset:0;display:grid;place-items:center;padding:4px;font:600 9.5px/1.15 var(--font-saira,'Saira'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--color-fog-500);text-align:center}",
  ".gsxpk-box{pointer-events:auto;position:absolute;left:264px;right:14px;bottom:14px;border-radius:14px;padding:12px 14px 12px;",
  "background:color-mix(in oklab,var(--color-ink-850) 93%,transparent);border:1px solid #ffffff14;box-shadow:0 10px 30px #0009;backdrop-filter:blur(10px)}",
  ".gsxpk-head{display:flex;align-items:center;gap:14px;margin:0 2px 10px}",
  ".gsxpk-title{margin:0;font:700 22px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.01em;color:#fff;padding-right:14px;border-right:1px solid #ffffff22}",
  ".gsxpk-find{display:flex;align-items:center;gap:8px;width:min(340px,32%);height:34px;padding:0 10px;border-radius:8px;background:#0006;border:1px solid #ffffff1a;color:var(--color-fog-400)}",
  ".gsxpk-find:focus-within{border-color:var(--color-accent)}",
  ".gsxpk-find input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:#fff;font:14px var(--font-inter,'Inter'),sans-serif}",
  ".gsxpk-chips{display:flex;gap:4px 18px;flex-wrap:wrap;margin:0 2px 8px}",
  ".gsxpk-chip{flex:none;white-space:nowrap;display:inline-flex;align-items:baseline;gap:7px;padding:5px 2px 6px;border:0;border-bottom:2px solid transparent;background:none;color:var(--color-fog-400);cursor:pointer;",
  "font:500 12px/1 var(--font-jetbrains,'JetBrains Mono'),ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase}",
  ".gsxpk-chip b{font-weight:700;color:var(--color-fog-300)}.gsxpk-chip:hover{color:#fff}",
  ".gsxpk-chip.on{color:#fff;border-bottom-color:var(--color-accent)}.gsxpk-chip.on b{color:var(--color-accent)}",
  ".gsxpk-nomatch{margin:18px 6px;color:var(--color-fog-400);font-size:13px}",
  ".gsxpk-count{flex:1;font-size:12.5px;color:var(--color-fog-400)}",
  ".gsxpk-done{align-self:center;display:inline-grid;place-items:center;min-width:34px;height:34px;padding:0 12px;border-radius:9px;border:1px solid #ffffff1c;background:#ffffff0d;color:var(--color-fog-100);font:600 13px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}",
  ".gsxpk-back{align-self:center;display:inline-flex;align-items:center;gap:1px;min-height:34px;margin:0 2px 0 -6px;padding:0 6px 0 0;border:0;background:none;color:var(--color-accent);font:600 14px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.04em;cursor:pointer}",
  ".gsxpk-done:hover{background:#ffffff1a;color:#fff}.gsxpk .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}",
  ".gsxpk-row{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 6px;scroll-snap-type:x proximity;scrollbar-width:thin;overscroll-behavior-x:contain}",
  ".gsxpk-card{position:relative;flex:none;width:176px;display:flex;flex-direction:column;align-items:stretch;gap:2px;padding:4px 4px 8px;border-radius:11px;border:1px solid transparent;",
  "background:transparent;color:inherit;text-align:center;cursor:pointer;scroll-snap-align:start;transition:border-color .12s,background-color .12s}",
  ".gsxpk-card .gsxpk-pic{background:none}.gsxpk-card .gsxpk-pic.none,.gsxpk-card .gsxpk-pic.wait{background:#ffffff08}",
  ".gsxpk-card:hover{border-color:#ffffff33;background:#ffffff0c}.gsxpk-card.on{border-color:color-mix(in oklab,var(--color-accent) 75%,transparent);background:color-mix(in oklab,var(--color-accent) 11%,transparent)}",
  ".gsxpk-card:focus-visible,.gsxpk-tile:focus-visible,.gsxpk-go:focus-visible{outline:2px solid var(--color-accent);outline-offset:2px}",
  ".gsxpk-card.nil{width:128px}.gsxpk.ph .gsxpk-card.nil{width:104px}",
  ".gsxpk-frame{position:relative;display:block;margin-bottom:6px}.gsxpk-card .gsxpk-pic{width:100%;aspect-ratio:176/110;border-radius:8px}",
  ".gsxpk-c{position:absolute;width:12px;height:12px;border:0 solid var(--color-accent);opacity:0;transition:opacity .12s}",
  ".gsxpk-card.on .gsxpk-c{opacity:1}.gsxpk-c.tl{left:5px;top:5px;border-left-width:2px;border-top-width:2px}.gsxpk-c.tr{right:5px;top:5px;border-right-width:2px;border-top-width:2px}",
  ".gsxpk-c.bl{left:5px;bottom:5px;border-left-width:2px;border-bottom-width:2px}.gsxpk-c.br{right:5px;bottom:5px;border-right-width:2px;border-bottom-width:2px}",
  ".gsxpk-on{position:absolute;left:12px;top:11px;padding:3px 6px;border-radius:5px;background:var(--color-accent);color:var(--color-accent-ink);font:700 9.5px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.12em;text-transform:uppercase}",
  ".gsxpk-brand{padding:0 6px;font:600 10.5px/1.2 var(--font-saira,'Saira'),sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--color-fog-400);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".gsxpk-name{padding:0 6px;font-size:13.5px;line-height:1.25;color:var(--color-fog-50);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.5em}",
  ".gsxpk-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 8px;padding:4px 6px 0;min-height:20px}.gsxpk-free{font-size:12px;color:var(--color-fog-500)}",
  ".gsxpk-fit{display:inline-flex;align-items:center;gap:3px;font:600 10px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}",
  ".gsxpk-fit.fits,.gsxpk-why.fits b,.gsxpk-why.fits svg{color:var(--color-ok)}.gsxpk-fit.should,.gsxpk-why.should b,.gsxpk-why.should svg{color:#6cc7c0}",
  ".gsxpk-fit.check,.gsxpk-why.check b,.gsxpk-why.check svg{color:var(--color-warn)}.gsxpk-fit.no,.gsxpk-why.no b,.gsxpk-why.no svg{color:var(--color-bad)}",
  ".gsxpk-card.no{cursor:help}.gsxpk-card.no .gsxpk-frame{opacity:.42;filter:grayscale(.7)}.gsxpk-card.no .gsxpk-name{color:var(--color-fog-300)}",
  ".gsxpk-chip.no{color:#f19a9a}.gsxpk-chip.no b{color:#f19a9a}.gsxpk-chip.no.on{color:#fff;border-bottom-color:var(--color-bad)}.gsxpk-chip.no.on b{color:var(--color-bad)}",
  ".gsxpk-why{margin:3px 2px 0;font-size:12.5px;line-height:1.4;color:var(--color-fog-400);display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}",
  ".gsxpk-why svg{display:inline-block;vertical-align:-1px;margin-right:5px}.gsxpk-why b{font-weight:600;margin-right:3px}",
  ".gsxpk.ph .gsxpk-why{margin:0 14px 6px;-webkit-line-clamp:2;font-size:12px}",
  ".gsxpk-about{margin:8px 2px 0;font-size:13px;line-height:1.45;color:var(--color-fog-300);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.9em}",
  ".gsxpk-about b{color:#fff;font-weight:600;margin-right:2px}",
  "html[data-gsxpk=desk] .gsx-credit{bottom:var(--gsxpk-cr,330px);left:calc(50% + 125px);padding:2px 9px;border-radius:7px;background:#0a0d11b3}",
  ".gsxpk-pic.sw{display:flex;align-items:center;justify-content:center;gap:0}.gsxpk-pic.sw i{width:22px;height:22px;border-radius:50%;margin-left:-6px;border:2px solid #1b222b;box-shadow:inset 0 1px 2px #ffffff30}",
  ".gsxpk-zones{display:flex;flex-direction:column;gap:10px;padding:2px 2px 6px;max-height:190px;overflow-y:auto}",
  ".gsxpk-zone{display:flex;align-items:center;gap:14px}.gsxpk-zl{flex:none;width:120px;font:600 11px/1.2 var(--font-saira,'Saira'),sans-serif;letter-spacing:.13em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxpk-sws{display:flex;flex-wrap:wrap;gap:6px}",
  ".gsxpk-swb{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 11px 0 6px;border-radius:999px;border:1px solid #ffffff1c;background:#ffffff08;color:var(--color-fog-100);font-size:12.5px;cursor:pointer}",
  ".gsxpk-swb i{width:22px;height:22px;border-radius:50%;box-shadow:inset 0 1px 2px #ffffff38,0 0 0 1px #0006}.gsxpk-swb:hover{border-color:#ffffff40}",
  ".gsxpk-swb.on{border-color:var(--color-accent);background:color-mix(in oklab,var(--color-accent) 14%,transparent);color:#fff}",
  ".gsxpk.ph .gsxpk-zones{padding:0 14px 8px;max-height:210px}.gsxpk.ph .gsxpk-zone{flex-direction:column;align-items:flex-start;gap:6px}.gsxpk.ph .gsxpk-zl{width:auto}",
  // phone: one sheet over the bottom of the screen, the cards over the slot row
  ".gsxpk.ph{z-index:40}",
  ".gsxpk-sheet{pointer-events:auto;position:absolute;left:0;right:0;bottom:0;padding:10px 0 calc(8px + env(safe-area-inset-bottom));border-radius:18px 18px 0 0;",
  "background:color-mix(in oklab,var(--color-ink-900) 96%,transparent);border-top:1px solid #ffffff18;box-shadow:0 -10px 30px #0009}",
  ".gsxpk.ph .gsxpk-box{position:static;padding:0;border:0;background:none;box-shadow:none;backdrop-filter:none;border-radius:0}",
  ".gsxpk.ph .gsxpk-head{margin:0 14px 6px}.gsxpk.ph .gsxpk-title{font-size:18px;border:0;padding:0}.gsxpk.ph .gsxpk-count{text-align:right}.gsxpk.ph .gsxpk-chips{margin:0 14px 6px;gap:2px 14px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.gsxpk.ph .gsxpk-row{padding:2px 14px 8px;gap:8px;scroll-padding:0 14px}",
  ".gsxpk.ph .gsxpk-card{width:142px}.gsxpk.ph .gsxpk-name{font-size:13px}",
  ".gsxpk-slots{display:flex;gap:6px;overflow-x:auto;padding:8px 14px 2px;border-top:1px solid #ffffff10;scrollbar-width:none;scroll-padding:0 14px}",
  ".gsxpk-slots .gsxpk-tile{flex:none;flex-direction:column;align-items:stretch;gap:4px;width:88px;padding:4px 4px 6px;margin:0}",
  ".gsxpk-slots .gsxpk-tile .gsxpk-pic{width:100%;height:50px}",
  ".gsxpk-slots .gsxpk-sl{font-size:9.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gsxpk-slots .gsxpk-sn{font-size:11.5px;max-width:78px}",
  // the builder's own bar and the chat tab step aside while the picker is open
  "html[data-gsxpk=desk] [data-gsx-pkhide]{visibility:hidden}",
  "html[data-gsxpk] .gs-chat-tab{display:none}",
  "html[data-gsxpk] .gsx-lbl-cap,html[data-gsxpk=phone] [data-tour=zoom]{visibility:hidden}"
].join("\n");
function gsxPkCss() {
  if (typeof document === "undefined" || document.getElementById("gsxpk-style")) return;
  var s = document.createElement("style"); s.id = "gsxpk-style"; s.textContent = GSX_PK_CSS; document.head.appendChild(s);
}
