import type { Firearm } from "../contracts";
import { factoryStock } from "../state/stock";
import type { Build, PlatformDef, PlatformId, Product } from "../types";
import {
  firearmType,
  optionLength,
  sameBrand,
  slotOption,
  textParam,
} from "./factory";
import { getFirearm } from "./index";
import {
  LAW_FEATURE_LABELS,
  type LawFeature,
  STATE_LAWS,
  type StateLaw,
} from "./research/state-laws";

/**
 * Which state rules a build's features fall under. buildFeatures reads the
 * build (what kind of firearm, which features the fitted parts have) and
 * evaluateState checks that against one state's rules on file. Every flag
 * carries the sources of the rule it comes from. A guide, not legal advice:
 * the app never says a build is legal, and the dealer makes the final call.
 */

const SUPPRESSOR_STYLES = new Set([
  "suppressor",
  "flow",
  "saker",
  "omega",
  "ultra9",
  "harvester",
  "can9k",
  "canObs",
  "can36",
  "osprey",
  "obsidian",
  "mustang",
  "mask",
]);
const FLASH_HIDER_STYLES = new Set([
  "a2",
  "prong",
  "warcomp",
  "flash",
  "fs",
  "short",
  "birdcage",
]);
const TELESCOPING_STYLES = new Set([
  "m4",
  "ctr",
  "sopmod",
  "moesl",
  "moeslk",
  "acs",
  "acsl",
  "str",
  "ubr",
  "mod0",
  "mod0sopmod",
  "twinrod",
  "leo",
  "m4tele",
  "adjustable",
]);
const FOLDING_STYLES = new Set([
  "zhukov",
  "triangle",
  "under",
  "leftfold",
  "folder",
  "folding",
]);
/** Stocks that put a pistol grip on the rifle. */
const PISTOL_GRIP_STOCKS = new Set([
  "chassis",
  "precision",
  "m4fixed",
  "cruiser",
  "urbino",
  "sga",
]);
/** States whose laws name AR- and AK-type rifles by model. */
export const NAMED_MODEL_STATES = new Set([
  "MD",
  "MA",
  "NJ",
  "CT",
  "DE",
  "IL",
  "WA",
  "DC",
]);

/** State codes in alphabetical order of the state's name. */
export const STATE_ORDER = Object.keys(STATE_LAWS).sort((a, b) =>
  STATE_LAWS[a].n.localeCompare(STATE_LAWS[b].n)
);

export type LawFeatures = Partial<Record<LawFeature, boolean>>;

/** What the rules need to know about a build. */
export interface BuildLawFacts {
  /** Catalog firearm type, e.g. "rifle.ar" */
  type: string;
  fa: Firearm | null;
  f: LawFeatures;
  /** Notes on what could not be checked. */
  notes: string[];
  semi: boolean;
  rimfire: boolean;
  detachable: boolean;
  rounds: number | undefined;
  tubeRounds: number | undefined;
  handgun: boolean;
  /** A large-format pistol (AR or AK pistol). */
  large: boolean;
  shotgun: boolean;
  isRifle: boolean;
  /** A suppressor is fitted. */
  supp: boolean;
  /** A short-barreled rifle: barrel under 16 inches with a stock. */
  sbr: boolean;
  /** A short-barreled shotgun: barrel under 18 inches. */
  sbs: boolean;
  /** Barrel length, inches. */
  bl: number | null;
  glockPattern: boolean;
  platform: PlatformId;
}

const num = (o: Product | null, key: string) => {
  const v = o?.p?.[key];
  return typeof v === "number" ? v : undefined;
};

