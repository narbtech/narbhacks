// ---------- Part info on the home page: what each part is, why it matters, and what it changes
// Dominic, 2026-12-29, on "Make it yours" with the gun broken down: "when you hover over a part it will tell you what
// that part is and why it is important and how it helps with the firearm in functionality and performance ... show
// if it helps with it or if it makes it worse ... that way people can easily see the pros and cons of adding or
// removing parts on the gun".
//
// Two pieces: a card at the pointer over a part of the 3D model (a tap on a phone), and a "What this build does"
// panel under the model whose bars show what a button on the right would change before it is pressed, and what the
// last press changed. Numbers are the app's own data, never made up: weight from makers' specs (an estimate, "about",
// where none is listed: gsxWeights), muzzle speed from the cartridge tables at the barrel's length (gsxVelAt), free
// recoil energy from SAAMI's formula with the loaded weight (gsxRecoil), overall length from the maker's listing while
// the build is as sold, else measured on the 3D model (a change is always measured on the model), rounds from the
// magazine. What a kind of muzzle device, sight, light, foregrip, trigger, stock or choke does comes from the pages
// in GSX_PF_SRC (read Dec 29, 2026); where none of them says it, nothing is claimed.

var GSX_PF_SRC = {
  nraMz: { t: "NRA Family: Muzzle brakes, flash hiders and compensators: what they can (and can't) do (Logan Metesh, Sept. 26, 2022)", u: "https://www.nrafamily.org/content/muzzle-brakes-flash-hiders-compensators-what-they-can-and-can-t-do/" },
  arMz: { t: "American Rifleman: Muzzle devices 101 (B. Gil Horman, Feb. 13, 2017)", u: "https://www.americanrifleman.org/content/muzzle-devices-101/" },
  asa: { t: "American Suppressor Association: Firearm suppressor fact sheet", u: "https://americansuppressorassociation.com/wp-content/uploads/2020/01/ASA-Virginia-Written-Testimony-December-2019.pdf" },
  arCan: { t: "American Rifleman: 5 reasons why you need a suppressor (Jeremiah Knupp, Apr. 9, 2022)", u: "https://www.americanrifleman.org/content/5-reasons-why-you-need-a-suppressor/" },
  p1Dot: { t: "Police1: Getting started with pistol red dot sights: benefits, drawbacks and training tips (Jan. 17, 2025)", u: "https://www.police1.com/police-products/firearms/training/getting-started-with-pistol-red-dot-sights-benefits-drawbacks-and-training-tips" },
  siSgDot: { t: "Shooting Illustrated: Pros and cons of a shotgun-mounted red dot (Jeff Johnston, Apr. 9, 2018)", u: "https://www.shootingillustrated.com/content/pros-and-cons-of-a-shotgun-mounted-red-dot/" },
  siLpvo: { t: "Shooting Illustrated: LPVO history and applications (Ilya Koshkin, Apr. 26, 2023)", u: "https://www.shootingillustrated.com/content/lpvo-history-and-applications/" },
  tpwdSight: { t: "Texas Parks and Wildlife hunter education: Sights and safeties", u: "https://tpwd.texas.gov/education/hunter-education/online-course/firearms-and-ammunition-1/sights-and-safeties" },
  tpwdParts: { t: "Texas Parks and Wildlife hunter education: Firearms and ammunition", u: "https://tpwd.texas.gov/education/hunter-education/online-course/firearms-and-ammunition-1/firearms-and-ammunition/" },
  tpwdChoke: { t: "Texas Parks and Wildlife hunter education: Chokes and patterns", u: "https://tpwd.texas.gov/education/hunter-education/online-course/firearms-and-ammunition-1/chokes-and-patterns/" },
  p1Light: { t: "Police1: Clarifying the issues surrounding gun-mounted lights (John T. Meyer Jr., Mar. 22, 2005)", u: "https://www.police1.com/police-products/firearms/accessories/articles/clarifying-the-issues-surrounding-gun-mounted-lights-IZ6gmscUg8onMVgX/" },
  arTrig: { t: "American Rifleman: Single-stage vs. two-stage triggers: what's the difference? (Aaron Carter, Aug. 26, 2023)", u: "https://www.americanrifleman.org/content/single-stage-vs-two-stage-triggers-what-s-the-difference/" },
  siAfg: { t: "Shooting Illustrated: Picking an angled foregrip (Kevin Creighton, Dec. 30, 2016)", u: "https://www.shootingillustrated.com/content/picking-an-angled-foregrip" },
  arStock: { t: "American Rifleman: Back to basics: choosing the best buttstock (Dave Campbell, Jan. 10, 2019)", u: "https://www.americanrifleman.org/content/back-to-basics-choosing-the-best-buttstock/" }
};
// with the sources of the numbers (the cartridge tables and SAAMI, owner_data.js) and of the build check and walkthrough
var gsxPfSrcAll = null;
function gsxPfSrcMap() {
  if (gsxPfSrcAll) return gsxPfSrcAll;
  var m = {};
  [typeof GSX_OWN_SRC === "object" ? GSX_OWN_SRC : null, typeof GSX_CK_SRC === "object" ? GSX_CK_SRC : null,
    typeof GSX_HW_SRC === "object" ? GSX_HW_SRC : null, GSX_PF_SRC].forEach(function (t) { if (t) Object.keys(t).forEach(function (k) { m[k] = t[k]; }); });
  return (gsxPfSrcAll = m);
}
function gsxPfKeys(s) { return String(s || "").split(" ").filter(Boolean); }
// the publisher's name alone, for the card that follows the pointer (its links are in the panel and the phone card)
function gsxPfWho(k) { var s = gsxPfSrcMap()[k]; return s ? String(s.t).split(":")[0] : ""; }

