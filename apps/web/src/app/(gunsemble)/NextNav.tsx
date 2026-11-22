"use client";

import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useMemo } from "react";
import {
  type Nav,
  NavProvider,
  ROUTE_PATHS,
  type Route,
} from "@/gunsemble/ui/nav";

/** Gives Gunsemble pages client-side navigation through the Next.js router. */
export function NextNav({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const nav = useMemo<Nav>(() => {
    const href = (route: Route, build?: string) =>
      build
        ? `${ROUTE_PATHS[route]}?build=${encodeURIComponent(build)}`
        : ROUTE_PATHS[route];
    const current: Route = pathname.startsWith("/configurator")
      ? "configurator"
      : pathname.startsWith("/dashboard")
        ? "dashboard"
        : "home";
    return {
      href,
      go: (route, build) => router.push(href(route, build)),
      shareUrl: (build) =>
        new URL(href("configurator", build), window.location.href).toString(),
      current,
    };
  }, [router, pathname]);
  return <NavProvider nav={nav}>{children}</NavProvider>;
}
