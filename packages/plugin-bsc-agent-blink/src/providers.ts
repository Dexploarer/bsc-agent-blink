/**
 * ElizaOS Providers for BSC Agent Blink.
 *
 * Providers inject contextual information into the agent's reasoning.
 */

import type { IAgentRuntime, Memory, Provider, ProviderResult, State } from "@elizaos/core";
import { getNetworkLabel, loadConfig } from "./environment.js";

/**
 * BSC Chain Context Provider — injects BNB Smart Chain context into the agent's
 * reasoning so it understands its available on-chain capabilities.
 */
export const bscChainProvider: Provider = {
  name: "bscChainContext",
  description:
    "Provides BNB Smart Chain context including network info, available Blink actions, and contract addresses.",

  get: async (
    runtime: IAgentRuntime,
    _message: Memory,
    _state: State,
  ): Promise<ProviderResult> => {
    let config;
    try {
      config = loadConfig(runtime);
    } catch {
      return {
        text: "BSC Agent Blink is not fully configured. BSC_AGENT_BASE_URL is required.",
        values: { bscConfigured: false },
        data: { configured: false },
      };
    }

    const network = getNetworkLabel(config.chainId);

    return {
      text: [
        `You are connected to ${network} (Chain ID: ${config.chainId}).`,
        `You can generate interactive Blinks (blockchain action links) for:`,
        `1. Transfer BNB — Send native BNB to any address`,
        `2. Swap tokens — Swap BNB for any BSC token via PancakeSwap V2 (Router: ${config.pancakeswapRouter})`,
        `3. Stake BNB — Delegate BNB to a validator (Default: ${config.defaultValidator.slice(0, 10)}...)`,
        ``,
        `Blinks are interactive links that users can execute directly from their wallet.`,
        `The Blink API is hosted at: ${config.baseUrl}`,
        ``,
        `Safety: Always validate 0x addresses before generating Blinks.`,
        `Never ask for or handle private keys — Blinks use wallet signing.`,
      ].join("\n"),
      values: {
        bscConfigured: true,
        chainId: config.chainId,
        network,
        baseUrl: config.baseUrl,
      },
      data: {
        configured: true,
        chainId: config.chainId,
        network,
        baseUrl: config.baseUrl,
        contracts: {
          pancakeswapRouter: config.pancakeswapRouter,
          stakingContract: config.stakingContract,
          defaultValidator: config.defaultValidator,
        },
      },
    };
  },
};

/**
 * Blink Actions Provider — lists the available Blink action endpoints.
 */
export const blinkActionsProvider: Provider = {
  name: "blinkActions",
  description:
    "Lists available BSC Blink action endpoints with their parameters.",
  dynamic: true,

  get: async (
    runtime: IAgentRuntime,
    _message: Memory,
    _state: State,
  ): Promise<ProviderResult> => {
    let config;
    try {
      config = loadConfig(runtime);
    } catch {
      return { text: "", values: {}, data: {} };
    }

    const actions = [
      {
        type: "transfer",
        endpoint: `${config.baseUrl}/api/actions/transfer`,
        params: "to (0x address), amount (BNB)",
      },
      {
        type: "swap",
        endpoint: `${config.baseUrl}/api/actions/swap`,
        params: "tokenOut (0x address), amount (BNB)",
      },
      {
        type: "stake",
        endpoint: `${config.baseUrl}/api/actions/stake`,
        params: "amount (BNB), validator (0x address, optional)",
      },
    ];

    return {
      text: actions
        .map((a) => `- ${a.type}: ${a.endpoint} (${a.params})`)
        .join("\n"),
      values: { blinkActionCount: actions.length },
      data: { actions },
    };
  },
};
