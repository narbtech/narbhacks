// ====================================================================================================
// Optic fit, gun by gun (Dominic, 2026-12-18): a handgun lists only the optics that really fit its slide, and the
// adapter plates it needs, each with its maker and what it is for ("have the mindset of a gun connoisseur"). Each
// maker cuts its slides its own way, so every gun is looked up on its own maker's pages; nothing is copied across.
// First gun: the GLOCK 43X MOS. Pages read on 2026-12-18; a retailer page only where the maker's own gives no
// footprint or figure, and it is named as a retailer.
// Hooks in src/hooks.py ("optic fit"): the catalog gun's own parts, a pistol "Optic plate" slot, the fit verdicts,
// the hidden optics, tags and notes on the option lists, the plate fitted by reconcile and drawn by assemble, plate
// prices, and the mounting panel's plate list (GSX_MOUNTS) made from the same table.

var GSX_FIT_DAY = "2026-12-18";
function gsxFitS(url, publisher, kind, title) { return { url: url, publisher: publisher, kind: kind, title: title, retrievedAt: GSX_FIT_DAY }; }
var GSX_FIT_SRC = {
  glockMos: gsxFitS("https://us.glock.com/en/about/technology/MOS", "GLOCK", "manufacturer", "MOS: Modular Optic System"),
  glock43x: gsxFitS("https://us.glock.com/en/products/commercial-firearms/pistols/g43x-mos", "GLOCK", "manufacturer", "G43X MOS"),
  holoEpsCarry: gsxFitS("https://www.holosun.com/products/eps-carry-rd-mrs", "Holosun", "manufacturer", "EPS Carry"),
  holoScsCarry: gsxFitS("https://www.holosun.com/products/scs-carry-gr", "Holosun", "manufacturer", "SCS Carry"),
  holo507k: gsxFitS("https://www.holosun.com/products/he507k-x2-gr", "Holosun", "manufacturer", "HE507K-GR X2"),
  sigR0e: gsxFitS("https://www.sigsauer.com/romeozero-elite-1x24mm.html", "SIG SAUER", "manufacturer", "ROMEOZero Elite 1x24mm"),
  olightSe: gsxFitS("https://www.olight.com/store/osight-se-enclosed-optic", "Olight", "manufacturer", "Osight SE enclosed optic"),
  at3Dccw: gsxFitS("https://www.at3tactical.com/products/vortex-defender-ccw-3-moa-red-dot-sight", "AT3 Tactical", "retailer", "Vortex Defender-CCW red dot (RMSc footprint)"),
  chEps: gsxFitS("https://chpws.com/product/v4-mil-leo-adapter-holosun-eps-eps-carry-scs-carry-fits-glock-43x-48-mos/", "C&H Precision Weapons", "manufacturer", "V4 MIL/LEO adapter, Holosun EPS / EPS Carry / SCS Carry, fits GLOCK 43X / 48 MOS"),
  chHolok: gsxFitS("https://chpws.com/product/glock-43x-48-mos-to-holosun-407k-507k-adapter-plate/", "C&H Precision Weapons", "manufacturer", "V4 MIL/LEO adapter, Holosun 407K / 507K, fits GLOCK 43X / 48 MOS"),
  chRsh: gsxFitS("https://chpws.com/product/glx-rsh/", "C&H Precision Weapons", "manufacturer", "GLX-RSH V4 MIL/LEO adapter: Trijicon RMR / SRO, Holosun 407C / 507C / 508T"),
  fcdRmr: gsxFitS("https://www.primaryarms.com/forward-controls-design-mounting-plate-for-glock-43x-48-mos-rmr", "Primary Arms", "retailer", "Forward Controls Design mounting plate for Glock 43X/48 MOS, RMR"),
  fcdAcro: gsxFitS("https://www.primaryarms.com/forward-controls-design-adapter-plate-for-glock-43x-48-mos-acro", "Primary Arms", "retailer", "Forward Controls Design adapter plate for Glock 43X/48 MOS, ACRO")
};
var GSX_FIT_FP = { rmsc: "Shield RMSc", k: "Holosun K", eps: "Holosun EPS", rmr: "Trijicon RMR", acro: "Aimpoint ACRO", dpp: "Leupold DeltaPoint Pro", docter: "Docter", "509t": "Holosun 509T" };

