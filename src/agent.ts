export class ChatAgent {
  private state: DurableObjectState;
  private env: Env;
  private conversationHistory: Array<{ role: string; content: string }> = [];
  private websocket: WebSocket | null = null;

  constructor(state: DurableObjectState, env: Env) {
    this.state = state;
    this.env = env;
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") === "websocket") {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);

      this.websocket = server;
      this.websocket.accept();

      await this.loadState();

      this.websocket.addEventListener("message", async (event) => {
        try {
          const data = JSON.parse(event.data as string);
          if (data.type === "message" && data.content) {
            await this.handleUserMessage(data.content);
          }
        } catch (error) {
          console.error("Error parsing WebSocket message:", error);
          this.sendWebSocketMessage(
            JSON.stringify({ type: "error", error: "Invalid message format" })
          );
        }
      });

      this.websocket.addEventListener("close", () => {
        console.log("WebSocket connection closed");
      });

      this.websocket.addEventListener("error", (error) => {
        console.error("WebSocket error:", error);
      });

      return new Response(null, {
        status: 101,
        webSocket: client,
      });
    }

    return new Response("Not Found", { status: 404 });
  }

  private async loadState(): Promise<void> {
    try {
      const stored = await this.state.storage.get<Array<{ role: string; content: string }>>(
        "conversationHistory"
      );
      if (stored) {
        this.conversationHistory = stored;
      }
    } catch (error) {
      console.error("Error loading state:", error);
    }
  }

  private async saveState(): Promise<void> {
    try {
      await this.state.storage.put("conversationHistory", this.conversationHistory);
    } catch (error) {
      console.error("Error saving state:", error);
    }
  }

  private sendWebSocketMessage(message: string): void {
    if (this.websocket && this.websocket.readyState === WebSocket.READY_STATE_OPEN) {
      this.websocket.send(message);
    }
  }

  private async handleUserMessage(userMessage: string): Promise<void> {
    this.conversationHistory.push({ role: "user", content: userMessage });
    await this.saveState();

    this.sendWebSocketMessage(JSON.stringify({ type: "typing" }));

    try {
      const aiResponse = await this.getAIResponse(userMessage);

      this.conversationHistory.push({ role: "assistant", content: aiResponse });
      await this.saveState();

      this.sendWebSocketMessage(
        JSON.stringify({ type: "message", content: aiResponse })
      );
    } catch (error) {
      console.error("Error getting AI response:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to get AI response";
      this.sendWebSocketMessage(
        JSON.stringify({ type: "error", error: errorMessage })
      );
    }
  }

  private async getAIResponse(userMessage: string): Promise<string> {
    const messages = this.buildPromptWithHistory(userMessage);

    const response = await this.env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
      messages: messages,
      max_tokens: 512,
      temperature: 0.7,
    });

    if (response) {
      if (typeof response === "string") {
        return response.trim();
      } else if (response.response) {
        return String(response.response).trim();
      } else if (response.text) {
        return String(response.text).trim();
      } else if (response.description) {
        return String(response.description).trim();
      } else if (response.choices && response.choices[0] && response.choices[0].message) {
        return String(response.choices[0].message.content || response.choices[0].message).trim();
      } else {
        console.error("Unexpected response format:", JSON.stringify(response));
        return JSON.stringify(response).trim();
      }
    }
    
    throw new Error("Empty response from AI");
  }

  private buildPromptWithHistory(
    currentMessage: string
  ): Array<{ role: string; content: string }> {
    const messages: Array<{ role: string; content: string }> = [
      {
        role: "system",
        content:
          "You are a helpful AI assistant powered by Cloudflare Workers AI. Be concise, friendly, and helpful in your responses.",
      },
    ];

    const recentHistory = this.conversationHistory.slice(-10);
    messages.push(...recentHistory);
    messages.push({ role: "user", content: currentMessage });

    return messages;
  }
}

export interface Env {
  AI: any;
}