// Why each kind of part matters for how the gun works, in a line. A line with no source is Gunsemble's own plain
// description of the part's job.
var GSX_PF_ROLE = {
  barrel: ["Barrel length trades speed for handling: a longer barrel gives the bullet more speed, a shorter one makes the gun lighter and handier. A rifle barrel under 16 in, or a shotgun barrel under 18 in, makes it an NFA item.", "hodgdonBarrel atfNfa"],
  barrels: ["Barrel length trades swing for speed of handling: longer barrels swing more smoothly, shorter ones are quicker to point.", ""],
  muzzle: ["Works on the gas that follows the bullet out: depending on the device it hides flash, cuts recoil, holds the muzzle down or quiets the shot.", "nraMz arMz"],
  stock: ["Sets how the gun fits you: its length of pull and cheek height decide how steady and repeatable your hold is.", "arStock"],
  grip: ["How well your firing hand holds on as the gun recoils, and how straight you can press the trigger.", ""],
  grips: ["How well your firing hand holds on as the gun recoils, and how straight you can press the trigger.", ""],
  magazine: ["More rounds before you reload, but more weight when it is full. Some states limit how many it may hold.", ""],
  tube: ["A longer tube holds more shells, and adds weight when full.", ""],
  cylinder: ["Holds the rounds and turns to line each one up with the barrel; the number of chambers is how many shots you have.", ""],
  trigger: ["How the pull feels (its weight, its take-up and how cleanly it breaks) affects how steadily you can fire without moving the sights.", "arTrig"],
  optic: ["What you aim with: a red dot is fastest up close, magnification helps you see and hit farther out.", "tpwdSight siLpvo"],
  sights: ["Iron sights need no battery: you line up the rear sight, the front sight and the target.", "tpwdSight siSgDot"],
  light: ["Lets you see, and identify, a target in the dark.", "p1Light"],
  foregrip: ["Gives your support hand a set place to hold, for control and quick moves between targets.", "siAfg"],
  handguard: ["Where your support hand holds the front of the gun, and where lights and grips mount.", ""],
  forend: ["Where your support hand holds the front of the gun. On a pump gun it is what you slide to work the action.", ""],
  choke: ["Sets how tight the shot pattern holds: tighter for longer shots, more open for close ones. It adds no range.", "tpwdChoke"],
  chokes: ["Set how tight the shot pattern holds: tighter for longer shots, more open for close ones. They add no range.", "tpwdChoke"],
  slide: ["Its length sets the pistol's size: a longer slide holds a longer barrel for a little more speed, a shorter one is easier to carry.", "ssusaPistolBbl"],
  frame: ["The part you hold and, legally, the firearm. Its size sets how many rounds fit in the grip and how easily it carries.", ""],
  bcg: ["The moving heart of an AR-15: it loads, locks, fires and ejects each round.", "ar"],
  bipod: ["Holds the front of the gun steady when you shoot from the ground or a bench.", ""],
  sling: ["Carries the gun hands-free, and can steady your hold.", ""],
  magnifier: ["Adds magnification behind a red dot for targets farther out.", ""],
  laser: ["Puts an aiming point on the target.", ""],
  opticMount: ["Holds the optic at the right height over the bore, and keeps its zero from shifting.", ""],
  opticPlate: ["Matches the slide's optic cut to the red dot's screw pattern, so the dot sits firm.", ""],
  rings: ["Hold the scope at the right height, and keep its zero from shifting.", ""],
  scopeBase: ["What the scope rings clamp to; it keeps the scope in line with the bore.", ""],
  rail: ["What the optic clamps to; it keeps the optic in line with the bore.", ""],
  cheek: ["Raises your cheek so your eye sits right behind a scope.", ""],
  cheekPad: ["Raises your cheek so your eye sits right behind a scope.", ""],
  cheekRiser: ["Raises your cheek so your eye sits right behind the sight.", ""],
  buttPad: ["Softens the push of recoil on your shoulder, and sets the stock's length.", ""],
  recoilPad: ["Softens the push of recoil on your shoulder, and sets the stock's length.", ""],
  safety: ["A mechanical block against firing. It never takes the place of safe handling.", "tpwdSight"],
  thumbSafety: ["A mechanical block against firing. It never takes the place of safe handling.", "tpwdSight"],
  gripSafety: ["Blocks the trigger unless your hand is pressing the back of the grip. It never takes the place of safe handling.", "tpwdSight"],
  chargingHandle: ["What you pull to load the first round or clear the gun.", ""],
  chargingKnob: ["What you pull to load the first round or clear the gun.", ""],
  boltHandle: ["What you lift and pull to work the action.", ""],
  boltKnob: ["What you grab to work the bolt; a bigger knob is easier to find and run quickly.", ""],
  guideRod: ["Guides the recoil spring that brings the slide back forward to load the next round.", ""],
  recoilSpring: ["Slows the slide as it comes back, then pushes it forward to load the next round.", ""],
  magwell: ["Funnels the magazine into the grip for faster reloads.", ""],
  speedloader: ["Holds a full cylinder's worth of rounds so they load in one move.", ""],
  shellCarrier: ["Keeps spare shells on the gun.", ""],
  cuff: ["Keeps spare cartridges on the gun.", ""],
  triggerGuard: ["Keeps fingers and objects off the trigger until you mean to shoot; an oversized one leaves room for a gloved finger.", ""],
  dustCover: ["Closes the ejection port to keep dirt out of the action, and pops open on the first shot.", ""],
  "ak:dustCover": ["Covers the bolt and recoil spring and keeps dirt out of the action; a railed cover is a place to mount an optic.", ""],
  endPlate: ["Locks the stock's buffer tube in place; many add a sling loop or socket.", ""],
  railCovers: ["Cover the open rail where you hold it, for a more comfortable, surer grip.", ""],
  stockAdapter: ["Lets the rifle take an AR-style stock, so the length of pull can adjust.", ""],
  bottomMetal: ["Holds the magazine or floorplate and the trigger guard under the action; it decides which magazines the rifle takes.", ""],
  bolt: ["Pushes a round into the chamber, locks behind it for the shot, and pulls the empty case out as you work it.", ""],
  receiver: ["The frame the action works inside: the barrel, the stock and the lever all attach to it.", ""],
  lever: ["Swing it down and back up to work the action: it throws out the empty case and loads the next round.", ""],
  saddleRing: ["A ring on the receiver for a sling or lanyard.", ""],
  action: ["The receiver and its working parts: everything else fits to it.", ""],
  "breakaction:action": ["The receiver the barrels hinge from; it holds the firing mechanism and the safety.", ""],
  controls: ["The levers your thumb works: depending on the pistol, a slide stop, a decocker that lowers the hammer without firing, or a safety. None of them takes the place of safe handling.", "tpwdSight"],
  backplate: ["Closes the back of the slide and holds the striker parts in.", ""],
  baseplate: ["Closes the bottom of the magazine; an extended one can add rounds and gives the magazine more to grab.", ""],
  hammer: ["Strikes the firing pin to fire the shot. A spur lets you cock it with your thumb; a rounded or bobbed one snags less on clothing.", ""],
  slideStop: ["Holds the slide open after the last shot so you know to reload, and lets it go forward when you do.", ""],
  mainspringHousing: ["The back of the grip: it holds the hammer's spring, and its shape (flat or arched) changes how the pistol sits in your hand.", ""],
  cylinderRelease: ["Unlocks the cylinder so it swings out to load and unload.", ""],
  follower: ["Pushes the shells in the tube toward the action; a bright one shows at a glance when the tube is empty.", ""],
  boltRelease: ["Lets the bolt go forward to chamber a shell; an oversized one is easier to find.", ""]
};
// "why it matters" for a slot: the platform's own line first (an AK's dust cover is its top cover)
function gsxPfRole(def, slotId) { return GSX_PF_ROLE[def.id + ":" + slotId] || GSX_PF_ROLE[slotId] || null; }

// What a kind of part does, with its sources: pro and con with the part on, off for what goes with it when it comes
// off, and fx: what it does to the shot next to a bare muzzle (-1 less, 1 more; noise -2 much less) or, for mag,
// magnification. A kind's effects are the only qualities the app rates.
var GSX_PF_KIND = {
  "mz-flash": { n: "Flash hider", fx: { flash: -1 },
    pro: [["Hides most of the muzzle flash, so it doesn't dazzle you or give you away in low light", "nraMz arMz"]],
    con: [["No help in daylight, and it doesn't cut recoil", "nraMz"]],
    off: ["A brighter flash at the muzzle in low light", "nraMz"] },
  "mz-brake": { n: "Muzzle brake", fx: { kick: -1, noise: 1 },
    pro: [["Throws the gas out to the sides to cut the recoil you feel", "nraMz arMz"]],
    con: [["Much louder, with hot blast to the sides that people next to you feel", "nraMz arMz"]],
    off: ["More recoil to feel", "nraMz"] },
  "mz-comp": { n: "Compensator", fx: { rise: -1, flash: 1 },
    pro: [["Vents gas upward to hold the muzzle down, so follow-up shots come faster", "nraMz arMz"]],
    con: [["Its flash goes up into your view: a poor match for low light", "nraMz"]],
    off: ["More muzzle rise between shots", "nraMz"] },
  "mz-can": { n: "Suppressor", fx: { noise: -2, kick: -1, rise: -1 },
    pro: [["About 20 to 35 dB quieter, which helps protect your hearing", "asa"], ["Less recoil and muzzle rise", "arCan"]],
    con: [["Not silent: still loud enough that you need hearing protection", "asa arMz"], ["Adds weight and length, and is regulated under the National Firearms Act", "arCan"]],
    off: ["The full report of the shot: much louder", "asa"] },
  "op-dot": { n: "Red dot",
    pro: [["One dot over the target: you look at the target instead of lining up two sights", "siSgDot"], ["Faster on target, and easier for eyes that struggle with iron sights", "p1Dot"]],
    con: [["Runs on a battery, and costs more than iron sights", "tpwdSight p1Dot"]],
    off: ["Back to iron sights: rear sight, front sight and target to line up", "siSgDot"] },
  "op-pdot": { n: "Red dot",
    pro: [["One dot over the target: you look at the target instead of lining up two sights", "p1Dot"], ["Faster on target, and easier for eyes that struggle with iron sights", "p1Dot"]],
    con: [["Runs on a battery and costs more, and your holster has to fit it", "p1Dot"], ["Takes practice to find the dot quickly", "p1Dot"]],
    off: ["Back to iron sights: rear sight, front sight and target to line up", "p1Dot"] },
  "op-prism": { n: "Magnified prism", fx: { mag: -1 },
    pro: [["Fixed magnification: easier to tell what you are aiming at farther out", "siLpvo"]],
    con: [["Less suited to close range than a red dot", "siLpvo"]],
    off: ["No magnification for targets farther out", "siLpvo"] },
  "op-lpvo": { n: "Low-power variable scope", fx: { mag: -1 },
    pro: [["True 1x for close range, and magnification for longer shots", "siLpvo"]],
    con: [["A little slower than a red dot at 1x, with a tighter eye box", "siLpvo"], ["Heavier, and good ones cost more", "siLpvo"]],
    off: ["No magnification for longer shots", "siLpvo"] },
  "op-scope": { n: "Scope", fx: { mag: -1 },
    pro: [["Magnifies the target for accurate shots at longer ranges", "tpwdSight"]],
    con: [["Slower to use up close than a sight with no magnification", "siLpvo"]],
    off: ["No magnification for longer shots", "tpwdSight"] },
  "li-long": { n: "Weapon light",
    pro: [["Lets you see and identify a target in the dark before you shoot", "p1Light"]],
    con: [["No stand-in for a handheld flashlight: wherever it shines, the gun points", "p1Light"]],
    off: ["No light to identify a target in the dark", "p1Light"] },
  "li-pistol": { n: "Weapon light",
    pro: [["Lets you see and identify a target in the dark before you shoot", "p1Light"]],
    con: [["Needs a holster made for the light", "p1Light"], ["No stand-in for a handheld flashlight: wherever it shines, the gun points", "p1Light"]],
    off: ["No light to identify a target in the dark", "p1Light"] },
  "fg-angle": { n: "Angled foregrip",
    pro: [["A pistol-like hold for the support hand, for control and quick moves between targets", "siAfg"], ["More comfortable to hold up for a long time", "siAfg"]],
    con: [], off: ["No set place for the support hand", "siAfg"] },
  "fg-vert": { n: "Vertical foregrip",
    pro: [["Puts the support hand in the same place on the handguard every time", "siAfg"]],
    con: [], off: ["No set place for the support hand", "siAfg"] },
  "fg-stop": { n: "Hand stop",
    pro: [["Stops the support hand from sliding forward toward the muzzle", "siAfg"]],
    con: [], off: ["Nothing stops the support hand from sliding forward", "siAfg"] },
  "tr-two": { n: "Two-stage trigger",
    pro: [["A light take-up to a firm wall, then a short, crisp break: many shooters are more precise with it", "arTrig"]],
    con: [["Can feel as if the safety is on to a new shooter, and switching between trigger types can lead to an unintended shot", "arTrig"]] },
  "tr-one": { n: "Single-stage trigger",
    pro: [["One short, continuous pull; at heavier weights, the usual duty choice", "arTrig"]],
    con: [["A rough one creeps before it breaks", "arTrig"]] },
  "st-adj": { n: "Adjustable stock",
    pro: [["Length of pull adjusts, so one stock fits a wide range of shooters", "arStock"]], con: [] },
  "st-prec": { n: "Precision stock",
    pro: [["Cheek height and length of pull both adjust, so the fit can be set for precise long-range shooting", "arStock"]], con: [] },
  "st-fixed": { n: "Fixed stock",
    pro: [["One set shape, made as a compromise that works for most shooters and positions", "arStock"]],
    con: [["Its length of pull doesn't change for a smaller or larger shooter", "arStock"]] },
  "ck-tight": { n: "Tight choke",
    pro: [["A tighter pattern that holds together for longer shots", "tpwdChoke"]],
    con: [["It shapes the pattern only: a choke adds no range", "tpwdChoke"]] },
  "ck-open": { n: "Open choke",
    pro: [["A more open pattern for close, quick shots", "tpwdChoke"]],
    con: [["It shapes the pattern only: a choke adds no range", "tpwdChoke"]] },
  "ck-any": { n: "Choke",
    pro: [["Narrows the muzzle a little to set how tight the shot pattern holds", "tpwdChoke"]],
    con: [["It shapes the pattern only: a choke adds no range", "tpwdChoke"]] }
};
var GSX_PF_FX = { noise: ["much quieter", "quieter", "louder"], flash: ["less flash", "", "flash in your view"], kick: ["less kick", "", "more kick"], rise: ["less muzzle rise", "", "more muzzle rise"] };