// ---------- adapter plates (pistol slot "opticPlate"). p.fits: the optic options each maker names for the plate.
// Thickness: no maker publishes one, so every plate is drawn GSX_FIT_PLATE_T thick and says so.
var GSX_FIT_PLATE_T = 2.2;
var GSX_FIT_THICK = ["Thickness", "Not published by the maker (drawn 2.2 mm)"];
var GSX_FIT_PLATES = [
  { id: "fit-hs-rmsc-k", brand: "Holosun", name: "RMSc-to-K plate, for EPS Carry and SCS Carry", short: "Holosun RMSc-to-K plate", price: 0,
    blurb: "Holosun packs this plate with the EPS Carry and the SCS Carry. It sits in an RMSc-cut slide, like the G43X MOS's, and carries those K-footprint sights.",
    specs: [["Made by", "Holosun"], ["For", "Holosun EPS Carry, SCS Carry"], ["Slide cut", "Shield RMSc (GLOCK 43X / 48 MOS)"], ["Comes with", "The EPS Carry and the SCS Carry, in the box"], GSX_FIT_THICK],
    p: { gsxPlate: 1, gsxInBox: 1, sys: ["mos-slim"], fp: "k", fits: ["po-eps", "gx-holo-scs-carry"], mat: null, usd: null, src: ["holoEpsCarry", "holoScsCarry"], srcT: ["Holosun's EPS Carry page lists this plate in the box.", "Holosun's SCS Carry page lists the same plate in its box."], what: "Holosun EPS Carry and SCS Carry" } },
  { id: "fit-ch-glx-eps", brand: "C&H Precision Weapons", name: "GLX-EPS plate, for Holosun EPS, EPS Carry, SCS Carry", short: "C&H GLX-EPS plate", price: 51.99,
    blurb: "Machined plate for the GLOCK 43X and 48 MOS that carries Holosun's EPS, EPS Carry and SCS Carry. C&H sells it as the V4 MIL/LEO adapter.",
    specs: [["Made by", "C&H Precision Weapons"], ["For", "Holosun EPS, EPS Carry, SCS Carry"], ["Slide", "GLOCK 43X, 43X MOS, 48 MOS"], ["Material", "6061 aluminum"], ["Price", "$51.99 (C&H)"], GSX_FIT_THICK],
    p: { gsxPlate: 1, sys: ["mos-slim"], fp: "k", fits: ["po-eps", "gx-holo-scs-carry", "gx-holo-eps"], mat: "6061 aluminum", usd: 51.99, src: ["chEps"], what: "Holosun EPS, EPS Carry and SCS Carry" } },
  { id: "fit-ch-glx-holok", brand: "C&H Precision Weapons", name: "GLX-HOLOk plate, for Holosun 407K, 507K", short: "C&H GLX-HOLOk plate", price: 51.99,
    blurb: "Machined plate for the GLOCK 43X and 48 MOS that carries Holosun's 407K and 507K. C&H sells it as the V4 MIL/LEO adapter and says it does not fit the Davidson's Coyote Brown 43X MOS.",
    specs: [["Made by", "C&H Precision Weapons"], ["For", "Holosun 407K, 507K"], ["Slide", "GLOCK 43X / 48 MOS (not the Davidson's Coyote Brown 43X MOS)"], ["Material", "6061 aluminum"], ["Price", "$51.99 (C&H)"], GSX_FIT_THICK],
    p: { gsxPlate: 1, sys: ["mos-slim"], fp: "k", fits: ["gx-holo-407k", "gx-holo-507k"], mat: "6061 aluminum", usd: 51.99, src: ["chHolok"], what: "Holosun 407K and 507K" } },
  { id: "fit-ch-glx-rsh", brand: "C&H Precision Weapons", name: "GLX-RSH plate, for Trijicon RMR, SRO; Holosun 407C, 507C, 508T", short: "C&H GLX-RSH plate", price: 79.99,
    blurb: "Machined plate for the GLOCK 43X and 48 MOS that carries RMR-pattern sights: Trijicon RMR and SRO, Holosun 407C, 507C and 508T. C&H sells it as the V4 MIL/LEO adapter.",
    specs: [["Made by", "C&H Precision Weapons"], ["For", "Trijicon RMR, SRO; Holosun 407C, 507C, 508T"], ["Slide", "GLOCK 43X, 43X MOS, 48 MOS"], ["Material", "6061 aluminum"], ["Price", "$79.99 (C&H)"], GSX_FIT_THICK],
    p: { gsxPlate: 1, sys: ["mos-slim"], fp: "rmr", fits: ["po-rmr", "gx-trij-sro", "po-507c", "gx-holo-407c", "gx-holo-508t"], mat: "6061 aluminum", usd: 79.99, src: ["chRsh"], what: "Trijicon RMR and SRO, Holosun 407C, 507C and 508T" } },
  { id: "fit-fcd-43-rmr", brand: "Forward Controls Design", name: "43X/48 RMR plate, for Trijicon RMR, RMR HD, SRO, RCR", short: "FCD 43X/48 RMR plate", price: 0,
    blurb: "Steel plate for the GLOCK 43X and 48 MOS that carries Trijicon's RMR, RMR HD, SRO and RCR only.",
    specs: [["Made by", "Forward Controls Design"], ["For", "Trijicon RMR, RMR HD, SRO, RCR (only these)"], ["Slide", "GLOCK 43X and 48 MOS only"], ["Material", "4140 steel, black nitride"], ["Price", "Not shown on the retailer's page"], GSX_FIT_THICK],
    p: { gsxPlate: 1, sys: ["mos-slim"], fp: "rmr", fits: ["po-rmr", "gx-trij-sro", "po-rcr"], mat: "4140 steel, black nitride", usd: null, src: ["fcdRmr"], what: "Trijicon RMR, RMR HD, SRO and RCR only" } },
  { id: "fit-fcd-43-acro", brand: "Forward Controls Design", name: "43X/48 ACRO plate, for Aimpoint ACRO P-1, P-2; Steiner MPS", short: "FCD 43X/48 ACRO plate", price: 0,
    blurb: "Steel plate for the GLOCK 43X and 48 MOS with the clamp rail that the Aimpoint ACRO P-1 and P-2 and the Steiner MPS lock onto.",
    specs: [["Made by", "Forward Controls Design"], ["For", "Aimpoint ACRO P-1, P-2; Steiner MPS"], ["Slide", "GLOCK 43X / 48 MOS"], ["Material", "Heat-treated 4140 steel, black nitride"], ["Weight", "1.64 oz"], ["Price", "$80.75 at Primary Arms"], GSX_FIT_THICK],
    p: { gsxPlate: 1, sys: ["mos-slim"], fp: "acro", fits: ["po-acro", "gx-steiner-mps"], mat: "4140 steel, black nitride", oz: 1.64, usd: null, src: ["fcdAcro"], what: "Aimpoint ACRO P-1 and P-2, Steiner MPS" } }
].map(function (o) { o.category = "optic.mount"; o.requires = []; o.tags = ["gsx", "gsx-plate"]; return o; });

