import React, { useEffect, useState } from "react";
import { Shield, Save } from "lucide-react";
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

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <Shield size={20} color="#6ee7b7" />
          <h3>User Screen Responsibilities (Admin Only)</h3>
        </div>
        <p style={{ color: "var(--muted)", fontSize: "0.86rem" }}>
          Grant or revoke screen access for individual users. Only admins can access this screen.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {status && <div className="alert alert-success">{status}</div>}

      {users.length === 0 ? (
        <div className="card" style={{ color: "var(--muted)" }}>
          No users/labours registered yet.
        </div>
      ) : (
        users.map((u) => (
          <div key={u.id} className="card">
            <div className="topbar">
              <div>
                <strong>{u.name}</strong>{" "}
                <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                  ({u.email} · {u.phone})
                </span>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => saveUser(u)}
                disabled={savingId === u.id}
              >
                <Save size={15} /> {savingId === u.id ? "Saving..." : "Save Access"}
              </button>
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
