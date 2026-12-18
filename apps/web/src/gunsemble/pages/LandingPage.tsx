"use client";

import { useBrandStyle } from "../ui/kit/brand";
import { Compatibility } from "../ui/site/Compatibility";
import { DemoRequest } from "../ui/site/DemoRequest";
import { Discovery } from "../ui/site/Discovery";
import { ForRetailers } from "../ui/site/ForRetailers";
import { Hero } from "../ui/site/Hero";
import { HowItWorks } from "../ui/site/HowItWorks";
import { MakersStrip } from "../ui/site/MakersStrip";
import { SiteFooter, SiteHeader } from "../ui/site/SiteChrome";
import { SiteStyles } from "../ui/site/SiteStyles";

/** Product page for store owners evaluating Gunsemble, with the customer experience live in the hero. */
export default function LandingPage() {
  const brand = useBrandStyle();
  return (
    <div
      className="gs-site min-h-dvh overflow-x-clip bg-ink-950 pb-20"
      style={brand}
    >
      <SiteStyles />
      <SiteHeader />
      <main>
        <Hero />
        <MakersStrip />
        <HowItWorks />
        <Compatibility />
        <Discovery />
        <ForRetailers />
        <DemoRequest />
      </main>
      <SiteFooter />
    </div>
  );
}
