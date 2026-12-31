import React, { useState } from "react";
import { Bot, CheckCircle2, Send, XCircle, AlertTriangle } from "lucide-react";
import { apiRequest } from "../api/client";

export default function AssistantView({ user }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: `Hello ${user.name}! I am your Gemini AI Assistant. I can search and sort your plantation data, or enter new records with your approval before saving.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [threadId, setThreadId] = useState(null);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(text) {
    const prompt = (text || input).trim();
    if (!prompt) return;
    setError("");
    setMessages((prev) => [...prev, { role: "user", text: prompt }]);
    if (!text) setInput("");
    setLoading(true);
    try {
      const res = await apiRequest("/api/assistant/chat", {
        method: "POST",
        body: JSON.stringify({ message: prompt, thread_id: threadId }),
      });
      setThreadId(res.thread_id);
      if (res.status === "approval_required") {
        setPendingApprovals(res.pending_approvals || []);
      } else {
        setPendingApprovals([]);
      }
      setMessages((prev) => [...prev, { role: "assistant", text: res.reply }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleApproval(approved) {
    if (!threadId) return;
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest("/api/assistant/approve", {
        method: "POST",
        body: JSON.stringify({
          thread_id: threadId,
          approved,
          reason: approved ? "" : "Cancelled by user in UI",
        }),
      });
      setPendingApprovals(res.pending_approvals || []);
      setMessages((prev) => [...prev, { role: "assistant", text: res.reply }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const quickPrompts = [
    "Show my work assignments ordered newest first",
    "Show my salary history",
    "Mark my attendance for 2026-12-31 as Tree Climber Present",
  ];

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <Bot size={20} color="#6ee7b7" />
          <h3>Gemini LangGraph Assistant (HITL Enabled)</h3>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
          {quickPrompts.map((q) => (
            <button
              key={q}
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: "0.78rem", padding: "6px 10px" }}
              onClick={() => sendMessage(q)}
              disabled={loading || pendingApprovals.length > 0}
            >
              {q}
            </button>
          ))}
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 12 }}>
            {error}
          </div>
        )}

        <div className="chat-box">
          {messages.map((m, idx) => (
            <div key={idx} className={`msg ${m.role}`}>
              {m.text}
            </div>
          ))}
        </div>

        {pendingApprovals.length > 0 && (
          <div className="hitl-card" style={{ marginTop: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <AlertTriangle size={18} color="#fbbf24" />
              <strong>Human-in-the-Loop Approval Required</strong>
            </div>
            {pendingApprovals.map((item) => (
              <div key={item.tool_call_id} style={{ marginBottom: 10, fontSize: "0.86rem" }}>
                <div>
                  <strong>Tool:</strong> <code>{item.tool_name}</code>
                </div>
                <pre
                  style={{
                    marginTop: 6,
                    padding: 10,
                    borderRadius: 8,
                    background: "rgba(0,0,0,0.35)",
                    overflowX: "auto",
                  }}
                >
                  {JSON.stringify(item.arguments, null, 2)}
                </pre>
              </div>
            ))}
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleApproval(true)}
                disabled={loading}
              >
                <CheckCircle2 size={16} /> Approve & Save
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleApproval(false)}
                disabled={loading}
              >
                <XCircle size={16} /> Reject
              </button>
            </div>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          style={{ display: "flex", gap: 10, marginTop: 14 }}
        >
          <input
            className="input"
            placeholder="Ask to search, sort, or save plantation data..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading || pendingApprovals.length > 0}
          />
          <button
            className="btn btn-primary"
            disabled={loading || pendingApprovals.length > 0}
          >
            <Send size={16} /> {loading ? "..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}
