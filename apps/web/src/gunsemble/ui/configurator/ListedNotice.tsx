"use client";

import { FileSearch, Info } from "lucide-react";
import { useState } from "react";
import type { Firearm } from "../../contracts";
import { Button } from "../kit/button";
import { AgentLookup } from "./AgentLookup";
import { typeLabel } from "./shared";

/** For a firearm on file by name only: what that means, and a way to have it researched. */
export function ListedNotice({ firearm }: { firearm: Firearm }) {
  const [research, setResearch] = useState(false);
  const kind = (typeLabel(firearm.type) ?? "firearms").toLowerCase();
  return (
    <div className="space-y-3 rounded-md border border-dashed border-ink-500 p-3">
      <p className="flex gap-2 text-sm leading-relaxed text-fog-300">
        <Info
          size={16}
          className="mt-0.5 shrink-0 text-fog-400"
          aria-hidden="true"
        />
        <span>
          This model is on file by name only: we have no specifications or
          sources for it yet. The 3D model is the illustrative one for {kind},
          and every fit result for it is unverified.
        </span>
      </p>
      {research ? (
        <AgentLookup
          query={`${firearm.brand} ${firearm.model}`}
          forceLive
          excludeId={firearm.id}
          onOpen={() => setResearch(false)}
          onCancel={() => setResearch(false)}
        />
      ) : (
        <Button size="sm" variant="outline" onClick={() => setResearch(true)}>
          <FileSearch size={14} aria-hidden="true" /> Research this model
        </Button>
      )}
    </div>
  );
}
