"use client";

import { ChevronLeft, ExternalLink } from "lucide-react";
import { useMemo } from "react";
import { getResearch, priceOf } from "../../catalog";
import { partTitle } from "../../catalog/title";
import {
  type CatalogItem,
  FIREARM_TAXONOMY,
  type Firearm,
  type ProductCategoryId,
  type RegulatoryTag,
  type SourceRef,
} from "../../contracts";
import { useTenant } from "../../state/tenant";
import type { Product } from "../../types";
import { money, noPrice } from "../format";
import { cn } from "../kit/cn";
import type { FindTarget } from "./contracts";
import { usePageUi } from "./uiState";

const goBack = () => usePageUi.getState().back();

/** Catalog entries the retailer switched off in the dashboard. */
export function useHiddenIds() {
  const products = useTenant((s) => s.tenant.hiddenProductIds);
  const firearms = useTenant((s) => s.tenant.hiddenFirearmIds);
  return useMemo(
    () => ({ products: new Set(products), firearms: new Set(firearms) }),
    [products, firearms]
  );
}

const TYPE_LABELS = new Map<string, string>(
  FIREARM_TAXONOMY.flatMap((c) =>
    c.types.map((t): [string, string] => [t.id, t.label])
  )
);

/** Display label of a firearm type id, such as "AR-pattern rifles". */
export const typeLabel = (typeId: string | undefined) =>
  (typeId && TYPE_LABELS.get(typeId)) || undefined;

/** Price with its provenance: "MSRP" only when research found it on a source. */
export function Price({
  product,
  stacked,
  className,
}: {
  product: { id: string; price: number };
  /** The label under the figure instead of beside it: for a narrow card. */
  stacked?: boolean;
  className?: string;
}) {
  const p = priceOf(product);
  if (noPrice(p))
    return (
      <span
        className={cn(
          "whitespace-nowrap font-display text-[11px] font-medium text-fog-400",
          className
        )}
        title="No price is on file for this part, so it adds nothing to the total"
      >
        {stacked ? "No price" : "No price on file"}
      </span>
    );
  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap",
        stacked ? "flex-col items-end leading-none" : "items-baseline gap-1.5",
        className
      )}
    >
      <span className="gs-num text-sm font-semibold text-fog-50">
        {money(p.amount)}
      </span>
      <span
        className={cn(
          "font-display text-[10px] font-semibold uppercase tracking-[0.12em]",
          p.kind === "msrp" ? "text-fog-300" : "text-fog-500"
        )}
        title={
          p.kind === "msrp"
            ? `Manufacturer's suggested retail price${p.source ? `, from ${p.source.publisher}` : ""}`
            : "Sample price for this demo, not a real quote"
        }
      >
        {p.kind === "msrp" ? "MSRP" : "sample"}
      </span>
    </span>
  );
}

export function SourceLink({
  source,
  className,
}: {
  source: SourceRef;
  className?: string;
}) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-1 text-xs text-accent hover:underline",
        className
      )}
    >
      {source.title ? `${source.publisher}: ${source.title}` : source.publisher}
      <ExternalLink size={11} aria-hidden="true" />
    </a>
  );
}

/** Short noun for a category, for "Take me to this ..." */
export function nounFor(category: ProductCategoryId | undefined): string {
  if (!category) return "part";
  if (category.startsWith("optic")) return "optic";
  if (category === "sight.iron") return "sight";
  if (category.startsWith("light")) return "light";
  if (category.startsWith("grip")) return "grip";
  if (category === "muzzle.device") return "muzzle device";
  if (category === "muzzle.suppressor") return "suppressor";
  if (category.startsWith("magazine")) return "magazine";
  if (category === "ammunition") return "ammunition";
  if (
    category === "action.part" ||
    category === "spring" ||
    category === "other"
  )
    return "part";
  if (category === "shell.carrier") return "shell carrier";
  return category;
}

const uniq = (tags: RegulatoryTag[]) => [...new Set(tags)];

export function productTarget(
  product: Product,
  category?: ProductCategoryId
): FindTarget {
  const cat = product.category ?? category;
  return {
    kind: "product",
    productId: product.id,
    query: partTitle(product),
    regulatory: uniq([
      ...(product.regulatory ?? []),
      ...(getResearch(product.id)?.regulatory ?? []),
    ]),
    sells: cat === "ammunition" ? "ammunition" : "accessories",
  };
}

export function itemTarget(item: CatalogItem): FindTarget {
  return {
    kind: "product",
    productId: item.id,
    query: partTitle(item),
    regulatory: item.regulatory,
    sells: item.category === "ammunition" ? "ammunition" : "accessories",
  };
}

