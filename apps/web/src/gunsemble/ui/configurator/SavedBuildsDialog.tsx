"use client";

import {
  BookmarkPlus,
  Check,
  Copy,
  Eye,
  FolderOpen,
  GitCompareArrows,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getFirearm } from "../../catalog";
import type { SavedBuild } from "../../contracts";
import { bridge } from "../../scene/bridge";
import {
  type BuildStatus,
  filterBuilds,
  useLibrary,
} from "../../state/library";
import { useStore } from "../../state/store";
import { Badge } from "../kit/badge";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { Dialog } from "../kit/dialog";
import { Input, Select } from "../kit/input";
import {
  BuildFilterChips,
  BuildStatusBadge,
  BuildStatusToggle,
  useBuildFilter,
} from "../profile/BuildStatus";
import type { DialogProps } from "./contracts";
import {
  compareFinishes,
  compareSlots,
  type Resolved,
  resolveBuild,
  resolveCode,
} from "./saved-compare";

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

const shortDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const longDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
};

const CURRENT = "current";

export function SavedBuildsDialog({ open, onOpenChange }: DialogProps) {
  const builds = useLibrary((s) => s.builds);
  const current = useStore((s) => s.build);
  const [cmp, setCmp] = useState<{ a: string; b: string }>({ a: "", b: "" });
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const cmpRef = useRef<HTMLDivElement>(null);
  const filter = useBuildFilter((s) => s.filter);
  const shown = filterBuilds(builds, filter);

  // forget selections that point at deleted builds
  useEffect(() => {
    setCmp((c) => ({
      a: c.a === CURRENT || builds.some((b) => b.id === c.a) ? c.a : "",
      b: c.b === CURRENT || builds.some((b) => b.id === c.b) ? c.b : "",
    }));
  }, [builds]);

  const pickForCompare = (id: string) => {
    setCmp((c) => {
      if (c.a === id) return { ...c, a: "" };
      if (c.b === id) return { ...c, b: "" };
      if (!c.a) return { ...c, a: id };
      if (!c.b) return { ...c, b: id };
      return { a: c.b, b: id };
    });
    window.setTimeout(
      () => cmpRef.current?.scrollIntoView({ block: "nearest" }),
      50
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) setConfirmId(null);
        onOpenChange(o);
      }}
      title="Saved builds"
      description="Kept in this browser only. Nothing is uploaded."
      className="sm:!w-[min(94vw,880px)]"
    >
      <div className="flex flex-col gap-6">
        <SaveCurrent
          disabled={!current}
          onSaved={(n) => setNotice(`Saved "${n}".`)}
        />
        {notice ? (
          <output className="-mt-3 block text-xs text-ok">{notice}</output>
        ) : null}

        <div>
          <h3 className="gs-eyebrow mb-2">
            Your builds{builds.length ? ` (${builds.length})` : ""}
          </h3>
          <BuildFilterChips builds={builds} className="mb-3" />
          {builds.length === 0 ? (
            <div className="rounded-md border border-dashed border-ink-500 p-6 text-center">
              <p className="font-display text-base text-fog-100">
                No saved builds yet
              </p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-fog-400">
                Save the build on screen to come back to it later, or to set two
                versions side by side.
              </p>
            </div>
          ) : shown.length === 0 ? (
            <p className="rounded-md border border-dashed border-ink-500 p-4 text-sm text-fog-400">
              {filter === "dream"
                ? "No dream builds yet. Mark a build as a dream build and it will be listed here."
                : "Nothing marked as owned yet."}
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {shown.map((b) => (
                <BuildRow
                  key={b.id}
                  build={b}
                  confirming={confirmId === b.id}
                  onConfirm={(v) => setConfirmId(v ? b.id : null)}
                  inCompare={cmp.a === b.id || cmp.b === b.id}
                  onCompare={() => pickForCompare(b.id)}
                  onClose={() => onOpenChange(false)}
                  disabledUpdate={!current}
                />
              ))}
            </ul>
          )}
        </div>

        <div ref={cmpRef}>
          <Compare builds={builds} cmp={cmp} setCmp={setCmp} />
        </div>
      </div>
    </Dialog>
  );
}

