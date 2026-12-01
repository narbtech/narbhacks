/**
 * Entry point for the single-file preview build (scripts/build-preview.mjs).
 *
 * The same three pages the Next.js app serves, mounted without a server and
 * navigated by URL hash (#home, #configurator, #dashboard). It exists so the
 * whole product can be shared as one private page before any domain or
 * hosting is set up. Catalog research, compatibility checks and the demo
 * discovery agents all run in the browser, so nothing is lost.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { useStore } from "../state/store";
import { AppChrome } from "../ui/chrome/AppChrome";
import { type Nav, NavProvider, type Route } from "../ui/nav";

// Each page is its own chunk, so the landing page does not carry the 3D
// engine. (The single-file build inlines every chunk, so it still works from
// disk.)
const LandingPage = lazy(() => import("../pages/LandingPage"));
const ConfiguratorPage = lazy(() => import("../pages/ConfiguratorPage"));
const DashboardPage = lazy(() => import("../pages/DashboardPage"));

/** Matches the loading line in the page's own HTML, so nothing jumps. */
function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-ink-950">
      <p className="gs-eyebrow animate-pulse">Loading Gunsemble</p>
    </div>
  );
}

const ROUTES: Route[] = ["home", "configurator", "dashboard"];

function routeFromHash(): Route {
  const name = window.location.hash.replace(/^#/, "");
  return (ROUTES as string[]).includes(name) ? (name as Route) : "home";
}

function PreviewApp() {
  const [route, setRoute] = useState<Route>(routeFromHash);

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const nav = useMemo<Nav>(
    () => ({
      href: (to) => `#${to}`,
      go(to, build) {
        // a hash can only carry the page name here, so hand the build over directly
        if (build) void useStore.getState().openCode(build);
        if (routeFromHash() !== to) window.location.hash = to;
        setRoute(to);
        window.scrollTo(0, 0);
      },
      // this page's address cannot carry a build, so links to builds are not offered
      shareUrl: () => null,
      current: route,
    }),
    [route]
  );

  return (
    <NavProvider nav={nav}>
      <Suspense fallback={<Loading />}>
        {route === "configurator" ? (
          <ConfiguratorPage />
        ) : route === "dashboard" ? (
          <DashboardPage />
        ) : (
          <LandingPage />
        )}
      </Suspense>
      <AppChrome />
    </NavProvider>
  );
}

const mount = document.getElementById("gunsemble");
if (mount) createRoot(mount).render(<PreviewApp />);
