import { getFirearm } from "../../catalog";
import type { PlatformId } from "../../contracts";
import { useStore } from "../../state/store";
import { usePageUi } from "./uiState";

/** Key of the part a slot put on the model, if anything is fitted there. */
export function partForSlot(slotId: string): string | null {
  const { assembly, build } = useStore.getState();
  const pick = build?.picks[slotId];
  const parts = assembly.parts.filter((p) => p.slot === slotId);
  return (parts.find((p) => p.product?.id === pick) ?? parts[0])?.key ?? null;
}

/** Open a slot's choices and point at its part on the model. */
export function focusSlot(slotId: string, highlight: string | null = null) {
  usePageUi.getState().openSlot(slotId, highlight);
  const key = partForSlot(slotId);
  if (key) useStore.getState().select(key);
}

/** Fit a product (or nothing) to a slot and keep its part selected. */
export function pick(slotId: string, productId: string | null) {
  useStore.getState().setPick(slotId, productId);
  useStore.getState().select(partForSlot(slotId));
}

/** Open a catalog firearm; once it is on screen, go to its loadout. */
export async function chooseFirearm(id: string) {
  await useStore.getState().openFirearm(id);
  const s = useStore.getState();
  if (s.status === "ready" && s.build?.firearmId === id) {
    usePageUi.setState({
      leftMode: "loadout",
      phoneTab: "loadout",
      browserOpen: false,
    });
  }
}

/**
 * Show a part from search in its slot. When it belongs to another kind of
 * firearm, open the one the customer last had of that kind (or the generic
 * model) first. Resolves false if that firearm could not be opened.
 */
export async function showPart(
  platform: PlatformId,
  slotId: string,
  productId: string
): Promise<boolean> {
  const st = useStore.getState();
  if (st.def?.id !== platform || st.status !== "ready") {
    const last = usePageUi.getState().lastFirearm[platform];
    if (last && getFirearm(last)) await st.openFirearm(last);
    else await st.openPlatform(platform);
    const after = useStore.getState();
    if (after.status !== "ready" || after.def?.id !== platform) return false;
  }
  focusSlot(slotId, productId);
  return true;
}
