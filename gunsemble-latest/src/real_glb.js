// ---------------------------------------------------------------------------------------------
// Real 3D model files for parts (2026-12-18). The base app already draws a product from a GLB file when it has a
// record for it: HRt lists the records, jRt fetches and checks a file, vKe draws it in the part's place and the
// part's own shapes hide once it is ready. This adds:
//   - the records (GSX_GLB), and finds each file next to the page, wherever the page is served from;
//   - the studio's own materials on the model: tools/usd2glb_fit.py names every merged mesh's material
//     gsx:<key>[:<variant>] (black hard-coat, steel, rubber, glass, the reticle's red), so the model takes the same
//     finish, surface layer and hover glow as the rest of the gun; decal and rubber maps are kept on top;
//   - the meshes tagged like the app's own parts (part, material, lot seed), so the aim view hides the reticle's
//     studio glow and clears the glass on them as it does on a drawn optic;
//   - where the model's window really is, for the aim view (gsxGlbOn) and the zero card's sight height (gsxGlbAxisY);
//   - a credit line for the model's author while the model is on screen (the CC BY licence asks for one).
// A model is used only for its exact product id: one file, one product, on the platforms that already offer it.
var GSX_GLB = {
  "op-exps3": {
    id: "nixo-eotech-exps3", url: "/models/eotech-exps3.glb", name: "EOTech EXPS3",
    // Part mm, as tools/usd2glb_fit.py prints them: x toward the muzzle, y up from the rail top, z to the gun's right.
    // The model is scaled to EOTech's published 3.8 x 2.3 x 2.9 in; its reticle sits 45 mm over the rail top
    // (EOTech: "7mm raised quick detach base for lower 1/3 iron sight co-witness").
    axis: [-8.16, 45.01, 0], box: [[-46.06, -10.18, -30.71], [49.46, 64.32, 29.56]],
    // the window opening (the glass panes run on under the hood's frame), measured on a section of the model
    win: [29.8, 23.3], tris: 131471,
    credit: { title: "( FREE ) EOTECH HWS EXPS3\u2122 Holographic Sight", by: "NIXO", url: "https://sketchfab.com/3d-models/free-eotech-hws-exps3tm-holographic-sight-9067cce773a84154ae7dcd4e09430df5" }
  }
};
var GSX_GLB_LIC = { name: "CC BY 4.0", spdx: "CC-BY-4.0", url: "https://creativecommons.org/licenses/by/4.0/" };
function gsxGlbRecs() {
  var out = [];
  try {
    Object.keys(GSX_GLB).forEach(function (pid) {
      var g = GSX_GLB[pid];
      out.push({
        id: g.id, productId: pid, url: g.url, format: "glb",
        license: { name: GSX_GLB_LIC.name, spdx: GSX_GLB_LIC.spdx, url: GSX_GLB_LIC.url, holder: g.credit.by, grant: "licensed",
          attribution: "\u201c" + g.credit.title + "\u201d by " + g.credit.by + ", " + GSX_GLB_LIC.name + ": rescaled, merged and given Gunsemble's materials." },
        source: g.credit.url, fidelity: "illustrative", scaleMm: 1, rotate: [0, 0, 0], offsetMm: [0, 0, 0], maxTriangles: g.tris + 2000
      });
    });
  } catch (e) { gsxRErr("gsxGlbRecs", e); }
  return out;
}
// A record names a site path (/models/...); the files sit next to the page (the preview link, the artifact, a test server)
function gsxGlbUrl(u) {
  try { if (typeof u === "string" && u.charAt(0) === "/" && u.charAt(1) !== "/") return new URL(u.slice(1), document.baseURI).href; } catch (e) {}
  return u;
}

