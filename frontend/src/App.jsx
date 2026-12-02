
import { useState } from "react";
import { loginUser } from "./api";
import Dashboard from "./Dashboard";
import Transactions from "./Transactions";
import Budget from "./Budget";
import Goals from "./Goals";
import Categorizer from "./Categorizer";
import AICoach from "./AICoach";
import "./App.css";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const [loggedIn, setLoggedIn] = useState(
    !!sessionStorage.getItem("access_token")
  );

  const [page, setPage] = useState("dashboard");

  async function handleLogin(e) {
    e.preventDefault();

    try {
      const data = await loginUser(email, password);
      sessionStorage.setItem("access_token", data.access_token);
      setLoggedIn(true);
    } catch (error) {
      setMessage(error.message);
    }
  }

  if (!loggedIn) {
    return (
      <div className="login-container">
        <form className="login-form" onSubmit={handleLogin}>
          <h1>Finance Coach</h1>
          <p>Login to your account</p>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Login</button>
          <p>{message}</p>
        </form>
      </div>
    );
  }

  return (
    <div>
      <nav className="app-nav">
        <button onClick={() => setPage("dashboard")}>
          Dashboard
        </button>

        <button onClick={() => setPage("transactions")}>
          Transactions
        </button>

        <button onClick={() => setPage("budget")}>
          Budget
        </button>

        <button onClick={() => setPage("goals")}>
          Savings Goals
        </button>

        <button onClick={() => setPage("categorizer")}>
          Expense Categorizer
        </button>

        <button onClick={() => setPage("ai-coach")}>
          AI Coach
        </button>

        <button
          onClick={() => {
            sessionStorage.removeItem("access_token");
            setLoggedIn(false);
          }}
        >
          Logout
        </button>
      </nav>

      {page === "dashboard" ? (
        <Dashboard />
      ) : page === "transactions" ? (
        <Transactions />
      ) : page === "budget" ? (
        <Budget />
      ) : page === "goals" ? (
        <Goals />
      ) : page === "categorizer" ? (
        <Categorizer />
      ) : (
        <AICoach />
      )}
    </div>
  );
}

export default App;
