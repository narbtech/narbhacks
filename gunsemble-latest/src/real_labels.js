// ---------------------------------------------------------------------------------------------------------------
// Part labels for the broken-down view (2026-12-20). Dominic's reference is a reel that breaks an AR-15 down and
// labels every part in two columns beside it: a small category over a bold name, a hairline leader to a dot on
// the part (project files: gunsemble/ref-reels/reelC-*). This does the same for any firearm and any camera, laid
// out live, and adds what the reel does not have: a caption that says what the part does, a walk-through that
// steps from part to part, and labels that answer the pointer.
//
// It runs from two places. In the configurator the overlay's gsxTags hands over while the gun is apart; on the
// landing page there is no overlay, so the scene's frame hook calls gsxLbBare. Hooks: end of src/hooks.py.
// Names: gsxLb*. Nothing here changes the model, the build or the camera's own controls.
// ---------------------------------------------------------------------------------------------------------------
var GSX_LB = {
  onAt: 0.9, offAt: 0.84,   // explode amounts where the labels come and go
  step: 4600,               // walk-through: time on each part, ms
  stagger: 60, draw: 460, fade: 170
};
var gsxLbS = {
  box: null, host: null, cv: null, list: null, cap: null, fl: null,
  recs: [], parts: null, def: null, featFor: "", shown: [], gone: [],
  on: false, tOn: 0, tOff: -1, g: 0, ctx: null, dead: false, err: "",
  M: null, msig: "", lsig: "", rsig: "", camSig: "", moveT: 0, lastT: 0, fresh: false, relay: false,
  ti: 0, auto: true, userPaused: false, stepT: 0, timer: 0, hoverKey: null, active: null, capFor: null, capCat: null,
  skip: false, v3: null, accent: [46, 155, 255], bareCanvas: null, bareHost: null, spinView: false, pulseT: 0, flAt: null
};
try {
  // The landing page opens broken down and puts itself together on the first visit of a session (real_home.js).
  // The labels stay out of that opening move: they wait until the gun has been together once.
  gsxLbS.skip = typeof window !== "undefined" && window.sessionStorage.getItem("gunsemble:home-assembled") !== "1";
} catch (e) {}

function gsxLbReduce() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function gsxLbCoarse() { try { return !!(window.matchMedia && window.matchMedia("(pointer:coarse)").matches); } catch (e) { return false; } }
function gsxLbClamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function gsxLbEase(t) { t = gsxLbClamp(t, 0, 1); return 1 - (1 - t) * (1 - t) * (1 - t); }
function gsxLbSmooth(t) { t = gsxLbClamp(t, 0, 1); return t * t * (3 - 2 * t); }

