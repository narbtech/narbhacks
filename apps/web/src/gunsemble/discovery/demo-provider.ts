/**
 * Demo discovery provider: answers only from the seeded catalog (stored
 * research, listings, retailer registry, ship rules). No network, no key.
 *
 * It is staged with short delays so the UI can show the specialists working,
 * and its summaries say plainly that stored research was replayed.
 */

import {
  allResearch,
  catalogItems,
  type DataIssue,
  dataIssues,
  firearms,
  type MakerPage,
  makerPages,
  retailers,
  shipRules,
} from "../catalog";
import { partTitle } from "../catalog/title";
import { evaluate, familiesOf, subjectFor, targetFor } from "../compat/engine";
import {
  type AgentStep,
  type CatalogItem,
  type DiscoveryRequest,
  type Firearm,
  type Listing,
  type PlatformId,
  PRODUCT_CATEGORIES,
  type ProductResearch,
  type RegulatoryTag,
  type Retailer,
  type ShipRule,
  type SourceRef,
} from "../contracts";
import type { PlatformDef } from "../types";
import { sleep } from "./concurrency";
import {
  executePlan,
  type RunIssue,
  type StepContext,
  type StepResult,
  type StepRunner,
} from "./execute";
import type { DiscoveryProvider } from "./orchestrator";
import { shipCheck } from "./shipping";
import { orderForState, stateFlag } from "./state";
import { listingsFor, type Sells } from "./vetting";

/** Everything the deterministic steps read. Tests pass fixtures. */
export interface DiscoveryCatalog {
  firearms: readonly Firearm[];
  catalogItems: readonly CatalogItem[];
  research: readonly ProductResearch[];
  retailers: readonly Retailer[];
  shipRules: readonly ShipRule[];
  dataIssues: readonly DataIssue[];
  /** The maker's own product page for a part, by product id, where one was read. */
  makerPages?: ReadonlyMap<string, MakerPage>;
}

export function seededCatalog(): DiscoveryCatalog {
  return {
    firearms,
    catalogItems,
    research: allResearch(),
    retailers,
    shipRules,
    dataIssues,
    makerPages,
  };
}

export type PlatformLoader = (id: PlatformId) => Promise<PlatformDef>;

const defaultLoader: PlatformLoader = (id) =>
  import("../platforms").then((m) => m.loadPlatform(id));

const isTest = () =>
  typeof process !== "undefined" && process.env?.NODE_ENV === "test";

const defaultDelay = () =>
  isTest() ? 0 : 150 + Math.round(Math.random() * 250);

const todayIso = () => new Date().toISOString().slice(0, 10);

/** What the stored catalog says about the request's subject. */
interface StoredRecord {
  name: string;
  sources: SourceRef[];
  listings: Listing[];
  regulatory: RegulatoryTag[];
  lastVerified: string;
  inferred?: string;
  sells: Sells;
}

const latest = (dates: string[]) => [...dates].sort().at(-1) ?? "";

