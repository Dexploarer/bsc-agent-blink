/**
 * Shared types for @bsc-agent-blink/plugin-elizaos.
 */

export type BlinkType = "transfer" | "swap" | "stake";

export interface BlinkParams {
  type: BlinkType;
  /** Transfer: recipient address */
  to?: string;
  /** Amount in BNB (human-readable, e.g. "0.1") */
  amount?: string;
  /** Swap: output token contract address */
  tokenOut?: string;
  /** Swap: output token symbol for display */
  tokenOutSymbol?: string;
  /** Stake: validator address */
  validator?: string;
}

export interface BlinkResult {
  blinkUrl: string;
  blinkType: BlinkType;
  message: string;
  params: BlinkParams;
}

export interface PluginConfig {
  rpcUrl: string;
  chainId: string;
  baseUrl: string;
  pancakeswapRouter: string;
  stakingContract: string;
  defaultValidator: string;
}

/** Agent metadata following the ERC-8004 Agent Metadata Profile. */
export interface AgentMetadata {
  name: string;
  description: string;
  version: string;
  created: string;
  capabilities: string[];
  platforms: string[];
  services: AgentServiceDescriptor[];
  blinkActions: BlinkActionDescriptor[];
}

export interface AgentServiceDescriptor {
  type: string;
  name: string;
  url: string;
}

export interface BlinkActionDescriptor {
  type: BlinkType;
  name: string;
  description: string;
  endpoint: string;
}

/** Supported BSC networks. */
export const SUPPORTED_NETWORKS = ["bsc", "bsc-testnet"] as const;
export type SupportedNetwork = (typeof SUPPORTED_NETWORKS)[number];

/** PancakeSwap V2 Router ABI fragment for swapExactETHForTokens */
export const SWAP_ABI = [
  {
    name: "swapExactETHForTokens",
    type: "function",
    inputs: [
      { name: "amountOutMin", type: "uint256" },
      { name: "path", type: "address[]" },
      { name: "to", type: "address" },
      { name: "deadline", type: "uint256" },
    ],
    outputs: [{ name: "amounts", type: "uint256[]" }],
  },
] as const;

/** BSC native staking ABI fragment for delegate */
export const STAKE_ABI = [
  {
    name: "delegate",
    type: "function",
    inputs: [
      { name: "validator", type: "address" },
      { name: "delegateVotePower", type: "bool" },
    ],
    outputs: [],
  },
] as const;

/** WBNB contract address on BSC mainnet */
export const WBNB_ADDRESS = "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c";
