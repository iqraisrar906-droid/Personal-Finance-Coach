import { useEffect, useState } from "react";
import { API_URL } from "./api";

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchSummary() {
      try {
        const token = sessionStorage.getItem("access_token");

        const response = await fetch(
          `${API_URL}/transactions/summary?month=${new Date().toISOString().slice(0, 7)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Dashboard data load nahi hua");
        }

        const data = await response.json();
        setSummary(data);
      } catch (err) {
        setError(err.message);
      }
    }

    fetchSummary();
  }, []);

  if (error) return <h2>{error}</h2>;
  if (!summary) return <h2>Loading Dashboard...</h2>;

  return (
    <div className="main-content">
      <h1>Personal Finance Dashboard</h1>

      <div className="cards">
        <div className="card">
          <h3>Monthly Income</h3>
          <h2>Rs. {summary.total_income}</h2>
        </div>

        <div className="card">
          <h3>Monthly Expenses</h3>
          <h2>Rs. {summary.total_expense}</h2>
        </div>

        <div className="card">
          <h3>Cash Flow</h3>
          <h2>Rs. {summary.cash_flow}</h2>
        </div>

        <div className="card">
          <h3>Savings Rate</h3>
          <h2>{summary.savings_rate_percent}%</h2>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;