// ---------- the studio's materials on the model
var gsxGlbSrc = new WeakMap(), gsxGlbTexC = new Map();
// a studio material with the model's own decal or rubber map on it (one per material and map, kept)
function gsxGlbTex(base, src) {
  var k = base.uuid + "|" + (src.map ? src.map.uuid : "") + "|" + (src.normalMap ? src.normalMap.uuid : "");
  var n = gsxGlbTexC.get(k);
  if (n) return n;
  n = gsxPrClone(base.clone(), base);
  // decal maps are laid onto the hard-coat colour in the file, so they are the colour itself
  if (src.map) { n.map = src.map; n.color.set(0xffffff); }
  if (src.normalMap) { n.normalMap = src.normalMap; n.normalScale.copy(src.normalScale); }
  n.name = base.name + "+" + src.name;
  n.needsUpdate = true;
  gsxGlbTexC.set(k, n);
  return n;
}
// run on every draw of the model (cheap: a dozen meshes): finish, hover and selection follow the part's own
function gsxGlbMats(root, fin, look, part) {
  if (!root) return;
  try {
    root.traverse(function (o) {
      if (!o.isMesh) return;
      var src = gsxGlbSrc.get(o);
      if (!src) { src = o.material; gsxGlbSrc.set(o, src); }
      var m = /^gsx:([A-Za-z]+)(?::(\S+))?$/.exec((src && src.name) || "");
      if (!m) return;
      var key = m[1];
      if (o.material && o.material.name === "gsx-aim-glass") return; // the aim view's clear window stays while it is open
      var base = SDe(key, fin || {});
      o.material = MDe(src.map || src.normalMap ? gsxGlbTex(base, src) : base, look || "none");
      var g = o.geometry;
      if (g && g.userData && !g.userData.gsxPart) { gsxPrGeo(g, (part && part.key) || "optic", key); g.userData.gsxGlb = 1; }
      o.castShadow = o.receiveShadow = key !== "glass";
      o.renderOrder = key === "glass" ? 2 : 0;
    });
  } catch (e) { gsxRErr("gsxGlbMats", e); }
}

// ---------- which parts show a model file now (part key -> product id), for the aim view and the credit line
var gsxGlbLiveM = new Map();
function gsxGlbLive(rec, part, ready) {
  if (!rec || !part || !ready) return;
  var key = part.key, pid = rec.productId;
  gsxGlbLiveM.set(key, pid);
  gsxGlbChanged();
  return function () { if (gsxGlbLiveM.get(key) === pid) gsxGlbLiveM.delete(key); gsxGlbChanged(); };
}
function gsxGlbChanged() {
  gsxGlbCredits();
  try { if (typeof gsxAimS !== "undefined") gsxAimS.pose = null; } catch (e) {} // the aim view reads the window again
}
// the model's figures when this part shows its model file now, else null (the part's own shapes are on screen)
function gsxGlbOn(p) {
  var pid = p && gsxGlbLiveM.get(p.key);
  return pid && p.product && p.product.id === pid ? GSX_GLB[pid] || null : null;
}
// a box in build mm from one in the part's own mm
function gsxGlbBox(p, b) {
  var a = p.at || [0, 0, 0];
  return new pt.Box3(new pt.Vector3(b[0][0] + a[0], b[0][1] + a[1], b[0][2] + (a[2] || 0)), new pt.Vector3(b[1][0] + a[0], b[1][1] + a[1], b[1][2] + (a[2] || 0)));
}
// the window opening as a box in the part's own mm (centred on the reticle, as wide and tall as the opening)
function gsxGlbWin(g) {
  var x = g.axis[0], y = g.axis[1], z = g.axis[2], w = g.win[0] / 2, h = g.win[1] / 2;
  return [[x - 1, y - h, z - w], [x + 1, y + h, z + w]];
}
// the optic's centre line above its rail top (part mm) for a product drawn from a model file: the model's own,
// whether or not the file has finished loading, so the zero card does not change when it arrives
function gsxGlbAxisY(p) {
  var g = p && p.product && GSX_GLB[p.product.id];
  return g ? g.axis[1] : null;
}

