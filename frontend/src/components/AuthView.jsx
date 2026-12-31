import React, { useState } from "react";
import { ShieldCheck, KeyRound, UserPlus } from "lucide-react";
import { apiRequest, setStoredSession } from "../api/client";

export default function AuthView({ onAuthenticated }) {
  const [mode, setMode] = useState("login"); // login | register | forgot
  const [role, setRole] = useState("auto"); // auto | admin | labour
  const [regRole, setRegRole] = useState("labour");
  const [identifier, setIdentifier] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [forgotStep, setForgotStep] = useState(1); // 1=email, 2=otp, 3=new password
  const [forgotRole, setForgotRole] = useState("labour");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const payload = {
        identifier,
        password,
        ...(role !== "auto" ? { role } : {}),
      };
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setStoredSession(data.access_token, data);
      onAuthenticated(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const endpoint =
        regRole === "admin" ? "/api/admin/register" : "/api/labour/register";
      const res = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify({ name, email, phone, password }),
      });
      setSuccess(res.message || "Registration successful! Please sign in.");
      setMode("login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotStep(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      if (forgotStep === 1) {
        const res = await apiRequest("/api/auth/forgot-password", {
          method: "POST",
          body: JSON.stringify({ email, role: forgotRole }),
        });
        setSuccess(res.message);
        setForgotStep(2);
      } else if (forgotStep === 2) {
        const res = await apiRequest("/api/auth/verify-otp", {
          method: "POST",
          body: JSON.stringify({ email, role: forgotRole, otp }),
        });
        setResetToken(res.reset_token);
        setSuccess(res.message);
        setForgotStep(3);
      } else {
        const res = await apiRequest("/api/auth/reset-password", {
          method: "POST",
          body: JSON.stringify({
            email,
            role: forgotRole,
            reset_token: resetToken,
            new_password: password,
            confirm_password: confirmPassword,
          }),
        });
        setSuccess(res.message);
        setForgotStep(1);
        setMode("login");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ color: "#6ee7b7", marginBottom: 4 }}>
            Monkey Coconut Plantation
          </h2>
          <p style={{ color: "var(--muted)", fontSize: "0.86rem" }}>
            Role-based management, AI assistant & access control
          </p>
        </div>

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${mode === "login" ? "active" : ""}`}
            onClick={() => {
              setMode("login");
              setError("");
              setSuccess("");
            }}
          >
            <ShieldCheck size={14} /> Sign In
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === "register" ? "active" : ""}`}
            onClick={() => {
              setMode("register");
              setError("");
              setSuccess("");
            }}
          >
            <UserPlus size={14} /> Register
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === "forgot" ? "active" : ""}`}
            onClick={() => {
              setMode("forgot");
              setForgotStep(1);
              setError("");
              setSuccess("");
            }}
          >
            <KeyRound size={14} /> Reset
          </button>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 12 }}>
            {error}
          </div>
        )}
        {success && (
          <div className="alert alert-success" style={{ marginBottom: 12 }}>
            {success}
          </div>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin} style={{ display: "grid", gap: 12 }}>
            <select
              className="select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="auto">Auto-detect Role (Email or Phone)</option>
              <option value="admin">Admin Login</option>
              <option value="labour">User / Labour Login</option>
            </select>
            <input
              className="input"
              placeholder="Email address or Phone number"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
            <input
              className="input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button className="btn btn-primary" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        )}

        {mode === "register" && (
          <form onSubmit={handleRegister} style={{ display: "grid", gap: 12 }}>
            <select
              className="select"
              value={regRole}
              onChange={(e) => setRegRole(e.target.value)}
            >
              <option value="labour">Register as User / Labour</option>
              <option value="admin">Register as Admin</option>
            </select>
            <input
              className="input"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <input
              className="input"
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              className="input"
              placeholder="Phone Number (7-15 digits)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <input
              className="input"
              type="password"
              placeholder="Password (min 8 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button className="btn btn-primary" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>
        )}

        {mode === "forgot" && (
          <form onSubmit={handleForgotStep} style={{ display: "grid", gap: 12 }}>
            <select
              className="select"
              value={forgotRole}
              onChange={(e) => setForgotRole(e.target.value)}
              disabled={forgotStep > 1}
            >
              <option value="labour">User / Labour Account</option>
              <option value="admin">Admin Account</option>
            </select>
            <input
              className="input"
              type="email"
              placeholder="Registered Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={forgotStep > 1}
              required
            />
            {forgotStep === 2 && (
              <input
                className="input"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            )}
            {forgotStep === 3 && (
              <>
                <input
                  className="input"
                  type="password"
                  placeholder="New Password (min 8 chars)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <input
                  className="input"
                  type="password"
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </>
            )}
            <button className="btn btn-primary" disabled={loading}>
              {loading
                ? "Processing..."
                : forgotStep === 1
                  ? "Send OTP"
                  : forgotStep === 2
                    ? "Verify OTP"
                    : "Reset Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
