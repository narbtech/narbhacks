"use client";

import { lazy, Suspense } from "react";
import { useExtras } from "../../state/extras";
import { OpticsGuide } from "./OpticsGuide";
import { StatesDialog } from "./StatesDialog";

/** The co-witness view is the heaviest panel (the sight picture drawing), so it loads on first open. */
const CowitnessView = lazy(() => import("../cowitness/CowitnessView"));
/** The zero card (with its ballistics solver) and the owner file load on first open too. */
const ZeroPanel = lazy(() => import("../owner/ZeroPanel"));
const OwnerPanel = lazy(() => import("../owner/OwnerPanel"));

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
  if (panel === "zero")
    return (
      <Suspense fallback={null}>
        <ZeroPanel />
      </Suspense>
    );
  if (panel === "owner")
    return (
      <Suspense fallback={null}>
        <OwnerPanel />
      </Suspense>
    );
  return null;
}