// the lowest magnification in a sight's name ("4x32" 4, "1-6x24" 1, "3-9x40" 3), or null
function gsxPfMag(o) {
  var m = /(\d+(?:\.\d+)?)\s*(?:-\s*\d+(?:\.\d+)?)?\s*x/i.exec(String((o && o.name) || ""));
  return m ? Number(m[1]) : null;
}
// The kind of a part, from its catalog category, style, name and description; null where no source says what it does.
function gsxPfKind(def, slotId, o) {
  if (!o) return null;
  var c = o.category || "", st = (o.p && o.p.style) || "", nm = ((o.brand || "") + " " + (o.name || "")).toLowerCase(), t = nm + " " + String(o.blurb || "").toLowerCase();
  var long = gsxPfCls(def) !== "hand";
  if (slotId === "muzzle" || /^muzzle\./.test(c)) {
    if (c === "muzzle.suppressor" || (/suppressor/.test(nm) && !/flash suppressor/.test(nm))) return "mz-can";
    if (/linear/.test(nm)) return null; // throws the blast forward: none of the sources rates one
    if (/flash|birdcage|prong|eliminator/.test(nm) || /^(a2|prong|flash|fs|short|birdcage|warcomp|cage)$/.test(st)) return "mz-flash";
    if (/compensat|\bcomp\b/.test(nm)) return "mz-comp";
    if (/brake/.test(nm)) return "mz-brake";
    return null;
  }
  if (slotId === "optic" || /^optic\./.test(c)) {
    if (c === "optic.magnifier" || c === "optic.mount") return null;
    if (c === "optic.pistol") return "op-pdot";
    if (c === "optic.reddot" || c === "optic.holographic") return "op-dot";
    var mg = gsxPfMag(o);
    if (c === "optic.lpvo") return "op-lpvo";
    if (c === "optic.scope") return mg != null && mg <= 1 ? "op-lpvo" : "op-scope";
    if (c === "optic.prism") return mg != null && mg >= 2 ? "op-prism" : null;
    return null;
  }
  if (slotId === "light" || /^light\./.test(c)) return c === "light.pistol" || !long ? "li-pistol" : "li-long";
  if (slotId === "forend" && /weaponlight|weapon light|with a light|light built/.test(t)) return "li-long";
  if (slotId === "foregrip" || c === "grip.fore") {
    if (/angled|afg/.test(nm)) return "fg-angle";
    if (/hand ?stop/.test(nm)) return "fg-stop";
    if (/vertical/.test(nm)) return "fg-vert";
    return null;
  }
  if (slotId === "trigger" && long) {
    if (/forced reset|binary|\bfrt\b/.test(t)) return null; // what these do is in their own descriptions; the law flags say where they are banned
    if (/two-stage|two stage|2-stage/.test(nm)) return "tr-two";
    if (/single-stage|single stage/.test(nm)) return "tr-one";
    return null;
  }
  if (slotId === "stock") {
    if (/brace|no shoulder stock|pistol grip and no|end cap|pistol-grip-only|pistol grip only|cruiser/.test(t)) return null;
    if (/adjust|collaps|telescop|six-position/.test(t)) return /cheek|comb/.test(t) ? "st-prec" : "st-adj";
    if (/fold/.test(t)) return null;
    return "st-fixed";
  }
  if (slotId === "choke") {
    if (/turkey|extra-full|\bfull\b|buckshot|coyote/.test(t)) return "ck-tight";
    if (/improved cylinder|skeet|\bcylinder\b/.test(t)) return "ck-open";
    return "ck-any";
  }
  if (slotId === "chokes") return "ck-any";
  return null;
}

