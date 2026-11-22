import type { z } from "zod";
import type { Retailer } from "../../contracts";

/**
 * Manufacturers whose own product pages are cited in the catalog. Each domain
 * is the host of a page a research agent found by web search; nothing else
 * has been checked, so every record is "unvetted" as a seller. Regenerate
 * when the catalog's sources change.
 */
export const MANUFACTURERS: z.input<typeof Retailer>[] = [
  {
    "id": "aimpoint",
    "name": "Aimpoint",
    "domain": "aimpoint.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.aimpoint.com/products/micro-t-2-2-moa-red-dot-reflex-sight-with-standard-mount-for-weaver-picatinny/",
            "publisher": "Aimpoint",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "ameriglo",
    "name": "Ameriglo",
    "domain": "ameriglo.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.ameriglo.com/products/details/gl-429",
            "publisher": "Ameriglo",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "armscor",
    "name": "Rock Island Armory",
    "domain": "armscor.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.armscor.com/gi",
            "publisher": "Rock Island Armory",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "arsenal",
    "name": "Arsenal",
    "domain": "arsenalinc.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.arsenalinc.com/usa/product/sam7r-62/",
            "publisher": "Arsenal",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "b5-systems",
    "name": "B5 Systems",
    "domain": "b5systems.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://b5systems.com/collection/ar/enhanced-sopmod-stock/",
            "publisher": "B5 Systems",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "ballistic-advantage",
    "name": "Ballistic Advantage",
    "domain": "ballisticadvantage.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.ballisticadvantage.com/10-5-5-56-government-profile-carbine-length-ar-15-barrel-modern-series.html",
            "publisher": "Ballistic Advantage",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "bcm",
    "name": "BCM",
    "domain": "shop.bravocompanymfg.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://shop.bravocompanymfg.com/bcm-recce-16-mcmr-carbine/",
            "publisher": "BCM",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "benelli",
    "name": "Benelli",
    "domain": "benelliusa.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.benelliusa.com/shotguns/nova-tactical-pump-action-shotguns",
            "publisher": "Benelli",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "beretta",
    "name": "Beretta",
    "domain": "beretta.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.beretta.com/en-us/product/1301-tactical-mod--2-black-syn-pistol-grip-FA0119",
            "publisher": "Beretta",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "bergara",
    "name": "Bergara",
    "domain": "bergara.online",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.bergara.online/us/rifles/b14/hmr-rifle/",
            "publisher": "Bergara",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "bravo-company-usa",
    "name": "Bravo Company USA",
    "domain": "bravocompanyusa.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://bravocompanyusa.com/bcm-grip-mod-3-black/",
            "publisher": "Bravo Company USA",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "canik",
    "name": "Canik",
    "domain": "canikusa.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.canikusa.com/mete-sft",
            "publisher": "Canik",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "century-arms",
    "name": "Century Arms",
    "domain": "centuryarms.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.centuryarms.com/wasr.html",
            "publisher": "Century Arms",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "christensen-arms",
    "name": "Christensen Arms",
    "domain": "christensenarms.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://christensenarms.com/product/mesa/",
            "publisher": "Christensen Arms",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "colt",
    "name": "Colt",
    "domain": "colt.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.colt.com/detail-page/1911-classic-royal-blue/",
            "publisher": "Colt",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "criterion-barrels",
    "name": "Criterion Barrels",
    "domain": "criterionbarrels.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://criterionbarrels.com/products/ar-platform/ar-15/ar-15-hybrid-barrel-rifle-gas-stainless/?v=781becdf4698",
            "publisher": "Criterion Barrels",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "cz",
    "name": "CZ",
    "domain": "cz-usa.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://cz-usa.com/product/cz-457-american/",
            "publisher": "CZ",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "cz-usa",
    "name": "CZ",
    "domain": "le.cz-usa.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://le.cz-usa.com/product/cz-p-10-c/",
            "publisher": "CZ",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "dan-wesson",
    "name": "Dan Wesson",
    "domain": "danwessonfirearms.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://danwessonfirearms.com/product/specialist-stainless-steel/",
            "publisher": "Dan Wesson",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "daniel-defense",
    "name": "Daniel Defense",
    "domain": "danieldefense.com",
    "type": "manufacturer",
    "sells": [
      "firearms",
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://danieldefense.com/ddm4-v7.html",
            "publisher": "Daniel Defense",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "eotech",
    "name": "EOTECH",
    "domain": "eotechinc.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.eotechinc.com/products/eotech-hws-exps3",
            "publisher": "EOTECH",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "federal",
    "name": "Federal",
    "domain": "federalpremium.com",
    "type": "manufacturer",
    "sells": [
      "ammunition"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.federalpremium.com/handgun/american-eagle/american-eagle-handgun/11-AE9DP.html",
            "publisher": "Federal",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "fn-america",
    "name": "FN",
    "domain": "fnamerica.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://fnamerica.com/products/rifles/fn-15-tac3/",
            "publisher": "FN",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "geissele",
    "name": "Geissele",
    "domain": "geissele.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://geissele.com/super-duty-mod1-rifle-16-5-56mm-black.html",
            "publisher": "Geissele",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "glock",
    "name": "Glock",
    "domain": "us.glock.com",
    "type": "manufacturer",
    "sells": [
      "firearms",
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://us.glock.com/en/products/law-enforcement/pistols/g19-gen5-mos",
            "publisher": "Glock",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "harris-bipods",
    "name": "Harris Bipods",
    "domain": "harrisbipods.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.harrisbipods.com/product/s-brm-bipod/",
            "publisher": "Harris Bipods",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "heckler-koch",
    "name": "Heckler & Koch",
    "domain": "hk-usa.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://hk-usa.com/product/vp9a1-f/",
            "publisher": "Heckler & Koch",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "henry",
    "name": "Henry",
    "domain": "henryusa.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.henryusa.com/rifles/big-boy-x-model/",
            "publisher": "Henry",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "holosun",
    "name": "Holosun",
    "domain": "holosun.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.holosun.com/products/laser-weaponlights/le-laser-series/ls117g.html",
            "publisher": "Holosun",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "hornady",
    "name": "Hornady",
    "domain": "hornady.com",
    "type": "manufacturer",
    "sells": [
      "ammunition"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.hornady.com/ammunition/handgun/357-mag-125-gr-ftx-critical-defense",
            "publisher": "Hornady",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "iwi",
    "name": "IWI",
    "domain": "iwi.us",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://iwi.us/firearms/zion-15/rifle-5-56-nato/",
            "publisher": "IWI",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "keltec",
    "name": "KelTec",
    "domain": "keltecweapons.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.keltecweapons.com/firearm/rifles/sub2000-series/",
            "publisher": "KelTec",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "kimber",
    "name": "Kimber",
    "domain": "kimberamerica.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.kimberamerica.com/pistols/california-compliant-1911/custom-ii",
            "publisher": "Kimber",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "magpul",
    "name": "Magpul",
    "domain": "magpul.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://magpul.com/original-magpul-556nato-3pack.html",
            "publisher": "Magpul",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "marlin",
    "name": "Marlin",
    "domain": "marlinfirearms.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.marlinfirearms.com/s/model_70478/",
            "publisher": "Marlin",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "midwest-industries",
    "name": "Midwest Industries",
    "domain": "midwestindustriesinc.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://midwestindustriesinc.com/mi-combat-rail-one-piece-free-float-handguard-m-lok-tm/",
            "publisher": "Midwest Industries",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "mossberg",
    "name": "Mossberg",
    "domain": "mossberg.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.mossberg.com/mossberg-patriot-synthetic-27864.html",
            "publisher": "Mossberg",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "precision-armament",
    "name": "Precision Armament",
    "domain": "precisionarmament.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://precisionarmament.com/m4-72-severe-duty-compensator/",
            "publisher": "Precision Armament",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "remington",
    "name": "Remington",
    "domain": "remarms.com",
    "type": "manufacturer",
    "sells": [
      "firearms",
      "ammunition"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.remarms.com/rifles/bolt-action/model-700/model-700-sps",
            "publisher": "Remington",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "riley-defense",
    "name": "Riley Defense",
    "domain": "rileydefense.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://rileydefense.com/product/model-rak-47-p-black-polymer/",
            "publisher": "Riley Defense",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "rossi",
    "name": "Rossi",
    "domain": "rossiusa.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://rossiusa.com/product/rifles/lever-action/372-r92-hardwood-357-mag-38-special-p-polished-black-oxide-16-in/",
            "publisher": "Rossi",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "ruger",
    "name": "Ruger",
    "domain": "ruger.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://ruger.com/products/sr1911Target/models.html",
            "publisher": "Ruger",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "savage-arms",
    "name": "Savage Arms",
    "domain": "savagearms.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://savagearms.com/firearms/model/110-hunter",
            "publisher": "Savage Arms",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "sig-sauer",
    "name": "SIG Sauer",
    "domain": "sigsauer.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.sigsauer.com/p320-xcompact.html",
            "publisher": "SIG Sauer",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "silencerco",
    "name": "SilencerCo",
    "domain": "silencerco.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://silencerco.com/silencers/omega-k/",
            "publisher": "SilencerCo",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "smith-wesson",
    "name": "Smith & Wesson",
    "domain": "smith-wesson.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.smith-wesson.com/product/m-p-9-m2.0-3.6-inch-no-thumb-safety-optics-ready-compact-series",
            "publisher": "Smith & Wesson",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "speer",
    "name": "Speer",
    "domain": "speer.com",
    "type": "manufacturer",
    "sells": [
      "ammunition"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.speer.com/ammunition/gold-dot/gold-dot-handgun-personal-protection/19-23966GD.html",
            "publisher": "Speer",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "springfield-armory",
    "name": "Springfield Armory",
    "domain": "springfield-armory.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.springfield-armory.com/hellcat-series-handguns/hellcat-pro-handguns/",
            "publisher": "Springfield Armory",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "steiner",
    "name": "Steiner",
    "domain": "fr.steiner-defense.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://fr.steiner-defense.com/laser-devices/dbal-series/dbal-a3",
            "publisher": "Steiner",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "stoeger",
    "name": "Stoeger",
    "domain": "stoegerindustries.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://stoegerindustries.com/shotguns/m3000-tactical-shotgun",
            "publisher": "Stoeger",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "streamlight",
    "name": "Streamlight",
    "domain": "streamlight.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.streamlight.com/products/detail/protac-rail-mount-hl-x",
            "publisher": "Streamlight",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "surefire",
    "name": "SureFire",
    "domain": "surefire.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.surefire.com/socom-3-prong-flash-hider/",
            "publisher": "SureFire",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "taurus",
    "name": "Taurus",
    "domain": "taurususa.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.taurususa.com/product/revolvers/small-frame-revolvers/taurus-856/taurus-r-856-38-spl-p-matte-natural-anodized-ultra-lite-2-in/",
            "publisher": "Taurus",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "trijicon",
    "name": "Trijicon",
    "domain": "trijicon.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.trijicon.com/products/subcategory/trijicon-mro",
            "publisher": "Trijicon",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "vortex",
    "name": "Vortex Optics",
    "domain": "vortexoptics.com",
    "type": "manufacturer",
    "sells": [
      "accessories"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://vortexoptics.com/razor-hd-gen-2-e-1-6x24-riflescope.html",
            "publisher": "Vortex Optics",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "walther",
    "name": "Walther",
    "domain": "waltherarms.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://waltherarms.com/defense/pdp/pdp-standard-compact-4-in",
            "publisher": "Walther",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "winchester",
    "name": "Winchester",
    "domain": "winchesterguns.com",
    "type": "manufacturer",
    "sells": [
      "firearms",
      "ammunition"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://www.winchesterguns.com/products/rifles/model-70/model-70-featherweight.html",
            "publisher": "Winchester",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  },
  {
    "id": "zastava-arms",
    "name": "Zastava Arms",
    "domain": "zastavaarmsusa.com",
    "type": "manufacturer",
    "sells": [
      "firearms"
    ],
    "vetting": {
      "status": "unvetted",
      "checks": [
        {
          "id": "https",
          "pass": true,
          "evidence": {
            "url": "https://zastavaarmsusa.com/product/zpapm70-zr7762csb-semi-automatic-sporting-rifle/",
            "publisher": "Zastava Arms",
            "kind": "manufacturer",
            "retrievedAt": "2026-11-22"
          }
        }
      ],
      "vettedAt": "2026-11-22"
    }
  }
];
