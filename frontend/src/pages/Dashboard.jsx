
import { useAuth } from "../context/AuthContext";
import SavingsGoals from "./SavingsGoals";
import ParentWithdrawals from "./ParentWithdrawals";
import Allowances from "./Allowances";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <section>
      <div className="card">
        <h1>Hi, {user.name}!</h1>
        <p className="muted">
          You are logged in as a {user.role} ({user.email}).
        </p>
      </div>

      {user.role === "child" ? (
        <SavingsGoals />
      ) : (
        <>
          <div className="card">
            <h2>Parent Dashboard</h2>
            <p className="muted">
              You can monitor your children's savings goals,
              add allowances, and manage withdrawal requests.
            </p>
          </div>

          <Allowances />
          <ParentWithdrawals />
        </>
      )}
    </section>
  );
}
