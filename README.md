# BSC Agent Blink

AI agents that send interactive **Blinks** (Blockchain Links) over communication channels, enabling human users to execute on-chain actions on **BNB Smart Chain**.

## How It Works

1. A user sends a natural language prompt to the AI agent (via API, Telegram, or Discord)
2. The agent interprets the request and generates the appropriate **Blink**
3. The Blink is sent to the channel where the user can interact with it
4. The user connects their wallet and executes the on-chain action directly

## Supported Actions

| Action | Description |
|--------|-------------|
| **Transfer** | Send native BNB to any address |
| **Swap** | Swap BNB for any BSC token via PancakeSwap V2 |
| **Stake** | Delegate BNB to a validator for staking rewards |

## Architecture

```
User Prompt → AI Agent → Blink Builder → Channel Dispatcher
                                              ↓
                              Telegram / Discord / Web UI
                                              ↓
                                    User Executes Blink
                                              ↓
                                     On-Chain Transaction
```

### Key Components

- **`/api/agent`** — AI agent endpoint that processes prompts and returns Blinks
- **`/api/actions/transfer`** — BNB transfer Blink action
- **`/api/actions/swap`** — PancakeSwap token swap Blink action
- **`/api/actions/stake`** — BNB staking Blink action
- **`src/lib/agent/`** — Agent core: LLM integration, tool definitions, Blink builder, channel dispatcher

## Quick Start

```bash
# Clone the repository
git clone https://github.com/Dexploarer/bsc-agent-blink.git
cd bsc-agent-blink

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys and database URL

# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:push

# Start development server
npm run dev
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_CHAIN_ID` | BSC chain ID (`56` mainnet, `97` testnet) | Yes |
| `NEXT_PUBLIC_TOKEN_SYMBOL` | Token symbol (`BNB`) | Yes |
| `NEXT_PUBLIC_CHAIN_DISPLAY_NAME` | Display name for the chain | Yes |
| `OPENAI_API_KEY` | API key for the AI agent LLM | Yes |
| `OPENAI_BASE_URL` | Custom LLM endpoint (OpenAI-compatible) | No |
| `AGENT_MODEL` | LLM model name (default: `gpt-4o`) | No |
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `TELEGRAM_BOT_TOKEN` | Telegram Bot API token | No |
| `DISCORD_WEBHOOK_URL` | Discord webhook URL | No |

## Agent API

### POST `/api/agent`

Send a natural language prompt and receive a Blink or text response.

**Request:**
```json
{
  "prompt": "Send 0.1 BNB to 0x1234...",
  "channel": "api",
  "channelId": "optional-telegram-chat-id",
  "history": []
}
```

**Response:**
```json
{
  "agentMessage": "Here's a Blink to send 0.1 BNB:",
  "blinkUrl": "http://localhost:3000/api/actions/transfer?to=0x1234...&amount=0.1",
  "channel": "api"
}
```

## Tech Stack

- **Next.js 14** — React framework
- **Wagmi + ConnectKit** — EVM wallet integration
- **@dialectlabs/blinks** — Blink rendering and interaction
- **Viem** — EVM utilities
- **OpenAI SDK** — AI agent LLM (OpenAI-compatible)
- **Prisma** — Database ORM
- **Tailwind CSS** — Styling

## References

This project was built using patterns from:

- [blink-starter-evm](https://github.com/Dexploarer/blink-starter-evm) — EVM Blink templates
- [feedback-blink](https://github.com/Dexploarer/feedback-blink) — BSC feedback Blink example
- [example-hub](https://github.com/Dexploarer/example-hub) — BNB Chain developer examples
- [bnbchain-skills](https://github.com/Dexploarer/bnbchain-skills) — AI agent skills for BNB Chain MCP
