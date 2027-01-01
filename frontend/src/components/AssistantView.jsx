import React, { useEffect, useState } from "react";
import {
  Bot,
  CheckCircle2,
  Send,
  XCircle,
  AlertTriangle,
  MessageSquarePlus,
  MessageSquare,
} from "lucide-react";
import { apiRequest } from "../api/client";

export default function AssistantView({ user }) {
  const [threads, setThreads] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [threadId, setThreadId] = useState(null);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadThreads() {
    try {
      const list = await apiRequest("/api/assistant/threads");
      setThreads(list || []);
    } catch {
      // Ignore if initial load fails
    }
  }

  useEffect(() => {
    loadThreads();
  }, []);

  async function openThread(id) {
    setError("");
    setPendingApprovals([]);
    setThreadId(id);
    try {
      const msgs = await apiRequest(`/api/assistant/threads/${id}/messages`);
      setMessages(
        (msgs || []).map((m) => ({ role: m.sender, text: m.content }))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  function startNewChat() {
    setThreadId(null);
    setPendingApprovals([]);
    setMessages([]);
    setError("");
  }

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
      loadThreads();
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
    <div className="assistant-layout">
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button type="button" className="btn btn-primary" onClick={startNewChat}>
          <MessageSquarePlus size={16} /> New Private Chat
        </button>
        <div style={{ fontSize: "0.78rem", color: "var(--muted)", fontWeight: 600 }}>
          YOUR PRIVATE CHATS
        </div>
        <div className="thread-list">
          {threads.length === 0 ? (
            <div style={{ fontSize: "0.84rem", color: "var(--muted)" }}>
              No previous chats yet.
            </div>
          ) : (
            threads.map((t) => (
              <button
                key={t.thread_id}
                type="button"
                className={`nav-btn ${threadId === t.thread_id ? "active" : ""}`}
                onClick={() => openThread(t.thread_id)}
              >
                <MessageSquare size={15} />
                <span
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t.title}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="card chat-panel">
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <Bot size={20} color="var(--primary)" />
          <h3>Gemini AI Assistant (Private · HITL)</h3>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          {quickPrompts.map((q) => (
            <button
              key={q}
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: "0.78rem", padding: "6px 10px", minHeight: 36 }}
              onClick={() => sendMessage(q)}
              disabled={loading || pendingApprovals.length > 0}
            >
              {q}
            </button>
          ))}
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 10 }}>
            {error}
          </div>
        )}

        <div className="chat-box">
          {messages.length === 0 ? (
            <div className="msg assistant">
              Hello {user.name}! Your chats are private to your account. Ask me to search, sort, or enter plantation data (all writes require your approval).
            </div>
          ) : (
            messages.map((m, idx) => (
              <div key={idx} className={`msg ${m.role}`}>
                {m.text}
              </div>
            ))
          )}
        </div>

        {pendingApprovals.length > 0 && (
          <div className="hitl-card">
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <AlertTriangle size={18} color="var(--accent)" />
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
                    background: "rgba(0,0,0,0.25)",
                    overflowX: "auto",
                  }}
                >
                  {JSON.stringify(item.arguments, null, 2)}
                </pre>
              </div>
            ))}
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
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
          className="chat-input-bar"
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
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
