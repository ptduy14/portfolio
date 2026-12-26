// Client for the Ask Me backend (Cloudflare Worker). Replies arrive as Server-Sent Events.
export const API_URL = (
  process.env.REACT_APP_ASK_ME_API_URL ||
  "https://portfolio-rag-agent.phantanduy14.workers.dev"
).replace(/\/+$/, "");

const REQUEST_TIMEOUT_MS = 30000;

export class ChatError extends Error {
  // kind: network | timeout | rate_limited_ip | rate_limited_daily | server
  constructor(kind) {
    super(kind);
    this.kind = kind;
  }
}

export async function checkHealth() {
  try {
    const res = await fetch(`${API_URL}/heartbeat`, {
      signal: AbortSignal.timeout(10000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function parseEvent(raw) {
  let event = "message";
  let data = "";
  for (const line of raw.split("\n")) {
    if (line.startsWith("event:")) event = line.slice(6).trim();
    else if (line.startsWith("data:")) data += line.slice(5).trim();
  }
  try {
    return { event, data: data ? JSON.parse(data) : {} };
  } catch {
    return null;
  }
}

// Streams one answer; calls onToken(text) per chunk, onTool(name) when the agent runs a tool
// and onSources(names) with the topics the answer used. onDone(id) means the answer is complete; the stream
// may stay open a moment longer to report onSaved() when the question was kept for Duy to review.
export async function askAssistant(
  message,
  { history = [], onSources, onToken, onTool, onDone, onSaved } = {},
) {
  const controller = new AbortController();
  // The timeout covers silence, not total length: every chunk pushes it back.
  let timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const resetTimer = () => {
    clearTimeout(timer);
    timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  };

  try {
    let res;
    try {
      res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
        signal: controller.signal,
      });
    } catch (err) {
      throw new ChatError(err.name === "AbortError" ? "timeout" : "network");
    }

    if (res.status === 429) {
      const body = await res.json().catch(() => ({}));
      throw new ChatError(
        body.scope === "daily" ? "rate_limited_daily" : "rate_limited_ip",
      );
    }
    if (!res.ok || !res.body) throw new ChatError("server");

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let finished = false;
    for (;;) {
      let chunk;
      try {
        chunk = await reader.read();
      } catch (err) {
        if (finished) return; // the answer already arrived
        throw new ChatError(err.name === "AbortError" ? "timeout" : "network");
      }
      if (chunk.done) break;
      resetTimer();
      buffer += decoder.decode(chunk.value, { stream: true });
      let split;
      while ((split = buffer.indexOf("\n\n")) >= 0) {
        const parsed = parseEvent(buffer.slice(0, split));
        buffer = buffer.slice(split + 2);
        if (!parsed) continue;
        const { event, data } = parsed;
        if (event === "token" && data.text) onToken?.(data.text);
        else if (event === "sources") onSources?.(data.sources || []);
        else if (event === "tool" && data.name) onTool?.(data.name);
        else if (event === "error") throw new ChatError("server");
        else if (event === "done") {
          finished = true;
          onDone?.(data.id);
        } else if (event === "saved") onSaved?.();
      }
    }
    if (!finished) throw new ChatError("network");
  } finally {
    clearTimeout(timer);
  }
}

// Rates one answer; resolves to false when it could not be stored.
export async function sendFeedback({ id, rating, question, answer, context }) {
  try {
    const res = await fetch(`${API_URL}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, rating, question, answer, context }),
      signal: AbortSignal.timeout(10000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
