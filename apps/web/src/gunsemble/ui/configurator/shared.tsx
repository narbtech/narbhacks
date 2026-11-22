"use client";

import { ExternalLink } from "lucide-react";
import { useMemo } from "react";
import { getResearch, priceOf } from "../../catalog";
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
import { money } from "../format";
import { cn } from "../kit/cn";
import type { FindTarget } from "./contracts";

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
  className,
}: {
  product: { id: string; price: number };
  className?: string;
}) {
  const p = priceOf(product);
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1.5 whitespace-nowrap",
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
    query: `${product.brand} ${product.name}`,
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
    query: `${item.brand} ${item.name}`,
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