/** Read-only lookups over a catalog; shared by the demo and live providers. */
export function catalogView(cat: DiscoveryCatalog) {
  const firearm = (id?: string) =>
    id ? cat.firearms.find((f) => f.id === id) : undefined;
  const item = (id?: string) =>
    id ? cat.catalogItems.find((i) => i.id === id) : undefined;
  const research = (id?: string) =>
    id ? cat.research.find((r) => r.productId === id) : undefined;

  function stored(r: DiscoveryRequest): StoredRecord | undefined {
    if (r.kind === "find-firearm") {
      const f = firearm(r.firearmId);
      return (
        f && {
          name: `${f.brand} ${f.model}`,
          sources: f.sources,
          listings: f.listings,
          regulatory: f.regulatory,
          lastVerified: f.lastVerified,
          sells: "firearms",
        }
      );
    }
    if (r.kind === "research-category" && r.category) {
      const items = cat.catalogItems.filter((i) => i.category === r.category);
      if (items.length === 0) return undefined;
      return {
        name: PRODUCT_CATEGORIES[r.category],
        sources: items.flatMap((i) => i.sources),
        listings: items.flatMap((i) => i.listings),
        regulatory: [...new Set(items.flatMap((i) => i.regulatory))],
        lastVerified: latest(items.map((i) => i.lastVerified)),
        sells: r.category === "ammunition" ? "ammunition" : "accessories",
      };
    }
    const i = item(r.productId);
    if (i) {
      return {
        name: partTitle(i),
        sources: i.sources,
        listings: i.listings,
        regulatory: i.regulatory,
        lastVerified: i.lastVerified,
        sells: i.category === "ammunition" ? "ammunition" : "accessories",
      };
    }
    const res = research(r.productId);
    // the maker's own page for this exact part comes first: it is the one
    // address on file that is the item itself, with the price listed there
    const maker = r.productId ? cat.makerPages?.get(r.productId) : undefined;
    if (!res && !maker) return undefined;
    const listings = maker
      ? [
          maker.listing,
          ...(res?.listings ?? []).filter((l) => l.url !== maker.listing.url),
        ]
      : (res?.listings ?? []);
    const sources =
      maker && !res?.sources.some((s) => s.url === maker.source.url)
        ? [maker.source, ...(res?.sources ?? [])]
        : (res?.sources ?? []);
    return {
      name: r.query?.trim() || res?.productId || r.productId || "",
      sources,
      listings,
      regulatory: res?.regulatory ?? [],
      lastVerified: latest(
        [res?.lastVerified, maker?.listing.checkedAt].filter(
          (d): d is string => !!d
        )
      ),
      inferred: res?.inferred,
      sells: r.category === "ammunition" ? "ammunition" : "accessories",
    };
  }

  function sellsFor(r: DiscoveryRequest): Sells {
    if (r.kind === "find-firearm") return "firearms";
    return (
      stored(r)?.sells ??
      (r.category === "ammunition" ? "ammunition" : "accessories")
    );
  }

  function queryFor(r: DiscoveryRequest): string {
    return r.query?.trim() || stored(r)?.name || "";
  }

  /**
   * Every regulatory flag held for the request's subject: the stored
   * record's, and those the item itself carries (a platform part can have
   * its own with no research record).
   */
  function tagsFor(r: DiscoveryRequest): RegulatoryTag[] {
    return [
      ...new Set([...(stored(r)?.regulatory ?? []), ...(r.regulatory ?? [])]),
    ];
  }

  return { firearm, item, research, stored, sellsFor, queryFor, tagsFor };
}

