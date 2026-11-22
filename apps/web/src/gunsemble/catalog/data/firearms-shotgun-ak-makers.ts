import type { z } from "zod";
import type { Firearm } from "../../contracts";

const TODAY = "2026-11-22";

type FirearmIn = z.input<typeof Firearm>;
type TypeId = FirearmIn["type"];

/** Manufacturer product page as both a source and a "take me there" listing. */
function mfr(
  publisher: string,
  retailerId: string,
  url: string,
  title: string
) {
  return {
    sources: [
      {
        url,
        publisher,
        kind: "manufacturer" as const,
        title,
        retrievedAt: TODAY,
      },
    ],
    listings: [
      {
        retailerId,
        kind: "manufacturer-page" as const,
        url,
        title,
        foundBy: "firearms",
        checkedAt: TODAY,
      },
    ],
  };
}

const SG = ["firearm.shotgun"] as const;
const HG = ["firearm.handgun"] as const;
const RIFLE = ["firearm.rifle"] as const;

interface Researched {
  id: string;
  brand: string;
  model: string;
  family: string;
  generation?: string;
  variant?: string;
  type: TypeId;
  caliber: string;
  action: string;
  capacity?: string;
  barrelLengthIn?: number;
  weightOz?: number;
  summary: string;
  regulatory: readonly string[];
  /** Manufacturer page (gets a listing) or another source. */
  maker?: { publisher: string; retailerId: string; url: string; title: string };
  other?: {
    url: string;
    publisher: string;
    kind: "retailer" | "other";
    title: string;
  };
}

function researched(r: Researched): FirearmIn {
  const { maker, other, regulatory, ...rest } = r;
  const src = maker
    ? mfr(maker.publisher, maker.retailerId, maker.url, maker.title)
    : {
        sources: [{ ...other!, retrievedAt: TODAY }],
        listings: [],
      };
  return {
    ...rest,
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [...regulatory],
    ...src,
    lastVerified: TODAY,
  } as FirearmIn;
}

