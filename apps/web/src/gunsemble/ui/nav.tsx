"use client";

import { createContext, type ReactNode, useContext } from "react";

/** The app's three screens. */
export type Route = "home" | "configurator" | "dashboard";

export const ROUTE_PATHS: Record<Route, string> = {
  home: "/",
  configurator: "/configurator",
  dashboard: "/dashboard",
};

export interface Nav {
  /** Address for a route, with an optional build code to open in the configurator. */
  href(route: Route, build?: string): string;
  /** Client-side navigation where the host supports it; plain links otherwise. */
  go(route: Route, build?: string): void;
  /**
   * Full address that reopens a build, for sharing. Null where the page's
   * address cannot carry one (the single-file preview).
   */
  shareUrl(build: string): string | null;
  current: Route;
}

const fallback: Nav = {
  href: (route, build) =>
    build
      ? `${ROUTE_PATHS[route]}?build=${encodeURIComponent(build)}`
      : ROUTE_PATHS[route],
  go(route, build) {
    window.location.assign(this.href(route, build));
  },
  shareUrl(build) {
    return new URL(
      this.href("configurator", build),
      window.location.href
    ).toString();
  },
  current: "home",
};

const NavContext = createContext<Nav>(fallback);

/**
 * How pages link to each other. The Next.js app supplies its router; the
 * single-file preview build supplies hash navigation; pages use `useNav`
 * and `AppLink` and never import a router directly.
 */
export function NavProvider({
  nav,
  children,
}: {
  nav: Nav;
  children: ReactNode;
}) {
  return <NavContext.Provider value={nav}>{children}</NavContext.Provider>;
}

export const useNav = () => useContext(NavContext);

export function AppLink({
  to,
  build,
  className,
  children,
  ...rest
}: {
  to: Route;
  build?: string;
  className?: string;
  children: ReactNode;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const nav = useNav();
  return (
    <a
      href={nav.href(to, build)}
      className={className}
      onClick={(e) => {
        // let the browser handle new-tab clicks
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        nav.go(to, build);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
