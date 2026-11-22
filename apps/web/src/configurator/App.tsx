"use client";

import { ClipboardList, Layers, SlidersHorizontal } from "lucide-react";
import { useEffect } from "react";
import Viewer from "./scene/Viewer";
import { type PanelName, useStore } from "./state/store";
import { BuildPanel } from "./ui/BuildPanel";
import { PartsPanel } from "./ui/PartsPanel";
import { SheetPanel } from "./ui/SheetPanel";
import { StageOverlay } from "./ui/StageOverlay";
import { TopBar } from "./ui/TopBar";
import "./ui/configurator.css";

const TABS: { id: PanelName; label: string; icon: typeof Layers }[] = [
  { id: "build", label: "Build", icon: SlidersHorizontal },
  { id: "parts", label: "Parts", icon: Layers },
  { id: "sheet", label: "Build sheet", icon: ClipboardList },
];

export default function App() {
  const panel = useStore((s) => s.panel);
  const setPanel = useStore((s) => s.setPanel);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") useStore.getState().select(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="ab-root" data-panel={panel}>
      <TopBar />
      <div className="ab-stage">
        <Viewer />
        <StageOverlay />
      </div>
      <nav className="ab-tabbar" aria-label="Panels">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`ab-tab${panel === id ? " is-on" : ""}`}
            aria-pressed={panel === id}
            data-tab={id}
            onClick={() => setPanel(id)}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <aside className="ab-col ab-col-build" aria-label="Build options">
        <BuildPanel />
      </aside>
      <aside className="ab-col ab-col-info" aria-label="Parts and build sheet">
        {panel === "sheet" ? <SheetPanel /> : <PartsPanel />}
      </aside>
    </div>
  );
}
