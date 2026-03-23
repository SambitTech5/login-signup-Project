// src/SignUp.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import {
  FaMicrosoft,
  FaEye,
  FaEyeSlash,
  FaMicrophone,
  FaKeyboard,
} from "react-icons/fa";

import CountrySelect from "./components/CountrySelect";
import PhoneInput from "./components/PhoneInput";
import VoiceInputButton from "./components/VoiceInputButton";
import countries from "./countries";

export default function SignUp() {
  const navigate = useNavigate();
  const defaultCountry = countries.find((c) => c.code === "IN") || countries[0];

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState(defaultCountry);
  const [phone, setPhone] = useState(defaultCountry?.dial_code || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [inputMode, setInputMode] = useState("text");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const API_BASE = "http://localhost:8081";

  const validateEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const normalizeVoiceText = (text) => {
    if (!text) return "";

    return text
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "");
  };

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

  const extractLocalPhone = (fullPhone, dialCode) => {
    const digits = (fullPhone || "").replace(/\D/g, "");
    const dialDigits = (dialCode || "").replace(/\D/g, "");

    if (!digits) return "";

    if (dialDigits && digits.startsWith(dialDigits)) {
      return digits.slice(dialDigits.length);
    }

    return digits;
  };

  const buildFullPhone = (dialCode, localPhone) => {
    return `${dialCode || ""}${localPhone || ""}`;
  };

  const onCountrySelect = (selectedCountry) => {
    if (!selectedCountry) return;

    const localPhone = extractLocalPhone(
      phone,
      country?.dial_code || defaultCountry?.dial_code || ""
    );

    setCountry(selectedCountry);
    setPhone(buildFullPhone(selectedCountry.dial_code || "", localPhone));
  };

  const onPhoneChange = (fullValue) => {
    const dialCode = country?.dial_code || "";
    const dialDigits = dialCode.replace(/\D/g, "");
    const digits = (fullValue || "").replace(/\D/g, "");

    let localDigits = digits;
    if (dialDigits && digits.startsWith(dialDigits)) {
      localDigits = digits.slice(dialDigits.length);
    }

    localDigits = localDigits.slice(0, 10);
    setPhone(buildFullPhone(dialCode, localDigits));
  };

  const handleVoicePhoneResult = (spokenDigits) => {
    const dialCode = country?.dial_code || "";
    const localDigits = (spokenDigits || "").replace(/\D/g, "").slice(0, 10);
    setPhone(buildFullPhone(dialCode, localDigits));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    const f = firstName.trim();
    const l = lastName.trim();
    const m = email.trim().toLowerCase();
    const countryCode = country?.dial_code || "";
    const countryName = country?.name || "";
    const localPhone = extractLocalPhone(phone, countryCode);

    if (!f || !l || !m) {
      setMessageType("error");
      setMessage("Please fill First name, Last name and Email.");
      return;
    }

    if (!validateEmail(m)) {
      setMessageType("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    if (!countryCode) {
      setMessageType("error");
      setMessage("Please select a country.");
      return;
    }

    if (!/^\+[1-9][0-9]{0,3}$/.test(countryCode)) {
      setMessageType("error");
      setMessage("Invalid country code.");
      return;
    }

    if (!/^[0-9]{10}$/.test(localPhone)) {
      setMessageType("error");
      setMessage("Phone number must be exactly 10 digits.");
      return;
    }

    if (!password || !confirmPassword) {
      setMessageType("error");
      setMessage("Password and confirm password are required.");
      return;
    }

    if (password !== confirmPassword) {
      setMessageType("error");
      setMessage("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setMessageType("error");
      setMessage("Password must be at least 6 characters.");
      return;
    }

    const payload = {
      firstName: f,
      lastName: l,
      email: m,
      country: countryName,
      countryCode,
      phone: localPhone,
      password,
      confirmPassword,
    };

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get("content-type") || "";
      let body;

      if (contentType.includes("application/json")) {
        body = await res.json().catch(() => ({}));
      } else {
        body = await res.text().catch(() => "");
      }

      if (!res.ok) {
        setMessageType("error");

        if (body && typeof body === "object") {
          if (body.message) {
            setMessage(body.message);
          } else if (body.error) {
            setMessage(body.error);
          } else {
            setMessage("Validation failed.");
          }
        } else if (typeof body === "string" && body.trim()) {
          setMessage(body);
        } else {
          setMessage(`Server returned ${res.status}`);
        }
        return;
      }

      setMessageType("success");
      setMessage(
        (body && (body.message || body.msg)) ||
          "Registration successful. Verify OTP sent to your email."
      );

      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate(`/verify-otp?email=${encodeURIComponent(m)}`);
      }, 800);
    } catch (err) {
      console.error("Signup error:", err);
      setMessageType("error");
      setMessage("Network error — please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    window.location.href = `${API_BASE}/oauth2/authorize/google/signup`;
  };

  const handleMicrosoft = () => {
    window.location.href = `${API_BASE}/oauth2/authorize/microsoft/signup`;
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-visual">
          <div className="auth-brand">Voice Registration</div>

          <div>
            <h1>Create your smart account.</h1>
            <p>
              Sign up with text, voice, OTP and social providers in one clean,
              secure and modern experience.
            </p>
          </div>

          <div className="auth-visual-graphic">
            <div className="orb orb-one"></div>
            <div className="orb orb-two"></div>
            <div className="orb orb-three"></div>
          </div>
        </div>

        <div className="auth-form-pane">
          <form className="auth-form-card" onSubmit={handleSubmit} noValidate>
            <h2>Create Account</h2>
            <p className="subtitle">Register your account</p>

            <div className="quick-login-row">
              <button
                type="button"
                className="mini-icon-btn"
                onClick={handleGoogle}
                title="Sign up with Google"
                aria-label="Sign up with Google"
              >
                <FcGoogle size={18} />
              </button>

              <button
                type="button"
                className="mini-icon-btn"
                onClick={handleMicrosoft}
                title="Sign up with Microsoft"
                aria-label="Sign up with Microsoft"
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
              <span>{inputMode === "voice" ? "VOICE SIGN UP" : "SIGN UP WITH DETAILS"}</span>
            </div>

            <label>
              First name *
              <div className="input-with-voice">
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  required
                  autoComplete="given-name"
                />
                {inputMode === "voice" && (
                  <VoiceInputButton
                    mode="word"
                    label="First Name"
                    onResult={(text) => setFirstName(normalizeVoiceText(text))}
                  />
                )}
              </div>
            </label>

            <label>
              Last name *
              <div className="input-with-voice">
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  required
                  autoComplete="family-name"
                />
                {inputMode === "voice" && (
                  <VoiceInputButton
                    mode="word"
                    label="Last Name"
                    onResult={(text) => setLastName(normalizeVoiceText(text))}
                  />
                )}
              </div>
            </label>

            <label>
              Email *
              <div className="input-with-voice">
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  type="email"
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
              Country *
              <CountrySelect value={country?.code} onSelect={onCountrySelect} />
            </label>

            <label>
              Phone number *
              <div className="input-with-voice">
                <PhoneInput country={country} value={phone} onChange={onPhoneChange} />
                {inputMode === "voice" && (
                  <VoiceInputButton
                    mode="digit"
                    label="Phone"
                    onResult={handleVoicePhoneResult}
                  />
                )}
              </div>

              <small className="muted">
                Full number preview:{" "}
                {buildFullPhone(
                  country?.dial_code || "",
                  extractLocalPhone(phone, country?.dial_code || "")
                )}
              </small>

              {inputMode === "voice" && (
                <small className="muted">
                  Speak phone digit by digit, like: nine eight seven six five four three two one zero
                </small>
              )}
            </label>

            <label>
              Password *
              <div className="password-field">
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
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
                    onResult={(text) => setPassword(normalizeVoiceText(text))}
                  />
                </div>
              )}
            </label>

            <label>
              Confirm password *
              <div className="password-field">
                <input
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  type={showConfirmPassword ? "text" : "password"}
                  required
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

              {inputMode === "voice" && (
                <div className="voice-helper">
                  <VoiceInputButton
                    mode="word"
                    label="Confirm Password"
                    onResult={(text) => setConfirmPassword(normalizeVoiceText(text))}
                  />
                </div>
              )}
            </label>

            {message && (
              <div className={messageType === "error" ? "msg-error" : "msg-success"}>
                {message}
              </div>
            )}

            <button type="submit" className="primary" disabled={loading}>
              {loading ? "Submitting..." : "Sign Up"}
            </button>

            <p className="switch">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}