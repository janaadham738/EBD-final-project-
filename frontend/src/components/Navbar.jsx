
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span aria-hidden="true">🌸</span> Coin Bloom
      </Link>

      <nav className="nav-links">
        {!user && (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Sign up</NavLink>
          </>
        )}

        {user && <NavLink to="/dashboard">Home</NavLink>}

        {user?.role === "child" && (
          <NavLink to="/withdrawals">Withdrawals</NavLink>
        )}
      </nav>

      {user && (
        <div className="user-box">
          <span className="user-name" id="header-user-name">
            {user.name} <small>({user.role})</small>
          </span>
          <button className="btn btn-small btn-ghost" onClick={handleLogout}>
            Log out
          </button>
        </div>
      )}
    </header>
  );
}

