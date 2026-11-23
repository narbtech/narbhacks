import type { z } from "zod";
import type { PartProposal, ProductResearch } from "../../contracts";

type Proposal = z.input<typeof PartProposal>;
type Research = z.input<typeof ProductResearch>;
type Src = NonNullable<Research["sources"]>[number];

const TODAY = "2026-11-22";

const src = (
  url: string,
  publisher: string,
  kind: "manufacturer" | "retailer" | "other",
  title: string
): Src => ({ url, publisher, kind, title, retrievedAt: TODAY });

interface Part {
  proposal: Proposal;
  source: Src;
  msrpUsd?: number;
  requires?: Research["requires"];
  fitments?: Research["fitments"];
  specs?: Research["specs"];
  regulatory?: Research["regulatory"];
}

const fitment = (target: string, statement: string, source: Src) => ({
  target,
  state: "confirmed" as const,
  statement,
  source,
});

const thread14 = (source: Src) => ({
  standard: "thread.14x1lh" as const,
  source,
  note: "Listed with M14x1 left-hand muzzle threads.",
});

const part = (
  id: string,
  platform: Proposal["platform"],
  slot: string,
  brand: string,
  name: string,
  category: Proposal["category"],
  source: Src,
  extra: {
    visual?: Proposal["visual"];
    madeFor?: string[];
    msrpUsd?: number;
    requires?: Research["requires"];
    fitments?: Research["fitments"];
    specs?: Research["specs"];
    regulatory?: Research["regulatory"];
  } = {}
): Part => ({
  proposal: {
    id,
    platform,
    slot,
    brand,
    name,
    category,
    visual: extra.visual ?? {},
    madeFor: extra.madeFor ?? [],
  },
  source,
  msrpUsd: extra.msrpUsd,
  requires: extra.requires,
  fitments: extra.fitments,
  specs: extra.specs,
  regulatory: extra.regulatory,
});

/* ---------------- AK ---------------- */
const sM3 = src(
  "https://magpul.com/firearm-accessories/pmags/pmag30ak-akmgenm3-7-62x39.html",
  "Magpul",
  "manufacturer",
  "PMAG 30 AK/AKM GEN M3, Model MAG573"
);
const sMiGen2 = src(
  "https://www.cheaperthandirt.com/midwest-industries-gen-2-ak-47ak-74-universal-hand-guard-m-lok-compatible-rail-top-cover-6061-aluminum-matte-black/FC-816537013365.html",
  "Cheaper Than Dirt",
  "retailer",
  "Midwest Industries Gen 2 AK-47/AK-74 Universal Hand Guard"
);
const sJmac45 = src(
  "https://www.opticsplanet.com/jmac-customs-buffer-tube-adapter-for-4-5mm-folding-aks.html",
  "OpticsPlanet",
  "retailer",
  "JMAC Customs buffer tube adapter for 4.5mm folding AKs"
);
const sJmacRsa = src(
  "https://rainierarms.com/jmac-customs-rsa-akm-ntr-1913-stock-brace-adapter-for-akm-74",
  "Rainier Arms",
  "retailer",
  "JMAC Customs RSA-AKM-NTR 1913 Stock/Brace Adapter for AKM/74"
);
const sJmacSam = src(
  "https://www.rainierarms.com/jmac-customs-folding-stock-brace-mount-sam7sf-ak/?amp=1",
  "Rainier Arms",
  "retailer",
  "JMAC Customs Folding Stock/Brace Mount - SAM7SF AK"
);
const sSamson = src(
  "https://gunmagwarehouse.com/samson-ak-47-1913-rear-trunnion-folding-stock-adapter.html",
  "Gun Mag Warehouse",
  "retailer",
  "Samson AK-47 1913 Rear Trunnion Folding Stock Adapter"
);
const sDma = src(
  "https://gunmagwarehouse.com/dma-inc-xts-ak-47-folding-stock-adapter.html",
  "Gun Mag Warehouse",
  "retailer",
  "DMA Inc. XTS AK-47 Folding Stock Adapter"
);
const sHogueMak = src(
  "https://hogueinc.com/mak2-ak-to-ar15-m16-m4-folding-stock-adaptor-blk",
  "Hogue",
  "manufacturer",
  "MAK2 AK to AR15/M16/M4 folding stock adaptor"
);
const sUtg = src(
  "https://cheaperthandirt.com/leapers-utg-ak-47-stock-adapter-utg-converts-retractable-stocks-into-side-folding-stocks/FC-4712274521889.html",
  "Cheaper Than Dirt",
  "retailer",
  "Leapers UTG AK-47 Stock Adapter"
);
const sLbeSlant = src(
  "https://www.primaryarms.com/lbe-unlimited-ak-47-slant-brake-14x1-lh",
  "Primary Arms",
  "retailer",
  "LBE Unlimited AK-47 Slant Brake - 14x1 LH"
);
const sLbe74 = src(
  "https://www.primaryarms.com/lbe-unlimited-ak-74-brake-for-the-ak47-14x1-lh",
  "Primary Arms",
  "retailer",
  "LBE Unlimited AK-74 Brake for the AK47 - 14x1 LH"
);
const sLbeModern = src(
  "https://www.cheaperthandirt.com/lbe-unlimited-ak-47-modern-brake-14x1-lh-thread/fc-706612407861.html",
  "Cheaper Than Dirt",
  "retailer",
  "LBE Unlimited AK-47 Modern Brake 14x1 LH Thread"
);
const sDrakon = src(
  "https://www.cheaperthandirt.com/lantac-usa-ak-47-drakon-muzzle-brake-nitride-black-14x1-lh/fc-820103732642.html",
  "Cheaper Than Dirt",
  "retailer",
  "LANTAC USA AK-47 Drakon Muzzle Brake, nitride black, 14x1 LH"
);
const sDraco = src(
  "https://midwestgunworks.com/page/mgwi/prod/padr013",
  "Midwest Gun Works",
  "retailer",
  "Century Arms AK Draco Dual Port Muzzle Brake, 7.62x39 & 9mm, 14x1 LH Thread"
);
const sMiAk12 = src(
  "https://www.midwestgunworks.com/page/mgwi/prod/mi-ak12mb-1",
  "Midwest Gun Works",
  "retailer",
  "Midwest Industries AK12 Muzzle Brake, M14x1 LH"
);

