"use client";

import { Box, Check, FileDown, FileUp, Plus } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { getFirearm } from "../../catalog";
import type { SavedBuild } from "../../contracts";
import { filterBuilds, useLibrary } from "../../state/library";
import {
  type Profile,
  selectActive,
  selectMemory,
  useProfile,
} from "../../state/profile";
import { readBuilds } from "../../state/storage";
import { useStore } from "../../state/store";
import { usePageUi } from "../configurator/uiState";
import { Button } from "../kit/button";
import { Dialog } from "../kit/dialog";
import { useNav } from "../nav";
import { saveFile } from "../saveFile";
import { Avatar } from "./Avatar";
import {
  BuildFilterChips,
  BuildStatusBadge,
  useBuildFilter,
} from "./BuildStatus";
import { FavouriteButton } from "./FavouriteButton";
import { useProfileUi } from "./profileUi";

const Z = "z-[800]";
const section = "gs-eyebrow mb-2 mt-5 first:mt-0";
const row =
  "flex min-h-14 items-center gap-3 rounded-md border border-ink-600 bg-ink-900/50 p-2.5";
const empty =
  "rounded-md border border-dashed border-ink-600 p-4 text-sm text-fog-400";

const firearmName = (id: string) => {
  const f = getFirearm(id);
  return f ? `${f.brand} ${f.model}` : null;
};
const shortDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
};

/** Where a "who is this" line should say the data lives. */
function whoseLabel(active: Profile | null) {
  return active ? `${active.name}'s builds` : "Guest builds";
}

/* ------------------------------------------------------------------ switch */

