// src/ForgotPassword.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaEnvelope, FaKey } from "react-icons/fa";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const API_BASE = "http://localhost:8081";

  const parseResponseBody = async (res) => {
    const contentType = res.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      return await res.json().catch(() => ({}));
    }

    return await res.text().catch(() => "");
  };

  const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const sendOtp = async () => {
    setMessage("");
    setMessageType("");

    if (!email.trim() || !isValidEmail(email.trim())) {
      setMessageType("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/api/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
        credentials: "include",
      });

      const body = await parseResponseBody(res);

      if (!res.ok) {
        const errMsg =
          (body && (body.message || body.error)) ||
          (typeof body === "string" && body.trim()) ||
          `Server returned ${res.status}`;

        setMessageType("error");
        setMessage(errMsg);
        return;
      }

      setMessageType("success");
      setMessage(
        (body && (body.message || body.msg)) ||
          "OTP sent to your email. Please check inbox or spam folder."
      );
      setStep(2);
    } catch (error) {
      console.error("Forgot password send OTP error:", error);
      setMessageType("error");
      setMessage("Network error. Please check if backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const resetPass = async () => {
    setMessage("");
    setMessageType("");

    if (!otp.trim()) {
      setMessageType("error");
      setMessage("Please enter OTP.");
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setMessageType("error");
      setMessage("New password must be at least 6 characters.");
      return;
    }

    if (!confirmPassword) {
      setMessageType("error");
      setMessage("Please enter confirm password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessageType("error");
      setMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/api/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
          newPassword,
          confirmPassword,
        }),
        credentials: "include",
      });

      const body = await parseResponseBody(res);

      if (!res.ok) {
        const errMsg =
          (body && (body.message || body.error)) ||
          (typeof body === "string" && body.trim()) ||
          `Server returned ${res.status}`;

        setMessageType("error");
        setMessage(errMsg);
        return;
      }

      setMessageType("success");
      setMessage(
        (body && (body.message || body.msg)) ||
          "Password reset successful. Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (error) {
      console.error("Reset password error:", error);
      setMessageType("error");
      setMessage("Network error. Please check backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-visual">
          <div className="auth-brand">Voice Registration</div>

          <div>
            <h1>Recover your account securely.</h1>
            <p>
              Reset your password using email OTP and create a new secure
              password in a safe, simple flow.
            </p>
          </div>

          <div className="auth-visual-graphic">
            <div className="orb orb-one"></div>
            <div className="orb orb-two"></div>
            <div className="orb orb-three"></div>
          </div>
        </div>

        <div className="auth-form-pane">
          <div className="auth-form-card">
            <h2>Forgot Password</h2>
            <p className="subtitle">
              {step === 1
                ? "Enter your email to receive OTP"
                : "Enter OTP and create a new password"}
            </p>

            {step === 1 && (
              <>
                <label>
                  Email
                  <div className="input-with-icon">
                    <FaEnvelope className="field-icon" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      autoComplete="email"
                    />
                  </div>
                </label>

                {message && (
                  <div
                    className={messageType === "error" ? "msg-error" : "msg-success"}
                  >
                    {message}
                  </div>
                )}

                <button
                  type="button"
                  className="primary"
                  onClick={sendOtp}
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send OTP"}
                </button>

                <p className="switch">
                  Remembered your password? <Link to="/login">Back to login</Link>
                </p>
              </>
            )}

            {step === 2 && (
              <>
                <label>
                  OTP
                  <div className="input-with-icon">
                    <FaKey className="field-icon" />
                    <input
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="Enter OTP"
                    />
                  </div>
                </label>

                <label>
                  New Password
                  <div className="password-field input-with-icon">
                    <FaKey className="field-icon" />
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="eye-btn"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? "Hide password" : "Show password"}
                    >
                      {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </label>

                <label>
                  Confirm Password
                  <div className="password-field input-with-icon">
                    <FaKey className="field-icon" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="eye-btn"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </label>

                {message && (
                  <div
                    className={messageType === "error" ? "msg-error" : "msg-success"}
                  >
                    {message}
                  </div>
                )}

                <button
                  type="button"
                  className="primary"
                  onClick={resetPass}
                  disabled={loading}
                >
                  {loading ? "Resetting..." : "Reset Password"}
                </button>

                <p className="switch">
                  Need to change email?{" "}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      setStep(1);
                      setOtp("");
                      setNewPassword("");
                      setConfirmPassword("");
                      setMessage("");
                      setMessageType("");
                    }}
                  >
                    Back
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}