/** Model known to be sold, not yet researched. */
function listed(
  brand: string,
  model: string,
  family: string,
  type: TypeId,
  variant?: string
): FirearmIn {
  const slug = (s: string) =>
    s
      .toLowerCase()
      .replace(/&/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const reg = type.startsWith("shotgun")
    ? "firearm.shotgun"
    : type.startsWith("handgun")
      ? "firearm.handgun"
      : "firearm.rifle";
  return {
    id: slug(`${brand} ${model}`),
    brand,
    model,
    family,
    ...(variant ? { variant } : {}),
    type,
    status: "listed",
    regulatory: [reg],
    lastVerified: TODAY,
  } as FirearmIn;
}

const BEN = (path: string) => `https://www.benelliusa.com/${path}`;
const BENELLI = (title: string, url: string) => ({
  publisher: "Benelli USA",
  retailerId: "benelli",
  url,
  title,
});
const MOSS = (title: string, url: string) => ({
  publisher: "Mossberg",
  retailerId: "mossberg",
  url,
  title,
});
const REM = (title: string, url: string) => ({
  publisher: "Remington",
  retailerId: "remington",
  url,
  title,
});
const WIN = (title: string, url: string) => ({
  publisher: "Winchester Repeating Arms",
  retailerId: "winchester",
  url,
  title,
});
const BRN = (title: string, url: string) => ({
  publisher: "Browning",
  retailerId: "browning",
  url,
  title,
});
const STO = (title: string, url: string) => ({
  publisher: "Stoeger",
  retailerId: "stoeger",
  url,
  title,
});

const RESEARCHED: FirearmIn[] = [
  /* ---------------- Benelli ---------------- */
  researched({
    id: "benelli-m4-h2o-tactical",
    brand: "Benelli",
    model: "M4 H2O Tactical",
    family: "Benelli M4",
    variant: "H2O Tactical",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, gas-operated",
    capacity: "5+1",
    barrelLengthIn: 18.5,
    summary:
      "Marine-finish version of the M4 combat-style semi-auto, listed with an 18.5-inch barrel, pistol-grip stock and ghost-ring sights.",
    regulatory: SG,
    maker: BENELLI(
      "Benelli 2023 dealer workbook (M4 H2O Tactical)",
      "https://www.benelliusa.com/sites/default/files/2023-01/2023-BUSA-DlrWrkbk_Benelli_Section_CONSUMER%20VERSION.pdf"
    ),
  }),
  researched({
    id: "benelli-super-black-eagle-3",
    brand: "Benelli",
    model: "Super Black Eagle 3",
    family: "Benelli Super Black Eagle 3",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, inertia-driven",
    capacity: "3+1",
    summary:
      "Benelli's flagship waterfowl semi-auto, built to cycle both 3-inch and 3.5-inch shells and sold with 26 and 28-inch barrels.",
    regulatory: SG,
    maker: BENELLI(
      'Super Black Eagle 3 semi-auto shotguns (3 1/2")',
      BEN("shotguns/super-black-eagle-3-shotguns-3-1-2")
    ),
  }),
  researched({
    id: "benelli-supernova-tactical",
    brand: "Benelli",
    model: "SuperNova Tactical",
    family: "Benelli SuperNova",
    variant: "Tactical",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    summary:
      "Polymer-framed pump gun in a home-defense and duty configuration from Benelli's SuperNova line.",
    regulatory: SG,
    maker: BENELLI(
      "SuperNova Tactical pump-action shotguns",
      BEN("shotguns/supernova-tactical-pump-action-shotguns")
    ),
  }),
  researched({
    id: "benelli-supernova",
    brand: "Benelli",
    model: "SuperNova",
    family: "Benelli SuperNova",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    barrelLengthIn: 28,
    summary:
      "Field-configured SuperNova pump gun, listed with a 28-inch barrel and chambering for 2.75, 3 and 3.5-inch shells.",
    regulatory: SG,
    maker: BENELLI(
      "SuperNova pump-action shotguns",
      BEN("shotguns/supernova-pump-action-shotguns")
    ),
  }),
  researched({
    id: "benelli-supernova-3-tactical",
    brand: "Benelli",
    model: "SuperNova 3 Tactical",
    family: "Benelli SuperNova",
    generation: "3",
    variant: "Tactical",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    capacity: "7+1",
    barrelLengthIn: 18.5,
    summary:
      "Newer-generation SuperNova pump shotgun in tactical trim with an 18.5-inch barrel.",
    regulatory: SG,
    maker: BENELLI(
      "SuperNova 3 Tactical pump-action shotgun",
      BEN("shotguns/supernova-3-tactical-pump-action-shotgun")
    ),
  }),
  researched({
    id: "benelli-nova-3",
    brand: "Benelli",
    model: "Nova 3",
    family: "Benelli Nova",
    generation: "3",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    summary:
      "Third-generation Nova field pump gun, offered with 26 and 28-inch barrels.",
    regulatory: SG,
    maker: BENELLI("Nova 3 series", BEN("family-series/nova-3-series")),
  }),

  /* ---------------- Mossberg ---------------- */
  researched({
    id: "mossberg-590-cruiser",
    brand: "Mossberg",
    model: "590 Cruiser",
    family: "Mossberg 590",
    variant: "Cruiser",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    capacity: "5+1",
    barrelLengthIn: 18.5,
    summary:
      "Pistol-grip-only 590 with a 3-inch chamber and an 18.5-inch stand-off barrel, aimed at home defense.",
    regulatory: SG,
    maker: MOSS(
      "590 Cruiser",
      "https://www.mossberg.com/590-cruiser-50697.html"
    ),
  }),
  researched({
    id: "mossberg-590a1-7-shot",
    brand: "Mossberg",
    model: "590A1 7-Shot",
    family: "Mossberg 590",
    variant: "590A1, 7-shot, 18.5-inch barrel",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    capacity: "6+1",
    barrelLengthIn: 18.5,
    summary:
      "Heavy-walled military-pattern 590 with an 18.5-inch barrel and a six-round tube.",
    regulatory: SG,
    maker: MOSS(
      "590A1",
      "https://www.mossberg.com/firearms/shotguns/590-a1.html"
    ),
  }),
  researched({
    id: "mossberg-590a1-m-lok",
    brand: "Mossberg",
    model: "590A1 M-LOK",
    family: "Mossberg 590",
    variant: "590A1 M-LOK",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    summary: "590A1 variant with an M-LOK forend for mounting accessories.",
    regulatory: SG,
    maker: MOSS(
      "590A1 M-LOK",
      "https://www.mossberg.com/590a1-m-lok-50769.html"
    ),
  }),

  /* ---------------- Remington ---------------- */
  researched({
    id: "remington-870-tactical-magpul",
    brand: "Remington",
    model: "870 Tactical Magpul",
    family: "Remington 870",
    variant: "Tactical, Magpul furniture",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    capacity: "6+1",
    barrelLengthIn: 18.5,
    summary:
      "870 pump with an 18.5-inch barrel and Magpul stock and forend, set up for defensive use.",
    regulatory: SG,
    maker: REM(
      "Model 870 Tactical Magpul",
      "https://www.remarms.com/shotguns/tactical/model-870-tactical-magpul"
    ),
  }),
  researched({
    id: "remington-870-tactical-6-position-stock",
    brand: "Remington",
    model: "870 Tactical 6-Position Stock",
    family: "Remington 870",
    variant: "Tactical, 6-position stock",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    capacity: "6+1",
    barrelLengthIn: 18.5,
    summary:
      "870 tactical pump with an adjustable six-position stock and bead-sight 18.5-inch barrel.",
    regulatory: [...SG, "stock.folding-or-telescoping"],
    maker: REM(
      "Model 870 Tactical 6-Position Stock",
      "https://www.remarms.com/shotguns/tactical/model-870-tactical-6-position-stock"
    ),
  }),
  researched({
    id: "remington-870-synthetic-tactical-ghost-ring",
    brand: "Remington",
    model: "870 Synthetic Tactical Ghost Ring",
    family: "Remington 870",
    variant: "Synthetic Tactical, ghost-ring sights",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    capacity: "7",
    barrelLengthIn: 18.5,
    summary:
      "Synthetic-stocked 870 with ghost-ring sights and a factory two-shot extension, giving seven rounds in total.",
    regulatory: SG,
    maker: REM(
      "Model 870 Synthetic Tactical Ghost Ring",
      "https://www.remarms.com/shotguns/tactical/model-870-synthetic-tactical-ghost-ring"
    ),
  }),
  researched({
    id: "remington-870-sps-marine-magnum",
    brand: "Remington",
    model: "870 SPS Marine Magnum",
    family: "Remington 870",
    variant: "SPS Marine Magnum",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    capacity: "6",
    barrelLengthIn: 18.5,
    summary:
      "Corrosion-resistant 870 with a cylinder-choke 18.5-inch barrel, intended for marine and security use.",
    regulatory: SG,
    maker: REM(
      "Model 870 SPS Marine Magnum",
      "https://www.remarms.com/shotguns/pump-action/model-870/model-870-sps-marine-magnum"
    ),
  }),

  /* ---------------- Winchester ---------------- */
  researched({
    id: "winchester-sxp-black-shadow",
    brand: "Winchester",
    model: "SXP Black Shadow",
    family: "Winchester SXP",
    variant: "Black Shadow",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    summary:
      "Black synthetic SXP pump gun for field use, offered in 12 and 20 gauge with several barrel lengths.",
    regulatory: SG,
    maker: WIN(
      "SXP Black Shadow",
      "https://www.winchesterguns.com/products/shotguns/sxp/sxp-black-shadow.html"
    ),
  }),
  researched({
    id: "winchester-sxp-field",
    brand: "Winchester",
    model: "SXP Field",
    family: "Winchester SXP",
    variant: "Field",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    summary: "Walnut-and-blued field version of the SXP pump shotgun.",
    regulatory: SG,
    maker: WIN(
      "SXP Field",
      "https://www.winchesterguns.com/products/shotguns/sxp/sxp-field.html"
    ),
  }),
  researched({
    id: "winchester-sx4-field",
    brand: "Winchester",
    model: "SX4 Field",
    family: "Winchester SX4",
    variant: "Field",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, gas-operated",
    summary:
      "Field-grade SX4 semi-auto with 3-inch chambers, sold in 12 and 20 gauge with 26 and 28-inch barrels.",
    regulatory: SG,
    maker: WIN(
      "SX4 Field",
      "https://www.winchesterguns.com/products/shotguns/super-x4/sx4-field.html"
    ),
  }),

  /* ---------------- Browning ---------------- */
  researched({
    id: "browning-maxus-ii-wicked-wing",
    brand: "Browning",
    model: "Maxus II Wicked Wing",
    family: "Browning Maxus II",
    variant: "Wicked Wing",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, gas-operated",
    capacity: "4+1",
    summary:
      "Camouflaged waterfowl Maxus II with 3.5-inch chambers, offered with 26 and 28-inch barrels.",
    regulatory: SG,
    maker: BRN(
      "Maxus II Wicked Wing",
      "https://www.browning.com/products/firearms/shotguns/maxus-2/maxus-2-wicked-wing.html"
    ),
  }),
  researched({
    id: "browning-maxus-ii-stalker",
    brand: "Browning",
    model: "Maxus II Stalker",
    family: "Browning Maxus II",
    variant: "Stalker",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, gas-operated",
    barrelLengthIn: 26,
    summary:
      "Black synthetic Maxus II with a 3-inch chamber and 26-inch barrel.",
    regulatory: SG,
    maker: BRN(
      "Maxus II Stalker",
      "https://www.browning.com/products/firearms/shotguns/maxus-2/maxus-2-stalker.html"
    ),
  }),
  researched({
    id: "browning-maxus-ii-hunter",
    brand: "Browning",
    model: "Maxus II Hunter",
    family: "Browning Maxus II",
    variant: "Hunter",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, gas-operated",
    summary: "Walnut-stocked Maxus II field gun.",
    regulatory: SG,
    maker: BRN(
      "Maxus II Hunter",
      "https://www.browning.com/products/firearms/shotguns/maxus-2/maxus-2-hunter.html"
    ),
  }),
  researched({
    id: "browning-citori-725-feather",
    brand: "Browning",
    model: "Citori 725 Feather",
    family: "Browning Citori 725",
    variant: "Feather",
    type: "shotgun.break",
    caliber: "12 gauge",
    action: "Over/under, break-action",
    summary:
      "Lightweight 725 over/under for the field, offered in 12 and 20 gauge with 26 and 28-inch barrels.",
    regulatory: SG,
    maker: BRN(
      "Citori 725 Feather",
      "https://www.browning.com/products/firearms/shotguns/citori-725/citori-725-feather.html"
    ),
  }),

  /* ---------------- Stoeger ---------------- */
  researched({
    id: "stoeger-m3500",
    brand: "Stoeger",
    model: "M3500",
    family: "Stoeger M3500",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, inertia-driven",
    summary:
      "Budget 12-gauge semi-auto for 3.5-inch shells, sold with 24, 26 and 28-inch barrels.",
    regulatory: SG,
    maker: STO(
      "M3500 series",
      "https://stoegerindustries.com/shotguns/m3500-series"
    ),
  }),
  researched({
    id: "stoeger-p3000",
    brand: "Stoeger",
    model: "P3000",
    family: "Stoeger P3000",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    summary:
      "Value 12-gauge pump with 28-inch field barrels and 18.5-inch defense versions.",
    regulatory: SG,
    maker: STO(
      "P3000 series",
      "https://stoegerindustries.com/shotguns/p3000-series"
    ),
  }),
  researched({
    id: "stoeger-m3000",
    brand: "Stoeger",
    model: "M3000",
    family: "Stoeger M3000",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, inertia-driven",
    summary: "Stoeger's 12-gauge inertia semi-auto line for field and sport.",
    regulatory: SG,
    maker: STO(
      "M3000 series",
      "https://stoegerindustries.com/shotguns/m3000-series"
    ),
  }),
  researched({
    id: "stoeger-double-defense-over-under",
    brand: "Stoeger",
    model: "Double Defense Over/Under",
    family: "Stoeger Double Defense",
    variant: "Over/under",
    type: "shotgun.break",
    caliber: "12 gauge",
    action: "Over/under, break-action",
    barrelLengthIn: 20,
    summary:
      "Short-barreled over/under aimed at home defense, offered in 12 and 20 gauge with ported 20-inch barrels.",
    regulatory: SG,
    maker: STO(
      "Double Defense series",
      "https://stoegerindustries.com/shotguns/double-defense-series"
    ),
  }),
  researched({
    id: "stoeger-double-defense-side-by-side",
    brand: "Stoeger",
    model: "Double Defense Side-by-Side",
    family: "Stoeger Double Defense",
    variant: "Side-by-side",
    type: "shotgun.break",
    caliber: "12 gauge",
    action: "Side-by-side, break-action",
    barrelLengthIn: 20,
    summary:
      "12-gauge side-by-side with ported 20-inch barrels for defensive use.",
    regulatory: SG,
    maker: STO(
      "Double Defense side-by-side shotguns",
      "https://stoegerindustries.com/shotguns/double-defense-side-by-side-shotguns"
    ),
  }),
  researched({
    id: "stoeger-coach-gun",
    brand: "Stoeger",
    model: "Coach Gun",
    family: "Stoeger Coach Gun",
    type: "shotgun.break",
    caliber: "12 gauge",
    action: "Side-by-side, break-action",
    barrelLengthIn: 20,
    summary:
      "Short-barreled traditional coach gun offered in 12, 20 and .410 bore with 20-inch barrels.",
    regulatory: SG,
    maker: STO(
      "Coach Gun series",
      "https://stoegerindustries.com/shotguns/coach-gun-series"
    ),
  }),

  /* ---------------- Beretta ---------------- */
  researched({
    id: "beretta-1301-tactical",
    brand: "Beretta",
    model: "1301 Tactical",
    family: "Beretta 1301",
    variant: "Tactical",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, gas-operated",
    summary:
      "Compact semi-auto built for home defense and duty use, with a barrel around 18.5 inches.",
    regulatory: SG,
    maker: {
      publisher: "Beretta",
      retailerId: "beretta",
      url: "https://www.beretta.com/en-us/beretta-1301-tactical/",
      title: "Beretta 1301 Tactical",
    },
  }),

  /* ---------------- AK pattern ---------------- */
  researched({
    id: "zastava-zpap-m90-zr90556qr",
    brand: "Zastava Arms",
    model: "ZPAP M90 ZR90556QR",
    family: "Zastava ZPAP M90",
    variant: "ZR90556QR",
    type: "rifle.ak",
    caliber: "5.56x45mm NATO",
    action: "Semi-automatic, gas piston",
    barrelLengthIn: 18.25,
    summary:
      "5.56 mm AK-pattern semi-auto rifle from Zastava's ZPAP M90 series.",
    regulatory: [...RIFLE, "firearm.semi-auto-rifle"],
    maker: {
      publisher: "Zastava Arms USA",
      retailerId: "zastava-arms-usa",
      url: "https://zastavaarmsusa.com/product/zpapm90-zr90556qr-semi-automatic-rifle/",
      title: "ZPAPM90 ZR90556QR semi-automatic rifle",
    },
  }),
  researched({
    id: "zastava-zpap-m90-zr90556sr",
    brand: "Zastava Arms",
    model: "ZPAP M90 ZR90556SR",
    family: "Zastava ZPAP M90",
    variant: "ZR90556SR",
    type: "rifle.ak",
    caliber: "5.56x45mm NATO",
    action: "Semi-automatic, gas piston",
    barrelLengthIn: 18.25,
    summary:
      "Second ZPAP M90 5.56 mm configuration, with a different furniture set.",
    regulatory: [...RIFLE, "firearm.semi-auto-rifle"],
    maker: {
      publisher: "Zastava Arms USA",
      retailerId: "zastava-arms-usa",
      url: "https://zastavaarmsusa.com/product/zpapm90-zr90556sr-semi-automatic-rifle/",
      title: "ZPAPM90 ZR90556SR semi-automatic rifle",
    },
  }),
  researched({
    id: "zastava-zpap-m92",
    brand: "Zastava Arms",
    model: "ZPAP M92",
    family: "Zastava ZPAP M92",
    type: "handgun.large",
    caliber: "7.62x39mm",
    action: "Semi-automatic, gas piston",
    barrelLengthIn: 10,
    summary: "Short-barreled pistol version of the M70 platform in 7.62x39mm.",
    regulatory: HG,
    other: {
      url: "https://zastavaarmsusa.com/wp-content/uploads/2019/06/ZPAP92-ZPAP85-manuals-ZA-USA.pdf",
      publisher: "Zastava Arms USA",
      kind: "other",
      title: "Owner's manual, ZPAP92 and ZPAP85",
    },
  }),
  researched({
    id: "arsenal-sam7sf",
    brand: "Arsenal",
    model: "SAM7SF",
    family: "Arsenal SAM7",
    variant: "SAM7SF",
    type: "rifle.ak",
    caliber: "7.62x39mm",
    action: "Semi-automatic, gas piston",
    capacity: "10",
    barrelLengthIn: 16.3,
    summary:
      "Milled-receiver Bulgarian-made AK variant with side optics rail, listed with a 16.3-inch barrel.",
    regulatory: [...RIFLE, "firearm.semi-auto-rifle"],
    other: {
      url: "https://grabagun.com/arsenal-sam7sf-7-62-x-39-16-3-barrel-10-rounds.html",
      publisher: "GrabAGun",
      kind: "retailer",
      title: 'Arsenal SAM7SF 7.62x39 16.3" barrel 10 rounds',
    },
  }),
  researched({
    id: "century-arms-mini-draco",
    brand: "Century Arms",
    model: "Mini Draco",
    family: "Century Arms Draco",
    variant: "Mini Draco",
    type: "handgun.large",
    caliber: "7.62x39mm",
    action: "Semi-automatic, gas piston",
    capacity: "30",
    barrelLengthIn: 7.75,
    weightOz: 90.4,
    summary: "Compact AK-pattern pistol with a 7.75-inch barrel.",
    regulatory: HG,
    other: {
      url: "https://www.scribd.com/document/520673210/2020-Century-Catalog",
      publisher: "Century Arms",
      kind: "other",
      title: "2020 Century catalog",
    },
  }),
  researched({
    id: "century-arms-micro-draco",
    brand: "Century Arms",
    model: "Micro Draco",
    family: "Century Arms Draco",
    variant: "Micro Draco",
    type: "handgun.large",
    caliber: "7.62x39mm",
    action: "Semi-automatic, gas piston",
    capacity: "30",
    barrelLengthIn: 6.25,
    weightOz: 77.6,
    summary: "The smallest Draco AK pistol, with a 6.25-inch barrel.",
    regulatory: HG,
    other: {
      url: "https://www.scribd.com/document/520673210/2020-Century-Catalog",
      publisher: "Century Arms",
      kind: "other",
      title: "2020 Century catalog",
    },
  }),

  researched({
    id: "benelli-m4-tactical",
    brand: "Benelli",
    model: "M4 Tactical",
    family: "Benelli M4",
    variant: "Tactical",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, gas-operated",
    capacity: "5+1",
    barrelLengthIn: 18.5,
    summary:
      "The standard civilian M4 combat-style semi-auto shotgun, listed with an 18.5-inch barrel and a five-round magazine plus one in the chamber.",
    regulatory: SG,
    other: {
      url: "https://gunsamerica.com/Benelli-m4-tactical",
      publisher: "GunsAmerica",
      kind: "other",
      title: "Benelli M4 Tactical",
    },
  }),
  researched({
    id: "benelli-m2-tactical",
    brand: "Benelli",
    model: "M2 Tactical",
    family: "Benelli M2",
    variant: "Tactical",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, inertia-driven",
    barrelLengthIn: 18.5,
    summary:
      "Defense-oriented version of the M2 inertia semi-auto with an 18.5-inch barrel and a five-round magazine.",
    regulatory: SG,
    other: {
      url: "https://www.pewpewtactical.com/products/benelli-m2-tactical",
      publisher: "Pew Pew Tactical",
      kind: "other",
      title: "Benelli M2 Tactical",
    },
  }),
  researched({
    id: "benelli-m2-field",
    brand: "Benelli",
    model: "M2 Field",
    family: "Benelli M2",
    variant: "Field",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, inertia-driven",
    summary:
      "Field-grade M2 sold in 12 gauge with 24, 26 and 28-inch barrels, with a 20 gauge version also offered.",
    regulatory: SG,
    other: {
      url: "https://www.topgunsupply.com/benelli.html",
      publisher: "Top Gun Supply",
      kind: "other",
      title: "Benelli shotguns",
    },
  }),
  researched({
    id: "benelli-montefeltro",
    brand: "Benelli",
    model: "Montefeltro",
    family: "Benelli Montefeltro",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, inertia-driven",
    capacity: "4+1",
    summary:
      "Lightweight inertia-driven sporting semi-auto, listed in 12 gauge with 26 or 28-inch barrels and a four-round capacity; a 20 gauge version exists.",
    regulatory: SG,
    other: {
      url: "https://www.topgunsupply.com/benelli.html",
      publisher: "Top Gun Supply",
      kind: "other",
      title: "Benelli shotguns",
    },
  }),
  researched({
    id: "benelli-nova-pump-compact-20",
    brand: "Benelli",
    model: "Nova Pump Compact",
    family: "Benelli Nova",
    variant: "Compact, 20 gauge",
    type: "shotgun.pump",
    caliber: "20 gauge",
    action: "Pump-action",
    capacity: "4+1",
    barrelLengthIn: 24,
    summary:
      "Youth-sized 20 gauge Nova pump listed with a 24-inch barrel and a four-round magazine.",
    regulatory: SG,
    other: {
      url: "https://www.topgunsupply.com/benelli.html",
      publisher: "Top Gun Supply",
      kind: "other",
      title: "Benelli shotguns",
    },
  }),
  researched({
    id: "beretta-a300-ultima",
    brand: "Beretta",
    model: "A300 Ultima",
    family: "Beretta A300",
    variant: "Ultima",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, gas-operated",
    capacity: "3+1",
    barrelLengthIn: 28,
    summary:
      "Beretta's lower-priced gas semi-auto field shotgun, tested in 12 gauge with a 28-inch barrel and 3-inch chamber; a 20 gauge version is also made.",
    regulatory: SG,
    other: {
      url: "https://www.fieldandstream.com/guns/beretta-a300-ultima-shotgun-review/",
      publisher: "Field & Stream",
      kind: "other",
      title: "Beretta A300 Ultima review",
    },
  }),
  researched({
    id: "beretta-a400-xtreme-plus",
    brand: "Beretta",
    model: "A400 Xtreme Plus",
    family: "Beretta A400",
    variant: "Xtreme Plus",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, gas-operated",
    capacity: "3+1",
    summary:
      "High-end gas semi-auto with a 3.5-inch chamber, offered with 26, 28 and 30-inch barrels.",
    regulatory: SG,
    other: {
      url: "https://www.outdoorlife.com/gear/beretta-a400-xtreme-plus-review/",
      publisher: "Outdoor Life",
      kind: "other",
      title: "Beretta A400 Xtreme Plus review",
    },
  }),
  researched({
    id: "beretta-686-silver-pigeon-i",
    brand: "Beretta",
    model: "686 Silver Pigeon I",
    family: "Beretta 686",
    variant: "Silver Pigeon I",
    type: "shotgun.break",
    caliber: "12 gauge",
    action: "Break-action over/under",
    capacity: "2",
    summary:
      "Entry-level grade of Beretta's 686 over/under field gun, listed in 12 gauge with 28 to 30-inch barrels; 28 gauge and .410 versions also appear in the catalog.",
    regulatory: SG,
    other: {
      url: "https://archive.org/download/beretta-gun-catalog-2023/Beretta%20Gun%20Catalog%202023.pdf",
      publisher: "Beretta",
      kind: "other",
      title: "Beretta Gun Catalog 2023",
    },
  }),
  researched({
    id: "mossberg-500-persuader",
    brand: "Mossberg",
    model: "500 Persuader",
    family: "Mossberg 500",
    variant: "Persuader",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    barrelLengthIn: 18.5,
    summary:
      "Home-defense version of the 500 pump with an 18.5-inch cylinder-bore barrel.",
    regulatory: SG,
    other: {
      url: "https://www.sportsmans.com/shooting-gear-gun-supplies/shotguns/mossberg-500-tactical-persuader-matte-12-gauge-3in-pump-shotgun-185in/p/1790282",
      publisher: "Sportsman's Warehouse",
      kind: "retailer",
      title: "Mossberg 500 Tactical Persuader 12 gauge",
    },
  }),
  researched({
    id: "mossberg-590s",
    brand: "Mossberg",
    model: "590S",
    family: "Mossberg 590",
    variant: "590S",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    summary:
      "Tactical pump line from Mossberg with an 18.5 or 20-inch barrel and a dual-feed system that lets shorter shells raise total capacity.",
    regulatory: SG,
    maker: {
      publisher: "Mossberg",
      retailerId: "mossberg",
      url: "https://www.mossberg.com/introducing-the-590s-pump-action-series/",
      title: "Introducing the 590S pump-action series",
    },
  }),
  researched({
    id: "mossberg-940-pro-tactical",
    brand: "Mossberg",
    model: "940 Pro Tactical",
    family: "Mossberg 940 Pro",
    variant: "Tactical",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, gas-operated",
    barrelLengthIn: 18.5,
    summary:
      "Defense and competition oriented 940 Pro semi-auto with an 18.5-inch barrel and an adjustable length of pull.",
    regulatory: SG,
    other: {
      url: "https://www.outdoorlife.com/guns/mossberg-940-pro-tactical-review/",
      publisher: "Outdoor Life",
      kind: "other",
      title: "Mossberg 940 Pro Tactical review",
    },
  }),
  researched({
    id: "mossberg-940-jm-pro",
    brand: "Mossberg",
    model: "940 JM Pro",
    family: "Mossberg 940 Pro",
    variant: "JM Pro",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, gas-operated",
    barrelLengthIn: 24,
    summary:
      "Competition-oriented 940 developed with Jerry Miculek, launched with 24-inch barrels.",
    regulatory: SG,
    other: {
      url: "https://www.americanrifleman.org/articles/2020/1/9/range-review-mossberg-940-jm-pro",
      publisher: "American Rifleman",
      kind: "other",
      title: "Range Review: Mossberg 940 JM Pro",
    },
  }),
  researched({
    id: "remington-870-fieldmaster",
    brand: "Remington",
    model: "870 Fieldmaster",
    family: "Remington 870",
    variant: "Fieldmaster",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    capacity: "4+1",
    summary:
      "Value-priced field 870 listed with a four-round tube, offered in several barrel lengths and in 12 and 20 gauge.",
    regulatory: SG,
    maker: {
      publisher: "Remington",
      retailerId: "remington",
      url: "https://www.remarms.com/shotguns/pump-action/model-870/model-870-fieldmaster",
      title: "Model 870 Fieldmaster",
    },
  }),
  researched({
    id: "remington-870-wingmaster",
    brand: "Remington",
    model: "870 Wingmaster",
    family: "Remington 870",
    variant: "Wingmaster",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    capacity: "4+1",
    barrelLengthIn: 26,
    summary:
      "Walnut-and-blued steel 870 pump, shown here as a 26-inch 3-inch-chamber 12 gauge.",
    regulatory: SG,
    other: {
      url: "https://www.sportsmans.com/shooting-gear-gun-supplies/shotguns/remington-870-wingmaster-blued-12-gauge-3in-pump-action-shotgun-26in/p/1707754",
      publisher: "Sportsman's Warehouse",
      kind: "retailer",
      title: "Remington 870 Wingmaster 12 gauge 26in",
    },
  }),
  researched({
    id: "browning-a5",
    brand: "Browning",
    model: "A5",
    family: "Browning A5",
    type: "shotgun.semi",
    caliber: "12 gauge",
    action: "Semi-automatic, recoil-operated",
    capacity: "4",
    summary:
      "Modern version of the Auto-5 style humpback semi-auto, with a four-shell magazine for 2.75-inch shells; a lighter 20 gauge exists.",
    regulatory: SG,
    maker: {
      publisher: "Browning",
      retailerId: "browning",
      url: "https://www.browning.com/products/firearms/shotguns/a5/a5-hunter.html",
      title: "A5 Hunter",
    },
  }),
  researched({
    id: "browning-citori-cxs",
    brand: "Browning",
    model: "Citori CXS",
    family: "Browning Citori",
    variant: "CXS",
    type: "shotgun.break",
    caliber: "12 gauge",
    action: "Break-action over/under",
    capacity: "2",
    summary:
      "Citori field/clays over/under offered with 28, 30 and 32-inch 12 gauge barrels and in 20 gauge.",
    regulatory: SG,
    maker: {
      publisher: "Browning",
      retailerId: "browning",
      url: "https://www.browning.com/products/firearms/shotguns/citori/citori-cxs-white.html",
      title: "Citori CXS White",
    },
  }),
  researched({
    id: "browning-citori-hunter",
    brand: "Browning",
    model: "Citori Hunter",
    family: "Browning Citori",
    variant: "Hunter",
    type: "shotgun.break",
    caliber: "12 gauge",
    action: "Break-action over/under",
    capacity: "2",
    summary:
      "Grade I boxlock Citori with two-shot capacity, made in 12, 20, 28 gauge and .410.",
    regulatory: SG,
    other: {
      url: "https://www.outdoorlife.com/guns/browning-citori/",
      publisher: "Outdoor Life",
      kind: "other",
      title: "Browning Citori",
    },
  }),
  researched({
    id: "zastava-zpap-m70",
    brand: "Zastava Arms",
    model: "ZPAP M70",
    family: "Zastava ZPAP M70",
    type: "rifle.ak",
    caliber: "7.62x39mm",
    action: "Semi-automatic, gas piston",
    capacity: "30+1",
    barrelLengthIn: 16.3,
    summary:
      "Zastava's AK-pattern 7.62x39 rifle, listed with a 16.3-inch barrel and 30-round magazine; several furniture configurations are sold.",
    regulatory: [...RIFLE, "firearm.semi-auto-rifle"],
    other: {
      url: "https://www.brownells.com/guns/rifles/semi-auto-rifles/zpapm70-ak-7.62x39-fixed-stock-16.3/",
      publisher: "Brownells",
      kind: "retailer",
      title: "ZPAPM70 AK 7.62x39 fixed stock 16.3",
    },
  }),
];

const PUMP: TypeId = "shotgun.pump";
const SEMI: TypeId = "shotgun.semi";
const BRK: TypeId = "shotgun.break";
const AK: TypeId = "rifle.ak";

const LISTED: FirearmIn[] = [
  /* Benelli */
  listed(
    "Benelli",
    "M4 Tactical Pistol Grip",
    "Benelli M4",
    SEMI,
    "Tactical, pistol grip"
  ),
  listed("Benelli", "M3", "Benelli M3", SEMI),
  listed("Benelli", "Ethos", "Benelli Ethos", SEMI),
  listed("Benelli", "Ethos Cordoba", "Benelli Ethos", SEMI, "Cordoba"),
  listed("Benelli", "828U", "Benelli 828U", BRK),
  listed("Benelli", "Vinci", "Benelli Vinci", SEMI),
  listed("Benelli", "Lupo", "Benelli Lupo", "rifle.bolt"),
  listed("Benelli", "R1", "Benelli R1", "rifle.classic"),
  /* Beretta */
  listed("Beretta", "1301 Competition", "Beretta 1301", SEMI, "Competition"),
  listed("Beretta", "A400 Xcel", "Beretta A400", SEMI, "Xcel"),
  listed("Beretta", "A400 Upland", "Beretta A400", SEMI, "Upland"),
  listed("Beretta", "687", "Beretta 687", BRK),
  listed("Beretta", "694", "Beretta 694", BRK),
  listed("Beretta", "DT11", "Beretta DT11", BRK),
  listed("Beretta", "Ultraleggero", "Beretta Ultraleggero", BRK),
  /* Mossberg */
  listed("Mossberg", "500 Tactical", "Mossberg 500", PUMP, "Tactical"),
  listed("Mossberg", "500 Cruiser", "Mossberg 500", PUMP, "Cruiser"),
  listed("Mossberg", "590 Retrograde", "Mossberg 590", PUMP, "Retrograde"),
  listed("Mossberg", "835 Ulti-Mag", "Mossberg 835", PUMP),
  listed("Mossberg", "Maverick 88", "Maverick 88", PUMP),
  listed("Mossberg", "930", "Mossberg 930", SEMI),
  listed("Mossberg", "940 Pro Field", "Mossberg 940 Pro", SEMI, "Field"),
  listed(
    "Mossberg",
    "940 Pro Waterfowl",
    "Mossberg 940 Pro",
    SEMI,
    "Waterfowl"
  ),
  listed("Mossberg", "SA-20", "Mossberg SA-20", SEMI),
  listed(
    "Mossberg",
    "Silver Reserve",
    "Mossberg Reserve",
    BRK,
    "Silver Reserve"
  ),
  listed("Mossberg", "Gold Reserve", "Mossberg Reserve", BRK, "Gold Reserve"),
  /* Remington */
  listed("Remington", "870 Express", "Remington 870", PUMP, "Express"),
  listed(
    "Remington",
    "870 Synthetic Tactical 7-Round",
    "Remington 870",
    PUMP,
    "Synthetic Tactical, 7-round"
  ),
  listed("Remington", "870 SPS Turkey", "Remington 870", PUMP, "SPS Turkey"),
  listed(
    "Remington",
    "870 SPS Superslug",
    "Remington 870",
    PUMP,
    "SPS Superslug"
  ),
  listed(
    "Remington",
    "870 SPS Super Magnum Waterfowl",
    "Remington 870",
    PUMP,
    "SPS Super Magnum Waterfowl"
  ),
  listed("Remington", "V3 Field Sport", "Remington V3", SEMI, "Field Sport"),
  listed("Remington", "Versa Max", "Remington Versa Max", SEMI),
  listed("Remington", "1100", "Remington 1100", SEMI),
  listed("Remington", "11-87", "Remington 11-87", SEMI),
  /* Browning */
  listed("Browning", "Maxus II Camo", "Browning Maxus II", SEMI, "Camo"),
  listed(
    "Browning",
    "Maxus II Ultimate",
    "Browning Maxus II",
    SEMI,
    "Ultimate"
  ),
  listed("Browning", "Silver", "Browning Silver", SEMI),
  listed("Browning", "Gold", "Browning Gold", SEMI),
  listed("Browning", "BPS", "Browning BPS", PUMP),
  listed(
    "Browning",
    "Citori 725 Sporting",
    "Browning Citori 725",
    BRK,
    "Sporting"
  ),
  listed(
    "Browning",
    "Citori White Lightning",
    "Browning Citori",
    BRK,
    "White Lightning"
  ),
  listed("Browning", "Cynergy", "Browning Cynergy", BRK),
  /* Winchester */
  listed("Winchester", "SX4 Compact", "Winchester SX4", SEMI, "Compact"),
  listed(
    "Winchester",
    "SX4 Field Compact",
    "Winchester SX4",
    SEMI,
    "Field Compact"
  ),
  /* Others */
  listed("Franchi", "Affinity 3", "Franchi Affinity", SEMI, "Affinity 3"),
  listed("Franchi", "Instinct", "Franchi Instinct", BRK),
  listed("Stoeger", "Condor", "Stoeger Condor", BRK),
  listed("Stoeger", "Condor Compact", "Stoeger Condor", BRK, "Compact"),
  listed("Tristar", "Viper G2", "Tristar Viper G2", SEMI),
  listed("Tristar", "Raptor", "Tristar Raptor", SEMI),
  listed("Tristar", "Bristol", "Tristar Bristol", BRK),
  listed("CZ-USA", "All-Terrain", "CZ Over/Under", BRK, "All-Terrain"),
  listed("CZ-USA", "Bobwhite G2", "CZ Bobwhite", BRK, "Bobwhite G2"),
  listed("CZ-USA", "Redhead Premier", "CZ Redhead", BRK, "Premier"),
  listed("CZ-USA", "Drake", "CZ Drake", BRK),
  listed("CZ-USA", "1012", "CZ 1012", SEMI),
  listed("CZ-USA", "712", "CZ 712", SEMI),
  listed("Weatherby", "Element", "Weatherby Element", BRK),
  listed("Weatherby", "Orion", "Weatherby Orion", BRK),
  listed("Weatherby", "SA-08", "Weatherby SA-08", SEMI),
  listed("Savage", "Stevens 320", "Stevens 320", PUMP),
  listed("Savage", "Stevens 301", "Stevens 301", BRK),
  listed("Savage", "Stevens 555", "Stevens 555", BRK),
  listed("Savage", "Renegauge", "Savage Renegauge", SEMI),
  listed("Ithaca", "Model 37", "Ithaca 37", PUMP),
  listed("Rock Island Armory", "VR80", "Rock Island VR", SEMI, "VR80"),
  listed("Rock Island Armory", "VR60", "Rock Island VR", SEMI, "VR60"),
  listed("Fabarm", "L4S", "Fabarm L4S", SEMI),
  listed("Caesar Guerini", "Summit", "Caesar Guerini Summit", BRK),
  listed("Blaser", "F3", "Blaser F3", BRK),
  listed("Krieghoff", "K-80", "Krieghoff K-80", BRK),
  listed("Perazzi", "MX8", "Perazzi MX8", BRK),
  /* AK pattern */
  listed(
    "Zastava Arms",
    "ZPAP M70 ZR7762QR",
    "Zastava ZPAP M70",
    AK,
    "ZR7762QR"
  ),
  listed(
    "Zastava Arms",
    "ZPAP M70 ZR7762MLB",
    "Zastava ZPAP M70",
    AK,
    "ZR7762MLB"
  ),
  listed("Zastava Arms", "ZPAP85", "Zastava ZPAP85", "handgun.large"),
  listed("Kalashnikov USA", "KR-104", "Kalashnikov USA KR-10x", AK, "KR-104"),
  listed("Kalashnikov USA", "KP-9", "Kalashnikov USA KP-9", "rifle.pcc"),
  listed("Arsenal", "SLR-107", "Arsenal SLR-10x", AK, "SLR-107"),
  listed("Arsenal", "SAM5", "Arsenal SAM5", AK),
  listed("Century Arms", "VSKA", "Century Arms VSKA", AK),
  listed("Century Arms", "BFT47", "Century Arms BFT47", AK),
  listed("Palmetto State Armory", "PSAK-47 GF5", "PSA PSAK-47", AK, "GF5"),
  listed("Palmetto State Armory", "AK-103", "PSA AK-103", AK),
  listed("Palmetto State Armory", "AK-74", "PSA AK-74", AK),
  listed("Palmetto State Armory", "AK-V", "PSA AK-V", "rifle.pcc"),
  listed("Riley Defense", "RAK-47", "Riley Defense RAK-47", AK),
  listed("FB Radom", "Beryl", "FB Radom Beryl", "rifle.modern"),
  /* Other patterns */
  listed("PTR Industries", "PTR 91", "PTR 91", "rifle.modern"),
  listed("PTR Industries", "PTR 9CT", "PTR 9CT", "rifle.pcc"),
  listed("Century Arms", "AP5", "Century Arms AP5", "handgun.large"),
  listed("B&T", "APC9", "B&T APC9", "rifle.pcc"),
  listed("B&T", "GHM9", "B&T GHM9", "rifle.pcc"),
  listed("CMMG", "Banshee", "CMMG Banshee", "handgun.large"),
  listed("CMMG", "Resolute", "CMMG Resolute", "rifle.ar"),
  listed(
    "Grand Power",
    "Stribog SP9A1",
    "Grand Power Stribog",
    "handgun.large",
    "SP9A1"
  ),
];

/** Shotgun makers and AK-pattern rifle makers. */
export const FIREARMS_SHOTGUN_AK_MAKERS: z.input<typeof Firearm>[] = [
  ...RESEARCHED,
  ...LISTED,
];