// ---------- slide cuts. direct: optics that sit straight on the cut, with the page that gives their footprint.
var GSX_FIT_SYS = {
  "mos-slim": {
    name: "GLOCK slimline MOS", cut: "rmsc", cutSrc: "glockMos",
    direct: { "gx-shield-rmsc": "glockMos", "gx-sig-r0-elite": "sigR0e", "gx-olight-osight-se": "olightSe", "gx-vortex-def-ccw": "at3Dccw" },
    directWhy: {
      "gx-shield-rmsc": "GLOCK: the slimline MOS cut fits the Shield RMSc footprint itself.",
      "gx-sig-r0-elite": "SIG lists the ROMEOZero Elite on the Shield RMSc footprint and packs screws for the GLOCK 43X MOS.",
      "gx-olight-osight-se": "Olight lists the Osight SE with the RMSc footprint.",
      "gx-vortex-def-ccw": "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint; Vortex's own page names none."
    },
    plates: ["fit-hs-rmsc-k", "fit-ch-glx-eps", "fit-ch-glx-holok", "fit-ch-glx-rsh", "fit-fcd-43-rmr", "fit-fcd-43-acro"],
    mosk: "Slides with GLOCK's newer MOS-K cut (item numbers with MOSK, from late 2025) take Holosun K sights straight on; the standard cut, marked MOS, needs the plate."
  }
};
// guns: the slide cut, and the catalog gun's own name for the notes
var GSX_FIT_GUNS = { "glock-43x-mos": { sys: "mos-slim", name: "G43X MOS" } };

