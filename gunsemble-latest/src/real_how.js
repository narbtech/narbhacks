// =====================================================================================================
// "How it works" (Dominic, 2026-12-28: "look at the recent reels i saved on ig and youll find some that are similar to
// what i am building. use what they have that i dont and add it here as features"). An explainer reel he saved walks
// the camera through a device part by part: each step lights its part, names it, shows a value, and the words come in
// one by one (frames, internal reference only: /mnt/project-files/gunsemble/ref-reels/reelE-*). This is that for the
// firearm on screen: one firing cycle, step by step, for the action it really has (direct gas, gas piston, blowback,
// delayed blowback, short recoil, revolver, bolt, lever, pump, inertia, break-open). X-ray is on, the other parts fade,
// the moving parts move (carrier, slide, bolt, pump, lever, cylinder, barrels), a glow follows the bullet and the gas,
// and the values come from the build (barrel length, caliber, gas system, magazine).
// Educational only: how the gun works, never how to change or repair one.
// Sources (read 2026-12-28, GSX_HW_SRC): NIJ firearms examiner course (cycle of fire; blowback, recoil and gas
// operation; autoloading pistols), Texas Parks and Wildlife hunter education (rifle, shotgun and handgun actions),
// GLOCK (Safe Action), Benelli (Inertia Driven), all4shooters (inside the AR-15).
// Names start gsxHw; hooks in src/hooks.py ("how it works"): the stage mount, part motion in the part frame loop,
// faded and solid parts in gsxLook, a camera framing for several parts (tr.gsxFrame).
// =====================================================================================================
var GSX_HW_READ = "Dec 28, 2026";
var GSX_HW_SRC = {
  cycle: { t: "NIJ firearms examiner training: the cycle of fire", u: "https://nij.ojp.gov/nij-hosted-online-training-courses/firearms-examiner-training/module-08/cycle-fire-steps" },
  semi: { t: "NIJ firearms examiner training: blowback, recoil and gas operation", u: "https://nij.ojp.gov/nij-hosted-online-training-courses/firearms-examiner-training/module-03/semiautomatic-and-automatic" },
  pistol: { t: "NIJ firearms examiner training: autoloading pistols", u: "https://nij.ojp.gov/nij-hosted-online-training-courses/firearms-examiner-training/module-08/autoloading-semiautomatic-pistols" },
  long: { t: "Texas Parks and Wildlife hunter education: rifle and shotgun actions", u: "https://tpwd.texas.gov/education/hunter-education/online-course/firearms-and-ammunition-1/common-firearms/" },
  hand: { t: "Texas Parks and Wildlife hunter education: handguns", u: "https://tpwd.texas.gov/education/hunter-education/online-course/firearms-and-ammunition-1/handguns/" },
  glock: { t: "GLOCK: the Safe Action System", u: "https://us.glock.com/en/about/technology/safe-action-system" },
  benelli: { t: "Benelli USA: the Inertia Driven system", u: "https://www.benelliusa.com/in-line-inertia-driven-system" },
  ar: { t: "all4shooters: how it works, inside the AR-15", u: "https://www.all4shooters.com/en/shooting/rifles/how-it-works-inside-the-ar-15/" }
};

// ---------- the parts of each 3D model that take part, by role, and what moves (assembly units are millimeters,
// the muzzle points to +x, the gun's right side is +z). tx: parts that slide back by `travel` with the action;
// spring: parts squeezed from the front; rot: turns (axis x or z, pivot from a part's box, degrees, which control).
var GSX_HW_RIG = {
  ar15: { ready: ["bolt", "cam-pin", "bolt-carrier"], trig: ["trigger", "disconnector", "hammer"], fire: ["hammer", "firing-pin"],
    gas: ["gas-block", "gas-tube"], move: ["bolt-carrier", "bolt", "cam-pin"], cock: ["hammer", "buffer", "buffer-spring"],
    feed: ["magazine", "bolt"], reset: ["disconnector", "trigger", "hammer"],
    tx: ["bolt-carrier", "bolt", "cam-pin", "firing-pin", "firing-pin-retainer", "buffer"], travel: 75, spring: ["buffer-spring"],
    mover: "carrier", springName: "buffer spring", hold: "the bolt catch holds the bolt open", port: -14 },
  ak: { ready: ["bolt", "bolt-carrier"], trig: ["trigger", "disconnector", "hammer"], fire: ["hammer", "bolt"],
    gas: ["gas-block", "gas-tube"], move: ["bolt-carrier", "bolt"], cock: ["hammer", "recoil-spring"],
    feed: ["magazine", "bolt"], reset: ["disconnector", "trigger", "hammer"],
    tx: ["bolt-carrier", "bolt"], travel: 62, spring: ["recoil-spring"], mover: "carrier", springName: "recoil spring", port: -20 },
  pcc: { ready: ["bolt"], trig: ["trigger", "hammer"], fire: ["hammer", "bolt"], gas: ["barrel"], move: ["bolt"],
    cock: ["hammer", "recoil-spring"], feed: ["magazine", "bolt"], reset: ["trigger", "hammer"],
    tx: ["bolt"], travel: 50, spring: ["recoil-spring"], mover: "bolt", springName: "recoil spring", hold: "the bolt stays open on most", port: -12 },
  rimfire: { ready: ["bolt"], trig: ["trigger", "hammer"], fire: ["hammer", "bolt"], move: ["bolt", "bolt-handle"],
    cock: ["hammer", "recoil-spring"], feed: ["magazine", "bolt"], reset: ["trigger", "hammer"], lift: ["bolt-handle", "bolt"],
    tx: ["bolt", "bolt-handle"], travel: 38, spring: ["recoil-spring"], mover: "bolt", springName: "recoil spring", port: -10,
    rot: [{ k: ["bolt-handle"], ax: "x", at: "bolt", ang: -60, w: "r" }] },
  bolt: { ready: ["bolt-body", "bolt-handle"], trig: ["trigger"], fire: ["firing-pin", "firing-pin-spring"],
    move: ["bolt-body", "bolt-handle", "bolt-knob", "bolt-shroud"], lift: ["bolt-handle", "bolt-knob", "bolt-body"], feed: ["magazine", "bolt-body"],
    tx: ["bolt-body", "bolt-handle", "bolt-knob", "bolt-shroud", "firing-pin", "firing-pin-spring"], travel: 80, port: -16,
    rot: [{ k: ["bolt-handle", "bolt-knob", "bolt-body"], ax: "x", at: "bolt-body", ang: -64, w: "r" }] },
  lever: { ready: ["bolt", "locking-block"], trig: ["trigger", "hammer"], fire: ["hammer", "bolt"], move: ["lever", "bolt", "locking-block", "hammer"],
    feed: ["magazine-tube", "tube-spring", "loading-gate"], eject: ["bolt", "ejector"],
    tx: ["bolt"], travel: 58, port: -14, solid: ["lever"],
    rot: [{ k: ["lever"], ax: "z", at: "lever-pivot-screw", ang: 46, w: "r" }] },
  shotgun: { ready: ["bolt"], trig: ["trigger-group"], fire: ["bolt"], gas: ["gas-piston", "action-bars"], pump: ["forend", "action-bars", "bolt", "bolt-slide"],
    move: ["bolt", "bolt-slide"], feed: ["tube", "follower", "elevator", "shell"], reset: ["trigger-group"],
    tx: ["bolt", "bolt-slide"], travel: 84, pumpTx: ["forend", "action-bars"], gasTx: ["action-bars", "gas-piston"],
    mover: "bolt", springName: "recoil spring", port: -18, solid: ["forend"] },
  pistol: { ready: ["slide", "barrel"], trig: ["trigger", "trigger-bar"], fire: ["striker"], move: ["slide", "barrel"],
    lock: ["barrel", "locking-block"], cock: ["striker", "recoil-spring"], feed: ["magazine", "slide"], reset: ["trigger", "trigger-bar"],
    slide: true, travel: 44, barrelBack: 4, spring: ["recoil-spring"], springName: "recoil spring", hold: "the slide stop holds the slide open on most pistols", port: 12 },
  hammer: { ready: ["slide", "barrel"], trig: ["trigger", "trigger-bar", "hammer", "sear"], fire: ["hammer", "firing-pin"], move: ["slide", "barrel"],
    lock: ["barrel", "locking-insert"], cock: ["hammer", "recoil-spring"], feed: ["magazine", "slide"], reset: ["trigger", "trigger-bar", "sear"],
    slide: true, travel: 44, barrelBack: 4, spring: ["recoil-spring"], springName: "recoil spring", hold: "the slide stop holds the slide open on most pistols", port: 12 },
  m1911: { ready: ["slide", "barrel", "grip-safety", "thumb-safety"], trig: ["trigger", "sear", "grip-safety"], fire: ["hammer", "firing-pin"], move: ["slide", "barrel"],
    lock: ["barrel", "bushing"], cock: ["hammer", "recoil-spring"], feed: ["magazine", "slide"], reset: ["trigger", "sear"],
    slide: true, travel: 46, barrelBack: 5, spring: ["recoil-spring"], springName: "recoil spring", hold: "the slide stop holds the slide open", port: 14 },
  revolver: { ready: ["cylinder"], trig: ["trigger", "hand", "cylinder-stop", "hammer", "cylinder"], fire: ["hammer"], gap: ["cylinder", "barrel"],
    open: ["cylinder-release", "crane", "cylinder"], eject: ["ejector"], solid: ["cylinder"] },
  bullpup: { ready: ["bolt", "bolt-carrier"], trig: ["trigger", "trigger-bar", "hammer"], fire: ["hammer", "firing-pin"], gas: ["gas-block", "op-rod"],
    move: ["bolt-carrier", "bolt"], cock: ["hammer", "recoil-spring"], feed: ["magazine", "bolt"], reset: ["trigger", "trigger-bar", "hammer"],
    tx: ["bolt-carrier", "bolt", "firing-pin"], travel: 55, spring: ["recoil-spring"], rodTx: ["op-rod"], mover: "carrier", springName: "recoil spring", port: -12 },
  classic: { ready: ["bolt"], trig: ["trigger", "hammer"], fire: ["hammer", "firing-pin"], gas: ["gas-cylinder", "gas-piston", "op-rod"],
    move: ["op-rod", "bolt"], cock: ["hammer", "op-rod-spring"], feed: ["magazine", "follower", "bolt"], reset: ["trigger", "hammer"],
    tx: ["op-rod", "bolt", "firing-pin"], travel: 68, spring: ["op-rod-spring"], rodTx: ["gas-piston"], mover: "operating rod", springName: "operating rod spring", port: -14 },
  breakaction: { ready: ["locking-bolt", "hammer-under", "hammer-over"], trig: ["trigger", "safety"], fire: ["hammer-under", "firing-pin-under"],
    second: ["hammer-over", "trigger"], open: ["top-lever", "locking-bolt", "hinge-pin"], eject: ["ejector-under", "ejector-over", "shell-under", "shell-over"],
    tx: ["locking-bolt"], travel: 8, ejTx: ["ejector-under", "ejector-over", "shell-under", "shell-over"],
    rot: [{ k: ["barrels", "rib", "choke-under", "choke-over", "front-bead", "ejector-under", "ejector-over", "shell-under", "shell-over", "forend", "forend-iron", "forend-latch"], ax: "z", at: "hinge-pin", ang: -24, w: "r" }] }
};

