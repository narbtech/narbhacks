/**
 * Which specialists a discovery request needs, in display order.
 */
import { z } from "zod";
import {
  type AgentId,
  type AgentStep,
  DiscoveryRequest,
  PRODUCT_CATEGORIES,
} from "../contracts";
import { AGENTS, agentForCategory } from "./agents";
import { US_STATES } from "./shipping";

/**
 * The contract's request plus the fields each kind cannot do without, so a
 * bad request fails before any agent runs.
 */
export const DiscoveryInput = DiscoveryRequest.superRefine((r, ctx) => {
  const need = (ok: boolean, path: string, message: string) => {
    if (!ok)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });
  };
  if (r.shipToState) {
    need(
      US_STATES.some((s) => s.code === r.shipToState),
      "shipToState",
      "not a US state code"
    );
  }
  switch (r.kind) {
    case "find-product":
      need(
        !!(r.productId || r.query?.trim()),
        "productId",
        "find-product needs productId or query"
      );
      break;
    case "find-firearm":
      need(
        !!(r.firearmId || r.query?.trim()),
        "firearmId",
        "find-firearm needs firearmId or query"
      );
      break;
    case "verify-compatibility":
      need(!!r.productId, "productId", "verify-compatibility needs productId");
      need(!!r.firearmId, "firearmId", "verify-compatibility needs firearmId");
      break;
    case "research-category":
      need(!!r.category, "category", "research-category needs category");
      break;
    case "audit-catalog":
      break;
  }
});

/** Steps that read what earlier steps found run in a later phase. */
export function phaseOf(agentId: AgentId): number {
  return agentId === "retailer-vetting" ? 1 : 0;
}

function subjectOf(r: DiscoveryRequest): string {
  const q = r.query?.trim();
  if (q) return q;
  if (r.productId) return r.productId;
  if (r.firearmId) return r.firearmId;
  if (r.category) return PRODUCT_CATEGORIES[r.category].toLowerCase();
  return "the catalog";
}

function step(agentId: AgentId, title: string): AgentStep {
  return { agentId, title, status: "queued" };
}

export function planSteps(request: DiscoveryRequest): AgentStep[] {
  const subject = subjectOf(request);
  const steps: AgentStep[] = [];
  const vet = () =>
    steps.push(step("retailer-vetting", "Check sellers and build links"));
  const ship = () => {
    if (!request.shipToState) return;
    const name =
      US_STATES.find((s) => s.code === request.shipToState)?.name ??
      request.shipToState;
    steps.push(step("ffl-shipping", `Ship-to rules for ${name}`));
  };
  const compat = () => {
    if (request.firearmId && request.productId) {
      steps.push(step("compatibility", "Re-check documented fit"));
    }
  };

  switch (request.kind) {
    case "find-product":
    case "research-category": {
      const specialist = agentForCategory(request.category);
      steps.push(step(specialist.id, `${specialist.name}: ${subject}`));
      vet();
      ship();
      compat();
      break;
    }
    case "find-firearm":
      steps.push(step("firearms", `${AGENTS.firearms.name}: ${subject}`));
      vet();
      ship();
      break;
    case "verify-compatibility":
      steps.push(step("compatibility", `Re-check documented fit: ${subject}`));
      break;
    case "audit-catalog":
      steps.push(step("catalog-quality", "Audit catalog records"));
      steps.push(step("asset3d", "Check 3D model sources"));
      break;
  }
  return steps;
}
