// src/ProfileDashboard.jsx
import React from "react";

export default function ProfileDashboard() {
  const token = localStorage.getItem("token");

  return (
    <div style={{ padding: 24 }}>
      <h2>Welcome — Profile</h2>
      <p>
        Token:{" "}
        {token ? (
          <code style={{ wordBreak: "break-all" }}>{token}</code>
        ) : (
          <em>no token found</em>
        )}
      </p>
      <p>Replace this with your real profile UI.</p>
    </div>
  );
}