// ---------- the numbers
function gsxPfCls(def) { var id = def && def.id; return /^(pistol|hammer|m1911|revolver)$/.test(id || "") ? "hand" : /^(shotgun|breakaction)$/.test(id || "") ? "shot" : "long"; }
// Bar ends: past the heaviest-recoiling, fastest, heaviest, longest and largest builds of the kind in the catalog.
// Weights in ounces.
var GSX_PF_MAX = {
  hand: { rec: 24, vel: 1800, wt: 64, len: 16, cap: 34 },
  long: { rec: 40, vel: 3600, wt: 256, len: 52, cap: 60 },
  shot: { rec: 60, vel: 1900, wt: 192, len: 54, cap: 10 }
};
var GSX_PF_ROWS = [
  { k: "rec", t: "Recoil", dir: -1, eps: 0.05, tip: "Free recoil energy: how hard the gun pushes back, from the load and the loaded weight. Lower is easier to control." },
  { k: "vel", t: "Muzzle speed", dir: 1, eps: 4, tip: "How fast the bullet leaves the barrel. Faster shoots flatter and hits harder." },
  { k: "wt", t: "Weight", dir: -1, eps: 0.1, tip: "With a full magazine where the rounds' weight is known. Lighter is easier to carry and hold up, but kicks more." },
  { k: "len", t: "Length", dir: -1, eps: 0.1, tip: "Overall length. Shorter is handier indoors and in a vehicle." },
  { k: "cap", t: "Rounds", dir: 1, eps: 0.5, tip: "How many rounds the magazine holds." }
];
// The cartridge a type's own parts are made for, where a build with no firearm picked names none: the striker
// pistol's barrels, slides and magazines are all GLOCK-pattern 9 mm parts, the pump and semi-auto shotgun's barrels
// are all 12 gauge, the .22 rifle's are .22 LR. (The other types' parts come in several calibers: no figure.)
var GSX_PF_PLAT_CART = { pistol: "9mm", shotgun: "12ga", rimfire: "22lr" };
// the load the owner tools show for this gun: the one picked in this visit, else the one kept for it, else the first
function gsxPfLoadOf(def, build, key) {
  var bc = gsxCart(gsxBalCart(key)), loads = (bc && bc.loads) || [];
  if (!loads.length) return null;
  var by = function (id) { return id ? loads.find(function (l) { return l.id === id; }) || null : null; };
  var sel = null, kept = null, gun = build.firearmId || def.id;
  try { sel = gsxStore().getState().ammoLoad; } catch (e) {}
  try { kept = gsxZeroKeptLoad(gun, key); } catch (e) {}
  return by(sel && sel.gun === gun && sel.cart === key ? sel.id : null) || by(kept) || loads[0];
}
// Overall length on the 3D model: { raw (model units, front to back), upi (model units per inch, set from the drawn
// barrel against its listed length the way gsxBalance does, else 25.4: the models are in millimeters) }. A change in
// length is the change in raw over the first build's upi, so a barrel with another listed length cannot shift it.
function gsxPfModelLen(def, build, asm) {
  try {
    var parts = (asm && asm.parts) || [], all = null, bar = null;
    parts.forEach(function (p) {
      var b = i0(p, 0); if (b.isEmpty()) return;
      if (!all) all = b.clone(); else all.union(b);
      if (p.slot === "barrel" || p.slot === "barrels") bar = bar ? bar.union(b) : b.clone();
    });
    if (!all) return null;
    var upi = 25.4, bo = gsxOpt(def, build, "barrel") || gsxOpt(def, build, "barrels"), bl = bo ? gsxLen(bo) : null;
    if (bar && bl) { var c = (bar.max.x - bar.min.x) / bl; if (c > 5 && c < 60) upi = c; }
    return { raw: all.max.x - all.min.x, upi: upi };
  } catch (e) { return null; }
}
function gsxPfCode(def, build) { try { return E7(build, def); } catch (e) { return JSON.stringify(build.picks || {}); } }
var gsxPfMemo = new Map();
// Everything the panel shows for a build: { cls, rec, vel, wt, len, cap, m (model length), mz, aim, light }.
function gsxPfStats(def, build, asm) {
  var key = def.id + "|" + gsxPfCode(def, build) + "|" + (build.firearmId || "");
  var hit = gsxPfMemo.get(key);
  if (hit && hit.asm === asm) return hit.s;
  var S = { cls: gsxPfCls(def), fa: build.firearmId ? cr(build.firearmId) || null : null }, wt = null;
  try { wt = gsxWeights(def, build); } catch (e) {}
  if (wt && wt.total > 0) {
    // an estimated weight only counts where it moves the figure: on a listed gun, the parts that differ from its own
    var est = wt.basis === "parts" ? wt.anyEst : wt.rows.some(function (r) {
      if (r.isStock) return false;
      return r.kind === "est" || (r.stockOpt ? gsxPartOz(def, r.slot.id, r.stockOpt).kind === "est" : false);
    });
    S.wt = { v: wt.loaded || wt.total, loaded: !!wt.loaded, est: !!est, basis: wt.basis };
    if (wt.rounds) S.cap = { v: wt.rounds };
  }
  try {
    var ch = gsxChamber(def, build) || {};
    var ck = ch.key || (!build.firearmId && gsxCart(GSX_PF_PLAT_CART[def.id]) ? GSX_PF_PLAT_CART[def.id] : null);
    if (ck) {
      S.cart = ck; S.cartFrom = ch.key ? ch.from : "parts";
      var L = gsxPfLoadOf(def, build, ck), bbl = gsxBarrelIn(def, build, ch.fa || null);
      var vel = L ? gsxVelAt(ck, L, bbl) : null;
      if (vel && vel.how !== "none" && vel.v > 0) S.vel = { v: vel.v, how: vel.how, src: vel.src || [], load: L };
      var lb = S.wt ? S.wt.v / 16 : null, rec = vel && vel.v > 0 && lb ? gsxRecoil(ck, L, vel.v, lb) : null;
      if (rec && rec.e > 0) S.rec = { v: rec.e, src: [rec.ref && rec.ref.src, "saamiRecoil"].filter(Boolean), load: L, est: !!S.wt.est };
    }
  } catch (e) {}
  if (asm && asm.parts && asm.parts.length) {
    var ml = gsxPfModelLen(def, build, asm);
    if (ml) { S.raw = ml.raw; S.upi = ml.upi; S.m = ml.raw / ml.upi; }
    // the maker's overall length while the build is as sold (the build check's rule), else the model's
    try { var O = gsxCkOal(def, build, asm, { fa: S.fa }); if (O && O.v > 0 && O.how === "maker") S.len = { v: O.v, how: "maker" }; } catch (e) {}
    if (!S.len && S.m) S.len = { v: S.m, how: "model" };
  }
  // the qualities the sources rate: the muzzle device's effects, the sight, the light
  var mo = gsxOpt(def, build, "muzzle"), op = gsxOpt(def, build, "optic"), li = gsxOpt(def, build, "light"), fe = gsxOpt(def, build, "forend");
  S.mz = { o: mo, k: mo ? gsxPfKind(def, "muzzle", mo) : null, has: !!def.slots.find(function (s) { return s.id === "muzzle"; }) };
  S.aim = { o: op, k: op ? gsxPfKind(def, "optic", op) : null, irons: !!gsxOpt(def, build, "sights") };
  S.light = li || (fe && gsxPfKind(def, "forend", fe) === "li-long" ? fe : null);
  S.hasLight = !!def.slots.find(function (s) { return s.id === "light"; }) || !!S.light;
  if (gsxPfMemo.size > 120) gsxPfMemo.clear();
  gsxPfMemo.set(key, { asm: asm, s: S });
  return S;
}
// the change of one number from a to b (length as measured on the model), or null
function gsxPfD(k, a, b) {
  if (!a || !b) return null;
  if (k === "len") return a.raw != null && b.raw != null && a.upi ? (b.raw - a.raw) / a.upi : null;
  return a[k] && b[k] ? b[k].v - a[k].v : null;
}
function gsxPfRow(k) { return GSX_PF_ROWS.find(function (r) { return r.k === k; }); }
// [{ k, d, good }] for every number that moved from a to b
function gsxPfDeltas(a, b) {
  var out = [];
  GSX_PF_ROWS.forEach(function (r) {
    var d = gsxPfD(r.k, a, b);
    if (d != null && Math.abs(d) >= r.eps) out.push({ k: r.k, d: d, good: d * r.dir > 0 });
  });
  return out;
}
function gsxPfInt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function gsxPfFmt(k, v, cls) {
  if (v == null || !isFinite(v)) return "–";
  if (k === "rec") return (Math.round(v * 10) / 10).toFixed(1) + " ft-lb";
  if (k === "vel") return gsxPfInt(Math.round(v / 10) * 10) + " fps";
  if (k === "wt") return cls === "hand" ? (Math.round(v * 10) / 10).toFixed(1) + " oz" : (Math.round((v / 16) * 10) / 10).toFixed(1) + " lb";
  if (k === "len") return (Math.round(v * 10) / 10).toFixed(1) + " in";
  if (k === "cap") return Math.round(v) + (Math.round(v) === 1 ? " round" : " rounds");
  return String(v);
}
// a change, with its unit (bare: next to a value that already shows the unit; a long gun's weight change is then in
// pounds, as its value is)
function gsxPfFmtD(k, d, cls, bare) {
  var s = d > 0 ? "+" : "\u2212", a = Math.abs(d), u = function (x) { return bare ? "" : " " + x; };
  if (k === "rec") return s + a.toFixed(1) + u("ft-lb");
  if (k === "vel") return s + gsxPfInt(Math.max(5, Math.round(a / 5) * 5)) + u("fps");
  if (k === "wt") {
    if (cls !== "hand" && (bare || a >= 16)) return s + (a / 16 >= 0.05 ? (a / 16).toFixed(1) : (a / 16).toFixed(2)) + u("lb");
    return s + a.toFixed(1) + u("oz");
  }
  if (k === "len") return s + a.toFixed(1) + u("in");
  if (k === "cap") return s + Math.round(a);
  return s + a;
}
function gsxPfSame(a, b) {
  if (a === b) return true;
  var p = a.picks || {}, q = b.picks || {}, k = {};
  Object.keys(p).concat(Object.keys(q)).forEach(function (x) { k[x] = 1; });
  return Object.keys(k).every(function (x) { return (p[x] || null) === (q[x] || null); });
}
function gsxPfName(o) {
  if (!o) return "";
  var b = o.brand && o.brand !== "Factory" && o.brand !== "Gunsemble" ? o.brand : "";
  return (b && String(o.name || "").toLowerCase().indexOf(b.toLowerCase()) !== 0 ? b + " " : "") + o.name;
}
// The pros and cons of going from build A to build B: what each new kind of part does, and what goes with a part that
// comes off (or is swapped for one without its effect). [[text, sources], ...] each.
function gsxPfChange(def, A, B) {
  var pro = [], con = [], seen = {};
  var add = function (list, x) { if (x && !list.some(function (y) { return y[0] === x[0]; })) list.push(x); };
  def.slots.forEach(function (s) {
    var a = (A.picks && A.picks[s.id]) || null, b = (B.picks && B.picks[s.id]) || null;
    if (a === b) return;
    var oa = a ? gsxQuickOpt(def, s.id, a) : null, ob = b ? gsxQuickOpt(def, s.id, b) : null;
    var ka = oa ? gsxPfKind(def, s.id, oa) : null, kb = ob ? gsxPfKind(def, s.id, ob) : null;
    var KA = ka ? GSX_PF_KIND[ka] : null, KB = kb ? GSX_PF_KIND[kb] : null;
    if (KB && kb !== ka && !seen[kb]) { seen[kb] = 1; KB.pro.forEach(function (x) { add(pro, x); }); KB.con.forEach(function (x) { add(con, x); }); }
    // what the part that came off did, and the new one doesn't
    if (KA && KA.off && kb !== ka) {
      var lost = !ob || Object.keys(KA.fx || {}).some(function (f) { return KA.fx[f] < 0 && !(KB && KB.fx && KB.fx[f] < 0); });
      if (lost) add(con, KA.off);
    }
  });
  return { pro: pro, con: con };
}

