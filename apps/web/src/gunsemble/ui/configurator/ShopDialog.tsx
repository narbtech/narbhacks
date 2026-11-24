"use client";

import { ChevronDown, ShoppingBag, Store } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { buyOptionFor, sellerGroups } from "../../catalog/buy";
import { partTitle } from "../../catalog/title";
import { firearmKey, partKey, useBought } from "../../state/bought";
import { useStore } from "../../state/store";
import { money } from "../format";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { Dialog } from "../kit/dialog";
import { usePartSort } from "../partSort";
import { ShipStateSelect, StateFlagChip } from "../ShipState";
import { SortControl } from "../SortControl";
import { summarize } from "./BuildPanel";
import {
  BoughtMark,
  BoughtToggle,
  BuyAction,
  SellerGroupBlock,
} from "./BuyControls";
import { FindPanel } from "./FindPanel";
import { FitDot, firearmTarget, Price, productTarget } from "./shared";
import { orderShopLines, shoppable } from "./shopList";
import { usePageUi } from "./uiState";

/** The primary button at the top of every build summary. */
export function ShopButton({ className }: { className?: string }) {
  const ready = useStore((s) => !!s.def && !!s.build);
  if (!ready) return null;
  return (
    <Button
      variant="primary"
      size="lg"
      className={cn("w-full", className)}
      onClick={() => usePageUi.getState().openShop(null)}
    >
      <ShoppingBag size={18} aria-hidden="true" />
      Shop this build
    </Button>
  );
}

function Row({
  id,
  eyebrow,
  title,
  meta,
  action,
  open,
  onToggle,
  boughtKey,
  buy,
  steps,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  meta?: React.ReactNode;
  action: string;
  open: boolean;
  onToggle(): void;
  /** The key this row is remembered as bought under. */
  boughtKey: string;
  /** The primary Buy action, when the part has a real address. */
  buy?: React.ReactNode;
  /** Short numbered steps shown under the title. */
  steps?: React.ReactNode;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const bought = useBought((s) => s.keys.includes(boughtKey));
  // a row opened from the build summary is brought into view
  useEffect(() => {
    if (open) ref.current?.scrollIntoView({ block: "nearest" });
  }, [open]);
  const panelId = `gs-shop-panel-${id}`;
  return (
    <li
      ref={ref}
      data-testid="shop-row"
      data-row={id}
      data-bought={bought ? "true" : "false"}
      className={cn(
        "rounded-md border bg-ink-900/60",
        open ? "border-accent/50" : "border-ink-600"
      )}
    >
      <div
        className={cn(
          "grid gap-x-4 gap-y-3 px-3 py-2.5",
          buy && "sm:grid-cols-[minmax(0,1fr)_15rem]"
        )}
      >
        <div className="min-w-0">
          <p className="gs-eyebrow text-[10px]">{eyebrow}</p>
          <p className="text-sm leading-snug text-fog-50">{title}</p>
          {meta || bought ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              {meta}
              {bought ? <BoughtMark /> : null}
            </div>
          ) : null}
          {steps}
        </div>
        {buy ? <div className="min-w-0">{buy}</div> : null}
        <div className="flex flex-wrap items-center gap-2 sm:col-span-full">
          <Button
            size="md"
            variant={open ? "secondary" : "outline"}
            className="min-h-11 shrink-0"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={onToggle}
          >
            <Store size={16} aria-hidden="true" />
            {action}
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={cn("transition-transform", open && "rotate-180")}
            />
            <span className="sr-only">: {title}</span>
          </Button>
          <BoughtToggle
            pressed={bought}
            title={title}
            onToggle={() => useBought.getState().toggle(boughtKey)}
          />
        </div>
      </div>
      {open ? (
        <div id={panelId} className="border-t border-ink-600 p-3">
          {children}
        </div>
      ) : null}
    </li>
  );
}

const FIREARM_STEPS = [
  "Choose a seller.",
  "At the seller\u2019s checkout, choose a licensed dealer (FFL) near you: the seller ships the firearm to that dealer.",
  "Collect it there, where the dealer completes the federal paperwork and background check with you.",
];

