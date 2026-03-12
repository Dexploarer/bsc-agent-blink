/**
 * Agent Metadata builder for ERC-8004 Agent Metadata Profile compliance.
 *
 * Generates the JSON metadata that an agentURI should point to when
 * registering this agent on-chain via the ERC-8004 Identity Registry.
 *
 * This follows the bnbchain-skills requirement:
 *   "agentURI must point to JSON metadata following the Agent Metadata Profile:
 *    name, description, image, services (e.g. MCP endpoint)."
 */

import type { AgentMetadata, PluginConfig } from "./types.js";

/**
 * Build the Agent Metadata Profile JSON for BSC Agent Blink.
 *
 * @param config - Plugin configuration
 * @param agentName - Display name for the agent (from ElizaOS character)
 * @param created - ISO 8601 creation timestamp (optional, defaults to now)
 */
export function buildAgentMetadata(
  config: PluginConfig,
  agentName: string = "BSC Agent Blink",
  created?: string,
): AgentMetadata {
  return {
    name: agentName,
    description:
      "AI agent that generates interactive Blinks (Blockchain Links) for " +
      "on-chain actions on BNB Smart Chain. Supports BNB transfers, " +
      "PancakeSwap token swaps, and BNB staking delegation.",
    version: "0.1.0",
    created: created || new Date().toISOString(),
    capabilities: [
      "blink-generation",
      "bnb-transfer",
      "token-swap",
      "bnb-staking",
      "multi-channel",
    ],
    platforms: ["api", "telegram", "discord", "elizaos"],
    services: [
      {
        type: "http",
        name: "BSC Agent Blink API",
        url: `${config.baseUrl}/api/agent`,
      },
      {
        type: "blink-actions",
        name: "Transfer BNB",
        url: `${config.baseUrl}/api/actions/transfer`,
      },
      {
        type: "blink-actions",
        name: "Swap on PancakeSwap",
        url: `${config.baseUrl}/api/actions/swap`,
      },
      {
        type: "blink-actions",
        name: "Stake BNB",
        url: `${config.baseUrl}/api/actions/stake`,
      },
    ],
    blinkActions: [
      {
        type: "transfer",
        name: "Transfer BNB",
        description: "Send native BNB to any address on BNB Smart Chain",
        endpoint: `${config.baseUrl}/api/actions/transfer`,
      },
      {
        type: "swap",
        name: "Swap on PancakeSwap",
        description:
          "Swap BNB for any BSC token via PancakeSwap V2 Router",
        endpoint: `${config.baseUrl}/api/actions/swap`,
      },
      {
        type: "stake",
        name: "Stake BNB",
        description:
          "Delegate BNB to a validator for staking rewards",
        endpoint: `${config.baseUrl}/api/actions/stake`,
      },
    ],
  };
}

/**
 * Encode metadata as a data: URI for inline agentURI (no hosting required).
 */
export function metadataToDataUri(metadata: AgentMetadata): string {
  const json = JSON.stringify(metadata);
  return `data:application/json,${encodeURIComponent(json)}`;
}

/**
 * Build a hosted agentURI pointing to a metadata JSON file.
 */
export function metadataToHostedUri(baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/, "")}/agent-metadata.json`;
}