const AK: Part[] = [
  part(
    "kx-mag-pmag30-genm3",
    "ak",
    "magazine",
    "Magpul",
    "PMAG 30 AK/AKM GEN M3",
    "magazine",
    sM3,
    {
      visual: {
        capacity: 30,
        note: "Curved polymer 30-round AK magazine with ribbed body.",
      },
      madeFor: ["ak.akm"],
      msrpUsd: 29.95,
      specs: [
        { label: "Capacity", value: "30 rounds, 7.62x39mm", source: sM3 },
      ],
      regulatory: ["magazine.over-10"],
    }
  ),
  part(
    "kx-hg-mi-gen2",
    "ak",
    "handguard",
    "Midwest Industries",
    "Gen 2 AK-47/AK-74 Universal Hand Guard, M-LOK with rail top cover",
    "handguard",
    sMiGen2,
    {
      visual: {
        color: "Matte black",
        note: "Aluminum drop-in AK handguard with a Picatinny top rail and M-LOK slots on the sides.",
      },
      madeFor: ["ak.akm"],
      fitments: [
        fitment(
          "ak",
          "The retailer lists it as fitting most stamped and milled AK-47 and AK-74 variants.",
          sMiGen2
        ),
      ],
      specs: [
        { label: "Material", value: "6061 aluminum", source: sMiGen2 },
        {
          label: "Rails",
          value: "1913 Picatinny top rail, M-LOK sides",
          source: sMiGen2,
        },
      ],
    }
  ),
  part(
    "kx-sa-jmac-45",
    "ak",
    "stockAdapter",
    "JMAC Customs",
    "Buffer Tube Adapter for 4.5mm Folding AKs",
    "stock",
    sJmac45,
    {
      visual: {
        note: "Machined adapter at the rear of a folding AK receiver that accepts a buffer-tube style stock.",
      },
      madeFor: ["ak.milled-folding"],
      fitments: [
        fitment(
          "ak",
          "Listed for attaching M16/M4 style braces or stocks to Type 3 milled receiver AK clones.",
          sJmac45
        ),
      ],
      regulatory: ["stock.folding-or-telescoping"],
    }
  ),
  part(
    "kx-sa-jmac-rsa",
    "ak",
    "stockAdapter",
    "JMAC Customs",
    "RSA-AKM-NTR 1913 Stock/Brace Adapter for AKM/74",
    "stock",
    sJmacRsa,
    {
      visual: {
        note: "Rear trunnion adapter with a folding mechanism for a Picatinny-pattern stock mount.",
      },
      madeFor: ["ak.akm"],
      regulatory: ["stock.folding-or-telescoping"],
    }
  ),
  part(
    "kx-sa-jmac-sam7sf",
    "ak",
    "stockAdapter",
    "JMAC Customs",
    "Folding Stock/Brace Mount SAM7SF AK",
    "stock",
    sJmacSam,
    {
      visual: {
        note: "Folding mount for attaching a stock or brace to an AK.",
      },
      madeFor: ["ak"],
      regulatory: ["stock.folding-or-telescoping"],
    }
  ),
  part(
    "kx-sa-samson-1913",
    "ak",
    "stockAdapter",
    "Samson",
    "AK-47 1913 Rear Trunnion Folding Stock Adapter",
    "stock",
    sSamson,
    {
      visual: {
        note: "Folding adapter that replaces the fixed AK stock attachment and presents a Picatinny-style interface.",
      },
      madeFor: ["ak.akm"],
      fitments: [
        fitment(
          "ak",
          "Listed for most stamped AKM rifles that have a rear trunnion tang.",
          sSamson
        ),
      ],
      regulatory: ["stock.folding-or-telescoping"],
    }
  ),
  part(
    "kx-sa-dma-xts",
    "ak",
    "stockAdapter",
    "DMA Inc.",
    "XTS AK-47 Folding Stock Adapter",
    "stock",
    sDma,
    {
      visual: {
        color: "Black",
        note: "Polymer adapter that adds a folding stock to an AK-47.",
      },
      madeFor: ["ak"],
      regulatory: ["stock.folding-or-telescoping"],
    }
  ),
  part(
    "kx-sa-hogue-mak2",
    "ak",
    "stockAdapter",
    "Hogue",
    "MAK2 AK to AR-15/M16/M4 Folding Stock Adaptor",
    "stock",
    sHogueMak,
    {
      visual: {
        color: "Black",
        note: "Adapter that lets an AR-15 style stock be used on an AK as a folder.",
      },
      madeFor: ["ak"],
      regulatory: ["stock.folding-or-telescoping"],
    }
  ),
  part(
    "kx-sa-utg",
    "ak",
    "stockAdapter",
    "Leapers UTG",
    "AK-47 Stock Adapter, converts retractable stocks to side folding",
    "stock",
    sUtg,
    {
      visual: {
        note: "Side-folding adapter that accepts a retractable-style stock on an AK-47.",
      },
      madeFor: ["ak"],
      regulatory: ["stock.folding-or-telescoping"],
    }
  ),
  part(
    "kx-mz-lbe-slant",
    "ak",
    "muzzle",
    "LBE Unlimited",
    "AK-47 Slant Brake, 14x1 LH",
    "muzzle.device",
    sLbeSlant,
    {
      visual: { note: "Classic slanted-cut AKM muzzle brake." },
      madeFor: ["ak.akm"],
      requires: [thread14(sLbeSlant)],
      regulatory: ["barrel.threaded"],
    }
  ),
  part(
    "kx-mz-lbe-74",
    "ak",
    "muzzle",
    "LBE Unlimited",
    "AK-74 Brake for the AK-47, 14x1 LH",
    "muzzle.device",
    sLbe74,
    {
      visual: {
        note: "AK-74 style two-chamber brake fitted to a 7.62x39 AK-47 thread.",
      },
      madeFor: ["ak.akm"],
      requires: [thread14(sLbe74)],
      regulatory: ["barrel.threaded"],
    }
  ),
  part(
    "kx-mz-lbe-modern",
    "ak",
    "muzzle",
    "LBE Unlimited",
    "Modern AK-47 Muzzle Brake, 14x1 LH",
    "muzzle.device",
    sLbeModern,
    {
      visual: { note: "Modern ported AK brake." },
      madeFor: ["ak.akm"],
      requires: [thread14(sLbeModern)],
      regulatory: ["barrel.threaded"],
    }
  ),
  part(
    "kx-mz-lantac-drakon",
    "ak",
    "muzzle",
    "LANTAC",
    "AK-47 Drakon Muzzle Brake, nitride black, 14x1 LH",
    "muzzle.device",
    sDrakon,
    {
      visual: { color: "Black", note: "Ported AK muzzle brake." },
      madeFor: ["ak.akm"],
      requires: [thread14(sDrakon)],
      regulatory: ["barrel.threaded"],
    }
  ),
  part(
    "kx-mz-century-draco",
    "ak",
    "muzzle",
    "Century Arms",
    "AK Draco Dual Port Muzzle Brake, 7.62x39 and 9mm, 14x1 LH",
    "muzzle.device",
    sDraco,
    {
      visual: { note: "Dual-port AK brake." },
      madeFor: ["ak.akm"],
      requires: [thread14(sDraco)],
      regulatory: ["barrel.threaded"],
    }
  ),
  part(
    "kx-mz-mi-ak12",
    "ak",
    "muzzle",
    "Midwest Industries",
    "AK12 Muzzle Brake, M14x1 LH",
    "muzzle.device",
    sMiAk12,
    {
      visual: { note: "AK-12 style muzzle brake." },
      madeFor: ["ak"],
      requires: [thread14(sMiAk12)],
      regulatory: ["barrel.threaded"],
    }
  ),
];

