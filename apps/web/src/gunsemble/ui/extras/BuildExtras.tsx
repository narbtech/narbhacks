"use client";

import { useMemo } from "react";
import { getFirearm } from "../../catalog";
import { buildFeatures } from "../../catalog/laws";
import { buildWeight } from "../../catalog/weights";
import { balancePoint } from "../../scene/balance";
import { useStore } from "../../state/store";
import { AmmoSection } from "../owner/AmmoSection";
import { RecallBanner } from "../owner/RecallSection";
import { LawSection } from "./LawSection";
import { MountingSection } from "./MountingSection";
import { WeightSection } from "./WeightSection";

/**
 * The build summary's extra sections: the maker's safety notices (when there
 * are any), weight and balance, ammo and performance, the build checked
 * against a state's laws, and how the optic mounts. Shown in the build panel
 * under the price list.
 */
export default function BuildExtras() {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const assembly = useStore((s) => s.assembly);
  const wt = useMemo(() => {
    try {
      return def && build ? buildWeight(def, build) : null;
    } catch {
      return null;
    }
  }, [def, build]);
  const bal = useMemo(
    () => (wt && def && build ? balancePoint(def, build, assembly, wt) : null),
    [wt, def, build, assembly]
  );
  const X = useMemo(() => {
    try {
      return def && build ? buildFeatures(def, build) : null;
    } catch {
      return null;
    }
  }, [def, build]);
  if (!def || !build) return null;
  return (
    <>
      <RecallBanner build={build} />
      {wt ? <WeightSection wt={wt} bal={bal} /> : null}
      <AmmoSection def={def} build={build} wt={wt} />
      {X ? <LawSection X={X} oal={bal ? bal.oal : null} /> : null}
      <MountingSection
        def={def}
        build={build}
        fa={wt ? wt.fa : getFirearm(build.firearmId)}
      />
    </>
  );
}
