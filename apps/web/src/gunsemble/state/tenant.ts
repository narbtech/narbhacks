import { create } from "zustand";
import { TenantConfig } from "../contracts";

const KEY = "gunsemble:tenant";

export const DEFAULT_TENANT: TenantConfig = {
  id: "demo-store",
  storeName: "Gunsemble",
  tagline: "Build It. See It. Own It.",
  accent: "#2e9bff",
  hiddenProductIds: [],
  hiddenFirearmIds: [],
  updatedAt: "2026-11-22T00:00:00.000Z",
};

function load(): TenantConfig {
  if (typeof window === "undefined") return DEFAULT_TENANT;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_TENANT;
    const parsed = TenantConfig.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_TENANT;
  } catch {
    return DEFAULT_TENANT;
  }
}

interface TenantState {
  tenant: TenantConfig;
  update(
    patch: Partial<Pick<TenantConfig, "storeName" | "tagline" | "accent">>
  ): void;
  setProductVisible(productId: string, visible: boolean): void;
  setFirearmVisible(firearmId: string, visible: boolean): void;
  reset(): void;
}

/**
 * One retailer's configuration of its Gunsemble instance: branding and which
 * catalog entries its customers see. The demo keeps it in this browser; a
 * production deployment would back the same shape with a tenant table.
 */
export const useTenant = create<TenantState>((set, get) => {
  const commit = (tenant: TenantConfig) => {
    const next = { ...tenant, updatedAt: new Date().toISOString() };
    const checked = TenantConfig.safeParse(next);
    if (!checked.success) return; // reject bad input (for example a malformed colour)
    try {
      window.localStorage.setItem(KEY, JSON.stringify(checked.data));
    } catch {
      // storage unavailable
    }
    set({ tenant: checked.data });
  };
  const toggle = (list: string[], id: string, visible: boolean) =>
    visible
      ? list.filter((x) => x !== id)
      : list.includes(id)
        ? list
        : [...list, id];
  return {
    tenant: load(),
    update: (patch) => commit({ ...get().tenant, ...patch }),
    setProductVisible: (id, visible) =>
      commit({
        ...get().tenant,
        hiddenProductIds: toggle(get().tenant.hiddenProductIds, id, visible),
      }),
    setFirearmVisible: (id, visible) =>
      commit({
        ...get().tenant,
        hiddenFirearmIds: toggle(get().tenant.hiddenFirearmIds, id, visible),
      }),
    reset: () => commit(DEFAULT_TENANT),
  };
});