var gsxFitPlateById = {};
GSX_FIT_PLATES.forEach(function (o) { gsxFitPlateById[o.id] = o; });
function gsxFitName(o) { return o ? (o.short ? o.short : typeof _r === "function" ? _r(o) : o.brand + " " + o.name) : ""; }
function gsxFitList(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
function gsxFitOpticFp(opt) {
  var od = typeof gsxOpticFor === "function" ? gsxOpticFor(opt) : null;
  if (od && od.fp && od.fp.length) return od.fp[0];
  var r = (opt && opt.requires) || [], f = r.map(function (x) { return typeof x === "string" ? x : x && x.standard; }).filter(function (x) { return x && x.indexOf("footprint.") === 0; })[0];
  return f ? f.slice(10) : null;
}
function gsxFitFpName(fp) { return GSX_FIT_FP[fp] || (fp ? fp.toUpperCase() : "its own"); }

// The fit record for a build: its catalog gun is in the table, the build is still on that gun's own kind of frame
// (a 43X frame swapped for a double-stack one is no longer a slimline MOS gun), and the platform is the pistol.
function gsxFitFor(build) {
  try {
    if (!build || build.platform !== "pistol" || !build.firearmId) return null;
    var gun = GSX_FIT_GUNS[build.firearmId]; if (!gun) return null;
    var sys = GSX_FIT_SYS[gun.sys]; if (!sys) return null;
    if (gun.sys === "mos-slim" && !(typeof t9 === "function" && t9(build))) return null;
    return { gun: gun, sys: sys, id: build.firearmId };
  } catch (e) { return null; }
}
// How an optic goes on: "direct", "plate" (with the plates its makers name), or "none" (no documented way)
function gsxFitOptic(sys, opt) {
  if (!sys || !opt) return null;
  if (sys.direct[opt.id]) return { how: "direct", src: sys.direct[opt.id], why: sys.directWhy[opt.id], plates: [] };
  var plates = sys.plates.map(function (id) { return gsxFitPlateById[id]; }).filter(function (p) { return p && p.p.fits.indexOf(opt.id) >= 0; });
  return plates.length ? { how: "plate", plates: plates } : { how: "none", plates: [] };
}
function gsxFitSrcOf(k) { return GSX_FIT_SRC[k] || undefined; }

// ---------- verdicts (hook on the base app's gu): the optic and plate slots of a gun in the table
function gsxFitV(state, reasons, headline, extra) {
  var v = zm(state, reasons);
  if (headline) v.headline = headline;
  if (extra) v.gsxFit = extra;
  return v;
}
function gsxFitGu(def, build, slot, opt) {
  if (!def || def.id !== "pistol" || !slot || !opt || !build) return null;
  if (slot.id !== "optic" && slot.id !== "opticPlate") return null;
  var fit = gsxFitFor(build);
  var cur = build.picks && build.picks[slot.id] === opt.id;
  if (slot.id === "opticPlate") {
    var pp = opt.p || {};
    if (!fit || (pp.sys || []).indexOf(fit.gun.sys) < 0)
      return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Made for the GLOCK 43X and 48 MOS slimline slide only.", source: gsxFitSrcOf((pp.src || [])[0]) }]);
    // the slide's own cut first, in the base app's words (VH: "This slide has no optic cut")
    var noCut = def.blocked(build, "optic", opt);
    if (noCut) return gsxFitV("INCOMPATIBLE", [{ code: "rule.blocked", text: "With the parts in this build: " + noCut + "." }]);
    var o = build.picks.optic ? Ko(build, "optic") : null, fitsNames = pp.fits.map(function (id) { var x = Ko({ picks: { optic: id } }, "optic"); return x ? gsxFitName(x) : null; }).filter(Boolean);
    var srcR = pp.src.map(function (k, i) { return { code: "gsx.fit.src", text: (pp.srcT && pp.srcT[i]) || (gsxFitKind(k) === "retailer" ? "A retailer's page for this plate (the maker's own page was not checked)." : "The maker's page for this plate."), source: gsxFitSrcOf(k) }; });
    if (!o) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Carries the " + gsxFitList(fitsNames) + ". This build has no optic yet: pick one of them first." }].concat(srcR));
    var r = gsxFitOptic(fit.sys, o);
    if (r && r.how === "direct") return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "The " + gsxFitName(o) + " mounts straight on the " + fit.gun.name + "'s RMSc cut: no plate needed." }].concat(srcR));
    if (pp.fits.indexOf(o.id) < 0) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Made for the " + gsxFitList(fitsNames) + ", not the " + gsxFitName(o) + "." }].concat(srcR));
    return gsxFitV("CONFIRMED", [{ code: "gsx.fit.plate", text: (pp.gsxInBox ? "Comes in the box with the " + gsxFitName(o) + ". " : "") + "Made for the " + fit.gun.name + "'s slimline MOS cut and the " + gsxFitName(o) + "." }].concat(srcR), "Documented fit: made for this slide and this optic", { how: "plate-ok" });
  }
  // the optic slot
  if (!fit) return null;
  var blocked = cur ? null : def.blocked(build, "optic", opt);
  if (blocked) return null; // the base app's own rule ("This slide has no optic cut") and wording
  var rr = gsxFitOptic(fit.sys, opt), fp = gsxFitOpticFp(opt);
  var cutR = { code: "gsx.fit.cut", text: "GLOCK cuts the " + fit.gun.name + " slide for the Shield RMSc footprint; slimline MOS models need no adapter plate for it.", source: gsxFitSrcOf(fit.sys.cutSrc) };
  if (rr.how === "direct")
    return gsxFitV("CONFIRMED", [{ code: "gsx.fit.direct", text: rr.why + " It mounts straight on, no plate.", source: gsxFitSrcOf(rr.src) }, cutR], "Documented fit: mounts straight on the slide", { how: "direct" });
  if (rr.how === "plate") {
    var reasons = [{ code: "gsx.fit.needs", text: "The " + gsxFitName(opt) + " has the " + gsxFitFpName(fp) + " footprint, not the RMSc the slide is cut for, so it sits on an adapter plate (see Optic plate).", source: gsxFitSrcOf(fit.sys.cutSrc) }];
    rr.plates.forEach(function (p) { reasons.push({ code: "gsx.fit.plate", text: p.short + (p.p.gsxInBox ? " (in the optic's box)" : p.p.usd ? " ($" + p.p.usd.toFixed(2) + ")" : "") + ": fits the 43X / 48 MOS slide and carries the " + p.p.what + ".", source: gsxFitSrcOf(p.p.src[0]) }); });
    if (fp === "k") reasons.push({ code: "gsx.fit.mosk", text: fit.sys.mosk, source: gsxFitSrcOf("glockMos") });
    return gsxFitV("CONFIRMED", reasons, "Documented fit with an adapter plate", { how: "plate", plates: rr.plates.map(function (p) { return p.id; }) });
  }
  return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "No adapter plate for the " + fit.gun.name + "'s RMSc cut is documented for the " + gsxFitFpName(fp) + " footprint.", source: gsxFitSrcOf(fit.sys.cutSrc) }]);
}
function gsxFitKind(k) { var s = GSX_FIT_SRC[k]; return s ? s.kind : null; }

