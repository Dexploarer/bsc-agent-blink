/**
 * ElizaOS Evaluators for BSC Agent Blink.
 *
 * Evaluators assess agent responses after generation.
 */

import type {
  ActionExample,
  Evaluator,
  IAgentRuntime,
  Memory,
  State,
} from "@elizaos/core";
import { isValidAddress } from "./environment.js";

/**
 * Blink Safety Evaluator — validates that any Blink-related response
 * contains properly formatted addresses and doesn't leak sensitive data.
 *
 * Follows bnbchain-skills safety requirements:
 * - Validate 0x addresses
 * - Never include private keys
 * - Confirm network for write operations
 */
export const blinkSafetyEvaluator: Evaluator = {
  name: "blinkSafetyCheck",
  description:
    "Validates BSC Blink responses for address correctness and sensitive data leaks. " +
    "Ensures compliance with BNB Chain safety requirements.",
  alwaysRun: true,
  similes: ["blink safety", "address validation", "security check"],

  validate: async (
    _runtime: IAgentRuntime,
    message: Memory,
  ): Promise<boolean> => {
    const text = message.content?.text ?? "";
    // Run on messages that mention Blinks, addresses, or transactions
    return (
      text.toLowerCase().includes("blink") ||
      text.includes("0x") ||
      text.toLowerCase().includes("transfer") ||
      text.toLowerCase().includes("swap") ||
      text.toLowerCase().includes("stake")
    );
  },

  handler: async (
    _runtime: IAgentRuntime,
    message: Memory,
    _state?: State,
  ): Promise<void> => {
    const text = message.content?.text ?? "";

    // Check for potential private key leaks (64 hex chars after 0x)
    const privateKeyPattern = /0x[a-fA-F0-9]{64}/g;
    const matches = text.match(privateKeyPattern);
    if (matches) {
      // Filter out legitimate contract addresses (40 hex) vs private keys (64 hex)
      const suspiciousKeys = matches.filter(
        (m) => m.length === 66 && !isValidAddress(m.slice(0, 42)),
      );
      if (suspiciousKeys.length > 0) {
        console.warn(
          "[bsc-agent-blink] WARNING: Possible private key detected in response. " +
            "This should never happen. Review agent output.",
        );
      }
    }

    // Validate any addresses in the response
    const addressPattern = /0x[a-fA-F0-9]{40}/g;
    const addresses = text.match(addressPattern);
    if (addresses) {
      for (const addr of addresses) {
        if (!isValidAddress(addr)) {
          console.warn(
            `[bsc-agent-blink] Invalid address in response: ${addr}`,
          );
        }
      }
    }
  },

  examples: [
    {
      prompt: "Send 0.1 BNB to 0x295e26495CEF6F69dFA69911d9D8e4F3bBadB89B",
      messages: [
        {
          name: "user",
          content: {
            text: "Send 0.1 BNB to 0x295e26495CEF6F69dFA69911d9D8e4F3bBadB89B",
          },
        },
      ] as ActionExample[],
      outcome:
        "Valid: Address is properly formatted and no sensitive data leaked.",
    },
  ],
};
