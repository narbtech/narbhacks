/**
 * Entry point for the single-file preview build (scripts/build-preview.mjs).
 *
 * The same three pages the Next.js app serves, mounted without a server and
 * navigated by URL hash (#home, #configurator, #dashboard). It exists so the
 * whole product can be shared as one private page before any domain or
 * hosting is set up. Catalog research, compatibility checks and the demo
 * discovery agents all run in the browser, so nothing is lost.
 */
import { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import ConfiguratorPage from "../pages/ConfiguratorPage";
import DashboardPage from "../pages/DashboardPage";
import LandingPage from "../pages/LandingPage";
import { useStore } from "../state/store";
import { AppChrome } from "../ui/chrome/AppChrome";
import { type Nav, NavProvider, type Route } from "../ui/nav";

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
      {route === "configurator" ? (
        <ConfiguratorPage />
      ) : route === "dashboard" ? (
        <DashboardPage />
      ) : (
        <LandingPage />
      )}
      <AppChrome />
    </NavProvider>
  );
}

const mount = document.getElementById("gunsemble");
if (mount) createRoot(mount).render(<PreviewApp />);