// ---------- which action this firearm has, from its catalog record (action, model) and its 3D platform
function gsxHwFaOf(build) {
  try { var id = build && build.firearmId; return id && typeof Xr !== "undefined" ? Xr.find(function (f) { return f.id === id; }) || null : null; } catch (e) { return null; }
}
function gsxHwAct(defId, fa) {
  var a = ((fa && fa.action) || "").toLowerCase(), id = (fa && fa.id) || "", b = ((fa && fa.brand) || "").toLowerCase();
  if (defId === "ar15") return /recoil-operated/.test(a) ? "recoil" : /piston/.test(a) || /mcx|scar|mr556|hk416/.test(id) ? "piston" : "di";
  if (defId === "ak") return "ak";
  if (defId === "pcc") {
    if (/roller/.test(a) || /sp5|ap5|ptr-9|stribog/.test(id)) return "roller";
    if (/banshee/.test(id)) return "delay";
    if (/draco|zpap|m92|-ak-?|akm/.test(id) && !/blowback/.test(a)) return "ak";
    if (/desert-eagle|mpx|mcx|mr556|bren/.test(id) || /piston/.test(a)) return "piston";
    if (/mp15-pistol|ar-15/.test(id)) return "di";
    return "blow";
  }
  if (defId === "rimfire") return /bolt/.test(a) || /cz-457|mark-ii|t1x|t-bolt|precision-rimfire/.test(id) ? "bolt" : /lever/.test(a) || /henry/.test(id) ? "lever" : "blow";
  if (defId === "bolt") return /straight-pull/.test(a) ? "straight" : /falling-block/.test(a) ? "falling" : "bolt";
  if (defId === "lever") return "lever";
  if (defId === "shotgun") {
    if (/pump/.test(a)) return "pump";
    if (/inertia/.test(a) || /benelli-(m2|sbe|super-black|montefeltro|ethos|vinci)|stoeger-m3/.test(id)) return "sginertia";
    if (/recoil/.test(a) || /browning-a5/.test(id)) return "sgrecoil";
    if (/semi|gas/.test(a) || /benelli-m4|a300|a400|1301|940|sx4|renegauge|1100|11-87/.test(id)) return "sggas";
    return "pump";
  }
  if (defId === "m1911") return "1911";
  if (defId === "revolver") {
    // "Double/single-action revolver" is a double action (it can also be cocked by thumb): only an action that starts with single-action, or a known single-action model, is one
    if (/^single-action/.test(a) || (!/double/.test(a) && /blackhawk|vaquero|wrangler|single-six|bfr|single-action-army|cowboy-single-action|rough-rider|north-american-arms/.test(id))) return "rvsa";
    return /only/.test(a) || /bodyguard/.test(id) ? "rvdao" : "rvda";
  }
  if (defId === "pistol" || defId === "hammer") {
    var p = { glock: /glock/.test(b) || /^glock-/.test(id) };
    // blowback: rimfires, the Hi-Points; with a double-action hammer: tip-up Berettas, the PPK/S, Bersa's .380
    if (/rimfire/.test(a) || /p22(?!\d)|tx22|mark-iv|22-45|sr22|m-p22|wmp|cp33|lcp-ii-22|hi-point/.test(id)) return "pblow";
    if (/tip-up/.test(a) || /tomcat|21a|ppk|thunder-380/.test(id)) return "pblowda";
    if (/delayed blowback/.test(a) || /five-seven|walther-ccp/.test(id)) return "pdelay";
    // the walk does not say how these lock: Kel-Tec calls the PMR-30 a hybrid of blowback and locked breech
    if (/pmr-30|ruger-57/.test(id)) return "pgen";
    if (/double|da\/sa/.test(a) || /rex-zero/.test(id)) return "pdasa";
    if ((/single-action/.test(a) && !/mark-23/.test(id)) || /sa-35|high-power|hi-power|mc-p35|p210|colt-mustang|-sao|csx/.test(id)) return "psa";
    if (defId === "hammer") return "pdasa";
    if (/hammer/.test(a) || /lcp|shield-ez|security-9|bodyguard-380|kel-tec-p(32|3at|f9)/.test(id)) return "phammer";
    return p.glock ? "pglock" : "pstriker";
  }
  if (defId === "bullpup") return /ps90|p90/.test(id) ? "blow" : /tavor/.test(id) ? "ak" : "piston";
  if (defId === "classic") return /bar-mk|benelli-r1/.test(id) ? "piston" : "garand";
  if (defId === "breakaction") return /side-by-side/.test(a) ? "sxs" : /single shot/.test(a) ? "single" : "ou";
  return null;
}

function gsxHwFm(act, id) {
  if (act === "pglock" || act === "pstriker") return "striker";
  if (act === "pdelay") return /walther-ccp/.test(id) ? "striker" : "hammer";
  if (act === "pblow") return /tx22/.test(id) ? "striker" : /p22(?!\d)|sr22|mark-iv|22-45|m-p22|lcp-ii/.test(id) ? "hammer" : null;
  if (/^(1911|psa|pdasa|phammer|pblowda)$/.test(act)) return "hammer";
  return null;
}

// ---------- what the walk says about this build: names, barrel, caliber, magazine
function gsxHwOpt(def, build, slotId) {
  try { var s = def.slots.find(function (x) { return x.id === slotId; }), id = build.picks[slotId]; return s && id ? s.options.find(function (o) { return o.id === id; }) || null : null; } catch (e) { return null; }
}
function gsxHwName(o) {
  if (!o) return "";
  var b = (o.brand || "").trim(), n = (o.name || "").trim();
  if (!b) return n;
  var l = n.toLowerCase(); return l === b.toLowerCase() || l.indexOf(b.toLowerCase() + " ") === 0 ? n : b + " " + n;
}
var GSX_HW_CALS = [[/\.300\s*(?:BLK|Blackout|AAC)/i, ".300 Blackout"], [/6\.5\s*Grendel/i, "6.5 Grendel"], [/6\.5\s*Creedmoor/i, "6.5 Creedmoor"],
  [/\.224\s*Valkyrie/i, ".224 Valkyrie"], [/7\.62\s*x\s*39/i, "7.62x39mm"], [/\.350\s*Legend/i, ".350 Legend"], [/\.450\s*Bushmaster/i, ".450 Bushmaster"]];
function gsxHwCtx(def, build) {
  var fa = gsxHwFaOf(build), act = gsxHwAct(def.id, fa), C = { def: def, build: build, fa: fa, act: act, plat: def.id };
  var bar = gsxHwOpt(def, build, "barrel") || gsxHwOpt(def, build, "barrels"), bl = null;
  try { bl = bar && typeof gsxLen === "function" ? gsxLen(bar) : null; } catch (e) {}
  if (bl == null && bar && bar.p) bl = bar.p.lengthIn || bar.p.inches || null;
  if (bl == null && fa) bl = fa.barrelLengthIn || null;
  C.bl = bl; C.bar = bar;
  var cal = (fa && fa.caliber) || "";
  for (var i = 0; bar && i < GSX_HW_CALS.length; i++) if (GSX_HW_CALS[i][0].test(bar.name || "")) { cal = GSX_HW_CALS[i][1]; break; }
  C.cal = cal;
  C.fm = gsxHwFm(act, (fa && fa.id) || "");
  C.rim = /\.22\s*(LR|WMR|Long Rifle|Magnum)|\.17\s*HMR|rimfire/i.test(cal) || def.id === "rimfire" || /rimfire/i.test((fa && fa.action) || "") || /p22(?!\d)|tx22|mark-iv|22-45|sr22|m-p22|wmp|cp33|lcp-ii-22|pmr-30/.test((fa && fa.id) || "");
  C.sg = def.id === "shotgun" || def.id === "breakaction" || /gauge|\.410/i.test(cal);
  C.gas = bar && bar.p && bar.p.gas ? ({ carbine: "Carbine-length gas system", mid: "Mid-length gas system", rifle: "Rifle-length gas system", pistol: "Pistol-length gas system", intermediate: "Intermediate-length gas system" })[bar.p.gas] || null : null;
  var mag = gsxHwOpt(def, build, "magazine"), cyl = gsxHwOpt(def, build, "cylinder");
  var n = mag && mag.p && (mag.p.rounds || mag.p.capacity);
  C.shots = (cyl && cyl.p && (cyl.p.shots || cyl.p.rounds)) || (def.id === "revolver" && fa && parseInt(fa.capacity, 10)) || 6;
  C.mag = def.id === "revolver" ? C.shots + " shots" : n ? n + "-round magazine" : fa && fa.capacity ? "Holds " + fa.capacity : null;
  // muzzle: a suppressor, a muzzle device, a choke
  C.supp = null; C.muzzle = null; C.choke = null;
  try {
    def.slots.forEach(function (s) {
      var o = gsxHwOpt(def, build, s.id); if (!o || o.category == null) return;
      if (o.category === "muzzle.suppressor") C.supp = gsxHwName(o);
      else if (o.category === "muzzle.device" && !/none|thread protector/i.test(o.name || "")) C.muzzle = gsxHwName(o);
      else if (o.category === "muzzle.choke") C.choke = o.name;
    });
  } catch (e) {}
  C.cylBore = !!(bar && /cylinder bore/i.test(bar.name || ""));
  C.faName = fa ? ((fa.brand || "") + " " + (fa.model || "")).trim() : def.name || "";
  return C;
}
function gsxHwIn(x) { return x == null ? "" : (Math.round(x * 100) / 100) + " in"; }
function gsxHwBarrelVal(C) { var a = []; if (C.bl) a.push(gsxHwIn(C.bl) + (C.plat === "breakaction" ? " barrels" : " barrel")); if (C.cal) a.push(C.cal); return a.join(" · ") || null; }

