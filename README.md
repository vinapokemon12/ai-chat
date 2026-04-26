# Cloudflare AI Chat Application

An AI-powered chat application built on Cloudflare using the Agents SDK, featuring:

- **LLM Integration**: Uses Llama 3.3 (70B) via Cloudflare Workers AI
- **Real-time Communication**: WebSocket-based chat interface for instant messaging
- **State Management**: Persistent conversation history using Agents SDK built-in state
- **Workflow Coordination**: Durable Objects for stateful, long-running agent instances

## Features

- **LLM (Llama 3.3 on Workers AI)**: Powered by Meta's Llama 3.3 70B model running on Cloudflare's global network  
- **Workflow/Coordination**: Uses Durable Objects via the Agents SDK for stateful agent coordination  
- **User Input via Chat**: Real-time WebSocket-based chat interface with a modern UI  
- **Memory/State**: Persistent conversation history stored in the agent's state, synced across sessions  

## Project Structure

```
cloudfareAiapp/
├── src/
│   ├── index.ts      # Main Worker entry point and HTTP/WebSocket routing
│   └── agent.ts      # ChatAgent class extending Agents SDK
├── package.json      # Dependencies and scripts
├── wrangler.toml     # Cloudflare Workers configuration
├── tsconfig.json     # TypeScript configuration
└── README.md         # This file
```

## Prerequisites

- Node.js 18+ and npm
- Cloudflare account with Workers AI enabled
- Wrangler CLI installed globally (or use npx)

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   - Copy `.dev.vars.example` to `.dev.vars` (if needed for external APIs)
   - Note: Workers AI doesn't require an API key for Llama 3.3

3. **Run locally:**
   ```bash
   npm start
   # or
   wrangler dev
   ```

4. **Deploy to Cloudflare:**
   ```bash
   npm run deploy
   # or
   wrangler deploy
   ```

## How It Works

### Architecture

1. **Main Worker (`src/index.ts`)**: 
   - Handles HTTP requests and serves the frontend HTML
   - Routes WebSocket connections to the ChatAgent Durable Object

2. **ChatAgent (`src/agent.ts`)**:
   - Extends the Agents SDK `Agent` class
   - Manages WebSocket connections for real-time communication
   - Maintains conversation history in persistent state
   - Calls Llama 3.3 via Workers AI for generating responses

3. **Frontend**:
   - Modern, responsive chat UI
   - WebSocket client for real-time messaging
   - Auto-reconnection on disconnect

### Key Components

- **LLM**: Uses `@cf/meta/llama-3.3-70b-instruct` model via Workers AI
- **State Management**: Conversation history persisted using `this.setState()` and `this.getState()`
- **WebSocket**: Real-time bidirectional communication between client and agent
- **Durable Objects**: Ensures stateful, persistent agent instances

## Development

The application uses:
- **TypeScript** for type safety
- **Agents SDK** for agent functionality
- **Workers AI** for LLM inference
- **Durable Objects** for stateful execution

## Assignment Requirements

- **LLM**: Llama 3.3 (70B) via Workers AI (`@cf/meta/llama-3.3-70b-instruct`)
- **Workflow/Coordination**: Durable Objects via Agents SDK
- **User Input**: Real-time chat via WebSocket
- **Memory/State**: Persistent conversation history using Agents SDK state management

## Notes

- The agent maintains conversation context across messages
- State is automatically synced and persisted
- WebSocket connections are handled automatically by the Agents SDK
- The frontend includes automatic reconnection logic

## License

MIT
