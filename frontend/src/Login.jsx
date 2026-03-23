// src/Login.jsx
import React, { useEffect, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import {
  FaMicrosoft,
  FaEye,
  FaEyeSlash,
  FaMicrophone,
  FaKeyboard,
} from "react-icons/fa";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import VoiceInputButton from "./components/VoiceInputButton";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const API_BASE = "http://localhost:8081";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inputMode, setInputMode] = useState("text");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const oauthError = searchParams.get("oauthError");

    if (oauthError) {
      const errorMap = {
        signup_first: "Account not registered. Please sign up first.",
        provider_mismatch: "This email is registered with a different login method.",
        local_account: "This email is registered with password login. Please use email and password.",
        no_email: "Email not returned by provider. Please try again.",
        unsupported_provider: "Unsupported provider.",
        token_generation_failed: "Login failed while generating token. Please try again.",
        account_not_active: "Account is not active.",
      };

      setMessage(errorMap[oauthError] || decodeURIComponent(oauthError));
    }
  }, [searchParams]);

  const normalizeVoiceEmail = (text) => {
    if (!text) return "";

    return text
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "")
      .replace(/\(at\)/g, "@")
      .replace(/attherate/g, "@")
      .replace(/atsign/g, "@")
      .replace(/\bat\b/g, "@")
      .replace(/\(dot\)/g, ".")
      .replace(/dot/g, ".");
  };

  const normalizeVoicePassword = (text) => {
    if (!text) return "";
    return text.trim();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!email.trim() || !password.trim()) {
      setMessage("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      let data = {};
      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (!response.ok) {
        setMessage(data.error || data.message || `Login failed (status ${response.status})`);
        return;
      }

      const token = data.token || data.accessToken || data.jwt || null;

      if (token) {
        localStorage.setItem("token", token);
      }

      const userObj = {
        firstName: data.firstName || data.first_name || data.name || "",
        email: data.email || email.trim().toLowerCase(),
        userId: data.userId ?? data.id ?? null,
      };

      localStorage.setItem("user", JSON.stringify(userObj));

      setMessage("Login successful!");

      setTimeout(() => {
        navigate("/dashboard");
      }, 600);
    } catch (error) {
      console.error("Login error:", error);
      setMessage("Server unreachable. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    window.location.href = `${API_BASE}/oauth2/authorize/google/login`;
  };

  const handleMicrosoft = () => {
    window.location.href = `${API_BASE}/oauth2/authorize/microsoft/login`;
  };

  const isSuccessMessage = message.toLowerCase().includes("successful");

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-visual">
          <div className="auth-brand">Voice Registration</div>

          <div>
            <h1>Welcome back to secure login.</h1>
            <p>
              Use email, voice input, OTP and social authentication in one
              smooth modern experience.
            </p>
          </div>

          <div className="auth-visual-graphic">
            <div className="orb orb-one"></div>
            <div className="orb orb-two"></div>
            <div className="orb orb-three"></div>
          </div>
        </div>

        <div className="auth-form-pane">
          <form className="auth-form-card" onSubmit={handleSubmit}>
            <h2>Sign In</h2>
            <p className="subtitle">Login to your account</p>

            <div className="quick-login-row">
              <button
                type="button"
                className="mini-icon-btn"
                onClick={handleGoogle}
                title="Continue with Google"
                aria-label="Continue with Google"
              >
                <FcGoogle size={18} />
              </button>

              <button
                type="button"
                className="mini-icon-btn"
                onClick={handleMicrosoft}
                title="Continue with Microsoft"
                aria-label="Continue with Microsoft"
              >
                <FaMicrosoft size={16} />
              </button>

              {inputMode === "text" ? (
                <button
                  type="button"
                  className="mini-icon-btn"
                  onClick={() => setInputMode("voice")}
                  title="Switch to Voice Input"
                  aria-label="Switch to Voice Input"
                >
                  <FaMicrophone size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="mini-back-btn"
                  onClick={() => setInputMode("text")}
                  title="Back to Text Input"
                >
                  <FaKeyboard size={14} />
                  <span>Text Input</span>
                </button>
              )}
            </div>

            <div className="divider">
              <span>{inputMode === "voice" ? "VOICE LOGIN" : "LOGIN WITH EMAIL"}</span>
            </div>

            <label>
              Email
              <div className="input-with-voice">
                <input
                  type="email"
                  placeholder="Enter email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
                {inputMode === "voice" && (
                  <VoiceInputButton
                    mode="character"
                    label="Email"
                    onResult={(text) => setEmail(normalizeVoiceEmail(text))}
                  />
                )}
              </div>

              {inputMode === "voice" && (
                <small className="muted">
                  Speak email character by character, like: v i r a t k o h l i one eight at g m a i l dot com
                </small>
              )}
            </label>

            <label>
              Password
              <div className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              {inputMode === "voice" && (
                <div className="voice-helper">
                  <VoiceInputButton
                    mode="word"
                    label="Password"
                    onResult={(text) => setPassword(normalizeVoicePassword(text))}
                  />
                </div>
              )}

              {inputMode === "voice" && (
                <small className="muted">
                  Speak your password clearly, one word or character at a time.
                </small>
              )}
            </label>

            <div className="extra">
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            {message && (
              <div className={isSuccessMessage ? "msg-success" : "msg-error"}>
                {message}
              </div>
            )}

            <button className="primary" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>

            <p className="switch">
              Don&apos;t have an account? <Link to="/signup">Sign Up</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}