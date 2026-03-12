/**
 * Blink URL builder — constructs action URLs for BSC Agent Blink endpoints.
 */

import type { BlinkParams, BlinkResult } from "./types.js";

/**
 * Build a Blink action URL from parsed parameters.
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
 * Build an embeddable Blink URL in evm-action: format
 * for rendering with @dialectlabs/blinks.
 */
export function buildEmbeddableBlinkUrl(
  baseUrl: string,
  params: BlinkParams,
): string {
  return `evm-action:${buildBlinkUrl(baseUrl, params)}`;
}

/**
 * Create a full BlinkResult with URL and display message.
 */
export function buildBlinkResult(
  baseUrl: string,
  params: BlinkParams,
  message: string,
): BlinkResult {
  return {
    blinkUrl: buildBlinkUrl(baseUrl, params),
    blinkType: params.type,
    message,
    params,
  };
}
