"use client";

import { ChevronDown, ShoppingBag, Store } from "lucide-react";
import { useEffect, useRef } from "react";
import { partTitle } from "../../catalog/title";
import { useStore } from "../../state/store";
import { money } from "../format";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { Dialog } from "../kit/dialog";
import { usePartSort } from "../partSort";
import { ShipStateSelect, StateFlagChip } from "../ShipState";
import { SortControl } from "../SortControl";
import { summarize } from "./BuildPanel";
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
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  meta?: React.ReactNode;
  action: string;
  open: boolean;
  onToggle(): void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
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
      className={cn(
        "rounded-md border bg-ink-900/60",
        open ? "border-accent/50" : "border-ink-600"
      )}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5">
        <div className="min-w-0 flex-1 basis-48">
          <p className="gs-eyebrow text-[10px]">{eyebrow}</p>
          <p className="text-sm leading-snug text-fog-50">{title}</p>
          {meta ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              {meta}
            </div>
          ) : null}
        </div>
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
      </div>
      {open ? (
        <div id={panelId} className="border-t border-ink-600 p-3">
          {children}
        </div>
      ) : null}
    </li>
  );
}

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
            Gunsemble does not sell anything or take payment. Each button below
            opens the seller&rsquo;s own site in a new tab.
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
              >
                <FindPanel
                  target={firearmTarget(sum.firearm)}
                  firearmId={sum.firearm.id}
                  autoStart
                />
              </Row>
            ) : null}
          </ul>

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
                {lines.map(({ slot, product, verdict }) => (
                  <Row
                    key={slot.id}
                    id={slot.id}
                    eyebrow={slot.label}
                    title={partTitle(product)}
                    action="Where to buy"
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
                ))}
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