// Options left out of the lists: optics with no documented way onto this gun's slide (the one on the build stays,
// marked "Does not fit"), and plates made for another gun's slide.
function gsxFitHide(build, slot, opt) {
  try {
    if (!slot || !opt || !build || build.platform !== "pistol") return false;
    if (slot.id === "opticPlate") { var fitP = gsxFitFor(build); return !fitP || ((opt.p || {}).sys || []).indexOf(fitP.gun.sys) < 0; }
    if (slot.id !== "optic") return false;
    var fit = gsxFitFor(build); if (!fit) return false;
    var r = gsxFitOptic(fit.sys, opt);
    return !!r && r.how === "none";
  } catch (e) { return false; }
}
// The default order of a fit gun's optic list: optics that mount straight on first, then those that need a plate
// (each group keeps the catalog's order). The list's own Sort menu still re-sorts by name, maker or price.
function gsxFitOrder(build, slot, list) {
  try {
    if (!slot || slot.id !== "optic" || !list || list.length < 2) return list;
    var fit = gsxFitFor(build); if (!fit) return list;
    var rank = function (o) { var r = gsxFitOptic(fit.sys, o); return !r ? 3 : r.how === "direct" ? 0 : r.how === "plate" ? 1 : 2; };
    return list.map(function (o, i) { return { o: o, i: i, r: rank(o) }; }).sort(function (a, b) { return a.r - b.r || a.i - b.i; }).map(function (x) { return x.o; });
  } catch (e) { return list; }
}
// Whether a slot is listed (mode "list") or gets a pin on the 3D model (mode "pin"): the pistol's plate slot only
// on a gun in the table, and its pin only while a plate is on the build. Other platforms are left as they were.
function gsxFitShown(def, slot, mode) {
  try {
    if (!def || def.id !== "pistol" || !slot || slot.id !== "opticPlate") return true;
    var b = ue.getState().build;
    if (!gsxFitFor(b)) return false;
    return mode === "pin" ? !!(b.picks && b.picks.opticPlate) : true;
  } catch (e) { return true; }
}