// ---------- the steps. Each: t title, c what the label calls the part, k parts lit (first with a product names it),
// x words, v value, m / r / r2 where the moving parts go (0 at rest, 1 at the end of their travel), fx glows, s source
function gsxHwSteps(C) {
  var R = GSX_HW_RIG[C.plat] || {}, A = C.act, S = [], sg = C.sg;
  var add = function (o) { S.push(o); };
  var barrelX = function () {
    var x = sg ? "Burning powder turns into hot, high-pressure gas that drives the shot, or a slug, down the smooth barrel."
      : "Burning powder turns into hot, high-pressure gas that drives the bullet down the barrel. Spiral grooves inside it, the rifling, spin the bullet so it flies point first.";
    if (sg) x += C.cylBore ? " This barrel has no choke (cylinder bore), so the shot spreads widest." : C.choke ? " The " + C.choke.replace(/\s*choke( tube)?s?$/i, "") + " choke at the muzzle squeezes the shot to shape its spread." : " A choke at the muzzle squeezes the shot to shape its spread.";
    else if (C.supp) x += " At the muzzle the " + C.supp + " slows and cools the gas, so the shot is quieter, not silent.";
    else if (C.muzzle) x += " At the muzzle the " + C.muzzle + " steers the gas that rushes out behind the bullet.";
    return x;
  };
  var barrel = function () { add({ t: sg ? "Down the barrel" : "Down the barrel", c: "Barrel", k: ["barrel", "barrels", "muzzle", "choke-under", "choke-over"], x: barrelX(), v: gsxHwBarrelVal(C), fx: ["bore"], s: "cycle" }); };
  var fireX = function (who) {
    return C.rim ? who + " the rim of the case, where a rimfire cartridge keeps its priming. That lights the powder."
      : who + " the primer in the base of the cartridge. Its spark lights the powder.";
  };
  var semiRifle = function (op) {
    var mover = R.mover || "bolt", spring = R.springName || "recoil spring", locks = op === "blow" ? "" : op === "roller" ? " and the rollers press back out to hold it" : op === "delay" ? "" : " and turns to lock";
    var bp = C.plat === "bullpup";
    add({ t: "Ready to fire", c: "Chamber and bolt", k: R.ready, v: C.cal || null, s: op === "blow" ? "semi" : "cycle",
      x: (bp ? "In a bullpup the action sits behind the grip, so a full-length barrel fits in a short gun. " : "") +
        (op === "blow" ? "A cartridge sits in the chamber. Nothing locks the bolt: only its weight and the recoil spring hold it shut."
          : op === "roller" ? "A cartridge sits in the chamber. Two rollers in the bolt head press out into recesses at the back of the barrel and hold the bolt shut."
          : "A cartridge sits in the chamber and the bolt is locked behind it. The hammer is cocked, held back by the trigger.") });
    add({ t: "Pull the trigger", c: "Fire control", k: R.trig, s: "cycle",
      x: bp ? "Pulling the trigger draws a long bar back to the hammer behind the grip, and the hammer spring snaps the hammer forward." : "Pulling the trigger moves it off the hammer, and the hammer spring snaps the hammer forward." });
    add({ t: "The primer fires", c: "Firing pin", k: R.fire, fx: ["flash"], s: "cycle", x: fireX("The hammer hits the firing pin, which dents").replace("dents the rim", "crushes the rim") });
    barrel();
    if (op === "di") add({ t: "Gas goes back", c: "Gas system", k: R.gas.concat(["bolt-carrier"]), v: C.gas, fx: ["gas"], s: "ar",
      x: "As the bullet passes a small port in the barrel, some gas flows into the gas block, back through the gas tube and into the bolt carrier through its key." });
    else if (op === "piston") add({ t: "Gas pushes a piston", c: "Gas system", k: R.gas || ["barrel"], v: C.gas, fx: ["piston"], m: 0.12, s: "semi",
      x: "As the bullet passes a small port in the barrel, gas shoves a short piston back. The piston kicks the " + (mover === "operating rod" ? "operating rod" : "bolt carrier") + " into motion while the gas stays up front." });
    else if (op === "ak") add({ t: "Gas pushes the piston", c: "Gas system", k: (R.gas || []).concat(["bolt-carrier"]), fx: ["piston"], m: 0.12, s: "semi",
      x: "As the bullet passes the gas port, gas pushes the long piston. Here the piston is part of the bolt carrier, so the whole carrier is driven back." });
    else if (op === "garand") add({ t: "Gas drives the rod", c: "Gas system", k: R.gas, fx: ["piston"], m: 0.12, s: "semi",
      x: "Near the front, gas tapped from the barrel drives the operating rod back." });
    else if (op === "recoil") add({ t: "Recoil unlocks it", c: "Barrel and bolt", k: ["barrel", "bolt"], m: 0.12, s: "semi",
      x: "The barrel and bolt recoil together a short way. Then the bolt unlocks from the barrel and carries on back." });
    else if (op === "roller") add({ t: "The rollers give way", c: "Bolt", k: R.ready, m: 0.1, s: "semi",
      x: "The case pushes back on the bolt head. The rollers have to be forced inward first, which holds the bolt for a moment while the pressure drops." });
    else if (op === "delay") add({ t: "A short delay", c: "Bolt", k: R.ready, m: 0.1, s: "semi",
      x: "The bolt is not locked, but its design holds it back for a moment while the pressure in the barrel drops." });
    else add({ t: "The case pushes back", c: "Bolt", k: R.ready, m: 0.1, s: "semi",
      x: "The pressure that drives the bullet forward also pushes the case back against the bolt. The heavy bolt starts slowly, giving the bullet time to leave and the pressure time to drop." });
    add({ t: "Unlock and eject", c: mover === "carrier" ? "Bolt carrier" : mover === "operating rod" ? "Operating rod and bolt" : "Bolt", k: R.move, m: 1, fx: ["eject"], s: op === "di" ? "ar" : "cycle",
      x: op === "di" ? "The carrier moves back. Its cam slot turns the bolt by the cam pin to unlock it, then the bolt pulls the empty case out and the ejector flips it out of the ejection port."
        : op === "garand" ? "A cam in the operating rod turns the bolt to unlock it and pulls it back. The extractor draws the empty case out and the ejector flips it clear."
        : op === "blow" || op === "roller" || op === "delay" ? "The bolt keeps going back, pulling the empty case out of the chamber until the ejector knocks it clear."
        : "The carrier's cam turns the bolt to unlock it. The bolt pulls the empty case out of the chamber and the ejector flips it clear." });
    add({ t: "Cock and compress", c: "Hammer and spring", k: R.cock, m: 1, s: "cycle",
      x: "The " + mover + " rides over the hammer and pushes it down until the trigger catches it again. The " + spring + " is squeezed, ready to push back." });
    add({ t: "Feed the next round", c: "Magazine", k: R.feed, m: 0, fx: ["feed"], v: C.mag, top: 110, s: op === "di" ? "ar" : "cycle",
      x: "The " + spring + " drives the " + mover + " forward. The bolt strips the next cartridge off the magazine and pushes it into the chamber" + locks + "." + (R.hold && op !== "blow" ? " After the last round, " + R.hold + "." : "") });
    add({ t: "One shot per pull", c: "Trigger reset", k: R.reset, s: "long",
      x: "Let the trigger go forward and it resets. Every pull fires one shot, which is what semi-automatic means." });
  };
  var pistol = function () {
    var striker = C.fm === "striker", hammer = C.fm === "hammer", blow = A === "pblow" || A === "pblowda", delay = A === "pdelay", gen = A === "pgen";
    var is1911 = A === "1911", fa = C.fa || {}, id = fa.id || "";
    // an internal-hammer pistol drawn on the striker pistol (the Shield EZs, LCP MAX, FN Reflex...): its hammer and sear
    // sit in the fire control housing, and its "striker" part is the firing pin (12-30)
    var hk = hammer && C.plat === "pistol";
    add({ t: "Ready to fire", c: "Slide and barrel", k: R.ready, v: C.cal || null, s: "pistol",
      x: blow ? "A cartridge is in the chamber. Nothing locks this slide to the barrel: its weight and the recoil spring hold it shut." + (striker ? " The striker, a spring-loaded firing pin, is held back." : "")
        : delay ? "A cartridge is in the chamber. The slide is not locked to the barrel: its recoil spring holds it shut." + (striker ? " The striker, a spring-loaded firing pin, is held back." : "")
        : gen ? "A cartridge is in the chamber and the slide is closed behind it."
        : is1911 ? "A cartridge is in the chamber and the barrel is locked into the slide. The grip safety blocks the trigger until your hand squeezes it, and the thumb safety locks the hammer when it is on."
        : striker ? "A cartridge is in the chamber and the barrel is locked into the slide. The striker, a spring-loaded firing pin, is held back."
        : "A cartridge is in the chamber and the barrel is locked into the slide." });
    add({ t: "Pull the trigger", c: "Fire control", k: hk ? R.trig.concat(["trigger-housing"]) : R.trig, s: A === "pglock" ? "glock" : "hand",
      x: A === "pglock" ? "Pulling the trigger draws the trigger bar back. It pushes the firing pin safety out of the way, then slides down a ramp and lets the striker go."
        : striker ? "Pulling the trigger draws the trigger bar back until it lets the striker go."
        : A === "pdasa" || A === "pblowda" ? "In double action, a long pull cocks the hammer and then lets it fall. After the first shot the slide leaves the hammer cocked, so the next pulls are short and light: single action."
        : is1911 ? "With the grip safety squeezed and the thumb safety off, the trigger slides straight back and pushes the sear off the hammer."
        : A === "psa" ? "Single action: the hammer is already cocked, so the trigger only has to let it go."
        : hammer ? "Pulling the trigger lets the hammer go."
        : "Pulling the trigger lets the spring-driven firing mechanism go." });
    add({ t: "The primer fires", c: "Firing pin", k: hk ? ["trigger-housing"].concat(R.fire) : R.fire, fx: ["flash"], s: "cycle",
      x: striker ? fireX("The striker's spring drives it forward into") : is1911 ? "The hammer hits the firing pin. The 1911's firing pin is shorter than its channel, so it flies forward on its own and strikes the primer, which lights the powder."
        : hammer ? fireX("The hammer hits the firing pin, which strikes").replace("strikes the rim", "crushes the rim")
        : fireX("The firing pin is driven forward into") });
    barrel();
    var beretta92 = /beretta-(92|96|m9)|beretta-92/.test(id), px4 = /px4/.test(id);
    add({ t: blow ? "The slide is pushed back" : delay ? "A short delay" : gen ? "The slide goes back" : "Recoil unlocks it", c: blow || gen ? "Slide" : "Barrel and slide", k: R.lock.concat(["slide"]), m: 0.14, s: "semi",
      x: blow ? "The pressure in the case pushes the heavy slide back. Its weight slows it while the pressure drops."
        : gen ? "The pressure in the case drives the slide back against its recoil spring."
        : delay ? "The slide is not locked to the barrel, but its design holds it back for a moment while the pressure drops."
        : "The slide and barrel recoil together for a few millimeters. " + (is1911 ? "Then the barrel's link swings it down, out of the slide's locking lugs."
          : beretta92 ? "Then a locking block under the barrel drops and lets the slide go on." : px4 ? "Then the barrel turns a little and unlocks from the slide."
          : "Then the barrel tips down at the back and unlocks from the slide, which keeps going.") });
    add({ t: "Eject the case", c: "Slide", k: ["slide", "extractor"], m: 1, fx: ["eject"], s: "pistol",
      x: "The extractor claw pulls the empty case out of the chamber, and the ejector knocks it out of the ejection port." });
    add({ t: striker ? "Reset the striker" : hammer ? "Cock the hammer" : "Cock it again", c: striker ? "Striker and spring" : hammer ? "Hammer and spring" : "Slide and spring", k: hk ? ["trigger-housing", "recoil-spring"] : R.cock, m: 1, s: "hand",
      x: (striker ? "The slide's trip back cocks the striker again" : hammer ? "The slide's trip back pushes the hammer back to cocked" : "The slide's trip back cocks the firing mechanism again") + " and squeezes the recoil spring." });
    add({ t: "Feed the next round", c: "Magazine", k: R.feed, m: 0, fx: ["feed"], v: C.mag, top: 110, s: "hand",
      x: "The recoil spring drives the slide forward. It strips the next cartridge off the magazine and pushes it into the chamber" + (blow || delay || gen ? "." : ", and the barrel locks into the slide again.") + " After the last round, " + R.hold + "." });
    add({ t: "One shot per pull", c: "Trigger reset", k: R.reset, s: A === "pglock" ? "glock" : "long",
      x: "Let the trigger forward until it clicks: it has reset and is ready for the next shot. Every pull fires one shot." + (A === "pdasa" ? " A decocking lever, where fitted, lowers the cocked hammer safely." : "") });
  };
  var revolver = function () {
    var sa = A === "rvsa", dao = A === "rvdao";
    add({ t: "Ready to fire", c: "Cylinder", k: R.ready, v: C.mag + (C.cal ? " · " + C.cal : ""), s: "hand",
      x: "Each chamber of the cylinder holds a cartridge: the cylinder is both the magazine and the chamber." });
    if (sa) add({ t: "Cock the hammer", c: "Hammer and cylinder", k: ["hammer", "hand", "cylinder"], r: 1, s: "hand",
      x: "Thumb the hammer back. This turns the cylinder to the next chamber and locks it there. The trigger only lets the hammer go." });
    else add({ t: "Pull the trigger", c: "Fire control", k: R.trig, r: 1, s: "hand",
      x: "Pulling the trigger does three jobs: a part called the hand turns the cylinder to the next chamber, the cylinder stop locks it in line with the barrel, and the hammer is drawn back." + (dao ? " This revolver is double action only, so every shot is a full pull." : "") });
    add({ t: "The primer fires", c: "Hammer", k: R.fire, r: 1, fx: ["flash"], s: "cycle",
      x: sa ? fireX("Pressing the trigger lets the hammer fall, and its blow drives the firing pin into") : fireX("At the end of the pull the hammer falls, and its blow drives the firing pin into") });
    add({ t: "Down the barrel", c: "Barrel", k: ["barrel"], r: 1, fx: ["bore"], v: gsxHwBarrelVal(C), s: "cycle",
      x: "The bullet jumps a small gap from the cylinder into the barrel, then the rifling spins it so it flies point first." });
    add({ t: "Gas at the gap", c: "Cylinder gap", k: R.gap, r: 1, fx: ["gap"], s: "hand",
      x: "A little hot gas sprays sideways out of the gap between the cylinder and the barrel. That is why hands stay clear of it." });
    if (!sa && !dao) add({ t: "Or cock it first", c: "Hammer", k: ["hammer"], r: 1, s: "hand",
      x: "You can also thumb the hammer back first. That turns the cylinder and cocks it, so the trigger pull is short and light: single action." });
    if (sa) add({ t: "Unload one at a time", c: "Ejector rod", k: ["ejector", "cylinder"], r: 1, s: "hand",
      x: "Empty cases stay in the cylinder. On most single-action revolvers you open the loading gate and push them out one at a time with the ejector rod. On some, such as the Colt Single Action Army, the hammer goes to half-cock first so the cylinder can turn." });
    else {
      add({ t: "Swing out the cylinder", c: "Cylinder release", k: R.open, r: 1, r2: 1, vw: { azimuth: -135, polar: 66 }, pad: 24, s: "hand",
        x: "Empty cases stay in the cylinder. Press the cylinder release and the cylinder swings out to the left on its crane." });
      add({ t: "Push out the empties", c: "Ejector", k: ["ejector"], r: 1, r2: 1, m: 1, vw: { azimuth: -135, polar: 66 }, pad: 26, s: "hand",
        x: "Pushing the ejector rod lifts the star at the back of the cylinder, so all the cases come out at once." });
    }
  };
  var bolt = function () {
    var straight = A === "straight", falling = A === "falling";
    add({ t: "Ready to fire", c: "Bolt", k: R.ready || ["bolt"], v: C.cal || null, s: "long",
      x: falling ? "A cartridge is in the chamber and the breech block is raised behind it, locked." : "A cartridge is in the chamber and the bolt's locking lugs are turned into the receiver. The firing pin is cocked." });
    add({ t: "Pull the trigger", c: "Trigger", k: R.trig || ["trigger"], s: "cycle", x: falling ? "Pulling the trigger lets the hammer go." : "Pulling the trigger moves the sear out of the way of the firing pin's cocking piece." });
    add({ t: "The primer fires", c: "Firing pin", k: R.fire || ["bolt"], fx: ["flash"], s: "cycle", x: falling ? fireX("The hammer hits the firing pin, which strikes") : fireX("The firing pin spring drives the pin forward into") });
    barrel();
    if (falling) {
      add({ t: "Drop the block", c: "Lever", k: ["trigger"], s: "long", x: "Pushing the lever below the grip drops the breech block below the chamber, and the fired case is thrown out." });
      add({ t: "Load by hand", c: "Chamber", k: ["barrel"], s: "long", x: "There is no magazine: the next cartridge goes into the chamber by hand." });
      add({ t: "Close it", c: "Lever", k: ["trigger"], s: "long", x: "Pulling the lever back up raises the block and locks it." });
      return;
    }
    if (!straight) add({ t: "Lift the bolt", c: "Bolt handle", k: R.lift, r: 1, s: "long",
      x: "Lift the bolt handle. The bolt turns and its lugs come out of their recesses in the receiver, so it unlocks." });
    add({ t: straight ? "Pull straight back" : "Pull it back", c: "Bolt", k: R.move, r: straight ? 0 : 1, m: 1, fx: ["eject"], s: "long",
      x: (straight ? "Pull the handle straight back: the bolt head unlocks without the handle turning. " : "Pull the bolt back. ") + "The extractor draws the empty case out of the chamber and the ejector flips it clear." });
    add({ t: "Push it forward", c: "Magazine", k: R.feed, r: straight ? 0 : 1, m: 0, fx: ["feed"], v: C.mag, top: 110, s: "long",
      x: "Push the bolt forward. It strips the next cartridge from the magazine and pushes it into the chamber." });
    add({ t: straight ? "Locked again" : "Turn it down", c: "Bolt handle", k: R.lift || R.move, r: 0, m: 0, s: "long",
      x: (straight ? "The bolt head locks as it closes." : "Turn the handle down to lock the lugs.") + " Working the bolt has cocked the firing pin again, so it is ready to fire." });
  };
  var lever = function () {
    add({ t: "Ready to fire", c: "Bolt and locking block", k: R.ready || ["bolt"], v: C.cal || null, s: "long",
      x: "A cartridge is in the chamber and the locking block holds the bolt shut. The hammer is cocked." });
    add({ t: "Pull the trigger", c: "Trigger", k: R.trig || ["trigger", "hammer"], s: "long", x: "Pulling the trigger releases the hammer." });
    add({ t: "The primer fires", c: "Hammer and firing pin", k: R.fire || ["hammer"], fx: ["flash"], s: "cycle", x: fireX("The hammer hits the firing pin, which strikes") });
    barrel();
    add({ t: "Swing the lever down", c: "Lever", k: R.move || ["bolt"], r: 1, m: 1, s: "long",
      x: "Swing the lever down and forward. It drops the locking block, draws the bolt back and pushes the hammer back to cocked." });
    add({ t: "Out goes the case", c: "Extractor and ejector", k: R.eject || ["bolt"], r: 1, m: 1, fx: ["eject"], s: "long",
      x: "As the bolt comes back, the extractor pulls the empty case out of the chamber and the ejector throws it clear." });
    add({ t: "The next round", c: "Magazine tube", k: R.feed || ["bolt"], r: 1, m: 1, v: C.mag, s: "long",
      x: "A spring in the magazine tube under the barrel pushes the next cartridge back onto the carrier, which lifts it in line with the chamber." });
    add({ t: "Close the lever", c: "Lever", k: R.move || ["bolt"], r: 0, m: 0, s: "long",
      x: "Bring the lever back up. The bolt pushes the cartridge into the chamber and the locking block rises to lock it." });
  };
  var shotgun = function () {
    var pump = A === "pump";
    add({ t: "Ready to fire", c: "Chamber and bolt", k: R.ready, v: C.cal || null, s: "long",
      x: "A shell is in the chamber, the bolt is locked, and the hammer inside the trigger group is cocked." });
    add({ t: "Pull the trigger", c: "Trigger group", k: R.trig, s: "long", x: "Pulling the trigger releases the hammer." });
    add({ t: "The primer fires", c: "Firing pin", k: R.fire, fx: ["flash"], s: "cycle", x: "The hammer hits the firing pin, which strikes the primer in the shell's metal base. Its spark lights the powder." });
    barrel();
    if (pump) {
      add({ t: "Pull the forend back", c: "Forend and action bars", k: R.pump, m: 1, s: "long",
        x: "Pull the forend back. The action bars unlock the bolt and pull it back, which also cocks the hammer." });
      add({ t: "Out goes the hull", c: "Bolt", k: ["bolt", "bolt-slide"], m: 1, fx: ["eject"], s: "long",
        x: "The extractor pulls the empty hull out of the chamber and the ejector flips it out of the side port." });
      add({ t: "The next shell", c: "Magazine tube", k: R.feed, m: 1, fx: ["feed"], v: C.mag, s: "long",
        x: "The next shell slides back out of the magazine tube under the barrel, and the elevator lifts it up in front of the bolt." });
      add({ t: "Push it forward", c: "Forend", k: R.pump, m: 0, s: "long",
        x: "Push the forend forward. The bolt pushes the shell into the chamber and locks. To open it without firing, press the action release first." });
      return;
    }
    if (A === "sginertia") add({ t: "Recoil does the work", c: "Bolt", k: R.move, m: 0.1, s: "benelli",
      x: "No gas is used: it stays in the barrel. As the gun recoils, the bolt body stays put for an instant and squeezes a stiff spring inside it, which then throws the bolt back and turns its head to unlock." });
    else if (A === "sgrecoil") add({ t: "Recoil does the work", c: "Bolt", k: R.move, m: 0.1, s: "semi",
      x: "This action is worked by the gun's recoil, not by gas: as the gun moves back, the bolt is thrown back to unlock." });
    else add({ t: "Gas drives the piston", c: "Gas piston", k: R.gas, m: 0.1, fx: ["piston"], s: "semi",
      x: "As the shot moves down the barrel, gas bleeds through small ports into a cylinder under it and shoves a piston back. The piston drives the bolt back through the action bars." });
    add({ t: "Unlock and eject", c: "Bolt", k: R.move, m: 1, fx: ["eject"], s: "long",
      x: "The bolt unlocks and moves back, pulling the empty hull out of the chamber. The ejector flips it out of the port, and the hammer is cocked again." });
    add({ t: "The next shell", c: "Magazine tube", k: R.feed, m: 1, v: C.mag, s: "long",
      x: "A shell is let out of the magazine tube onto the carrier, which lifts it in line with the chamber." });
    add({ t: "Chamber and lock", c: "Bolt", k: R.move, m: 0, s: "long", x: "The recoil spring drives the bolt forward. It pushes the shell into the chamber and locks." });
    add({ t: "One shot per pull", c: "Trigger reset", k: R.reset, s: "long", x: "Let the trigger go forward and it resets. Every pull fires one shot, which is what semi-automatic means." });
  };
  var breaker = function () {
    var one = A === "single", sxs = A === "sxs";
    add({ t: "Ready to fire", c: "Action", k: R.ready, v: C.cal || null, s: "long",
      x: one ? "A shell is in the chamber and the locking bolt holds the barrel shut. The hammer is cocked." : "A shell is in each chamber. The locking bolt holds the barrels shut and both hammers are cocked." });
    add({ t: "Pull the trigger", c: "Trigger", k: R.trig, s: "long",
      x: one ? "Pulling the trigger releases the hammer." : sxs ? "Side-by-sides have either two triggers, one for each barrel, or a single trigger that fires one barrel and then the other."
        : "Pulling the trigger releases the hammer for the first barrel. On most over/unders the selector on the safety picks which barrel fires first." });
    add({ t: "The primer fires", c: "Hammer and firing pin", k: R.fire, fx: ["flash"], s: "cycle", x: "The hammer hits that barrel's firing pin, which strikes the primer in the shell's base. Its spark lights the powder." });
    barrel();
    if (!one) add({ t: "Then the other barrel", c: "Second hammer", k: R.second, s: "long", x: "The trigger then switches to the other hammer, so the next pull fires the other barrel." });
    add({ t: "Break it open", c: "Top lever and hinge", k: R.open, r: 1, m: 1, s: "long",
      x: "Push the top lever aside. The locking bolt slides back and the barrels swing down on the hinge pin. Opening cocks the hammers again." });
    add({ t: "Out come the shells", c: "Ejectors", k: R.eject, r: 1, m: 1, r2: 1, s: "long",
      x: "Ejectors throw fired shells clear. An unfired shell is only lifted, so you take it out by hand. Guns with plain extractors lift every shell." });
    add({ t: "Close it", c: "Locking bolt", k: R.open, r: 0, m: 0, r2: 0, s: "long", x: "Put in fresh shells and close the gun. The locking bolt snaps back into the barrels." });
  };
  if (/^(di|piston|ak|blow|roller|delay|garand|recoil)$/.test(A) && C.plat !== "rimfire") semiRifle(A);
  else if (C.plat === "rimfire") { if (A === "bolt") { bolt(); } else if (A === "lever") { lever(); } else semiRifle("blow"); }
  else if (/^(pglock|pstriker|pdasa|psa|phammer|pblow|pblowda|pdelay|pgen|1911)$/.test(A)) pistol();
  else if (/^rv/.test(A)) revolver();
  else if (/^(bolt|straight|falling)$/.test(A)) bolt();
  else if (A === "lever") lever();
  else if (/^(pump|sg)/.test(A)) shotgun();
  else if (/^(ou|sxs|single)$/.test(A)) breaker();
  return S;
}

