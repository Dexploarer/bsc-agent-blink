/**
 * ElizaOS Actions for BSC Agent Blink.
 *
 * Three Blink actions:
 *   BSC_TRANSFER_BLINK  — Generate a Blink for transferring BNB
 *   BSC_SWAP_BLINK      — Generate a Blink for swapping BNB on PancakeSwap
 *   BSC_STAKE_BLINK     — Generate a Blink for staking BNB with a validator
 */

import type {
  Action,
  ActionExample,
  ActionResult,
  HandlerCallback,
  IAgentRuntime,
  Memory,
  State,
} from "@elizaos/core";
import { buildBlinkResult } from "./blink-builder.js";
import { getNetworkLabel, isValidAddress, loadConfig } from "./environment.js";
import type { BlinkParams } from "./types.js";

// ── Helpers ───────────────────────────────────────────────────────────────────

function extractParam(text: string, key: string): string | undefined {
  // Match patterns like "to 0x1234..." or "to: 0x1234..."
  const patterns = [
    new RegExp(`${key}[:\\s]+([^\\s,]+)`, "i"),
    new RegExp(`${key}\\s*=\\s*([^\\s,]+)`, "i"),
  ];
  for (const p of patterns) {
    const match = text.match(p);
    if (match?.[1]) return match[1];
  }
  return undefined;
}

function extractAddress(text: string): string | undefined {
  const match = text.match(/0x[a-fA-F0-9]{40}/);
  return match?.[0];
}

function extractAmount(text: string): string | undefined {
  // Match patterns like "0.1 BNB", "send 0.5", "amount 1.0"
  const match = text.match(
    /(?:^|\s)([\d]+\.?[\d]*)[\s]*(?:BNB|bnb)?(?:\s|$|,)/,
  );
  return match?.[1];
}

function containsBlinkKeyword(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((k) => lower.includes(k));
}

// ── Action: BSC_TRANSFER_BLINK ──────────────────────────────────────────────

export const transferBlinkAction: Action = {
  name: "BSC_TRANSFER_BLINK",
  similes: [
    "send bnb",
    "transfer bnb",
    "send blink transfer",
    "create transfer blink",
    "transfer blink",
    "send native token",
    "send coins",
  ],
  description:
    "Generates an interactive Blink (blockchain action link) that allows users to transfer native BNB to an address on BNB Smart Chain. The Blink can be embedded in chat interfaces, Telegram, or Discord.",

  validate: async (
    _runtime: IAgentRuntime,
    message: Memory,
  ): Promise<boolean> => {
    const text = message.content?.text ?? "";
    return containsBlinkKeyword(text, [
      "transfer",
      "send bnb",
      "send blink",
      "transfer blink",
    ]);
  },

  handler: async (
    runtime: IAgentRuntime,
    message: Memory,
    _state: State | undefined,
    _options?: Record<string, unknown>,
    callback?: HandlerCallback,
  ): Promise<ActionResult | undefined> => {
    let config;
    try {
      config = loadConfig(runtime);
    } catch (err) {
      const errorMsg = `Configuration error: ${(err as Error).message}`;
      await callback?.({ text: errorMsg });
      return { success: false, error: errorMsg };
    }

    const text = message.content?.text ?? "";
    const to = extractParam(text, "to") || extractAddress(text);
    const amount = extractParam(text, "amount") || extractAmount(text);

    if (to && !isValidAddress(to)) {
      const errorMsg = `Invalid recipient address: ${to}. Must be a valid 0x address (40 hex characters).`;
      await callback?.({ text: errorMsg });
      return { success: false, error: errorMsg };
    }

    const params: BlinkParams = {
      type: "transfer",
      to,
      amount,
    };

    const network = getNetworkLabel(config.chainId);
    const description = to
      ? `Transfer${amount ? ` ${amount}` : ""} BNB to \`${to}\` on ${network}`
      : `Transfer BNB on ${network}`;

    const result = buildBlinkResult(
      config.baseUrl,
      params,
      `Here's your transfer Blink for ${network}. ${description}`,
    );

    await callback?.({
      text:
        `${result.message}\n\n` +
        `**Blink URL:** ${result.blinkUrl}\n` +
        `**Embeddable:** \`evm-action:${result.blinkUrl}\`\n\n` +
        `Users can click this link to execute the transfer directly from their wallet.`,
    });

    return {
      success: true,
      text: result.message,
      data: {
        blinkUrl: result.blinkUrl,
        blinkType: result.blinkType,
        params: result.params,
      },
    };
  },

  examples: [
    [
      {
        name: "{{user1}}",
        content: {
          text: "Send 0.1 BNB to 0x295e26495CEF6F69dFA69911d9D8e4F3bBadB89B",
        },
      },
      {
        name: "{{agentName}}",
        content: {
          text: "Here's your transfer Blink for BSC Mainnet.",
          action: "BSC_TRANSFER_BLINK",
        },
      },
    ],
    [
      {
        name: "{{user1}}",
        content: { text: "create a transfer blink for BNB" },
      },
      {
        name: "{{agentName}}",
        content: {
          text: "Here's your transfer Blink. Users can fill in the recipient and amount.",
          action: "BSC_TRANSFER_BLINK",
        },
      },
    ],
  ] as unknown as ActionExample[][],
};