/* ---------------- 1911 ---------------- */
const sWcBarrel = src(
  "https://wilsoncombat.com/barrel-drop-in-45-acp-government-5-stainless.html",
  "Wilson Combat",
  "manufacturer",
  'Barrel, drop-in, .45 ACP, Government, 5", stainless'
);
const sWcBarrel4 = src(
  "https://wilsoncombat.com/barrel-drop-in-tactical-45-acp-compact-4-stainless.html",
  "Wilson Combat",
  "manufacturer",
  'Barrel, drop-in, tactical, .45 ACP, Compact, 4", stainless'
);
const wcGs = (slug: string, title: string) =>
  src(
    `https://wilsoncombat.com/${slug}`,
    "Wilson Combat",
    "manufacturer",
    title
  );
const sGsConcBlue = wcGs(
  "grip-safety-beavertail-1911-concealment-bullet-proof-blue.html",
  "Grip safety, beavertail, 1911, concealment, Bullet Proof, blue"
);
const sGsConcSS = wcGs(
  "grip-safety-beavertail-1911-concealment-bullet-proof-stainless.html",
  "Grip safety, beavertail, 1911, concealment, Bullet Proof, stainless"
);
const sGsHrSS = wcGs(
  "grip-safety-beavertail-1911-high-ride-bullet-proof-stainless.html",
  "Grip safety, beavertail, 1911, high ride, Bullet Proof, stainless"
);
const sGsHgSS = wcGs(
  "grip-safety-beavertail-1911-high-grip-bullet-proof-stainless.html",
  "Grip safety, beavertail, 1911, high grip, Bullet Proof, stainless"
);
const sGsHrBlue = wcGs(
  "grip-safety-beavertail-1911-high-ride-bullet-proof-blue.html",
  "Grip safety, beavertail, 1911, high ride, Bullet Proof, blue"
);
const sPmSS = src(
  "https://wilsoncombat.com/magazine-1911-45-acp-full-size-8-round-cm-products-power-mag-stainless.html",
  "Wilson Combat",
  "manufacturer",
  "Magazine, 1911, .45 ACP, full-size, 8 round, CM Products Power Mag, stainless"
);
const sPmBlk = src(
  "https://wilsoncombat.com/magazine-1911-45-acp-full-size-8-round-cm-products-power-mag-stainless-with-black-finish.html",
  "Wilson Combat",
  "manufacturer",
  "Magazine, 1911, .45 ACP, full-size, 8 round, CM Products Power Mag, stainless with black finish"
);
const sRangePro = src(
  "https://www.cheaperthandirt.com/chip-mccormic-1911-range-pro-.45-acp-magazine-8-rounds-black/fc-790072997680.html",
  "Cheaper Than Dirt",
  "retailer",
  "Chip McCormick 1911 Range Pro .45 ACP Magazine 8 Rounds, Black"
);
const sMatchGrade = src(
  "https://www.cheaperthandirt.com/chip-mccormick-match-grade-1911-full-size-magazine-.45-acp-8-rounds-stainless-steel/fc-705263141100.html",
  "Cheaper Than Dirt",
  "retailer",
  "Chip McCormick Match Grade 1911 Full Size Magazine .45 ACP 8 Rounds Stainless Steel"
);
const sCobra = src(
  "https://www.shootingillustrated.com/content/4-reliable-1911-magazines",
  "Shooting Illustrated",
  "other",
  "4 Reliable 1911 Magazines"
);
const sHardcore = src(
  "https://www.shootingillustrated.com/content/first-look-ed-brown-hardcore-1911-magwell/",
  "Shooting Illustrated",
  "other",
  "First Look: Ed Brown Hardcore 1911 Magwell"
);
const sEbGs = src(
  "https://www.cheaperthandirt.com/ed-brown-series-70-1911-gunsmith-grip-safety-blue/fc-800732867069.html",
  "Cheaper Than Dirt",
  "retailer",
  "Ed Brown Series 70 1911 Gunsmith Grip Safety, Blue"
);
const sVzCompact = src(
  "https://vzgrips.com/products/vz-operator-ii-compact-1911-grips.html",
  "VZ Grips",
  "manufacturer",
  "VZ Operator II Compact 1911 Grips"
);
const sVzPoly = src(
  "https://vzgrips.com/products/1911-vz-operator-ii-polymer-grip.html",
  "VZ Grips",
  "manufacturer",
  "1911 VZ Operator II Polymer Grip"
);
const sWc614 = src(
  "https://www.cheaperthandirt.com/wilson-combat-1911-flat-wire-recoil-spring-kit-full-size-5-17-pound-0.250-diameter-guide-rod-614/FC-874218008482.html",
  "Cheaper Than Dirt",
  "retailer",
  'Wilson Combat 1911 Flat Wire Recoil Spring Kit, Full Size 5", 17 pound, 0.250 guide rod, #614'
);
const sWc651 = src(
  "https://www.midwestgunworks.com/page/mgwi/prod/WC-651",
  "Midwest Gun Works",
  "retailer",
  'Wilson Combat 1911 Flat Wire Recoil Spring Kit, 4" Compact 45 ACP'
);
const sShok = src(
  "https://wilsoncombat.com/shok-buff-recoil-system-full-size.html",
  "Wilson Combat",
  "manufacturer",
  "Shok-Buff recoil system, full size"
);