// ---------- what is on screen: a button pointed at (prev), the last button pressed (last)
var GSX_PF_LAST_MS = 9000;
var gsxPfSt = null;
function gsxPfS() { return gsxPfSt || (gsxPfSt = ns(function () { return { prev: null, last: null }; })); }
// a button on the home page is pointed at or focused (row and chip from gsxQuickModel), or left (null)
function gsxPfChip(row, chip, blur) {
  var S = gsxPfS(), st = ue.getState();
  if (!row || !chip || chip.why || !st.def || !st.build) { if (S.getState().prev) S.setState({ prev: null }); return; }
  S.setState({ prev: { row: row, chip: chip, def: st.def, base: st.build, label: (row.label || "") + ": " + (chip.label || "") } });
}
// a button was pressed: the build before and after it
function gsxPfDid(def, before, after, row, chip, said) {
  if (!def || !before || !after || gsxPfSame(before, after)) return;
  gsxPfS().setState({ prev: null, last: { def: def, from: before, to: after, at: Date.now(), said: said || "", label: (row && row.label ? row.label + ": " : "") + ((chip && chip.label) || "") } });
  // a part's card that a tap opened closes: the change shows in the panel (and the phone's strip) instead
  try { if (ue.getState().selected) ue.getState().select(null); } catch (e) {}
}

// ---------- the panel under the model
function gsxPfTraits(S) {
  var out = [];
  if (S.mz.has) {
    var K = S.mz.k ? GSX_PF_KIND[S.mz.k] : null, fx = [];
    if (K && K.fx) Object.keys(K.fx).forEach(function (f) {
      var w = GSX_PF_FX[f], v = K.fx[f]; if (!w || !v) return;
      var t = v < 0 ? (f === "noise" && v > -2 ? w[1] : w[0]) : w[2];
      if (t) fx.push({ f: f, t: t, good: v < 0 });
    });
    out.push({ k: "mz", t: "Muzzle", v: S.mz.o ? (K ? K.n : gsxPfShort(S.mz.o)) : "Bare", fx: fx, id: S.mz.o ? S.mz.o.id : "" });
  }
  var A = S.aim, AK = A.k ? GSX_PF_KIND[A.k] : null;
  out.push({ k: "aim", t: "Sight", v: A.o ? (A.k === "op-lpvo" || A.k === "op-scope" || A.k === "op-prism" ? gsxPfPower(A.o) || (AK ? AK.n : "Optic") : A.o.category === "optic.holographic" ? "Holographic" : AK ? AK.n : gsxPfShort(A.o)) : A.irons ? "Iron sights" : "None", fx: [], id: A.o ? A.o.id : A.irons ? "irons" : "" });
  if (S.hasLight) out.push({ k: "light", t: "Light", v: S.light ? "Yes" : "None", fx: [], id: S.light ? S.light.id : "" });
  return out;
}
function gsxPfShort(o) { var n = String((o && o.name) || ""); return n.length > 22 ? n.slice(0, 21) + "\u2026" : n; }
function gsxPfPower(o) { var m = /(\d+(?:\.\d+)?(?:\s*-\s*\d+(?:\.\d+)?)?)\s*x/i.exec(String((o && o.name) || "")); return m ? m[1].replace(/\s+/g, "") + "x " + (/prism|acog/i.test(o.name) ? "prism" : "scope") : ""; }

