import React, { useEffect, useState } from "react";
import {
  Bot,
  Briefcase,
  CalendarCheck,
  Coins,
  FileBarChart,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Palmtree,
  Shield,
  Sun,
  Truck,
  UserCircle,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { apiRequest, clearStoredSession, getStoredToken } from "../api/client";
import AssistantView from "../components/AssistantView";
import AuthView from "../components/AuthView";
import {
  CoconutUpdatesView,
  DashboardView,
  FarmsView,
  ProfileView,
  SimpleListView,
} from "../components/OperationsViews";
import ResponsibilitiesView from "../components/ResponsibilitiesView";
import "../portal.css";

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "assistant", label: "AI Assistant", icon: Bot },
  { key: "profile", label: "Profile", icon: UserCircle },
  { key: "my_work", label: "My Work", icon: Briefcase },
  { key: "attendance", label: "Attendance", icon: CalendarCheck },
  { key: "salary", label: "My Salary", icon: Wallet },
  { key: "advances", label: "Advances", icon: Coins },
  { key: "labours", label: "Manage Labours", icon: Users },
  { key: "work_assignments", label: "Assign Work", icon: Briefcase },
  { key: "payments", label: "Payments", icon: Wallet },
  { key: "farms", label: "Farms", icon: Palmtree },
  { key: "vehicles", label: "Vehicles", icon: Truck },
  { key: "coconut_updates", label: "Coconut Updates", icon: Palmtree },
  { key: "reports", label: "Reports", icon: FileBarChart },
  { key: "responsibilities", label: "Responsibilities", icon: Shield },
];

export default function App({ defaultRole = "user" }) {
  const [user, setUser] = useState(null);
  const [activeScreen, setActiveScreen] = useState("dashboard");
  const [checking, setChecking] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("plantation_theme") || "dark"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("plantation_theme", theme);
  }, [theme]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setChecking(false);
      return;
    }
    apiRequest("/api/auth/me")
      .then((profile) => setUser(profile))
      .catch(() => clearStoredSession())
      .finally(() => setChecking(false));
  }, []);

  async function handleLogout() {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore logout API errors and clear local session
    }
    clearStoredSession();
    setUser(null);
    setActiveScreen("dashboard");
  }

  function toggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  if (checking) {
    return (
      <div className="auth-wrapper">
        <div className="card">Loading session...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthView
        defaultRole={defaultRole}
        theme={theme}
        onToggleTheme={toggleTheme}
        onAuthenticated={(loggedInUser) => {
          setUser(loggedInUser);
          setActiveScreen("dashboard");
        }}
      />
    );
  }

  const allowedSet = new Set(user.allowed_screens || ["dashboard", "assistant", "profile"]);
  const visibleNav = NAV_ITEMS.filter((item) =>
    user.role === "admin" ? true : allowedSet.has(item.key) && item.key !== "responsibilities"
  );

  function renderScreen() {
    if (user.role !== "admin" && !allowedSet.has(activeScreen)) {
      return <div className="card">Access denied for this screen.</div>;
    }

    switch (activeScreen) {
      case "dashboard":
        return <DashboardView user={user} />;
      case "assistant":
        return <AssistantView user={user} />;
      case "profile":
        return <ProfileView user={user} />;
      case "responsibilities":
        return user.role === "admin" ? (
          <ResponsibilitiesView />
        ) : (
          <div className="card">Admin access required.</div>
        );
      case "my_work":
        return (
          <SimpleListView
            title="My Work Assignments"
            endpoint="/api/labour/work"
            columns={["work_date", "work_type", "location"]}
          />
        );
      case "attendance":
        return (
          <SimpleListView
            title="Attendance Records"
            endpoint={
              user.role === "admin" ? "/api/admin/attendance" : "/api/labour/attendance"
            }
            columns={
              user.role === "admin"
                ? ["attendance_date", "labour_name", "labour_email", "work_type", "status"]
                : ["attendance_date", "work_type", "status"]
            }
          />
        );
      case "salary":
        return (
          <SimpleListView
            title="My Salary History"
            endpoint="/api/labour/salary"
            columns={["payment_date", "amount", "transaction_type", "status", "note"]}
          />
        );
      case "advances":
        return (
          <SimpleListView
            title="Advances"
            endpoint={
              user.role === "admin" ? "/api/admin/advances" : "/api/labour/advances"
            }
            columns={
              user.role === "admin"
                ? ["advance_date", "advance_time", "labour_name", "amount", "note"]
                : ["advance_date", "advance_time", "amount", "note"]
            }
          />
        );
      case "labours":
        return (
          <SimpleListView
            title="Registered Users"
            endpoint="/api/admin/labours"
            columns={["id", "name", "email", "phone", "is_verified", "is_active"]}
          />
        );
      case "payments":
        return (
          <SimpleListView
            title="All Labour Payments"
            endpoint="/api/admin/payments"
            columns={["payment_date", "labour_name", "amount", "transaction_type", "status", "note"]}
          />
        );
      case "farms":
        return <FarmsView />;
      case "vehicles":
        return (
          <SimpleListView
            title="Vehicles"
            endpoint="/api/admin/vehicles"
            columns={["id", "vehicle_name", "vehicle_number", "owner_name", "insurance_close_date", "fc_close_date"]}
          />
        );
      case "coconut_updates":
        return <CoconutUpdatesView />;
      case "reports":
        return <DashboardView user={user} />;
      default:
        return <DashboardView user={user} />;
    }
  }

  return (
    <div className="app-shell">
      <header className="mobile-header">
        <div className="brand" style={{ padding: 0 }}>
          <Palmtree size={20} />
          <span>Monkey Coconut</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: "6px 10px" }}
            onClick={toggleTheme}
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: "6px 10px", fontSize: "0.8rem" }}
            onClick={() => {
              setActiveScreen("assistant");
              setMobileMenuOpen(false);
            }}
          >
            <Bot size={16} /> AI
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: "6px 10px" }}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenuOpen ? "open" : ""}`}>
        <div className="brand">
          <Palmtree size={22} />
          <span>Monkey Coconut</span>
        </div>
        <div>
          <span className="role-badge">{user.role}</span>
        </div>
        <nav className="nav-list">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                className={`nav-btn ${activeScreen === item.key ? "active" : ""}`}
                onClick={() => {
                  setActiveScreen(item.key);
                  setMobileMenuOpen(false);
                }}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <button type="button" className="btn btn-secondary" onClick={handleLogout}>
          <LogOut size={16} /> Sign Out
        </button>
      </aside>

      <main className="main-area">
        <div className="topbar">
          <h2>{NAV_ITEMS.find((n) => n.key === activeScreen)?.label || "Dashboard"}</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: "7px 12px" }}
              onClick={toggleTheme}
              aria-label="Toggle Light/Dark Theme"
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            {(user.role === "admin" || allowedSet.has("assistant")) && (
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: "7px 12px", fontSize: "0.82rem" }}
                onClick={() => setActiveScreen("assistant")}
              >
                <Bot size={15} /> Open AI Assistant
              </button>
            )}
            <div style={{ color: "var(--muted)", fontSize: "0.86rem" }}>
              {user.name} · {user.email}
            </div>
          </div>
        </div>
        {renderScreen()}
      </main>
    </div>
  );
}
