import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

function DataTable({ columns, rows }) {
  if (!rows || rows.length === 0) {
    return <p style={{ color: "var(--muted)", fontSize: "0.86rem" }}>No records found.</p>;
  }
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={idx}>
              {columns.map((c) => (
                <td key={c}>{String(row[c] ?? "")}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DashboardView({ user }) {
  const [reports, setReports] = useState(null);

  useEffect(() => {
    if (user.role === "admin") {
      apiRequest("/api/admin/reports").then(setReports).catch(() => {});
    }
  }, [user.role]);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="card">
        <h3>Welcome, {user.name}</h3>
        <p style={{ color: "var(--muted)", marginTop: 6, fontSize: "0.9rem" }}>
          Signed in as <strong>{user.role.toUpperCase()}</strong> ({user.email}
          {user.phone ? ` · ${user.phone}` : ""}).
          You have access to {user.allowed_screens.length} screen(s).
        </p>
      </div>

      {user.role !== "admin" && (
        <div className="kpi-grid">
          <div className="card">
            <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>Plantation</div>
            <div className="kpi-value" style={{ fontSize: "1.2rem" }}>Monkey Coconut Traders</div>
          </div>
          <div className="card">
            <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>Your Role</div>
            <div className="kpi-value" style={{ fontSize: "1.2rem" }}>User</div>
          </div>
          <div className="card">
            <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>Visibility</div>
            <div className="kpi-value" style={{ fontSize: "1.2rem" }}>Personal & General</div>
          </div>
        </div>
      )}

      {reports && (
        <div className="kpi-grid">
          <div className="card">
            <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>Total Labours</div>
            <div className="kpi-value">{reports.total_labours}</div>
          </div>
          <div className="card">
            <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>Total Farms</div>
            <div className="kpi-value">{reports.total_farms}</div>
          </div>
          <div className="card">
            <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>Present Records</div>
            <div className="kpi-value">{reports.present_records}</div>
          </div>
          <div className="card">
            <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>Total Payments</div>
            <div className="kpi-value">₹{reports.total_payments}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ProfileView({ user }) {
  return (
    <div className="card" style={{ display: "grid", gap: 10 }}>
      <h3>My Profile</h3>
      <div><strong>Name:</strong> {user.name}</div>
      <div><strong>Email:</strong> {user.email}</div>
      <div><strong>Phone:</strong> {user.phone || "Not provided"}</div>
      <div><strong>Role:</strong> {user.role.toUpperCase()}</div>
      <div><strong>Allowed Screens:</strong> {(user.allowed_screens || []).join(", ")}</div>
    </div>
  );
}

export function SimpleListView({ title, endpoint, columns }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest(endpoint)
      .then(setRows)
      .catch((err) => setError(err.message));
  }, [endpoint]);

  return (
    <div className="card">
      <h3 style={{ marginBottom: 14 }}>{title}</h3>
      {error && <div className="alert alert-error">{error}</div>}
      <DataTable columns={columns} rows={rows} />
    </div>
  );
}

export function FarmsView() {
  const [farms, setFarms] = useState([]);
  const [form, setForm] = useState({
    farm_name: "",
    owner_name: "",
    place: "",
    advance_amount: "",
    advance_date: "2026-12-31",
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function load() {
    try {
      setFarms(await apiRequest("/api/admin/farms"));
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    setMsg("");
    try {
      const res = await apiRequest("/api/admin/farms", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          advance_amount: Number(form.advance_amount),
        }),
      });
      setMsg(res.message);
      setForm({ farm_name: "", owner_name: "", place: "", advance_amount: "", advance_date: "2026-12-31" });
      load();
    } catch (e2) {
      setErr(e2.message);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Add Farm</h3>
        {err && <div className="alert alert-error" style={{ marginBottom: 10 }}>{err}</div>}
        {msg && <div className="alert alert-success" style={{ marginBottom: 10 }}>{msg}</div>}
        <form onSubmit={handleSubmit} className="form-grid">
          <input className="input" placeholder="Farm Name" value={form.farm_name} onChange={(e) => setForm({ ...form, farm_name: e.target.value })} required />
          <input className="input" placeholder="Owner Name" value={form.owner_name} onChange={(e) => setForm({ ...form, owner_name: e.target.value })} required />
          <input className="input" placeholder="Place" value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} />
          <input className="input" type="number" placeholder="Advance Amount" value={form.advance_amount} onChange={(e) => setForm({ ...form, advance_amount: e.target.value })} required />
          <input className="input" type="date" value={form.advance_date} onChange={(e) => setForm({ ...form, advance_date: e.target.value })} required />
          <button className="btn btn-primary">Save Farm</button>
        </form>
      </div>
      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Farms</h3>
        <DataTable columns={["id", "farm_name", "owner_name", "place", "advance_amount", "advance_date"]} rows={farms} />
      </div>
    </div>
  );
}

export function CoconutUpdatesView() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({
    update_date: "2026-12-31",
    coconut_amount: "",
    daily_expense: "",
    market_amount: "",
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function load() {
    try {
      setRows(await apiRequest("/api/admin/coconut-daily-updates"));
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    setMsg("");
    try {
      const res = await apiRequest("/api/admin/coconut-daily-updates", {
        method: "POST",
        body: JSON.stringify({
          update_date: form.update_date,
          coconut_amount: Number(form.coconut_amount),
          daily_expense: Number(form.daily_expense),
          market_amount: Number(form.market_amount),
        }),
      });
      setMsg(res.message);
      load();
    } catch (e2) {
      setErr(e2.message);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Add Coconut Daily Update</h3>
        {err && <div className="alert alert-error" style={{ marginBottom: 10 }}>{err}</div>}
        {msg && <div className="alert alert-success" style={{ marginBottom: 10 }}>{msg}</div>}
        <form onSubmit={handleSubmit} className="form-grid">
          <input className="input" type="date" value={form.update_date} onChange={(e) => setForm({ ...form, update_date: e.target.value })} required />
          <input className="input" type="number" placeholder="Coconut Amount" value={form.coconut_amount} onChange={(e) => setForm({ ...form, coconut_amount: e.target.value })} required />
          <input className="input" type="number" placeholder="Daily Expense" value={form.daily_expense} onChange={(e) => setForm({ ...form, daily_expense: e.target.value })} required />
          <input className="input" type="number" placeholder="Market Amount" value={form.market_amount} onChange={(e) => setForm({ ...form, market_amount: e.target.value })} required />
          <button className="btn btn-primary">Save Update</button>
        </form>
      </div>
      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Daily Updates</h3>
        <DataTable columns={["update_date", "coconut_amount", "daily_expense", "market_amount", "day_profit"]} rows={rows} />
      </div>
    </div>
  );
}