function GsxPfStrip(props) {
  var V = props.V, D = gsxPfDeltas(V.a, V.b), lines = [];
  // the first pro and the first con, so a change shows both what it helps and what it costs
  if (V.ch.pro[0]) lines.push(["pro", V.ch.pro[0]]);
  if (V.ch.con[0]) lines.push(["con", V.ch.con[0]]);
  var go = function () { try { props.box.current.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {} };
  return gsxH("button", { type: "button", className: "gsxpf-strip", "data-testid": "perf-strip", onClick: go, "aria-label": "You changed " + V.label + ". Show what this build does" },
    gsxH("span", { className: "gsxpf-sh" }, "You changed ", gsxH("b", null, V.label)),
    D.length || (V.price != null && Math.abs(V.price) >= 1) ? gsxH("span", { className: "gsxpf-pills" },
      D.map(function (x) { return gsxH("span", { key: x.k, className: "gsxpf-pill " + (x.good ? "good" : "bad") }, gsxPfRow(x.k).t + " ", gsxH("b", null, gsxPfFmtD(x.k, x.d, props.cls))); }),
      V.price != null && Math.abs(V.price) >= 1 ? gsxH("span", { className: "gsxpf-pill" }, "Price ", gsxH("b", null, (V.price > 0 ? "+" : "\u2212") + gsxMoney(Math.abs(V.price)))) : null) : null,
    lines.map(function (line) { return gsxH("span", { key: line[0], className: "gsxpf-sl " + line[0] }, gsxH("span", { className: "gsxpf-mk", "aria-hidden": "true" }, line[0] === "pro" ? "+" : "\u2212"), line[1][0]); }),
    // the home page's own "To fit, this also changed" note sits under the choices, where the strip would hide it
    V.said ? gsxH("span", { className: "gsxpf-ss" }, V.said) : null);
}
function GsxPfBar(props) {
  var max = props.max || 1, w = function (v) { return Math.max(0, Math.min(100, (v / max) * 100)); };
  var A = w(props.a), B = props.b == null ? A : w(props.b), lo = Math.min(A, B), d = Math.abs(B - A);
  return gsxH("span", { className: "gsxpf-bar", "aria-hidden": "true" },
    gsxH("i", { className: "gsxpf-fill", style: { width: lo + "%" } }),
    props.b != null && props.good != null ? gsxH("i", { className: "gsxpf-dlt " + (props.good ? "good" : "bad") + (B < A ? " less" : ""), style: { left: lo + "%", width: Math.max(1.2, d) + "%" } }) : null);
}
function gsxPfLines(list, cls, max) {
  return list.slice(0, max).map(function (x, i) {
    return gsxH("li", { key: cls + i, className: cls }, gsxH("span", { className: "gsxpf-mk", "aria-hidden": "true" }, cls === "pro" ? "+" : "\u2212"), gsxH("span", null, x[0]));
  });
}
function GsxPfPanel(props) {
  var R = gsxR(), def = props.def, build = props.build, asm = props.assembly, phone = !!props.phone, box = R.useRef(null);
  var prev = gsxPfS()(function (s) { return s.prev; }), last = gsxPfS()(function (s) { return s.last; });
  var _t = R.useState(0), tick = _t[0], setTick = _t[1];
  // the last change shows for a while, then the panel goes back to the build as it is
  R.useEffect(function () {
    if (!last) return;
    var left = GSX_PF_LAST_MS - (Date.now() - last.at);
    if (left <= 0) return;
    var id = window.setTimeout(function () { setTick(function (n) { return n + 1; }); }, left + 40);
    return function () { window.clearTimeout(id); };
  }, [last]);
  var cur = R.useMemo(function () { try { return props.match && def && build ? gsxPfStats(def, build, asm) : null; } catch (e) { gsxRErr("GsxPfPanel.cur", e); return null; } }, [props.match, def, build, asm]);
  var V = R.useMemo(function () {
    if (!cur) return null;
    try {
      if (prev && prev.def === def && prev.base === build) {
        var P = gsxQuickPlan(def, build, prev.row, prev.chip);
        if (gsxPfSame(build, P.build)) return { mode: "on", label: prev.label, a: cur, b: null, ch: { pro: [], con: [] } };
        var s2 = gsxPfStats(def, P.build, rse(def, P.build));
        var lw = props.law && props.law[prev.row.key + ":" + prev.chip.id], ch = gsxPfChange(def, build, P.build);
        if (lw && lw.t) ch.con.unshift([lw.t, ""]);
        var price = null; try { price = T4(def, P.build).total - T4(def, build).total; } catch (e) {}
        return { mode: "prev", label: prev.label, a: cur, b: s2, ch: ch, said: P.said, price: price };
      }
      if (last && last.def === def && last.to === build && Date.now() - last.at < GSX_PF_LAST_MS) {
        var s0 = gsxPfStats(def, last.from, rse(def, last.from));
        var price0 = null; try { price0 = T4(def, build).total - T4(def, last.from).total; } catch (e) {}
        return { mode: "did", label: last.label, a: s0, b: cur, ch: gsxPfChange(def, last.from, build), price: price0, said: last.said };
      }
    } catch (e) { gsxRErr("GsxPfPanel.view", e); }
    return { mode: "now", a: cur, b: null, ch: null };
  }, [cur, prev, last, tick, props.law]);
  if (!props.match || !cur || !V) return gsxH("div", { className: "gsxpf", "data-testid": "home-perf", "aria-busy": "true" }, gsxH("p", { className: "gsxpf-h" }, gsxH("span", { className: "gsxpf-t" }, "What this build does")), gsxH("p", { className: "gsxpf-hint" }, "Loading…"));
  var M = GSX_PF_MAX[cur.cls], a = V.a, b = V.b;
  var rows = GSX_PF_ROWS.filter(function (r) { return a[r.k] || (b && b[r.k]); });
  var head = V.mode === "prev" ? ["If you choose", V.label] : V.mode === "did" ? ["You changed", V.label] : V.mode === "on" ? ["On the build now", V.label] : null;
  var ta = gsxPfTraits(a), tb = b ? gsxPfTraits(b) : null;
  var srcKeys = [];
  if (a.rec) srcKeys = srcKeys.concat(a.rec.src);
  if (a.vel) srcKeys = srcKeys.concat(a.vel.src);
  if (V.ch) V.ch.pro.concat(V.ch.con).forEach(function (x) { srcKeys = srcKeys.concat(gsxPfKeys(x[1])); });
  var pros = V.ch ? V.ch.pro : [], cons = V.ch ? V.ch.con : [];
  // on a phone the panel is out of sight once the visitor is down among the choices: the change also shows in a strip
  // at the foot of the screen for as long as the panel shows it
  var strip = phone && V.mode === "did" && typeof document !== "undefined" ? aYe.createPortal(gsxH(GsxPfStrip, { V: V, cls: cur.cls, box: box }), document.body) : null;
  return gsxH("section", { ref: box, className: "gsxpf", "data-testid": "home-perf", "data-mode": V.mode, "aria-label": "What this build does" }, strip,
    gsxH("div", { className: "gsxpf-h" },
      gsxH("span", { className: "gsxpf-t" }, "What this build does"),
      head ? gsxH("span", { className: "gsxpf-m gsxpf-m-" + V.mode, "data-testid": "perf-head" }, head[0] + " ", gsxH("b", null, head[1])) : gsxH("span", { className: "gsxpf-m" }, a.wt && a.wt.est ? "Weights marked about are estimates" : "")),
    gsxH("div", { className: "gsxpf-rows" }, rows.map(function (r) {
      var va = r.k === "len" ? a.len && a.len.v : a[r.k] && a[r.k].v, d = b ? gsxPfD(r.k, a, b) : null;
      var vb = b ? (r.k === "len" ? (va != null && d != null ? va + d : b.len && b.len.v) : b[r.k] && b[r.k].v) : null;
      var moved = d != null && Math.abs(d) >= r.eps, good = moved ? d * r.dir > 0 : null;
      var est = (r.k === "wt" || r.k === "rec") && ((a[r.k] && a[r.k].est) || (b && b[r.k] && b[r.k].est));
      var shown = V.mode === "did" ? vb : va;
      return gsxH("div", { key: r.k, className: "gsxpf-row" + (moved ? " moved " + (good ? "good" : "bad") : ""), "data-k": r.k, title: r.tip },
        gsxH("span", { className: "gsxpf-l" }, r.t),
        gsxH("span", { className: "gsxpf-v" }, (est ? "about " : "") + gsxPfFmt(r.k, V.mode === "prev" && moved ? vb : shown != null ? shown : va, cur.cls),
          moved ? gsxH("em", { className: good ? "good" : "bad", "data-testid": "perf-d-" + r.k }, " " + gsxPfFmtD(r.k, d, cur.cls, true)) : null),
        gsxH(GsxPfBar, { a: V.mode === "did" ? (moved ? va : vb) : va, b: moved ? vb : null, max: M[r.k], good: good }));
    })),
    gsxH("div", { className: "gsxpf-traits" }, (tb || ta).map(function (x) {
      var was = tb ? ta.find(function (y) { return y.k === x.k; }) : null, ch = !!(was && was.id !== x.id);
      return gsxH("span", { key: x.k, className: "gsxpf-tr" + (ch ? " ch" : ""), "data-k": x.k },
        gsxH("b", null, x.t), " ", x.v,
        x.fx.map(function (f) { return gsxH("i", { key: f.f, className: f.good ? "good" : "bad" }, f.t); }));
    }),
      V.price != null && Math.abs(V.price) >= 1 ? gsxH("span", { className: "gsxpf-tr gsxpf-price" }, gsxH("b", null, "Price"), " " + (V.price > 0 ? "+" : "\u2212") + gsxMoney(Math.abs(V.price))) : null),
    gsxH("div", { className: "gsxpf-notes", "aria-live": "polite" },
      pros.length || cons.length ? gsxH("ul", { className: "gsxpf-pc" }, gsxPfLines(pros, "pro", phone ? 2 : 2), gsxPfLines(cons, "con", phone ? 2 : 2))
        : gsxH("p", { className: "gsxpf-hint" }, V.mode === "on" ? "This is the part on the build now. Point at another choice to compare." : V.mode === "now" ? (phone ? "Tap a choice below and the bars show what it changed. Tap a part of the model to learn what it does." : "Point at a choice on the right to see what it would change. Point at a part of the model to learn what it does.") : "Nothing the sources rate changes with this part; the numbers above show what does.")),
    gsxH("details", { className: "gsxpf-how" },
      gsxH("summary", null, "How these are found"),
      gsxH("div", { className: "gsxpf-how-b" },
        gsxH("p", null, (a.cart && gsxCart(a.cart) ? "Cartridge: " + gsxCart(a.cart).n + (a.cartFrom === "parts" ? ", the one this type's parts are made for" : "") + ". " : "") +
          "Recoil is free recoil energy from SAAMI's formula, using " + (a.rec && a.rec.load ? "a " + (a.rec.load.w ? a.rec.load.w + " gr " : "") + "load" : "the first load on file") + " at the barrel's speed and the loaded weight. It leaves out what a muzzle brake, compensator or suppressor does; the Muzzle line shows that. Muzzle speed is worked out for the barrel's length from the cartridge tables. Weight is the maker's figure plus or minus the parts changed (about: an estimate where no maker lists one). Length is the maker's while the build is as sold; a change is measured on the 3D model."),
        gsxSrcList(gsxPfSrcMap(), srcKeys))));
}

// ---------- the card at a part of the model
// The part under the pointer: what it is, the part on the build, why it matters, what it adds, its pros and cons.
function gsxPfPartInfo(def, build, asm, key) {
  var parts = (asm && asm.parts) || [], p = parts.find(function (x) { return x.key === key; });
  if (!p) return null;
  var sl = p.slot ? def.slots.find(function (s) { return s.id === p.slot; }) || null : null;
  var o = sl ? gsxOpt(def, build, sl.id) : null;
  var fac = !!(sl && o && build.firearmId && typeof gsxIsFacPick === "function" && gsxIsFacPick(def, build, sl.id, o.id));
  var kind = sl && o ? gsxPfKind(def, sl.id, o) : null;
  var I = { key: key, p: p, sl: sl, o: o, fac: fac, kind: kind, K: kind ? GSX_PF_KIND[kind] : null, role: sl ? gsxPfRole(def, sl.id) : null,
    title: o ? gsxPfName(o) : p.name, kick: sl ? sl.label : p.group || "Part", what: p.blurb || "", mine: o && o.blurb && o.blurb !== p.blurb ? o.blurb : "" };
  if (o && p.name && sl && p.name !== sl.label && gsxPfName(o).toLowerCase().indexOf(p.name.toLowerCase()) < 0) I.kick = sl.label + " \u00b7 " + p.name;
  // what it adds: next to the build without it (a part the slot can do without), or with the part the firearm comes
  // with (the platform's own on a platform build) when it is not that one
  if (sl && o) {
    var alt = null, vs = "";
    try {
      // a magazine is never compared with none: the gun needs one to feed
      if (sl.optional && !/^mag/.test(sl.id)) { alt = gsxQuickSim(def, build, sl.id, null); vs = "Compared with no " + String(sl.label).toLowerCase(); }
      else if (!fac) {
        var fp = build.firearmId ? (gsxFacPicks(def, build.firearmId) || {})[sl.id] : sl.defaultId;
        if (fp && fp !== o.id) { alt = gsxQuickSim(def, build, sl.id, fp); vs = "Compared with the " + (build.firearmId ? "factory " : "standard ") + String(sl.label).toLowerCase(); }
      }
      if (alt && !gsxPfSame(alt, build)) {
        var A = gsxPfStats(def, alt, rse(def, alt)), B = gsxPfStats(def, build, asm);
        I.vs = vs; I.d = gsxPfDeltas(A, B); I.cls = B.cls;
        I.est = !!((A.wt && A.wt.est) || (B.wt && B.wt.est));
        try { I.price = T4(def, build).total - T4(def, alt).total; } catch (e) {}
        var ch = gsxPfChange(def, alt, build);
        I.pro = ch.pro; I.con = ch.con;
      }
    } catch (e) { gsxRErr("gsxPfPartInfo", e); }
  }
  if (!I.pro && I.K) { I.pro = I.K.pro; I.con = I.K.con; }
  var keys = [];
  if (I.role) keys = keys.concat(gsxPfKeys(I.role[1]));
  (I.pro || []).concat(I.con || []).forEach(function (x) { keys = keys.concat(gsxPfKeys(x[1])); });
  I.src = keys.filter(function (k, i, a) { return a.indexOf(k) === i && gsxPfSrcMap()[k]; });
  return I;
}
function GsxPfCard(props) {
  var I = props.I, docked = !!props.docked;
  var who = I.src.map(gsxPfWho).filter(function (w, i, a) { return w && a.indexOf(w) === i; });
  return gsxH("div", { className: "gsxpf-card" + (docked ? " dock" : ""), "data-testid": "part-card", "data-key": I.key, role: docked ? "dialog" : "tooltip", "aria-label": I.title },
    docked ? gsxH("button", { type: "button", className: "gsxpf-x", "aria-label": "Close", onClick: function () { try { ue.getState().select(null); } catch (e) {} } }, gsxIcon("x", 14)) : null,
    gsxH("p", { className: "gsxpf-ck" }, I.kick, I.fac ? gsxH("span", { className: "gsxpf-tag" }, "Comes with the firearm") : null),
    gsxH("p", { className: "gsxpf-cn" }, I.title),
    I.what ? gsxH("p", { className: "gsxpf-cw" }, I.what) : null,
    I.mine && docked ? gsxH("p", { className: "gsxpf-cw mine" }, I.mine) : null,
    I.role ? gsxH("p", { className: "gsxpf-cr" }, gsxH("b", null, "Why it matters "), I.role[0]) : null,
    I.vs && ((I.d && I.d.length) || (I.price != null && Math.abs(I.price) >= 1)) ? gsxH("div", { className: "gsxpf-cd" },
      gsxH("p", { className: "gsxpf-cv" }, I.vs),
      gsxH("div", { className: "gsxpf-pills" },
        (I.d || []).map(function (x) {
          return gsxH("span", { key: x.k, className: "gsxpf-pill " + (x.good ? "good" : "bad"), "data-k": x.k }, gsxPfRow(x.k).t + " ", gsxH("b", null, ((x.k === "wt" || x.k === "rec") && I.est ? "about " : "") + gsxPfFmtD(x.k, x.d, I.cls)));
        }),
        I.price != null && Math.abs(I.price) >= 1 ? gsxH("span", { className: "gsxpf-pill" }, "Price ", gsxH("b", null, (I.price > 0 ? "+" : "\u2212") + gsxMoney(Math.abs(I.price)))) : null)) : null,
    (I.pro && I.pro.length) || (I.con && I.con.length) ? gsxH("ul", { className: "gsxpf-pc" }, gsxPfLines(I.pro || [], "pro", 2), gsxPfLines(I.con || [], "con", 2)) : null,
    I.src.length ? (docked ? gsxSrcList(gsxPfSrcMap(), I.src) : gsxH("p", { className: "gsxpf-cs" }, "Sources: " + who.join(" \u00b7 "))) : null);
}
// Lives inside the home page's model view: follows the mouse over the parts; on a touch screen it shows the part
// tapped (the store's selection), docked above the bottom bar.
// The home page turns the model slowly (spin in the viewer's store). Pointing at a part or tapping one holds it still,
// so the part stays under the pointer; the turn starts again when the pointer leaves or the card closes.
var gsxPfSpinHeld = false;
function gsxPfHoldSpin(on) {
  try {
    var st = ue.getState();
    if (on) { if (st.spin) { gsxPfSpinHeld = true; ue.setState({ spin: false }); } }
    else if (gsxPfSpinHeld) { gsxPfSpinHeld = false; if (!st.spin) ue.setState({ spin: true }); }
  } catch (e) {}
}
function GsxPfHover(props) {
  var R = gsxR(), def = props.def, build = props.build, asm = props.assembly;
  var hovered = ue(function (s) { return s.hovered; }), selected = ue(function (s) { return s.selected; });
  var host = R.useRef(null), card = R.useRef(null), pt = R.useRef(null), raf = R.useRef(0);
  var _o = R.useState(false), over = _o[0], setOver = _o[1];
  var _d = R.useState(false), drag = _d[0], setDrag = _d[1];
  var _k = R.useState(!!props.phone), touch = _k[0], setTouch = _k[1];
  var place = function () {
    raf.current = 0;
    var el = card.current, P = pt.current; if (!el || !P || el.classList.contains("dock")) return;
    el.classList.remove("tight");
    if (el.offsetHeight > P.h - 70) el.classList.add("tight"); // one pro and one con where the whole card won't fit
    var w = el.offsetWidth, h = el.offsetHeight, x = P.x + 18, y = P.y + 18;
    if (x + w > P.w - 8) x = P.x - 18 - w;
    if (x < 8) x = 8;
    if (y + h > P.h - 60) y = Math.max(52, P.h - 60 - h);
    el.style.left = Math.round(x) + "px"; el.style.top = Math.round(y) + "px"; el.style.visibility = "visible";
  };
  R.useEffect(function () {
    var el = host.current && host.current.parentElement; if (!el) return;
    var mv = function (e) {
      if (e.pointerType !== "mouse") return;
      var r = el.getBoundingClientRect();
      pt.current = { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
      setTouch(false); setOver(true); setDrag(e.buttons !== 0);
      gsxPfHoldSpin(true);
      if (!raf.current) raf.current = window.requestAnimationFrame(place);
    };
    var lv = function (e) { if (e.pointerType === "mouse") { setOver(false); if (!ue.getState().selected) gsxPfHoldSpin(false); } };
    var dn = function (e) { if (e.pointerType === "mouse") setDrag(true); else setTouch(true); };
    var up = function () { setDrag(false); };
    el.addEventListener("pointermove", mv); el.addEventListener("pointerleave", lv); el.addEventListener("pointerdown", dn); window.addEventListener("pointerup", up);
    return function () {
      el.removeEventListener("pointermove", mv); el.removeEventListener("pointerleave", lv); el.removeEventListener("pointerdown", dn); window.removeEventListener("pointerup", up);
      if (raf.current) window.cancelAnimationFrame(raf.current);
      gsxPfSpinHeld = false; // the home page sets the spin itself when it closes
    };
  }, []);
  // a tapped part's card stays open: the model holds still until it closes
  R.useEffect(function () { if (touch) gsxPfHoldSpin(!!selected); }, [touch, selected]);
  var key = touch ? selected : over && !drag ? hovered : null;
  var I = R.useMemo(function () { try { return props.match && key && def && build ? gsxPfPartInfo(def, build, asm, key) : null; } catch (e) { gsxRErr("GsxPfHover", e); return null; } }, [props.match, key, def, build, asm]);
  R.useLayoutEffect(function () { if (I && !touch) place(); }, [I, touch]);
  // a tapped part's card sits at the foot of the screen, clear of the model; it closes once the model scrolls away
  R.useEffect(function () {
    var el = host.current && host.current.parentElement;
    if (!touch || !selected || !el || typeof IntersectionObserver === "undefined") return;
    var io = new IntersectionObserver(function (es) { if (es[0] && es[0].intersectionRatio < 0.2) { try { ue.getState().select(null); } catch (e) {} } }, { threshold: [0, 0.2] });
    io.observe(el);
    return function () { io.disconnect(); };
  }, [touch, selected]);
  var docked = touch && I && typeof document !== "undefined" ? aYe.createPortal(gsxH("div", { className: "gsxpf-wrap dock" }, gsxH(GsxPfCard, { I: I, docked: true })), document.body) : null;
  return gsxH("div", { ref: host, className: "gsxpf-host" }, docked, I && !touch ? gsxH("div", { ref: card, className: "gsxpf-wrap", style: { visibility: "hidden" } }, gsxH(GsxPfCard, { I: I, docked: false })) : null);
}

var GSX_PF_CSS = [
  ".gsxpf{position:relative;margin-top:10px;padding:11px 14px 10px;border:1px solid var(--color-ink-600);border-radius:10px;background:var(--color-ink-900)}",
  ".gsxpf-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:0 0 8px;min-height:18px}",
  ".gsxpf-t{font:600 11px/1.2 var(--font-display);letter-spacing:.12em;text-transform:uppercase;color:var(--color-fog-300);white-space:nowrap}",
  ".gsxpf-m{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--color-fog-500)}",
  ".gsxpf-m b{font-weight:600;color:var(--color-fog-50)}",
  ".gsxpf-m-prev{color:var(--color-accent)}.gsxpf-m-did{color:#3ddc97}",
  ".gsxpf-rows{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:20px;row-gap:9px}",
  ".gsxpf-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;column-gap:8px;row-gap:5px}",
  ".gsxpf-row .gsxpf-bar{grid-column:1/-1}",
  ".gsxpf-l{font-size:12px;color:var(--color-fog-300);white-space:nowrap}",
  ".gsxpf-v{font:500 12px/1.2 var(--font-mono);color:var(--color-fog-100);white-space:nowrap;text-align:right}",
  ".gsxpf-v em{font-style:normal;font-weight:600}.gsxpf-v em.good,.gsxpf-tr i.good{color:#3ddc97}.gsxpf-v em.bad,.gsxpf-tr i.bad{color:#ff6b6b}",
  ".gsxpf-bar{position:relative;display:block;height:6px;border-radius:3px;background:var(--color-ink-700);overflow:hidden}",
  ".gsxpf-fill{position:absolute;left:0;top:0;bottom:0;border-radius:3px 0 0 3px;background:var(--color-fog-300);transition:width .25s}",
  ".gsxpf-dlt{position:absolute;top:0;bottom:0;transition:left .25s,width .25s}",
  ".gsxpf-dlt.good{background:#3ddc97}.gsxpf-dlt.bad{background:#ff6b6b}",
  ".gsxpf-dlt.less{background:repeating-linear-gradient(135deg,currentColor 0 3px,transparent 3px 6px);opacity:.95}.gsxpf-dlt.less.good{color:#3ddc97}.gsxpf-dlt.less.bad{color:#ff6b6b}",
  ".gsxpf-traits{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}",
  ".gsxpf-tr{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:5px;padding:3px 8px;border:1px solid var(--color-ink-600);border-radius:999px;font-size:12px;color:var(--color-fog-100)}",
  ".gsxpf-tr b{font:600 10px/1 var(--font-display);letter-spacing:.1em;text-transform:uppercase;color:var(--color-fog-500)}",
  ".gsxpf-tr i{font-style:normal;font-size:11.5px}.gsxpf-tr i::before{content:'\\00b7';margin-right:5px;color:var(--color-fog-500)}",
  ".gsxpf-tr.ch{border-color:var(--color-accent);background:rgba(46,155,255,.1)}",
  ".gsxpf-notes{margin-top:8px;min-height:36px}",
  ".gsxpf-hint{font-size:12px;line-height:1.45;color:var(--color-fog-500)}",
  ".gsxpf-pc{display:grid;gap:3px;list-style:none;margin:0;padding:0}",
  ".gsxpf-pc li{display:flex;gap:7px;align-items:baseline;font-size:12.5px;line-height:1.4;color:var(--color-fog-100)}",
  ".gsxpf-mk{flex:0 0 auto;display:inline-grid;place-items:center;width:15px;height:15px;border-radius:50%;font:700 12px/1 var(--font-mono);transform:translateY(2px)}",
  ".gsxpf-pc li.pro .gsxpf-mk{background:rgba(61,220,151,.16);color:#3ddc97}.gsxpf-pc li.con .gsxpf-mk{background:rgba(255,107,107,.16);color:#ff6b6b}",
  ".gsxpf-how{position:absolute;right:12px;bottom:8px}",
  ".gsxpf-how summary{list-style:none;cursor:pointer;font-size:11.5px;color:var(--color-fog-500);text-decoration:underline;text-underline-offset:2px}",
  ".gsxpf-how summary::-webkit-details-marker{display:none}",
  ".gsxpf-how[open] summary{color:var(--color-fog-100)}",
  ".gsxpf-how-b{position:absolute;right:-4px;bottom:calc(100% + 8px);z-index:30;width:min(440px,80vw);max-height:340px;overflow:auto;padding:12px 14px;border:1px solid var(--color-ink-500);border-radius:10px;background:var(--color-ink-950);box-shadow:0 14px 40px rgba(0,0,0,.55);font-size:12.5px;line-height:1.5;color:var(--color-fog-300)}",
  ".gsxpf-how-b .gsx-src{margin-top:8px;font-size:11.5px;color:var(--color-fog-500)}",
  ".gsxpf-host{position:absolute;inset:0;pointer-events:none;z-index:25}",
  ".gsxpf-wrap{position:absolute;left:0;top:0;width:min(344px,calc(100% - 16px))}",
  ".gsxpf-wrap.tight li.pro+li.pro,.gsxpf-wrap.tight li.con+li.con{display:none}",
  ".gsxpf-wrap.dock{position:fixed;left:10px;right:10px;top:auto;bottom:calc(62px + env(safe-area-inset-bottom,0px));width:auto;z-index:70;pointer-events:auto;animation:gsxpf-in .2s ease-out}",
  ".gsxpf-strip{position:fixed;left:10px;right:10px;bottom:calc(62px + env(safe-area-inset-bottom,0px));z-index:70;display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:10px 12px;border:1px solid var(--color-ink-500);border-radius:12px;background:#080b0f;box-shadow:0 12px 32px rgba(0,0,0,.55);text-align:left;color:var(--color-fog-100);font-size:12px;animation:gsxpf-in .2s ease-out}",
  ".gsxpf-sh{font-size:12px;color:#3ddc97}.gsxpf-sh b{color:var(--color-fog-50);font-weight:600}",
  ".gsxpf-sl{display:flex;gap:6px;align-items:baseline;font-size:12px;line-height:1.35;color:var(--color-fog-200)}",
  ".gsxpf-ss{font-size:11.5px;line-height:1.4;color:var(--color-fog-400)}",
  ".gsxpf-strip .gsxpf-pills{margin-top:0}.gsxpf-sl.pro .gsxpf-mk{background:rgba(61,220,151,.16);color:#3ddc97}.gsxpf-sl.con .gsxpf-mk{background:rgba(255,107,107,.16);color:#ff6b6b}",
  "@keyframes gsxpf-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}",
  ".gsxpf-card{position:relative;padding:11px 13px 10px;border:1px solid var(--color-ink-500);border-radius:10px;background:rgba(8,11,15,.95);box-shadow:0 12px 32px rgba(0,0,0,.5);backdrop-filter:blur(6px)}",
  ".gsxpf-card.dock{max-height:min(46vh,420px);overflow:auto;padding-right:36px}",
  ".gsxpf-x{position:absolute;right:6px;top:6px;display:grid;place-items:center;width:30px;height:30px;border:0;border-radius:6px;background:none;color:var(--color-fog-300);cursor:pointer}",
  ".gsxpf-x:hover{background:var(--color-ink-800);color:#fff}",
  ".gsxpf-ck{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font:600 10px/1.3 var(--font-display);letter-spacing:.12em;text-transform:uppercase;color:var(--color-accent)}",
  ".gsxpf-tag{padding:1px 6px;border:1px solid rgba(61,220,151,.45);border-radius:4px;color:#3ddc97;letter-spacing:.06em}",
  ".gsxpf-cn{margin-top:3px;font:600 15px/1.25 var(--font-display);color:var(--color-fog-50)}",
  ".gsxpf-cw{margin-top:5px;font-size:12.5px;line-height:1.45;color:var(--color-fog-300)}",
  ".gsxpf-cw.mine{color:var(--color-fog-100)}",
  ".gsxpf-cr{margin-top:7px;padding-top:7px;border-top:1px solid var(--color-ink-700);font-size:12.5px;line-height:1.45;color:var(--color-fog-100)}",
  ".gsxpf-cr b{font-weight:600;color:var(--color-fog-50)}",
  ".gsxpf-cd{margin-top:8px}",
  ".gsxpf-cv{font:500 10.5px/1.2 var(--font-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--color-fog-500)}",
  ".gsxpf-pills{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}",
  ".gsxpf-pill{padding:2px 7px;border:1px solid var(--color-ink-600);border-radius:999px;font-size:11.5px;color:var(--color-fog-300)}",
  ".gsxpf-pill b{font:600 11.5px/1 var(--font-mono);color:var(--color-fog-100)}",
  ".gsxpf-pill.good{border-color:rgba(61,220,151,.45)}.gsxpf-pill.good b{color:#3ddc97}.gsxpf-pill.bad{border-color:rgba(255,107,107,.45)}.gsxpf-pill.bad b{color:#ff6b6b}",
  ".gsxpf-card .gsxpf-pc{margin-top:8px}",
  ".gsxpf-cs{margin-top:7px;font-size:11px;color:var(--color-fog-500)}",
  ".gsxpf-card .gsx-src{margin-top:7px;font-size:11px;line-height:1.45;color:var(--color-fog-500)}",
  "@media (min-width:1024px){.gsxq-stage .gsxh-viewsec .gsxh-view{height:min(600px,calc(100dvh - 350px));min-height:340px}}",
  "@media (max-width:1279px){.gsxpf-rows{grid-template-columns:repeat(2,minmax(0,1fr))}}",
  "@media (max-width:767px){.gsxpf{padding:10px 12px}.gsxpf-rows{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:14px}.gsxpf-h{flex-wrap:wrap;row-gap:2px}.gsxpf-m{white-space:normal}.gsxpf-how{position:static;margin-top:6px}.gsxpf-how-b{left:0;right:0;bottom:calc(100% + 6px);width:auto}}"
].join("\n");
function gsxPfCss() {
  try {
    if (typeof document === "undefined" || document.getElementById("gsx-pf-css")) return;
    var el = document.createElement("style"); el.id = "gsx-pf-css"; el.textContent = GSX_PF_CSS; document.head.appendChild(el);
  } catch (e) {}
}
gsxPfCss();
// for checks in a headless browser
try { if (typeof window !== "undefined" && window.navigator && window.navigator.webdriver) window.__gsxPf = { S: gsxPfS, get ue() { return ue; }, rse: function (d, b) { return rse(d, b); }, plan: gsxQuickPlan, model: gsxQuickModel, stats: gsxPfStats, info: gsxPfPartInfo, kind: gsxPfKind, change: gsxPfChange, chip: gsxPfChip, MAX: GSX_PF_MAX, box: function (p) { return i0(p, 0); } }; } catch (e) {}
