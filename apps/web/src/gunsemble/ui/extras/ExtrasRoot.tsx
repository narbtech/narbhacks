"use client";

import { useExtras } from "../../state/extras";
import { OpticsGuide } from "./OpticsGuide";
import { StatesDialog } from "./StatesDialog";

/**
 * Hosts the full-screen panels the build summary opens. Mounted once by
 * AppChrome on every screen; renders nothing until a panel is open.
 */
export default function ExtrasRoot() {
  const panel = useExtras((s) => s.panel);
  if (panel === "guide") return <OpticsGuide />;
  if (panel === "states") return <StatesDialog />;
  return null;
}
