/**
 * Deterministic compatibility engine.
 *
 * Decides CONFIRMED / INCOMPATIBLE / UNVERIFIED from recorded evidence only.
 * No model output is consulted here, and nothing is ever upgraded to
 * CONFIRMED because evidence happens to be missing:
 *
 *   CONFIRMED     a source explicitly supports the combination, or both sides
 *                 document the same interface, each with its own source
 *   INCOMPATIBLE  a source says so, the build's own dimensions rule it out, or
 *                 both sides document different values of a one-of-a-kind
 *                 interface (a muzzle has exactly one thread)
 *   UNVERIFIED    everything else
 *
 * The verdict is about documentation, not safety. Physical fit is for the
 * retailer or manufacturer to confirm.
 */
import { partTitle } from "../catalog/title";
import {
  type Firearm,
  type Fitment,
  INTERFACE_STANDARDS,
  type InterfaceClaim,
  type InterfaceStandard,
  type PlatformId,
  type ProductResearch,
  type SourceRef,
  type Verdict,
  type VerdictReason,
} from "../contracts";
import type { Product, SlotDef } from "../types";

/** What is being fitted. */
export interface CompatSubject {
  id: string;
  name: string;
  requires: InterfaceClaim[];
  fitments: Fitment[];
  /** Cartridge, for ammunition. */
  caliber?: string;
}

/** Where it is being fitted. */
export interface CompatTarget {
  platform: PlatformId;
  slotId: string;
  slotLabel: string;
  offers: InterfaceClaim[];
  /** Names a fitment may be documented against: the firearm id and its pattern families. */
  families: string[];
  firearm?: Firearm;
}

/**
 * Interfaces of which a firearm has exactly one. Two different documented
 * values in the same group are a real conflict; outside these groups a
 * mismatch may be bridged by an adapter, so it stays unverified.
 */
const EXCLUSIVE_GROUPS: InterfaceStandard[][] = [
  [
    "thread.1/2x28",
    "thread.5/8x24",
    "thread.14x1lh",
    "thread.m24x1.5",
    "thread.9/16x24",
    "thread.m13.5x1lh",
    "thread.11/16x24",
  ],
  ["ar15.magwell", "glock.mag.9mm", "ak.mag.762", "aics.sa", "1911.mag.45"],
  ["scope.ring.30mm", "scope.ring.1in", "scope.ring.34mm"],
];

const label = (s: InterfaceStandard) => INTERFACE_STANDARDS[s];

function exclusiveGroupOf(s: InterfaceStandard) {
  return EXCLUSIVE_GROUPS.find((g) => g.includes(s));
}

function uniqueSources(sources: (SourceRef | null | undefined)[]): SourceRef[] {
  const seen = new Set<string>();
  const out: SourceRef[] = [];
  for (const s of sources) {
    if (s && !seen.has(s.url)) {
      seen.add(s.url);
      out.push(s);
    }
  }
  return out;
}

function verdict(
  state: Verdict["state"],
  reasons: VerdictReason[],
  evidence: (SourceRef | null | undefined)[] = []
): Verdict {
  const headline =
    state === "CONFIRMED"
      ? "Documented fit"
      : state === "INCOMPATIBLE"
        ? "Does not fit"
        : "Fit not verified";
  return {
    state,
    headline,
    reasons,
    evidence: uniqueSources([...evidence, ...reasons.map((r) => r.source)]),
  };
}

/**
 * Evaluate one product against one slot.
 * @param ruleBlock reason from the platform's own dimensional rules, if it refuses the part
 */
