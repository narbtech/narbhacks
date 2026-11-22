import { DEFAULT_PARAMS, type LogoConcept, type LogoParams } from "../logos";

/** Everything the owner can change for one concept. */
export interface Settings {
  primary: string;
  secondary: string;
  weight: number;
  spacing: number;
  layout: "horizontal" | "stacked";
  showIcon: boolean;
  background: string;
  /** Logo size on the stage, as a share of the stage width (0.3 to 1). */
  scale: number;
}

export const DEFAULT_SETTINGS: Settings = {
  primary: DEFAULT_PARAMS.primary,
  secondary: DEFAULT_PARAMS.secondary,
  weight: DEFAULT_PARAMS.weight,
  spacing: DEFAULT_PARAMS.spacing,
  layout: DEFAULT_PARAMS.layout,
  showIcon: DEFAULT_PARAMS.showIcon,
  background: "#0d1117",
  scale: 0.72,
};

export const STAGE_DARK = "#0d1117";
export const STAGE_LIGHT = "#f3f4f6";

export interface Preset {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  background: string;
}

export const PRESETS: Preset[] = [
  {
    id: "studio",
    name: "Studio",
    primary: "#f2f5f9",
    secondary: "#2e9bff",
    background: "#0d1117",
  },
  {
    id: "paper",
    name: "Paper",
    primary: "#11151b",
    secondary: "#1f6fe5",
    background: "#f3f4f6",
  },
  {
    id: "red-dot",
    name: "Red dot",
    primary: "#f2f5f9",
    secondary: "#ff3b30",
    background: "#16181c",
  },
  {
    id: "gunmetal",
    name: "Gunmetal",
    primary: "#c9d1db",
    secondary: "#ff8a1f",
    background: "#232830",
  },
  {
    id: "field",
    name: "Field",
    primary: "#ece6d3",
    secondary: "#c9a227",
    background: "#2b3122",
  },
  {
    id: "signal",
    name: "Signal",
    primary: "#ffffff",
    secondary: "#0b1020",
    background: "#1f5bff",
  },
];

export function toParams(s: Settings, uid: string): LogoParams {
  return {
    primary: s.primary,
    secondary: s.secondary,
    weight: s.weight,
    spacing: s.spacing,
    layout: s.layout,
    showIcon: s.showIcon,
    uid,
  };
}

/* ---------- storage, every access guarded ---------- */

const KEY = "gunsemble-logo-studio:v1";

export interface Saved {
  favourites: string[];
  compare: string[];
  settings: Record<string, Partial<Settings>>;
  view: string;
}

export function load(): Saved {
  const empty: Saved = { favourites: [], compare: [], settings: {}, view: "" };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return empty;
    const v = JSON.parse(raw) as Partial<Saved>;
    return {
      favourites: Array.isArray(v.favourites)
        ? v.favourites.filter((x) => typeof x === "string")
        : [],
      compare: Array.isArray(v.compare)
        ? v.compare.filter((x) => typeof x === "string").slice(0, 4)
        : [],
      settings: v.settings && typeof v.settings === "object" ? v.settings : {},
      view: typeof v.view === "string" ? v.view : "",
    };
  } catch {
    return empty;
  }
}

export function save(s: Saved) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: the page keeps working in memory */
  }
}

export function settingsFor(
  all: Record<string, Partial<Settings>>,
  c: LogoConcept
): Settings {
  const s = {
    ...DEFAULT_SETTINGS,
    ...(c.defaults ?? {}),
    ...(all[c.id] ?? {}),
  };
  if (!c.hasIcon) s.showIcon = true;
  return s;
}

export function slug(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
