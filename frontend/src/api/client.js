const API_BASE = import.meta.env.VITE_API_BASE || "";

export function getStoredToken() {
  return localStorage.getItem("plantation_token") || "";
}

export function setStoredSession(token, user) {
  localStorage.setItem("plantation_token", token);
  localStorage.setItem("plantation_user", JSON.stringify(user));
}

export function clearStoredSession() {
  localStorage.removeItem("plantation_token");
  localStorage.removeItem("plantation_user");
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const detail =
      typeof data === "object" && data !== null
        ? Array.isArray(data.detail)
          ? data.detail.map((d) => d.msg).join(", ")
          : data.detail || "Request failed"
        : String(data);
    throw new Error(detail);
  }

  return data;
}
