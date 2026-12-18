"use client";

import { Info } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { loadAllPlatforms, PLATFORM_ORDER } from "../platforms";
import type { PlatformDef } from "../types";
import { BrandingPanel } from "../ui/dashboard/branding";
import { EngagementPanel } from "../ui/dashboard/engagement";
import { FirearmsTab } from "../ui/dashboard/firearms-tab";
import { HealthPanel } from "../ui/dashboard/health";
import { IntegrationsPanel } from "../ui/dashboard/integrations";
import { groupProducts, mergeProducts } from "../ui/dashboard/products";
import { ProductsTab } from "../ui/dashboard/products-tab";
import { BackButton, Disclosure, Section } from "../ui/dashboard/shared";
import { SuppliesTab } from "../ui/dashboard/supplies-tab";
import { useBrandStyle, Wordmark } from "../ui/kit/brand";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/kit/tabs";
import { AppLink, useNav } from "../ui/nav";
import { ProfileButton } from "../ui/profile/ProfileButton";

export default function DashboardPage() {
  const brand = useBrandStyle();
  const nav = useNav();
  const goBack = () => {
    let from = "";
    try {
      from = new URL(document.referrer).pathname;
    } catch {
      // no referrer
    }
    nav.go(from.startsWith("/configurator") ? "configurator" : "home");
  };
  // tenant settings come from this browser, so render them only after mount
  const [mounted, setMounted] = useState(false);
  const [defs, setDefs] = useState<PlatformDef[] | null>(null);
  useEffect(() => {
    setMounted(true);
    let live = true;
    loadAllPlatforms().then((d) => live && setDefs(d));
    return () => {
      live = false;
    };
  }, []);
  const products = useMemo(() => mergeProducts(defs ?? []), [defs]);
  const groups = useMemo(
    () => groupProducts(defs ?? [], products),
    [defs, products]
  );
  const platformCount = defs?.length ?? 0;
  const [showSample, setShowSample] = useState(false);
  const [showIntegrations, setShowIntegrations] = useState(false);

  return (
    <div style={brand} className="min-h-dvh">
      <header className="border-b border-ink-600 bg-ink-850">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
            <BackButton onClick={goBack}>Back</BackButton>
            <AppLink to="home" className="min-w-0 rounded">
              <Wordmark />
            </AppLink>
            <ProfileButton compact />
            <h1 className="font-display text-xl font-semibold tracking-wide text-fog-50">
              Retailer dashboard
            </h1>
          </div>
          <nav aria-label="Screens" className="flex gap-1 text-sm">
            <AppLink
              to="home"
              className="inline-flex min-h-11 items-center rounded-md px-3 text-fog-300 hover:bg-ink-700 hover:text-fog-50"
            >
              Home
            </AppLink>
            <AppLink
              to="configurator"
              className="inline-flex min-h-11 items-center rounded-md px-3 text-fog-300 hover:bg-ink-700 hover:text-fog-50"
            >
              Configurator
            </AppLink>
          </nav>
        </div>
        <div className="border-t border-warn/30 bg-warn/10">
          <p className="mx-auto flex max-w-6xl items-start gap-2 px-4 py-2 text-sm text-warn sm:px-6">
            <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            Demo dashboard: settings are saved in this browser only
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-4 pb-28 pt-8 sm:px-6">
        {!mounted ? (
          <p className="text-sm text-fog-400">Loading your store settings…</p>
        ) : (
          <>
            <Section
              id="branding"
              eyebrow="Store branding"
              title="How your store looks"
              note="Changes are saved as you type and show on the customer screens straight away."
            >
              <BrandingPanel />
            </Section>

            <Section
              id="catalog"
              eyebrow="Catalog visibility"
              title="What your customers can see"
              note="Hidden entries disappear from the configurator for customers of this store. Nothing is deleted."
            >
              <Tabs defaultValue="firearms">
                <TabsList>
                  <TabsTrigger value="firearms" className="min-h-12">
                    Firearms
                  </TabsTrigger>
                  <TabsTrigger value="products" className="min-h-12">
                    <span className="sm:hidden">Parts</span>
                    <span className="max-sm:hidden">Accessories and parts</span>
                  </TabsTrigger>
                  <TabsTrigger value="supplies" className="min-h-12">
                    Supplies
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="firearms">
                  <FirearmsTab />
                </TabsContent>
                <TabsContent value="products">
                  <ProductsTab
                    products={products}
                    loading={defs === null}
                    groups={groups}
                    platformCount={platformCount}
                    platformTotal={PLATFORM_ORDER.length}
                  />
                </TabsContent>
                <TabsContent value="supplies">
                  <SuppliesTab />
                </TabsContent>
              </Tabs>
            </Section>

            <Section
              id="health"
              eyebrow="Catalog health"
              title="What the catalog is built on"
              note="Computed from the data loaded in this page."
            >
              <HealthPanel
                products={products}
                platformCount={platformCount}
                platformTotal={PLATFORM_ORDER.length}
              />
            </Section>

            <Section
              id="engagement"
              eyebrow="Customer engagement"
              title="What analytics would show"
            >
              <EngagementPanel
                products={products}
                open={showSample}
                onToggle={() => setShowSample(!showSample)}
              />
            </Section>

            <Section
              id="integrations"
              eyebrow="Integrations"
              title="Not built yet"
              note="None of these work today. This is how each would connect."
            >
              <Disclosure
                open={showIntegrations}
                onToggle={() => setShowIntegrations(!showIntegrations)}
                label="Show the planned integrations"
              >
                <span className="font-display font-semibold text-fog-50">
                  Show the planned integrations
                </span>
              </Disclosure>
              {showIntegrations ? (
                <div className="mt-3">
                  <IntegrationsPanel />
                </div>
              ) : null}
            </Section>
          </>
        )}
      </main>
    </div>
  );
}