export function firearmTarget(firearm: Firearm): FindTarget {
  return {
    kind: "firearm",
    firearmId: firearm.id,
    query: `${firearm.brand} ${firearm.model}`,
    regulatory: firearm.regulatory,
    sells: "firearms",
  };
}

/** Label and value rows with optional source links. */
export function SpecList({
  rows,
}: {
  rows: { label: string; value: string; source?: SourceRef }[];
}) {
  if (!rows.length) return null;
  return (
    <dl className="divide-y divide-ink-600/70 rounded-md border border-ink-600">
      {rows.map((r) => (
        <div
          key={`${r.label}:${r.value}`}
          className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 px-3 py-2"
        >
          <dt className="text-xs text-fog-400">{r.label}</dt>
          <dd className="min-w-0 text-sm text-fog-100">
            <span className="break-words">{r.value}</span>
            {r.source ? (
              <span className="mt-0.5 block">
                <SourceLink source={r.source} />
              </span>
            ) : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function SectionTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <h3 className={cn("gs-eyebrow mb-2", className)}>{children}</h3>;
}

const PLATFORM_KIND = new Map<string, string>();
for (const c of FIREARM_TAXONOMY)
  for (const t of c.types)
    if (!PLATFORM_KIND.has(t.platform)) PLATFORM_KIND.set(t.platform, t.label);

/** Plain name for the kind of firearm a 3D platform draws, e.g. "AR-pattern rifles". */
export const platformKind = (platform: string) =>
  PLATFORM_KIND.get(platform) ?? "firearms";

/** What is on file about a variant, in one short line; empty parts are left out. */
export function firearmLine(f: Firearm): string {
  return [
    f.generation,
    f.variant,
    f.barrelLengthIn ? `${f.barrelLengthIn}" barrel` : "",
    f.caliber,
    f.capacity ? `${f.capacity} rd` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Quiet marker for a model that is on file by name only. */
export function ListedTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded border border-dashed border-ink-500 px-1.5 py-px font-display text-[10px] font-medium uppercase tracking-[0.1em] text-fog-500",
        className
      )}
    >
      Not yet researched
    </span>
  );
}

/** Text with every typed word picked out. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9.]+/)
    .filter((w) => w.length > 0);
  if (!words.length) return <>{text}</>;
  const lower = text.toLowerCase();
  const marks = new Array<boolean>(text.length).fill(false);
  for (const w of words) {
    let at = lower.indexOf(w);
    while (at >= 0) {
      for (let i = at; i < at + w.length; i++) marks[i] = true;
      at = lower.indexOf(w, at + w.length);
    }
  }
  const out: { t: string; on: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = out[out.length - 1];
    if (last && last.on === marks[i]) last.t += text[i];
    else out.push({ t: text[i] as string, on: !!marks[i] });
  }
  return (
    <>
      {out.map((p, i) =>
        p.on ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: segments of one fixed string
          <mark key={i} className="rounded-sm bg-accent/20 text-fog-50">
            {p.t}
          </mark>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: segments of one fixed string
          <span key={i}>{p.t}</span>
        )
      )}
    </>
  );
}

const FIT_WORD = {
  CONFIRMED: { word: "Documented", dot: "bg-ok", text: "text-ok" },
  UNVERIFIED: { word: "Check fit", dot: "bg-warn", text: "text-warn" },
  INCOMPATIBLE: { word: "Does not fit", dot: "bg-bad", text: "text-bad" },
} as const;

/** One small dot and one word: the quiet form of a fit verdict. */
export function FitDot({
  state,
  className,
}: {
  state: "CONFIRMED" | "UNVERIFIED" | "INCOMPATIBLE";
  className?: string;
}) {
  const f = FIT_WORD[state];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-xs",
        f.text,
        className
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 shrink-0 rounded-full", f.dot)}
        aria-hidden="true"
      />
      {f.word}
    </span>
  );
}

/** The same Back control at the top left of every sheet, drawer and panel: one level up. */
export function BackButton({
  label = "Back",
  onClick,
  className,
}: {
  label?: string;
  onClick?(): void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick ?? goBack}
      className={cn(
        "-ml-1 inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md pl-1 pr-2.5 text-sm font-medium text-fog-300 hover:bg-ink-700 hover:text-fog-50 active:bg-ink-600",
        className
      )}
    >
      <ChevronLeft size={18} aria-hidden="true" />
      {label}
    </button>
  );
}
