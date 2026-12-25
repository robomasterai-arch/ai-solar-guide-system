import { useState } from "react";

export default function AiApplianceInput({ onAdd }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function readAppliances(event) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/assistant/extract-appliances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Please describe your appliances in a little more detail."
        );
      }

      if (!data.appliances.length) {
        setMessage("No appliances found. Try naming them.");
        return;
      }

      onAdd(data.appliances);
      setText("");
      setMessage(
        `Added ${data.appliances.length}. AI can estimate missing values, ` +
          "so check the watts and hours below."
      );
    } catch (err) {
      setMessage(err.message || "Could not connect to AI.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="ai-input" onSubmit={readAppliances}>
      <label htmlFor="ai-appliances">✦ Add with AI</label>

      <div>
        <input
          id="ai-appliances"
          value={text}
          maxLength={2000}
          onChange={(event) => setText(event.target.value)}
          placeholder="4 pankhe 12 ghante, 1 fridge, 1.5 ton AC raat ko 6 ghante"
        />
        <button disabled={loading || text.trim().length < 3}>
          {loading ? "Reading..." : "Add"}
        </button>
      </div>

      {message && <p role="status">{message}</p>}
    </form>
  );
}
