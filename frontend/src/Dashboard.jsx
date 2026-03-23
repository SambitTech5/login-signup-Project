
// src/Dashboard.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  // try to read stored user
  let user = null;
  try {
    const raw = localStorage.getItem("user");
    if (raw) user = JSON.parse(raw);
  } catch (e) {
    // ignore parse errors
    user = null;
  }

  const displayName =
    (user && (user.displayName || `${user.firstName || ""} ${user.lastName || ""}`.trim())) ||
    "User";

  const handleLogout = () => {
    // clear auth state
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    // if you store anything else (like refresh tokens), clear them too
    navigate("/login", { replace: true });
  };

  return (
    <div style={{ maxWidth: 900, margin: "40px auto", textAlign: "center", padding: 20 }}>
      <h1 style={{ fontSize: 34, marginBottom: 8 }}>👋 Hello {displayName}</h1>
      <p style={{ color: "#666", marginBottom: 24 }}>Welcome — your account was created via OAuth.</p>

      <div>
        <button
          onClick={handleLogout}
          style={{
            background: "#ff6b6b",
            color: "white",
            padding: "10px 20px",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}