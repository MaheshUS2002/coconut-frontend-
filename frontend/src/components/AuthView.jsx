import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  KeyRound,
  UserPlus,
  Smartphone,
  Mail,
  Sun,
  Moon,
  RefreshCw,
} from "lucide-react";
import { apiRequest, setStoredSession } from "../api/client";

export default function AuthView({
  onAuthenticated,
  defaultRole = "user",
  theme = "dark",
  onToggleTheme,
}) {
  const [mode, setMode] = useState("login"); // login | register | forgot
  const [role, setRole] = useState(defaultRole === "admin" ? "admin" : "user");
  const [loginMethod, setLoginMethod] = useState(
    defaultRole === "admin" ? "email" : "mobile"
  );
  const [identifier, setIdentifier] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [registerStep, setRegisterStep] = useState(1); // 1=form, 2=verify otp
  const [forgotStep, setForgotStep] = useState(1); // 1=email, 2=otp, 3=new password
  const [forgotRole, setForgotRole] = useState(
    defaultRole === "admin" ? "admin" : "user"
  );
  const [resendCooldown, setResendCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const payload = {
        identifier: identifier.trim(),
        password,
        role,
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
    if (registerStep === 1 && password !== confirmPassword) {
      setError("Password and confirm password do not match");
      return;
    }
    setLoading(true);
    try {
      if (registerStep === 1) {
        const res = await apiRequest("/api/labour/register", {
          method: "POST",
          body: JSON.stringify({
            name,
            email,
            phone,
            password,
            confirm_password: confirmPassword,
          }),
        });
        setSuccess(res.message);
        setRegisterStep(2);
        setResendCooldown(60);
      } else {
        const res = await apiRequest("/api/auth/verify-register-otp", {
          method: "POST",
          body: JSON.stringify({ email, otp }),
        });
        setSuccess(res.message);
        setRegisterStep(1);
        setOtp("");
        setPassword("");
        setConfirmPassword("");
        setMode("login");
        setRole("user");
        setLoginMethod("email");
        setIdentifier(email);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp(purpose) {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await apiRequest("/api/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({
          email,
          purpose,
          role: purpose === "register" ? "user" : forgotRole,
        }),
      });
      setSuccess(res.message);
      setResendCooldown(60);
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
        setResendCooldown(60);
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
        setOtp("");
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
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <h2 style={{ color: "var(--primary)", marginBottom: 4 }}>
              Monkey Coconut
            </h2>
            <p style={{ color: "var(--muted)", fontSize: "0.86rem" }}>
              Plantation portal · Role-based access & AI assistant
            </p>
          </div>
          {onToggleTheme && (
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: "8px 10px" }}
              onClick={onToggleTheme}
              aria-label="Toggle Light/Dark Theme"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          )}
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
            <ShieldCheck size={15} /> Sign In
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === "register" ? "active" : ""}`}
            onClick={() => {
              setMode("register");
              setRegisterStep(1);
              setError("");
              setSuccess("");
            }}
          >
            <UserPlus size={15} /> Register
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
            <KeyRound size={15} /> Forgot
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
            <div className="tabs" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className={`tab-btn ${role === "user" ? "active" : ""}`}
                onClick={() => setRole("user")}
              >
                User Login
              </button>
              <button
                type="button"
                className={`tab-btn ${role === "admin" ? "active" : ""}`}
                onClick={() => {
                  setRole("admin");
                  setLoginMethod("email");
                }}
              >
                Admin Login
              </button>
            </div>

            {role === "user" && (
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className={`btn ${loginMethod === "mobile" ? "btn-primary" : "btn-secondary"}`}
                  style={{ flex: 1, fontSize: "0.84rem" }}
                  onClick={() => {
                    setLoginMethod("mobile");
                    setIdentifier("");
                  }}
                >
                  <Smartphone size={15} /> Mobile
                </button>
                <button
                  type="button"
                  className={`btn ${loginMethod === "email" ? "btn-primary" : "btn-secondary"}`}
                  style={{ flex: 1, fontSize: "0.84rem" }}
                  onClick={() => {
                    setLoginMethod("email");
                    setIdentifier("");
                  }}
                >
                  <Mail size={15} /> Email
                </button>
              </div>
            )}

            <input
              className="input"
              type={role === "admin" || loginMethod === "email" ? "email" : "tel"}
              inputMode={role === "admin" || loginMethod === "email" ? "email" : "tel"}
              placeholder={
                role === "admin"
                  ? "Admin Email Address"
                  : loginMethod === "mobile"
                    ? "Mobile Number"
                    : "Email Address"
              }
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
              {loading
                ? "Signing in..."
                : `Sign In as ${role === "admin" ? "Admin" : "User"}`}
            </button>
          </form>
        )}

        {mode === "register" && (
          <form onSubmit={handleRegister} style={{ display: "grid", gap: 12 }}>
            {registerStep === 1 ? (
              <>
                <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                  Create a User account. A 6-digit verification OTP will be sent to your email.
                </div>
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
                  inputMode="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <input
                  className="input"
                  type="tel"
                  inputMode="tel"
                  placeholder="Mobile Number (optional, 7-15 digits)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <input
                  className="input"
                  type="password"
                  placeholder="Password (min 8 chars, letter + number)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <input
                  className="input"
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button className="btn btn-primary" disabled={loading}>
                  {loading ? "Sending OTP..." : "Register & Send OTP"}
                </button>
              </>
            ) : (
              <>
                <div style={{ fontSize: "0.86rem", color: "var(--muted)" }}>
                  Enter the 6-digit OTP sent to <strong>{email}</strong> (expires in 5 minutes).
                </div>
                <input
                  className="input"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
                <button className="btn btn-primary" disabled={loading}>
                  {loading ? "Verifying..." : "Verify Email & Activate"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={loading || resendCooldown > 0}
                  onClick={() => handleResendOtp("register")}
                >
                  <RefreshCw size={15} />
                  {resendCooldown > 0
                    ? `Resend OTP in ${resendCooldown}s`
                    : "Resend OTP"}
                </button>
              </>
            )}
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
              <option value="user">User Account</option>
              <option value="admin">Admin Account</option>
            </select>
            <input
              className="input"
              type="email"
              inputMode="email"
              placeholder="Registered Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={forgotStep > 1}
              required
            />
            {forgotStep === 2 && (
              <>
                <input
                  className="input"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={loading || resendCooldown > 0}
                  onClick={() => handleResendOtp("reset")}
                >
                  <RefreshCw size={15} />
                  {resendCooldown > 0
                    ? `Resend OTP in ${resendCooldown}s`
                    : "Resend OTP"}
                </button>
              </>
            )}
            {forgotStep === 3 && (
              <>
                <input
                  className="input"
                  type="password"
                  placeholder="New Password (min 8 chars, letter + number)"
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
