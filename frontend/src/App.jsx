// src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./Login";
import SignUp from "./SignUp";
import VerifyOtp from "./VerifyOtp";
import ForgotPassword from "./ForgotPassword";
import Dashboard from "./Dashboard";
import ProfileRedirect from "./ProfileRedirect";
import ProfilePage from "./ProfilePage";
import OAuth2Callback from "./pages/OAuth2Callback";

function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Default route */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/oauth2/callback" element={<OAuth2Callback />} />

      {/* Optional profile redirect */}
      <Route path="/profile" element={<ProfileRedirect />} />

      {/* Protected routes */}
      <Route
        path="/profile/view"
        element={
          <PrivateRoute>
            <ProfilePage />
          </PrivateRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}