// ── Action: BSC_SWAP_BLINK ──────────────────────────────────────────────────

export const swapBlinkAction: Action = {
  name: "BSC_SWAP_BLINK",
  similes: [
    "swap bnb",
    "swap tokens",
    "pancakeswap",
    "create swap blink",
    "swap blink",
    "exchange bnb",
    "trade bnb",
    "buy token",
  ],
  description:
    "Generates an interactive Blink that allows users to swap BNB for any BSC token via PancakeSwap V2. The Blink handles the router call and transaction encoding.",

  validate: async (
    _runtime: IAgentRuntime,
    message: Memory,
  ): Promise<boolean> => {
    const text = message.content?.text ?? "";
    return containsBlinkKeyword(text, [
      "swap",
      "pancakeswap",
      "exchange",
      "trade",
      "buy token",
      "swap blink",
    ]);
  },

  handler: async (
    runtime: IAgentRuntime,
    message: Memory,
    _state: State | undefined,
    _options?: Record<string, unknown>,
    callback?: HandlerCallback,
  ): Promise<ActionResult | undefined> => {
    let config;
    try {
      config = loadConfig(runtime);
    } catch (err) {
      const errorMsg = `Configuration error: ${(err as Error).message}`;
      await callback?.({ text: errorMsg });
      return { success: false, error: errorMsg };
    }

    const text = message.content?.text ?? "";
    const tokenOut = extractParam(text, "tokenOut") || extractParam(text, "token");
    const amount = extractParam(text, "amount") || extractAmount(text);

    // Try to extract token symbol from text (e.g. "swap BNB for CAKE")
    const symbolMatch = text.match(/(?:for|to|into)\s+(\w+)/i);
    const tokenOutSymbol = symbolMatch?.[1]?.toUpperCase();

    // Extract token address if present
    const tokenAddress = tokenOut || extractAddress(text);
    if (tokenAddress && !isValidAddress(tokenAddress)) {
      const errorMsg = `Invalid token address: ${tokenAddress}. Must be a valid 0x address.`;
      await callback?.({ text: errorMsg });
      return { success: false, error: errorMsg };
    }

    const params: BlinkParams = {
      type: "swap",
      tokenOut: tokenAddress,
      tokenOutSymbol,
      amount,
    };

    const network = getNetworkLabel(config.chainId);
    const tokenLabel = tokenOutSymbol || (tokenAddress ? `${tokenAddress.slice(0, 8)}...` : "tokens");
    const description = `Swap${amount ? ` ${amount}` : ""} BNB for ${tokenLabel} on PancakeSwap (${network})`;

    const result = buildBlinkResult(config.baseUrl, params, description);

    await callback?.({
      text:
        `${result.message}\n\n` +
        `**Blink URL:** ${result.blinkUrl}\n` +
        `**Router:** \`${config.pancakeswapRouter}\`\n` +
        `**Embeddable:** \`evm-action:${result.blinkUrl}\`\n\n` +
        `Users can click this link to execute the swap directly from their wallet.`,
    });

    return {
      success: true,
      text: result.message,
      data: {
        blinkUrl: result.blinkUrl,
        blinkType: result.blinkType,
        params: result.params,
        router: config.pancakeswapRouter,
      },
    };
  },

  examples: [
    [
      {
        name: "{{user1}}",
        content: { text: "Swap 0.5 BNB for CAKE on PancakeSwap" },
      },
      {
        name: "{{agentName}}",
        content: {
          text: "Here's your swap Blink to exchange 0.5 BNB for CAKE on PancakeSwap.",
          action: "BSC_SWAP_BLINK",
        },
      },
    ],
    [
      {
        name: "{{user1}}",
        content: { text: "create a swap blink for USDT" },
      },
      {
        name: "{{agentName}}",
        content: {
          text: "Here's your swap Blink for USDT. Provide the token contract address and BNB amount.",
          action: "BSC_SWAP_BLINK",
        },
      },
    ],
  ] as unknown as ActionExample[][],
};