// ---------- tags and notes on the option lists
function gsxFitTagEl(text, c, bd) {
  return gsxH("span", { style: { display: "inline-flex", alignItems: "center", fontSize: "11px", lineHeight: "16px", padding: "0 6px", borderRadius: "999px", border: "1px solid " + bd, color: c, whiteSpace: "nowrap" } }, text);
}
function gsxFitTag(v) {
  var f = v && v.gsxFit; if (!f || v.state !== "CONFIRMED") return null;
  if (f.how === "direct") return gsxFitTagEl("Mounts direct", "#3ddc97", "rgba(61,220,151,.45)");
  if (f.how === "plate") return gsxFitTagEl("Needs plate", "#c9d3df", "rgba(180,191,205,.45)");
  return null;
}
// the phone carousel's card: the badge with the tag under it
function gsxFitSw(Sw, v) {
  var t = gsxFitTag(v), b = gsxH(Sw, { state: v.state });
  return t ? gsxH("span", { style: { display: "inline-flex", flexDirection: "column", alignItems: "flex-start", gap: "3px" } }, b, t) : b;
}
// kind 0: desktop accordion, 1: phone sheet, 2: slot page
function gsxFitNote(slot, kind) {
  try {
    if (!slot || (slot.id !== "optic" && slot.id !== "opticPlate")) return null;
    var st = ue.getState(); if (!st.def || st.def.id !== "pistol") return null;
    var fit = gsxFitFor(st.build); if (!fit) return null;
    var cls = kind === 1 ? "px-4 pt-2 text-xs leading-relaxed text-fog-500" : kind === 2 ? "mt-0.5 text-xs leading-relaxed text-fog-400" : "px-1 pb-1 text-xs leading-relaxed text-fog-500";
    var a = gsxH("a", { href: GSX_FIT_SRC.glockMos.url, target: "_blank", rel: "noopener noreferrer", className: "underline underline-offset-2" }, "GLOCK");
    if (slot.id === "opticPlate")
      return gsxH("p", { className: cls }, kind === 1 ? "Each plate names its maker and the optics it carries. The one your optic needs is fitted for you." : "A plate sits in the slide's RMSc cut and carries an optic with another footprint. Each card names the plate's maker and the optics it is made for; the one your optic needs is fitted for you.");
    if (kind === 1) return gsxH("p", { className: cls }, "Only optics that fit the " + fit.gun.name + " are listed. RMSc sights mount direct; K, RMR and ACRO sights need a plate (Optic plate).");
    return gsxH("p", { className: cls }, a, " cuts the " + fit.gun.name + " slide for the Shield RMSc footprint. Only optics with a documented fit are listed: RMSc sights mount straight on; Holosun K, RMR and ACRO sights need an adapter plate, fitted for you under Optic plate.");
  } catch (e) { return null; }
}

// ---------- prices: C&H's own list price as the maker's price; "In the box" for Holosun's plate
function gsxFitDa(t) {
  var p = t && t.p;
  if (!p || !p.gsxPlate || p.usd == null) return null;
  return { amount: p.usd, kind: "msrp", source: GSX_FIT_SRC[p.src[0]] };
}
function gsxFitInBox(stacked, className) {
  return gsxH("span", { className: (className ? className + " " : "") + "whitespace-nowrap font-display text-[11px] font-medium text-fog-400", title: "Comes in the box with the optic, so it adds nothing to the total" }, stacked ? "In the box" : "In the optic's box");
}