export function buildFeatures(def: PlatformDef, build: Build): BuildLawFacts {
  const fa = getFirearm(build.firearmId) ?? null;
  const type = firearmType(def, fa);
  const f: LawFeatures = {};
  const notes: string[] = [];
  const cal = fa?.caliber || "";
  const act = (fa?.action || "").toLowerCase();
  const model = (fa ? `${fa.brand} ${fa.model}` : "").toLowerCase();
  const o = (s: string) => slotOption(def, build, s);
  const nm = (x: Product | null) =>
    x
      ? `${x.name || ""} ${textParam(x, "style") || textParam(x, "kind") || ""} ${x.id}`.toLowerCase()
      : "";
  const handgun = /^handgun/.test(type);
  const shotgun = /^shotgun/.test(type);
  let semi =
    /semi/.test(act) ||
    /rifle\.(ar|ak|pcc|bullpup|classic)|handgun\.(striker|hammer|1911|large)|shotgun\.semi/.test(
      type
    );
  if (type === "rifle.rimfire") {
    const a = o("action");
    semi = /semi/.test(act) || (a ? /semi|takedown/.test(a.id) : true);
  }
  if (/revolver/.test(type) || /bolt|lever|pump|break/.test(type)) semi = false;
  const rimfire =
    /\.22|\.17|22 lr|22 wmr/i.test(cal) || type === "rifle.rimfire";
  const mag = o("magazine");
  const rounds = num(mag, "rounds");
  const detachable =
    semi &&
    !!mag &&
    !(type === "rifle.bolt" && textParam(mag, "body") === "flush");
  let muz = o("muzzle");
  let mn = nm(muz);
  let stock = o("stock");
  const grip = o("grip") || o("grips");
  const hg = o("handguard") || o("forend");
  const fg = o("foregrip");
  // A stand-in on an unchanged factory build says nothing about the real part, so its features are not counted.
  let unchanged = (_slotId: string) => false;
  try {
    const si = factoryStock(def, build);
    unchanged = (slotId: string) =>
      !!si.standIn[slotId] && build.picks[slotId] === si.stock.picks[slotId];
    if (stock && unchanged("stock")) {
      notes.push(
        `The stock shown is a stand-in for ${fa?.brand || "the maker"}'s own stock, so its folding, telescoping or thumbhole features are not checked. Check the factory stock.`
      );
      stock = null;
    }
    if (muz && unchanged("muzzle")) {
      notes.push(
        "The muzzle device shown is a stand-in for the factory one, so flash-hider rules are not checked. Check the factory muzzle device."
      );
      muz = null;
      mn = "";
    }
  } catch {
    // without a factory build every fitted part counts
  }
  const bar = o("barrel") || o("barrels");
  const bl = optionLength(bar);
  const mst = textParam(muz, "style") ?? null;
  const stockStyle = textParam(stock, "style");
  const sst = stock
    ? ((stockStyle === "ar" ? textParam(stock, "ar") : stockStyle) ?? null)
    : null;
  const supp =
    !!muz &&
    (mst
      ? SUPPRESSOR_STYLES.has(mst)
      : /suppressor|silencer/.test(mn) && !/flash/.test(mn));
  const isRifle = /^rifle/.test(type);
  const large = type === "handgun.large";
  const modern =
    type === "rifle.ar" ||
    type === "rifle.ak" ||
    type === "rifle.pcc" ||
    type === "rifle.bullpup" ||
    large;
  if (isRifle || large) {
    if (
      type === "rifle.ar" ||
      type === "rifle.ak" ||
      type === "rifle.bullpup" ||
      large
    )
      f.pistolGrip = !!grip || type === "rifle.bullpup" || large;
    if (type === "rifle.pcc")
      f.pistolGrip =
        !/pc carbine(?!.*chassis)|homesteader|carbine 9mm.*wood/.test(model);
    if (sst && PISTOL_GRIP_STOCKS.has(sst)) f.pistolGrip = true;
    if (stock && sst) {
      if (TELESCOPING_STYLES.has(sst)) f.foldTele = true;
      if (FOLDING_STYLES.has(sst)) {
        f.foldTele = true;
        f.folding = true;
      }
      if (sst === "chassis" && type === "rifle.classic") f.foldTele = true;
      if (sst === "thumbhole") f.thumbhole = true;
      if (/^brace/.test(sst)) {
        f.brace = true;
        delete f.foldTele;
        delete f.folding;
      }
    }
    if (muz && !supp) {
      if (
        mst
          ? FLASH_HIDER_STYLES.has(mst)
          : /flash|hider|birdcage/.test(mn) && !/brake|comp/.test(mn)
      )
        f.flashHider = true;
      f.muzzleDevice = true;
    }
    if (supp) f.muzzleDevice = true;
    if (modern) {
      f.threaded = !(bar && bar.p?.threaded === false);
      // A stand-in barrel on an unchanged factory build only counts when the maker's listing says the barrel is threaded.
      if (
        bar &&
        unchanged("barrel") &&
        type !== "rifle.ar" &&
        type !== "rifle.ak"
      ) {
        const tagged =
          (fa?.regulatory ?? []).includes("barrel.threaded") ||
          /threaded/.test(model);
        if (!tagged) {
          delete f.threaded;
          notes.push(
            "The barrel shown is a stand-in for the factory one, so a threaded muzzle is not assumed. Check whether the factory barrel is threaded; several states count it as a feature."
          );
        }
      }
    }
    if (modern && hg) f.shroud = true;
    if (fg) {
      if (/vertical|vfg|mod 3|stubby/.test(nm(fg))) f.forwardGrip = true;
      else
        notes.push(
          "Angled foregrips (like the Magpul AFG) are treated differently from vertical grips by some states; ask the dealer."
        );
    }
    if (hg && textParam(hg, "kind") === "m4") {
      f.bayonet = true;
      notes.push(
        "Two-piece M4-style handguards usually go with a front sight base that has a bayonet lug."
      );
    }
    if (large) {
      f.p_magOutside = true;
      if (fg) f.p_secondGrip = true;
      if (hg) f.p_shroud = true;
      if (f.threaded) f.p_threaded = true;
    }
  }
  if (handgun && !large) {
    if (bar?.p?.threaded || muz) f.p_threaded = true;
  }
  if (shotgun && stock && sst) {
    if (
      PISTOL_GRIP_STOCKS.has(sst) ||
      sst === "thumbhole" ||
      sst === "leo" ||
      sst === "m4tele"
    )
      f.s_pistolGrip = true;
    if (TELESCOPING_STYLES.has(sst) || FOLDING_STYLES.has(sst))
      f.s_foldTele = true;
  }
  const tube = o("tube");
  const tubeRounds = num(tube, "rounds");
  const hasStock = !!stock && !(sst === "none" || /^brace/.test(sst || ""));
  const sbr = isRifle && bl != null && bl < 16 && hasStock;
  const sbs = shotgun && bl != null && bl < 18 && sst !== "cruiser";
  const glockPattern =
    def.id === "pistol" &&
    (sameBrand(fa?.brand, "Glock") ||
      /dagger|shadow systems|lone wolf|polymer80|zev oz9|faxon fx-19|rost martin/.test(
        model
      ));
  return {
    type,
    fa,
    f,
    notes,
    semi,
    rimfire,
    detachable,
    rounds,
    tubeRounds,
    handgun,
    large,
    shotgun,
    isRifle,
    supp,
    sbr,
    sbs,
    bl,
    glockPattern,
    platform: def.id,
  };
}

