import { AgentResponse } from "./index";

/**
 * Channel dispatcher — sends agent responses (Blinks or text) to
 * external messaging channels like Telegram or Discord.
 */

export interface ChannelPayload {
  agentMessage: string;
  blinkUrl?: string;
  channel: "telegram" | "discord" | "api";
}

/**
 * Dispatch an agent response to Telegram via Bot API.
 */
export async function sendToTelegram(
  chatId: string,
  response: AgentResponse,
  baseUrl: string
): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return false;

  const text = response.blinkUrl
    ? `${response.message}\n\nExecute action: ${response.blinkUrl}`
    : response.message;

  const res = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
      }),
    }
  );

  return res.ok;
}

/**
 * Dispatch an agent response to Discord via webhook.
 */
export async function sendToDiscord(
  response: AgentResponse,
  baseUrl: string
): Promise<boolean> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) return false;

  const content = response.blinkUrl
    ? `${response.message}\n\nExecute action: ${response.blinkUrl}`
    : response.message;

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });

  return res.ok;
}

/**
 * Format an agent response for the API channel (JSON response).
 */
export function formatApiResponse(response: AgentResponse): ChannelPayload {
  return {
    agentMessage: response.message,
    blinkUrl: response.blinkUrl,
    channel: "api",
  };
}