var GSX_LB_CSS = [
  ".gsx-lbx{position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden;font-family:var(--font-display);--lb-acc:var(--color-accent,#2e9bff)}",
  ".gsx-lbx canvas{position:absolute;left:0;top:0;pointer-events:none}",
  ".gsx-lb-live [data-keep-tags-clear]{visibility:hidden}",
  ".gsx-lb{position:absolute;left:0;top:0;margin:0;padding:3px 0;border:0;background:none;text-align:left;cursor:pointer;pointer-events:auto;opacity:0;visibility:hidden;will-change:transform,opacity;max-width:var(--lb-w,220px);-webkit-tap-highlight-color:transparent;outline:none;user-select:none;-webkit-user-select:none}",
  ".gsx-lb[data-side=l]{text-align:right}",
  ".gsx-lb-k{display:flex;align-items:baseline;gap:.8em;font:500 var(--lb-k,10px)/1.15 var(--font-mono);letter-spacing:.17em;text-transform:uppercase;color:var(--color-fog-400,#8a97a8);white-space:nowrap}",
  ".gsx-lb[data-side=l] .gsx-lb-k{justify-content:flex-end}",
  ".gsx-lb[data-side=t]{text-align:center}",
  ".gsx-lb[data-side=t] .gsx-lb-k{justify-content:center}",
  ".gsx-lb-k b{font-weight:inherit;min-width:0;overflow:hidden;text-overflow:ellipsis}",
  ".gsx-lb-k i{flex:none;font-style:normal;color:var(--color-fog-500,#6a7687);letter-spacing:.08em}",
  ".gsx-lb-n{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-top:2px;font:600 var(--lb-n,15px)/1.16 'Saira Condensed',var(--font-display);letter-spacing:.05em;text-transform:uppercase;text-wrap:balance;color:var(--color-fog-100,#e6ebf2);text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 14px rgba(0,0,0,.6)}",
  ".gsx-lb:hover .gsx-lb-n,.gsx-lb[data-on] .gsx-lb-n{color:#fff}",
  // (the label's colours switch at once, with no fade: on a slow device a fade trails behind the caption)
  ".gsx-lb[data-on] .gsx-lb-k,.gsx-lb[data-on] .gsx-lb-k i{color:var(--lb-acc)}",
  ".gsx-lb:focus-visible .gsx-lb-n{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}",
  ".gsx-lb-fl{pointer-events:none;cursor:default}",
  ".gsx-lbc{position:absolute;left:0;bottom:0;box-sizing:border-box;width:var(--lbc-w,520px);padding:10px 12px 12px;text-align:center;pointer-events:none;opacity:0;visibility:hidden;transition:opacity .28s ease,visibility 0s linear .28s}",
  ".gsx-lbc[data-show]{opacity:1;visibility:visible;transition:opacity .28s ease}",
  ".gsx-lbc::before{content:'';position:absolute;inset:-26px -12% -14px;background:radial-gradient(closest-side,rgba(6,8,11,.62),rgba(6,8,11,.4) 52%,rgba(6,8,11,0));pointer-events:none;z-index:-1}",
  ".gsx-lbc-top{display:flex;align-items:center;justify-content:center;gap:10px;font:500 var(--lbc-k,10px)/1 var(--font-mono);letter-spacing:.17em;text-transform:uppercase;color:var(--color-fog-400,#8a97a8)}",
  ".gsx-lbc-i{color:var(--lb-acc);letter-spacing:.1em;flex:none;white-space:nowrap}",
  ".gsx-lbc-k{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".gsx-lbc-top s{display:block;flex:none;width:18px;height:1px;background:var(--color-ink-500,#37424f);text-decoration:none}",
  ".gsx-lbc-n{margin-top:7px;font:600 var(--lbc-n,21px)/1.1 'Saira Condensed',var(--font-display);letter-spacing:.045em;text-transform:uppercase;color:#fff;text-wrap:balance}",
  ".gsx-lbc-d{margin:6px auto 0;max-width:62ch;font:400 var(--lbc-d,13px)/1.5 var(--font-sans);color:var(--color-fog-300,#b4bfcd);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;text-wrap:pretty}",
  ".gsx-lbc-w{margin:5px auto 0;max-width:62ch;font:400 var(--lbc-d,13px)/1.45 var(--font-sans);color:var(--color-fog-400,#8a97a8);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-wrap:pretty}",
  ".gsx-lbc-w b{font:500 calc(var(--lbc-k,10px) - .5px)/1 var(--font-mono);letter-spacing:.15em;text-transform:uppercase;color:var(--color-fog-500,#6a7687);margin-right:.7em}",
  ".gsx-lbc-w:empty,.gsx-lbc-d:empty{display:none}",
  ".gsx-lbc-ctl{margin-top:9px;display:flex;align-items:center;justify-content:center;gap:6px;pointer-events:auto}",
  ".gsx-lbc-b{width:30px;height:30px;display:grid;place-items:center;padding:0;border:1px solid transparent;border-radius:999px;background:none;color:var(--color-fog-400,#8a97a8);cursor:pointer;transition:color .15s,border-color .15s,background-color .15s}",
  ".gsx-lbc-b:hover,.gsx-lbc-b:focus-visible{color:#fff;border-color:var(--color-ink-500,#37424f);background:rgba(10,13,17,.7);outline:none}",
  ".gsx-lbc-bar{position:relative;width:min(132px,34%);height:2px;margin:0 6px;border-radius:2px;background:rgba(138,151,168,.22);overflow:hidden}",
  ".gsx-lbc-bar i{position:absolute;inset:0;background:var(--lb-acc);transform-origin:0 50%;transform:scaleX(0)}",
  ".gsx-lbc[data-run] .gsx-lbc-bar i{animation:gsxLbBar var(--lb-dur,4.6s) linear forwards}",
  "@keyframes gsxLbBar{from{transform:scaleX(0)}to{transform:scaleX(1)}}",
  ".gsx-lbc-swap{animation:gsxLbSwap .32s ease both}",
  ".gsx-lbx[data-compact] .gsx-lbc{padding:0 0 10px}",
  ".gsx-lbx[data-bg=light]{--lb-acc:#74bcff}",
  ".gsx-lbx[data-bg=light] .gsx-lb-k{color:#e1e7ee;text-shadow:0 1px 2px rgba(0,0,0,.85),0 0 8px rgba(0,0,0,.5)}",
  ".gsx-lbx[data-bg=light] .gsx-lb-k i{color:#bcc5d0}",
  ".gsx-lbx[data-bg=light] .gsx-lb-n{color:#f4f6f9;text-shadow:0 1px 2px rgba(0,0,0,.95),0 0 3px rgba(0,0,0,.55),0 0 14px rgba(0,0,0,.5)}",
  ".gsx-lbx[data-bg=light] .gsx-lbc::before{inset:-10px -16px -6px;background:rgba(13,16,20,.76);border-radius:14px;box-shadow:0 8px 26px rgba(0,0,0,.2)}",
  ".gsx-lbx[data-bg=light][data-compact] .gsx-lbc::before{inset:-8px -10px -4px}",
  ".gsx-lbx[data-compact] .gsx-lbc-top{min-height:30px;padding:0 66px 0 34px;gap:8px}",
  ".gsx-lbx[data-compact] .gsx-lbc-top s{width:10px}",
  ".gsx-lbx[data-compact] .gsx-lbc-n{margin-top:1px}",
  ".gsx-lbx[data-compact] .gsx-lbc-d{margin-top:4px;line-height:1.42}",
  ".gsx-lbx[data-compact] .gsx-lbc-w{display:none}",
  ".gsx-lbx[data-compact] .gsx-lbc-ctl{position:absolute;inset:0;margin:0;display:block;pointer-events:none}",
  ".gsx-lbx[data-compact] .gsx-lbc-b{position:absolute;top:0;pointer-events:auto}",
  ".gsx-lbx[data-compact] .gsx-lbc-b[data-act=prev]{left:0}",
  ".gsx-lbx[data-compact] .gsx-lbc-b[data-act=play]{right:32px}",
  ".gsx-lbx[data-compact] .gsx-lbc-b[data-act=next]{right:0}",
  ".gsx-lbx[data-compact] .gsx-lbc-bar{position:absolute;left:50%;bottom:1px;width:96px;margin:0 0 0 -48px}",
  ".gsx-lbx[data-tall] .gsx-lbc-top s{display:none}",
  ".gsx-lbx[data-tall] .gsx-lbc-d{-webkit-line-clamp:4}",
  ".gsx-lbx[data-tall] .gsx-lbc[data-n2] .gsx-lbc-d{-webkit-line-clamp:3}",
  ".gsx-lbx[data-mini] .gsx-lbc{padding:0 0 5px}",
  ".gsx-lbx[data-mini] .gsx-lbc-n,.gsx-lbx[data-mini] .gsx-lbc-d,.gsx-lbx[data-mini] .gsx-lbc-w,.gsx-lbx[data-mini] .gsx-lbc-k,.gsx-lbx[data-mini] .gsx-lbc-top s{display:none}",
  ".gsx-lbx[data-mini] .gsx-lbc::before{inset:-10px -8% -6px}",
  "@keyframes gsxLbSwap{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}",
  "@media (pointer:coarse){.gsx-lbc-b{width:40px;height:40px}.gsx-lbx[data-compact] .gsx-lbc-top{min-height:40px;padding:0 86px 0 44px}.gsx-lbx[data-compact] .gsx-lbc-b[data-act=play]{right:42px}}",
  "@media (prefers-reduced-motion:reduce){.gsx-lbc-swap{animation:none}.gsx-lbc[data-run] .gsx-lbc-bar i{animation:none}}"
].join("\n");

function gsxLbCss() {
  if (typeof document === "undefined" || document.getElementById("gsx-lb-css")) return;
  var s = document.createElement("style"); s.id = "gsx-lb-css"; s.textContent = GSX_LB_CSS; document.head.appendChild(s);
  try {
    // the condensed cut of the app's display face, for the names (falls back to the display face itself)
    var l = document.createElement("link"); l.id = "gsx-lb-font"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@500;600;700&display=swap";
    document.head.appendChild(l);
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", function () { gsxLbS.msig = ""; try { lu(); } catch (e) {} });
  } catch (e) {}
}

// ---------- what each label says
// The featured builds on the landing page carry their own sourced lines for every add-on (GSX_FEAT, real_home.js):
// what it does and when it helps. Where the build on screen is one of them, the labels use those, and they name
// a maker only where the build's own list does: an add-on it lists, or a part the firearm's maker fits. Every
// other part of a featured firearm goes by its plain name ("Barrel"), because the 3D model draws the platform's
// usual part there, not necessarily the one that firearm ships with.
function gsxLbFeat(st) {
  var out = null;
  try {
    if (typeof GSX_FEAT === "undefined" || !st.build || !st.def) return null;
    var fa = st.build.firearmId || null, picks = st.build.picks || {}, best = null, bestN = 0;
    for (var f of GSX_FEAT) {
      if (f.plat !== st.def.id || (f.fa || null) !== fa) continue;
      var n = 0; for (var p of f.parts || []) if (picks[p.slot] === p.id) n++;
      if (n > bestN) { bestN = n; best = f; }
    }
    if (best && bestN >= 2) {
      out = { id: best.id, fa: best.fa || null, brand: "", byId: new Map(), bySlot: new Map() };
      try { var rec = best.fa ? cr(best.fa) : null; out.brand = rec && rec.brand ? String(rec.brand) : ""; } catch (e) {}
      for (var q of best.parts || []) {
        if (picks[q.slot] !== q.id) continue;                       // an add-on switched off is not on the model
        var w = { what: q.what || "", when: q.when || "", opt: null, key: q.slot + "=" + q.id };
        try { w.opt = gsxFeatOpt(st.def, q.slot, q.id); } catch (e) {}
        out.byId.set(q.id, w); out.bySlot.set(q.slot, w);
      }
    }
  } catch (e) { out = null; }
  return out;
}
function gsxLbOwn(prod, pn, brand) {
  // is this product the firearm maker's own part (or listed simply as the factory part)?
  var b = String(prod.brand || "").trim().toLowerCase(), m = String(brand || "").trim().toLowerCase();
  if (b === "factory") return true;
  if (!m) return false;
  return b === m || (" " + pn.toLowerCase() + " ").indexOf(" " + m + " ") >= 0;
}
function gsxLbFits(partName, prodName) {
  // how much of a part's own name the product's name repeats ("Magazine" in "17-round magazine"): where one
  // product is drawn as several parts, this tells the part the product is named after from the rest
  var w = String(partName || "").toLowerCase().split(/[^a-z0-9]+/).filter(function (x) { return x.length > 2; });
  var pn = " " + String(prodName || "").toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ", n = 0;
  for (var x of w) if (pn.indexOf(" " + x) >= 0) n++;
  return w.length ? n / w.length : 0;
}
function gsxLbText(p, feat, plain) {
  // plain: the part goes by its own name whatever product it belongs to
  var prod = p.product || null, name = p.name || "", cat = p.group || "", pn = "", f = null;
  if (prod) { try { pn = _r(prod); } catch (e) { pn = prod.name || ""; } }
  if (feat) {
    f = (prod && feat.byId.get(prod.id)) || (p.slot && feat.bySlot.get(p.slot)) || null;
    if (f && f.opt) { try { pn = _r(f.opt) || pn; } catch (e) {} }
  }
  var named = !plain && !!prod && !!pn && (!feat || !feat.fa || !!f || gsxLbOwn(prod, pn, feat.brand));
  if (named && pn.toLowerCase() !== name.toLowerCase()) { cat = name; name = pn; }
  // the caption: what the part does, then a line about this particular one
  var does = p.blurb || "", about = named && prod.blurb ? prod.blurb : "";
  if (f && !plain) return { cat: cat, name: name, desc: f.what || about || does, note: f.when || "", noteK: f.when ? "When it helps" : "", feat: true, fkey: f.key, named: named };
  if (!does || does === about) return { cat: cat, name: name, desc: about || does, note: "", noteK: "", feat: false, fkey: "", named: named };
  return { cat: cat, name: name, desc: does, note: about, noteK: about ? "This one" : "", feat: false, fkey: "", named: named };
}
function gsxLbSize(p) {
  var b = null;
  for (var g of p.geo || []) { if (!g.geo.boundingBox) g.geo.computeBoundingBox(); var bb = g.geo.boundingBox; if (bb && !bb.isEmpty()) b = b ? b.union(bb) : bb.clone(); }
  if (!b) return 0;
  var dx = b.max.x - b.min.x, dy = b.max.y - b.min.y, dz = b.max.z - b.min.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}
// Three places on a part a leader can end: near its middle and towards either end, each on the part's own
// surface (the nearest vertex), in the part's local space.
function gsxLbPts(p) {
  if (p.__gsxLbP !== undefined) return p.__gsxLbP;
  var b = null, g, out = null;
  for (g of p.geo || []) { if (!g.geo.boundingBox) g.geo.computeBoundingBox(); var bb = g.geo.boundingBox; if (bb && !bb.isEmpty()) b = b ? b.union(bb) : bb.clone(); }
  if (b) {
    var L = b.max.x - b.min.x, cy = b.min.y + (b.max.y - b.min.y) * 0.55, cz = (b.min.z + b.max.z) / 2;
    var T = [(b.min.x + b.max.x) / 2, b.min.x + L * 0.16, b.max.x - L * 0.16], best = [1e18, 1e18, 1e18], pts = [null, null, null];
    for (g of p.geo || []) {
      if (g.mat === "glass") continue;
      var pos = g.geo.attributes && g.geo.attributes.position; if (!pos) continue;
      var n = pos.count, step = Math.max(1, Math.floor(n / 5000));
      for (var i = 0; i < n; i += step) {
        var x = pos.getX(i), y = pos.getY(i), dy = (y - cy) * (y - cy);
        for (var t = 0; t < 3; t++) { var d = (x - T[t]) * (x - T[t]) + dy; if (d < best[t]) { best[t] = d; pts[t] = [x, y, cz]; } }
      }
    }
    if (pts[0]) out = pts;
  }
  p.__gsxLbP = out;
  return out;
}
function gsxLbBuild(S, parts, st) {
  // A change to the build (another stock picked) makes the records anew. A label whose words stay the same
  // keeps its place on screen; only the ones that changed are drawn again.
  var olds = new Map(), old, was = new Set(S.shown), back = [];
  for (old of S.recs) olds.set(old.key, old);
  var feat = gsxLbFeat(st), recs = [], seen = new Set(), i = 0, p, texts = [], main = new Map();
  // One product is often drawn as several parts (a magazine and its base pad, a sight set's front and rear).
  // The product's name goes on the part it is named after, or the largest; the others go by their own names.
  for (p of parts) {
    var t0 = gsxLbText(p, feat, false); texts.push(t0);
    if (!t0.named || t0.feat) continue;
    var sc = gsxLbFits(p.name, t0.name), sz = gsxLbSize(p), m0 = main.get(p.product.id);
    if (!m0 || sc > m0.sc + 1e-6 || (sc > m0.sc - 1e-6 && sz > m0.sz + 1e-6)) main.set(p.product.id, { p: p, sc: sc, sz: sz });
  }
  for (p of parts) {
    var t = texts[i], tier = 3, k = 0, second = t.named && !t.feat && main.get(p.product.id).p !== p;
    if (second) t = gsxLbText(p, feat, true);
    if (t.feat) tier = 0;
    else {
      for (k = 0; k < GSX_KEY_NAMES.length; k++) if (GSX_KEY_NAMES[k].test(p.name)) break;
      if (k < GSX_KEY_NAMES.length) tier = 1; else if (p.product && !second) tier = 2;
    }
    var rec = { key: p.key, part: p, cat: t.cat, name: t.name, desc: t.desc, note: t.note, noteK: t.noteK, fkey: t.fkey, tier: tier, sub: tier === 1 ? k : 0, size: gsxLbSize(p), dup: false, ord: i++,
      el: null, elI: null, w: 0, h: 0, mid: 0, side: "", grp: "", catS: "", n: 0, x: 0, y: 0, tx: 0, ty: 0, t0: 0, tOut: -1, a: 0, ci: 0, ax: 0, ay: 0, sp: [null, null, null], rc: null, vis: false, placed: false,
      lead: 0, ldx: 0, ltop: false, xe: 0, xt: 0 };
    old = olds.get(p.key);
    if (old && old.el && old.el.parentNode && old.cat === rec.cat && old.name === rec.name) {
      for (var f of ["el", "elI", "w", "h", "mid", "side", "grp", "catS", "n", "x", "y", "tx", "ty", "t0", "ci", "ax", "ay", "placed", "lead", "ldx", "ltop", "xe", "xt", "fs", "gotA"]) rec[f] = old[f];
      rec.el.setAttribute("aria-label", rec.cat + ": " + rec.name + (rec.desc ? ". " + rec.desc : ""));
      if (was.has(old)) back.push(rec);
      old.el = null;
    }
    recs.push(rec);
  }
  for (old of olds.values()) if (old.el && old.el.parentNode) old.el.parentNode.removeChild(old.el);
  recs.sort(function (a, b) { return a.tier - b.tier || (a.tier === 1 ? a.sub - b.sub : 0) || b.size - a.size || a.ord - b.ord; });
  for (var r of recs) { var id = r.fkey ? "f|" + r.fkey : (r.cat + "|" + r.name).toLowerCase(); r.dup = seen.has(id); seen.add(id); }
  var cur = S.shown[S.ti] || null, at = -1;
  for (i = 0; i < back.length; i++) if (cur && back[i].key === cur.key) at = i;
  S.recs = recs; S.parts = parts; S.def = st.def; S.build = st.build; S.featFor = feat ? feat.id : ""; S.shown = back; S.gone = []; S.lsig = ""; S.capFor = null; S.ti = at >= 0 ? at : 0;
  if (at < 0) S.walked = false;
}

// ---------- the pieces on the page
// the light grey studio (Dominic's pick, 2026-12-21): the labels sit where the backdrop is mid grey, so they keep
// white names but get a firmer shadow and brighter categories, and the caption a dark card instead of a shade
function gsxLbBgLight() {
  try {
    var c = typeof GSX_PR !== "undefined" && GSX_PR.bg && GSX_PR.bg[1];
    if (!c) return false;
    var n = parseInt(c.slice(1), 16);
    return (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255 > 0.35;
  } catch (e) { return false; }
}
function gsxLbIcon(d) { return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
function gsxLbDom(S, root) {
  gsxLbCss();
  if (S.box && S.box.parentNode) S.box.parentNode.removeChild(S.box);
  var box = document.createElement("div"); box.className = "gsx-lbx"; box.style.display = "none";
  if (gsxLbBgLight()) box.setAttribute("data-bg", "light");
  var cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); box.appendChild(cv);
  var list = document.createElement("div"); list.setAttribute("role", "group"); list.setAttribute("aria-label", "Parts of this firearm"); box.appendChild(list);
  var fl = document.createElement("div"); fl.className = "gsx-lb gsx-lb-fl"; fl.setAttribute("aria-hidden", "true");
  fl.innerHTML = '<span class="gsx-lb-k"></span><span class="gsx-lb-n"></span>'; box.appendChild(fl);
  var cap = document.createElement("div"); cap.className = "gsx-lbc"; cap.setAttribute("role", "group"); cap.setAttribute("aria-label", "About this part");
  cap.innerHTML = '<div class="gsx-lbc-in"><div class="gsx-lbc-top"><span class="gsx-lbc-i"></span><s></s><span class="gsx-lbc-k"></span></div><div class="gsx-lbc-n"></div><p class="gsx-lbc-d"></p><p class="gsx-lbc-w"></p></div>' +
    '<div class="gsx-lbc-ctl"><button type="button" class="gsx-lbc-b" data-act="prev" aria-label="Previous part">' + gsxLbIcon("M15 5l-7 7 7 7") + '</button>' +
    '<span class="gsx-lbc-bar" aria-hidden="true"><i></i></span>' +
    '<button type="button" class="gsx-lbc-b" data-act="play" aria-label="Pause the walk-through"></button>' +
    '<button type="button" class="gsx-lbc-b" data-act="next" aria-label="Next part">' + gsxLbIcon("M9 5l7 7-7 7") + '</button></div>';
  cap.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-act]") : null; if (!b) return;
    var act = b.getAttribute("data-act");
    if (act === "play") { S.auto = !S.auto; S.userPaused = !S.auto; S.stepT = performance.now(); }
    else gsxLbGo(S, act === "next" ? 1 : -1);
    gsxLbCapRun(S); try { lu(); } catch (x) {}
  });
  box.appendChild(cap);
  root.appendChild(box);
  S.box = box; S.host = root; S.cv = cv; S.list = list; S.cap = cap; S.fl = fl; S.msig = ""; S.capFor = null;
  for (var r of S.recs) { r.el = null; r.placed = false; }
  S.shown = []; S.gone = []; S.lsig = "";
}
function gsxLbName(node, text) {
  // writes a name so that a hyphenated word ("SSA-E", "full-size") is never split across two lines
  node.textContent = "";
  var words = String(text || "").split(" ");
  for (var i = 0; i < words.length; i++) {
    var w = words[i];
    if (i) node.appendChild(document.createTextNode(" "));
    if (w.indexOf("-") > 0 && w.length < 22) { var sp = document.createElement("span"); sp.style.whiteSpace = "nowrap"; sp.textContent = w; node.appendChild(sp); }
    else node.appendChild(document.createTextNode(w));
  }
}
function gsxLbEl(S, rec) {
  var el = document.createElement("button"); el.type = "button"; el.className = "gsx-lb";
  el.innerHTML = '<span class="gsx-lb-k"></span><span class="gsx-lb-n"></span>';
  gsxLbName(el.lastChild, rec.name);
  el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") gsxLbHover(S, rec.key, true); });
  el.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") gsxLbHover(S, rec.key, false); });
  el.addEventListener("focus", function () { try { if (el.matches(":focus-visible")) gsxLbHover(S, rec.key, true); } catch (e) {} });
  el.addEventListener("blur", function () { gsxLbHover(S, rec.key, false); });
  el.addEventListener("click", function () { gsxLbPin(S, rec.key); });
  S.list.appendChild(el);
  rec.el = el; rec.elI = null; rec.w = 0;
}
function gsxLbFit(b, host, full) {
  // A category too long for its line first closes up its letter-spacing, then drops a last word that says
  // nothing ("Lower receiver group"); only where neither is enough is it cut short with an ellipsis.
  // b: the element that holds the words; host: the one whose letter-spacing it takes. Returns [the spacing,
  // the words] it settled on.
  var txt = full, ls = "";
  host.style.letterSpacing = "";
  if (b.textContent !== full) b.textContent = full;
  var squeeze = function () {
    ls = ""; host.style.letterSpacing = "";
    for (var step of [".1em", ".04em"]) { if (b.scrollWidth <= b.clientWidth + 1) return true; ls = step; host.style.letterSpacing = ls; }
    return b.scrollWidth <= b.clientWidth + 1;
  };
  if (!squeeze()) {
    var short = full.replace(/\s+(group|assembly)$/i, "");
    if (short && short !== full) { txt = short; b.textContent = txt; squeeze(); }
  }
  return [ls, txt, b.scrollWidth > b.clientWidth + 1];
}
function gsxLbKFit(el, cat) {
  var k = el.firstChild, b = k.querySelector ? k.querySelector("b") : null;
  if (!b) { k.style.letterSpacing = ""; return ["", String(cat || ""), false]; }
  return gsxLbFit(b, k, String(cat || ""));
}
function gsxLbHead(rec) {
  // "03  OPTIC" on the right-hand column, "OPTIC  03" on the left: the number sits next to the leader
  var k = rec.el.firstChild, num = (rec.n < 10 ? "0" : "") + rec.n, sig = rec.side + num;
  if (rec.elI === sig) return;
  rec.elI = sig;
  k.textContent = "";
  var i = document.createElement("i"); i.textContent = num;
  var t = document.createElement("b"); t.textContent = rec.catS || rec.cat;
  if (rec.side === "l") { k.appendChild(t); k.appendChild(i); } else { k.appendChild(i); k.appendChild(t); }
  rec.el.setAttribute("data-side", rec.side);
  rec.el.setAttribute("aria-label", rec.cat + ": " + rec.name + (rec.desc ? ". " + rec.desc : ""));
}