function SaveCurrent({
  disabled,
  onSaved,
}: {
  disabled: boolean;
  onSaved(name: string): void;
}) {
  const build = useStore((s) => s.build);
  const save = useLibrary((s) => s.save);
  const defaultName = useMemo(() => {
    const fa = getFirearm(build?.firearmId);
    const base = fa ? `${fa.brand} ${fa.model}` : "My build";
    return `${base} ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}`.slice(
      0,
      60
    );
  }, [build?.firearmId]);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  // most builds made here are ones not bought yet
  const [status, setStatus] = useState<BuildStatus>("dream");
  const value = name || defaultName;

  const doSave = async () => {
    setSaving(true);
    let thumb: string | undefined;
    try {
      thumb = (await bridge.capture(480)) ?? undefined;
    } catch {
      thumb = undefined;
    }
    const saved = save(value, thumb, status);
    setSaving(false);
    if (saved) {
      setName("");
      onSaved(saved.name);
    }
  };

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        void doSave();
      }}
    >
      <label htmlFor="gs-save-name" className="gs-eyebrow">
        Save current build
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="gs-save-name"
          value={value}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          onFocus={(e) => e.currentTarget.select()}
        />
        <Button
          type="submit"
          variant="primary"
          disabled={disabled || saving || !value.trim()}
          className="sm:w-auto"
        >
          <BookmarkPlus size={16} aria-hidden="true" />
          {saving ? "Saving" : "Save build"}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <BuildStatusToggle
          label="this build"
          status={status}
          onChange={(v) => setStatus(v ?? "dream")}
        />
        <p className="text-xs text-fog-400">
          {status === "dream"
            ? "A dream build is one you have put together here but not bought."
            : "Saved as a build you own."}
        </p>
      </div>
    </form>
  );
}

function BuildRow({
  build: b,
  confirming,
  onConfirm,
  inCompare,
  onCompare,
  onClose,
  disabledUpdate,
}: {
  build: SavedBuild;
  confirming: boolean;
  onConfirm(v: boolean): void;
  inCompare: boolean;
  onCompare(): void;
  onClose(): void;
  disabledUpdate: boolean;
}) {
  const lib = useLibrary();
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(b.name);
  const [msg, setMsg] = useState<string | null>(null);
  const fa = getFirearm(b.firearmId);

  const commitRename = () => {
    if (draft.trim()) lib.rename(b.id, draft);
    setRenaming(false);
  };

  const open = async () => {
    const ok = await lib.restore(b.id);
    if (ok) onClose();
    else setMsg("This build could not be opened.");
  };

  const update = async () => {
    let thumb: string | undefined;
    try {
      thumb = (await bridge.capture(480)) ?? undefined;
    } catch {
      thumb = undefined;
    }
    lib.overwrite(b.id, thumb);
    setMsg("Updated with the current build.");
  };

  return (
    <li
      className={cn(
        "rounded-md border bg-ink-900/60 p-3",
        inCompare ? "border-accent/70" : "border-ink-600"
      )}
    >
      <div className="flex gap-3">
        <Thumb src={b.thumbnail} />
        <div className="min-w-0 flex-1">
          {renaming ? (
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                commitRename();
              }}
            >
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={60}
                aria-label="Build name"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.stopPropagation();
                    setRenaming(false);
                  }
                }}
              />
              <Button
                type="submit"
                size="icon"
                variant="secondary"
                aria-label="Save name"
              >
                <Check size={16} aria-hidden="true" />
              </Button>
            </form>
          ) : (
            <div className="flex items-start gap-1">
              <p className="min-w-0 break-words font-display text-base font-semibold text-fog-50">
                {b.name}
              </p>
              <button
                type="button"
                aria-label={`Rename ${b.name}`}
                onClick={() => {
                  setDraft(b.name);
                  setRenaming(true);
                }}
                className="grid h-8 w-8 shrink-0 place-items-center rounded text-fog-400 hover:bg-ink-700 hover:text-fog-100"
              >
                <Pencil size={14} aria-hidden="true" />
              </button>
            </div>
          )}
          <BuildStatusBadge status={b.status} className="mb-1" />
          <p className="text-xs text-fog-400">
            {fa ? `${fa.brand} ${fa.model}` : "Platform build"}
          </p>
          <p className="text-xs text-fog-500" title={longDate(b.updatedAt)}>
            Saved {shortDate(b.createdAt)}
            {b.updatedAt !== b.createdAt
              ? `, updated ${shortDate(b.updatedAt)}`
              : ""}
          </p>
        </div>
      </div>

      {confirming ? (
        <div
          role="alertdialog"
          aria-label={`Delete ${b.name}?`}
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-bad/50 bg-bad/10 p-2.5"
        >
          <p className="text-sm text-fog-100">
            Delete "{b.name}"? This cannot be undone.
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => onConfirm(false)}>
              Keep it
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                lib.remove(b.id);
                onConfirm(false);
              }}
            >
              <Trash2 size={14} aria-hidden="true" />
              Delete
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="primary" onClick={open}>
            <FolderOpen size={14} aria-hidden="true" />
            Open
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => useStore.getState().showPreview(b.name, b.code)}
          >
            <Eye size={14} aria-hidden="true" />
            Show in viewport
          </Button>
          <Button
            size="sm"
            variant={inCompare ? "outline" : "secondary"}
            aria-pressed={inCompare}
            onClick={onCompare}
          >
            <GitCompareArrows size={14} aria-hidden="true" />
            {inCompare ? "In comparison" : "Compare"}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={update}
            disabled={disabledUpdate}
          >
            <RefreshCw size={14} aria-hidden="true" />
            Update
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              lib.duplicate(b.id);
            }}
          >
            <Copy size={14} aria-hidden="true" />
            Duplicate
          </Button>
          <Button size="sm" variant="danger" onClick={() => onConfirm(true)}>
            <Trash2 size={14} aria-hidden="true" />
            Delete
          </Button>
        </div>
      )}
      {confirming ? null : (
        <BuildStatusToggle
          className="mt-3"
          label={b.name}
          status={b.status}
          clearable
          onChange={(status) => {
            lib.setStatus(b.id, status);
            setMsg(
              status === "dream"
                ? "Marked as a dream build: one you have not bought."
                : status === "owned"
                  ? "Marked as owned."
                  : "No longer marked."
            );
          }}
        />
      )}
      {msg ? (
        <output className="mt-2 block text-xs text-fog-400">{msg}</output>
      ) : (
        <p className="mt-2 text-[11px] text-fog-500">
          "Show in viewport" previews this build without changing your current
          one.
        </p>
      )}
    </li>
  );
}

