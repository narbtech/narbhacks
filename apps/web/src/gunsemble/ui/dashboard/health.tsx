"use client";

import { ExternalLink } from "lucide-react";
import { useState } from "react";
import {
  allResearch,
  catalogItems,
  dataIssues,
  firearms,
  retailers,
} from "../../catalog";
import { FIREARM_TAXONOMY, type Retailer } from "../../contracts";
import { Badge } from "../kit/badge";
import { Button } from "../kit/button";
import type { MergedProduct } from "./products";
import { SOURCE_LINK, Stat } from "./shared";

function evidenceOf(r: Retailer): { url: string; label: string } | null {
  const check = r.vetting.checks.find((c) => c.evidence);
  if (check?.evidence)
    return { url: check.evidence.url, label: check.evidence.publisher };
  if (r.fflPolicySource)
    return { url: r.fflPolicySource.url, label: r.fflPolicySource.publisher };
  return null;
}

export function HealthPanel({
  products,
  platformCount,
  platformTotal,
}: {
  products: MergedProduct[];
  platformCount: number;
  platformTotal: number;
}) {
  const [allRetailers, setAllRetailers] = useState(false);
  const withResearch = products.filter((p) => p.research).length;
  const byClass = FIREARM_TAXONOMY.map((c) => ({
    label: c.label,
    n: firearms.filter((f) => c.types.some((t) => t.id === f.type)).length,
  }));
  const listings =
    firearms.reduce((n, f) => n + f.listings.length, 0) +
    allResearch().reduce((n, r) => n + r.listings.length, 0) +
    catalogItems.reduce((n, i) => n + i.listings.length, 0);
  const vetted = retailers.filter((r) => r.vetting.status === "vetted");
  const unvetted = retailers.filter((r) => r.vetting.status !== "vetted");

  const dated = [
    ...firearms.map((f) => ({
      d: f.lastVerified,
      what: `${f.brand} ${f.model}`,
    })),
    ...allResearch().map((r) => ({ d: r.lastVerified, what: r.productId })),
    ...catalogItems.map((i) => ({
      d: i.lastVerified,
      what: `${i.brand} ${i.name}`,
    })),
  ].sort((a, b) => a.d.localeCompare(b.d));
  const oldest = dated[0];
  const newest = dated[dated.length - 1];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Firearms"
          value={firearms.length}
          detail={byClass
            .map((c) => `${c.n} ${c.label.toLowerCase()}`)
            .join(" · ")}
        />
        <Stat
          label="Products with sourced research"
          value={`${withResearch} / ${products.length}`}
          tone={withResearch < products.length ? "warn" : "accent"}
          detail={`${products.length - withResearch} without research. Counted over ${platformCount} of ${platformTotal} platforms loaded.`}
        />
        <Stat
          label="Listings on file"
          value={listings}
          detail="Where-to-buy links across firearms, products and supplies."
        />
        <Stat
          label="Records rejected at load"
          value={dataIssues.length}
          tone={dataIssues.length > 0 ? "bad" : "accent"}
          detail={
            dataIssues.length > 0
              ? "Listed below; customers never see them."
              : "Every record passed validation."
          }
        />
        <Stat
          label="Retailers vetted"
          value={`${vetted.length} / ${retailers.length}`}
          detail={`${unvetted.length} unvetted`}
          tone={unvetted.length > 0 ? "warn" : "accent"}
        />
        <Stat
          label="Oldest verification"
          value={oldest?.d ?? "n/a"}
          detail={oldest?.what}
        />
        <Stat
          label="Newest verification"
          value={newest?.d ?? "n/a"}
          detail={newest?.what}
        />
        <Stat
          label="Supplies"
          value={catalogItems.length}
          detail="Items with no 3D model."
        />
      </div>

      <div>
        <h3 className="font-display text-lg font-semibold tracking-wide text-fog-50">
          Retailer registry
        </h3>
        <ul className="mt-2 divide-y divide-ink-600 overflow-hidden rounded-lg border border-ink-600 bg-ink-850">
          {(allRetailers ? retailers : retailers.slice(0, 8)).map((r) => {
            const ev = evidenceOf(r);
            const pass = r.vetting.checks.filter((c) => c.pass).length;
            return (
              <li
                key={r.id}
                className="grid gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[minmax(0,1.3fr)_auto_minmax(0,0.8fr)_minmax(0,1fr)] sm:items-center"
              >
                <p className="min-w-0">
                  <span className="font-display font-semibold text-fog-50">
                    {r.name}
                  </span>{" "}
                  <span className="text-xs text-fog-500">{r.domain}</span>
                </p>
                <Badge
                  tone={r.vetting.status === "vetted" ? "ok" : "warn"}
                  className="w-fit"
                >
                  {r.vetting.status === "vetted" ? "Vetted" : "Unvetted"}
                </Badge>
                <p className="gs-num text-xs text-fog-400">
                  {r.vetting.checks.length > 0
                    ? `${pass} of ${r.vetting.checks.length} checks passed`
                    : "No checks recorded"}{" "}
                  · {r.vetting.vettedAt}
                </p>
                <p className="min-w-0 text-sm">
                  {ev ? (
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={SOURCE_LINK}
                    >
                      <span className="truncate">Evidence: {ev.label}</span>
                      <ExternalLink
                        size={12}
                        aria-hidden="true"
                        className="shrink-0"
                      />
                    </a>
                  ) : (
                    <span className="text-fog-500">
                      No evidence link on file
                    </span>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
        {retailers.length > 8 ? (
          <Button
            size="sm"
            className="mt-2"
            onClick={() => setAllRetailers((v) => !v)}
            aria-expanded={allRetailers}
          >
            {allRetailers
              ? "Show fewer retailers"
              : `Show all ${retailers.length} retailers`}
          </Button>
        ) : null}
      </div>

      {dataIssues.length > 0 ? (
        <div>
          <h3 className="font-display text-lg font-semibold tracking-wide text-bad">
            Rejected records ({dataIssues.length})
          </h3>
          <ul className="mt-2 divide-y divide-ink-600 overflow-hidden rounded-lg border border-bad/40 bg-ink-850">
            {dataIssues.map((i) => (
              <li
                key={`${i.set}:${i.id}:${i.problem}`}
                className="px-4 py-2 text-sm"
              >
                <span className="font-mono text-fog-100">
                  {i.set}/{i.id}
                </span>{" "}
                <span className="text-fog-400">{i.problem}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