// ---------- reconcile (hookpost on the pistol's emt): the plate follows the optic
function gsxFitReconcile(res) {
  var b = res && res.build; if (!b || !b.picks || !res.changes) return null;
  var picks = b.picks, plate = picks.opticPlate ? Ko(b, "opticPlate") : null, fit = gsxFitFor(b);
  if (!fit) {
    if (picks.opticPlate) { picks.opticPlate = null; if (plate) res.changes.push(gsxFitName(plate) + " removed: it is made for the GLOCK 43X and 48 MOS slimline slide."); }
    return null;
  }
  var opt = picks.optic ? Ko(b, "optic") : null;
  if (!opt) { if (picks.opticPlate) { picks.opticPlate = null; if (plate) res.changes.push("Adapter plate removed: there is no optic on the slide for it to carry."); } return null; }
  var r = gsxFitOptic(fit.sys, opt);
  if (r.how === "none") {
    picks.optic = null; picks.opticPlate = null;
    res.changes.push(gsxFitName(opt) + " removed: no adapter plate for the " + fit.gun.name + "'s RMSc cut is documented for its " + gsxFitFpName(gsxFitOpticFp(opt)) + " footprint.");
    return null;
  }
  if (r.how === "direct") {
    if (picks.opticPlate) { picks.opticPlate = null; res.changes.push("Adapter plate removed: the " + gsxFitName(opt) + " mounts straight on the " + fit.gun.name + "'s RMSc cut."); }
    return null;
  }
  if (plate && r.plates.some(function (p) { return p.id === plate.id; })) return null;
  var np = r.plates[0];
  picks.opticPlate = np.id;
  res.changes.push(plate
    ? gsxFitName(plate) + " swapped for the " + gsxFitName(np) + ": the " + gsxFitName(opt) + " needs a plate made for it."
    : "Optic plate fitted: the " + gsxFitName(np) + (np.p.gsxInBox ? ", which comes in the optic's box" : "") + ". The " + gsxFitName(opt) + " has the " + gsxFitFpName(gsxFitOpticFp(opt)) + " footprint and the " + fit.gun.name + " slide is cut for the Shield RMSc.");
  return null;
}

// ---------- assemble (hookpost on the pistol's amt): the plate in the cut, the optic on top of it
function gsxFitPlateGeo(fp, slim) {
  var D = Ds, T = GSX_FIT_PLATE_T, y0 = D.DECK_Y + 0.02, y1 = D.DECK_Y + T, x0 = D.DECK_X0 + 0.4, x1 = D.DECK_X1 - 0.4, cx = (D.DECK_X0 + D.DECK_X1) / 2;
  // cross-section inside the slide's top corners (the cut is open at the sides)
  var b = new U().add("black", Pe(N([[-12.3, y0, 0], [12.3, y0, 0], [12.3, y0 + 0.45, 0.2], [10.45, y1, 0.7], [-10.45, y1, 0.7], [-12.3, y0 + 0.45, 0.2]]), x0, x1, 0.3));
  // the two screws that hold the plate to the slide, under the optic
  b.add("steel", de(1.5, y1 - 0.2, y1 + 0.12, x0 + 3.2, 0, 12), de(1.5, y1 - 0.2, y1 + 0.12, x1 - 3.2, 0, 12));
  if (fp === "acro") {
    b.add("black", Pe(N([[-8.6, y1 - 0.1], [8.6, y1 - 0.1], [9.6, y1 + 1.6], [-9.6, y1 + 1.6]]), cx - 15, cx + 15, 0.2));
    b.add("steel", Q(1.6, 9.4, 11.4, cx - 9, y1 + 0.8, 10));
  } else {
    var o = fp === "rmr" ? 11.5 : 9, s = fp === "rmr" ? 6.5 : 5;
    b.add("steel", de(1.9, y1 - 0.1, y1 + 1.2, cx - o, s, 12), de(1.9, y1 - 0.1, y1 + 1.2, cx - o, -s, 12), de(1.5, y1 - 0.1, y1 + 0.4, cx + o, 0, 10));
  }
  var g = b.build();
  return slim ? Yg(g, rmt) : g;
}
function gsxFitAssemble(res, build) {
  if (!res || !res.parts || !build || !build.picks || !build.picks.opticPlate) return null;
  var plate = Ko(build, "opticPlate");
  if (!plate || !plate.p || !plate.p.gsxPlate || !gsxFitFor(build)) return null;
  var optic = res.parts.find(function (p) { return p.key === "optic"; });
  if (!optic) return null;
  var slim = !!(pT(build).p && pT(build).p.slim), T = GSX_FIT_PLATE_T, fp = plate.p.fp;
  var geo = H("gsx/pistol/plate/" + fp + "/" + slim, function () { return gsxFitPlateGeo(fp, slim); });
  optic.at = [optic.at[0], optic.at[1] + T, optic.at[2]];
  res.parts.push({ key: "optic-plate", name: "Optic plate", group: Pne, blurb: plate.blurb, geo: geo, explode: [30, 128, 0], at: [0, 0, 0], slot: "opticPlate", product: plate });
  if (res.anchors) res.anchors.opticPlate = [(Ds.DECK_X0 + Ds.DECK_X1) / 2 - 14, Ds.DECK_Y + T * 0.5, Ds.HALF_W * (slim ? GH : 1) + 6];
  return null;
}