/** Every place a fitted part or the firearm can be bought, one panel open at a time. */
export function ShopDialog() {
  const open = usePageUi((s) => s.dialog === "shop");
  const row = usePageUi((s) => s.shopOpen);
  const setRow = usePageUi((s) => s.setShopOpen);
  const sort = usePartSort((s) => s.sort);
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const sum = def && build ? summarize(def, build) : null;
  const { toBuy, notListed } = shoppable(sum?.lines ?? []);
  const lines = orderShopLines(toBuy, sort);
  const toggle = (id: string) => setRow(row === id ? null : id);
  const boughtKeys = useBought((s) => s.keys);
  const isBought = (k: string) => boughtKeys.includes(k);
  const options = useMemo(
    () => new Map(lines.map((l) => [l.product.id, buyOptionFor(l.product.id)])),
    [lines]
  );
  // parts already marked bought are left out of the one-stop groups
  const groups = useMemo(
    () =>
      sellerGroups(
        lines
          .map((l) => l.product.id)
          .filter((id) => !boughtKeys.includes(partKey(id)))
      ).filter((g) => g.items.length >= 2),
    [lines, boughtKeys]
  );
  const titles = new Map(
    lines.map((l) => [l.product.id, partTitle(l.product)])
  );
  const rowCount = lines.length + (sum?.firearm ? 1 : 0);
  const boughtCount =
    lines.filter((l) => isBought(partKey(l.product.id))).length +
    (sum?.firearm && isBought(firearmKey(sum.firearm.id)) ? 1 : 0);

  // the chat tab would sit over the list on a wide screen; phones already hide it behind any sheet
  useEffect(() => {
    const html = document.documentElement;
    if (!open || html.hasAttribute("data-gs-sheet")) return;
    html.setAttribute("data-gs-sheet", "full");
    return () => html.removeAttribute("data-gs-sheet");
  }, [open]);

  return (
    <Dialog
      open={open && !!sum}
      onOpenChange={(o) => {
        if (!o) usePageUi.setState({ dialog: null, shopOpen: null });
      }}
      title="Shop this build"
      description="Where to find the firearm and each part you have fitted."
    >
      {sum ? (
        <div className="space-y-4 text-sm">
          <p className="rounded-md border border-ink-600 bg-ink-900/60 p-3 text-fog-300">
            You buy from the seller. Each Buy button opens the seller&rsquo;s
            own shop in a new tab, and you pay there. Gunsemble never takes your
            card or your money.
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <ShipStateSelect />
            <p className="min-w-[12rem] flex-1 text-xs text-fog-500">
              Choose your state and each part shows what sellers on file say
              about shipping it there. Sellers that say they do not ship it are
              listed last.
            </p>
          </div>

          <ul className="flex flex-col gap-2">
            {sum.firearm ? (
              <Row
                id="firearm"
                eyebrow="Firearm"
                title={`${sum.firearm.brand} ${sum.firearm.model}`}
                action="Find this firearm"
                open={row === "firearm"}
                onToggle={() => toggle("firearm")}
                boughtKey={firearmKey(sum.firearm.id)}
                steps={
                  <ol
                    data-testid="firearm-steps"
                    className="mt-2 space-y-1 text-xs leading-snug text-fog-300"
                  >
                    {FIREARM_STEPS.map((t, i) => (
                      <li key={t} className="flex gap-2">
                        <span className="gs-num w-3 shrink-0 text-fog-500">
                          {i + 1}.
                        </span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ol>
                }
              >
                <FindPanel
                  target={firearmTarget(sum.firearm)}
                  firearmId={sum.firearm.id}
                  autoStart
                />
              </Row>
            ) : null}
          </ul>

          {groups.length ? (
            <ul className="flex flex-col gap-2" aria-label="Fewest stops">
              {groups.map((g) => (
                <SellerGroupBlock
                  key={g.sellerId}
                  group={g}
                  names={g.items.map((id) => titles.get(id) ?? id)}
                />
              ))}
            </ul>
          ) : null}

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="gs-eyebrow">Parts to shop for ({lines.length})</h3>
              {lines.length > 1 ? <SortControl /> : null}
            </div>
            {lines.length === 0 ? (
              <p className="rounded-md border border-ink-600 p-3 text-fog-400">
                {notListed.length
                  ? "Nothing fitted here has a price on file to shop for. Add a part from a category and it will be listed here."
                  : "No parts are fitted yet. Add one from a category and it will be listed here."}
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {lines.map(({ slot, product, verdict }) => {
                  const option = options.get(product.id) ?? null;
                  const title = partTitle(product);
                  return (
                    <Row
                      key={slot.id}
                      id={slot.id}
                      eyebrow={slot.label}
                      title={title}
                      action={option ? "More sellers" : "Where to buy"}
                      boughtKey={partKey(product.id)}
                      buy={
                        option ? (
                          <BuyAction
                            option={option}
                            title={title}
                            bought={isBought(partKey(product.id))}
                          />
                        ) : undefined
                      }
                      open={row === slot.id}
                      onToggle={() => toggle(slot.id)}
                      meta={
                        <>
                          <Price product={product} />
                          <FitDot state={verdict.state} />
                          <StateFlagChip product={product} />
                        </>
                      }
                    >
                      <FindPanel
                        target={productTarget(product, slot.category)}
                        firearmId={sum.firearm?.id ?? null}
                        autoStart
                      />
                    </Row>
                  );
                })}
              </ul>
            )}
            {notListed.length ? (
              <p
                data-testid="shop-not-listed"
                data-count={notListed.length}
                className="mt-2 text-xs text-fog-500"
              >
                Not listed, no price on file:{" "}
                {notListed.map((l) => partTitle(l.product)).join(", ")}.
              </p>
            ) : null}
          </div>

          <div aria-live="polite">
            <p data-testid="bought-count" className="text-xs text-fog-300">
              <span className="gs-num">{boughtCount}</span> of{" "}
              <span className="gs-num">{rowCount}</span> bought
            </p>
            {rowCount > 0 && boughtCount === rowCount ? (
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                <p className="text-sm text-fog-100">
                  Everything on this list is marked bought.
                </p>
                <Button
                  variant="outline"
                  className="min-h-11"
                  onClick={() => usePageUi.getState().setDialog("saved")}
                >
                  Open Saved builds
                </Button>
              </div>
            ) : null}
          </div>

          <div className="flex items-end justify-between gap-3 rounded-md bg-ink-900/70 px-3 py-3">
            <div>
              <p className="gs-eyebrow">{sum.totalLabel}</p>
              <p className="mt-0.5 text-xs text-fog-500">
                {sum.allSourced
                  ? "Every line is a manufacturer's suggested price."
                  : "Built from sample prices; your retailer sets the real ones."}
              </p>
              {sum.firearm && !sum.base ? (
                <p className="mt-1 text-xs text-fog-400">
                  The firearm&rsquo;s price is not on file, so it is not
                  included.
                </p>
              ) : null}
            </div>
            <p className="gs-num text-2xl font-semibold text-accent">
              {money(sum.total)}
            </p>
          </div>
          <div
            style={{ height: "env(safe-area-inset-bottom)" }}
            aria-hidden="true"
          />
        </div>
      ) : null}
    </Dialog>
  );
}
