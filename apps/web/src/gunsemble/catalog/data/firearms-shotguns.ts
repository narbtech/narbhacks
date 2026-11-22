import type { z } from "zod";
import type { Firearm } from "../../contracts";

const TODAY = "2026-11-22";

const src = (url: string, publisher: string, title: string) => ({
  url,
  publisher,
  kind: "manufacturer" as const,
  title,
  retrievedAt: TODAY,
});

const mfrListing = (retailerId: string, url: string, title: string) => ({
  retailerId,
  kind: "manufacturer-page" as const,
  url,
  title,
  foundBy: "firearms",
  checkedAt: TODAY,
});

const MOSS = "O.F. Mossberg & Sons";
const REM = "Remington Arms";
const BEN = "Benelli USA";
const WIN = "Winchester Repeating Arms";
const BER = "Beretta USA";
const STO = "Stoeger Industries";

const u590 = "https://mossberg.com/product/590a1-9-shot-51663";
const u500 =
  "https://www.mossberg.com/500-hunting-all-purpose-field-50120.html";
const uMav = "https://www.mossberg.com/maverick-88-security-31023.html";
const u870t =
  "https://www.remarms.com/shotguns/tactical/model-870-synthetic-tactical-7-round";
const u870f =
  "https://www.remarms.com/shotguns/pump-action/model-870/model-870-fieldmaster-synthetic";
const uNova =
  "https://www.benelliusa.com/shotguns/nova-tactical-pump-action-shotguns";
const uSxp =
  "https://www.winchesterguns.com/products/shotguns/sxp/sxp-defender.html";
const uM4 =
  "https://www.benelliusa.com/shotguns/m4-tactical-semi-auto-shotguns";
const u1301 =
  "https://www.beretta.com/en-us/product/1301-tactical-mod--2-black-syn-pistol-grip-FA0119";
const uA300 =
  "https://dam.beretta.com/content/dam/beretta-usa/user-manuals/Beretta%20USA%20A300%20User%20Manual_UQAN3953_rev%200%20(Web).pdf";
const uA300fam =
  "https://www.beretta.com/en-us/firearms/by-gun-family/a300-family";
const u940 = "https://www.mossberg.com/940-pro-tactical-spx-85162.html";
const uM3000 = "https://stoegerindustries.com/shotguns/m3000-tactical-shotgun";
const uSx4 =
  "https://www.winchesterguns.com/products/shotguns/super-x4/sx4.html";
const uM2 = "https://www.benelliusa.com/shotguns/m2-tactical-shotguns?eid=136";

