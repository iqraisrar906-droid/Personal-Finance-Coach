import { useEffect, useState } from "react";
import { API_URL } from "./api";

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editAmount, setEditAmount] = useState("");

  const token = sessionStorage.getItem("access_token");

  async function loadTransactions() {
    const response = await fetch(`${API_URL}/transactions`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.ok) {
      setTransactions(await response.json());
    }
  }

  async function loadCategories() {
    const response = await fetch(`${API_URL}/categories`);
    if (response.ok) {
      setCategories(await response.json());
    }
  }

  useEffect(() => {
    loadTransactions();
    loadCategories();
  }, []);

  async function readError(response) {
    const data = await response.json();
    return typeof data.detail === "string"
      ? data.detail
      : JSON.stringify(data.detail || data);
  }

  async function addTransaction(e) {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: Number(amount),
          type,
          category_id: categoryId ? Number(categoryId) : null,
          date,
          note,
        }),
      });
      if (!response.ok) throw new Error(await readError(response));
      setMessage("Transaction added successfully!");
      setAmount("");
      setNote("");
      await loadTransactions();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function startEdit(item) {
    setEditingId(item.id);
    setEditAmount(item.amount);
  }

  async function updateTransaction(item) {
    try {
      const response = await fetch(`${API_URL}/transactions/${item.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: Number(editAmount),
          type: item.type,
          category_id: item.category_id,
          date: item.date,
          note: item.note,
        }),
      });
      if (!response.ok) throw new Error(await readError(response));
      setMessage("Transaction updated successfully!");
      setEditingId(null);
      await loadTransactions();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteTransaction(id) {
    if (!window.confirm("Are you sure you want to delete this transaction?")) return;
    try {
      const response = await fetch(`${API_URL}/transactions/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error(await readError(response));
      setMessage("Transaction deleted successfully!");
      await loadTransactions();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function categoryName(id) {
    const c = categories.find((cat) => cat.id === id);
    return c ? c.name : "No category";
  }

  return (
    <div className="main-content">
      <h1>Transactions</h1>

      <form onSubmit={addTransaction} className="login-form">
        <h3>Add New Transaction</h3>

        <input
          type="number"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="0.01"
          step="0.01"
          required
        />

        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          required
        >
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Transaction note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <button type="submit">Add Transaction</button>
        <p>{message}</p>
      </form>

      <h2>Transaction History</h2>

      {transactions.map((item) => (
        <div className="card" key={item.id}>
          <h3>{item.type.toUpperCase()}</h3>

          {editingId === item.id ? (
            <>
              <input
                type="number"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                min="0.01"
                step="0.01"
              />
              <button type="button" onClick={() => updateTransaction(item)}>
                Save Changes
              </button>
              <button type="button" onClick={() => setEditingId(null)}>
                Cancel
              </button>
            </>
          ) : (
            <>
              <p>Amount: Rs. {item.amount}</p>
              <p>Category: {categoryName(item.category_id)}</p>
              <p>Date: {item.date}</p>
              <p>Note: {item.note}</p>
              <button type="button" onClick={() => startEdit(item)}>
                Edit
              </button>
              <button type="button" onClick={() => deleteTransaction(item.id)}>
                Delete
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default Transactions;