const m1911Mag = (
  id: string,
  brand: string,
  name: string,
  s: Src,
  extra: { msrpUsd?: number; note: string }
) =>
  part(id, "m1911", "magazine", brand, name, "magazine", s, {
    visual: { capacity: 8, note: extra.note },
    madeFor: ["m1911"],
    msrpUsd: extra.msrpUsd,
    specs: [
      {
        label: "Capacity",
        value: "8 rounds, .45 ACP, full-size 1911",
        source: s,
      },
    ],
  });

const M1911: Part[] = [
  part(
    "mx-bb-wc-5",
    "m1911",
    "barrel",
    "Wilson Combat",
    'Drop-In Barrel, .45 ACP Government 5", stainless',
    "barrel",
    sWcBarrel,
    {
      visual: {
        lengthIn: 5,
        color: "Stainless",
        note: "Match-grade 5 inch Government length 1911 barrel.",
      },
      madeFor: ["m1911"],
      msrpUsd: 195.95,
      fitments: [
        fitment(
          "m1911",
          "Wilson says its lock-up areas are cut to fit most Colt and Springfield pistols, and that small parts may need minor fitting.",
          sWcBarrel
        ),
      ],
    }
  ),
  part(
    "mx-bb-wc-4",
    "m1911",
    "barrel",
    "Wilson Combat",
    'Tactical Drop-In Barrel, .45 ACP Compact 4", stainless',
    "barrel",
    sWcBarrel4,
    {
      visual: {
        lengthIn: 4,
        color: "Stainless",
        note: "Four inch Commander-length 1911 barrel.",
      },
      madeFor: ["m1911"],
    }
  ),
  part(
    "mx-gs-wc-conc-blue",
    "m1911",
    "gripSafety",
    "Wilson Combat",
    "Bullet Proof Concealment Beavertail Grip Safety, blue",
    "action.part",
    sGsConcBlue,
    {
      visual: {
        color: "Blue",
        note: "Beavertail grip safety with a short concealment profile.",
      },
      madeFor: ["m1911"],
    }
  ),
  part(
    "mx-gs-wc-conc-ss",
    "m1911",
    "gripSafety",
    "Wilson Combat",
    "Bullet Proof Concealment Beavertail Grip Safety, stainless",
    "action.part",
    sGsConcSS,
    {
      visual: {
        color: "Stainless",
        note: "Beavertail grip safety with a short concealment profile.",
      },
      madeFor: ["m1911"],
    }
  ),
  part(
    "mx-gs-wc-hr-ss",
    "m1911",
    "gripSafety",
    "Wilson Combat",
    "Bullet Proof High Ride Beavertail Grip Safety, stainless",
    "action.part",
    sGsHrSS,
    {
      visual: {
        color: "Stainless",
        note: "High-ride beavertail with a raised release tab and a hammer pocket for bobbed or Commander hammers.",
      },
      madeFor: ["m1911"],
      specs: [
        {
          label: "Fitting",
          value: "Frame modification and refinish required",
          source: sGsHrSS,
        },
      ],
    }
  ),
  part(
    "mx-gs-wc-hr-blue",
    "m1911",
    "gripSafety",
    "Wilson Combat",
    "Bullet Proof High Ride Beavertail Grip Safety, blue",
    "action.part",
    sGsHrBlue,
    {
      visual: { color: "Blue", note: "High-ride beavertail grip safety." },
      madeFor: ["m1911"],
    }
  ),
  part(
    "mx-gs-wc-hg-ss",
    "m1911",
    "gripSafety",
    "Wilson Combat",
    "Bullet Proof High Grip Beavertail Grip Safety, stainless",
    "action.part",
    sGsHgSS,
    {
      visual: { color: "Stainless", note: "High-grip beavertail grip safety." },
      madeFor: ["m1911"],
    }
  ),
  part(
    "mx-gs-eb-s70",
    "m1911",
    "gripSafety",
    "Ed Brown",
    "Series 70 Gunsmith Grip Safety, blue",
    "action.part",
    sEbGs,
    {
      visual: {
        color: "Blue",
        note: "Beavertail grip safety sold as a gunsmith-fit part.",
      },
      madeFor: ["m1911"],
    }
  ),
  m1911Mag(
    "mx-mag-cmc-pm-ss",
    "Wilson Combat (CM Products)",
    "Power Mag 8-round, stainless",
    sPmSS,
    {
      msrpUsd: 37.95,
      note: "Stainless full-size 8-round tube with numbered witness holes.",
    }
  ),
  m1911Mag(
    "mx-mag-cmc-pm-blk",
    "Wilson Combat (CM Products)",
    "Power Mag 8-round, stainless with black finish",
    sPmBlk,
    { note: "Black-finished stainless full-size 8-round tube." }
  ),
  m1911Mag(
    "mx-mag-cmc-rangepro",
    "Chip McCormick",
    "Range Pro 8-round, black",
    sRangePro,
    { note: "Black full-size 8-round 1911 magazine." }
  ),
  m1911Mag(
    "mx-mag-cmc-matchgrade",
    "Chip McCormick",
    "Match Grade 8-round, stainless",
    sMatchGrade,
    { note: "Stainless full-size 8-round 1911 magazine." }
  ),
  m1911Mag(
    "mx-mag-tripp-cobra",
    "Tripp Research",
    "CobraMag Gen II 8-round (8R-45-RG)",
    sCobra,
    { note: "Eight-round .45 ACP 1911 magazine with machined feed lips." }
  ),
  part(
    "mx-mw-eb-hardcore",
    "m1911",
    "magwell",
    "Ed Brown",
    "Hardcore Magwell",
    "other",
    sHardcore,
    {
      visual: {
        note: "One-piece flared 1911 magwell, offered in stainless and blued finishes.",
      },
      madeFor: ["m1911"],
    }
  ),
  part(
    "mx-gr-vz-op2-compact",
    "m1911",
    "grips",
    "VZ Grips",
    "Operator II Compact 1911 Grips",
    "grip.rear",
    sVzCompact,
    {
      visual: {
        note: "Textured grip panels sized for compact (Officer-length) 1911 frames.",
      },
      madeFor: ["m1911"],
    }
  ),
  part(
    "mx-gr-vz-op2-poly",
    "m1911",
    "grips",
    "VZ Grips",
    "1911 Operator II Polymer Grip",
    "grip.rear",
    sVzPoly,
    {
      visual: {
        note: "Polymer version of the Operator II aggressive-texture 1911 grip.",
      },
      madeFor: ["m1911"],
    }
  ),
  part(
    "mx-sp-wc-flat-614",
    "m1911",
    "recoilSpring",
    "Wilson Combat",
    "Flat Wire Recoil Spring Kit, Full Size, #614",
    "spring",
    sWc614,
    {
      visual: { note: "Flat-wire recoil spring and guide rod." },
      madeFor: ["m1911"],
      specs: [
        {
          label: "Contents",
          value: "17 lb flat-wire spring with 0.250 inch guide rod",
          source: sWc614,
        },
      ],
    }
  ),
  part(
    "mx-sp-wc-flat-651",
    "m1911",
    "recoilSpring",
    "Wilson Combat",
    'Flat Wire Recoil Spring Kit, 4" Compact, #651',
    "spring",
    sWc651,
    {
      visual: { note: "Flat-wire recoil kit for compact 1911s." },
      madeFor: ["m1911"],
      specs: [
        {
          label: "Contents",
          value:
            "Full-length guide rod, reverse spring plug, 22 lb flat-wire spring and takedown pin",
          source: sWc651,
        },
      ],
    }
  ),
  part(
    "mx-sp-wc-shokbuff",
    "m1911",
    "recoilSpring",
    "Wilson Combat",
    "Shok-Buff Recoil System, Full Size",
    "spring",
    sShok,
    {
      visual: { note: "Recoil buffer system for full-size 1911s." },
      madeFor: ["m1911"],
    }
  ),
];

