import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "child",
    parentEmail: ""
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      // Only send parentEmail for children
      const body = { ...form };
      if (form.role !== "child") delete body.parentEmail;
      await register(body);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card form-card">
      <h1>Create your account</h1>

      <form onSubmit={handleSubmit}>
        <label>
          I am a
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="child">Child</option>
            <option value="parent">Parent</option>
          </select>
        </label>

        <label>
          Name
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>

        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>

        <label>
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            minLength={6}
            required
          />
        </label>

        {form.role === "child" && (
          <label>
            Parent's email
            <input
              type="email"
              name="parentEmail"
              value={form.parentEmail}
              onChange={handleChange}
              required
            />
            <small className="muted">Your parent must sign up first.</small>
          </label>
        )}

        <Message>{error}</Message>

        <button className="btn" disabled={busy}>
          {busy ? "Creating…" : "Sign up"}
        </button>
      </form>

      <p className="muted">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}