export type LawLevel = "bad" | "warn" | "info" | "note" | "ok";

export interface LawItem {
  level: Exclude<LawLevel, "ok">;
  /** headline */
  t: string;
  /** detail */
  d: string;
  /** keys into LAW_SOURCES */
  src: string[];
}

export interface StateVerdict {
  level: "bad" | "warn" | "ok";
  items: LawItem[];
}

const featureLabel = (k: string) =>
  (LAW_FEATURE_LABELS as Record<string, string>)[k] || k;

/** A build checked against one state's rules on file. oal: overall length, inches. */
export function evaluateState(
  code: string,
  X: BuildLawFacts,
  oal: number | null
): StateVerdict {
  const L: StateLaw | undefined = STATE_LAWS[code];
  const out: LawItem[] = [];
  if (!L) return { level: "ok", items: out };
  const push = (
    level: LawItem["level"],
    t: string,
    d: string,
    src?: string[]
  ) => out.push({ level, t, d, src: src || [] });
  const soft = (st: string | undefined) =>
    !!st && /enjoin|not in effect|unconstitutional/.test(st);
  // magazine
  if (L.mag && X.rounds) {
    let lim = L.mag.max;
    let applies = true;
    if (L.mag.handgunOnly && !X.handgun) applies = false;
    if (L.mag.longMax && !X.handgun) lim = L.mag.longMax;
    if (X.platform === "lever") applies = false;
    if (applies && X.rounds > lim)
      push(
        soft(L.mag.status) ? "info" : "bad",
        `Magazine over ${lim} rounds (this build: ${X.rounds})`,
        `${L.mag.acts}. ${L.mag.own}${L.mag.note ? ` ${L.mag.note}` : ""}`,
        L.mag.src
      );
  }
  // assault weapon tests
  const aw = L.aw;
  if (aw && X.semi && !(aw.centerfire && X.rimfire)) {
    let list: string[] = [];
    let need = 1;
    const fx = X.f;
    if (X.isRifle && aw.rifle && aw.kind !== "pistols") {
      list = aw.rifle.filter(
        (k) =>
          fx[k] ||
          (k === "foldTele" && fx.folding) ||
          (k === "folding" && fx.folding)
      );
      need = aw.test || 1;
      if (
        aw.rifleFixedMax &&
        !X.detachable &&
        (X.rounds ?? 0) > aw.rifleFixedMax
      )
        list.push(`fixed magazine over ${aw.rifleFixedMax}`);
      if (aw.rifleOalMin && oal && oal < aw.rifleOalMin)
        list.push(
          `overall length under ${aw.rifleOalMin} in (estimated ${oal.toFixed(1)} in)`
        );
    } else if (X.handgun && aw.pistol) {
      list = aw.pistol.filter((k) => fx[k]);
      need = aw.pistolTest || 1;
    } else if (X.shotgun && aw.shotgun && X.type === "shotgun.semi") {
      list = aw.shotgun.filter((k) => fx[k]);
      need = 1;
      if (aw.shotgunFixedMax && (X.tubeRounds ?? 0) > aw.shotgunFixedMax)
        list.push(`fixed magazine over ${aw.shotgunFixedMax}`);
    }
    const named =
      NAMED_MODEL_STATES.has(code) &&
      (X.platform === "ar15" || X.platform === "ak") &&
      X.isRifle;
    const labels = list.map(featureLabel);
    if ((list.length >= need && list.length) || named) {
      const why = named
        ? `${X.platform === "ar15" ? "AR-15 type rifles" : "AK type rifles"} are named in the state's list${
            list.length ? `, and this build also has: ${labels.join(", ")}` : ""
          }.`
        : `This build has ${labels.join(", ")}${
            need > 1 ? ` (the test needs ${need}).` : "."
          }`;
      push(
        soft(aw.status) ? "info" : "bad",
        `${
          aw.kind === "sale"
            ? "Matches the assault-weapon sale ban"
            : "Matches the assault-weapon definition"
        }${soft(aw.status) ? ` (law currently ${aw.status})` : ""}`,
        `${why} ${aw.named || aw.note || ""}`,
        aw.src
      );
    } else if (list.length) {
      push(
        "warn",
        `Has ${list.length} listed feature${list.length > 1 ? "s" : ""} (test needs ${need})`,
        `${labels.join(", ")}. Adding one more listed feature would meet the definition.`,
        aw.src
      );
    } else if (
      aw.kind === "regulates" &&
      X.semi &&
      X.detachable &&
      (X.isRifle ||
        X.type === "shotgun.semi" ||
        (X.large && /gas/i.test(X.fa?.action || "")))
    ) {
      push(
        "warn",
        "Extra purchase step for this type of firearm",
        aw.note || "",
        aw.src
      );
    }
  }
  // NFA items
  const nfa = L.nfa || {};
  if (X.supp)
    push(
      nfa.supp === "banned"
        ? "bad"
        : nfa.supp === "restricted"
          ? "warn"
          : "info",
      `Suppressor: ${
        nfa.supp === "banned"
          ? "banned in this state"
          : nfa.supp === "restricted"
            ? "restricted"
            : "allowed under state law with federal compliance"
      }`,
      nfa.note ||
        (nfa.reg ? "State law points to federal NFA registration." : ""),
      L.src
    );
  if (X.sbr)
    push(
      nfa.sbr === "banned" ? "bad" : nfa.sbr === "restricted" ? "warn" : "info",
      `Short-barreled rifle (barrel ${X.bl} in with a stock)`,
      (nfa.sbr === "banned"
        ? "Banned in this state. "
        : nfa.sbr === "restricted"
          ? "Restricted in this state. "
          : "An NFA item; state law allows it with federal compliance. ") +
        (nfa.note || ""),
      L.src
    );
  if (X.sbs)
    push(
      nfa.sbs === "banned" ? "bad" : "info",
      `Short-barreled shotgun (barrel ${X.bl} in)`,
      nfa.sbs === "banned"
        ? "Banned in this state."
        : "An NFA item; check state rules with the dealer.",
      L.src
    );
  // convertible pistols
  if (L.conv && X.glockPattern)
    push(
      L.conv.status === "in force"
        ? "bad"
        : L.conv.status === "upcoming" || L.conv.status === "passed"
          ? "warn"
          : "info",
      `Glock-pattern pistol rule (${L.conv.status})`,
      L.conv.note,
      L.conv.src
    );
  // roster
  if (L.hg?.roster && X.handgun) {
    const glock = !!X.fa && sameBrand(X.fa.brand, "Glock");
    if (
      code === "CA" &&
      glock &&
      !/gen ?3/i.test(`${X.fa?.model} ${X.fa?.generation || ""}`)
    )
      push(
        "bad",
        "Not a California roster model",
        "Only Gen 3 Glocks are on the California roster; Gen 4, Gen 5 and V models are not.",
        L.hg.src
      );
    else
      push(
        "warn",
        "Handgun roster state",
        `${L.hg.note} Check that this exact model is listed.`,
        L.hg.src
      );
  }
  for (const b of L.buy || []) push("note", b, "", L.src);
  const level = out.some((i) => i.level === "bad")
    ? "bad"
    : out.some((i) => i.level === "warn")
      ? "warn"
      : "ok";
  return { level, items: out };
}

/** One line on a state's magazine limit. */
export function magazineSummary(L: StateLaw): string {
  if (!L.mag) return "No state limit";
  const m = L.mag;
  const poss = /possess/i.test(m.acts);
  return `${m.max}${m.longMax ? ` (${m.longMax} for long guns)` : ""} rounds${
    m.handgunOnly ? ", handguns only" : ""
  }, ${poss ? "sale and possession" : "sale and transfer only"}${
    m.status ? ` (${m.status})` : ""
  }`;
}

/** One line on a state's assault-weapon rule. */
export function assaultWeaponSummary(code: string, L: StateLaw): string {
  const a = L.aw;
  if (!a) return "No state ban";
  const base =
    a.kind === "ban"
      ? (a.test ? `${a.test}-feature test` : "Ban") +
        (NAMED_MODEL_STATES.has(code) ? " plus named models" : "")
      : a.kind === "sale"
        ? "Sale ban"
        : a.kind === "pistols"
          ? "Pistols only"
          : "Extra purchase step";
  return base + (a.status ? ` (${a.status})` : "");
}
