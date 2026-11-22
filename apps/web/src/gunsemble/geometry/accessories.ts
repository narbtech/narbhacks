/**
 * Rail-mounted accessories: optics, sights, lights, lasers, grips, bipods.
 *
 * Every accessory is modelled in its own mounting frame:
 *   - the surface it clamps to (rail top, or the slide's optic deck) is y = 0
 *   - it is centred on x = 0 / z = 0, with +X towards the muzzle
 * The platform assembler then places and rolls it onto the right rail.
 */
import type { Emitter } from "../types";
import { GADGETS } from "./gadgets";
import { Kit, type PartGeo, railClamp, rbox } from "./kit";
import { OPTICS } from "./optics";
import { PISTOL_ACCESSORIES } from "./pistolAccessories";

export interface AccessoryModel {
  geo: PartGeo;
  /** Mount footprint along the rail relative to the mount centre: [rear, front] in mm. */
  span: [number, number];
  emitters?: Emitter[];
}

export type AccessoryBuilder = () => AccessoryModel;

const BUILDERS: Record<string, AccessoryBuilder> = {
  ...OPTICS,
  ...GADGETS,
  ...PISTOL_ACCESSORIES,
};

const built = new Map<string, AccessoryModel>();

/** Model for a catalog `p.model` id. Unknown ids get a plain block so a missing model is obvious. */
export function accessory(id: string): AccessoryModel {
  let m = built.get(id);
  if (!m) {
    const b = BUILDERS[id];
    m = b
      ? b()
      : {
          geo: new Kit()
            .add("black", railClamp(40), rbox(-22, 22, 6, 34, -14, 14, 3))
            .build(),
          span: [-20, 20],
        };
    built.set(id, m);
  }
  return m;
}

export const hasAccessoryModel = (id: string) => id in BUILDERS;
