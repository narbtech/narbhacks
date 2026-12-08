import { slotOption } from "../../catalog/factory";
import { TOP_OPTICS, type TopOptic } from "../../catalog/research/top-optics";
import {
  isPistolPlatform,
  topOptic,
  topOpticFor,
} from "../../catalog/topOptics";
import { type CowitnessSettings, useExtras } from "../../state/extras";
import { encodeBuild } from "../../state/share";
import { useStore } from "../../state/store";
import type { PlatformDef } from "../../types";
import { ironById, ironFromBuild, ironMode } from "./irons";

/** The zoom steps offered for a magnified optic: "1-6x" gives 1, 2, 4 and 6. */
export function opticZooms(mag: string | null | undefined): number[] {
  const m = /([\d.]+)(?:\s*-\s*([\d.]+))?/.exec(mag || "");
  if (!m) return [1];
  const lo = Number.parseFloat(m[1]);
  const hi = m[2] ? Number.parseFloat(m[2]) : null;
  if (!hi) return [lo];
  const a = [lo];
  let x = lo * 2;
  while (x < hi * 0.8) {
    a.push(Math.round(x));
    x *= 2;
  }
  a.push(hi);
  return a;
}

/**
 * Starting settings for optic o: its first reticle and colour, a typical
 * target distance, and the iron sights on the build. The sight, light, view
 * zoom and focus choices carry over from prev when the optic is switched.
 */
export function cowitnessInit(
  o: TopOptic,
  pistol: boolean,
  magOd: TopOptic | null,
  prev?: CowitnessSettings
): CowitnessSettings {
  const z = o.mag ? opticZooms(o.mag) : [1];
  const plat = pistol ? "pistol" : "rifle";
  const ironId = prev?.iron ? prev.iron : ironFromBuild(plat);
  const iron = ironId === "none" ? null : ironById(ironId);
  const which = prev?.which
    ? prev.which
    : o.cw === "none"
      ? "none"
      : pistol
        ? "both"
        : "front";
  return {
    optic: o.id,
    ret: o.ret[0] ? o.ret[0].id : null,
    col: o.col[0] ? o.col[0] : "red",
    dist: o.mag ? 100 : pistol ? 15 : 25,
    mode: ironMode(iron, o),
    zoom: z[0],
    magId: magOd ? magOd.id : null,
    magOn: false,
    iron: ironId,
    ironCol: prev ? prev.ironCol || null : null,
    ironRcol: prev ? prev.ironRcol || null : null,
    which,
    trit: prev ? prev.trit || "all" : "all",
    light: prev ? prev.light || "day" : "day",
    vz: prev ? prev.vz || 1 : 1,
    focus: prev ? prev.focus || "target" : "target",
  };
}

/** The catalog id under which a top-50 optic can go on this platform's slot, if it can. */
export function availableOpticId(
  def: PlatformDef | null | undefined,
  o: TopOptic,
  slotId: string
): string | null {
  const slot = def?.slots.find((x) => x.id === slotId);
  if (!slot) return null;
  return (
    [...(o.catIds ?? []), `gx-${o.id}`].find((id) =>
      slot.options.some((op) => op.id === id)
    ) ?? null
  );
}

/**
 * Open the co-witness view: on optic opticId, else the optic on the build,
 * else a typical one for the platform. The camera moves to the sights.
 */
export function openCowitnessNow(opticId?: string): void {
  try {
    const st = useStore.getState();
    const { def, build } = st;
    const pistol = !!def && isPistolPlatform(def.id);
    const cur =
      def && build ? topOpticFor(slotOption(def, build, "optic")) : null;
    const mag =
      def && build ? topOpticFor(slotOption(def, build, "magnifier")) : null;
    const o =
      (opticId && topOptic(opticId)) ||
      cur ||
      topOptic(pistol ? "holo-507c" : "holo-510c") ||
      TOP_OPTICS[0];
    useExtras.setState({
      panel: "cw",
      cwMin: false,
      cw: cowitnessInit(o, pistol, mag),
    });
    st.setView("shooter");
  } catch {
    // the view stays closed rather than breaking the page
  }
}

/**
 * Show optic o on the 3D model while the co-witness view is open (as a
 * preview, so the build itself does not change), or go back to the build
 * when o is the optic already on it or cannot go on this platform.
 */
export function previewCowitnessOptic(o: TopOptic): void {
  try {
    const st = useStore.getState();
    const { def, build } = st;
    if (!def || !build) return;
    const id = availableOpticId(def, o, "optic");
    if (id && build.picks.optic !== id) {
      const b = { ...build, picks: { ...build.picks, optic: id } };
      st.showPreview(`Co-witness: ${o.b} ${o.n}`, encodeBuild(b, def));
      useExtras.setState({ cwPrev: true });
    } else if (useExtras.getState().cwPrev) {
      st.showPreview("", null);
      useExtras.setState({ cwPrev: false });
    }
    setTimeout(() => {
      try {
        useStore.getState().setView("shooter");
      } catch {
        // the page moved on
      }
    }, 60);
  } catch {
    // the 3D model keeps showing the build
  }
}