// ── Action: BSC_STAKE_BLINK ─────────────────────────────────────────────────

export const stakeBlinkAction: Action = {
  name: "BSC_STAKE_BLINK",
  similes: [
    "stake bnb",
    "delegate bnb",
    "staking",
    "create stake blink",
    "stake blink",
    "earn rewards",
    "validator stake",
  ],
  description:
    "Generates an interactive Blink that allows users to stake (delegate) BNB with a validator on BNB Smart Chain to earn staking rewards. Supports custom validator addresses and preset amounts.",

  validate: async (
    _runtime: IAgentRuntime,
    message: Memory,
  ): Promise<boolean> => {
    const text = message.content?.text ?? "";
    return containsBlinkKeyword(text, [
      "stake",
      "staking",
      "delegate",
      "validator",
      "stake blink",
      "earn rewards",
    ]);
  },

  handler: async (
    runtime: IAgentRuntime,
    message: Memory,
    _state: State | undefined,
    _options?: Record<string, unknown>,
    callback?: HandlerCallback,
  ): Promise<ActionResult | undefined> => {
    let config;
    try {
      config = loadConfig(runtime);
    } catch (err) {
      const errorMsg = `Configuration error: ${(err as Error).message}`;
      await callback?.({ text: errorMsg });
      return { success: false, error: errorMsg };
    }

    const text = message.content?.text ?? "";
    const amount = extractParam(text, "amount") || extractAmount(text);
    const validatorParam = extractParam(text, "validator");
    const validator = validatorParam || extractAddress(text) || config.defaultValidator;

    if (validator && !isValidAddress(validator)) {
      const errorMsg = `Invalid validator address: ${validator}. Must be a valid 0x address.`;
      await callback?.({ text: errorMsg });
      return { success: false, error: errorMsg };
    }

    const params: BlinkParams = {
      type: "stake",
      amount,
      validator,
    };

    const network = getNetworkLabel(config.chainId);
    const description = `Stake${amount ? ` ${amount}` : ""} BNB with validator \`${validator?.slice(0, 10)}...\` on ${network}`;

    const result = buildBlinkResult(config.baseUrl, params, description);

    await callback?.({
      text:
        `${result.message}\n\n` +
        `**Blink URL:** ${result.blinkUrl}\n` +
        `**Staking Contract:** \`${config.stakingContract}\`\n` +
        `**Validator:** \`${validator}\`\n` +
        `**Embeddable:** \`evm-action:${result.blinkUrl}\`\n\n` +
        `Users can click this link to delegate BNB and start earning staking rewards.`,
    });

    return {
      success: true,
      text: result.message,
      data: {
        blinkUrl: result.blinkUrl,
        blinkType: result.blinkType,
        params: result.params,
        stakingContract: config.stakingContract,
      },
    };
  },

  examples: [
    [
      {
        name: "{{user1}}",
        content: { text: "Stake 1 BNB" },
      },
      {
        name: "{{agentName}}",
        content: {
          text: "Here's your staking Blink. Delegate 1 BNB to the default validator.",
          action: "BSC_STAKE_BLINK",
        },
      },
    ],
    [
      {
        name: "{{user1}}",
        content: { text: "delegate 0.5 BNB to validator 0x295e26495CEF6F69dFA69911d9D8e4F3bBadB89B" },
      },
      {
        name: "{{agentName}}",
        content: {
          text: "Here's your staking Blink to delegate 0.5 BNB to the specified validator.",
          action: "BSC_STAKE_BLINK",
        },
      },
    ],
  ] as unknown as ActionExample[][],
};
