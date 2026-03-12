/**
 * Tool definitions for the AI agent.
 * These are passed to the LLM as function-calling tools so the agent
 * can decide which Blink action to send to the channel.
 */

export const AGENT_TOOLS = [
  {
    type: "function" as const,
    function: {
      name: "send_transfer_blink",
      description:
        "Send a Blink that allows a user to transfer native BNB to an address on BNB Smart Chain.",
      parameters: {
        type: "object",
        properties: {
          to: {
            type: "string",
            description: "Recipient wallet address (0x...)",
          },
          amount: {
            type: "string",
            description: "Amount of BNB to transfer",
          },
          message: {
            type: "string",
            description:
              "A short message to display alongside the Blink in the channel",
          },
        },
        required: ["message"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "send_swap_blink",
      description:
        "Send a Blink that allows a user to swap BNB for a token on PancakeSwap.",
      parameters: {
        type: "object",
        properties: {
          tokenOut: {
            type: "string",
            description: "The token contract address to swap into (0x...)",
          },
          tokenOutSymbol: {
            type: "string",
            description: "Human-readable symbol of the output token (e.g. CAKE, USDT)",
          },
          amount: {
            type: "string",
            description: "Amount of BNB to swap",
          },
          message: {
            type: "string",
            description:
              "A short message to display alongside the Blink in the channel",
          },
        },
        required: ["message"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "send_stake_blink",
      description:
        "Send a Blink that allows a user to stake BNB with a validator on BNB Smart Chain.",
      parameters: {
        type: "object",
        properties: {
          amount: {
            type: "string",
            description: "Amount of BNB to stake",
          },
          validator: {
            type: "string",
            description: "Validator address to delegate to (optional)",
          },
          message: {
            type: "string",
            description:
              "A short message to display alongside the Blink in the channel",
          },
        },
        required: ["message"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "reply_text",
      description:
        "Reply to the user with a text message when no Blink action is needed.",
      parameters: {
        type: "object",
        properties: {
          message: {
            type: "string",
            description: "The text message to send back",
          },
        },
        required: ["message"],
      },
    },
  },
];
