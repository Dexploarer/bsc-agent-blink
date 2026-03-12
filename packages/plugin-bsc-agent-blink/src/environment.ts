/**
 * Environment and configuration helpers for the BSC Agent Blink plugin.
 */

import type { IAgentRuntime } from "@elizaos/core";
import type { PluginConfig } from "./types.js";

const DEFAULTS = {
  rpcUrl: "https://bsc-dataseed.binance.org/",
  chainId: "56",
  pancakeswapRouter: "0x10ED43C718714eb63d5aA57B78B54704E256024E",
  stakingContract: "0x0000000000000000000000000000000000002001",
  defaultValidator: "0x295e26495CEF6F69dFA69911d9D8e4F3bBadB89B",
};

/**
 * Load plugin config from runtime settings, falling back to env vars and defaults.
 */
export function loadConfig(runtime: IAgentRuntime): PluginConfig {
  const baseUrl = getSetting(runtime, "BSC_AGENT_BASE_URL");
  if (!baseUrl) {
    throw new Error(
      "BSC_AGENT_BASE_URL is required. Set it in your agent config or environment.",
    );
  }

  return {
    rpcUrl: getSetting(runtime, "BSC_RPC_URL") || DEFAULTS.rpcUrl,
    chainId: getSetting(runtime, "BSC_CHAIN_ID") || DEFAULTS.chainId,
    baseUrl: baseUrl.replace(/\/+$/, ""),
    pancakeswapRouter:
      getSetting(runtime, "PANCAKESWAP_ROUTER") || DEFAULTS.pancakeswapRouter,
    stakingContract:
      getSetting(runtime, "BSC_STAKING_CONTRACT") || DEFAULTS.stakingContract,
    defaultValidator:
      getSetting(runtime, "BSC_DEFAULT_VALIDATOR") || DEFAULTS.defaultValidator,
  };
}

function getSetting(runtime: IAgentRuntime, key: string): string | undefined {
  // Runtime getSetting checks character secrets > character settings > env
  try {
    const val = runtime.getSetting(key);
    if (val) return val;
  } catch {
    // getSetting may not exist on all runtime versions
  }
  return process.env[key] || undefined;
}

/**
 * Validate that an address is a valid EVM address (0x + 40 hex chars).
 */
export function isValidAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Get the network label for display (BSC Mainnet vs BSC Testnet).
 */
export function getNetworkLabel(chainId: string): string {
  switch (chainId) {
    case "56":
      return "BSC Mainnet";
    case "97":
      return "BSC Testnet";
    default:
      return `BSC (Chain ${chainId})`;
  }
}