/* ---------------- revolver ---------------- */
const sHogueTamer = src(
  "https://www.hogueinc.com/s-w-k-l-n-x-z-frame-round-butt-rubber-conversion-monogrip-black",
  "Hogue",
  "manufacturer",
  "OverMolded Rubber Tamer Conversion Monogrip, Black"
);
const sHogueSq = src(
  "https://www.midwestgunworks.com/page/mgwi/prod/h10000",
  "Midwest Gun Works",
  "retailer",
  "Hogue Smith & Wesson K & L Frame Square Butt Rubber Monogrip, Black"
);
const sHogueBantam = src(
  "https://www.midwestgunworks.com/page/mgwi/prod/h62000",
  "Midwest Gun Works",
  "retailer",
  "Hogue Smith & Wesson K & L Frame Round Butt Rubber Bantam Style Grip, Black"
);
const sCt307 = src(
  "https://www.adorama.com/crimson-trace-lg-307-lasergrips-smith-wesson-k-l-frame-square-butt-red/p/crilg307",
  "Adorama",
  "retailer",
  "Crimson Trace Lasergrips LG-307, S&W K and L Frame Square Butt"
);
const sCt308 = src(
  "https://www.adorama.com/crimson-trace-lg-308-lasergrips-red-laser-sight-smith-wesson-k-l-frame/p/crilg308",
  "Adorama",
  "retailer",
  "Crimson Trace Lasergrips LG-308, S&W K and L Frame Round Butt"
);
const sComp2 = src(
  "https://safariland.com/products/speedloader-comp-ii-11231/",
  "Safariland",
  "manufacturer",
  "Speedloader - Comp II"
);
const sComp3 = src(
  "https://www.brownells.com/gear/range-gear/speedloaders-accessories/comp-iii-speedloader/",
  "Brownells",
  "retailer",
  "Safariland Comp III Speedloader"
);
const sHks586 = src(
  "https://www.midwestgunworks.com/page/mgwi/prod/hks-586a",
  "Midwest Gun Works",
  "retailer",
  "HKS 586A .38/.357 6-Shot Speedloader"
);
const sXsFo = src(
  "https://xssights.com/products/fiber-optic-revolver-sights-smith-wesson.html",
  "XS Sights",
  "manufacturer",
  "Fiber Optic Revolver Sights - Smith & Wesson"
);
const sXsMin = src(
  "https://gunmagwarehouse.com/xs-sight-systems-xs-minimalist-tritium-night-sights-for-s-w-k-frame-l-frame-revolvers.html",
  "Gun Mag Warehouse",
  "retailer",
  "XS Minimalist Tritium Night Sights for S&W K-Frame / L-Frame Revolvers"
);