// ---------- state: what the card shows (gsxHwUi) and what the 3D frame loop reads (gsxHwL)
var gsxHwUi = { on: false, i: 0, play: true }, gsxHwUiSubs = new Set(), gsxHwL = null, GSX_HW_Z = [0, 0, 0, 0], gsxHwLast = null;
// the camera keeps the step's framing when the card changes size or the window does (hooks.py: the camera's inset and resize handlers)
function gsxHwReframe() {
  var L = gsxHwL, f = gsxHwLast;
  if (!L || L.closing || !gsxHwUi.on || !f || !tr.gsxFrame) return false;
  try { return !!tr.gsxFrame(f.keys, void 0, f.pad, f.top); } catch (e) { return false; }
}
function gsxHwSet(p) { gsxHwUi = Object.assign({}, gsxHwUi, p); gsxHwUiSubs.forEach(function (f) { try { f(gsxHwUi); } catch (e) {} }); }
function gsxHwUse() {
  var R = gsxR(), _u = R.useState(gsxHwUi), set = _u[1];
  R.useEffect(function () { var f = function (u) { set(u); }; gsxHwUiSubs.add(f); set(gsxHwUi); return function () { gsxHwUiSubs.delete(f); }; }, []);
  return _u[0];
}
function gsxHwNow() { return typeof performance !== "undefined" && performance.now ? performance.now() : Date.now(); }
function gsxHwStill() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function gsxHwEase(u) { u = Math.max(0, Math.min(1, u)); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
function gsxHwVal(a, now) { if (!a) return 0; var u = a.d > 0 ? (now - a.t0) / a.d : 1; return a.f + (a.to - a.f) * gsxHwEase(u); }
function gsxHwGo(a, to, now, d) { var cur = gsxHwVal(a, now); return { f: cur, to: to, t0: now, d: Math.abs(to - cur) < 1e-4 ? 0 : d }; }
function gsxHwBusy(now) { var L = gsxHwL; if (!L) return false; for (var k in L.a) { var a = L.a[k]; if (a && a.d > 0 && now - a.t0 < a.d + 30) return true; } return false; }

// parts' boxes at rest, in assembly units
function gsxHwBoxes(parts) {
  var m = new Map();
  try { parts.forEach(function (p) { var b = i0(p, 0); if (!b.isEmpty()) m.set(p.key, { min: [b.min.x, b.min.y, b.min.z], max: [b.max.x, b.max.y, b.max.z] }); }); } catch (e) {}
  return m;
}
// room left around a step's parts: more around small parts, and never so much that a step on most of a handgun shows less than the whole gun
function gsxHwBoxOf(B, keys) {
  var u = null;
  B.forEach(function (b, k) { if (keys && keys.indexOf(k) < 0) return; if (!u) u = { min: b.min.slice(), max: b.max.slice() }; else for (var a = 0; a < 3; a++) { u.min[a] = Math.min(u.min[a], b.min[a]); u.max[a] = Math.max(u.max[a], b.max[a]); } });
  return u;
}
function gsxHwPad(L, keys, top) {
  var u = gsxHwBoxOf(L.B, keys), g = L.gun || (L.gun = gsxHwBoxOf(L.B, null));
  if (!u || !g) return void 0;
  if (top) u.min[1] = Math.max(u.min[1], u.max[1] - top);
  var dg = function (b) { var x = b.max[0] - b.min[0], y = b.max[1] - b.min[1], z = b.max[2] - b.min[2]; return Math.sqrt(x * x + y * y + z * z); };
  var d = dg(u), D = dg(g);
  return Math.max(4, Math.min(Math.max(16, Math.min(42, 44 - d * 0.06)), (D - d) * 0.25));
}
function gsxHwMid(b) { return [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2]; }

// the moving parts of this model: what slides back, what turns about which pivot, which springs squeeze
function gsxHwRigUp(def, parts, C) {
  var R = GSX_HW_RIG[def.id] || {}, B = gsxHwBoxes(parts), mv = new Map(), has = function (k) { return B.has(k); };
  var put = function (k) { var o = mv.get(k); if (!o) { o = { tx: 0, w: "m", rot: [], sc: 0, anchor: 0 }; mv.set(k, o); } return o; };
  var act = C.act;
  var txKeys = (R.tx || []).slice(), travel = R.travel || 0;
  if (R.slide) {
    // a pistol's slide carries everything riding on it: sights, the optic and its plate (parts sitting on top of it)
    var sl = B.get("slide");
    parts.forEach(function (p) {
      if (p.group === "Slide assembly") txKeys.push(p.key);
      else if (sl) { var b = B.get(p.key); if (b && b.min[1] >= sl.max[1] - 3 && b.min[0] >= sl.min[0] - 2 && b.max[0] <= sl.max[0] + 2 && !/frame|magazine|grip/.test(p.key)) txKeys.push(p.key); }
    });
    if (has("bushing")) txKeys.push("bushing");
    if (has("spring-plug")) txKeys.push("spring-plug");
    if (has("barrel")) { var ob = put("barrel"); ob.tx = travel; ob.cap = R.barrelBack || 0; }
  }
  if (C.plat === "shotgun") {
    if (act === "pump") txKeys = txKeys.concat(R.pumpTx || []);
    else if (act === "sggas") { (R.gasTx || []).forEach(function (k) { if (has(k)) put(k).tx = k === "gas-piston" ? 14 : travel; }); }
  }
  if (/^(rv)/.test(act)) txKeys = [];
  txKeys.forEach(function (k) { if (has(k)) put(k).tx = put(k).tx || travel; });
  (R.rodTx || []).forEach(function (k) { if (has(k)) put(k).tx = 16; });
  (R.spring || []).forEach(function (k) {
    var b = B.get(k); if (!b) return;
    var len = b.max[0] - b.min[0]; if (!(len > travel * 1.3)) return;
    var o = put(k); o.sc = travel / len; o.anchor = b.min[0];
  });
  // turns
  (R.rot || []).forEach(function (q) {
    var pb = B.get(q.at); if (!pb) return;
    var P = gsxHwMid(pb);
    q.k.forEach(function (k) { if (has(k)) put(k).rot.push({ ax: q.ax, P: P, ang: q.ang, w: q.w }); });
  });
  if (/^rv/.test(act)) {
    // the cylinder turns one chamber about its own axis; the crane swings it out to the left; the ejector pushes the cases
    var cb = B.get("cylinder"), kb = B.get("crane");
    var cyl = ["cylinder", "ejector"]; parts.forEach(function (p) { if (/^round-/.test(p.key)) cyl.push(p.key); });
    if (cb) {
      var Pc = [0, (cb.min[1] + cb.max[1]) / 2, (cb.min[2] + cb.max[2]) / 2];
      cyl.forEach(function (k) { if (has(k)) put(k).rot.push({ ax: "x", P: Pc, ang: 360 / (C.shots || 6), w: "r" }); });
      if (kb && act !== "rvsa") {
        var Pk = [0, cb.min[1], cb.min[2]];
        cyl.concat(["crane"]).forEach(function (k) { if (has(k)) put(k).rot.push({ ax: "x", P: Pk, ang: -95, w: "r2" }); });
        cyl.forEach(function (k) { if (has(k) && k !== "cylinder") put(k).tx = 18; });
      }
    }
  }
  if (def.id === "breakaction") (R.ejTx || []).forEach(function (k) { if (has(k)) { var o = put(k); o.tx = /shell/.test(k) ? 34 : 6; o.w = "r2"; } });
  if (def.id === "breakaction" && has("locking-bolt")) put("locking-bolt").tx = 8;
  if (def.id === "lever" || (C.plat === "rimfire" && act === "lever")) { if (has("locking-block")) put("locking-block").ty = -12; }
  if (C.plat === "rimfire" && act !== "bolt") mv.forEach(function (o) { o.rot = []; });
  if (act === "falling") mv.clear();
  if (act === "straight") mv.forEach(function (o) { o.rot = []; });
  return { mv: mv, B: B };
}

// ---------- per frame, called by each part's frame loop (hooks.py): where the part sits while the walk is on
function gsxHwOff(T, p) {
  var L = gsxHwL; if (!L || !L.mv) return GSX_HW_Z;
  var o = L.mv.get(p.key); if (!o) return GSX_HW_Z;
  try {
    o.T = T; o.roll = (p.roll || 0) * Math.PI / 180;
    var now = gsxHwNow(), v = { m: gsxHwVal(L.a.m, now), r: gsxHwVal(L.a.r, now), r2: gsxHwVal(L.a.r2, now) };
    var at = p.at || [0, 0, 0], f = v[o.w] || 0;
    var dx = (o.tx || 0) * f; if (o.cap) dx = Math.min(dx, o.cap);
    var q = [at[0] - dx, at[1] + (o.ty || 0) * v.m, at[2]], rx = 0, rz = 0;
    for (var i = 0; i < o.rot.length; i++) {
      var R = o.rot[i], ang = R.ang * (v[R.w] || 0) * Math.PI / 180; if (!ang) continue;
      var c = Math.cos(ang), s = Math.sin(ang), P = R.P;
      if (R.ax === "x") { var y1 = q[1] - P[1], z1 = q[2] - P[2]; q = [q[0], P[1] + y1 * c - z1 * s, P[2] + y1 * s + z1 * c]; rx += ang; }
      else { var x1 = q[0] - P[0], y2 = q[1] - P[1]; q = [P[0] + x1 * c - y2 * s, P[1] + x1 * s + y2 * c, q[2]]; rz += ang; }
    }
    if (o.rot.length) { T.rotation.x = (p.roll || 0) * Math.PI / 180 + rx; T.rotation.z = rz; }
    if (o.sc) { var k = 1 - o.sc * v.m; T.scale.x = k; q[0] += o.anchor * (1 - k); }
    return [q[0] - at[0], q[1] - at[1], q[2] - at[2], 1];
  } catch (e) { return GSX_HW_Z; }
}
// the parts lit on this step stay as they are; the rest fade (shells keep the x-ray look)
function gsxHwDim(p) {
  var L = gsxHwL; if (!L || !L.keys || L.closing) return -1;
  if (L.keys.has(p.key) || p.__gsxShell) return 0;
  return 0.6;
}
function gsxHwSolid(p) { var L = gsxHwL; return !!(L && !L.closing && L.solid && L.solid.has(p.key)); }
function gsxHwReset() {
  var L = gsxHwL; if (!L || !L.mv) return;
  L.mv.forEach(function (o, k) { if (o.T) { try { if (o.rot.length) { o.T.rotation.z = 0; o.T.rotation.x = (o.roll || 0); } if (o.sc) o.T.scale.x = 1; } catch (e) {} } });
}

// ---------- glows drawn over the 3D view: the bullet down the bore, gas going back, the primer's flash, a case thrown
// out, a round fed up, gas at a revolver's gap. Points are in assembly units and go through the stage's projection.
function gsxHwPaths(L) {
  var B = L.B, P = {}, bar = B.get("barrel") || B.get("barrels"), by = 0, bz = 0;
  if (!bar) return P;
  var R = GSX_HW_RIG[L.def.id] || {}, x0 = bar.min[0], x1 = bar.max[0];
  ["muzzle", "choke-under"].forEach(function (k) { var b = B.get(k); if (b) x1 = Math.max(x1, b.max[0]); });
  L.parts.forEach(function (p) { if (p.product && p.product.category === "muzzle.suppressor") { var b = B.get(p.key); if (b) x1 = Math.max(x1, b.max[0]); } });
  if (L.def.id === "revolver") { var r1 = B.get("round-1"); if (r1) { by = (r1.min[1] + r1.max[1]) / 2; bz = (r1.min[2] + r1.max[2]) / 2; } }
  if (L.def.id === "breakaction") { var su = B.get("shell-under"); if (su) { by = (su.min[1] + su.max[1]) / 2; } x0 = 4; }
  if (L.def.id === "pistol" || L.def.id === "hammer" || L.def.id === "m1911") {
    var sl = B.get("slide"); by = sl ? sl.max[1] - 11 : 0;
  }
  P.bore = [[x0 + 6, by, bz], [x1 + 30, by, bz]];
  P.flash = [x0 + 2, by, bz];
  var ch = x0 + (R.port || -14);
  P.eject = [[ch, by + 3, bz + 5], [ch - 6, by + 40, bz + 55], [ch - 16, by + 26, bz + 120]];
  var mg = B.get("magazine") || B.get("tube");
  if (mg) P.feed = L.def.id === "shotgun" ? [[ch + 10, mg.max[1] - 8, 0], [ch - 30, by - 14, 0], [x0 + 10, by, bz]] : [[(mg.min[0] + mg.max[0]) / 2, mg.max[1] - 4, 0], [x0 - 20, by - 6, 0], [x0 + 8, by, bz]];
  var gb = B.get("gas-block") || B.get("gas-cylinder"), gt = B.get("gas-tube");
  if (gb && gt && L.def.id === "ar15") {
    var ty = (gt.min[1] + gt.max[1]) / 2, gx = (gb.min[0] + gb.max[0]) / 2;
    P.gas = [[gx, by + 6, 0], [gx, ty, 0], [gt.min[0] + 4, ty, 0], [gt.min[0] - 10, ty - 4, 0]];
  }
  var gp = gb || B.get("gas-piston");
  if (gp) { var py = (gp.min[1] + gp.max[1]) / 2, px = (gp.min[0] + gp.max[0]) / 2; P.piston = [[px, by + 3, 0], [px, py, 0], [gp.min[0] - 40, py, 0]]; }
  P.gap = [x0, by, bz];
  return P;
}
function gsxHwAlong(pts, u) {
  var seg = [], tot = 0;
  for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  var want = u * tot;
  for (var j = 0; j < seg.length; j++) {
    if (want <= seg[j] || j === seg.length - 1) { var t = seg[j] ? Math.min(1, want / seg[j]) : 0, a = pts[j], b = pts[j + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    want -= seg[j];
  }
  return pts[pts.length - 1];
}
function gsxHwDot(g, x, y, r, col, a) {
  r = Math.max(0.5, r); a = Math.max(0, Math.min(1, a));
  if (!isFinite(x) || !isFinite(y) || !isFinite(r)) return;
  var gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, "rgba(255,255,255," + a + ")"); gr.addColorStop(0.25, col.replace("A", String(a))); gr.addColorStop(1, col.replace("A", "0"));
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}
// drawn in the 3D view's frame loop: a fault here must never stop it
function gsxHwDraw() { try { gsxHwDraw0(); } catch (e) {} }
function gsxHwDraw0() {
  var L = gsxHwL, cv = document.querySelector("[data-gsxhw-fx]");
  if (!cv) return;
  var dpr = Math.min(2, window.devicePixelRatio || 1), W = tr.width || cv.clientWidth, H = tr.height || cv.clientHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  var g = cv.getContext("2d"); if (!g) return;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  if (!L || L.closing || !L.fx || !L.fx.length || gsxHwStill()) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = "lighter";
  var now = gsxHwNow(), t = (now - L.fxT0) / 1000, P = L.paths, pr = function (p) { return tr.project(p); };
  if (!(t >= 0)) return;
  L.fx.forEach(function (fx) {
    if (fx === "bore" && P.bore) {
      var u = (t % 1.7) / 1.25; if (u > 1) return;
      for (var i = 0; i < 9; i++) { var uu = u - i * 0.035; if (uu < 0) break; var q = pr(gsxHwAlong(P.bore, uu)); if (q) gsxHwDot(g, q.x, q.y, i ? 9 - i * 0.6 : 7, i ? "rgba(255,150,60,A)" : "rgba(255,214,150,A)", i ? 0.5 - i * 0.05 : 0.95); }
    } else if (fx === "flash" && P.flash) {
      var ph = t % 1.6, q2 = pr(P.flash); if (!q2 || ph > 0.5) return;
      var k = ph / 0.5; gsxHwDot(g, q2.x, q2.y, 8 + 30 * k, "rgba(255,190,90,A)", 0.9 * (1 - k));
    } else if ((fx === "gas" && P.gas) || (fx === "piston" && P.piston)) {
      var path = fx === "gas" ? P.gas : P.piston;
      for (var j = 0; j < 7; j++) { var u2 = ((t * 0.7) + j / 7) % 1, q3 = pr(gsxHwAlong(path, u2)); if (q3) gsxHwDot(g, q3.x, q3.y, 7, "rgba(150,205,255,A)", 0.75 * (1 - u2 * 0.5)); }
    } else if (fx === "eject" && P.eject) {
      var u3 = (t % 1.8) / 1.1; if (u3 > 1) return;
      var q4 = pr(gsxHwAlong(P.eject, u3)); if (q4) gsxHwDot(g, q4.x, q4.y, 8, "rgba(240,196,90,A)", 0.9 * (1 - u3 * 0.6));
    } else if (fx === "feed" && P.feed) {
      var u4 = (t % 2) / 1.3; if (u4 > 1) return;
      var q5 = pr(gsxHwAlong(P.feed, u4)); if (q5) gsxHwDot(g, q5.x, q5.y, 7, "rgba(240,196,90,A)", 0.85);
    } else if (fx === "gap" && P.gap) {
      var ph2 = t % 1.5; if (ph2 > 0.7) return;
      var k2 = ph2 / 0.7, c0 = P.gap;
      [[0, 1], [0, -1], [0.6, 0.8], [0.6, -0.8]].forEach(function (d) {
        var q6 = pr([c0[0], c0[1] + d[1] * (14 + 30 * k2), c0[2] + d[0] * (14 + 30 * k2)]); if (q6) gsxHwDot(g, q6.x, q6.y, 6 + 10 * k2, "rgba(200,220,255,A)", 0.7 * (1 - k2));
      });
    }
  });
}

// ---------- running a walk: build it for the firearm on screen, move to a step, close it
function gsxHwBuild() {
  var st = ue.getState(), def = st.def, build = st.build, parts = st.assembly && st.assembly.parts;
  if (!def || !build || !parts || !parts.length) return null;
  var C = gsxHwCtx(def, build), steps = gsxHwSteps(C);
  if (!steps.length) return null;
  var have = new Set(parts.map(function (p) { return p.key; }));
  steps.forEach(function (s) { s.k = (s.k || []).filter(function (k) { return have.has(k); }); });
  var rig = gsxHwRigUp(def, parts, C), R = GSX_HW_RIG[def.id] || {};
  var L = { def: def, build: build, parts: parts, C: C, steps: steps, mv: rig.mv, B: rig.B, a: { m: null, r: null, r2: null }, keys: new Set(), solid: new Set(R.solid || []), fx: [], fxT0: gsxHwNow() };
  L.paths = gsxHwPaths(L);
  return L;
}
function gsxHwLoop() {
  if (gsxHwLoop.on) return;
  gsxHwLoop.on = true;
  var tick = function () {
    var L = gsxHwL;
    if (!L) { gsxHwLoop.on = false; return; }
    var now = gsxHwNow(), busy = gsxHwBusy(now), glow = !L.closing && L.fx.length && !gsxHwStill();
    if (busy || glow) { try { lu(); } catch (e) {} }
    if (L.closing && !busy) { gsxHwReset(); gsxHwL = null; gsxHwLoop.on = false; try { lu(); } catch (e) {} return; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function gsxHwStep(i, first) {
  var L = gsxHwL; if (!L) return;
  i = Math.max(0, Math.min(L.steps.length - 1, i));
  var s = L.steps[i], now = gsxHwNow(), still = gsxHwStill(), d = still ? 0 : 900;
  L.a.m = gsxHwGo(L.a.m, s.m || 0, now, d); L.a.r = gsxHwGo(L.a.r, s.r || 0, now, d); L.a.r2 = gsxHwGo(L.a.r2, s.r2 || 0, now, d);
  L.keys = new Set(s.k); L.fx = s.fx || []; L.fxT0 = now + (still ? 0 : 450);
  gsxHwLoop();
  try { lu(); } catch (e) {}
  // the camera shows the whole gun from the side on the first step, then closes in on each step's parts;
  // a step can ask for its own angle (the revolver's cylinder is seen from behind), and the next step goes back to the side
  var hid = ue.getState().hidden || {};
  var keys = i === 0 ? L.parts.filter(function (p) { return !hid[p.key]; }).map(function (p) { return p.key; }) : s.k.length ? s.k : null;
  var top = i === 0 ? void 0 : s.top;
  var view = s.vw || (first || L.turned ? { azimuth: 8, polar: 85 } : void 0), pad = i === 0 ? 0 : s.pad != null ? s.pad : keys ? gsxHwPad(L, keys, top) : void 0;
  L.turned = !!s.vw;
  gsxHwLast = keys ? { keys: keys, pad: pad, top: top } : null;
  setTimeout(function () {
    try {
      if (keys && tr.gsxFrame) tr.gsxFrame(keys, view, pad, top);
      else tr.fit();
    } catch (e) {}
  }, first ? 60 : 20);
}
function gsxHwOpen() {
  var L = gsxHwBuild(); if (!L) return false;
  var st = ue.getState();
  L.was = { xray: !!st.gsxXray, explode: st.explode || 0, ins: Object.assign({}, tr.insets) };
  try { if (typeof gsxPkSet === "function" && gsxPkUi.open) gsxPkSet({ open: false }); } catch (e) {}
  try { if (st.selected) st.select(null); if (st.openSlot) st.setOpenSlot(null); } catch (e) {}
  try { var z = Ze.getState(); if (z.drawer) z.setDrawer(null); if (z.phoneSheet) Ze.setState({ phoneSheet: null }); } catch (e) {}
  gsxHwL = L; gsxHwLast = null;
  ue.setState({ gsxXray: true, explode: 0 });
  gsxHwSet({ on: true, i: 0, play: !gsxHwStill(), n: L.steps.length, key: L.def.id + "|" + (L.build.firearmId || "") });
  gsxHwStep(0, true);
  return true;
}
function gsxHwClose() {
  var L = gsxHwL;
  gsxHwSet({ on: false, play: false });
  if (!L) return;
  var now = gsxHwNow();
  L.a.m = gsxHwGo(L.a.m, 0, now, 350); L.a.r = gsxHwGo(L.a.r, 0, now, 350); L.a.r2 = gsxHwGo(L.a.r2, 0, now, 350);
  L.closing = true; L.fx = [];
  try { ue.setState({ gsxXray: L.was.xray, explode: L.was.explode }); } catch (e) {}
  gsxHwLast = null;
  try {
    tr.setInsets(L.was.ins);
    var v = ue.getState().view, ang = v && v.name && v.name !== "shooter" && typeof TKe !== "undefined" ? TKe[v.name] || TKe.hero : null;
    var hid = ue.getState().hidden || {}, all = L.parts.filter(function (p) { return !hid[p.key]; }).map(function (p) { return p.key; });
    if (!(ang && tr.gsxFrame && tr.gsxFrame(all, ang, 0))) tr.fit();
  } catch (e) {}
  gsxHwLoop();
}

// ---------- the card: step label, words, value, controls, source
function gsxHwIcon(name, size) {
  var d = { play: "M8 5.5v13l11-6.5z", pause: "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z", prev: "M15 5l-7 7 7 7", next: "M9 5l7 7-7 7", x: "M6 6l12 12M18 6L6 18" }[name];
  var fill = name === "play" || name === "pause";
  return gsxH("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: fill ? "currentColor" : "none", stroke: fill ? "none" : "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, gsxH("path", { d: d }));
}
function gsxHwLabel(L, s) {
  var p = null;
  for (var i = 0; i < s.k.length && !p; i++) { var q = L.parts.find(function (x) { return x.key === s.k[i]; }); if (q && q.product) p = q; }
  var q0 = p || L.parts.find(function (x) { return x.key === s.k[0]; });
  var name = q0 ? (q0.product ? gsxHwName(q0.product) : q0.name) : L.C.faName;
  return { cat: s.c, name: name };
}
function GsxHwCard(props) {
  var R = gsxR(), ui = props.ui, phone = props.phone, L = gsxHwL;
  var boxRef = R.useRef(null);
  // play: the next step after the words are in and a moment to read them
  R.useEffect(function () {
    if (!ui.on || !ui.play || !L) return;
    var s = L.steps[ui.i]; if (!s) return;
    var words = (s.x || "").split(/\s+/).length, ms = Math.max(4200, 1400 + words * 230);
    var t = setTimeout(function () {
      if (!gsxHwL) return;
      if (gsxHwUi.i >= gsxHwL.steps.length - 1) { gsxHwSet({ play: false }); return; }
      gsxHwSet({ i: gsxHwUi.i + 1 }); gsxHwStep(gsxHwUi.i);
    }, ms);
    return function () { clearTimeout(t); };
  }, [ui.on, ui.play, ui.i]);
  // the camera keeps the gun above the card
  R.useEffect(function () {
    if (!ui.on) return;
    var place = function () {
      var host = document.querySelector("[data-gsxhw-host]"), box = boxRef.current;
      if (!host || !box) return;
      var H = host.getBoundingClientRect(), B = box.getBoundingClientRect();
      tr.setInsets({ bottom: Math.max(0, Math.round(H.bottom - B.top + 10)), left: 0, right: 0 });
      if (gsxHwL) gsxHwStep(gsxHwUi.i);
    };
    var t = setTimeout(place, 40), ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(function () { clearTimeout(t); t = setTimeout(place, 120); }) : null;
    if (ro && boxRef.current) ro.observe(boxRef.current);
    var key = function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === "Escape") gsxHwClose();
      else if (e.key === "ArrowRight" && e.target === document.body) { gsxHwSet({ i: Math.min(gsxHwUi.n - 1, gsxHwUi.i + 1), play: false }); gsxHwStep(gsxHwUi.i); }
      else if (e.key === "ArrowLeft" && e.target === document.body) { gsxHwSet({ i: Math.max(0, gsxHwUi.i - 1), play: false }); gsxHwStep(gsxHwUi.i); }
    };
    window.addEventListener("keydown", key);
    document.documentElement.setAttribute("data-gsxhw", phone ? "phone" : "desk");
    return function () { clearTimeout(t); if (ro) ro.disconnect(); window.removeEventListener("keydown", key); document.documentElement.removeAttribute("data-gsxhw"); };
  }, [ui.on, phone]);
  if (!L || !ui.on) return null;
  var s = L.steps[ui.i]; if (!s) return null;
  var lab = gsxHwLabel(L, s), src = GSX_HW_SRC[s.s] || GSX_HW_SRC.cycle;
  var go = function (i) { gsxHwSet({ i: i, play: false }); gsxHwStep(i); };
  var words = (s.x || "").split(/\s+/).filter(Boolean).map(function (w, i) { return gsxH("span", { key: i, className: "gsxhw-w", style: { animationDelay: Math.min(i * 45, 2600) + "ms" } }, w + " "); });
  var dots = L.steps.map(function (x, i) { return gsxH("button", { key: i, type: "button", className: "gsxhw-dot" + (i === ui.i ? " on" : i < ui.i ? " done" : ""), "aria-label": "Step " + (i + 1) + ": " + x.t, "aria-current": i === ui.i ? "step" : void 0, onClick: function () { go(i); } }); });
  return gsxH("section", { className: "gsxhw-card" + (phone ? " ph" : ""), ref: boxRef, "data-testid": "hw-card", "aria-label": "How it works", "data-step": ui.i },
    gsxH("div", { className: "gsxhw-top" },
      gsxH("span", { className: "gsxhw-eb" }, "How it works"),
      gsxH("span", { className: "gsxhw-n" }, "Step " + (ui.i + 1) + " of " + L.steps.length),
      gsxH("button", { type: "button", className: "gsxhw-x", onClick: gsxHwClose, "aria-label": "Close how it works", "data-testid": "hw-close" }, gsxHwIcon("x", 16))),
    gsxH("div", { className: "gsxhw-head" },
      gsxH("div", { className: "gsxhw-lab" },
        gsxH("span", { className: "gsxhw-cat" }, lab.cat),
        gsxH("h3", { className: "gsxhw-t" }, s.t)),
      s.v ? gsxH("span", { className: "gsxhw-v", "data-testid": "hw-value" }, s.v) : null),
    gsxH("p", { className: "gsxhw-part" }, lab.name),
    gsxH("p", { className: "gsxhw-x2", key: "w" + ui.i + "|" + gsxHwUi.key, "aria-live": "polite" }, words),
    gsxH("div", { className: "gsxhw-ctl" },
      gsxH("button", { type: "button", className: "gsxhw-b", disabled: ui.i === 0, onClick: function () { go(ui.i - 1); }, "aria-label": "Previous step", "data-testid": "hw-prev" }, gsxHwIcon("prev", 16), phone ? null : "Back"),
      gsxH("button", { type: "button", className: "gsxhw-b gsxhw-play", onClick: function () {
        if (ui.play) { gsxHwSet({ play: false }); return; }
        if (ui.i >= L.steps.length - 1) { gsxHwSet({ i: 0, play: true }); gsxHwStep(0); } else gsxHwSet({ play: true });
      }, "aria-label": ui.play ? "Pause" : "Play", "data-testid": "hw-play" }, gsxHwIcon(ui.play ? "pause" : "play", 15), ui.play ? "Pause" : ui.i >= L.steps.length - 1 ? "Again" : "Play"),
      gsxH("button", { type: "button", className: "gsxhw-b", disabled: ui.i >= L.steps.length - 1, onClick: function () { go(ui.i + 1); }, "aria-label": "Next step", "data-testid": "hw-next" }, phone ? null : "Next", gsxHwIcon("next", 16)),
      gsxH("div", { className: "gsxhw-dots", role: "group", "aria-label": "Steps" }, dots)),
    gsxH("p", { className: "gsxhw-src" }, "Illustrative model. Source: ",
      gsxH("a", { href: src.u, target: "_blank", rel: "noopener noreferrer" }, src.t), ", read " + GSX_HW_READ + "."));
}
// the button on the stage that starts it
function GsxHwBtn(props) {
  var def = ue(function (s) { return s.def; }), ready = ue(function (s) { return !!(s.assembly && s.assembly.parts && s.assembly.parts.length); });
  var pk = typeof gsxPkUseUi === "function" ? gsxPkUseUi() : { open: false };
  if (!def || !ready || pk.open || !GSX_HW_RIG[def.id]) return null;
  try { if (/^#home/.test(window.location.hash || "")) return null; } catch (e) {}
  return gsxH("button", { type: "button", className: "gsxhw-go" + (props.phone ? " ph" : ""), "data-testid": "hw-open", onClick: function () { gsxHwOpen(); },
    title: "Watch one shot, step by step: what each part does" },
    gsxH("span", { className: "gsxhw-gi" }, gsxHwIcon("play", 12)), "How it works");
}
function GsxHw(props) {
  var R = gsxR(), ui = gsxHwUse(), phone = props.layout === "phone";
  var def = ue(function (s) { return s.def; }), build = ue(function (s) { return s.build; }), asm = ue(function (s) { return s.assembly; });
  // a new firearm or a changed part while the walk is on: the walk is built again for what is on screen now
  R.useEffect(function () {
    if (!gsxHwUi.on || !gsxHwL) return;
    if (gsxHwL.parts === (asm && asm.parts)) return;
    var keep = gsxHwL.was, i = gsxHwUi.i, sameGun = gsxHwL.def === def;
    gsxHwReset();
    var L = gsxHwBuild(); if (!L) { gsxHwClose(); return; }
    L.was = keep; gsxHwL = L;
    var j = sameGun ? Math.min(i, L.steps.length - 1) : 0;
    gsxHwSet({ i: j, n: L.steps.length, key: L.def.id + "|" + (L.build.firearmId || "") });
    gsxHwStep(j, !sameGun);
  }, [def, build, asm]);
  // the picker or the aim view take the stage: the walk steps aside
  R.useEffect(function () {
    if (typeof gsxPkUiSubs === "undefined") return;
    var f = function (u) { if (u.open && gsxHwUi.on) gsxHwClose(); };
    gsxPkUiSubs.add(f); return function () { gsxPkUiSubs.delete(f); };
  }, []);
  R.useEffect(function () {
    if (typeof ZX === "undefined") return;
    ZX.add(gsxHwDraw); return function () { ZX.delete(gsxHwDraw); };
  }, []);
  R.useEffect(function () { return function () { if (gsxHwUi.on) gsxHwClose(); }; }, []);
  return gsxH("div", { className: "gsxhw" + (phone ? " ph" : ""), "data-gsxhw-host": "" },
    gsxH("canvas", { className: "gsxhw-fx", "data-gsxhw-fx": "", "aria-hidden": "true" }),
    ui.on ? gsxH(GsxHwCard, { ui: ui, phone: phone }) : gsxH(GsxHwBtn, { phone: phone }));
}
function gsxHwStage(layout, variant) {
  try { return gsxH(GsxHw, { layout: layout, variant: variant }); } catch (e) { gsxRErr("gsxHwStage", e); return null; }
}
try {
  if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxHw = { ui: function () { return gsxHwUi; }, L: function () { return gsxHwL; }, open: gsxHwOpen, close: gsxHwClose, step: function (i) { gsxHwSet({ i: i, play: false }); gsxHwStep(i); }, steps: gsxHwSteps, ctx: gsxHwCtx, act: gsxHwAct, fm: gsxHwFm, rig: GSX_HW_RIG, src: GSX_HW_SRC };
} catch (e) {}

var GSX_HW_CSS = [
  // the desktop camera-view chips (hooks.py gives the row this class instead of a 560 px cap)
  ".gsx-cq-wide{max-width:min(700px,64vw)}",
  ".gsxhw{position:absolute;inset:0;z-index:24;pointer-events:none;font-family:var(--font-inter,'Inter'),system-ui,sans-serif}",
  ".gsxhw-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}",
  ".gsxhw-go{pointer-events:auto;position:absolute;left:16px;top:calc(var(--gs-top-clear,72px) + 58px);display:inline-flex;align-items:center;gap:9px;min-height:40px;padding:0 16px 0 7px;border-radius:999px;",
  "border:1px solid color-mix(in oklab,var(--color-accent) 55%,transparent);background:color-mix(in oklab,var(--color-ink-850) 88%,transparent);color:var(--color-fog-50);",
  "font:600 13px/1 var(--font-saira,'Saira'),system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;box-shadow:0 6px 22px #0007;backdrop-filter:blur(8px)}",
  ".gsxhw-go:hover{background:color-mix(in oklab,var(--color-accent) 18%,var(--color-ink-850))}",
  ".gsxhw-go:focus-visible,.gsxhw-b:focus-visible,.gsxhw-x:focus-visible,.gsxhw-dot:focus-visible{outline:2px solid var(--color-accent);outline-offset:2px}",
  ".gsxhw-gi{display:grid;place-items:center;width:27px;height:27px;border-radius:999px;background:var(--color-accent);color:#fff}",
  ".gsxhw-go.ph{top:auto;left:12px;bottom:calc(var(--gs-bottom-bar,0px) + 14px);min-height:44px}",
  ".gsxhw-card{pointer-events:auto;position:absolute;left:50%;bottom:16px;transform:translateX(-50%);width:min(700px,calc(100% - 32px));padding:14px 18px 12px;border-radius:16px;",
  "background:color-mix(in oklab,var(--color-ink-850) 93%,transparent);border:1px solid #ffffff17;box-shadow:0 14px 40px #000a;backdrop-filter:blur(12px);color:var(--color-fog-100)}",
  ".gsxhw-card.ph{left:8px;right:8px;width:auto;transform:none;bottom:calc(var(--gs-bottom-bar,0px) + 8px);padding:11px 13px 9px;border-radius:14px}",
  ".gsxhw-top{display:flex;align-items:center;gap:10px;margin-bottom:6px}",
  ".gsxhw-eb{font:600 11px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--color-accent)}",
  ".gsxhw-n{font:500 11px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxhw-x{margin-left:auto;display:grid;place-items:center;width:32px;height:32px;border-radius:9px;border:0;background:transparent;color:var(--color-fog-300);cursor:pointer}.gsxhw-x:hover{background:#ffffff12;color:#fff}",
  ".gsxhw-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px}",
  ".gsxhw-lab{display:flex;flex-direction:column;gap:3px;min-width:0}",
  ".gsxhw-cat{font:600 11px/1.1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxhw-t{margin:0;font:700 24px/1.1 var(--font-saira,'Saira'),system-ui,sans-serif;letter-spacing:.01em;text-transform:uppercase;color:#fff}",
  ".gsxhw-v{flex:none;padding:6px 10px;border-radius:8px;background:color-mix(in oklab,var(--color-accent) 16%,transparent);border:1px solid color-mix(in oklab,var(--color-accent) 45%,transparent);font:600 13px/1.1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.04em;color:#cfe6ff;white-space:nowrap}",
  ".gsxhw-part{margin:4px 0 0;font-size:12.5px;line-height:1.3;color:var(--color-fog-300);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".gsxhw-x2{margin:8px 0 0;font-size:15.5px;line-height:1.5;color:var(--color-fog-50);min-height:3em}",
  ".gsxhw-w{display:inline;opacity:0;animation:gsxhww .32s ease-out forwards}",
  "@keyframes gsxhww{from{opacity:0;filter:blur(3px)}to{opacity:1;filter:none}}",
  ".gsxhw-ctl{display:flex;align-items:center;gap:8px;margin-top:10px}",
  ".gsxhw-b{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px;border-radius:10px;border:1px solid #ffffff1c;background:#ffffff08;color:var(--color-fog-100);font:600 12.5px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}",
  ".gsxhw-b:hover:not(:disabled){background:#ffffff14}.gsxhw-b:disabled{opacity:.35;cursor:default}",
  ".gsxhw-play{background:var(--color-accent);border-color:transparent;color:#fff;min-width:96px;justify-content:center}.gsxhw-play:hover:not(:disabled){background:color-mix(in oklab,var(--color-accent) 85%,#fff)}",
  ".gsxhw-dots{display:flex;flex-wrap:wrap;gap:5px;margin-left:auto;max-width:46%}",
  ".gsxhw-dot{width:9px;height:9px;padding:0;border-radius:999px;border:0;background:#ffffff26;cursor:pointer}.gsxhw-dot.done{background:color-mix(in oklab,var(--color-accent) 55%,#ffffff26)}.gsxhw-dot.on{background:var(--color-accent);box-shadow:0 0 0 3px color-mix(in oklab,var(--color-accent) 30%,transparent)}",
  ".gsxhw-src{margin:9px 0 0;font-size:11px;line-height:1.35;color:var(--color-fog-500)}.gsxhw-src a{color:var(--color-fog-300);text-decoration:underline;text-underline-offset:2px}",
  ".gsxhw-card.ph .gsxhw-t{font-size:19px}.gsxhw-card.ph .gsxhw-x2{font-size:14px;line-height:1.42;margin-top:6px;min-height:4.2em}.gsxhw-card.ph .gsxhw-v{font-size:11.5px;padding:5px 8px}",
  ".gsxhw-card.ph .gsxhw-ctl{margin-top:8px;gap:6px}.gsxhw-card.ph .gsxhw-b{min-height:40px;padding:0 11px}.gsxhw-card.ph .gsxhw-dots{max-width:40%;gap:4px}.gsxhw-card.ph .gsxhw-dot{width:8px;height:8px}",
  ".gsxhw-card.ph .gsxhw-src{margin-top:6px;font-size:10.5px}",
  "html[data-gsxhw] [data-gsx-pkhide]{visibility:hidden}",
  "@media (prefers-reduced-motion:reduce){.gsxhw-w{animation:none;opacity:1}}"
].join("\n");
function gsxHwCss() {
  try {
    if (typeof document === "undefined" || document.getElementById("gsx-hw-css")) return;
    var el = document.createElement("style"); el.id = "gsx-hw-css"; el.textContent = GSX_HW_CSS; document.head.appendChild(el);
  } catch (e) {}
}
gsxHwCss();
