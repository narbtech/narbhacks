"use client";

import { lazy, Suspense } from "react";
import { useExtras } from "../../state/extras";
import { OpticsGuide } from "./OpticsGuide";
import { StatesDialog } from "./StatesDialog";

/** The co-witness view is the heaviest panel (the sight picture drawing), so it loads on first open. */
const CowitnessView = lazy(() => import("../cowitness/CowitnessView"));

/**
 * Hosts the full-screen panels the build summary opens. Mounted once by
 * AppChrome on every screen; renders nothing until a panel is open.
 */
export default function ExtrasRoot() {
  const panel = useExtras((s) => s.panel);
  if (panel === "cw")
    return (
      <Suspense fallback={null}>
        <CowitnessView />
      </Suspense>
    );
  if (panel === "guide") return <OpticsGuide />;
  if (panel === "states") return <StatesDialog />;
  return null;
}
