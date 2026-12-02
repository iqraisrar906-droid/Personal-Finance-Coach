import { useEffect, useState } from "react";
import { API_URL } from "./api";

function Goals() {
  const [goals, setGoals] = useState([]);
  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [currentAmount, setCurrentAmount] = useState("0");
  const [deadline, setDeadline] = useState("");
  const [message, setMessage] = useState("");

  const token = sessionStorage.getItem("access_token");

  async function loadGoals() {
    const response = await fetch(`${API_URL}/goals`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      setGoals(await response.json());
    }
  }

  useEffect(() => {
    loadGoals();
  }, []);

  async function addGoal(e) {
    e.preventDefault();

    try {
      const response = await fetch(`${API_URL}/goals`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          target: Number(targetAmount),
          current_amount: Number(currentAmount),
          deadline: deadline || null,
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

      setMessage("Goal added successfully!");
      setTitle("");
      setTargetAmount("");
      setCurrentAmount("0");
      setDeadline("");
      await loadGoals();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <div className="main-content">
      <h1>Savings Goals</h1>

      <form className="login-form" onSubmit={addGoal}>
        <h3>Create New Goal</h3>

        <input
          type="text"
          placeholder="Goal title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Target amount"
          value={targetAmount}
          onChange={(e) => setTargetAmount(e.target.value)}
          min="0.01"
          step="0.01"
          required
        />

        <input
          type="number"
          placeholder="Current saved amount"
          value={currentAmount}
          onChange={(e) => setCurrentAmount(e.target.value)}
          min="0"
          step="0.01"
          required
        />

        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />

        <button type="submit">Add Goal</button>
        <p>{message}</p>
      </form>

      <h2>My Savings Goals</h2>

      {goals.map((goal) => (
        <div className="card" key={goal.id}>
          <h3>{goal.title}</h3>
          <p>Target: Rs. {goal.target}</p>
          <p>Saved: Rs. {goal.current_amount}</p>
          <p>Deadline: {goal.deadline || "Not set"}</p>
        </div>
      ))}
    </div>
  );
}

export default Goals;