function SwitchBody() {
  const profiles = useProfile((s) => s.profiles);
  const activeId = useProfile((s) => s.activeId);
  const rev = useProfile((s) => s.rev);
  const close = useProfileUi((s) => s.close);
  const say = useProfileUi((s) => s.say);
  const open = useProfileUi((s) => s.open);
  const counts = useMemo(() => {
    void rev;
    const m = new Map<string | null, number>();
    m.set(null, readBuilds(null).length);
    for (const p of profiles) m.set(p.id, readBuilds(p.id).length);
    return m;
  }, [profiles, rev]);
  const plural = (n: number) => `${n} saved ${n === 1 ? "build" : "builds"}`;

  return (
    <div className="flex flex-col gap-2">
      {profiles.map((p) => (
        <button
          key={p.id}
          type="button"
          aria-pressed={p.id === activeId}
          onClick={() => {
            useProfile.getState().switchTo(p.id);
            close();
            say(`Switched to ${p.name}.`);
          }}
          className={`${row} text-left hover:border-fog-500 aria-pressed:border-accent/60`}
        >
          <Avatar profile={p} size={36} />
          <span className="min-w-0 flex-1">
            <span className="block break-words font-display text-base font-semibold">
              {p.name}
            </span>
            <span className="block text-xs text-fog-400">
              {plural(counts.get(p.id) ?? 0)}
            </span>
          </span>
          {p.id === activeId ? (
            <span className="flex items-center gap-1 font-display text-xs uppercase tracking-[0.1em] text-accent">
              <Check size={14} /> Active
            </span>
          ) : null}
        </button>
      ))}
      <button
        type="button"
        aria-pressed={activeId === null}
        onClick={() => {
          useProfile.getState().signOut();
          close();
          say("You are browsing as a guest.");
        }}
        className={`${row} text-left hover:border-fog-500 aria-pressed:border-accent/60`}
      >
        <Avatar profile={null} size={36} />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-base font-semibold">
            Guest
          </span>
          <span className="block text-xs text-fog-400">
            No profile. {plural(counts.get(null) ?? 0)}.
          </span>
        </span>
        {activeId === null ? (
          <span className="flex items-center gap-1 font-display text-xs uppercase tracking-[0.1em] text-accent">
            <Check size={14} /> Active
          </span>
        ) : null}
      </button>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-fog-500">
          All of these are saved on this device only.
        </p>
        <Button variant="outline" onClick={() => open("create")}>
          <Plus size={16} /> New profile
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ builds */

function BuildRow({ build, onOpen }: { build: SavedBuild; onOpen(): void }) {
  const gun = build.firearmId ? firearmName(build.firearmId) : null;
  return (
    <li className={row}>
      <span className="grid h-12 w-16 shrink-0 place-items-center overflow-hidden rounded bg-ink-800 text-fog-500">
        {build.thumbnail ? (
          // biome-ignore lint/performance/noImgElement: a small data: URL captured at save time
          <img
            src={build.thumbnail}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <Box size={18} />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block break-words font-display text-base font-semibold">
          {build.name}
        </span>
        <BuildStatusBadge status={build.status} className="my-0.5" />
        <span className="block break-words text-xs text-fog-400">
          {gun ?? "Custom platform"}
        </span>
        {shortDate(build.updatedAt) ? (
          <span className="block text-xs text-fog-500">
            Saved {shortDate(build.updatedAt)}
          </span>
        ) : null}
      </span>
      <Button variant="outline" size="md" onClick={onOpen} className="shrink-0">
        Open in 3D
      </Button>
    </li>
  );
}

function BuildsBody() {
  const active = useProfile(selectActive);
  const builds = useLibrary((s) => s.builds);
  const nav = useNav();
  const close = useProfileUi((s) => s.close);
  const create = useProfileUi((s) => s.open);
  const filter = useBuildFilter((s) => s.filter);
  const shown = filterBuilds(builds, filter);
  return (
    <div>
      <p className={section}>{whoseLabel(active)} · saved on this device</p>
      <BuildFilterChips builds={builds} className="mb-3" />
      {builds.length === 0 ? (
        <p className={empty}>
          Nothing saved yet. Save a build from the configurator and it will be
          here next time.
        </p>
      ) : shown.length === 0 ? (
        <p className={empty}>
          {filter === "dream"
            ? "No dream builds yet. Mark a saved build as a dream build in the configurator."
            : "Nothing marked as owned yet."}
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {shown.map((b) => (
            <BuildRow
              key={b.id}
              build={b}
              onOpen={() => {
                close();
                nav.go("configurator", b.code);
              }}
            />
          ))}
        </ul>
      )}
      {active === null && builds.length > 0 ? (
        <p className="mt-4 text-sm text-fog-400">
          These belong to no profile.{" "}
          <button
            type="button"
            onClick={() => create("create")}
            className="text-accent underline underline-offset-2"
          >
            Keep them under a name
          </button>
        </p>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------- favourites */

function FavouritesBody() {
  const memory = useProfile(selectMemory);
  const nav = useNav();
  const close = useProfileUi((s) => s.close);

  const go = async (firearmId: string) => {
    await useStore.getState().openFirearm(firearmId);
    close();
    if (nav.current !== "configurator") nav.go("configurator");
  };
  const browseMaker = (maker: string) => {
    usePageUi.getState().browse({ by: "maker", maker, family: null });
    close();
    if (nav.current !== "configurator") nav.go("configurator");
  };

  const firearmRow = (id: string) => {
    const f = getFirearm(id);
    return (
      <li key={id} className={row}>
        <span className="min-w-0 flex-1">
          <span className="block break-words font-display text-base font-semibold">
            {f ? `${f.brand} ${f.model}` : id}
          </span>
          <span className="block break-words text-xs text-fog-400">
            {f
              ? f.caliber || "Caliber not listed"
              : "Not in the catalog on this device"}
          </span>
        </span>
        <FavouriteButton firearmId={id} />
        {f ? (
          <Button
            variant="outline"
            onClick={() => void go(id)}
            className="shrink-0"
          >
            Open in 3D
          </Button>
        ) : null}
      </li>
    );
  };

  return (
    <div>
      <h3 className={section}>Favourite firearms</h3>
      {memory.favouriteFirearms.length === 0 ? (
        <p className={empty}>Star a firearm and it will be listed here.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {memory.favouriteFirearms.map(firearmRow)}
        </ul>
      )}
      <h3 className={section}>Favourite makers</h3>
      {memory.favouriteMakers.length === 0 ? (
        <p className={empty}>Star a maker and it will be listed here.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {memory.favouriteMakers.map((m) => (
            <li key={m} className={row}>
              <span className="min-w-0 flex-1 break-words font-display text-base font-semibold">
                {m}
              </span>
              <FavouriteButton maker={m} />
              <Button
                variant="outline"
                onClick={() => browseMaker(m)}
                className="shrink-0"
              >
                Show their firearms
              </Button>
            </li>
          ))}
        </ul>
      )}
      <h3 className={section}>Recently opened</h3>
      {memory.recent.length === 0 ? (
        <p className={empty}>
          Firearms you open will be listed here, newest first.
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {memory.recent.map(firearmRow)}
        </ul>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- export etc */

function DataBody() {
  const active = useProfile(selectActive);
  const storageOk = useProfile((s) => s.storageOk);
  const say = useProfileUi((s) => s.say);
  const [note, setNote] = useState<{
    tone: "ok" | "bad" | "info";
    text: string;
  } | null>(null);
  const [file, setFile] = useState<{
    name: string;
    url: string;
    json: string;
  } | null>(null);
  const inputId = useId();

  useEffect(() => {
    const url = file?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [file?.url]);

  const doExport = async () => {
    const data = useProfile.getState().exportData();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const slug =
      (active?.name ?? "guest")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "profile";
    const name = `gunsemble-${slug}-${new Date().toISOString().slice(0, 10)}.json`;
    setFile({ name, url: URL.createObjectURL(blob), json });
    const outcome = await saveFile(name, blob);
    setNote(
      outcome === "saved"
        ? {
            tone: "ok",
            text: "File saved. If nothing downloaded, use the link below.",
          }
        : outcome === "declined"
          ? {
              tone: "info",
              text: "Saving was cancelled. You can still save it by hand below.",
            }
          : {
              tone: "info",
              text: "This page could not start a download. Save it by hand below.",
            }
    );
  };

  const doImport = async (f: File | undefined) => {
    if (!f) return;
    const text = await f.text().catch(() => "");
    const r = useProfile.getState().importData(text);
    if (!r.ok) {
      setNote({ tone: "bad", text: r.error });
      return;
    }
    const msg = r.name
      ? `Imported ${r.name} with ${r.builds} saved ${r.builds === 1 ? "build" : "builds"}. It is now the active profile.`
      : `Added ${r.builds} saved ${r.builds === 1 ? "build" : "builds"} from the file.`;
    setNote({ tone: "ok", text: msg });
    say(msg);
  };

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm leading-relaxed text-fog-300">
        Profiles and saved builds live in this browser on this device. Nothing
        is backed up, and nothing follows you to another device. To keep a copy
        or move to another device, export a file here and import it there.
      </p>
      {storageOk ? null : (
        <output className="rounded-md border border-warn/50 p-3 text-sm text-warn">
          This browser is blocking storage, so nothing is being kept between
          visits. Export a file before you close the page.
        </output>
      )}
      <section>
        <h3 className={section}>Export</h3>
        <p className="mb-3 text-sm text-fog-400">
          {active
            ? `${active.name}'s profile, favourites and saved builds as one file.`
            : "The guest's saved builds and favourites as one file."}
        </p>
        <Button variant="primary" onClick={() => void doExport()}>
          <FileDown size={16} /> Export file
        </Button>
        {file ? (
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <a
              href={file.url}
              download={file.name}
              className="w-fit text-accent underline underline-offset-2"
            >
              Save {file.name}
            </a>
            <details className="text-fog-400">
              <summary className="min-h-10 cursor-pointer py-2">
                Copy as text instead
              </summary>
              <textarea
                readOnly
                value={file.json}
                aria-label="Exported profile as text"
                onFocus={(e) => e.currentTarget.select()}
                className="mt-1 h-32 w-full rounded-md border border-ink-500 bg-ink-900 p-2 font-mono text-xs text-fog-200"
              />
            </details>
          </div>
        ) : null}
      </section>
      <section>
        <h3 className={section}>Import</h3>
        <p className="mb-3 text-sm text-fog-400">
          Choose a file you exported before. A profile file is added as a new
          profile; a guest file adds its builds to whoever is active now.
        </p>
        <label
          htmlFor={inputId}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-ink-500 px-4 text-sm font-medium text-fog-100 hover:border-accent hover:text-accent has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
        >
          <FileUp size={16} /> Choose a file
          <input
            id={inputId}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(e) => {
              void doImport(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      </section>
      {note ? (
        <output
          className={`text-sm ${note.tone === "ok" ? "text-ok" : note.tone === "bad" ? "text-bad" : "text-fog-300"}`}
        >
          {note.text}
        </output>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------- host */

export function ProfileDialogs() {
  const dialog = useProfileUi((s) => s.dialog);
  const close = useProfileUi((s) => s.close);
  const onChange = (o: boolean) => !o && close();
  return (
    <>
      <Dialog
        open={dialog === "switch"}
        onOpenChange={onChange}
        title="Switch profile"
        description="Each profile keeps its own builds and favourites."
        className={`${Z} sm:w-[min(92vw,480px)]`}
      >
        {dialog === "switch" ? <SwitchBody /> : null}
      </Dialog>
      <Dialog
        open={dialog === "builds"}
        onOpenChange={onChange}
        title="My builds"
        className={`${Z} sm:w-[min(92vw,560px)]`}
      >
        {dialog === "builds" ? <BuildsBody /> : null}
      </Dialog>
      <Dialog
        open={dialog === "favourites"}
        onOpenChange={onChange}
        title="Favourites and recent"
        description="Starred firearms and makers, and the last 12 firearms you opened."
        className={`${Z} sm:w-[min(92vw,560px)]`}
      >
        {dialog === "favourites" ? <FavouritesBody /> : null}
      </Dialog>
      <Dialog
        open={dialog === "data"}
        onOpenChange={onChange}
        title="Export and import"
        className={`${Z} sm:w-[min(92vw,520px)]`}
      >
        {dialog === "data" ? <DataBody /> : null}
      </Dialog>
    </>
  );
}