// ---------- sizes: everything scales with the width of the 3D view
function gsxLbMetrics(W, H, taken) {
  // taken: the width panels and toolbars hold at the sides of the view (the camera's left and right insets)
  taken = Math.max(0, taken || 0);
  var s = gsxLbClamp((W - taken - 620) / 780, 0, 1);
  var M = { W: W, H: H, s: s };
  M.fn = Math.round((12.2 + 3.6 * s) * 10) / 10; M.fk = Math.round((8.6 + 1.8 * s) * 10) / 10;
  M.stub = Math.round(12 + 20 * s); M.mx = Math.round(8 + 22 * s);
  // two text columns: as wide as the names need on a wide view, what fits side by side on a narrow one
  M.colW = Math.round(Math.min(118 + 122 * s, (W - taken - 2 * M.mx - 2 * (6 + M.stub) - 28) / 2));
  var cols = M.colW >= 92 && H >= 300;
  // a narrow, tall view (a phone held upright) has no room beside the gun: the labels stand above and below it
  // (a tablet held upright has the same shape: much more room above and below the gun than beside it)
  var stairs = (W - taken < 560 && H >= 440) || (W - taken < 900 && H >= 600 && H > (W - taken) * 1.15);
  if (stairs) { cols = false; var ts = gsxLbClamp((W - taken - 420) / 380, 0, 1); M.fn = Math.round((13 + 1.8 * ts) * 10) / 10; M.fk = Math.round((9 + 0.9 * ts) * 10) / 10; M.wide = Math.round(190 + 50 * ts); }
  M.mode = stairs ? "stairs" : cols ? "cols" : "dots";
  M.mini = M.mode === "dots" && H < 330;                // too short for a caption: one label at a time and a pager
  M.gapMin = 5 + 5 * s; M.gapMax = 22 + 26 * s;
  M.main = Math.round(5 + 4 * s);
  M.rowH = M.fk * 1.15 + 2 + M.fn * 1.16 + 6;
  M.compact = H < 620 || W - taken < 700;              // the caption's short form: controls on its top line
  // The caption's height. Under a finger its buttons are larger. On a phone held upright the caption is narrow,
  // so the description may run to four lines there (three under a name that takes two).
  var coarse = gsxLbCoarse() ? 10 : 0;
  M.tall = stairs;
  M.capR = (M.mini ? 46 : stairs ? 134 : cols ? (M.compact ? 114 : Math.round(124 + 30 * s)) : 142) + coarse;
  // How much of a column the camera keeps clear beside the gun. On a wide view all of it: the labels stand in
  // two columns either side. On a narrow one the gun runs wider and the labels take the corners around it.
  var f = gsxLbClamp((W - taken - 760) / 420, 0, 1), f0 = 0.1 + 0.16 * gsxLbClamp((W - taken - 420) / 260, 0, 1);
  M.side = cols ? Math.round((M.mx + M.colW + 6 + M.stub + 6 + 10 * s) * (f0 + (1 - f0) * f)) : 0;
  M.tops = cols && f < 1;
  M.cn = Math.round((15.5 + 6 * s) * 10) / 10; M.cd = Math.round((12 + 1.5 * s) * 10) / 10; M.ck = Math.round((9 + 1.2 * s) * 10) / 10;
  if (!cols && !stairs) { M.fn = 13.5; M.fk = 9; M.colW = Math.round(Math.min(230, W * 0.6)); M.cn = 17; M.cd = 12.5; M.ck = 9; }
  M.sig = [W, H, taken, M.mode, coarse].join("x");
  return M;
}
// Room the camera keeps free for the labels: the fit (RKe) asks here for its insets. It grows with the explode
// amount, so the gun eases over as it comes apart instead of jumping when the labels arrive.
function gsxLbIns(ins) {
  try {
    var S = gsxLbS, st = ue.getState();
    if (S.dead || !S.ctx || S.skip || st.preview || st.isolate || (typeof gsxAimS !== "undefined" && gsxAimS.on)) return ins;
    var k = gsxLbSmooth(((st.explode || 0) - 0.42) / 0.46);
    if (k <= 0 || !(tr.width > 0)) return ins;
    var M = gsxLbMetrics(tr.width, tr.height, S.ctx === "home" ? 0 : (ins.left || 0) + (ins.right || 0));
    if (st.selected && M.mode !== "cols") return ins;
    return { top: ins.top, right: ins.right + M.side * k, bottom: ins.bottom + M.capR * k, left: ins.left + M.side * k };
  } catch (e) { return ins; }
}
// The landing page turns its model slowly. While the labels are up it holds still.
function gsxLbHold() { return gsxLbS.on; }

// ---------- layout
function gsxLbUi(S, o, now) {
  // The controls that lie over the 3D view (toolbars, chips, the help button), as rectangles in the view's own
  // coordinates: label rows and the caption keep off them. The app marks some with data-keep-clear and hands
  // those over (o.clear); the rest are found here, at most twice a second.
  if (S.ui && S.uiRoot === o.root && now - S.uiT < 500) return S.ui;
  var out = [], c;
  for (c of o.clear || []) out.push([c[0] - 6, c[1] - 6, c[2] + 6, c[3] + 6]);
  try {
    var hb = o.root.getBoundingClientRect(), area = Math.max(1, hb.width * hb.height);
    for (var el of document.querySelectorAll("button, a[href], input, select, [role=slider]")) {
      if (S.box && S.box.contains(el)) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 6 || r.height < 6 || r.right <= hb.left + 1 || r.left >= hb.right - 1 || r.bottom <= hb.top + 1 || r.top >= hb.bottom - 1) continue;
      if (r.width * r.height > area * 0.4) continue;                                  // a backdrop, not a control
      var cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity < 0.05) continue;
      out.push([r.left - hb.left - 6, r.top - hb.top - 6, r.right - hb.left + 6, r.bottom - hb.top + 6]);
    }
  } catch (e) {}
  S.ui = out; S.uiRoot = o.root; S.uiT = now;
  return out;
}
function gsxLbFree(x0, x1, y0, y1, rects, minH) {
  // the stretches of [y0, y1], each at least minH tall, that no rectangle covers between x0 and x1
  var cuts = [], out = [], at = y0;
  for (var r of rects) if (r && r[2] > x0 && r[0] < x1 && r[3] > y0 && r[1] < y1) cuts.push(r);
  cuts.sort(function (a, b) { return a[1] - b[1]; });
  for (var c of cuts) { if (c[1] - at >= minH) out.push([at, c[1]]); if (c[3] > at) at = c[3]; }
  if (y1 - at >= minH) out.push([at, y1]);
  return out;
}
function gsxLbBand(S, r, A, cam, W, H, x0, x1) {
  // How far up and down a part reaches on screen between x0 and x1, from points sampled on its surface (its
  // bounding box would claim the empty corners around a slanted or sparse part); null if it is not there at all.
  var v = S.v3, lo = 1e9, hi = -1e9, tot = 0, g, pos;
  for (g of r.part.geo || []) { pos = g.geo.attributes && g.geo.attributes.position; if (pos) tot += pos.count; }
  var step = Math.max(1, Math.floor(tot / 900)), m = A.group.matrixWorld;
  for (g of r.part.geo || []) {
    pos = g.geo.attributes && g.geo.attributes.position; if (!pos) continue;
    for (var i = 0; i < pos.count; i += step) {
      v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(m).project(cam);
      var sx = (v.x * 0.5 + 0.5) * W; if (sx < x0 || sx > x1 || v.z > 1) continue;
      var sy = (-v.y * 0.5 + 0.5) * H; if (sy < lo) lo = sy; if (sy > hi) hi = sy;
    }
  }
  return hi >= lo ? [lo, hi] : null;
}
function gsxLbCapFit(ui, cx, w, top, bot) {
  // The caption keeps off the controls: one that only clips a corner makes it a little narrower, one that sits
  // across its foot lifts it. Returns [width, lift].
  var lift = 0;
  for (var u of ui) {
    if (u[3] <= top || u[1] >= bot || u[2] <= cx - w / 2 || u[0] >= cx + w / 2) continue;
    var cut = u[0] > cx ? cx + w / 2 - u[0] : u[2] < cx ? u[2] - (cx - w / 2) : 1e9;
    if (cut <= w * 0.06 && w - 2 * cut >= 200) w -= 2 * cut;
    else if (u[1] > top + (bot - top) * 0.35) lift = Math.max(lift, bot - u[1]);
  }
  return [w, lift];
}
function gsxLbCross(a, b, c, d) {
  // do segments a-b and c-d cross?
  var d1 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  var d2 = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
  var d3 = (d[0] - c[0]) * (a[1] - c[1]) - (d[1] - c[1]) * (a[0] - c[0]);
  var d4 = (d[0] - c[0]) * (b[1] - c[1]) - (d[1] - c[1]) * (b[0] - c[0]);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}
