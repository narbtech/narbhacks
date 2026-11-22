import {
  Cog,
  Crosshair,
  Flashlight,
  Hand,
  Layers,
  MoveRight,
  Palette,
  Telescope,
} from "lucide-react";
import type { GroupId } from "./categories";

/** One icon per category, shared by the desktop bar and the phone's tiles. */
export const GROUP_ICONS: Record<GroupId, typeof Crosshair> = {
  firearm: Crosshair,
  optics: Telescope,
  barrel: MoveRight,
  stock: Hand,
  accessories: Flashlight,
  magazine: Layers,
  internals: Cog,
  finish: Palette,
};
