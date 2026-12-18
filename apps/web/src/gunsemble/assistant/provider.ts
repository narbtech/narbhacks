/**
 * Assistant providers. The local provider is the deterministic engine. A
 * language-model provider may only re-phrase what retrieval found: products,
 * items, finishes, sources and verdicts always come from `ask`.
 */
import { priceOf } from "../catalog";
import {
  type AssistantContext,
  type AssistantData,
  type AssistantReply,
  ask,
  catalogData,
} from "./engine";

export interface AssistantProvider {
  id: string;
  ask(question: string, ctx: AssistantContext): Promise<AssistantReply>;
}

export const localProvider: AssistantProvider = {
  id: "local",
  ask: async (question, ctx) => ask(question, ctx),
};

/**
 * Turns a retrieved reply into friendlier prose. Implementations call a model
 * (server side, through an API route) with the question and the retrieved
 * reply as the only facts, and return text alone.
 */
export type Phraser = (input: {
  question: string;
  retrieved: AssistantReply;
  signal?: AbortSignal;
}) => Promise<string>;

/**
 * Where a language model plugs in. Retrieval runs first and is authoritative;
 * the model's text replaces `text` only, and the retrieved text is kept when
 * the model fails, returns nothing, or mentions a price the retrieval did not.
 *
 * Example, with a route that calls the Claude API:
 *   createPhrasedProvider(async ({ question, retrieved }) => {
 *     const res = await fetch("/api/assistant/phrase", { method: "POST", body: JSON.stringify({ question, retrieved }) });
 *     return (await res.json()).text;
 *   });
 */
export function createPhrasedProvider(
  phrase: Phraser,
  data: AssistantData = catalogData
): AssistantProvider {
  return {
    id: "phrased",
    async ask(question, ctx) {
      const retrieved = ask(question, ctx, data);
      try {
        const text = (await phrase({ question, retrieved })).trim();
        if (!text || introducesPrices(text, retrieved)) return retrieved;
        return { ...retrieved, text };
      } catch {
        return retrieved;
      }
    },
  };
}

/** A dollar figure in the model's text that retrieval never produced is an invented claim. */
function introducesPrices(text: string, retrieved: AssistantReply): boolean {
  const known = new Set<number>();
  for (const m of retrieved.text.matchAll(/\$([\d,]+(?:\.\d+)?)/g)) {
    known.add(Number((m[1] ?? "").replace(/,/g, "")));
  }
  for (const h of retrieved.products) known.add(priceOf(h.product).amount);
  for (const i of retrieved.items) if (i.msrpUsd) known.add(i.msrpUsd);
  for (const m of text.matchAll(/\$([\d,]+(?:\.\d+)?)/g)) {
    if (!known.has(Number((m[1] ?? "").replace(/,/g, "")))) return true;
  }
  return false;
}
