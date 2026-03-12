"use client";

import { useState } from "react";
import {
  Blink,
  useBlink,
  useActionsRegistryInterval,
} from "@dialectlabs/blinks";
import { useEvmWagmiAdapter } from "@dialectlabs/blinks/hooks/evm";
import "@dialectlabs/blinks/index.css";
import { useModal } from "connectkit";

export default function Home() {
  useActionsRegistryInterval();

  const [prompt, setPrompt] = useState("");
  const [agentMessage, setAgentMessage] = useState("");
  const [blinkActionUrl, setBlinkActionUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { setOpen } = useModal();

  const { adapter } = useEvmWagmiAdapter({
    onConnectWalletRequest: async () => {
      setOpen(true);
    },
  });

  // Build the evm-action: URL for the Blink renderer
  const blinkUrl = blinkActionUrl ? `evm-action:${blinkActionUrl}` : "";
  const { blink, isLoading: blinkLoading } = useBlink({ url: blinkUrl });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setAgentMessage("");
    setBlinkActionUrl("");

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (data.error) {
        setAgentMessage(`Error: ${data.error}`);
      } else {
        setAgentMessage(data.agentMessage);
        if (data.blinkUrl) {
          setBlinkActionUrl(data.blinkUrl);
        }
      }
    } catch {
      setAgentMessage("Failed to reach the agent. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex flex-col items-center min-h-[calc(100vh-64px)] p-8">
      <div className="w-full max-w-2xl">
        <h1 className="text-4xl font-bold mb-2">BSC Agent Blink</h1>
        <p className="text-gray-400 mb-8">
          Ask the AI agent to perform on-chain actions on BNB Smart Chain.
          The agent will generate interactive Blinks you can execute directly.
        </p>

        {/* Agent prompt input */}
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-3">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Send 0.1 BNB to 0x1234..., Swap 0.5 BNB for CAKE, Stake 1 BNB"
              className="flex-1 px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 bg-yellow-500 text-black font-semibold rounded-lg hover:bg-yellow-400 disabled:opacity-50 transition-colors"
            >
              {isLoading ? "Thinking..." : "Send"}
            </button>
          </div>
        </form>

        {/* Agent response */}
        {agentMessage && (
          <div className="mb-6 p-4 bg-gray-900 border border-gray-700 rounded-lg">
            <p className="text-sm text-gray-400 mb-1">Agent</p>
            <p className="text-white">{agentMessage}</p>
          </div>
        )}

        {/* Blink renderer */}
        {blinkActionUrl && (
          <div className="flex justify-center">
            {blinkLoading || !blink ? (
              <div className="p-8 text-gray-400">Loading Blink...</div>
            ) : (
              <div className="w-full max-w-lg">
                <Blink
                  blink={blink}
                  adapter={adapter}
                  securityLevel="all"
                  stylePreset="x-dark"
                />
              </div>
            )}
          </div>
        )}

        {/* Quick action examples */}
        {!agentMessage && !blinkActionUrl && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <QuickAction
              title="Transfer BNB"
              description="Send native BNB to any address"
              onClick={() => setPrompt("Send 0.1 BNB to 0x295e26495CEF6F69dFA69911d9D8e4F3bBadB89B")}
            />
            <QuickAction
              title="Swap Tokens"
              description="Swap BNB for tokens on PancakeSwap"
              onClick={() => setPrompt("Swap 0.5 BNB for CAKE")}
            />
            <QuickAction
              title="Stake BNB"
              description="Delegate BNB to earn staking rewards"
              onClick={() => setPrompt("Stake 1 BNB")}
            />
          </div>
        )}
      </div>
    </main>
  );
}

function QuickAction({
  title,
  description,
  onClick,
}: {
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="p-4 bg-gray-900 border border-gray-700 rounded-lg text-left hover:border-yellow-500 transition-colors"
    >
      <h3 className="font-semibold text-white mb-1">{title}</h3>
      <p className="text-sm text-gray-400">{description}</p>
    </button>
  );
}
