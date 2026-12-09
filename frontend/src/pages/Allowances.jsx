
import { useEffect, useState } from "react";
import { api } from "../api";

export default function Allowances() {
  const [goals, setGoals] = useState([]);
  const [selectedChild, setSelectedChild] = useState("");
  const [selectedGoal, setSelectedGoal] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadGoals = async () => {
    try {
      setError("");

      const data = await api("/goals");
      setGoals(Array.isArray(data) ? data : data.goals || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  const children = [
    ...new Map(
      goals
        .filter((goal) => goal.child?._id)
        .map((goal) => [goal.child._id, goal.child])
    ).values()
  ];

  const childGoals = goals.filter(
    (goal) => goal.child?._id === selectedChild
  );

  const handleChildChange = (childId) => {
    setSelectedChild(childId);
    setSelectedGoal("");
    setMessage("");
    setError("");
  };

  const handleAllowance = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!selectedChild || !selectedGoal || !amount) {
      setError("Please select a child, a savings goal, and an amount.");
      return;
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Please enter an amount greater than 0.");
      return;
    }

    setSaving(true);

    try {
      const result = await api("/transactions/allowance", {
        method: "POST",
        body: {
          childId: selectedChild,
          goalId: selectedGoal,
          amount: numericAmount
        }
      });

      setMessage(
        `Allowance added successfully! Updated savings balance: ${result.goal.currentAmount}`
      );

      setAmount("");
      await loadGoals();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card form-card wide">
      <h2>Add Allowance</h2>

      <p className="muted">
        Give your children an allowance and add it to their savings goals.
      </p>

      {message && <p className="message">{message}</p>}
      {error && <p className="message">{error}</p>}

      {loading ? (
        <p className="muted">Loading children and savings goals...</p>
      ) : (
        <form onSubmit={handleAllowance}>
          {children.length === 0 ? (
            <p className="muted">
              No children with savings goals were found.
            </p>
          ) : (
            <>
              <label>Select Child</label>
              <select
                value={selectedChild}
                onChange={(e) => handleChildChange(e.target.value)}
                required
              >
                <option value="">Choose a child</option>
                {children.map((child) => (
                  <option key={child._id} value={child._id}>
                    {child.name}
                  </option>
                ))}
              </select>

              <label>Select Savings Goal</label>
              <select
                value={selectedGoal}
                onChange={(e) => setSelectedGoal(e.target.value)}
                required
                disabled={!selectedChild}
              >
                <option value="">Choose a savings goal</option>
                {childGoals.map((goal) => (
                  <option key={goal._id} value={goal._id}>
                    {goal.title} (Current savings: {goal.currentAmount})
                  </option>
                ))}
              </select>

              {selectedGoal && (
                <p className="muted">
                  Current savings:{" "}
                  {childGoals.find(
                    (goal) => goal._id === selectedGoal
                  )?.currentAmount}
                </p>
              )}

              <label>Allowance Amount</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter allowance amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />

              <button
                className="btn"
                type="submit"
                disabled={saving}
              >
                {saving ? "Adding Allowance..." : "Add Allowance"}
              </button>
            </>
          )}
        </form>
      )}
    </section>
  );
}