/** Findings that never involve a model: vetting, ship rules, the engine, the audit. */
export function deterministicSteps(
  cat: DiscoveryCatalog,
  loadPlatform: PlatformLoader = defaultLoader,
  today: () => string = todayIso
) {
  const view = catalogView(cat);

  function vetting(ctx: StepContext): StepResult {
    const listings = listingsFor({
      listings: ctx.found,
      query: view.queryFor(ctx.request),
      sells: view.sellsFor(ctx.request),
      retailers: cat.retailers,
      checkedAt: today(),
    });
    const vetted = listings.filter((l) => l.vetted).length;
    const searches = listings.filter((l) => l.kind === "search").length;
    const asOf = latest(cat.retailers.map((r) => r.vetting.vettedAt));
    // for the customer's state: each seller's own shipping policy on file is
    // attached to its link, and sellers that say they do not ship the item
    // there are listed last
    const state = ctx.request.shipToState?.trim().toUpperCase() ?? "";
    const tags = view.tagsFor(ctx.request);
    const ordered = orderForState(listings, tags, state, cat.shipRules).map(
      ({ listing, note }) => {
        const rule = note?.rules[0];
        return note && rule
          ? {
              ...listing,
              shipNote: {
                effect: note.effect,
                blocked: note.blocked,
                state,
                summary: rule.summary,
                source: rule.source,
                lastVerified: rule.lastVerified,
              },
            }
          : listing;
      }
    );
    const blocked = ordered.filter((l) => l.shipNote?.blocked).length;
    // a seller whose policy says it does not ship the item there may not be
    // in the list at all (no link is built for an unvetted seller): it is
    // still a restriction on file, and the row's flag counts it
    const listed = new Set(ordered.map((l) => l.retailerId));
    const unlistedRules = (
      stateFlag(tags, state, cat.shipRules)?.rules ?? []
    ).filter((r) => r.retailerId && !listed.has(r.retailerId));
    const unlisted = [
      ...new Set(
        unlistedRules.map(
          (r) =>
            cat.retailers.find((x) => x.id === r.retailerId)?.name ??
            r.retailerId
        )
      ),
    ];
    const alsoUnlisted =
      unlisted.length > 0
        ? ` ${unlisted.join(" and ")} ${unlisted.length === 1 ? "says it does" : "say they do"} not ship this there either; ${unlisted.length === 1 ? "it is" : "they are"} not among the sellers listed.`
        : "";
    const forState = !state
      ? " No ship-to state was given, so sellers were not ordered for one."
      : blocked > 0
        ? ` For ${state}: ${blocked} seller${blocked === 1 ? "" : "s"} on file ${blocked === 1 ? "says it does" : "say they do"} not ship this there, listed last.${alsoUnlisted}`
        : unlisted.length > 0
          ? ` For ${state}: ${unlisted.join(" and ")} ${unlisted.length === 1 ? "says it does" : "say they do"} not ship this there, per ${unlisted.length === 1 ? "its" : "their"} own policy on file; ${unlisted.length === 1 ? "it is" : "they are"} not among the sellers listed. None of the sellers listed has published a restriction.`
          : ` For ${state}: no seller on file has published a restriction on shipping this there.`;
    return {
      summary: `Checked ${listings.length} link${listings.length === 1 ? "" : "s"} against the retailer registry${asOf ? ` (vetted as of ${asOf})` : ""}: ${vetted} from vetted sellers, ${searches} site search${searches === 1 ? "" : "es"}. No link is built for an unvetted seller.${forState}`,
      listings: ordered,
      provenance: [
        ...ordered.flatMap((l) => (l.shipNote ? [l.shipNote.source] : [])),
        ...unlistedRules.map((r) => r.source),
      ],
    };
  }

  function shipping(ctx: StepContext): StepResult {
    const tags = view.tagsFor(ctx.request);
    const check = shipCheck(tags, ctx.request.shipToState, cat.shipRules);
    return {
      summary:
        check.status === "unknown"
          ? check.summary
          : `Replayed ${check.rules.length} stored ship-to rule${check.rules.length === 1 ? "" : "s"}. ${check.summary}`,
      shipCheck: check,
      provenance: check.rules.map((r) => r.source),
    };
  }

  async function compatibility(ctx: StepContext): Promise<StepResult> {
    const { productId, firearmId } = ctx.request;
    const firearm = view.firearm(firearmId);
    if (!firearm) {
      return {
        status: "skipped",
        summary: "No stored record for that firearm, so fit was not checked.",
      };
    }
    const item = view.item(productId);
    let verdict: ReturnType<typeof evaluate> | undefined;
    if (item) {
      verdict = evaluate(
        {
          id: item.id,
          name: partTitle(item),
          requires: item.requires,
          fitments: item.fitments,
          caliber: item.caliber,
        },
        {
          platform: firearm.platform,
          slotId: item.category,
          slotLabel: PRODUCT_CATEGORIES[item.category],
          offers: [],
          families: familiesOf(firearm.platform, firearm),
          firearm,
        }
      );
    } else {
      const platform = await loadPlatform(firearm.platform);
      const slot = platform.slots.find((s) =>
        s.options.some((o) => o.id === productId)
      );
      const product = slot?.options.find((o) => o.id === productId);
      if (slot && product) {
        verdict = evaluate(
          subjectFor(product, view.research(productId)),
          targetFor(platform.id, slot, firearm)
        );
      }
    }
    if (!verdict) {
      return {
        status: "skipped",
        summary: `That product is not offered on the ${firearm.brand} ${firearm.model}'s platform, so fit was not checked.`,
      };
    }
    const why = verdict.reasons[0]?.text ?? "";
    return {
      summary:
        `Compatibility engine, from stored records: ${verdict.headline}. ${why}`.trim(),
      verdict,
      provenance: verdict.evidence,
    };
  }

  function audit(): StepResult {
    const issues = auditCatalog(cat, today());
    const count = (s: RunIssue["severity"]) =>
      issues.filter((i) => i.severity === s).length;
    return {
      summary: `Audited the stored catalog: ${count("error")} errors, ${count("warn")} warnings, ${count("info")} notes.`,
      issues,
    };
  }

  function assets(): StepResult {
    return {
      summary:
        "No licensed 3D asset records are on file. Every model shown is an illustrative platform model, not a dimensional model of a product.",
      issues: [
        {
          severity: "info",
          text: "No 3D asset sources are recorded; models remain illustrative until a licensed asset is added.",
        },
      ],
    };
  }

  return { view, vetting, shipping, compatibility, audit, assets };
}