const REVOLVER: Part[] = [
  part(
    "vx-gr-hogue-tamer",
    "revolver",
    "grips",
    "Hogue",
    "OverMolded Rubber Tamer Conversion Monogrip, round butt",
    "grip.rear",
    sHogueTamer,
    {
      visual: {
        color: "Black",
        note: "Rubber finger-groove grip that covers the backstrap.",
      },
      madeFor: ["sw.k-frame", "sw.l-frame"],
      fitments: [
        fitment(
          "revolver",
          "Hogue lists it for S&W K, L, N, X and Z frame round-butt revolvers.",
          sHogueTamer
        ),
      ],
    }
  ),
  part(
    "vx-gr-hogue-sq",
    "revolver",
    "grips",
    "Hogue",
    "Rubber Monogrip, K/L frame square butt",
    "grip.rear",
    sHogueSq,
    {
      visual: {
        color: "Black",
        note: "Square-butt rubber finger-groove grip.",
      },
      madeFor: ["sw.k-frame", "sw.l-frame"],
      fitments: [
        fitment(
          "revolver",
          "Listed for Smith & Wesson K and L frame square-butt revolvers.",
          sHogueSq
        ),
      ],
    }
  ),
  part(
    "vx-gr-hogue-bantam",
    "revolver",
    "grips",
    "Hogue",
    "Rubber Bantam Style Grip, K/L frame round butt",
    "grip.rear",
    sHogueBantam,
    {
      visual: {
        color: "Black",
        note: "Smaller round-butt rubber grip without a full finger-groove.",
      },
      madeFor: ["sw.k-frame", "sw.l-frame"],
      fitments: [
        fitment(
          "revolver",
          "Listed for Smith & Wesson K and L frame round-butt revolvers.",
          sHogueBantam
        ),
      ],
    }
  ),
  part(
    "vx-gr-ct-lg307",
    "revolver",
    "grips",
    "Crimson Trace",
    "Lasergrips LG-307, K/L frame square butt",
    "grip.rear",
    sCt307,
    {
      visual: { note: "Grip with a built-in red laser." },
      madeFor: ["sw.k-frame", "sw.l-frame"],
      fitments: [
        fitment(
          "revolver",
          "Listed for Smith & Wesson K and L frame square-butt revolvers.",
          sCt307
        ),
      ],
    }
  ),
  part(
    "vx-gr-ct-lg308",
    "revolver",
    "grips",
    "Crimson Trace",
    "Lasergrips LG-308, K/L frame round butt",
    "grip.rear",
    sCt308,
    {
      visual: { note: "Grip with a built-in red laser." },
      madeFor: ["sw.k-frame", "sw.l-frame"],
      fitments: [
        fitment(
          "revolver",
          "Listed for Smith & Wesson K and L frame round-butt revolvers.",
          sCt308
        ),
      ],
    }
  ),
  part(
    "vx-sl-safariland-comp2",
    "revolver",
    "speedloader",
    "Safariland",
    "Comp II Speedloader, K and L frame",
    "magazine.accessory",
    sComp2,
    {
      visual: {
        capacity: 6,
        note: "Round carrier that loads all chambers at once.",
      },
      madeFor: ["sw.k-frame", "sw.l-frame"],
      fitments: [
        fitment(
          "revolver",
          "Safariland offers it in medium (K) and medium-large (L) frame sizes and warns that some grips may need clearance.",
          sComp2
        ),
      ],
    }
  ),
  part(
    "vx-sl-safariland-comp3",
    "revolver",
    "speedloader",
    "Safariland",
    "Comp III Speedloader, six-shot",
    "magazine.accessory",
    sComp3,
    {
      visual: { capacity: 6, note: "Six-shot speedloader." },
      madeFor: ["sw.k-frame", "sw.l-frame", "ruger.gp100"],
    }
  ),
  part(
    "vx-sl-hks-586a",
    "revolver",
    "speedloader",
    "HKS",
    "586-A 6-Shot Speedloader, .38/.357",
    "magazine.accessory",
    sHks586,
    {
      visual: { capacity: 6, note: "Six-shot twist-release speedloader." },
      madeFor: ["sw.l-frame", "ruger.gp100"],
      fitments: [
        fitment(
          "revolver",
          "Listed for S&W 586, 686, 581, 681 and Ruger GP100 revolvers in .357 Magnum and .38 Special.",
          sHks586
        ),
      ],
    }
  ),
  part(
    "vx-si-xs-fo",
    "revolver",
    "sights",
    "XS Sights",
    "Fiber Optic Revolver Sights for Smith & Wesson",
    "sight.iron",
    sXsFo,
    {
      visual: { note: "Fiber-optic front with a fixed or adjustable rear." },
      madeFor: ["sw.k-frame", "sw.l-frame"],
    }
  ),
  part(
    "vx-si-xs-minimalist",
    "revolver",
    "sights",
    "XS Sights",
    "Minimalist Tritium Night Sights, K/L frame",
    "sight.iron",
    sXsMin,
    {
      visual: { note: "Tritium front sight for S&W K and L frame revolvers." },
      madeFor: ["sw.k-frame", "sw.l-frame"],
      fitments: [
        fitment(
          "revolver",
          "The retailer lists it for Smith & Wesson K-frame and L-frame revolvers.",
          sXsMin
        ),
      ],
    }
  ),
];

