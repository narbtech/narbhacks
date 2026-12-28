// ---------- plain fit answers across the builder (Dominic, 2026-12-28: "put in the stuff where it will tell you if
// something would fit or not"). Every fit badge, the build summary, the stats chip and the parts picker say one of four
// things, read from the verdict the fit rules give (gu, hooked by gsxFitGu in real_fit.js):
//   fits    a source says so: the maker lists it for this gun, the gun comes with it, or both sides document the mount
//   should  both sides are listed with the same standard mount (a Picatinny rail, M-LOK slots, a 1/2x28 thread...),
//           but no maker page on file confirms this exact pair
//   check   nothing on file to judge it by, or the two sides list different mounts that an adapter may join
//   no      a source, the gun's own size or another part on the build rules it out
// A verdict's state (CONFIRMED / UNVERIFIED / INCOMPATIBLE) never changes here: the rest of the app reads it as before.
var GSX_FIT_LV = {
  fits: { word: "Fits", long: "Fits", tone: "ok", cls: "gsx-fit-fits", dot: "bg-ok", text: "text-ok" },
  should: { word: "Should fit", long: "Should fit", tone: "ok", cls: "gsx-fit-should", dot: "gsx-fit-dot-should", text: "gsx-fit-should-t" },
  check: { word: "Check fit", long: "Check fit", tone: "warn", cls: "gsx-fit-check", dot: "bg-warn", text: "text-warn" },
  no: { word: "Won't fit", long: "Doesn't fit", tone: "bad", cls: "gsx-fit-no", dot: "bg-bad", text: "text-bad" }
};
function gsxFitLevel(v, state) {
  var st = (v && v.state) || state;
  if (st === "CONFIRMED") return "fits";
  if (st === "INCOMPATIBLE") return "no";
  if (!st) return null;
  if (v && v.gsxLevel) return v.gsxLevel;
  if (v && typeof v.headline === "string" && /^Should fit/.test(v.headline)) return "should";
  return gsxFitShouldOf(v) ? "should" : "check";
}
// the base app's "both are listed as <the same mount>" (code interface.match), unless that mount is one whose pattern
// differs from maker to maker (a sight dovetail): there a match of names says nothing
function gsxFitShouldOf(v) {
  var r = v && v.reasons && v.reasons[0];
  return !!(r && r.code === "interface.match" && !/varies/i.test(r.text || ""));
}
// gu hookpost: the "should fit" verdicts get their own headline (the part's detail panel and the assistant read it)
function gsxFitGuPost(v) {
  if (!v || v.state !== "UNVERIFIED" || v.gsxLevel || !gsxFitShouldOf(v)) return null;
  return Object.assign({}, v, { headline: "Should fit: same mount on both", gsxLevel: "should" });
}
// one sentence on why, for a badge's tooltip and the picker's line under the cards
function gsxFitWhy(v) {
  if (!v) return "";
  var lv = gsxFitLevel(v), r = (v.reasons && v.reasons[0] && v.reasons[0].text) || v.reason || "";
  if (lv === "should") return r.replace(/,? but there is no manufacturer source on file for (either side|the firearm|the product)\.?$/, ".") + " No maker page on file confirms this exact pair, so check with the seller.";
  var c = v.reasons && v.reasons[0] && v.reasons[0].code;
  if (lv === "check" && (!r || c === "interface.undocumented")) return "Nothing on file says how this part fits this gun yet. Ask the seller or the maker before you buy.";
  return r;
}

// ---------- the badges: Cc (boxed label) and Sw (dot and word), both from the base app; v is the verdict where the
// caller has one (hooks.py passes it), else the state alone decides
function gsxFitCc(p) {
  var lv = gsxFitLevel(p && p.v, p && p.state); if (!lv) return null;
  var L = GSX_FIT_LV[lv], Icon = lv === "no" ? X0 : lv === "check" ? vg : Uh;
  var tip = gsxFitWhy(p.v) || L.long;
  return gsxH(Na, { tone: L.tone, className: xe(L.cls, p.className), title: tip },
    gsxH(Icon, { size: 12, "aria-hidden": "true" }), p.short ? L.word : L.long);
}
function gsxFitDotBadge(p) {
  var lv = gsxFitLevel(p && p.v, p && p.state); if (!lv) return null;
  var L = GSX_FIT_LV[lv];
  return gsxH("span", { className: xe("inline-flex items-center gap-1.5 whitespace-nowrap text-xs", L.text, p.className), title: gsxFitWhy(p.v) || L.long },
    gsxH("span", { className: xe("h-1.5 w-1.5 shrink-0 rounded-full", L.dot), "aria-hidden": "true" }), L.word);
}

