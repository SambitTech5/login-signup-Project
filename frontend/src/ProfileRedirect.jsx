// src/ProfileRedirect.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function ProfileRedirect() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState("processing"); // processing | success | error
  const [error, setError] = useState(null);
  const [attempts, setAttempts] = useState(0);

  // change if your backend base URL differs
  const API_BASE = "http://localhost:8081";

  useEffect(() => {
    const tokenFromQuery = searchParams.get("token");
    const nameFromQuery = searchParams.get("name") || "";

    if (!tokenFromQuery) {
      setError("Missing token in redirect.");
      setStatus("error");
      return;
    }

    // save token immediately
    localStorage.setItem("token", tokenFromQuery);

    // attempt to fetch full profile from backend
    const fetchProfile = async () => {
      setStatus("processing");
      setError(null);

      try {
        const res = await fetch(`${API_BASE}/api/me`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${tokenFromQuery}`,
          },
        });

        if (!res.ok) {
          // non-200 -> read body for message
          const bodyText = await res.text().catch(() => "");
          throw new Error(`Status ${res.status}: ${bodyText || res.statusText}`);
        }

        const user = await res.json().catch(() => null);

        // store user info (best-effort)
        const userToStore = user || {
          displayName: decodeURIComponent(nameFromQuery),
          firstName: decodeURIComponent(nameFromQuery).split(/\s+/)[0] || "",
        };
        localStorage.setItem("user", JSON.stringify(userToStore));

        setStatus("success");
        // small delay so user sees the redirect screen
        setTimeout(() => navigate("/dashboard", { replace: true }), 300);
      } catch (err) {
        console.error("Failed to load profile:", err);
        setError(String(err.message || err));
        setStatus("error");
      }
    };

    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempts, searchParams, navigate]);

  const handleRetry = () => {
    setAttempts((s) => s + 1);
  };

  if (status === "processing") {
    return (
      <div style={{ display: "grid", placeItems: "center", minHeight: "60vh" }}>
        <div style={{ textAlign: "center" }}>
          <h3>Signing you in…</h3>
          <p>Fetching your profile from the server — hang on.</p>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div style={{ display: "grid", placeItems: "center", minHeight: "60vh" }}>
        <h3>Almost there — redirecting...</h3>
      </div>
    );
  }

  // status === "error"
  return (
    <div style={{ maxWidth: 720, margin: "40px auto", padding: 20 }}>
      <h3>Failed to load profile from server.</h3>
      <p style={{ color: "#b00" }}>{error}</p>
      <div style={{ marginTop: 12 }}>
        <button onClick={handleRetry} style={{ marginRight: 8 }}>Retry</button>
        <button onClick={() => navigate("/login")}>Back to Login</button>
      </div>
      <hr style={{ marginTop: 20 }} />
      <details>
        <summary style={{ cursor: "pointer" }}>Debug info</summary>
        <pre style={{ whiteSpace: "pre-wrap", fontSize: 12 }}>
          token: {localStorage.getItem("token")}
          {"\n"}attempts: {attempts}
          {"\n"}api_base: {API_BASE}
        </pre>
      </details>
    </div>
  );
}