/* ---------------- PCC ---------------- */
const sD50 = src(
  "https://magpul.com/firearm-accessories/pmag-d-50-gl9-pcc.html",
  "Magpul",
  "manufacturer",
  "PMAG D-50 GL9 - PCC"
);
const s27 = src(
  "https://gunmagwarehouse.com/magpul-pmag-gl9-9mm-27-round-magazine-for-glock-pistols.html",
  "Gun Mag Warehouse",
  "retailer",
  "Magpul PMAG GL9 9mm 27-Round Magazine for Glock Pistols"
);
const sStrikeS1 = src(
  "https://www.opticsplanet.com/strike-industries-cz-evo-s1-3-polymer-handguard.html",
  "OpticsPlanet",
  "retailer",
  "Strike Industries CZ EVO S1-3 Polymer Handguard"
);
const sStrike6 = src(
  "https://www.sportsmans.com/shooting-gear-gun-supplies/gun-parts-accessories/gun-parts-magazines/strike-industries-strike-polymer-handguard-for-cz-scorpion-evo-pistols-anodized-black/p/1911089",
  "Sportsman's Warehouse",
  "retailer",
  "Strike Industries Strike Polymer Handguard for CZ Scorpion EVO"
);
const sHb = src(
  "https://www.evike.com/products/24233/HB-Industries-M-LOK-Handguard-for-CZ-Scorpion-EVO-3-Rifles/",
  "Evike",
  "retailer",
  "HB Industries M-LOK Handguard for CZ Scorpion EVO 3 Rifles"
);
const sOmega = src(
  "https://www.silencercentral.com/products/silencerco-omega-9k",
  "Silencer Central",
  "retailer",
  "SilencerCo Omega 9K"
);