function gsxLbInside(ax, ay, bx, by, r) {
  // how much of the segment a-b lies inside rectangle r
  var dx = bx - ax, dy = by - ay, t0 = 0, t1 = 1, t;
  if (dx === 0) { if (ax < r[0] || ax > r[2]) return 0; }
  else { t = (r[0] - ax) / dx; var u = (r[2] - ax) / dx; if (t > u) { var w = t; t = u; u = w; } if (t > t0) t0 = t; if (u < t1) t1 = u; }
  if (dy === 0) { if (ay < r[1] || ay > r[3]) return 0; }
  else { t = (r[1] - ay) / dy; var v = (r[3] - ay) / dy; if (t > v) { var z = t; t = v; v = z; } if (t > t0) t0 = t; if (v < t1) t1 = v; }
  return t1 > t0 ? (t1 - t0) * Math.hypot(dx, dy) : 0;
}
function gsxLbMeasure(S, M) {
  var b = S.box.style;
  b.setProperty("--lb-w", M.colW + "px"); b.setProperty("--lb-n", M.fn + "px"); b.setProperty("--lb-k", M.fk + "px");
  b.setProperty("--lbc-n", M.cn + "px"); b.setProperty("--lbc-d", M.cd + "px"); b.setProperty("--lbc-k", M.ck + "px");
  b.setProperty("--lb-dur", GSX_LB.step + "ms");
  if (M.compact) S.box.setAttribute("data-compact", ""); else S.box.removeAttribute("data-compact");
  if (M.mini) S.box.setAttribute("data-mini", ""); else S.box.removeAttribute("data-mini");
  if (M.tall) S.box.setAttribute("data-tall", ""); else S.box.removeAttribute("data-tall");
  for (var r of S.recs) { r.w = 0; r.fs = null; if (r.el) { r.el.style.maxWidth = ""; r.el.style.width = ""; r.el.firstChild.style.letterSpacing = ""; r.catS = ""; r.elI = null; } }
  S.lsig = "";
}
function gsxLbSizeOf(rec, M) {
  if (rec.w) return;
  var el = rec.el, n = el.lastChild;
  rec.catS = gsxLbKFit(el, rec.cat)[1];
  rec.w = Math.ceil(el.offsetWidth) || 60; rec.h = Math.ceil(el.offsetHeight) || 30;
  rec.mid = n.offsetTop + M.fn * 0.58;
}
function gsxLbReach(r, G, top, obst, drop) {
  // The best leader from a label standing at `top` in stack G to one of the part's three anchor points:
  // [cost, which point, style, x and y of the leader's label end]. Style 0 runs level from the name to the
  // column's edge and then straight to the part. Style 1, for a part right above or below the label, drops
  // straight from the label's own edge. The cost is the length, plus charges for a steep line, for running
  // across other parts and for passing close to another label's dot. drop: 1 lets the label drop a leader
  // upwards, 2 downwards, 3 either way (only the row next to the gun may, or the line would cut through the
  // labels stacked between).
  var tp = G.side === 2;
  if (tp) top = Math.max(G.span[0], G.span[1] - 10 - r.h);
  var xE = G.xE, ey = top + r.mid, bot = top + r.h, x0 = tp ? G.x0 + (G.w - r.w) / 2 : G.side ? G.xT : G.xT - r.w, x1 = x0 + r.w;
  var best = [1e18, 0, tp ? 1 : 0, tp ? x0 + r.w / 2 : xE, tp ? bot + 1 : ey];
  for (var j = 0; j < 3; j++) {
    var p = r.sp[j]; if (!p) continue;
    for (var style = tp ? 1 : 0; style < 2; style++) {
      var sx = xE, sy = ey;
      if (tp) {
        if (p[1] < bot + 7) continue;
        sx = gsxLbClamp(p[0], x0 + 6, x1 - 6); sy = bot + 1;
      } else if (style) {
        if ((G.side ? p[0] < xE - 4 : p[0] > xE + 4) || (p[1] > top - 6 && p[1] < bot + 6)) continue;
        if (!(p[1] < top ? drop & 1 : drop & 2)) continue;
        sx = gsxLbClamp(p[0], x0 + 4, x1 - 4); sy = p[1] < top ? top - 1 : bot + 1;
      }
      var dx = p[0] - sx, dy = p[1] - sy, L2 = dx * dx + dy * dy, d = Math.sqrt(L2) + (j ? 3 : 0);
      if (tp) d += 0.8 * Math.max(0, Math.abs(dx) - Math.abs(dy)) + 10;
      else if (!style) d += 0.6 * Math.max(0, Math.abs(dy) - Math.abs(dx));
      if (obst) for (var o of obst) {
        if (o.rec === r) continue;
        if (o.seg) { if (gsxLbCross([sx, sy], p, o.seg[0], o.seg[1])) d += o.w; continue; }
        d += (o.w || (tp ? 1 : 0.3)) * gsxLbInside(sx, sy, p[0], p[1], o.rc);
        if (o.pt && L2 > 1) {
          var t = gsxLbClamp(((o.pt[0] - sx) * dx + (o.pt[1] - sy) * dy) / L2, 0, 1);
          var qx = sx + dx * t - o.pt[0], qy = sy + dy * t - o.pt[1];
          if (qx * qx + qy * qy < 90) d += 46;
        }
      }
      if (d < best[0]) best = [d, j, style, sx, sy];
    }
  }
  if (tp && G.stub) {
    // A part level with the place rather than under it (an optic right at the top of the view): the label
    // stands beside it as a column label would, its text ending at the place's edge on the part's side.
    // Styles 2 (part to the right) and 3 (to the left); the sixth value is where the label's top then is.
    for (j = 0; j < 3; j++) {
      p = r.sp[j]; if (!p) continue;
      for (var dir = 1; dir >= -1; dir -= 2) {
        var bt = dir > 0 ? G.x0 + G.w + 6 : G.x0 - 6, be = bt + dir * G.stub;
        if (dir > 0 ? p[0] < be + 8 : p[0] > be - 8) continue;
        var ty = gsxLbClamp(p[1] - r.mid, G.span[0], G.span[1] - 6 - r.h);
        if (ty < G.span[0] - 0.5) continue;
        var by0 = ty + r.mid, bx = p[0] - be, by = p[1] - by0, B2 = bx * bx + by * by;
        var bd = Math.sqrt(B2) + G.stub + 0.6 * Math.max(0, Math.abs(by) - Math.abs(bx)) + 10 + (j ? 3 : 0);
        if (obst) for (o of obst) {
          if (o.rec === r) continue;
          if (o.seg) { if (gsxLbCross([be, by0], p, o.seg[0], o.seg[1])) bd += o.w; continue; }
          bd += (o.w || 0.3) * gsxLbInside(be, by0, p[0], p[1], o.rc);
          if (o.pt && B2 > 1) {
            var bt2 = gsxLbClamp(((o.pt[0] - be) * bx + (o.pt[1] - by0) * by) / B2, 0, 1);
            var bqx = be + bx * bt2 - o.pt[0], bqy = by0 + by * bt2 - o.pt[1];
            if (bqx * bqx + bqy * bqy < 90) bd += 46;
          }
        }
        if (bd < best[0]) best = [bd, j, dir > 0 ? 2 : 3, be, by0, ty];
      }
    }
  }
  return best;
}
function gsxLbAssign(cost) {
  // The cheapest pairing of n rows with m >= n columns (the Hungarian method); returns each row's column.
  // Leaders paired this way are as short as they can be in total, and the shortest set does not cross itself.
  var n = cost.length, m = n ? cost[0].length : 0, INF = 1e18, i, j;
  var u = new Array(n + 1).fill(0), v = new Array(m + 1).fill(0), p = new Array(m + 1).fill(0), way = new Array(m + 1).fill(0);
  for (i = 1; i <= n; i++) {
    p[0] = i; var j0 = 0, minv = new Array(m + 1).fill(INF), used = new Array(m + 1).fill(false);
    do {
      used[j0] = true; var i0 = p[j0], delta = INF, j1 = 0;
      for (j = 1; j <= m; j++) if (!used[j]) {
        var cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (j = 0; j <= m; j++) { if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta; }
      j0 = j1;
    } while (p[j0] !== 0);
    do { var j2 = way[j0]; p[j0] = p[j2]; j0 = j2; } while (j0);
  }
  var out = new Array(n).fill(-1);
  for (j = 1; j <= m; j++) if (p[j]) out[p[j] - 1] = j - 1;
  return out;
}
function gsxLbColumn(list, M, G, obst, keep) {
  // One stack of labels: an evenly spaced block of rows level with the parts it names, each label in the row
  // that keeps the leaders shortest; a last pass swaps any two whose leaders still cross (uneven label heights).
  // keep: the list's order stands, the labels are only set in place again.
  var n = list.length; if (!n) return;
  var span = G.span, sum = 0, lo = 1e9, hi = -1e9, i, r;
  for (r of list) { sum += r.h; var y0 = r.sp[0][1]; if (y0 < lo) lo = y0; if (y0 > hi) hi = y0; }
  var avg = sum / n, room = span[1] - span[0];
  var g = n > 1 ? gsxLbClamp((hi - lo) / (n - 1) - avg, M.gapMin, M.gapMax) : 0;
  if (n > 1 && sum + (n - 1) * g > room) g = Math.max(2, (room - sum) / (n - 1));
  var B = sum + (n - 1) * g, top = gsxLbClamp((lo + hi) / 2 - B / 2, span[0], Math.max(span[0], span[1] - B));
  if (n > 1 && !keep) {
    var cost = [], pitch = avg + g;
    for (r of list) { var row = []; for (i = 0; i < n; i++) row.push(gsxLbReach(r, G, top + i * pitch, obst, (i ? 0 : 1) | (i === n - 1 ? 2 : 0))[0]); cost.push(row); }
    var at = gsxLbAssign(cost), order = new Array(n);
    for (i = 0; i < n; i++) order[at[i]] = list[i];
    for (i = 0; i < n; i++) list[i] = order[i];
  }
  var place = function () {
    var y = top;
    for (var k = 0; k < n; k++) {
      var q = list[k]; q.ty = y; y += q.h + g;
      var c = gsxLbReach(q, G, q.ty, obst, (k ? 0 : 1) | (k === n - 1 ? 2 : 0));
      q.ci = c[1]; q.lead = c[2]; q.e = [c[3], c[4]]; q.q = q.sp[q.ci];
      q.ldx = c[3] - (G.side ? G.xT : G.xT - q.w); q.ltop = c[4] < q.ty;
    }
  };
  place();
  for (var pass = 0; pass < 8 && !keep; pass++) {
    var hit = false;
    for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) {
      if (gsxLbCross(list[a].e, list[a].q, list[b].e, list[b].q)) { var t = list[a]; list[a] = list[b]; list[b] = t; place(); hit = true; }
    }
    if (!hit) break;
  }
}
// ---------- narrow views: flags
// Where the view is too narrow for columns beside the gun (a phone held upright), the labels stand above and
// below it instead, each beside a pole that rises straight from its part: a flag. Flags step away from the gun
// like stairs, so that no pole ever runs through another label.
function gsxLbProfile(S, o, W, H) {
  // the gun's outline seen from above and from below: for every 4 px of width, the highest and the lowest
  // point any part reaches (from points sampled on the parts' surfaces)
  var nb = Math.ceil(W / 4) + 1, top = new Float32Array(nb).fill(1e9), bot = new Float32Array(nb).fill(-1e9), v = S.v3, cam = o.cam, g, pos;
  for (var r of S.recs) {
    if (!r.vis) continue;
    var A = o.anchors.get(r.key); if (!A) continue;
    var tot = 0; for (g of r.part.geo || []) { pos = g.geo.attributes && g.geo.attributes.position; if (pos) tot += pos.count; }
    var step = Math.max(1, Math.floor(tot / 700)), m = A.group.matrixWorld;
    for (g of r.part.geo || []) {
      pos = g.geo.attributes && g.geo.attributes.position; if (!pos) continue;
      for (var i = 0; i < pos.count; i += step) {
        v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(m).project(cam);
        if (v.z > 1) continue;
        var b = Math.floor((v.x * 0.5 + 0.5) * W / 4); if (b < 0 || b >= nb) continue;
        var sy = (-v.y * 0.5 + 0.5) * H; if (sy < top[b]) top[b] = sy; if (sy > bot[b]) bot[b] = sy;
      }
    }
  }
  return { top: top, bot: bot, nb: nb };
}
function gsxLbEdge(P, x0, x1, up) {
  // the gun's highest (up) or lowest point between x0 and x1; null where there is no gun
  var a = Math.max(0, Math.floor((x0 - 6) / 4)), b = Math.min(P.nb - 1, Math.floor((x1 + 6) / 4)), e = up ? 1e9 : -1e9;
  for (var i = a; i <= b; i++) { if (up) { if (P.top[i] < e) e = P.top[i]; } else if (P.bot[i] > e) e = P.bot[i]; }
  return Math.abs(e) > 1e8 ? null : e;
}
function gsxLbFlagSize(S, r, mw) {
  // a label's size when its text may run mw wide (measured once for each width)
  if (!r.el) gsxLbEl(S, r);
  if (!r.n) { r.n = 1; r.side = r.side || "r"; gsxLbHead(r); }
  var fs = r.fs || (r.fs = {});
  if (!fs[mw]) {
    // the width is that of the text itself: a name that wraps leaves its box as wide as it was allowed to be
    var el = r.el, w = 0;
    el.style.width = ""; el.style.maxWidth = mw + "px";
    var kf = gsxLbKFit(el, r.cat);
    try {
      var rg = document.createRange(); rg.selectNodeContents(el.lastChild); w = rg.getBoundingClientRect().width;
      var kb = el.firstChild.querySelector("b"), ki = el.firstChild.querySelector("i");
      if (kb && ki) w = Math.max(w, ki.offsetWidth + kb.scrollWidth + 8);
    } catch (e) { w = 0; }
    // [width, height, whether the name is cut short at this width (it runs to more than three lines), the
    // category's spacing and words at this width, whether the category is still cut short]
    fs[mw] = [w > 0 ? Math.min(mw, Math.ceil(w) + 1) : Math.ceil(el.offsetWidth) || 60, Math.ceil(el.offsetHeight) || 30, el.lastChild.scrollHeight > el.lastChild.clientHeight + 8, kf[0], kf[1], kf[2]];
  }
  return fs[mw];
}
function gsxLbPackOne(items, cur, dirY, limU, ui, G) {
  // One way of turning the flags (cur: each flag's text box). Heights are counted outwards from the gun.
  var n = items.length, i, q, over = [], lap = [];
  for (q = 0; q < n; q++) {
    over.push([]); lap.push([]);
    for (i = 0; i < n; i++) {
      // flag q's text lies across flag i's pole: q has to stand farther out than i
      over[q][i] = q !== i && items[i].x > cur[q].l - 5 && items[i].x < cur[q].r + 5;
      lap[q][i] = q !== i && cur[q].l < cur[i].r + G.gx && cur[i].l < cur[q].r + G.gx;
    }
  }
  for (q = 0; q < n; q++) for (i = q + 1; i < n; i++) if (over[q][i] && over[i][q]) return null;
  var done = new Array(n).fill(false), near = new Array(n), far = new Array(n), score = 0;
  for (var k = 0; k < n; k++) {
    // nearest to the gun first. A flag is ready once every flag that must stand nearer is in place; the items
    // come most important first, so where there is a choice that one gets the shorter pole.
    var nx = -1;
    for (q = 0; q < n && nx < 0; q++) {
      if (done[q]) continue;
      var ready = true;
      for (i = 0; i < n; i++) if (!done[i] && over[q][i]) { ready = false; break; }
      if (ready) nx = q;
    }
    if (nx < 0) return null;
    var u = cur[nx].gun;
    for (i = 0; i < n; i++) if (done[i] && lap[nx][i] && far[i] + G.gy > u) u = far[i] + G.gy;
    near[nx] = u; far[nx] = u + cur[nx].h; done[nx] = true;
    if (far[nx] > limU) return null;
    var y0 = dirY < 0 ? -far[nx] : near[nx], y1 = y0 + cur[nx].h;
    for (var c of ui) if (c[2] > cur[nx].l && c[0] < cur[nx].r && c[3] > y0 && c[1] < y1) return null;
    score += far[nx] - dirY * items[nx].ay + cur[nx].pen;      // (a turning that cuts the category short costs extra)
  }
  return { score: score, cur: cur.slice(), near: near, far: far };
}
function gsxLbPack(items, dirY, limU, P, ui, G) {
  // Stands a set of flags on one side of the gun (dirY -1 above it, 1 below). Each flag's text runs to the
  // right or to the left of its pole (item.sz: the sizes it can have either way, where it fits at all). Every way of
  // turning them is tried; the most compact one that fits comes back, or null where none does.
  var n = items.length, i, ways = [], best = null;
  for (i = 0; i < n; i++) {
    var it = items[i], w = [];
    for (var d = 1; d >= -1; d -= 2) for (var sz of it.sz[d] || []) {
      var l = d > 0 ? it.x - 2 : it.x - G.pad - sz[0], rr = d > 0 ? it.x + G.pad + sz[0] : it.x + 2;
      var e = gsxLbEdge(P, l, rr, dirY < 0); if (e === null) e = it.ay;
      w.push({ d: d, l: l, r: rr, w: sz[0], h: sz[1], mw: sz[2], pen: sz[3] || 0, gun: dirY * e + G.g0 });
    }
    if (!w.length) return null;
    ways.push(w);
  }
  var pick = new Array(n).fill(0), cur = new Array(n);
  for (;;) {
    for (i = 0; i < n; i++) cur[i] = ways[i][pick[i]];
    var res = gsxLbPackOne(items, cur, dirY, limU, ui, G);
    if (res && (!best || res.score < best.score)) best = res;
    for (i = 0; i < n; i++) { if (++pick[i] < ways[i].length) break; pick[i] = 0; }
    if (i === n) break;
  }
  return best;
}
function gsxLbStairs(S, o, cand, ins, ui, capRc) {
  // Which parts get a flag, and where. The parts come most important first and each takes the place that costs
  // least (a short pole that crosses few other parts), above the gun or below it, if one is left. Then every
  // flag gets the chance to move where the whole set comes out shorter, and parts left out try once more.
  var W = o.W, H = o.H, t0 = S.trace ? performance.now() : 0, P = gsxLbProfile(S, o, W, H), r, i, k, R, it;
  var G = { pad: 7, gx: 8, gy: 5, g0: 9 };
  // a narrow strip of buttons down one side (the phone's toolbar) is no reason to keep its whole height clear
  var X0 = (ins.left > 90 ? ins.left : 0) + 5, X1 = W - (ins.right > 90 ? ins.right : 0) - 5;
  var yTop = Math.max(ins.top, 0) + 6, yBot = capRc[1] - 4;
  var wideW = Math.round(gsxLbClamp((X1 - X0) * 0.5, 120, S.M.wide || 190));
  var want = Math.min(cand.length, o.st.labels ? 24 : 16), perSide = 6;
  var up = { items: [], pack: { score: 0 }, dirY: -1, lim: -yTop }, dn = { items: [], pack: { score: 0 }, dirY: 1, lim: yBot }, sides = [up, dn];
  var cheapest = function (r) {
    // the best place for this part's flag among the three points its pole can stand on, above and below
    var best = null;
    for (var j = 0; j < 3; j++) {
      var p = r.sp[j]; if (!p || p[0] < X0 + 3 || p[0] > X1 - 3) continue;
      for (var R of sides) {
        if (R.items.length >= perSide) continue;
        var e = gsxLbEdge(P, p[0] - 2, p[0] + 2, R === up); if (e === null) continue;
        // poles keep apart: no two side by side, none through another flag's dot
        var clash = false;
        for (var R2 of sides) for (var o2 of R2.items) {
          if (Math.abs(o2.x - p[0]) >= 11) continue;
          if (R2 === R) { clash = true; break; }
          var a0 = Math.min(p[1], e), a1 = Math.max(p[1], e), b0 = Math.min(o2.ay, o2.e), b1 = Math.max(o2.ay, o2.e);
          if (a1 > b0 - 4 && b1 > a0 - 4) { clash = true; break; }
        }
        if (clash) continue;
        // a pole that would run across much of the gun on its way out points at too many parts to be read
        var thr = 0; for (var q of S.recs) if (q !== r && q.rc) thr += gsxLbInside(p[0], p[1], p[0], e, q.rc);
        if (thr > 64) continue;
        // how wide the text may run either way: to the edge of the view and, where a control stands on this
        // side of the gun, also the shorter run that stops in front of it
        var b0y = R === up ? yTop : e, b1y = R === up ? e : yBot, sz = {}, any = false;
        for (var d = 1; d >= -1; d -= 2) {
          var edge = d > 0 ? X1 : X0, lim = edge, list = [], last = 0;
          for (var c of ui) {
            if (Math.min(c[3], b1y) - Math.max(c[1], b0y) < 8) continue;
            if (d > 0 && c[0] > p[0] && c[0] - 2 < lim) lim = c[0] - 2;
            if (d < 0 && c[2] < p[0] && c[2] + 2 > lim) lim = c[2] + 2;
          }
          for (var to of [edge, lim]) {
            var room = d > 0 ? to - p[0] - G.pad : p[0] - G.pad - to;
            if (room < 84) continue;
            var mw = room >= wideW ? wideW : Math.floor(room / 8) * 8; if (mw === last) continue;
            var m = gsxLbFlagSize(S, r, mw); last = mw;
            if (!m[2]) list.push([m[0], m[1], mw, m[5] ? 40 : 0]);                      // a name cut short is no label
          }
          if (list.length) { sz[d] = list; any = true; }
        }
        if (!any) continue;
        var item = { rec: r, x: p[0], ay: p[1], e: e, j: j, sz: sz, extra: 0.7 * thr + (j ? 5 : 0) };
        var res = gsxLbPack(R.items.concat([item]), R.dirY, R.lim, P, ui, G);
        if (!res) continue;
        var cost = res.score - R.pack.score + item.extra;
        if (!best || cost < best.cost) best = { cost: cost, R: R, item: item, res: res };
      }
    }
    return best;
  };
  var left = [];
  for (i = 0; i < want; i++) {
    var b1 = cheapest(cand[i]);
    if (b1) { b1.R.items.push(b1.item); b1.R.pack = b1.res; } else left.push(cand[i]);
  }
  for (var pass = 0, moved = true; moved && pass < 3; pass++) {
    moved = false;
    for (R of sides) for (k = R.items.length - 1; k >= 0; k--) {
      it = R.items[k];
      var rest = R.items.slice(0, k).concat(R.items.slice(k + 1)), had = R.items, hadPack = R.pack;
      var restPack = rest.length ? gsxLbPack(rest, R.dirY, R.lim, P, ui, G) : { score: 0 };
      if (!restPack) continue;
      var here = hadPack.score - restPack.score + it.extra;
      R.items = rest; R.pack = restPack;
      var alt = cheapest(it.rec);
      if (alt && alt.cost < here - 6) { alt.R.items.push(alt.item); alt.R.pack = alt.res; moved = true; }
      else { R.items = had; R.pack = hadPack; }
    }
    for (k = 0; k < left.length; k++) {
      var b2 = cheapest(left[k]);
      if (b2) { b2.R.items.push(b2.item); b2.R.pack = b2.res; left.splice(k--, 1); moved = true; }
    }
  }
  var shown = [];
  for (R of sides) {
    var order = []; for (i = 0; i < R.items.length; i++) order.push(i);
    order.sort(function (a, b) { return R.items[a].x - R.items[b].x; });
    for (i of order) {
      it = R.items[i]; var c = R.pack.cur[i]; r = it.rec;
      r.side = c.d > 0 ? "r" : "l"; r.w = c.w; r.h = c.h; r.el.style.maxWidth = c.mw + "px"; r.el.style.width = c.w + "px"; var kf = (r.fs && r.fs[c.mw]) || [], kb = r.el.firstChild.querySelector("b");
      r.el.firstChild.style.letterSpacing = kf[3] || ""; r.catS = kf[4] || r.cat; if (kb && kb.textContent !== r.catS) kb.textContent = r.catS;
      r.tx = c.d > 0 ? it.x + G.pad : it.x - G.pad - c.w; r.ty = R.dirY < 0 ? -R.pack.far[i] : R.pack.near[i];
      r.ci = it.j; r.lead = 2; r.ldx = c.d > 0 ? -G.pad : c.w + G.pad; r.ltop = R.dirY > 0; r.xe = r.xt = 0; r.q = [it.x, it.ay]; r.e = [it.x, r.ty];
      shown.push(r);
    }
  }
  if (S.trace) S.trace.push(sides.map(function (R) { return R.items.map(function (t) { return t.rec.key + "@" + Math.round(t.x) + "/" + t.j; }).join(" "); }).join(" || ") + " left:" + left.map(function (t) { return t.key; }).join(",") + " ms:" + Math.round(performance.now() - t0));
  return shown.length >= Math.min(3, cand.length) ? shown : null;
}
function gsxLbLayout(S, o, now) {
  var M = S.M, st = o.st, W = o.W, H = o.H, ins = o.bare ? { top: 0, right: 0, bottom: 0, left: 0 } : tr.insets;
  var cand = [], r, i, G;
  for (r of S.recs) {
    r.rc = null;
    if (!r.vis) continue;
    var A = o.anchors.get(r.key), rc = A ? gsxPartRect(r.part, A, o.cam, W, H) : null;
    if (rc) r.rc = [rc[0] - 4, rc[1] - 4, rc[2] + 4, rc[3] + 4];
    if (!r.dup) cand.push(r);
  }
  var prev = S.shown, shown = [], nLeft = 0, nTop = 0, mode = "dots";
  var midX = (ins.left + W - ins.right) / 2, foot = Math.max(ins.bottom, 0), ui = gsxLbUi(S, o, now);
  if (M.mode === "stairs" && cand.length) {
    // the caption takes the widest clear stretch at the foot of the view (beside the help button, not above it)
    var fl = ins.left + 8, fr = W - 8, fx = midX, fw = 0, fFoot = foot, fc;
    for (fc of ui) if (fc[3] > H - foot - M.capR * 0.7 && fc[1] < H - foot) { if (fc[0] > midX) fr = Math.min(fr, fc[0]); else if (fc[2] < midX) fl = Math.max(fl, fc[2]); else fw = -1; }
    if (fw === 0 && fr - fl >= 220) { fw = Math.min(460, fr - fl); fx = gsxLbClamp(midX, fl + fw / 2, fr - fw / 2); }
    else { var fUp = gsxLbCapFit(ui, midX, gsxLbClamp(W - ins.left - ins.right - 16, 200, 460), H - foot - M.capR, H - foot); fw = fUp[0]; fFoot = foot + fUp[1]; }
    var flags = gsxLbStairs(S, o, cand, ins, ui, [fx - fw / 2 - 6, H - fFoot - M.capR, fx + fw / 2 + 6, H]);
    if (flags) { shown = flags; nLeft = shown.length; mode = "cols"; S.capBox = { x: fx, w: fw, b: fFoot + 6 }; }
  }
  if (M.mode === "cols" && cand.length) {
    var xLt = ins.left + M.mx + M.colW, xRt = W - ins.right - M.mx - M.colW;      // inner edges of the two text blocks
    var xLe = xLt + 6 + M.stub, xRe = xRt - 6 - M.stub;                              // where the leaders bend
    var y0 = Math.max(ins.top, 0) + 8, y1 = H - foot - 8;
    // the caption sits at the foot of the view, between the columns where there is room, under them where not
    var cw = gsxLbClamp(Math.max(xRe - xLe - 2 * Math.round(10 + 18 * M.s), Math.min(W - ins.left - ins.right - 16, 340)), 200, 600);
    var capUp = gsxLbCapFit(ui, midX, cw, H - foot - M.capR, H - foot); cw = capUp[0]; foot += capUp[1];
    var capRc = [midX - cw / 2 - 6, H - foot - M.capR, midX + cw / 2 + 6, H];
    // rows are free where no part of the gun, no control and not the caption is in the way
    var blkL = [capRc], blkR = [capRc], c, band;
    for (c of ui) { blkL.push(c); blkR.push(c); }
    for (r of S.recs) {
      if (!r.rc) continue;
      var Ar = o.anchors.get(r.key);
      if (r.rc[0] < xLe + 2 && (band = gsxLbBand(S, r, Ar, o.cam, W, H, -1e9, xLe + 6))) blkL.push([-1e9, band[0] - 5, 1e9, band[1] + 5]);
      if (r.rc[2] > xRe - 2 && (band = gsxLbBand(S, r, Ar, o.cam, W, H, xRe - 6, 1e9))) blkR.push([-1e9, band[0] - 5, 1e9, band[1] + 5]);
    }
    // labels are measured before they are counted: narrow columns wrap many names onto two lines
    var want = Math.min(cand.length, st.labels ? 40 : 2 * M.main), sumH = 0;
    for (i = 0; i < want; i++) { r = cand[i]; if (!r.el) gsxLbEl(S, r); if (!r.n) { r.n = 1; r.side = r.side || "r"; gsxLbHead(r); } gsxLbSizeOf(r, M); sumH += r.h; }
    var rowH = Math.max(M.rowH, want ? sumH / want : 0);
    var slots = [], groups = [], capL = 0, capR = 0, capT = 0;
    var add = function (side, x0, x1, xE, blocks) {
      for (var fr of gsxLbFree(x0, x1, y0, y1, blocks, rowH)) {
        var n = Math.floor((fr[1] - fr[0] + M.gapMin) / (rowH + M.gapMin)); if (n < 1) continue;
        var g = { side: side, span: fr, xE: xE, xT: side ? xRt : xLt, list: [] }; groups.push(g);
        for (var q = 0; q < n; q++) slots.push([g, fr[0] + (q + 0.5) * (fr[1] - fr[0]) / n, (q ? 0 : 1) | (q === n - 1 ? 2 : 0)]);
        if (side) capR += n; else capL += n;
      }
    };
    if (xRe - xLe >= 20) add(0, ins.left, xLe + 2, xLe, blkL);
    if (M.tops && xRe - xLe - 20 >= M.colW) {
      // A row of places along the top edge between the columns, for parts that sit right under it. A place is
      // good where the edge above a part is clear; its label then stands just over that part.
      var nT = Math.floor((xRe - xLe - 20 + 14) / (M.colW + 14)), gT = (xRe - xLe - 20 - nT * M.colW) / (nT + 1);
      for (var qt = 0; qt < nT; qt++) {
        var tx0 = xLe + 10 + gT * (qt + 1) + M.colW * qt, blkT = [capRc];
        for (c of ui) blkT.push(c);
        for (r of S.recs) if (r.rc && r.rc[2] > tx0 - 6 && r.rc[0] < tx0 + M.colW + 6 && (band = gsxLbBand(S, r, o.anchors.get(r.key), o.cam, W, H, tx0 - 6, tx0 + M.colW + 6))) blkT.push([-1e9, band[0] - 5, 1e9, band[1] + 5]);
        var frT = gsxLbFree(tx0 - 6, tx0 + M.colW + 6, y0, y1, blkT, rowH + 10)[0];
        if (!frT || frT[0] > y0 + 1 || frT[1] > y0 + (y1 - y0) * 0.6) continue;
        var gt = { side: 2, span: frT, x0: tx0, w: M.colW, xE: 0, xT: 0, stub: M.stub, list: [] }; groups.push(gt); slots.push([gt, 0, 2]); capT++;
      }
    }
    if (xRe - xLe >= 20) add(1, xRe - 2, W - ins.right, xRe, blkR);
    var room = Math.min(want, st.labels ? capL + capR + capT : Math.min(capL + capR + capT, Math.min(capL, M.main) + Math.min(capR, M.main)));
    if (room >= Math.min(3, cand.length)) {
      mode = "cols";
      // Which parts, and which row for each: one pairing decides both. Every candidate is paired either with a
      // free row or with "not shown this time", so that the leaders are as short as they can be together.
      // Leaving a part out has a price that rises with how much the part matters (a listed add-on is all but
      // certain to show, a pin gives way easily), and the parts that matter most get the shortest leaders.
      // A label already up leans towards staying where it is.
      var pool = cand.slice(0, Math.min(want, room + 6));
      var obst = [{ rec: null, rc: capRc, w: 2, pt: null }], k;
      for (r of S.recs) if (r.rc) obst.push({ rec: r, rc: r.rc, pt: pool.indexOf(r) >= 0 ? r.sp[0] : null });
      for (G of groups) if (G.side === 2) obst.push({ rec: null, top: G, w: 1.5, pt: null, rc: [G.x0 - 3, Math.max(G.span[0], G.span[1] - 12 - rowH * 1.4), G.x0 + G.w + 3, G.span[1] - 6] });
      var unit = Math.max(150, (xRe - xLe) / 2);          // about the longest leader a part in the middle needs
      var wt = [1.5, 1.15, 1, 1], miss = [13 * unit, 2.6 * unit, 1.65 * unit, 0.9 * unit];
      var pair = function (pl, sl, rm) {
        // pairs the parts in pl with the places in sl or with "not shown"; rm: how many labels there may be
        var nP = pl.length, nS = sl.length, nB = Math.max(0, nS - rm), cost = [], a, b, q;
        for (a = 0; a < nP; a++) {
          q = pl[a]; var row = new Array(nS + nP);
          for (b = 0; b < nS; b++) row[b] = wt[q.tier] * (gsxLbReach(q, sl[b][0], sl[b][1] - q.h / 2, obst, sl[b][2])[0] + (q.placed && (q.grp || q.side) !== "lrt".charAt(sl[b][0].side) ? 36 : 0));
          for (b = 0; b < nP; b++) row[nS + b] = b === a ? miss[q.tier] * (q.placed ? 1.25 : 1) : 1e9;
          cost.push(row);
        }
        // rows beyond the number of labels this view is meant to carry are taken out of play (the least useful ones)
        for (a = 0; a < nB; a++) { var rowB = new Array(nS + nP); for (b = 0; b < nS + nP; b++) rowB[b] = b < nS ? 0 : 1e9; cost.push(rowB); }
        var at = gsxLbAssign(cost), out = [];
        for (a = 0; a < nP; a++) out.push(at[a] >= 0 && at[a] < nS && cost[a][at[a]] < 1e8 ? sl[at[a]] : null);
        if (S.trace) S.trace.push("slots " + sl.map(function (x, n) { return n + ":" + "LRT".charAt(x[0].side) + Math.round(x[1]) + "/" + x[2] + "[" + Math.round(x[0].span[0]) + "-" + Math.round(x[0].span[1]) + "]"; }).join(" ") + " room " + rm + " | " + pl.map(function (x, n) { return x.name.slice(0, 14) + "(t" + x.tier + (x.placed ? x.grp || x.side : "") + ")>" + at[n] + ": " + cost[n].slice(0, nS).map(function (v) { return v > 1e9 ? "-" : Math.round(v); }).join(",") + " miss " + Math.round(cost[n][nS + n]); }).join(" | "));
        return out;
      };
      var got = pair(pool, slots, room), tops = [];
      for (i = 0; i < pool.length; i++) if (got[i] && got[i][0].side === 2) { got[i][0].list.push(pool[i]); tops.push(pool[i]); }
      shown = [];
      // The top row first. Where its labels and their leaders stand is then something the columns keep off:
      // the parts that are left are paired with the columns' rows once more, this time around the top row.
      obst = obst.filter(function (ob) { return !ob.top; });
      for (G of groups) if (G.side === 2) for (r of G.list) {
        var ct = gsxLbReach(r, G, 0, obst, 2);
        if (ct[2] >= 2) {
          var bd = ct[2] === 2 ? 1 : -1;
          r.side = bd > 0 ? "l" : "r"; r.tx = bd > 0 ? G.x0 + G.w - r.w : G.x0; r.ty = ct[5];
          r.lead = 0; r.xt = bd > 0 ? G.x0 + G.w + 6 : G.x0 - 6; r.xe = ct[3]; r.ldx = 0;
        } else {
          r.side = "t"; r.tx = G.x0 + (G.w - r.w) / 2; r.ty = Math.max(G.span[0], G.span[1] - 10 - r.h);
          r.lead = 1; r.ldx = ct[3] - r.tx; r.xe = r.xt = 0;
        }
        r.grp = "t"; r.ci = ct[1]; r.e = [ct[3], ct[4]]; r.q = r.sp[r.ci]; r.ltop = false;
        obst.push({ rec: r, w: 3, pt: null, rc: [r.tx - 4, r.ty - 3, r.tx + r.w + 4, r.ty + r.h + 3] });
        obst.push({ rec: r, seg: [r.e, r.q], w: 140 });
      }
      if (tops.length) {
        pool = pool.filter(function (x) { return tops.indexOf(x) < 0; });
        got = pair(pool, slots.filter(function (x) { return x[0].side !== 2; }), room - tops.length);
      }
      for (i = 0; i < pool.length; i++) if (got[i] && got[i][0].side !== 2) got[i][0].list.push(pool[i]);
      for (G of groups) {
        var list = G.list;
        if (G.side === 2) continue;
        // a stack that turned out too tall (two-line names) gives up its least important label
        for (;;) {
          var sum = 0; for (r of list) sum += r.h;
          if (list.length < 2 || sum + (list.length - 1) * M.gapMin <= G.span[1] - G.span[0]) break;
          var worst = 0; for (i = 1; i < list.length; i++) if (S.recs.indexOf(list[i]) > S.recs.indexOf(list[worst])) worst = i;
          list.splice(worst, 1);
        }
        gsxLbColumn(list, M, G, obst);
      }
      // Leaders from two different stacks that still cross (the pairing weighs more than length alone): the two
      // labels trade places, as long as that leaves fewer crossings than before.
      var all = [], crossings = function () {
        var nX = 0;
        for (var a = 0; a < all.length; a++) for (var b = a + 1; b < all.length; b++) if (gsxLbCross(all[a][0].e, all[a][0].q, all[b][0].e, all[b][0].q)) nX++;
        return nX;
      };
      for (G of groups) for (r of G.list) all.push([r, G]);
      for (var pass = 0, nX = crossings(); pass < 8 && nX > 0; pass++) {
        var done = false;
        for (var ia = 0; ia < all.length && !done; ia++) for (var ib = ia + 1; ib < all.length && !done; ib++) {
          var A1 = all[ia], B1 = all[ib];
          if (A1[1] === B1[1] || A1[1].side === 2 || B1[1].side === 2 || !gsxLbCross(A1[0].e, A1[0].q, B1[0].e, B1[0].q)) continue;
          var la = A1[1].list, lb = B1[1].list, pa = la.indexOf(A1[0]), pb = lb.indexOf(B1[0]);
          la[pa] = B1[0]; lb[pb] = A1[0];
          gsxLbColumn(la, M, A1[1], obst, true); gsxLbColumn(lb, M, B1[1], obst, true);
          var ga = A1[1]; A1[1] = B1[1]; B1[1] = ga;
          var nNow = crossings();
          if (nNow < nX) { nX = nNow; done = true; }
          else {
            la[pa] = A1[0]; lb[pb] = B1[0]; ga = A1[1]; A1[1] = B1[1]; B1[1] = ga;
            gsxLbColumn(la, M, A1[1], obst, true); gsxLbColumn(lb, M, B1[1], obst, true);
          }
        }
        if (!done) break;
      }
      for (G of groups) {
        if (G.side === 2) continue;
        for (r of G.list) {
          if (G.side) { r.side = "r"; r.tx = xRt; r.xt = xRt - 6; r.xe = xRe; }
          else { r.side = "l"; r.tx = xLt - r.w; r.xt = xLt + 6; r.xe = xLe; }
          r.grp = r.side;
        }
      }
      for (G of groups) for (r of G.list) { shown.push(r); if (G.side === 2) nTop++; else if (!G.side) nLeft++; }
      S.capBox = { x: midX, w: cw, b: foot + 6 };
    }
  }
  if (mode === "dots" && cand.length) {
    // no room for columns: a dot on each main part; the part being described carries its label beside it
    shown = cand.slice(0, st.labels ? 16 : 10);
    shown.sort(function (a, b) { return a.sp[0][0] - b.sp[0][0] || a.sp[0][1] - b.sp[0][1]; });
    for (r of shown) { r.side = ""; r.ci = 0; }
    var dw = gsxLbClamp(W - ins.left - ins.right - 16, 200, M.mini ? 230 : 460), dUp = gsxLbCapFit(ui, midX, dw, H - foot - M.capR, H - foot);
    S.capBox = { x: midX, w: dUp[0], b: foot + dUp[1] + 4 };
  }
  S.mode = mode;
  // numbers follow reading order; labels that are new start their draw-on, labels that left fade
  var keep = new Set(shown), cur = S.shown[S.ti] || null, rank = 0;
  for (i = 0; i < shown.length; i++) {
    r = shown[i]; r.n = i + 1;
    if (r.el && mode === "cols") gsxLbHead(r);
    if (!r.placed) {
      r.placed = true; r.x = r.tx; r.y = r.ty; r.tOut = -1;
      r.t0 = S.fresh ? S.tOn + (mode === "cols" ? (i < nLeft ? i : i < nLeft + nTop ? i - nLeft : i - nLeft - nTop) : rank++) * GSX_LB.stagger : now;
    }
  }
  for (r of prev) if (!keep.has(r)) { r.placed = false; r.tOut = now; S.gone.push(r); }
  S.shown = shown; S.fresh = false;
  // the walk-through starts at 01; once it is under way it stays with the part it is on
  var ni = cur && S.walked ? shown.indexOf(cur) : -1;
  S.ti = ni >= 0 ? ni : S.walked ? Math.min(S.ti, Math.max(0, shown.length - 1)) : 0;
  var cs = S.cap.style, cb = S.capBox;
  if (cb) {
    var cwNow = Math.round(cb.w) + "px", cwNew = cs.width !== cwNow;
    cs.width = cwNow; cs.left = Math.round(cb.x - cb.w / 2) + "px"; cs.bottom = Math.round(cb.b) + "px";
    if (cwNew) gsxLbCapTune(S);
  }
}
// A label beside a part, for the part being described where the columns do not carry it (narrow views, or a
// small part that has no label of its own): tries the corners around the part and takes the first clear one.
function gsxLbFloat(S, rec, W, H, top, bot) {
  var fl = S.fl, k = fl.firstChild, n = fl.lastChild;
  if (fl.__for !== rec.key) { fl.__for = rec.key; k.textContent = rec.cat; n.textContent = rec.name; fl.__w = 0; }
  if (!fl.__w) { fl.style.visibility = "hidden"; fl.__w = Math.ceil(fl.offsetWidth) || 80; fl.__h = Math.ceil(fl.offsetHeight) || 30; }
  var w = fl.__w, h = fl.__h, ax = rec.ax, ay = rec.ay, best = null, bestC = 1e18;
  var D = [[1, -1], [-1, -1], [1, 1], [-1, 1]], Ls = [30, 52, 18, 84];
  // the corner where the label covers the least of the other parts and of the labels already standing
  for (var li = 0; li < Ls.length; li++) for (var di = 0; di < 4; di++) {
    var dx = D[di][0], dy = D[di][1], ex = ax + dx * Ls[li] * 0.8, ey = ay + dy * Ls[li] * 0.6;
    var x0 = dx > 0 ? ex + 14 : ex - 14 - w, y0 = ey - h * 0.62;
    if (x0 < 6 || x0 + w > W - 6 || y0 < top + 4 || y0 + h > bot - 4) continue;
    var c = li * 40 + di * 6, q, ox, oy;
    for (q of S.recs) {
      if (q === rec || !q.rc) continue;
      ox = Math.min(x0 + w, q.rc[2]) - Math.max(x0, q.rc[0]); oy = Math.min(y0 + h, q.rc[3]) - Math.max(y0, q.rc[1]);
      if (ox > 0 && oy > 0) c += ox * oy * 0.5;
    }
    if (S.mode === "cols") for (q of S.shown) {
      if (!q.el) continue;
      ox = Math.min(x0 + w, q.tx + q.w) - Math.max(x0, q.tx); oy = Math.min(y0 + h, q.ty + q.h) - Math.max(y0, q.ty);
      if (ox > 0 && oy > 0) c += ox * oy;
      if (q !== rec && q.gotA) c += 1.2 * gsxLbInside(q.ax, q.ay, q.lead ? q.tx + q.ldx : q.xe, q.lead ? (q.ltop ? q.ty : q.ty + q.h) : q.ty + q.mid, [x0 - 3, y0 - 2, x0 + w + 3, y0 + h + 2]);
    }
    if (c < bestC) { bestC = c; best = { x: x0, y: y0, ex: ex, ey: ey, tx: dx > 0 ? ex + 10 : ex - 10, side: dx > 0 ? "r" : "l" }; }
  }
  if (!best) best = { x: gsxLbClamp(ax - w / 2, 6, W - 6 - w), y: gsxLbClamp(ay - h - 26, top + 4, bot - h - 4), ex: ax, ey: ay - 22, tx: ax, side: "r" };
  fl.setAttribute("data-side", best.side); fl.setAttribute("data-on", "");
  return best;
}