// ---------- the mounting panel and the optics guide: GSX_MOUNTS' slimline MOS plates come from the table above
var gsxFitInited = false;
function gsxFitInit() {
  if (gsxFitInited) return;
  try {
    if (typeof GSX_MOUNTS === "undefined" || !GSX_MOUNTS || typeof GSX_MOUNT_SRC === "undefined") return;
    gsxFitInited = true;
    Object.keys(GSX_FIT_SRC).forEach(function (k) { var s = GSX_FIT_SRC[k]; GSX_MOUNT_SRC["fit:" + k] = { t: s.publisher + ": " + s.title + (s.kind === "retailer" ? " (retailer)" : ""), u: s.url }; });
    for (var i = GSX_MOUNTS.length - 1; i >= 0; i--) if (GSX_MOUNTS[i].sys === "mos-slim") GSX_MOUNTS.splice(i, 1);
    GSX_FIT_PLATES.forEach(function (o) {
      var fitsG = [], fps = [];
      o.p.fits.forEach(function (id) { var od = gsxOpticFor({ id: id }); if (od) { fitsG.push(od.id); od.fp.forEach(function (f) { if (fps.indexOf(f) < 0) fps.push(f); }); } });
      GSX_MOUNTS.push({ id: o.id, m: o.brand, n: o.name, sys: "mos-slim", fp: fps, fitsG: fitsG, mat: o.p.mat || "Not stated", oz: o.p.oz != null ? o.p.oz : null, usd: o.p.usd, s: "fit:" + o.p.src[0],
        note: "For " + o.p.what + "." + (o.p.gsxInBox ? " Not sold on its own here: it comes in the optic's box." : "") });
    });
  } catch (e) { gsxFitInited = true; }
}
function gsxFitPlateOk(m, o) { return !m.fitsG || !o || m.fitsG.indexOf(o.id) >= 0; }
// the mounting system shown for a gun in the table (gsxSystemFor)
function gsxFitSysFor(fa) {
  var gun = fa && GSX_FIT_GUNS[fa.id]; if (!gun) return null;
  var sys = GSX_FIT_SYS[gun.sys]; if (!sys) return null;
  return { sys: gun.sys, direct: [sys.cut], label: (typeof GSX_SYS_LABEL !== "undefined" && GSX_SYS_LABEL[gun.sys] || sys.name) + ": cut for the Shield RMSc footprint" };
}
function gsxFitDirectNote(o, sys) {
  if (!o || !sys || !sys.direct || !o.fp || !o.fp.some(function (f) { return sys.direct.indexOf(f) >= 0; })) return null;
  return gsxH("p", { className: "gsx-d", style: { marginBottom: "6px", color: "#3ddc97" } }, "Mounts straight on this slide's " + gsxFitFpName(sys.direct[0]) + " cut: no plate needed.");
}

try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxFit = { forB: gsxFitFor, optic: gsxFitOptic, gu: gsxFitGu, hide: gsxFitHide, shown: gsxFitShown, plates: GSX_FIT_PLATES, sys: GSX_FIT_SYS, init: gsxFitInit, sysFor: function () { var S = ue.getState(); return gsxSystemFor(S.def, cr(S.build.firearmId)); }, mounts: function (id) { return gsxMountsFor(gsxOptic(id)).map(function (m) { return m.m + " | " + m.n + " | " + m.sys + " | " + (m.usd == null ? "-" : m.usd) + " | " + m.note; }); } }; } catch (e) {}