const STALE_DAYS = 180;

function daysBetween(a: string, b: string): number {
  return Math.floor((Date.parse(b) - Date.parse(a)) / 86_400_000);
}

/** Catalog problems: rejected records, stale dates, missing specs, broken references. */
export function auditCatalog(cat: DiscoveryCatalog, today: string): RunIssue[] {
  const issues: RunIssue[] = cat.dataIssues.map((d) => ({
    severity: "error",
    text: `${d.set} ${d.id}: rejected at load (${d.problem}).`,
  }));
  const knownRetailers = new Set(cat.retailers.map((r) => r.id));
  const records: {
    id: string;
    lastVerified: string;
    listings: Listing[];
    specs: unknown[];
  }[] = [
    ...cat.firearms,
    ...cat.catalogItems,
    ...cat.research.map((r) => ({ ...r, id: r.productId })),
  ];
  for (const r of records) {
    const age = daysBetween(r.lastVerified, today);
    if (age > STALE_DAYS) {
      issues.push({
        severity: "warn",
        text: `${r.id}: last verified ${r.lastVerified}, ${age} days ago.`,
      });
    }
    if (r.specs.length === 0) {
      issues.push({
        severity: "info",
        text: `${r.id}: no specifications on file.`,
      });
    }
    for (const l of r.listings) {
      if (!knownRetailers.has(l.retailerId)) {
        issues.push({
          severity: "warn",
          text: `${r.id}: listing names retailer "${l.retailerId}", which is not in the registry.`,
        });
      }
    }
  }
  for (const r of cat.retailers) {
    if (!r.domain.trim()) {
      issues.push({
        severity: "warn",
        text: `retailer ${r.id}: no domain on file.`,
      });
    }
  }
  for (const rule of cat.shipRules) {
    const age = daysBetween(rule.lastVerified, today);
    if (age > STALE_DAYS) {
      issues.push({
        severity: "warn",
        text: `ship rule ${rule.id}: last verified ${rule.lastVerified}, ${age} days ago.`,
      });
    }
  }
  return issues;
}

export interface DemoProviderOptions {
  catalog?: DiscoveryCatalog;
  /** Milliseconds to stage each step; 0 under test. */
  delayMs?: () => number;
  loadPlatform?: PlatformLoader;
  today?: () => string;
  concurrency?: number;
}

export function createDemoProvider(
  opts: DemoProviderOptions = {}
): DiscoveryProvider {
  const delay = opts.delayMs ?? defaultDelay;
  const catalog = () => opts.catalog ?? seededCatalog();

  return {
    mode: "demo",
    run(request, emit, signal) {
      const cat = catalog();
      const det = deterministicSteps(cat, opts.loadPlatform, opts.today);

      const replay = (step: AgentStep, ctx: StepContext): StepResult => {
        const rec = det.view.stored(ctx.request);
        if (!rec) {
          return {
            summary: `No stored research is on file for ${step.title.split(": ").slice(1).join(": ") || "this item"} yet. Fit and specs stay unverified; site searches at vetted retailers are offered instead.`,
          };
        }
        const unknown = rec.inferred
          ? ` Inferred, not sourced: ${rec.inferred}`
          : "";
        return {
          summary: `Replayed stored research from ${rec.lastVerified}: ${rec.sources.length} source${rec.sources.length === 1 ? "" : "s"}, ${rec.listings.length} stored listing${rec.listings.length === 1 ? "" : "s"}.${unknown}`,
          found: rec.listings,
          provenance: rec.sources,
        };
      };

      const runStep: StepRunner = async (step, ctx) => {
        await sleep(delay(), ctx.signal);
        switch (step.agentId) {
          case "retailer-vetting":
            return det.vetting(ctx);
          case "ffl-shipping":
            return det.shipping(ctx);
          case "compatibility":
            return det.compatibility(ctx);
          case "catalog-quality":
            return det.audit();
          case "asset3d":
            return det.assets();
          default:
            return replay(step, ctx);
        }
      };

      return executePlan(request, {
        mode: "demo",
        runStep,
        emit,
        signal,
        concurrency: opts.concurrency,
      });
    },
  };
}

export const demoProvider = createDemoProvider();
