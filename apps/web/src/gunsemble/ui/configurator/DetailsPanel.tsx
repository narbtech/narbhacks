"use client";

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Focus,
  ScanSearch,
  X,
} from "lucide-react";
import {
  catalogItems,
  getFirearm,
  getResearch,
  isFoundFirearm,
} from "../../catalog";
import { verdictForItem, verdictForProduct } from "../../compat/verdicts";
import { PRODUCT_CATEGORIES } from "../../contracts";
import { selectShown, useStore } from "../../state/store";
import type { PartInstance } from "../../types";
import { money } from "../format";
import { Button } from "../kit/button";
import { Dimensions } from "./Dimensions";
import { FindPanel } from "./FindPanel";
import { FitmentBlock } from "./FitmentBlock";
import { ListedNotice } from "./ListedNotice";
import {
  firearmTarget,
  itemTarget,
  nounFor,
  Price,
  productTarget,
  SectionTitle,
  SourceLink,
  SpecList,
  typeLabel,
} from "./shared";
import { usePageUi } from "./uiState";
import { VariantPicker } from "./VariantPicker";

/** Details of the selected part, the chosen supply item, or else the firearm itself. */
export function DetailsPanel() {
  const selected = useStore((s) => s.selected);
  const parts = useStore((s) => selectShown(s).assembly.parts);
  const itemId = usePageUi((s) => s.itemId);
  const part = selected ? parts.find((p) => p.key === selected) : undefined;
  if (part) return <PartDetails part={part} />;
  const item = itemId ? catalogItems.find((i) => i.id === itemId) : undefined;
  if (item) return <ItemDetails itemId={item.id} />;
  return <FirearmDetails />;
}

function Heading({
  eyebrow,
  brand,
  name,
  onClose,
}: {
  eyebrow: string;
  brand?: string;
  name: string;
  onClose?(): void;
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <p className="gs-eyebrow">{eyebrow}</p>
        {brand ? (
          <p className="mt-1 font-display text-xs font-semibold uppercase tracking-[0.16em] text-fog-400">
            {brand}
          </p>
        ) : null}
        <h2 className="font-display text-xl font-semibold leading-tight text-fog-50">
          {name}
        </h2>
      </div>
      {onClose ? (
        <Button
          size="icon"
          variant="ghost"
          aria-label="Clear selection"
          onClick={onClose}
        >
          <X size={16} />
        </Button>
      ) : null}
    </div>
  );
}

function PartDetails({ part }: { part: PartInstance }) {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const isolate = useStore((s) => s.isolate);
  const hidden = useStore((s) => !!s.hidden[part.key]);
  const previewing = useStore((s) => !!s.preview);
  const st = useStore.getState();
  const slot = part.slot
    ? def?.slots.find((s) => s.id === part.slot)
    : undefined;
  const product = part.product;
  const research = product ? getResearch(product.id) : undefined;
  const verdict =
    def && build && slot && product && !previewing
      ? verdictForProduct(def, build, slot, product)
      : null;
  const offset = part.slot ? (build?.offsets[part.slot] ?? 0) : 0;

  return (
    <div className="space-y-5 p-4">
      <Heading
        eyebrow={slot ? slot.label : part.group}
        brand={product?.brand}
        name={product ? product.name : part.name}
        onClose={() => st.select(null)}
      />
      {product ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Price product={product} />
          {research?.sku ? (
            <span className="font-mono text-xs text-fog-400">
              SKU {research.sku}
            </span>
          ) : null}
        </div>
      ) : null}
      <p className="text-sm leading-relaxed text-fog-300">
        {product?.blurb ?? part.blurb}
      </p>
      {product && part.blurb && product.blurb !== part.blurb ? (
        <p className="text-xs leading-relaxed text-fog-500">{part.blurb}</p>
      ) : null}

      <div className="grid grid-cols-3 gap-2">
        <Button
          size="sm"
          variant={isolate ? "primary" : "secondary"}
          aria-pressed={isolate}
          onClick={() => st.setIsolate(!isolate)}
        >
          <ScanSearch size={14} aria-hidden="true" /> Isolate
        </Button>
        <Button
          size="sm"
          variant="secondary"
          aria-pressed={hidden}
          onClick={() => st.toggleHidden(part.key)}
        >
          {hidden ? (
            <Eye size={14} aria-hidden="true" />
          ) : (
            <EyeOff size={14} aria-hidden="true" />
          )}
          {hidden ? "Show" : "Hide"}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => st.focusOn(part.key)}
        >
          <Focus size={14} aria-hidden="true" /> Zoom to
        </Button>
      </div>

      {part.travel && part.slot && !previewing ? (
        <section>
          <SectionTitle>Rail position</SectionTitle>
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="outline"
              aria-label="Move one rail slot rearward"
              disabled={offset <= part.travel.min}
              onClick={() => part.slot && st.nudge(part.slot, -1)}
            >
              <ChevronLeft size={16} />
            </Button>
            <p className="flex-1 text-center">
              <span className="gs-num text-lg font-semibold text-fog-50">
                {offset > 0 ? `+${offset}` : offset}
              </span>
              <span className="block text-xs text-fog-500">
                rail slots from the default spot
              </span>
            </p>
            <Button
              size="icon"
              variant="outline"
              aria-label="Move one rail slot forward"
              disabled={offset >= part.travel.max}
              onClick={() => part.slot && st.nudge(part.slot, 1)}
            >
              <ChevronRight size={16} />
            </Button>
          </div>
        </section>
      ) : null}

      {verdict ? <FitmentBlock verdict={verdict} /> : null}

      {research ? (
        <section>
          <SectionTitle>Documented specs</SectionTitle>
          <SpecList rows={research.specs} />
          {research.inferred ? (
            <p className="mt-2 text-xs leading-relaxed text-fog-500">
              Inferred, not from a source: {research.inferred}
            </p>
          ) : null}
          <ul className="mt-2 space-y-1">
            {research.sources.map((s) => (
              <li key={s.url}>
                <SourceLink source={s} />
              </li>
            ))}
          </ul>
        </section>
      ) : product ? (
        <p className="text-xs leading-relaxed text-fog-500">
          No documented specs on file for this product yet.
        </p>
      ) : null}

      {product && !previewing ? (
        <section>
          <SectionTitle>
            Take me to this {nounFor(product.category ?? slot?.category)}
          </SectionTitle>
          <FindPanel
            target={productTarget(product, slot?.category)}
            firearmId={build?.firearmId ?? null}
          />
        </section>
      ) : null}
    </div>
  );
}

