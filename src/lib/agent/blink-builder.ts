import { ActionGetResponse } from "@solana/actions";

export type BlinkType = "transfer" | "swap" | "stake";

export interface BlinkParams {
  type: BlinkType;
  title?: string;
  description?: string;
  // transfer params
  to?: string;
  amount?: string;
  // swap params
  tokenOut?: string;
  tokenOutSymbol?: string;
  // stake params
  validator?: string;
}

/**
 * Builds a Blink action URL and metadata from agent-parsed parameters.
 * The agent decides which Blink to send; this function constructs
 * the correct action endpoint and pre-filled parameters.
 */
export function buildBlinkUrl(baseUrl: string, params: BlinkParams): string {
  const { type } = params;

  switch (type) {
    case "transfer": {
      const qs = new URLSearchParams();
      if (params.to) qs.set("to", params.to);
      if (params.amount) qs.set("amount", params.amount);
      const query = qs.toString();
      return `${baseUrl}/api/actions/transfer${query ? `?${query}` : ""}`;
    }
    case "swap": {
      const qs = new URLSearchParams();
      if (params.tokenOut) qs.set("tokenOut", params.tokenOut);
      if (params.amount) qs.set("amount", params.amount);
      const query = qs.toString();
      return `${baseUrl}/api/actions/swap${query ? `?${query}` : ""}`;
    }
    case "stake": {
      const qs = new URLSearchParams();
      if (params.amount) qs.set("amount", params.amount);
      if (params.validator) qs.set("validator", params.validator);
      const query = qs.toString();
      return `${baseUrl}/api/actions/stake${query ? `?${query}` : ""}`;
    }
    default:
      throw new Error(`Unknown blink type: ${type}`);
  }
}

/**
 * Builds an embeddable Blink URL in the evm-action: format
 * that @dialectlabs/blinks can render.
 */
export function buildEmbeddableBlinkUrl(
  baseUrl: string,
  params: BlinkParams
): string {
  return `evm-action:${buildBlinkUrl(baseUrl, params)}`;
}

/**
 * Fetches the Blink metadata from a built action URL.
 */
export async function fetchBlinkMetadata(
  actionUrl: string
): Promise<ActionGetResponse> {
  const res = await fetch(actionUrl, { method: "GET" });
  if (!res.ok) throw new Error(`Failed to fetch blink metadata: ${res.status}`);
  return res.json();
}
