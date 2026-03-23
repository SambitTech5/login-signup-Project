// src/VerifyOtp.jsx
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";

export default function VerifyOtp() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const emailFromQuery = searchParams.get("email") || "";
  const API_BASE = "http://localhost:8081";

  const [email, setEmail] = useState(emailFromQuery);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const otpRefs = useRef([]);

  useEffect(() => {
    if (emailFromQuery) {
      setEmail(emailFromQuery);
    }
  }, [emailFromQuery]);

  useEffect(() => {
    let interval = null;

    if (timer > 0) {
      setCanResend(false);
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timer]);

  const parseResponseBody = async (res) => {
    const contentType = res.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      return await res.json().catch(() => ({}));
    }

    return await res.text().catch(() => "");
  };

  const otpValue = otp.join("");

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (otp[index]) {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        otpRefs.current[index - 1]?.focus();
        const newOtp = [...otp];
        newOtp[index - 1] = "";
        setOtp(newOtp);
      }
    }

    if (e.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);

    if (!pasted) return;

    const newOtp = ["", "", "", "", "", ""];
    for (let i = 0; i < pasted.length; i++) {
      newOtp[i] = pasted[i];
    }

    setOtp(newOtp);

    const nextIndex = Math.min(pasted.length, 5);
    otpRefs.current[nextIndex]?.focus();
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    if (!email.trim() || otpValue.length !== 6) {
      setMessageType("error");
      setMessage("Please provide email and complete 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/api/verifyOtp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: otpValue,
        }),
      });

      const body = await parseResponseBody(res);

      if (!res.ok) {
        setMessageType("error");
        setMessage(
          (body && body.message) ||
            (body && body.error) ||
            (typeof body === "string" && body.trim()) ||
            `Server returned ${res.status}`
        );
        return;
      }

      setMessageType("success");
      setMessage(
        (body && (body.message || body.msg)) ||
          "Account verified successfully! Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (error) {
      console.error("Verify OTP error:", error);
      setMessageType("error");
      setMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setMessage("");
    setMessageType("");

    if (!email.trim()) {
      setMessageType("error");
      setMessage("Please enter your email to resend OTP.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/api/resendOtp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      });

      const body = await parseResponseBody(res);

      if (!res.ok) {
        setMessageType("error");
        setMessage(
          (body && body.message) ||
            (body && body.error) ||
            (typeof body === "string" && body.trim()) ||
            `Server returned ${res.status}`
        );
        return;
      }

      setMessageType("success");
      setMessage(
        (body && (body.message || body.msg)) ||
          "OTP resent successfully to your email."
      );

      setOtp(["", "", "", "", "", ""]);
      setTimer(30);
      setCanResend(false);
      otpRefs.current[0]?.focus();
    } catch (error) {
      console.error("Resend OTP error:", error);
      setMessageType("error");
      setMessage("Network error while resending OTP.");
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
            <h1>Verify your account securely.</h1>
            <p>
              Enter the 6-digit OTP sent to your email to activate your
              account and continue safely.
            </p>
          </div>

          <div className="auth-visual-graphic">
            <div className="orb orb-one"></div>
            <div className="orb orb-two"></div>
            <div className="orb orb-three"></div>
          </div>
        </div>

        <div className="auth-form-pane">
          <form className="auth-form-card" onSubmit={handleVerify}>
            <h2>Verify Account</h2>
            <p className="subtitle">Enter the 6-digit OTP sent to your email</p>

            <label>
              Email
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email used to register"
                type="email"
                required
                autoComplete="email"
              />
            </label>

            <label>
              OTP
              <div className="otp-container" onPaste={handleOtpPaste}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (otpRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength="1"
                    className="otp-box"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                  />
                ))}
              </div>
            </label>

            {message && (
              <div className={messageType === "error" ? "msg-error" : "msg-success"}>
                {message}
              </div>
            )}

            <button className="primary" type="submit" disabled={loading}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>

            <div className="verify-bottom-row">
              <button
                type="button"
                className="secondary-btn verify-resend-btn"
                onClick={handleResend}
                disabled={loading || !canResend}
                title="Resend OTP to your email"
              >
                {loading
                  ? "Sending..."
                  : canResend
                  ? "Resend OTP"
                  : `Resend in ${timer}s`}
              </button>
            </div>

            <p className="switch">
              Already verified? <Link to="/login">Go to login</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}