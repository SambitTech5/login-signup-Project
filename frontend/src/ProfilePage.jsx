// src/ProfilePage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Simple protected profile page.
 * It expects your backend to expose GET /api/profile that accepts
 * Authorization: Bearer <token> and returns a JSON user object.
 *
 * If you don't have /api/profile, you can decode the JWT client-side
 * (see commented parseJwt below) and read name/email from token claims.
 */
const API_BASE = "http://localhost:8081";

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    // Option A: fetch user from backend
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/profile`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        });

        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }

        if (!res.ok) {
          const body = await res.text().catch(() => "");
          throw new Error(body || `Server ${res.status}`);
        }

        const data = await res.json();
        // handle either { user: {...} } or {...}
        setUser(data.user || data);
      } catch (e) {
        console.error("Failed to load profile:", e);
        // Fallback: try to decode token client-side (not secure, but useful for display)
        setErr("Failed to load profile from server.");
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  // Optional client-side jwt parsing fallback (uncomment if needed)
  // function parseJwt(t) {
  //   try {
  //     const payload = t.split('.')[1];
  //     return JSON.parse(atob(payload));
  //   } catch { return null; }
  // }
  // const token = localStorage.getItem("token");
  // const claims = token ? parseJwt(token) : null;

  if (loading) return <div style={{ padding: 20 }}>Loading profile…</div>;
  if (err && !user) return (
    <div style={{ padding: 20 }}>
      <div style={{ color: "#b00020" }}>{err}</div>
      <button onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  const displayName = user?.name || user?.firstName || user?.username || user?.email || "User";

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Hello, {displayName} 👋</h2>
        <div>
          <button onClick={() => { localStorage.removeItem("token"); navigate("/login"); }}>
            Logout
          </button>
        </div>
      </div>

      <section style={{ marginTop: 16 }}>
        <p><strong>Name:</strong> {user?.name || "—"}</p>
        <p><strong>Email:</strong> {user?.email || "—"}</p>
        {/* show other fields as needed */}
      </section>
    </div>
  );
}