const PCC: Part[] = [
  part(
    "cx-mag-d50-gl9",
    "pcc",
    "magazine",
    "Magpul",
    "PMAG D-50 GL9 PCC drum",
    "magazine",
    sD50,
    {
      visual: {
        capacity: 50,
        note: "Drum magazine for Glock-pattern 9mm carbines.",
      },
      madeFor: ["glock-pattern.9mm", "pcc"],
      specs: [{ label: "Capacity", value: "50 rounds, 9mm", source: sD50 }],
      regulatory: ["magazine.over-10"],
    }
  ),
  part(
    "cx-mag-pmag27-gl9",
    "pcc",
    "magazine",
    "Magpul",
    "PMAG 27 GL9",
    "magazine",
    s27,
    {
      visual: {
        capacity: 27,
        note: "All-polymer 27-round Glock-pattern 9mm magazine.",
      },
      madeFor: ["glock-pattern.9mm"],
      specs: [{ label: "Capacity", value: "27 rounds, 9mm", source: s27 }],
      regulatory: ["magazine.over-10"],
    }
  ),
  part(
    "cx-hg-strike-s1",
    "pcc",
    "handguard",
    "Strike Industries",
    "CZ EVO S1-3 Polymer Handguard",
    "handguard",
    sStrikeS1,
    {
      visual: { note: "Polymer handguard for the CZ Scorpion EVO." },
      madeFor: ["cz.scorpion-evo"],
    }
  ),
  part(
    "cx-hg-strike-6",
    "pcc",
    "handguard",
    "Strike Industries",
    "Strike Polymer Handguard, 6 in, for CZ Scorpion EVO",
    "handguard",
    sStrike6,
    {
      visual: {
        lengthIn: 6,
        color: "Black anodized",
        note: "Short polymer handguard for the CZ Scorpion EVO.",
      },
      madeFor: ["cz.scorpion-evo"],
    }
  ),
  part(
    "cx-hg-hb-mlok",
    "pcc",
    "handguard",
    "HB Industries",
    "M-LOK Handguard for CZ Scorpion EVO 3",
    "handguard",
    sHb,
    {
      visual: { note: "M-LOK slotted handguard for the CZ Scorpion EVO 3." },
      madeFor: ["cz.scorpion-evo3"],
    }
  ),
  part(
    "cx-mz-omega9k",
    "pcc",
    "muzzle",
    "SilencerCo",
    "Omega 9K suppressor",
    "muzzle.suppressor",
    sOmega,
    {
      visual: { note: "Compact suppressor for 9mm pistols and carbines." },
      madeFor: ["pcc"],
      regulatory: ["nfa.suppressor"],
    }
  ),
];

const ALL: Part[] = [...AK, ...M1911, ...REVOLVER, ...PCC];

/** AK, 1911, revolver and pistol-caliber carbine parts. What each platform should add in 3D. */
export const PARTS_OTHER: z.input<typeof PartProposal>[] = ALL.map(
  (p) => p.proposal
);

/** Sources and documented facts for the parts above, by the same ids. */
export const RESEARCH_PARTS_OTHER: z.input<typeof ProductResearch>[] = ALL.map(
  (p): Research => ({
    productId: p.proposal.id,
    msrpUsd: p.msrpUsd,
    msrpSource: p.msrpUsd ? p.source : undefined,
    requires: p.requires ?? [],
    fitments: p.fitments ?? [],
    specs: p.specs ?? [],
    regulatory: p.regulatory ?? [],
    sources: [p.source],
    listings: [],
    lastVerified: TODAY,
  })
);
