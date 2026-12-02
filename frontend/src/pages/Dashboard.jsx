import { useAuth } from "../context/AuthContext";

// The logged-in user's home page
export default function Dashboard() {
  const { user } = useAuth();

  return (
    <section className="card">
      <h1>Hi, {user.name}!</h1>
      <p className="muted">
        You are logged in as a {user.role} ({user.email}).
      </p>
    </section>
  );
}
