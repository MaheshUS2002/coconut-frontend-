import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import monkeyCoconutLogo from "../assets/monkey-coconut-logo.jpeg";

function LabourDashboard() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [profile, setProfile] = useState(null);
  const [work, setWork] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [advances, setAdvances] = useState([]);
  const [profilePicture, setProfilePicture] = useState("");
  const [message, setMessage] = useState("");
  const [salarySearchDate, setSalarySearchDate] = useState("");
  const [appliedSalarySearchDate, setAppliedSalarySearchDate] = useState("");
  const [salaryPeriod, setSalaryPeriod] = useState("Day");
  const name = localStorage.getItem("labour_name") || "Labour";
  const email = localStorage.getItem("labour_email") || "";
  const totalAdvance = advances.reduce((total, item) => total + Number(item.amount || 0), 0);
  const salaryReferenceDate = appliedSalarySearchDate
    || salaries[0]?.payment_date
    || "";
  const filteredSalaries = salaryReferenceDate
    ? salaries.filter((item) => {
        if (!item.payment_date) return false;
        if (salaryPeriod === "Day") return item.payment_date === salaryReferenceDate;

        const reference = new Date(`${salaryReferenceDate}T00:00:00`);
        const salaryDate = new Date(`${item.payment_date}T00:00:00`);
        if (salaryPeriod === "Week") {
          const start = new Date(reference);
          start.setDate(reference.getDate() - 6);
          return salaryDate >= start && salaryDate <= reference;
        }
        if (salaryPeriod === "Month") {
          return salaryDate.getFullYear() === reference.getFullYear()
            && salaryDate.getMonth() === reference.getMonth();
        }
        return salaryDate.getFullYear() === reference.getFullYear();
      })
    : salaries;
  const filteredSalaryTotal = filteredSalaries.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );
  const salaryPieBackground = filteredSalaries.length
    ? "conic-gradient(#198348 0% 100%)"
    : "conic-gradient(#dfe8df 0% 100%)";
  const advancePieBackground = advances.length
    ? "conic-gradient(#e6a23c 0% 100%)"
    : "conic-gradient(#dfe8df 0% 100%)";
  const logout = () => {
    localStorage.removeItem("labour_token");
    localStorage.removeItem("labour_name");
    localStorage.removeItem("labour_email");
    navigate("/labour-login");
  };

  const goToPreviousSection = () => {
    if (activeSection === "Dashboard") {
      navigate("/");
      return;
    }
    setActiveSection("Dashboard");
    setMenuOpen(false);
    setMessage("");
  };

  useEffect(() => {
    if (!email) return;
    Promise.all([
      fetch(`http://127.0.0.1:8000/api/labour/profile?email=${encodeURIComponent(email)}`).then((r) => r.json()),
      fetch(`http://127.0.0.1:8000/api/labour/work?email=${encodeURIComponent(email)}`).then((r) => r.json()),
      fetch(`http://127.0.0.1:8000/api/labour/salary?email=${encodeURIComponent(email)}`).then((r) => r.json()),
      fetch(`http://127.0.0.1:8000/api/labour/advances?email=${encodeURIComponent(email)}`).then((r) => r.json())
    ]).then(([profileData, workData, salaryData, advanceData]) => {
      setProfile(profileData);
      setProfilePicture(profileData.profile_picture || "");
      setWork(Array.isArray(workData) ? workData : []);
      setSalaries(Array.isArray(salaryData) ? salaryData : []);
      setAdvances(Array.isArray(advanceData) ? advanceData : []);
    }).catch(() => setMessage("Unable to load labour records"));
  }, [email]);

  const saveProfilePicture = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const picture = reader.result;
      setProfilePicture(picture);
      await fetch("http://127.0.0.1:8000/api/labour/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, profile_picture: picture, assigned_work: profile?.assigned_work || "" })
      });
    };
    reader.readAsDataURL(file);
  };


  return (
    <div className="dashboard-page">
      <nav className="dashboard-nav">
        <div className="dashboard-brand">
          <button
            type="button"
            className="hamburger-button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <h2 className="dashboard-brand-title">
            <img src={monkeyCoconutLogo} alt="Monkey Coconut Labours" />
            <span>Monkey Cocunut Labours</span>
          </h2>
        </div>
        <div className="dashboard-actions">
          <button type="button" onClick={logout}>Logout</button>
        </div>
      </nav>

      <aside className={`dashboard-sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <h3>Labour Menu</h3>
          <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>×</button>
        </div>
        <ul>
          {["Dashboard", "My Profile", "Assigned Work", "Salary", "Advance"].map((section) => (
            <li
              key={section}
              className={activeSection === section ? "active" : ""}
              onClick={() => {
                setActiveSection(section);
                setMenuOpen(false);
                setMessage("");
              }}
            >
              {section}
            </li>
          ))}
        </ul>
      </aside>
      {menuOpen && <button type="button" className="sidebar-overlay" aria-label="Close menu" onClick={() => setMenuOpen(false)}></button>}

      <main className="dashboard-content">
        {activeSection !== "Dashboard" && (
          <button
            type="button"
            className="dashboard-main-back"
            onClick={goToPreviousSection}
            aria-label="Go to previous page"
          >
            ← Back
          </button>
        )}
        {activeSection === "Dashboard" ? (
          <>
            <h1>Welcome, {name}</h1>
            <p>View your assigned work and records.</p>
            <div className="dashboard-cards">
              {[
                ["My Profile", "View personal details"],
                ["Assigned Work", "See current assignments"],
                ["Salary", "View payment history"],
                ["Advance", "View advance payments"]
              ].map(([title, description]) => (
                <section key={title} className="dashboard-card-button" onClick={() => setActiveSection(title)}>
                  <strong>{title}</strong><p>{description}</p>
                </section>
              ))}
            </div>
            <div className="labour-dashboard-charts">
              <section className="labour-chart-card">
                <h3>Salary Distribution</h3>
                <div className="pie-chart-content">
                  <div
                    className="labour-pie-chart"
                    style={{ background: salaryPieBackground }}
                    role="img"
                    aria-label={`${salaryPeriod} salary Rs. ${filteredSalaryTotal.toFixed(2)}`}
                  >
                    <div className="pie-chart-center">
                      <strong>Rs. {filteredSalaryTotal.toFixed(0)}</strong>
                      <span>Salary</span>
                    </div>
                  </div>
                  <div className="chart-legend">
                    <p><span className="legend-dot salary"></span><strong>{salaryPeriod} Salary</strong><b>Rs. {filteredSalaryTotal.toFixed(2)}</b></p>
                    <p><span></span><strong>Records</strong><b>{filteredSalaries.length}</b></p>
                  </div>
                </div>
                <div className="salary-chart-filter">
                  <div className="salary-chart-date-search">
                    <label>
                      <span>Select Date</span>
                      <input
                        type="date"
                        value={salarySearchDate}
                        onChange={(event) => setSalarySearchDate(event.target.value)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setAppliedSalarySearchDate(salarySearchDate)}
                    >
                      Search
                    </button>
                  </div>
                  <div className="salary-chart-periods" aria-label="Salary period">
                    {["Day", "Week", "Month", "Year"].map((period) => (
                      <button
                        type="button"
                        key={period}
                        className={salaryPeriod === period ? "active" : ""}
                        onClick={() => setSalaryPeriod(period)}
                      >
                        {period}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
              <section className="labour-chart-card">
                <h3>Advance Distribution</h3>
                <div className="pie-chart-content">
                  <div
                    className="labour-pie-chart"
                    style={{ background: advancePieBackground }}
                    role="img"
                    aria-label={`Total advance Rs. ${totalAdvance.toFixed(2)}`}
                  >
                    <div className="pie-chart-center">
                      <strong>Rs. {totalAdvance.toFixed(0)}</strong>
                      <span>Advance</span>
                    </div>
                  </div>
                  <div className="chart-legend">
                    <p><span className="legend-dot advance"></span><strong>Total Advance</strong><b>Rs. {totalAdvance.toFixed(2)}</b></p>
                    <p><span></span><strong>Records</strong><b>{advances.length}</b></p>
                  </div>
                </div>
              </section>
            </div>
          </>
        ) : activeSection === "My Profile" ? (
          <>
            <h1>My Profile</h1>
            <p>Your personal labour details.</p>
            <div className="labour-profile-card">
              <div className="profile-picture-wrap">
                {profilePicture
                  ? <img src={profilePicture} alt={`${name} profile`} className="profile-picture" />
                  : <div className="profile-picture-placeholder">👷</div>}
                <label className="picture-upload">
                  Add / Change Photo
                  <input type="file" accept="image/*" onChange={saveProfilePicture} />
                </label>
              </div>
              <div className="profile-details">
                <p><span>Full Name</span><strong>{profile?.name || name}</strong></p>
                <p><span>Phone</span><strong>{profile?.phone || "-"}</strong></p>
                <p><span>Email</span><strong>{profile?.email || email || "-"}</strong></p>
                <p><span>Assigned Work</span><strong>{profile?.assigned_work || "Not assigned"}</strong></p>
              </div>
            </div>
          </>
        ) : activeSection === "Assigned Work" ? (
          <>
            <h1>Assigned Work</h1>
            <p>Your current and previous work assignments.</p>
            <div className="labour-table-wrap">
              <table className="labour-table">
                <thead><tr><th>Work</th><th>Date</th><th>Location</th></tr></thead>
                <tbody>
                  {work.length === 0
                    ? <tr><td colSpan="3" className="empty-table">No work assigned.</td></tr>
                    : work.map((item, index) => (
                        <tr key={index}><td>{item.work_type}</td><td>{item.work_date}</td><td>{item.location || "-"}</td></tr>
                      ))}
                </tbody>
              </table>
            </div>
          </>
        ) : activeSection === "Advance" ? (
          <>
            <h1>Labour Advance</h1>
            <p>Advance payments added by the admin.</p>
            <div className="labour-table-wrap">
              <table className="labour-table">
                <thead><tr><th>Amount</th><th>Date</th><th>Time</th><th>Note</th></tr></thead>
                <tbody>
                  {advances.length === 0
                    ? <tr><td colSpan="4" className="empty-table">No advance records.</td></tr>
                    : advances.map((item, index) => (
                        <tr key={index}>
                          <td>Rs. {Number(item.amount).toFixed(2)}</td>
                          <td>{item.advance_date}</td>
                          <td>{item.advance_time}</td>
                          <td>{item.note || "-"}</td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <h1>Salary</h1>
            <p>Salary payments added by the admin.</p>
            <div className="labour-table-wrap">
              <table className="labour-table">
                <thead><tr><th>Payment Date</th><th>Amount</th><th>Note</th><th>Status</th></tr></thead>
                <tbody>
                  {salaries.length === 0
                    ? <tr><td colSpan="4" className="empty-table">No salary records.</td></tr>
                    : salaries.map((item, index) => (
                        <tr key={index}><td>{item.payment_date}</td><td>Rs. {Number(item.amount).toFixed(2)}</td><td>{item.note || "-"}</td><td>{item.status}</td></tr>
                      ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default LabourDashboard;
