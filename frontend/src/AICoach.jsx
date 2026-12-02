
import { useState } from "react";
import { API_URL } from "./api";

function AICoach() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function askCoach(e) {
    e.preventDefault();

    if (!question.trim()) return;

    setLoading(true);
    setAnswer("");
    setError("");

    try {
      const token = sessionStorage.getItem("access_token");

      const response = await fetch(
        `${API_URL}/ai-coach/ask?question=${encodeURIComponent(question)}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || data)
        );
      }

      setAnswer(data.answer);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="main-content">
      <h1>AI Finance Coach</h1>

      <p>
        Ask questions about your budget, expenses and savings.
      </p>

      <div className="ai-coach-card">
        <form onSubmit={askCoach}>
          <input
            type="text"
            placeholder="How can I improve my savings?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Thinking..." : "Ask AI"}
          </button>
        </form>

        {answer && (
          <div className="ai-answer">
            <h3>AI Coach Response</h3>
            <p>{answer}</p>
          </div>
        )}

        {error && (
          <p className="ai-error">{error}</p>
        )}
      </div>
    </div>
  );
}

export default AICoach;