// ---------- the caption and the walk-through
function gsxLbGo(S, d) {
  var n = S.shown.length; if (!n) return;
  S.ti = ((S.ti + d) % n + n) % n; S.stepT = performance.now(); S.hoverKey = null; S.walked = true;
}
function gsxLbPin(S, key) {
  // a click (or a tap) on a label: the walk-through goes to that part and waits there; again lets it run on
  var i = -1; for (var j = 0; j < S.shown.length; j++) if (S.shown[j].key === key) i = j;
  if (i < 0) return;
  try {
    // with a part selected (its choices are open), the labels pick the part: a click moves the selection
    var st = ue.getState();
    if (st.selected && S.ctx === "ov") { if (st.selected !== key) st.select(key); S.ti = i; S.walked = true; lu(); return; }
  } catch (e) {}
  if (S.ti === i && !S.auto) { S.auto = true; S.userPaused = false; }
  else { S.ti = i; S.auto = false; S.userPaused = true; }
  S.stepT = performance.now(); S.walked = true;
  gsxLbCapRun(S); try { lu(); } catch (e) {}
}
function gsxLbHover(S, key, on) {
  try {
    if (on) S.hoverKey = key;
    else if (S.hoverKey === key) { S.hoverKey = null; S.stepT = performance.now(); }
    lu();
  } catch (e) {}
}
function gsxLbCapRun(S) {
  // the thin bar under the caption runs while the walk-through is counting down to the next part
  var cap = S.cap; if (!cap) return;
  var b = cap.querySelector("[data-act=play]"), run = S.on && S.auto && !S.userOn && S.shown.length > 1 && !gsxLbReduce();
  if (b) {
    var sig = S.auto ? "p" : "g";
    if (b.__sig !== sig) {
      b.__sig = sig;
      b.innerHTML = S.auto ? gsxLbIcon("M9 6v12M15 6v12") : gsxLbIcon("M8 5.5v13l10.5-6.5z");
      b.setAttribute("aria-label", S.auto ? "Pause the walk-through" : "Play the walk-through");
    }
  }
  cap.removeAttribute("data-run");
  if (run) { void cap.offsetWidth; cap.setAttribute("data-run", ""); }
}
function gsxLbCapTune(S) {
  // what hangs on the caption's width: whether its category fits, and whether its name takes two lines
  var cap = S.cap; if (!cap || S.capCat == null) return;
  var ck = cap.querySelector(".gsx-lbc-k"), nm = cap.querySelector(".gsx-lbc-n");
  if (ck) gsxLbFit(ck, ck, S.capCat);
  if (nm) { if (nm.offsetHeight > (S.M ? S.M.cn : 17) * 1.7) cap.setAttribute("data-n2", ""); else cap.removeAttribute("data-n2"); }
}
function gsxLbCaption(S, rec) {
  var cap = S.cap; if (!cap) return;
  var q = function (c) { return cap.querySelector(c); }, n = S.shown.length, i = S.shown.indexOf(rec);
  q(".gsx-lbc-i").textContent = i >= 0 ? (i < 9 ? "0" : "") + (i + 1) + " / " + (n < 10 ? "0" : "") + n : "\u2022";
  S.capCat = String(rec.cat || ""); q(".gsx-lbc-k").textContent = S.capCat;
  gsxLbName(q(".gsx-lbc-n"), rec.name);
  gsxLbCapTune(S);
  q(".gsx-lbc-d").textContent = rec.desc;
  var w = q(".gsx-lbc-w"); w.textContent = "";
  if (rec.note) { var b = document.createElement("b"); b.textContent = rec.noteK; w.appendChild(b); w.appendChild(document.createTextNode(rec.note)); }
  var inn = q(".gsx-lbc-in"); inn.classList.remove("gsx-lbc-swap"); void inn.offsetWidth; inn.classList.add("gsx-lbc-swap");
}
function gsxLbTick() {
  // runs four times a second while the labels are up: moves the walk-through on when its time is up
  var S = gsxLbS;
  try {
    if (S.on && (!S.box || !S.box.isConnected)) { S.on = false; gsxLbClose(S); gsxLbHide(S); return; }   // the view went away
    if (!S.on || !S.shown.length) return;
    var now = performance.now();
    if (typeof document !== "undefined" && document.hidden) { S.stepT = now; return; }
    if (!S.auto || S.userOn || S.shown.length < 2 || now < S.readyT) { if (S.userOn || now < S.readyT) S.stepT = now; return; }
    if (now - S.stepT >= GSX_LB.step) { gsxLbGo(S, 1); lu(); }
  } catch (e) {}
}
function gsxLbActive(S, st, now) {
  var own = st.hovered || null;                                                  // the pointer is on a part in the 3D view
  var user = own || S.hoverKey || st.selected || null, cur = S.shown[S.ti] || null, key = user || (cur && S.settled && now >= S.readyT - 600 ? cur.key : null);
  var was = S.userOn; S.userOn = !!user; S.pointing = !!(own || S.hoverKey);
  if (key !== S.active) {
    var old = S.active; S.active = key; S.pulseT = now;
    for (var r of S.shown) if (r.el) { if (r.key === key) r.el.setAttribute("data-on", ""); else if (r.key === old) r.el.removeAttribute("data-on"); }
  }
  // the 3D view lights the same part (through a key of its own: the app's hover would bring its tooltip up)
  if ((st.gsxLbOn || null) !== (key || null)) ue.setState({ gsxLbOn: key || null });
  var rec = null; if (key) for (var q of S.recs) if (q.key === key) { rec = q; break; }
  var sig = key ? key + "/" + S.shown.length + "/" + (rec ? S.shown.indexOf(rec) : -1) : "";
  if (sig !== S.capFor) {
    S.capFor = sig;
    if (rec) { gsxLbCaption(S, rec); S.cap.setAttribute("data-show", ""); } else S.cap.removeAttribute("data-show");
    gsxLbCapRun(S);
  } else if (was !== S.userOn) gsxLbCapRun(S);
  return rec;
}

