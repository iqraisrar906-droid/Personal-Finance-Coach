
import { useEffect, useState } from "react";
import { API_URL } from "./api";

function Budget() {
  const [budgets, setBudgets] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const token = sessionStorage.getItem("access_token");

  async function loadBudgets() {
    try {
      const response = await fetch(
        `${API_URL}/budgets?month=${month}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Could not load budgets.");
      }

      setBudgets(data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadBudgets();
  }, [month]);

  async function addBudget(e) {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/budgets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          category_id: Number(categoryId),
          limit_amount: Number(amount),
          month,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Budget add nahi hua");
      }

      setMessage("Budget added successfully!");
      setAmount("");
      setCategoryId("");
      await loadBudgets();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function startEdit(budget) {
    setEditingId(budget.id);
    setAmount(String(budget.limit_amount));
    setMessage("");
  }

  function cancelEdit() {
    setEditingId(null);
    setAmount("");
  }

  async function updateBudget(e) {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/budgets/${editingId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            limit_amount: Number(amount),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Budget update failed");
      }

      setMessage("Budget updated successfully!");
      cancelEdit();
      await loadBudgets();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteBudget(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this budget?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/budgets/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Budget delete failed");
      }

      setMessage("Budget deleted successfully!");
      await loadBudgets();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function getAlert(budget) {
    if (budget.alert_level === "exceeded") {
      return {
        text: `Budget exceeded by Rs. ${budget.exceeded_by}`,
        color: "#dc2626",
        background: "#fee2e2",
      };
    }

    if (budget.alert_level === "limit_reached") {
      return {
        text: "Your budget limit has been reached!",
        color: "#b45309",
        background: "#fef3c7",
      };
    }

    if (budget.alert_level === "warning") {
      return {
        text: "Warning! You have used 80% or more of your budget.",
        color: "#b45309",
        background: "#fef3c7",
      };
    }

    return {
      text: "Your spending is within budget.",
      color: "#15803d",
      background: "#dcfce7",
    };
  }

  return (
    <div className="main-content">
      <h1>Budget Management</h1>

      <form
        className="login-form"
        onSubmit={editingId ? updateBudget : addBudget}
      >
        <h3>
          {editingId ? "Edit Monthly Budget" : "Create Monthly Budget"}
        </h3>

        {!editingId && (
          <input
            type="number"
            placeholder="Category ID"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            min="1"
            required
          />
        )}

        <input
          type="number"
          placeholder="Budget Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="0.01"
          step="0.01"
          required
        />

        {!editingId && (
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            required
          />
        )}

        <button type="submit">
          {editingId ? "Update Budget" : "Add Budget"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={cancelEdit}
            style={{ marginLeft: "10px", background: "#64748b" }}
          >
            Cancel
          </button>
        )}

        {message && <p>{message}</p>}
      </form>

      <h2 style={{ margin: "35px 0 20px" }}>
        My Budgets
      </h2>

      {budgets.length === 0 && (
        <p>No budgets found for this month.</p>
      )}

      {budgets.map((budget) => {
        const alert = getAlert(budget);
        const progress = Math.min(
          budget.percentage_used,
          100
        );

        return (
          <div className="card" key={budget.id}>
            <h2>{budget.category_name}</h2>

            <p>Monthly Budget: Rs. {budget.limit_amount}</p>
            <p>Total Spent: Rs. {budget.spent_amount}</p>
            <p>Remaining: Rs. {budget.remaining_amount}</p>
            <p>Used: {budget.percentage_used}%</p>

            <div
              style={{
                width: "100%",
                height: "12px",
                background: "#e2e8f0",
                borderRadius: "20px",
                margin: "15px 0",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  height: "100%",
                  background: alert.color,
                  borderRadius: "20px",
                  transition: "width 0.4s",
                }}
              />
            </div>

            <p
              style={{
                background: alert.background,
                color: alert.color,
                padding: "12px",
                borderRadius: "8px",
                fontWeight: "600",
                marginTop: "15px",
              }}
            >
              {alert.text}
            </p>

            <p style={{ marginTop: "12px" }}>
              Month: {budget.month}
            </p>

            <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
              <button onClick={() => startEdit(budget)}>
                Edit
              </button>

              <button
                onClick={() => deleteBudget(budget.id)}
                style={{ background: "#dc2626" }}
              >
                Delete
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Budget;
