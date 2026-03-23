// src/pages/OAuth2Callback.jsx

import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function OAuth2Callback() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const token = params.get("token");
    const name = params.get("name");
    const error = params.get("oauthError");

    // If backend sent error
    if (error) {
      console.error("OAuth error:", error);
      navigate(`/login?oauthError=${error}`, { replace: true });
      return;
    }

    // If token exists
    if (token) {
      localStorage.setItem("token", token);

      if (name) {
        localStorage.setItem("name", name);
      }

      // Clean URL so token not visible
      window.history.replaceState({}, document.title, "/");

      // Redirect to dashboard
      navigate("/dashboard", { replace: true });
      return;
    }

    // No token case
    navigate("/login", { replace: true });

  }, [navigate]);

  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <h2>Signing you in...</h2>
      <p>Please wait while we prepare your dashboard.</p>
    </div>
  );
}