// ---------- drawing
function gsxLbAccent(S) {
  try {
    var c = getComputedStyle(S.box).getPropertyValue("--lb-acc"), p = document.createElement("span");
    p.style.color = c || "#2e9bff"; S.box.appendChild(p);
    var m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)/.exec(getComputedStyle(p).color); S.box.removeChild(p);
    if (m) S.accent = [Math.round(+m[1]), Math.round(+m[2]), Math.round(+m[3])];
  } catch (e) {}
}
function gsxLbPaint(S, o, now) {
  var M = S.M, W = o.W, H = o.H, cv = S.cv, g = S.g, reduce = gsxLbReduce(), busy = false;
  var dpr = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(W * dpr), ch = Math.round(H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; cv.style.width = W + "px"; cv.style.height = H + "px"; }
  var ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  var dt = S.lastT ? Math.min(100, now - S.lastT) : 16, kf = reduce ? 1 : 1 - Math.exp(-dt / 95); S.lastT = now;
  var acc = S.accent, active = S.active, anyUser = S.pointing, r, i;
  var line = function (pts, k, col, lw) {
    // draws the first k (0..1) of a polyline, by length
    var tot = 0, j, seg = [];
    for (j = 1; j < pts.length; j++) { var d = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); seg.push(d); tot += d; }
    var left = tot * k; if (left <= 0) return;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (j = 1; j < pts.length; j++) {
      var s = seg[j - 1];
      if (left >= s) { ctx.lineTo(pts[j][0], pts[j][1]); left -= s; }
      else { var f = s > 0 ? left / s : 0; ctx.lineTo(pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f); break; }
    }
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
  };
  var dot = function (x, y, a, on, k) {
    if (a <= 0) return;
    ctx.beginPath(); ctx.arc(x, y, 5.4 * k, 0, 6.2832); ctx.fillStyle = "rgba(4,6,9," + 0.5 * a + ")"; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, on ? 5.2 * k : 4.4 * k, 0, 6.2832);
    ctx.lineWidth = on ? 1.4 : 1; ctx.strokeStyle = on ? "rgba(" + acc[0] + "," + acc[1] + "," + acc[2] + "," + a + ")" : "rgba(236,240,246," + 0.5 * a + ")"; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, on ? 2.1 * k : 1.7 * k, 0, 6.2832);
    ctx.fillStyle = on ? "rgba(" + acc[0] + "," + acc[1] + "," + acc[2] + "," + a + ")" : "rgba(244,247,251," + 0.95 * a + ")"; ctx.fill();
  };
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  // labels on their way out
  for (i = S.gone.length - 1; i >= 0; i--) {
    r = S.gone[i]; var ga = r.placed ? 0 : 1 - (now - r.tOut) / 150;
    if (ga <= 0 || !r.el) { if (r.el && !r.placed) { r.el.style.opacity = "0"; r.el.style.visibility = "hidden"; } S.gone.splice(i, 1); continue; }
    r.el.style.opacity = String(ga * g); busy = true;
  }
  var cols = S.mode === "cols", flRec = null;
  for (r of S.shown) {
    var p = reduce ? (now >= r.t0 ? 1 : 0) : gsxLbClamp((now - r.t0) / GSX_LB.draw, 0, 1);
    if (p < 1) busy = true;
    var on = r.key === active, dim = active && !on ? (anyUser ? 0.5 : 0.84) : 1;
    var lk = gsxLbEase(p / 0.62), ta = gsxLbClamp((p - 0.38) / 0.62, 0, 1), dk = gsxLbEase(p / 0.3);
    if (!r.gotA) continue;
    if (cols && r.el) {
      if (Math.abs(r.ty - r.y) > 0.4 || Math.abs(r.tx - r.x) > 0.4) { r.y += (r.ty - r.y) * kf; r.x += (r.tx - r.x) * kf; busy = true; } else { r.y = r.ty; r.x = r.tx; }
      var ym = Math.round(r.y + r.mid) + 0.5, slide = (1 - gsxLbEase(ta)) * (r.side === "l" ? 7 : r.side === "t" ? 0 : -7), rise = r.side === "t" ? (1 - gsxLbEase(ta)) * 6 : 0;
      var a = g * dim;
      line(r.lead === 2 ? [[r.ax, r.ay], [r.x + r.ldx, r.ltop ? r.y + r.h - 3 : r.y + 3]] : r.lead ? [[r.ax, r.ay], [r.x + r.ldx, r.ltop ? r.y - 1 : r.y + r.h + 1]] : [[r.ax, r.ay], [r.xe, ym], [r.xt, ym]], lk, on ? "rgba(" + acc[0] + "," + acc[1] + "," + acc[2] + "," + 0.95 * g + ")" : "rgba(226,232,240," + 0.56 * a + ")", on ? 1.3 : 1);
      dot(r.ax, r.ay, g * (on ? 1 : dim), on, dk);
      var es = r.el.style;
      es.visibility = ta > 0 && g > 0 ? "visible" : "hidden";
      es.opacity = String(Math.round(ta * a * 1000) / 1000);
      es.transform = "translate(" + Math.round(r.x + slide) + "px," + Math.round(r.y - rise) + "px)";
    } else {
      dot(r.ax, r.ay, g * (on ? 1 : dim), on, dk);
    }
    if (on && now - S.pulseT < 700 && !reduce) {
      var pk = (now - S.pulseT) / 700;
      ctx.beginPath(); ctx.arc(r.ax, r.ay, 6 + 13 * gsxLbEase(pk), 0, 6.2832);
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(" + acc[0] + "," + acc[1] + "," + acc[2] + "," + 0.6 * (1 - pk) * g + ")"; ctx.stroke(); busy = true;
    }
  }
  // the part being described, where it has no label in a column
  var ar = S.activeRec, fl = S.fl;
  if (ar && ar.gotA && g > 0 && (!cols || S.shown.indexOf(ar) < 0)) {
    var top = (o.bare ? 0 : tr.insets.top) || 0, bot = H - ((o.bare ? 0 : tr.insets.bottom) || 0) - (S.cap.offsetHeight || 110);
    var key = ar.key + "|" + Math.round(ar.ax / 14) + "|" + Math.round(ar.ay / 14) + "|" + W;
    if (!S.flAt || S.flAt.key !== key) { S.flAt = gsxLbFloat(S, ar, W, H, top, bot); S.flAt.key = key; S.flAt.t = S.flFor === ar.key ? S.flAt.t0 || now : now; S.flAt.t0 = S.flAt.t; S.flFor = ar.key; }
    var F = S.flAt, fp = reduce ? 1 : gsxLbClamp((now - F.t) / 300, 0, 1); if (fp < 1) busy = true;
    if (S.shown.indexOf(ar) < 0) dot(ar.ax, ar.ay, g, true, 1);
    line([[ar.ax, ar.ay], [F.ex, F.ey], [F.tx, F.ey]], gsxLbEase(fp), "rgba(" + acc[0] + "," + acc[1] + "," + acc[2] + "," + 0.95 * g + ")", 1.3);
    fl.style.visibility = "visible"; fl.style.opacity = String(gsxLbEase(fp) * g);
    fl.style.transform = "translate(" + Math.round(F.x) + "px," + Math.round(F.y) + "px)";
  } else if (fl.style.visibility !== "hidden") { fl.style.visibility = "hidden"; fl.style.opacity = "0"; S.flAt = null; S.flFor = null; }
  if (busy || g < 1) { try { lu(); } catch (e) {} }
}

