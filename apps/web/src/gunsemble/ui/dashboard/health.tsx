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
import { dimensionCoverage, dimensionRows } from "../../catalog/dimensions";
import { catalogQuality } from "../../catalog/quality";
import { partTitle } from "../../catalog/title";
import { FIREARM_TAXONOMY, type Retailer } from "../../contracts";
import { Badge } from "../kit/badge";
import { Button } from "../kit/button";
import type { MergedProduct } from "./products";
import { Disclosure, SOURCE_LINK, Stat } from "./shared";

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
  const [detail, setDetail] = useState(false);
  const [registry, setRegistry] = useState(false);
  const [rejected, setRejected] = useState(false);
  const q = catalogQuality();
  const dims = dimensionCoverage();
  const anyDims = firearms.filter((f) => dimensionRows(f).length > 0).length;
  const withSource = products.filter((p) => p.research).length;
  const withMsrp = firearms.filter((f) => f.msrpUsd !== undefined).length;
  const vetted = retailers.filter((r) => r.vetting.status === "vetted");
  const unvetted = retailers.filter((r) => r.vetting.status !== "vetted");
  const listings =
    firearms.reduce((n, f) => n + f.listings.length, 0) +
    allResearch().reduce((n, r) => n + r.listings.length, 0) +
    catalogItems.reduce((n, i) => n + i.listings.length, 0);
  const byClass = FIREARM_TAXONOMY.map((c) => ({
    label: c.label,
    n: q.perClass[c.id] ?? 0,
  }));
  // verification dates only mean something for records someone has read
  const dated = [
    ...firearms
      .filter((f) => f.status === "researched")
      .map((f) => ({ d: f.lastVerified, what: `${f.brand} ${f.model}` })),
    ...allResearch().map((r) => ({ d: r.lastVerified, what: r.productId })),
    ...catalogItems.map((i) => ({
      d: i.lastVerified,
      what: partTitle(i),
    })),
  ].sort((a, b) => a.d.localeCompare(b.d));
  const oldest = dated[0];
  const newest = dated[dated.length - 1];

  return (
    <div className="space-y-6">
      <p className="max-w-3xl text-sm text-fog-400">
        <span className="font-semibold text-fog-200">Listed</span> means the
        model is on file by maker, model and type only. Nobody has read its
        specifications yet, so it has no caliber, price or sources.{" "}
        <span className="font-semibold text-fog-200">Researched</span> means it
        has specifications with at least one source.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Firearms on file" value={q.firearms} tone="accent" />
        <Stat label="Researched with sources" value={q.researched} />
        <Stat
          label="Listed by name only"
          value={q.listed}
          tone={q.listed > 0 ? "warn" : "default"}
          detail="Not yet researched."
        />
        <Stat label="Makers" value={q.makers} />
        <Stat label="Model lines" value={q.families} />
        <Stat
          label="Products with a source on file"
          value={withSource}
          detail={`${products.length - withSource} products without one. Counted over ${platformCount} of ${platformTotal} platforms loaded.`}
        />
        <Stat
          label="Firearms with an MSRP on file"
          value={withMsrp}
          detail={`${q.firearms - withMsrp} without one.`}
        />
        <Stat
          label="Firearms with an overall length on file"
          value={`${dims.overall} of ${q.firearms}`}
          detail={`Catalog data, not analytics. ${anyDims} of ${q.firearms} have at least one dimension on file (barrel length, weight or more).`}
        />
        <Stat
          label="Vetted retailers"
          value={`${vetted.length} of ${retailers.length}`}
          tone={unvetted.length > 0 ? "warn" : "accent"}
          detail={`${unvetted.length} unvetted`}
        />
      </div>

      <div>
        <Disclosure
          open={detail}
          onToggle={() => setDetail(!detail)}
          label="More catalog figures"
        >
          <span className="font-display font-semibold text-fog-50">
            More catalog figures
          </span>{" "}
          <span className="text-xs text-fog-400">
            by class, listings, verification dates, rejected records
          </span>
        </Disclosure>
        {detail ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              label="Firearms by class"
              value={q.firearms}
              detail={byClass
                .map((c) => `${c.n} ${c.label.toLowerCase()}`)
                .join(" · ")}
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
              label="Supplies"
              value={catalogItems.length}
              detail="Items with no 3D model."
            />
            <Stat
              label="Oldest verification"
              value={oldest?.d ?? "n/a"}
              detail={`${oldest?.what ?? ""} (researched records only)`}
            />
            <Stat
              label="Newest verification"
              value={newest?.d ?? "n/a"}
              detail={newest?.what}
            />
          </div>
        ) : null}
      </div>

      <div>
        <Disclosure
          open={registry}
          onToggle={() => setRegistry(!registry)}
          label="Retailer registry"
        >
          <span className="font-display font-semibold text-fog-50">
            Retailer registry
          </span>{" "}
          <span className="text-xs text-fog-400">
            {retailers.length} retailers, with vetting evidence
          </span>
        </Disclosure>
        {registry ? (
          <div className="mt-2">
            <ul className="divide-y divide-ink-600 overflow-hidden rounded-lg border border-ink-600 bg-ink-850">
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
        ) : null}
      </div>

      {dataIssues.length > 0 ? (
        <div>
          <Disclosure
            open={rejected}
            onToggle={() => setRejected(!rejected)}
            label="Rejected records"
          >
            <span className="font-display font-semibold text-bad">
              Rejected records ({dataIssues.length})
            </span>{" "}
            <span className="text-xs text-fog-400">
              failed validation; customers never see them
            </span>
          </Disclosure>
          {rejected ? (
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
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