function ItemDetails({ itemId }: { itemId: string }) {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const clear = () => usePageUi.setState({ itemId: null });
  const item = catalogItems.find((i) => i.id === itemId);
  if (!item) return null;
  const verdict = def && build ? verdictForItem(item, def, build) : null;
  return (
    <div className="space-y-5 p-4">
      <Heading
        eyebrow={PRODUCT_CATEGORIES[item.category]}
        brand={item.brand}
        name={item.name}
        onClose={clear}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {item.msrpUsd ? (
          <span className="inline-flex items-baseline gap-1.5">
            <span className="gs-num text-sm font-semibold text-fog-50">
              {money(item.msrpUsd)}
            </span>
            <span className="font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-fog-300">
              MSRP
            </span>
          </span>
        ) : null}
        {item.sku ? (
          <span className="font-mono text-xs text-fog-400">SKU {item.sku}</span>
        ) : null}
      </div>
      <p className="text-sm leading-relaxed text-fog-300">{item.summary}</p>
      <p className="text-xs text-fog-500">
        Catalog item: there is no 3D model of it.
      </p>
      {verdict ? <FitmentBlock verdict={verdict} /> : null}
      <section>
        <SectionTitle>Documented specs</SectionTitle>
        <SpecList rows={item.specs} />
        <ul className="mt-2 space-y-1">
          {item.sources.map((s) => (
            <li key={s.url}>
              <SourceLink source={s} />
            </li>
          ))}
        </ul>
      </section>
      <section>
        <SectionTitle>Take me to this {nounFor(item.category)}</SectionTitle>
        <FindPanel
          target={itemTarget(item)}
          firearmId={build?.firearmId ?? null}
        />
      </section>
    </div>
  );
}

function FirearmDetails() {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  if (!def || !build)
    return <p className="p-4 text-sm text-fog-400">Nothing is open yet.</p>;
  const firearm = getFirearm(build.firearmId);
  if (!firearm) {
    return (
      <div className="space-y-4 p-4">
        <Heading eyebrow="Generic platform preview" name={def.name} />
        <p className="text-sm leading-relaxed text-fog-300">{def.blurb}</p>
        <p className="text-sm leading-relaxed text-fog-400">
          This build is not tied to a catalog firearm, so there are no model
          facts or sellers to show. Choose a firearm to see its documented
          specs.
        </p>
      </div>
    );
  }
  const type = typeLabel(firearm.type);
  const listed = firearm.status === "listed";
  const facts = [
    ...(firearm.caliber ? [{ label: "Caliber", value: firearm.caliber }] : []),
    ...(firearm.action ? [{ label: "Action", value: firearm.action }] : []),
    ...(firearm.capacity
      ? [{ label: "Capacity", value: `${firearm.capacity} rounds` }]
      : []),
    ...(firearm.barrelLengthIn
      ? [{ label: "Barrel length", value: `${firearm.barrelLengthIn} in` }]
      : []),
    ...(firearm.weightOz
      ? [{ label: "Weight", value: `${firearm.weightOz} oz` }]
      : []),
    ...(firearm.msrpUsd
      ? [{ label: "MSRP", value: money(firearm.msrpUsd) }]
      : []),
    ...firearm.specs,
  ];
  return (
    <div className="space-y-5 p-4">
      <Heading
        eyebrow={type ?? "Firearm"}
        brand={firearm.brand}
        name={firearm.model}
      />
      <VariantPicker firearm={firearm} />
      {isFoundFirearm(firearm.id) ? (
        <p className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-accent">
          Found by the firearm agent
        </p>
      ) : null}
      {listed ? (
        <ListedNotice firearm={firearm} />
      ) : (
        <>
          {firearm.summary ? (
            <p className="text-sm leading-relaxed text-fog-300">
              {firearm.summary}
            </p>
          ) : null}
          <p className="text-xs leading-relaxed text-fog-500">
            Select a part on the model or in the loadout to see its details
            here.
          </p>
          <section>
            <SectionTitle>Catalog facts</SectionTitle>
            <SpecList rows={facts} />
            <ul className="mt-2 space-y-1">
              {firearm.sources.map((s) => (
                <li key={s.url}>
                  <SourceLink source={s} />
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
      <Dimensions firearm={firearm} />
      <section>
        <SectionTitle>Take me to this weapon</SectionTitle>
        <FindPanel target={firearmTarget(firearm)} firearmId={firearm.id} />
      </section>
    </div>
  );
}
