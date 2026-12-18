"use client";

import dynamic from "next/dynamic";

/** Shown while a page's code (and, for the configurator, the 3D engine) loads. */
function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-ink-950">
      <p className="gs-eyebrow animate-pulse">Loading Gunsemble</p>
    </div>
  );
}

// Every page reads saved builds and store branding from this browser, and the
// configurator needs WebGL, so they render on the client.
const pages = {
  home: dynamic(() => import("@/gunsemble/pages/LandingPage"), {
    ssr: false,
    loading: Loading,
  }),
  configurator: dynamic(() => import("@/gunsemble/pages/ConfiguratorPage"), {
    ssr: false,
    loading: Loading,
  }),
  dashboard: dynamic(() => import("@/gunsemble/pages/DashboardPage"), {
    ssr: false,
    loading: Loading,
  }),
};

export function PageLoader({ page }: { page: keyof typeof pages }) {
  const Page = pages[page];
  return <Page />;
}
