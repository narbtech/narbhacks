/**
 * Props of the self-contained configurator panels, agreed up front so the page
 * shell and the panels can be built in parallel.
 */
import type { RegulatoryTag } from "../../contracts";

/** What the customer wants to be taken to. */
export type FindTarget =
  | {
      kind: "product";
      /** Platform product id, or a catalog item id. */
      productId: string;
      /** Brand and name, used to build retailer search links. */
      query: string;
      regulatory: RegulatoryTag[];
      /** What kind of seller carries it. */
      sells: "accessories" | "ammunition";
    }
  | {
      kind: "firearm";
      firearmId: string;
      query: string;
      regulatory: RegulatoryTag[];
      sells: "firearms";
    };

export interface FindPanelProps {
  target: FindTarget;
  /** Firearm the item would go on, for the compatibility step. */
  firearmId?: string | null;
  /** Look straight away instead of waiting for the button: for a panel the customer just asked to open. */
  autoStart?: boolean;
}

export interface DialogProps {
  open: boolean;
  onOpenChange(open: boolean): void;
}