// ---------- coming and going
function gsxLbOpen(S, o, now) {
  var st = o.st;
  if (!S.box || !S.box.isConnected || S.host !== o.root) gsxLbDom(S, o.root);
  S.box.style.display = ""; gsxLbAccent(S);
  if (o.els) { o.els.forEach(function (el) { o.hide(el); }); try { gsxTagSt.clear(); gsxTagCanvas(o.root, o.W, o.H); } catch (e) {} }
  for (var r of S.recs) { r.placed = false; if (r.el) { r.el.style.opacity = "0"; r.el.style.visibility = "hidden"; r.el.removeAttribute("data-on"); } }
  S.shown = []; S.gone = []; S.lsig = ""; S.fresh = true; S.active = null; S.capFor = null; S.hoverKey = null; S.ti = 0; S.lastT = 0; S.walked = false; S.settled = false;
  S.auto = !S.userPaused && !gsxLbReduce();
  S.tOn = now; S.spinView = false;
  if (st.spin) {
    // the turning model on the landing page comes to rest side-on, and the labels wait for it
    try { st.setView(st.view && st.view.name ? st.view.name : "hero"); S.tOn = now + 420; S.spinView = true; } catch (e) {}
  }
  S.readyT = S.tOn + 1500; S.stepT = S.readyT;
  // the app's chip that names the part under the pointer steps aside: the labels say it, and more
  try { if (S.live && S.live !== o.root.parentElement) S.live.classList.remove("gsx-lb-live"); S.live = o.root.parentElement; if (S.live) S.live.classList.add("gsx-lb-live"); } catch (e) {}
  if (!S.timer) S.timer = setInterval(gsxLbTick, 250);
}
function gsxLbClose(S) {
  try {
    if (S.timer) { clearInterval(S.timer); S.timer = 0; }
    if (S.live) { S.live.classList.remove("gsx-lb-live"); S.live = null; }
    if (ue.getState().gsxLbOn) ue.setState({ gsxLbOn: null });
    S.hoverKey = null; S.active = null; S.userOn = false;
    if (S.cap) { S.cap.removeAttribute("data-show"); S.cap.removeAttribute("data-run"); }
  } catch (e) {}
}
function gsxLbHide(S) {
  if (S.box) S.box.style.display = "none";
  for (var r of S.recs) { r.placed = false; if (r.el) { r.el.style.opacity = "0"; r.el.style.visibility = "hidden"; } }
  S.shown = []; S.gone = []; S.tOff = -1; S.g = 0; S.capFor = null;
  if (S.fl) { S.fl.style.visibility = "hidden"; S.flAt = null; }
}
function gsxLbRun(S, o) {
  var st = o.st, W = o.W, H = o.H, now = performance.now(), ex = st.explode || 0;
  S.ctx = o.bare ? "home" : "ov";
  if (S.skip && ex < 0.5) S.skip = false;
  var M = gsxLbMetrics(W, H, o.bare ? 0 : (tr.insets.left || 0) + (tr.insets.right || 0));
  // A selected part keeps the labels where they stand in columns: it becomes the part they describe. On a
  // narrow view the app's sheet of choices takes the room, and the app's own callouts carry on as before.
  var ok = st.status === "ready" && !st.preview && (!st.selected || M.mode === "cols") && !st.isolate && !S.skip && W >= 250 && H >= 220 && !!o.cam && !!o.root && o.root.isConnected &&
    !(typeof gsxAimS !== "undefined" && gsxAimS.on) && !(st.view && st.view.name === "shooter");
  var want = ok && (S.on ? ex >= GSX_LB.offAt : ex >= GSX_LB.onAt);
  if (want && !S.on) { S.on = true; S.tOff = -1; gsxLbOpen(S, o, now); }
  else if (!want && S.on) { S.on = false; S.tOff = now; gsxLbClose(S); }
  if (!S.on) {
    var g = S.tOff < 0 ? 0 : 1 - (now - S.tOff) / GSX_LB.fade;
    if (g <= 0 || !S.box || !S.box.isConnected) { if (S.box && S.box.style.display !== "none") gsxLbHide(S); return false; }
    S.g = g; gsxLbPaint(S, o, now); return true;
  }
  S.g = 1;
  if (!S.box.isConnected || S.host !== o.root) { gsxLbDom(S, o.root); S.box.style.display = ""; S.fresh = true; }
  // the records follow the build on screen
  var feat = "";
  if (S.parts !== o.parts || S.def !== st.def || S.build !== st.build) { gsxLbBuild(S, o.parts, st); S.fresh = S.fresh || now - S.tOn < 400; }
  if (M.sig !== S.msig) { S.M = M; S.msig = M.sig; gsxLbMeasure(S, M); }
  M = S.M;
  // where every part is on screen this frame
  var cam = o.cam, v = S.v3 || (S.v3 = new G()), e = cam.matrixWorldInverse.elements, sig = "", i, r;
  for (i = 0; i < 16; i++) sig += Math.round(e[i] * 2000) + ",";
  sig += Math.round(ex * 200) + "," + Math.round(cam.projectionMatrix.elements[5] * 500);
  if (sig !== S.camSig) { S.camSig = sig; S.moveT = now; }
  var rest = now - S.moveT > 160, hid = 0;
  for (r of S.recs) {
    var A = o.anchors.get(r.key); r.vis = false; r.gotA = false;
    if (!A || st.hidden[r.key]) { if (st.hidden[r.key]) hid++; continue; }
    var pts = gsxLbPts(r.part);
    for (var j = 0; j < 3; j++) {
      if (pts) v.set(pts[j][0], pts[j][1], pts[j][2]); else v.copy(A.local);
      A.group.localToWorld(v).project(cam);
      r.sp[j] = v.z > 1 ? null : [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H];
    }
    r.vis = !!r.sp[0];
  }
  var lsig = M.sig + "|" + (st.labels ? 1 : 0) + "|" + hid + "|" + (o.clear ? o.clear.length : 0) + "|" + (o.bare ? "" : [tr.insets.top, tr.insets.right, tr.insets.bottom, tr.insets.left].join(","));
  if (now >= S.tOn && (S.fresh || lsig !== S.lsig || (rest && S.rsig !== S.camSig))) {
    gsxLbLayout(S, o, now); S.lsig = lsig; S.rsig = S.camSig;
    if (rest && !S.settled) { S.settled = true; if (!S.walked) { S.readyT = Math.max(S.readyT, now + 300); S.stepT = S.readyT; } }
  }
  if (!S.settled && now > S.tOn + 2600) S.settled = true;
  for (r of S.shown) { var sp = r.sp[r.ci] || r.sp[0]; if (sp) { r.ax = sp[0]; r.ay = sp[1]; r.gotA = true; } }
  var act = now >= S.tOn ? gsxLbActive(S, st, now) : null;
  if (act && !act.gotA && act.sp[0]) { act.ax = act.sp[0][0]; act.ay = act.sp[0][1]; act.gotA = true; }
  S.activeRec = act;
  gsxLbPaint(S, o, now);
  if (now < S.tOn) { try { lu(); } catch (x) {} }
  return true;
}
function gsxLbFrame(o) {
  var S = gsxLbS;
  if (S.dead) return false;
  try { return gsxLbRun(S, o); }
  catch (e) {
    // anything unexpected: step aside for good and leave the app's own callouts in charge
    S.dead = true; S.err = String((e && e.stack) || e); S.on = false;
    try { console.error("gsxLb", e); } catch (x) {}
    try { gsxLbClose(S); if (S.box && S.box.parentNode) S.box.parentNode.removeChild(S.box); } catch (x) {}
    return false;
  }
}
// The landing page's figure has no overlay of its own; its frames come here.
function gsxLbBare(gl) {
  var S = gsxLbS;
  if (S.dead) return;
  try {
    var cvs = gl && gl.domElement; if (!cvs) return;
    if (S.bareCanvas !== cvs || (S.bareHost && !S.bareHost.isConnected)) {
      var h = cvs.parentElement && cvs.parentElement.parentElement ? cvs.parentElement.parentElement.parentElement : null;
      S.bareCanvas = cvs; S.bareHost = h && h.classList && h.classList.contains("gsxh-canvas") ? h : null;
    }
    if (!S.bareHost) { if (S.on) { S.on = false; gsxLbClose(S); gsxLbHide(S); } S.ctx = null; return; }
    var st = ue.getState();
    gsxLbFrame({ bare: true, parts: (st.preview || st).assembly.parts, anchors: tr.anchors, st: st, cam: tr.camera, W: tr.width, H: tr.height, clear: [], root: S.bareHost });
  } catch (e) {}
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxLb = gsxLbS; } catch (e) {}