// ---------- credit line: title (linked to where the model came from), author, licence (linked), "modified"
var gsxGlbCredEl = null;
// where the credit line sits: the page (fixed to the bottom edge), or a host such as the landing page's 3D viewer
var gsxGlbCredHost = null;
var GSX_GLB_CSS = ".gsx-credit{position:fixed;left:50%;transform:translateX(-50%);bottom:6px;z-index:4;max-width:calc(100vw - 24px);" +
  "font:11px/1.35 system-ui,-apple-system,Segoe UI,sans-serif;color:rgba(235,237,240,.5);text-align:center;pointer-events:auto;white-space:normal}" +
  ".gsx-credit a{color:inherit;text-decoration:underline;text-underline-offset:2px}.gsx-credit a:hover{color:rgba(235,237,240,.85)}" +
  ".gsx-cr-s{display:none}" +
  // a phone's tab bar fills the bottom edge: the short credit goes under the model badge, top right
  "@media (max-width:640px){.gsx-credit{top:42px;bottom:auto;left:auto;right:14px;transform:none;text-align:right;max-width:62vw;font-size:10.5px}" +
  ".gsx-cr-l{display:none}.gsx-cr-s{display:inline}}";
function gsxGlbCredits() {
  try {
    if (typeof document === "undefined" || !document.body) return;
    var pids = [];
    gsxGlbLiveM.forEach(function (pid) { if (pids.indexOf(pid) < 0 && GSX_GLB[pid]) pids.push(pid); });
    if (!pids.length) { if (gsxGlbCredEl) gsxGlbCredEl.style.display = "none"; return; }
    if (!gsxGlbCredEl) {
      var css = document.createElement("style");
      css.textContent = GSX_GLB_CSS;
      document.head.appendChild(css);
      gsxGlbCredEl = document.createElement("div");
      gsxGlbCredEl.className = "gsx-credit";
      document.body.appendChild(gsxGlbCredEl);
    }
    var host = gsxGlbCredHost && gsxGlbCredHost.isConnected ? gsxGlbCredHost : document.body;
    if (gsxGlbCredEl.parentNode !== host) host.appendChild(gsxGlbCredEl);
    while (gsxGlbCredEl.firstChild) gsxGlbCredEl.removeChild(gsxGlbCredEl.firstChild);
    var link = function (href, text) {
      var a = document.createElement("a");
      a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = text;
      return a;
    };
    var span = function (cls) { var e = document.createElement("span"); e.className = cls; gsxGlbCredEl.appendChild(e); return e; };
    pids.forEach(function (pid, i) {
      var g = GSX_GLB[pid], c = g.credit;
      // long: title (linked to its source), author, licence (linked), "modified"; short (phones): the same links
      var L = span("gsx-cr-l"), S = span("gsx-cr-s");
      if (i) { L.appendChild(document.createTextNode(" \u00b7 ")); S.appendChild(document.createTextNode(" \u00b7 ")); }
      L.appendChild(document.createTextNode("3D model: "));
      L.appendChild(link(c.url, "\u201c" + c.title + "\u201d"));
      L.appendChild(document.createTextNode(" by " + c.by + ", "));
      L.appendChild(link(GSX_GLB_LIC.url, GSX_GLB_LIC.name));
      L.appendChild(document.createTextNode(", modified"));
      S.appendChild(link(c.url, g.name + " 3D model"));
      S.appendChild(document.createTextNode(" by " + c.by + ", "));
      S.appendChild(link(GSX_GLB_LIC.url, GSX_GLB_LIC.name));
    });
    gsxGlbCredEl.style.display = "";
  } catch (e) { gsxRErr("gsxGlbCredits", e); }
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxGlb = { G: GSX_GLB, live: gsxGlbLiveM, on: gsxGlbOn, recs: gsxGlbRecs, url: gsxGlbUrl }; } catch (e) {}
