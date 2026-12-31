import React, { useEffect, useState } from "react";
import {
  Bot,
  Briefcase,
  CalendarCheck,
  Coins,
  FileBarChart,
  LayoutDashboard,
  LogOut,
  Palmtree,
  Shield,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { apiRequest, clearStoredSession, getStoredToken } from "../api/client";
import AssistantView from "../components/AssistantView";
import AuthView from "../components/AuthView";
import {
  CoconutUpdatesView,
  DashboardView,
  FarmsView,
  SimpleListView,
} from "../components/OperationsViews";
import ResponsibilitiesView from "../components/ResponsibilitiesView";
import "../portal.css";

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "assistant", label: "AI Assistant", icon: Bot },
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

export default function App() {
  const [user, setUser] = useState(null);
  const [activeScreen, setActiveScreen] = useState("dashboard");
  const [checking, setChecking] = useState(true);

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

  function handleLogout() {
    clearStoredSession();
    setUser(null);
    setActiveScreen("dashboard");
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
        onAuthenticated={(loggedInUser) => {
          setUser(loggedInUser);
          setActiveScreen("dashboard");
        }}
      />
    );
  }

  const allowedSet = new Set(user.allowed_screens || ["dashboard", "assistant"]);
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
            title="Registered Labours"
            endpoint="/api/admin/labours"
            columns={["id", "name", "email", "phone"]}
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
      <aside className="sidebar">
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
                onClick={() => setActiveScreen(item.key)}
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
          <div style={{ color: "var(--muted)", fontSize: "0.86rem" }}>
            {user.name} · {user.email}
          </div>
        </div>
        {renderScreen()}
      </main>
    </div>
  );
}