// ---------- counts over a build's lines (T4: { slot, product, verdict } per fitted part)
function gsxFitTally(lines) {
  var t = { fits: [], should: [], check: [], no: [] };
  (lines || []).forEach(function (l) { var lv = gsxFitLevel(l.verdict); if (lv) t[lv].push(l); });
  return t;
}
function gsxFitToCheck(lines) { var t = gsxFitTally(lines); return t.check.length + t.no.length; }
// the stats chip over the 3D view ("17 parts · $5,313.80 MSRP · 2 to check"): parts that won't fit come first, in red
function gsxFitChipNote(lines) {
  var t = gsxFitTally(lines), out = [];
  if (t.no.length) out.push(gsxH("span", { key: "no", className: "text-bad" }, " \u00b7 " + t.no.length + " won\u2019t fit"));
  if (t.check.length) out.push(gsxH("span", { key: "ck", className: "text-warn" }, " \u00b7 " + t.check.length + " to check"));
  return out.length ? gsxH(gsxR().Fragment, null, out) : null;
}
function gsxFitNames(list) {
  var n = list.map(function (l) { return (l.slot && l.slot.label ? l.slot.label + ": " : "") + _r(l.product); });
  return n.length > 3 ? n.slice(0, 3).join("; ") + " and " + (n.length - 3) + " more" : n.join("; ");
}
// the build summary's "Fit across this build": four counts and what to do about them, naming the parts
function GsxFitSummary(props) {
  var t = gsxFitTally(props.lines), lvs = ["fits", "should", "check", "no"];
  var note = function (cls, text) { return gsxH("p", { className: "mt-2 text-xs leading-relaxed " + cls }, text); };
  var one = function (n, a, b) { return n === 1 ? a : n + " " + b; };
  return gsxH("div", { className: "gsx-fitsum" },
    gsxH("div", { className: "grid grid-cols-4 gap-2" }, lvs.map(function (lv) {
      var L = GSX_FIT_LV[lv];
      return gsxH("div", { key: lv, className: "rounded-md border border-ink-600 px-2 py-2" },
        gsxH("p", { className: xe("gs-num text-2xl font-semibold", L.text) }, t[lv].length),
        gsxH("p", { className: "mt-0.5 font-display text-[11px] font-semibold uppercase leading-tight tracking-[0.08em] text-fog-400" }, L.word));
    })),
    t.no.length ? note("text-bad", one(t.no.length, "One part", "parts") + " won\u2019t fit as built: " + gsxFitNames(t.no) + ". Tap a part to see why and pick another.") : null,
    t.check.length ? note("text-warn", "Check " + one(t.check.length, "this part", "these parts") + " with the seller or the maker before you buy: " + gsxFitNames(t.check) + ".") : null,
    t.should.length ? note("text-fog-400", one(t.should.length, "One part uses", "parts use") + " the same standard mount as the gun, such as a Picatinny rail or a 1/2x28 thread, so " + (t.should.length === 1 ? "it" : "they") + " should fit; no maker page on file confirms the exact pair.") : null,
    !t.no.length && !t.check.length && !t.should.length && t.fits.length ? note("text-ok", "Every part on this build has a documented fit.") : null);
}

var GSX_FIT_UI_CSS = [
  ".gsx-fit-should{border-color:rgba(108,199,192,.5)!important;color:#6cc7c0!important}",
  ".gsx-fit-should-t{color:#6cc7c0}",
  ".gsx-fit-dot-should{background:#6cc7c0}"
].join("\n");
function gsxFitUiCss() {
  if (typeof document === "undefined" || document.getElementById("gsx-fit-ui-css")) return;
  var el = document.createElement("style"); el.id = "gsx-fit-ui-css"; el.textContent = GSX_FIT_UI_CSS; document.head.appendChild(el);
}
try { gsxFitUiCss(); } catch (e) {}