function Thumb({ src, large }: { src?: string; large?: boolean }) {
  const size = large ? "aspect-[3/2] w-full" : "h-16 w-24 sm:h-20 sm:w-32";
  return src ? (
    // biome-ignore lint/performance/noImgElement: a data URL from the viewer
    <img
      src={src}
      alt=""
      className={cn(
        "shrink-0 rounded border border-ink-600 bg-ink-950 object-cover",
        size
      )}
    />
  ) : (
    <div
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded border border-dashed border-ink-600 bg-ink-950 text-[10px] uppercase tracking-widest text-fog-500",
        size
      )}
    >
      No image
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* compare                                                             */
/* ------------------------------------------------------------------ */

function Compare({
  builds,
  cmp,
  setCmp,
}: {
  builds: SavedBuild[];
  cmp: { a: string; b: string };
  setCmp(c: { a: string; b: string }): void;
}) {
  const def = useStore((s) => s.def);
  const current = useStore((s) => s.build);
  const [ra, setRa] = useState<Resolved | null>(null);
  const [rb, setRb] = useState<Resolved | null>(null);
  const [failed, setFailed] = useState(false);

  const resolve = useCallback(
    async (id: string): Promise<Resolved | null> => {
      if (!id) return null;
      if (id === CURRENT)
        return def && current ? resolveBuild(def, current) : null;
      const saved = builds.find((b) => b.id === id);
      return saved ? resolveCode(saved.code) : null;
    },
    [builds, def, current]
  );

  useEffect(() => {
    let live = true;
    setFailed(false);
    Promise.all([resolve(cmp.a), resolve(cmp.b)]).then(([a, b]) => {
      if (!live) return;
      setRa(a);
      setRb(b);
      setFailed((!!cmp.a && !a) || (!!cmp.b && !b));
    });
    return () => {
      live = false;
    };
  }, [cmp.a, cmp.b, resolve]);

  const nameOf = (id: string) =>
    id === CURRENT
      ? "Current build"
      : (builds.find((b) => b.id === id)?.name ?? "");
  const thumbOf = (id: string) => builds.find((b) => b.id === id)?.thumbnail;

  const options = (
    <>
      <option value="">Choose a build</option>
      <option value={CURRENT}>Current build</option>
      {builds.map((b) => (
        <option key={b.id} value={b.id}>
          {b.name}
        </option>
      ))}
    </>
  );

  const ready = ra && rb && cmp.a && cmp.b;
  const slots = ready ? compareSlots(ra, rb) : [];
  const finishes = ready ? compareFinishes(ra, rb) : [];
  const diff = ready ? rb.total - ra.total : 0;
  const nDiff =
    slots.filter((s) => s.differs).length +
    finishes.filter((f) => f.differs).length;

  return (
    <div>
      <h3 className="gs-eyebrow mb-2">Compare two builds</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="gs-cmp-a" className="mb-1 block text-xs text-fog-400">
            First build
          </label>
          <Select
            id="gs-cmp-a"
            value={cmp.a}
            onChange={(e) => setCmp({ ...cmp, a: e.target.value })}
          >
            {options}
          </Select>
        </div>
        <div>
          <label htmlFor="gs-cmp-b" className="mb-1 block text-xs text-fog-400">
            Second build
          </label>
          <Select
            id="gs-cmp-b"
            value={cmp.b}
            onChange={(e) => setCmp({ ...cmp, b: e.target.value })}
          >
            {options}
          </Select>
        </div>
      </div>

      {failed ? (
        <p role="alert" className="mt-3 text-sm text-bad">
          One of these builds could not be read.
        </p>
      ) : null}

      {!ready ? (
        <p className="mt-3 text-sm text-fog-400">
          {builds.length === 0
            ? "Save a build, then pick two to compare."
            : "Pick two builds, or press Compare on a saved build."}
        </p>
      ) : (
        <div className="mt-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { side: "a", id: cmp.a, r: ra },
              { side: "b", id: cmp.b, r: rb },
            ].map(({ side, id, r }) => (
              <div key={side}>
                <Thumb src={thumbOf(id)} large />
                <p className="mt-1.5 break-words font-display text-sm font-semibold text-fog-50">
                  {nameOf(id)}
                </p>
                <p className="text-xs text-fog-400">
                  {r.firearmName ?? r.def.name}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-3 text-xs text-fog-400">
            {nDiff === 0
              ? "These two builds are identical."
              : `${nDiff} difference${nDiff === 1 ? "" : "s"}. Highlighted rows differ. Prices are the catalog's sample prices.`}
          </p>

          <div className="mt-2 overflow-x-auto rounded-md border border-ink-600">
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-ink-850 text-fog-400">
                  <th scope="col" className="gs-eyebrow px-3 py-2 font-normal">
                    Slot
                  </th>
                  <th scope="col" className="gs-eyebrow px-3 py-2 font-normal">
                    First
                  </th>
                  <th scope="col" className="gs-eyebrow px-3 py-2 font-normal">
                    Second
                  </th>
                </tr>
              </thead>
              <tbody>
                {slots.map((s) => (
                  <tr
                    key={s.slotId}
                    className={cn(
                      "border-t border-ink-600 align-top",
                      s.differs && "bg-accent/10"
                    )}
                  >
                    <th
                      scope="row"
                      className="px-3 py-2 font-normal text-fog-300"
                    >
                      {s.label}
                      {s.differs ? (
                        <Badge tone="accent" className="ml-2">
                          Differs
                        </Badge>
                      ) : null}
                    </th>
                    <Cell v={s.a} />
                    <Cell v={s.b} />
                  </tr>
                ))}
                {finishes.map((f) => (
                  <tr
                    key={`f:${f.zoneId}`}
                    className={cn(
                      "border-t border-ink-600 align-top",
                      f.differs && "bg-accent/10"
                    )}
                  >
                    <th
                      scope="row"
                      className="px-3 py-2 font-normal text-fog-300"
                    >
                      {f.label} finish
                      {f.differs ? (
                        <Badge tone="accent" className="ml-2">
                          Differs
                        </Badge>
                      ) : null}
                    </th>
                    <td className="px-3 py-2 text-fog-100">{f.a ?? "n/a"}</td>
                    <td className="px-3 py-2 text-fog-100">{f.b ?? "n/a"}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-ink-500 bg-ink-850">
                  <th scope="row" className="px-3 py-2.5 font-display text-sm">
                    Total
                  </th>
                  <td className="gs-num px-3 py-2.5 text-sm text-fog-50">
                    {money(ra.total)}
                  </td>
                  <td className="gs-num px-3 py-2.5 text-sm text-fog-50">
                    {money(rb.total)}
                  </td>
                </tr>
                <tr className="bg-ink-850">
                  <th
                    scope="row"
                    className="px-3 pb-2.5 font-normal text-fog-400"
                  >
                    Difference
                  </th>
                  <td
                    colSpan={2}
                    className="gs-num px-3 pb-2.5 text-sm text-accent"
                  >
                    {diff === 0
                      ? "Same total"
                      : `Second is ${money(Math.abs(diff))} ${diff > 0 ? "more" : "less"}`}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Cell({ v }: { v: { name: string; price: number } | null }) {
  return (
    <td className="px-3 py-2">
      {v ? (
        <>
          <span className="block text-fog-100">{v.name}</span>
          <span className="gs-num text-fog-400">{money(v.price)}</span>
        </>
      ) : (
        <span className="text-fog-500">Empty</span>
      )}
    </td>
  );
}