/** Pump-action and semi-automatic shotguns. */
export const FIREARMS_SHOTGUNS: z.input<typeof Firearm>[] = [
  /* ---------------------------- pump-action ---------------------------- */
  {
    id: "mossberg-590a1-9-shot",
    brand: "Mossberg",
    model: "590A1 9-Shot",
    family: "Mossberg 590",
    variant: "590A1, 9-shot",
    type: "shotgun.pump",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Pump-action",
    capacity: "8+1",
    barrelLengthIn: 20,
    summary:
      "A heavy-walled 20-inch pump built to a duty-gun specification, with a Parkerized finish and a bayonet lug. Its extended magazine tube gives the largest capacity in the 590 family.",
    regulatory: ["firearm.shotgun"],
    sources: [src(u590, MOSS, "590A1 9-Shot")],
    listings: [mfrListing("mossberg", u590, "Mossberg 590A1 9-Shot")],
    lastVerified: TODAY,
  },
  {
    id: "mossberg-500-all-purpose-field",
    brand: "Mossberg",
    model: "500 Hunting All Purpose Field",
    family: "Mossberg 500",
    variant: "Hunting All Purpose Field",
    type: "shotgun.pump",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Pump-action",
    capacity: "5+1",
    barrelLengthIn: 28,
    msrpUsd: 556,
    summary:
      "A traditional vent-rib field pump with a fixed wood stock and dual bead sights, aimed at bird hunting and clay games.",
    regulatory: ["firearm.shotgun"],
    sources: [src(u500, MOSS, "500 Hunting All Purpose Field")],
    listings: [
      mfrListing("mossberg", u500, "Mossberg 500 Hunting All Purpose Field"),
    ],
    lastVerified: TODAY,
  },
  {
    id: "maverick-88-security-18-5",
    brand: "Maverick",
    model: "88 Security",
    family: "Maverick 88",
    variant: "Security",
    type: "shotgun.pump",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Pump-action",
    capacity: "5+1",
    barrelLengthIn: 18.5,
    weightOz: 100,
    msrpUsd: 290,
    summary:
      "An inexpensive home-defense pump with an 18.5-inch cylinder-bore barrel, black synthetic stock and bead sight.",
    regulatory: ["firearm.shotgun"],
    sources: [src(uMav, MOSS, "Maverick 88 Security 31023")],
    listings: [mfrListing("mossberg", uMav, "Maverick 88 Security")],
    lastVerified: TODAY,
  },
  {
    id: "remington-870-synthetic-tactical",
    brand: "Remington",
    model: "870 Synthetic Tactical",
    family: "Remington 870",
    variant: "Synthetic Tactical",
    type: "shotgun.pump",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Pump-action",
    barrelLengthIn: 18.5,
    weightOz: 120,
    summary:
      "A defensive-configuration 870 with an 18.5-inch cylinder-choke barrel and synthetic furniture. Remington's page is inconsistent on magazine capacity, so none is recorded here.",
    regulatory: ["firearm.shotgun"],
    sources: [src(u870t, REM, "Model 870 Synthetic Tactical 7-Round")],
    listings: [
      mfrListing("remington", u870t, "Remington 870 Synthetic Tactical"),
    ],
    lastVerified: TODAY,
  },
  {
    id: "remington-870-fieldmaster-synthetic",
    brand: "Remington",
    model: "870 Fieldmaster Synthetic",
    family: "Remington 870",
    variant: "Fieldmaster Synthetic",
    type: "shotgun.pump",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Pump-action",
    summary:
      "A value-oriented 870 field gun with a vent-rib barrel, Rem Choke tubes and synthetic stock. It is sold in several barrel lengths and chamberings, so only shared facts are recorded.",
    regulatory: ["firearm.shotgun"],
    sources: [src(u870f, REM, "Model 870 Fieldmaster Synthetic")],
    listings: [
      mfrListing("remington", u870f, "Remington 870 Fieldmaster Synthetic"),
    ],
    lastVerified: TODAY,
  },
  {
    id: "benelli-nova-tactical",
    brand: "Benelli",
    model: "Nova Tactical",
    family: "Benelli Nova",
    variant: "Tactical",
    type: "shotgun.pump",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Pump-action",
    barrelLengthIn: 18.5,
    weightOz: 115.2,
    summary:
      "A polymer-stocked defensive pump with an 18.5-inch barrel, offered with ghost-ring or open rifle sights depending on version.",
    regulatory: ["firearm.shotgun"],
    sources: [src(uNova, BEN, "Nova Tactical Pump-Action Shotguns")],
    listings: [mfrListing("benelli", uNova, "Benelli Nova Tactical")],
    lastVerified: TODAY,
  },
  {
    id: "winchester-sxp-defender",
    brand: "Winchester",
    model: "SXP Defender",
    family: "Winchester SXP",
    variant: "Defender",
    type: "shotgun.pump",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Pump-action",
    capacity: "5+1",
    barrelLengthIn: 18,
    weightOz: 104,
    summary:
      "A rotary-bolt pump with an 18-inch cylinder-choke barrel and composite stock, marketed for home defense.",
    regulatory: ["firearm.shotgun"],
    sources: [src(uSxp, WIN, "SXP Defender")],
    listings: [mfrListing("winchester", uSxp, "Winchester SXP Defender")],
    lastVerified: TODAY,
  },

  /* ------------------------- semi-automatic ---------------------------- */
  {
    id: "benelli-m4-tactical",
    brand: "Benelli",
    model: "M4 Tactical",
    family: "Benelli M4",
    variant: "Tactical",
    type: "shotgun.semi",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Semi-automatic",
    capacity: "5+1",
    barrelLengthIn: 18.5,
    weightOz: 124.8,
    summary:
      "Benelli's service-style semi-auto with an 18.5-inch barrel, ghost-ring sights and a tactical stock.",
    regulatory: ["firearm.shotgun"],
    sources: [src(uM4, BEN, "M4 Tactical Semi-Auto Shotguns")],
    listings: [mfrListing("benelli", uM4, "Benelli M4 Tactical")],
    lastVerified: TODAY,
  },
  {
    id: "beretta-1301-tactical-mod-2",
    brand: "Beretta",
    model: "1301 Tactical Mod. 2",
    family: "Beretta 1301",
    generation: "Mod. 2",
    variant: "Tactical",
    type: "shotgun.semi",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Gas-operated semi-automatic",
    capacity: "7+1",
    msrpUsd: 1899,
    summary:
      "A gas-operated defensive semi-auto with a semi-flat tactical trigger, a Pro-Lifter loading aid and an M-LOK forend. The listed price is a starting price.",
    interfaces: {
      handguard: [
        {
          standard: "mlok",
          source: src(
            u1301,
            BER,
            "1301 Tactical Mod. 2 Black Synthetic Pistol Grip"
          ),
          note: "Forend has three sections of M-LOK.",
        },
      ],
    },
    regulatory: ["firearm.shotgun"],
    sources: [
      src(u1301, BER, "1301 Tactical Mod. 2 Black Synthetic Pistol Grip"),
    ],
    listings: [mfrListing("beretta", u1301, "Beretta 1301 Tactical Mod. 2")],
    lastVerified: TODAY,
  },
  {
    id: "beretta-a300-ultima-patrol",
    brand: "Beretta",
    model: "A300 Ultima Patrol",
    family: "Beretta A300",
    variant: "Ultima Patrol",
    type: "shotgun.semi",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Semi-automatic",
    capacity: "7+1",
    summary:
      "A defense-oriented A300 with a ghost-ring rear sight, an optics rail and an M-LOK forend. Beretta's manual says it is not recommended for hunting.",
    interfaces: {
      optic: [
        {
          standard: "picatinny",
          source: src(uA300, BER, "A300 User Manual"),
          note: "Seven-slot 1913 rail.",
        },
      ],
      handguard: [
        {
          standard: "mlok",
          source: src(uA300, BER, "A300 User Manual"),
          note: "Three M-LOK mounting points on the forend.",
        },
      ],
    },
    regulatory: ["firearm.shotgun"],
    sources: [
      src(uA300, BER, "A300 User Manual"),
      src(uA300fam, BER, "A300 family"),
    ],
    listings: [mfrListing("beretta", uA300fam, "Beretta A300 family")],
    lastVerified: TODAY,
  },
  {
    id: "mossberg-940-pro-tactical-spx",
    brand: "Mossberg",
    model: "940 Pro Tactical SPX",
    family: "Mossberg 940 Pro",
    variant: "Tactical SPX",
    type: "shotgun.semi",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Gas-operated semi-automatic",
    capacity: "7+1",
    barrelLengthIn: 18.5,
    weightOz: 116,
    msrpUsd: 1190,
    summary:
      "An optic-ready gas-operated semi-auto with an adjustable stock, M-LOK forend and a six-shell side carrier.",
    interfaces: {
      optic: [
        {
          standard: "footprint.rmsc",
          source: src(u940, MOSS, "940 Pro Tactical SPX"),
          note: "Receiver is optic-ready with an RMSc footprint.",
        },
        {
          standard: "footprint.rmr",
          source: src(u940, MOSS, "940 Pro Tactical SPX"),
          note: "Adapter plate included.",
        },
        {
          standard: "footprint.dpp",
          source: src(u940, MOSS, "940 Pro Tactical SPX"),
          note: "Adapter plate included (Leupold footprint).",
        },
      ],
      handguard: [
        {
          standard: "mlok",
          source: src(u940, MOSS, "940 Pro Tactical SPX"),
          note: "Forend has M-LOK slots.",
        },
      ],
    },
    regulatory: ["firearm.shotgun"],
    sources: [src(u940, MOSS, "940 Pro Tactical SPX")],
    listings: [mfrListing("mossberg", u940, "Mossberg 940 Pro Tactical SPX")],
    lastVerified: TODAY,
  },
  {
    id: "stoeger-m3000-tactical",
    brand: "Stoeger",
    model: "M3000 Tactical",
    family: "Stoeger M3000",
    variant: "Tactical",
    type: "shotgun.semi",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Inertia-driven semi-automatic",
    barrelLengthIn: 18.5,
    msrpUsd: 749,
    summary:
      "A budget inertia-driven semi-auto with an 18.5-inch barrel, ghost-ring sights, a breacher choke and M-LOK mounting points.",
    interfaces: {
      handguard: [
        {
          standard: "mlok",
          source: src(uM3000, STO, "M3000 Tactical Shotgun"),
          note: "Stoeger lists M-LOK mounting points.",
        },
      ],
    },
    regulatory: ["firearm.shotgun"],
    sources: [src(uM3000, STO, "M3000 Tactical Shotgun")],
    listings: [mfrListing("stoeger", uM3000, "Stoeger M3000 Tactical")],
    lastVerified: TODAY,
  },
  {
    id: "winchester-sx4",
    brand: "Winchester",
    model: "SX4",
    family: "Winchester SX4",
    type: "shotgun.semi",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Gas-operated semi-automatic",
    capacity: "4",
    barrelLengthIn: 26,
    msrpUsd: 1109.99,
    summary:
      "A gas-operated hunting autoloader with a black synthetic stock, vent rib, Invector-Plus chokes and a fiber-optic front bead.",
    regulatory: ["firearm.shotgun"],
    sources: [src(uSx4, WIN, "SX4")],
    listings: [mfrListing("winchester", uSx4, "Winchester SX4")],
    lastVerified: TODAY,
  },
  {
    id: "benelli-m2-tactical",
    brand: "Benelli",
    model: "M2 Tactical",
    family: "Benelli M2",
    variant: "Tactical",
    type: "shotgun.semi",
    platform: "shotgun",
    caliber: "12 Gauge",
    action: "Inertia-driven semi-automatic",
    capacity: "5+1",
    barrelLengthIn: 18.5,
    weightOz: 107.2,
    summary:
      "A lighter inertia-driven defensive semi-auto with an 18.5-inch barrel and ghost-ring sights, offered with a pistol-grip option.",
    regulatory: ["firearm.shotgun"],
    sources: [src(uM2, BEN, "M2 Tactical Shotguns")],
    listings: [mfrListing("benelli", uM2, "Benelli M2 Tactical")],
    lastVerified: TODAY,
  },
];
