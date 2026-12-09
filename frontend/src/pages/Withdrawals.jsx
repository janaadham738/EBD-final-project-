
import { useEffect, useState } from "react";
import { api } from "../api";

export default function Withdrawals() {
  const [goals, setGoals] = useState([]);
  const [requests, setRequests] = useState([]);

  const [goalId, setGoalId] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Load savings goals and withdrawal requests
  const loadData = async () => {
    try {
      const goalsData = await api("/goals");
      const requestsData = await api("/withdrawals");

      setGoals(
        Array.isArray(goalsData)
          ? goalsData
          : goalsData.goals || []
      );

      setRequests(
        Array.isArray(requestsData)
          ? requestsData
          : requestsData.requests || []
      );
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Submit withdrawal request
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const selectedGoal = goals.find(
      (goal) => goal._id === goalId
    );

    const withdrawalAmount = Number(amount);

    if (!selectedGoal) {
      setError("Please select a savings goal.");
      return;
    }

    if (
      !Number.isFinite(withdrawalAmount) ||
      withdrawalAmount <= 0
    ) {
      setError("Please enter an amount greater than zero.");
      return;
    }

    if (withdrawalAmount > selectedGoal.currentAmount) {
      setError("You cannot request more than your current savings.");
      return;
    }

    if (!reason.trim()) {
      setError("Please provide a reason.");
      return;
    }

    setLoading(true);

    try {
      await api("/withdrawals", {
        method: "POST",
        body: {
          goalId,
          amount: withdrawalAmount,
          reason: reason.trim()
        }
      });

      setMessage(
        "Your withdrawal request was submitted successfully! It is now pending approval."
      );

      setGoalId("");
      setAmount("");
      setReason("");

      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card form-card wide">
      <h2>Request a Withdrawal</h2>

      <p className="muted">
        Choose a savings goal, enter the amount you need,
        and explain why you want to withdraw it.
      </p>

      <form onSubmit={handleSubmit}>
        <label>
          Select Savings Goal

          <select
            value={goalId}
            onChange={(e) => setGoalId(e.target.value)}
            required
          >
            <option value="">Choose a savings goal</option>

            {goals.map((goal) => (
              <option key={goal._id} value={goal._id}>
                {goal.title} - Available: {goal.currentAmount}
              </option>
            ))}
          </select>
        </label>

        <label>
          Withdrawal Amount

          <input
            type="number"
            placeholder="Enter amount"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </label>

        <label>
          Reason for Withdrawal

          <textarea
            placeholder="Explain why you want to withdraw this amount..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
        </label>

        <button
          className="btn"
          type="submit"
          disabled={loading || goals.length === 0}
        >
          {loading ? "Submitting..." : "Submit Withdrawal Request"}
        </button>
      </form>

      {message && <p className="message">{message}</p>}
      {error && <p className="message">{error}</p>}

      <div className="card">
        <h2>My Withdrawal Requests</h2>

        {requests.length === 0 ? (
          <p className="muted">
            You haven't submitted any withdrawal requests yet.
          </p>
        ) : (
          requests.map((request) => (
            <div className="card" key={request._id}>
              <h3>
                {request.goal?.title || "Savings Goal"}
              </h3>

              <p>Amount: {request.amount}</p>

              <p>Reason: {request.reason}</p>

              <p>
                Status:{" "}
                <strong>{request.status}</strong>
              </p>

              <p>
                Date:{" "}
                {new Date(request.date).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
