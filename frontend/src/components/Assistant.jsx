
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./Assistant.css";

const API = "/api/assistant/chat";

export default function Assistant({ solarContext, health }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const geminiStatus =
    health === undefined
      ? "Checking..."
      : health === null
        ? "Backend offline"
        : health.gemini_configured
          ? "Gemini key added"
          : "Gemini key missing";

  async function sendMessage(text = input) {
    const message = text.trim();

    if (!message || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: message },
    ];

    setMessages(updatedMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          history: messages.slice(-12),
          solar_context: solarContext,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "AI Assistant is unavailable."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.answer,
        },
      ]);
    } catch (err) {
      setError(err.message || "Could not connect to AI.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  function clearChat() {
    if (loading) return;
    setMessages([]);
    setError("");
  }

  return (
    <aside className="assistant-panel">
      <div className="assistant-header">
        <div className="assistant-title">
          <div className="assistant-avatar">✦</div>
          <div>
            <h2>AI Assistant</h2>
            <span
              className={`assistant-online ${
                health?.gemini_configured ? "" : "offline"
              }`}
            >
              <span /> {geminiStatus}
            </span>
          </div>
        </div>

        <button
          className="assistant-clear"
          onClick={clearChat}
          disabled={loading || messages.length === 0}
          title="Clear conversation"
        >
          ↻
        </button>
      </div>

      <div className="assistant-messages">
        {messages.length === 0 && (
          <div className="assistant-welcome">
            <div className="assistant-welcome-icon">✦</div>
            <h3>How can I help?</h3>
            <p>
              Ask me anything about solar panels, batteries,
              inverters and your solar system.
            </p>

            <div className="assistant-suggestions">
              <button
                onClick={() =>
                  sendMessage("Explain how a hybrid solar system works.")
                }
              >
                Explain hybrid solar system
              </button>

              <button
                onClick={() =>
                  sendMessage("How can I calculate my battery backup?")
                }
              >
                Calculate battery backup
              </button>

              <button
                onClick={() =>
                  sendMessage("What happens to solar power at night?")
                }
              >
                Explain night operation
              </button>
            </div>
          </div>
        )}

        {messages.map((item, index) => (
          <div
            key={index}
            className={`assistant-message ${item.role}`}
          >
            <div className="assistant-message-label">
              {item.role === "user" ? "You" : "Solar AI"}
            </div>
            <div className="assistant-message-content">
              {item.role === "assistant" ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {item.content}
                </ReactMarkdown>
              ) : (
                item.content
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="assistant-typing">
            <span />
            <span />
            <span />
            <small>Thinking...</small>
          </div>
        )}

        {error && (
          <div className="assistant-error">{error}</div>
        )}
      </div>

      <form className="assistant-input-area" onSubmit={handleSubmit}>
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleSubmit(event);
            }
          }}
          placeholder="Ask about your solar system..."
          rows={2}
          disabled={loading}
        />

        <div className="assistant-input-footer">
          <span>Enter to send · Shift + Enter for new line</span>

          <button
            type="submit"
            disabled={!input.trim() || loading}
          >
            {loading ? "..." : "↑"}
          </button>
        </div>
      </form>
    </aside>
  );
}

