/**
 * @bsc-agent-blink/plugin-elizaos
 *
 * ElizaOS "-next" plugin for BSC Agent Blink — AI-powered interactive
 * Blinks (Blockchain Links) for on-chain actions on BNB Smart Chain.
 *
 * This plugin integrates BSC Agent Blink's capabilities into the ElizaOS
 * agent framework, enabling any ElizaOS agent to generate and dispatch
 * interactive Blinks for:
 *
 *   - Transfer BNB (BSC_TRANSFER_BLINK)
 *   - Swap tokens via PancakeSwap (BSC_SWAP_BLINK)
 *   - Stake BNB with validators (BSC_STAKE_BLINK)
 *
 * Compliant with:
 *   - BNB Chain MCP skill safety requirements (bnbchain-skills)
 *   - ERC-8004 Agent Metadata Profile
 *   - ElizaOS v2/next Plugin interface
 *
 * @see https://github.com/Dexploarer/bsc-agent-blink
 */

import type { Plugin } from "@elizaos/core";
import {
  stakeBlinkAction,
  swapBlinkAction,
  transferBlinkAction,
} from "./actions.js";
import { blinkSafetyEvaluator } from "./evaluators.js";
import { blinkActionsProvider, bscChainProvider } from "./providers.js";

// ── Re-exports ──────────────────────────────────────────────────────────────

export { transferBlinkAction, swapBlinkAction, stakeBlinkAction } from "./actions.js";
export { bscChainProvider, blinkActionsProvider } from "./providers.js";
export { blinkSafetyEvaluator } from "./evaluators.js";
export { buildBlinkUrl, buildEmbeddableBlinkUrl, buildBlinkResult } from "./blink-builder.js";
export { loadConfig, isValidAddress, getNetworkLabel } from "./environment.js";
export type {
  BlinkType,
  BlinkParams,
  BlinkResult,
  PluginConfig,
  AgentMetadata,
  AgentServiceDescriptor,
  BlinkActionDescriptor,
  SupportedNetwork,
} from "./types.js";
export {
  SUPPORTED_NETWORKS,
  SWAP_ABI,
  STAKE_ABI,
  WBNB_ADDRESS,
} from "./types.js";

// ── Plugin Definition ───────────────────────────────────────────────────────

export const bscAgentBlinkPlugin: Plugin = {
  name: "@bsc-agent-blink/plugin-elizaos",
  description:
    "BSC Agent Blink plugin for ElizaOS — generates interactive Blinks " +
    "for BNB transfers, PancakeSwap token swaps, and BNB staking on " +
    "BNB Smart Chain. Compliant with bnbchain-skills safety requirements.",

  init: async (
    config: Record<string, string>,
    _runtime: unknown,
  ): Promise<void> => {
    const baseUrl = config.BSC_AGENT_BASE_URL || process.env.BSC_AGENT_BASE_URL;
    if (baseUrl) {
      console.log(
        `[bsc-agent-blink] Plugin initialized. Blink API: ${baseUrl}`,
      );
    } else {
      console.warn(
        "[bsc-agent-blink] BSC_AGENT_BASE_URL not set. " +
          "Configure it in agent settings to enable Blink generation.",
      );
    }
  },

  actions: [
    transferBlinkAction,
    swapBlinkAction,
    stakeBlinkAction,
  ],

  providers: [
    bscChainProvider,
    blinkActionsProvider,
  ],

  evaluators: [
    blinkSafetyEvaluator,
  ],

  // No services, adapters, models, or routes needed —
  // this plugin generates Blink URLs that point to the BSC Agent Blink API.
};

export default bscAgentBlinkPlugin;
