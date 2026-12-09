import { zeroStart } from "../../catalog/zero";
import { useExtras } from "../../state/extras";
import { useStore } from "../../state/store";

/** Open the zero and holdover card for the build on screen (nothing happens when its cartridge is not known). */
export function openZeroCard(): void {
  try {
    const { def, build } = useStore.getState();
    if (!def || !build) return;
    const ex = useExtras.getState();
    const zero = zeroStart(def, build, ex.cartPick, ex.ammoLoad);
    if (!zero) return;
    useExtras.setState({ panel: "zero", zero });
  } catch {
    // a build the card cannot read keeps the summary as it is
  }
}
