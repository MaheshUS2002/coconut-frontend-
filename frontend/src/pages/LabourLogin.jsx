import { useState } from "react";
import { useNavigate } from "react-router-dom";

function LabourLogin() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/labour/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Login failed");

      localStorage.setItem("labour_token", data.access_token);
      localStorage.setItem("labour_name", data.name);
      localStorage.setItem("labour_email", data.email);
      localStorage.setItem("labour_phone", data.phone);
      navigate("/labour-dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page labour-auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <button type="button" className="back-button" onClick={() => navigate("/")}>
          ← Back
        </button>
        <h2>👷 Labour Login</h2>
        <p>Welcome back! Login to your dashboard.</p>
        <input type="tel" placeholder="Phone Number" value={phone} onChange={(event) => setPhone(event.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        {message && <p className="error-message">{message}</p>}
        <button type="submit" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
      </form>
    </div>
  );
}

export default LabourLogin;
