import OpenAI from "openai";
import { AGENT_TOOLS } from "./tools";
import { BlinkParams, BlinkType, buildBlinkUrl } from "./blink-builder";

const SYSTEM_PROMPT = `You are an AI agent for BNB Smart Chain (BSC). You help users perform on-chain actions by sending interactive Blinks — blockchain action links that users can execute directly.

Available actions you can send as Blinks:
1. **Transfer BNB** — Send native BNB to any address
2. **Swap tokens** — Swap BNB for any BSC token via PancakeSwap
3. **Stake BNB** — Delegate BNB to a validator for staking rewards

When a user asks to perform a blockchain action, use the appropriate tool to send a Blink.
When a user asks a general question about BSC, reply with text.

Always be helpful, concise, and security-conscious. Never ask for private keys.
If a user provides an address, validate it looks like a valid 0x address before using it.`;

export interface AgentResponse {
  type: "blink" | "text";
  message: string;
  blinkUrl?: string;
  blinkParams?: BlinkParams;
}

/**
 * Process a user prompt through the AI agent and return either
 * a Blink action or a text response.
 */
export async function processAgentPrompt(
  prompt: string,
  baseUrl: string,
  conversationHistory?: Array<{ role: "user" | "assistant"; content: string }>
): Promise<AgentResponse> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
  });

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...(conversationHistory || []),
    { role: "user", content: prompt },
  ];

  const completion = await openai.chat.completions.create({
    model: process.env.AGENT_MODEL || "gpt-4o",
    messages,
    tools: AGENT_TOOLS,
    tool_choice: "auto",
  });

  const choice = completion.choices[0];

  // If the model wants to call a tool
  if (choice.finish_reason === "tool_calls" && choice.message.tool_calls) {
    const toolCall = choice.message.tool_calls[0];
    const args = JSON.parse(toolCall.function.arguments);

    switch (toolCall.function.name) {
      case "send_transfer_blink": {
        const params: BlinkParams = {
          type: "transfer",
          to: args.to,
          amount: args.amount,
        };
        return {
          type: "blink",
          message: args.message,
          blinkUrl: buildBlinkUrl(baseUrl, params),
          blinkParams: params,
        };
      }
      case "send_swap_blink": {
        const params: BlinkParams = {
          type: "swap",
          tokenOut: args.tokenOut,
          tokenOutSymbol: args.tokenOutSymbol,
          amount: args.amount,
        };
        return {
          type: "blink",
          message: args.message,
          blinkUrl: buildBlinkUrl(baseUrl, params),
          blinkParams: params,
        };
      }
      case "send_stake_blink": {
        const params: BlinkParams = {
          type: "stake",
          amount: args.amount,
          validator: args.validator,
        };
        return {
          type: "blink",
          message: args.message,
          blinkUrl: buildBlinkUrl(baseUrl, params),
          blinkParams: params,
        };
      }
      case "reply_text":
        return {
          type: "text",
          message: args.message,
        };
      default:
        return {
          type: "text",
          message: choice.message.content || "I'm not sure how to help with that.",
        };
    }
  }

  // Plain text response
  return {
    type: "text",
    message: choice.message.content || "I'm not sure how to help with that.",
  };
}
