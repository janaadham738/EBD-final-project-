
import { useEffect, useState } from "react";
import { api } from "../api";

export default function SavingsGoals() {
  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [goals, setGoals] = useState([]);

  const [editingGoal, setEditingGoal] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editTargetAmount, setEditTargetAmount] = useState("");
  const [editDeadline, setEditDeadline] = useState("");

  const [savingGoal, setSavingGoal] = useState(null);
  const [savingAmount, setSavingAmount] = useState("");

  // Load savings goals
  const loadGoals = async () => {
    try {
      const data = await api("/goals");
      setGoals(Array.isArray(data) ? data : data.goals || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  // Start editing a goal
  const startEditing = (goal) => {
    setEditingGoal(goal._id);
    setEditTitle(goal.title);
    setEditTargetAmount(goal.targetAmount);
    setEditDeadline(
      goal.deadline ? goal.deadline.split("T")[0] : ""
    );
  };

  // Update a savings goal
  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api(`/goals/${editingGoal}`, {
        method: "PUT",
        body: {
          title: editTitle,
          targetAmount: Number(editTargetAmount),
          deadline: editDeadline
        }
      });

      setMessage("Savings goal updated successfully!");
      setEditingGoal(null);
      await loadGoals();
    } catch (err) {
      setError(err.message);
    }
  };

  // Edit current savings amount
  const handleUpdateSavings = async (e, goalId) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const newAmount = Number(savingAmount);

    if (!Number.isFinite(newAmount) || newAmount < 0) {
      setError("Current savings must be zero or more.");
      return;
    }

    try {
      await api(`/goals/${goalId}`, {
        method: "PUT",
        body: {
          currentAmount: newAmount
        }
      });

      setMessage("Current savings updated successfully!");
      setSavingGoal(null);
      setSavingAmount("");
      await loadGoals();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete a savings goal
  const handleDelete = async (goalId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this savings goal?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await api(`/goals/${goalId}`, {
        method: "DELETE"
      });

      setMessage("Savings goal deleted successfully!");
      await loadGoals();
    } catch (err) {
      setError(err.message);
    }
  };

  // Create a savings goal
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      await api("/goals", {
        method: "POST",
        body: {
          title,
          targetAmount: Number(targetAmount),
          deadline
        }
      });

      setMessage("Your savings goal was created successfully!");

      setTitle("");
      setTargetAmount("");
      setDeadline("");

      await loadGoals();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add savings to a selected goal
  const handleAddSavings = async (e, goalId) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await api("/transactions/deposit", {
        method: "POST",
        body: {
          goalId,
          amount: Number(savingAmount)
        }
      });

      setMessage("Savings added successfully!");
      setSavingAmount("");
      setSavingGoal(null);
      await loadGoals();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="card form-card wide">
      <h2>Create a Savings Goal</h2>

      <p className="muted">
        Set a target and start saving towards something special!
      </p>

      <form onSubmit={handleSubmit}>
        <label>
          Goal Name
          <input
            type="text"
            placeholder="e.g. New Bicycle"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>

        <label>
          Target Amount
          <input
            type="number"
            placeholder="Enter target amount"
            min="0.01"
            step="0.01"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            required
          />
        </label>

        <label>
          Deadline
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            min={new Date().toISOString().split("T")[0]}
            required
          />
        </label>

        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Goal"}
        </button>
      </form>

      <div className="card">
        <h2>My Savings Goals</h2>

        {goals.length === 0 ? (
          <p className="muted">No savings goals yet.</p>
        ) : (
          goals.map((goal) => (
            <div key={goal._id} className="card">
              {editingGoal === goal._id ? (
                <form onSubmit={handleUpdate}>
                  <h3>Edit Savings Goal</h3>

                  <label>
                    Goal Name
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                    />
                  </label>

                  <label>
                    Target Amount
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={editTargetAmount}
                      onChange={(e) =>
                        setEditTargetAmount(e.target.value)
                      }
                      required
                    />
                  </label>

                  <label>
                    Deadline
                    <input
                      type="date"
                      value={editDeadline}
                      onChange={(e) => setEditDeadline(e.target.value)}
                      required
                    />
                  </label>

                  <button className="btn" type="submit">
                    Save Changes
                  </button>

                  <button
                    className="btn"
                    type="button"
                    onClick={() => setEditingGoal(null)}
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <>
                  <h3>{goal.title}</h3>

                  <p>Target Amount: {goal.targetAmount}</p>
                  <p>Current Savings: {goal.currentAmount}</p>
                  <p>Status: {goal.status}</p>

                  <p>
                    Progress:{" "}
                    {goal.targetAmount > 0
                      ? Math.min(
                          100,
                          (goal.currentAmount / goal.targetAmount) * 100
                        ).toFixed(1)
                      : 0}
                    %
                  </p>

                  {goal.deadline && (
                    <p>
                      Deadline:{" "}
                      {new Date(goal.deadline).toLocaleDateString()}
                    </p>
                  )}

                  {savingGoal === goal._id ? (
                    <form
                      onSubmit={(e) => handleAddSavings(e, goal._id)}
                    >
                      <h4>Add Savings to {goal.title}</h4>

                      <label>
                        Amount Saved
                        <input
                          type="number"
                          placeholder="Enter amount"
                          min="0.01"
                          step="0.01"
                          value={savingAmount}
                          onChange={(e) =>
                            setSavingAmount(e.target.value)
                          }
                          required
                        />
                      </label>

                      <button className="btn" type="submit">
                        Confirm Savings
                      </button>

                      <button
                        className="btn"
                        type="button"
                        onClick={() => {
                          setSavingGoal(null);
                          setSavingAmount("");
                        }}
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <button
                      className="btn"
                      type="button"
                      onClick={() => {
                        setSavingGoal(goal._id);
                        setSavingAmount("");
                        setMessage("");
                        setError("");
                      }}
                    >
                      Add Savings
                    </button>
                  )}

                  {savingGoal === `edit-${goal._id}` ? (
                    <form
                      onSubmit={(e) =>
                        handleUpdateSavings(e, goal._id)
                      }
                    >
                      <h4>Edit Current Savings</h4>

                      <label>
                        New Current Savings Amount
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={savingAmount}
                          onChange={(e) =>
                            setSavingAmount(e.target.value)
                          }
                          required
                        />
                      </label>

                      <button className="btn" type="submit">
                        Save Amount
                      </button>

                      <button
                        className="btn"
                        type="button"
                        onClick={() => {
                          setSavingGoal(null);
                          setSavingAmount("");
                        }}
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <button
                      className="btn"
                      type="button"
                      onClick={() => {
                        setSavingGoal(`edit-${goal._id}`);
                        setSavingAmount(String(goal.currentAmount));
                        setMessage("");
                        setError("");
                      }}
                    >
                      Edit Current Savings
                    </button>
                  )}

                  <button
                    className="btn"
                    type="button"
                    onClick={() => startEditing(goal)}
                  >
                    Edit
                  </button>

                  <button
                    className="btn"
                    type="button"
                    onClick={() => handleDelete(goal._id)}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          ))
        )}
      </div>

      {message && <p className="message">{message}</p>}
      {error && <p className="message">{error}</p>}
    </section>
  );
}
