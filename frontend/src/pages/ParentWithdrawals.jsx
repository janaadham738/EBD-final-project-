
import { useEffect, useState } from "react";
import { api } from "../api";

export default function ParentWithdrawals() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState("");

  const loadRequests = async () => {
    try {
      setError("");

      const data = await api("/withdrawals");

      setRequests(
        Array.isArray(data) ? data : data.requests || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleDecision = async (requestId, status) => {
    setError("");
    setMessage("");
    setProcessingId(requestId);

    try {
      await api(`/withdrawals/${requestId}`, {
        method: "PATCH",
        body: { status }
      });

      setMessage(
        status === "approved"
          ? "Withdrawal request approved successfully. The savings balance has been updated."
          : "Withdrawal request rejected successfully. The savings balance has not changed."
      );

      await loadRequests();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingId("");
    }
  };

  const pendingRequests = requests.filter(
    (request) => request.status === "pending"
  );

  const answeredRequests = requests.filter(
    (request) => request.status !== "pending"
  );

  return (
    <section className="card form-card wide">
      <h2>Manage Withdrawal Requests</h2>

      <p className="muted">
        Review your children's withdrawal requests and decide
        whether to approve or reject them.
      </p>

      {message && <p className="message">{message}</p>}
      {error && <p className="message">{error}</p>}

      {loading ? (
        <p className="muted">Loading withdrawal requests...</p>
      ) : (
        <>
          <div className="card">
            <h3>Pending Requests ({pendingRequests.length})</h3>

            {pendingRequests.length === 0 ? (
              <p className="muted">
                There are no pending withdrawal requests.
              </p>
            ) : (
              pendingRequests.map((request) => (
                <div className="card" key={request._id}>
                  <h3>
                    {request.child?.name || "Child"}
                  </h3>

                  <p>
                    Savings Goal: {request.goal?.title || "Goal"}
                  </p>

                  <p>Amount: {request.amount}</p>

                  <p>Reason: {request.reason}</p>

                  <p>
                    Date:{" "}
                    {new Date(request.date).toLocaleDateString()}
                  </p>

                  <p>
                    Status: <strong>{request.status}</strong>
                  </p>

                  <div>
                    <button
                      className="btn"
                      type="button"
                      disabled={processingId === request._id}
                      onClick={() =>
                        handleDecision(request._id, "approved")
                      }
                    >
                      {processingId === request._id
                        ? "Processing..."
                        : "Approve"}
                    </button>

                    <button
                      className="btn btn-ghost"
                      type="button"
                      disabled={processingId === request._id}
                      onClick={() =>
                        handleDecision(request._id, "rejected")
                      }
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="card">
            <h3>Previous Decisions</h3>

            {answeredRequests.length === 0 ? (
              <p className="muted">
                No requests have been answered yet.
              </p>
            ) : (
              answeredRequests.map((request) => (
                <div className="card" key={request._id}>
                  <h3>
                    {request.child?.name || "Child"}
                  </h3>

                  <p>
                    Savings Goal: {request.goal?.title || "Goal"}
                  </p>

                  <p>Amount: {request.amount}</p>

                  <p>Reason: {request.reason}</p>

                  <p>
                    Status: <strong>{request.status}</strong>
                  </p>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </section>
  );
}
