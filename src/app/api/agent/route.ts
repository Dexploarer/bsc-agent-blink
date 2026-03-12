import { processAgentPrompt, AgentResponse } from "@/lib/agent";
import { formatApiResponse, sendToTelegram, sendToDiscord } from "@/lib/agent/channels";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json",
};

export const OPTIONS = async () => new Response(null, { headers });

export const GET = async () => {
  return new Response(
    JSON.stringify({
      name: "BSC Agent Blink",
      description:
        "AI agent that generates interactive Blinks for on-chain actions on BNB Smart Chain.",
      actions: ["transfer", "swap", "stake"],
      usage: "POST a JSON body with { prompt, channel?, channelId? }",
    }),
    { headers }
  );
};

interface AgentRequest {
  prompt: string;
  channel?: "telegram" | "discord" | "api";
  channelId?: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
}

export const POST = async (req: Request) => {
  try {
    const body: AgentRequest = await req.json();
    const { prompt, channel = "api", channelId, history } = body;

    if (!prompt || typeof prompt !== "string") {
      return new Response(
        JSON.stringify({ error: "A 'prompt' string is required" }),
        { status: 400, headers }
      );
    }

    const baseUrl = new URL(req.url).origin;

    // Process through the AI agent
    const agentResponse: AgentResponse = await processAgentPrompt(
      prompt,
      baseUrl,
      history
    );

    // Dispatch to the requested channel
    switch (channel) {
      case "telegram":
        if (channelId) {
          await sendToTelegram(channelId, agentResponse, baseUrl);
        }
        break;
      case "discord":
        await sendToDiscord(agentResponse, baseUrl);
        break;
      case "api":
      default:
        break;
    }

    // Always return the response to the caller
    const payload = formatApiResponse(agentResponse);

    return new Response(JSON.stringify(payload), { status: 200, headers });
  } catch (error) {
    console.error("Agent error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers,
    });
  }
};
