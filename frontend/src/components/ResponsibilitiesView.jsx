import React, { useEffect, useState } from "react";
import { Shield, Save, UserCheck, UserX } from "lucide-react";
import { apiRequest } from "../api/client";

export default function ResponsibilitiesView() {
  const [screens, setScreens] = useState([]);
  const [users, setUsers] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    setError("");
    try {
      const [screenList, userList] = await Promise.all([
        apiRequest("/api/admin/responsibilities/screens"),
        apiRequest("/api/admin/responsibilities/users"),
      ]);
      setScreens(screenList);
      setUsers(userList);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function toggleScreen(userId, screenKey) {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const exists = u.allowed_screens.includes(screenKey);
        const next = exists
          ? u.allowed_screens.filter((s) => s !== screenKey)
          : [...u.allowed_screens, screenKey];
        return { ...u, allowed_screens: next };
      })
    );
  }

  async function saveUser(userItem) {
    setError("");
    setStatus("");
    setSavingId(userItem.id);
    try {
      await apiRequest(`/api/admin/responsibilities/users/${userItem.id}`, {
        method: "PUT",
        body: JSON.stringify({ allowed_screens: userItem.allowed_screens }),
      });
      setStatus(`Updated screen access for ${userItem.name}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  async function toggleAccountStatus(userItem) {
    setError("");
    setStatus("");
    setSavingId(userItem.id);
    try {
      const updated = await apiRequest(
        `/api/admin/responsibilities/users/${userItem.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ is_active: !userItem.is_active }),
        }
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === userItem.id ? { ...u, is_active: updated.is_active } : u))
      );
      setStatus(
        `${userItem.name} is now ${updated.is_active ? "Active" : "Deactivated"}`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <Shield size={20} color="var(--primary)" />
          <h3>User Screen Access & Account Control (Admin Only)</h3>
        </div>
        <p style={{ color: "var(--muted)", fontSize: "0.86rem" }}>
          Enable or disable screens per user and activate or deactivate user accounts. Changes take effect on the user&apos;s next request.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {status && <div className="alert alert-success">{status}</div>}

      {users.length === 0 ? (
        <div className="card" style={{ color: "var(--muted)" }}>
          No users registered yet.
        </div>
      ) : (
        users.map((u) => (
          <div key={u.id} className="card">
            <div className="topbar">
              <div>
                <strong>{u.name}</strong>{" "}
                <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                  ({u.email}
                  {u.phone ? ` · ${u.phone}` : ""})
                </span>
                <div style={{ marginTop: 6, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span className="role-badge">
                    {u.is_active ? "Active" : "Deactivated"}
                  </span>
                  <span className="role-badge">
                    {u.is_verified ? "OTP Verified" : "Unverified"}
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={`btn ${u.is_active ? "btn-danger" : "btn-secondary"}`}
                  onClick={() => toggleAccountStatus(u)}
                  disabled={savingId === u.id}
                >
                  {u.is_active ? <UserX size={15} /> : <UserCheck size={15} />}
                  {u.is_active ? "Deactivate" : "Activate"}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => saveUser(u)}
                  disabled={savingId === u.id}
                >
                  <Save size={15} /> {savingId === u.id ? "Saving..." : "Save Access"}
                </button>
              </div>
            </div>

            <div className="perm-grid">
              {screens.map((sc) => {
                const checked = u.allowed_screens.includes(sc.key);
                return (
                  <label key={sc.key} className="perm-chip">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleScreen(u.id, sc.key)}
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>
                        {sc.label}
                      </div>
                      <div style={{ color: "var(--muted)", fontSize: "0.75rem" }}>
                        {sc.description}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
