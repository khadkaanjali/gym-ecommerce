import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="logo">
        <Link to="/"> FitZone</Link>
      </div>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <Link to="/">Home</Link>
        <Link to="/products">Shop</Link>
        {user?.role !== "admin" && <Link to="/cart">Cart</Link>}

        {user ? (
          <>
            <Link to="/orders">Orders</Link>

            {user.role === "admin" ? (
              <Link to="/admin">Admin</Link>
            ) : (
              <Link to="/dashboard">Dashboard</Link>
            )}

            <span className="welcome">
              Hi, {user.firstName}
            </span>

            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link className="register-btn" to="/register">
              Register
            </Link>
          </>
        )}
      </div>

      <div
        className="menu-icon"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        ☰
      </div>
    </nav>
  );
};

export default Navbar;