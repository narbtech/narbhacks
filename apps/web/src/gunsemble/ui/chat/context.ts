import type { AssistantContext } from "../../assistant";
import type { FinderContext } from "../../assistant/finder";
import { getFirearm } from "../../catalog";
import { buildPrice } from "../../catalog/buildPrice";
import { verdictForProduct } from "../../compat/verdicts";
import type { Firearm } from "../../contracts";
import { isLoaded, platform } from "../../platforms";
import { useLibrary } from "../../state/library";
import { decodeBuild, parseHeader } from "../../state/share";
import { useStore } from "../../state/store";
import { useTenant } from "../../state/tenant";
import type { Route } from "../nav";

/** The catalog assistant's view of the open build, read fresh from the stores. */
function assistantContext(): AssistantContext {
  const s = useStore.getState();
  const { def, build, assembly } = s;
  const firearm: Firearm | undefined = getFirearm(build?.firearmId);
  const savedBuilds = useLibrary.getState().builds.map((b) => {
    const header = parseHeader(b.code);
    const fa = getFirearm(b.firearmId);
    let totalUsd = 0;
    if (header && isLoaded(header.platform)) {
      try {
        const d = platform(header.platform);
        const decoded = decodeBuild(b.code, d);
        if (decoded) totalUsd = buildPrice(d, decoded).total;
      } catch {
        totalUsd = 0;
      }
    }
    return {
      id: b.id,
      name: b.name,
      summary: fa ? `${fa.brand} ${fa.model}` : (header?.platform ?? "Build"),
      totalUsd,
    };
  });
  const part = s.selected
    ? assembly.parts.find((p) => p.key === s.selected)
    : undefined;
  const selected =
    part?.slot && part.product
      ? { slotId: part.slot, productId: part.product.id }
      : undefined;
  return {
    platform: def,
    build,
    firearm,
    savedBuilds,
    hiddenProductIds: useTenant.getState().tenant.hiddenProductIds,
    selected,
    verdictFor: (slotId, product) => {
      const slot = def?.slots.find((x) => x.id === slotId);
      if (!def || !build || !slot) {
        return {
          state: "UNVERIFIED",
          headline: "Fit not verified",
          reasons: [],
          evidence: [],
        };
      }
      return verdictForProduct(def, build, slot, product);
    },
  };
}

/** What the finder may read: the screen, the open firearm and the retailer's hidden entries. */
export function buildFinderContext(screen: Route): FinderContext {
  const s = useStore.getState();
  const tenant = useTenant.getState().tenant;
  const open = screen === "configurator" && s.status === "ready" && !!s.def;
  return {
    screen,
    firearm: open ? getFirearm(s.build?.firearmId) : undefined,
    assistant: open ? assistantContext : undefined,
    hiddenFirearmIds: tenant.hiddenFirearmIds,
    hiddenProductIds: tenant.hiddenProductIds,
  };
}