export function evaluate(
  subject: CompatSubject,
  target: CompatTarget,
  ruleBlock: string | null = null
): Verdict {
  // 1. the build itself rules it out (lengths, dependencies between selected parts)
  if (ruleBlock) {
    return verdict("INCOMPATIBLE", [
      {
        code: "rule.blocked",
        text: `With the parts in this build: ${ruleBlock}.`,
      },
    ]);
  }

  // 2. explicit statements from a source, against this firearm or its pattern
  const stated = subject.fitments.filter((f) =>
    target.families.includes(f.target)
  );
  const against = stated.find((f) => f.state === "incompatible");
  if (against) {
    return verdict("INCOMPATIBLE", [
      {
        code: "fitment.incompatible",
        text: against.statement,
        source: against.source,
      },
    ]);
  }
  const forIt = stated.find((f) => f.state === "confirmed");
  if (forIt) {
    return verdict("CONFIRMED", [
      {
        code: "fitment.confirmed",
        text: forIt.statement,
        source: forIt.source,
      },
    ]);
  }

  // 3. ammunition: only an exact cartridge match is ever confirmed
  if (subject.caliber) {
    const chambering = target.firearm?.caliber;
    if (!chambering) {
      return verdict("UNVERIFIED", [
        {
          code: "no-evidence",
          text: target.firearm
            ? "No chambering is on file for this firearm yet."
            : "No firearm selected to match this cartridge against.",
        },
      ]);
    }
    if (chambering === subject.caliber) {
      return verdict(
        "CONFIRMED",
        [
          {
            code: "caliber.match",
            text: `${target.firearm?.brand} lists this model as chambered in ${chambering}, the cartridge this load is made for.`,
            source: target.firearm?.sources[0],
          },
        ],
        []
      );
    }
    return verdict("UNVERIFIED", [
      {
        code: "caliber.mismatch",
        text: `This is ${subject.caliber}; the firearm is listed as ${chambering}. Different designations are not assumed to interchange.`,
      },
    ]);
  }

  // 4. documented interfaces on both sides
  if (subject.requires.length === 0) {
    return verdict("UNVERIFIED", [
      {
        code: "interface.undocumented",
        text: "No mounting interface is on file for this product yet.",
      },
    ]);
  }
  if (target.offers.length === 0) {
    return verdict("UNVERIFIED", [
      {
        code: "interface.undocumented",
        text: `No ${target.slotLabel.toLowerCase()} interface is on file for this firearm yet.`,
      },
    ]);
  }

  for (const need of subject.requires) {
    const offer = target.offers.find((o) => o.standard === need.standard);
    if (!offer) continue;
    if (need.source && offer.source) {
      return verdict("CONFIRMED", [
        {
          code: "interface.match",
          text: `The product is documented for ${label(need.standard)}.`,
          source: need.source,
        },
        {
          code: "interface.match",
          text: `The firearm is documented with ${label(offer.standard)} here.`,
          source: offer.source,
        },
      ]);
    }
    const missing =
      !need.source && !offer.source
        ? "either side"
        : !need.source
          ? "the product"
          : "the firearm";
    return verdict(
      "UNVERIFIED",
      [
        {
          code: "interface.match",
          text: `Both are listed as ${label(need.standard)}, but there is no manufacturer source on file for ${missing}.`,
          source: need.source ?? offer.source ?? undefined,
        },
      ],
      []
    );
  }

  // nothing lines up: a hard conflict only inside a one-of-a-kind group, both sides sourced
  for (const need of subject.requires) {
    const group = exclusiveGroupOf(need.standard);
    if (!group || !need.source) continue;
    const other = target.offers.find(
      (o) => o.source && group.includes(o.standard)
    );
    if (other) {
      return verdict("INCOMPATIBLE", [
        {
          code: "interface.mismatch",
          text: `The product is made for ${label(need.standard)}.`,
          source: need.source,
        },
        {
          code: "interface.mismatch",
          text: `The firearm is documented as ${label(other.standard)}.`,
          source: other.source ?? undefined,
        },
      ]);
    }
  }

  return verdict("UNVERIFIED", [
    {
      code: "interface.mismatch",
      text: `The product is listed for ${subject.requires.map((r) => label(r.standard)).join(" or ")}; this slot is listed as ${target.offers.map((o) => label(o.standard)).join(" or ")}. An adapter may exist, but none is documented.`,
    },
  ]);
}

/* ------------------------------------------------------------------ */
/* building subjects and targets from catalog records                  */
/* ------------------------------------------------------------------ */

function mergeClaims(
  sourced: InterfaceClaim[],
  bare: InterfaceStandard[] = []
): InterfaceClaim[] {
  const out = [...sourced];
  for (const standard of bare) {
    if (!out.some((c) => c.standard === standard))
      out.push({ standard, source: null });
  }
  return out;
}

/** A platform product plus whatever research is on file for it. */
export function subjectFor(
  product: Product,
  research?: ProductResearch
): CompatSubject {
  return {
    id: product.id,
    name: partTitle(product),
    requires: mergeClaims(research?.requires ?? [], product.requires),
    fitments: research?.fitments ?? [],
  };
}

/** Patterns whose parts interchange across makers, so a fitment against the pattern applies. */
const PATTERN_BY_TYPE: Partial<Record<Firearm["type"], string[]>> = {
  "rifle.ar": ["ar15"],
  "handgun.1911": ["m1911", "1911.govt"],
};

const PATTERN_BY_ID: [RegExp, string[]][] = [
  [/^glock-(19|19x|45)\b/, ["glock.g19"]],
  [/^ruger-10-?22/, ["ruger.1022"]],
  [/^mossberg-(500|590)/, ["moss500"]],
  [/^(remington|remarms)-870/, ["rem870"]],
  [/^marlin-1895/, ["marlin.1895"]],
];

/** Names a fitment may be documented against for this firearm. */
export function familiesOf(platform: PlatformId, firearm?: Firearm): string[] {
  if (!firearm) {
    // the bare platform demo only answers to patterns that are genuinely standardised
    return platform === "ar15"
      ? ["ar15"]
      : platform === "m1911"
        ? ["m1911", "1911.govt"]
        : [];
  }
  const out = [firearm.id, ...(PATTERN_BY_TYPE[firearm.type] ?? [])];
  for (const [re, families] of PATTERN_BY_ID)
    if (re.test(firearm.id)) out.push(...families);
  return out;
}

export function targetFor(
  platform: PlatformId,
  slot: SlotDef,
  firearm?: Firearm
): CompatTarget {
  return {
    platform,
    slotId: slot.id,
    slotLabel: slot.label,
    offers: mergeClaims(firearm?.interfaces[slot.id] ?? [], slot.offers),
    families: familiesOf(platform, firearm),
    firearm,
  };
}
