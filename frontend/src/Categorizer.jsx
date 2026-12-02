
import { useState } from "react";
import { API_URL } from "./api";

function Categorizer() {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const token = sessionStorage.getItem("access_token");

  async function categorizeExpense(e) {
    e.preventDefault();
    setResult(null);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/categorize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          description,
          amount: Number(amount),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || data)
        );
      }

      setResult(data);
      setMessage("Expense categorized successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function saveExpense() {
    setSaving(true);
    setMessage("");

    try {
      const categoriesResponse = await fetch(`${API_URL}/categories`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const categories = await categoriesResponse.json();

      if (!categoriesResponse.ok) {
        throw new Error("Could not load categories.");
      }

      const matchedCategory = categories.find(
        (category) =>
          category.name.toLowerCase() ===
          String(result.category).toLowerCase()
      );

      if (!matchedCategory) {
        throw new Error("Matching category was not found.");
      }

      const response = await fetch(`${API_URL}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: Number(amount),
          type: "expense",
          category_id: matchedCategory.id,
          date: new Date().toISOString().slice(0, 10),
          note: description,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || data)
        );
      }

      setMessage("Expense saved successfully in Transactions!");
      setDescription("");
      setAmount("");
      setResult(null);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="main-content">
      <h1>Expense Categorization</h1>

      <form className="login-form" onSubmit={categorizeExpense}>
        <h3>Analyze Your Expense</h3>

        <input
          type="text"
          placeholder="Expense description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="0.01"
          step="0.01"
          required
        />

        <button type="submit">Categorize Expense</button>
      </form>

      {result && (
        <div className="card">
          <h2>Category Result</h2>

          <p>Description: {result.description}</p>
          <p>Amount: Rs. {result.amount}</p>
          <p>Category: {result.category}</p>

          <button
            type="button"
            onClick={saveExpense}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Expense"}
          </button>
        </div>
      )}

      {message && <p>{message}</p>}
    </div>
  );
}

export default Categorizer;
