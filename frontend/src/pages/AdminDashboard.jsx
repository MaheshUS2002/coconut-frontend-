import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import monkeyCoconutLogo from "../assets/monkey-coconut-logo.jpeg";

function AdminDashboard() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [sectionHistory, setSectionHistory] = useState(["Dashboard"]);
  const [vehicleForm, setVehicleForm] = useState({
    vehicle_name: "",
    vehicle_number: "",
    owner_name: "",
    insurance_pdf: "",
    insurance_start_date: "",
    insurance_close_date: "",
    fc_pdf: "",
    fc_start_date: "",
    fc_close_date: "",
    vehicle_picture: ""
  });
  const [vehicles, setVehicles] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [vehicleError, setVehicleError] = useState("");
  const [vehicleMessage, setVehicleMessage] = useState("");
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [selectedExpenseVehicle, setSelectedExpenseVehicle] = useState(null);
  const [vehicleExpenses, setVehicleExpenses] = useState([]);
  const [selectedVehicleExpenses, setSelectedVehicleExpenses] = useState([]);
  const [vehicleExpensePage, setVehicleExpensePage] = useState(1);
  const vehicleExpensePageSize = 10;
  const [loadingVehicleExpenses, setLoadingVehicleExpenses] = useState(false);
  const [vehicleExpenseMessage, setVehicleExpenseMessage] = useState("");
  const [vehicleExpenseForm, setVehicleExpenseForm] = useState({
    expense_date: new Date().toISOString().slice(0, 10),
    expense_amount: ""
  });
  const [dailyUpdates, setDailyUpdates] = useState([]);
  const [loadingDailyUpdates, setLoadingDailyUpdates] = useState(false);
  const [dailyUpdateMessage, setDailyUpdateMessage] = useState("");
  const [dailyUpdateForm, setDailyUpdateForm] = useState({
    update_date: new Date().toISOString().slice(0, 10),
    coconut_amount: "",
    daily_expense: "",
    market_amount: ""
  });
  const [dailyUpdateSearchDate, setDailyUpdateSearchDate] = useState("");
  const [appliedDailyUpdateSearchDate, setAppliedDailyUpdateSearchDate] = useState("");
  const [dailyUpdatePeriod, setDailyUpdatePeriod] = useState("Day");
  const [dailyUpdatePage, setDailyUpdatePage] = useState(1);
  const dailyUpdatePageSize = 10;
  const [labours, setLabours] = useState([]);
  const [loadingLabours, setLoadingLabours] = useState(false);
  const [labourError, setLabourError] = useState("");
  const [workForm, setWorkForm] = useState({ email: "", work_type: "Tree Climber", work_date: new Date().toISOString().slice(0, 10), location: "" });
  const [salaryForm, setSalaryForm] = useState({ email: "", amount: "", payment_date: new Date().toISOString().slice(0, 10), status: "Today Salary", note: "" });
  const [labourAccountForm, setLabourAccountForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [labourAccountMessage, setLabourAccountMessage] = useState("");
  const [editingLabour, setEditingLabour] = useState(null);
  const [adminMessage, setAdminMessage] = useState("");
  const [farms, setFarms] = useState([]);
  const [loadingFarms, setLoadingFarms] = useState(false);
  const [farmError, setFarmError] = useState("");
  const [editingFarm, setEditingFarm] = useState(null);
  const [farmPlaceSearch, setFarmPlaceSearch] = useState("");
  const [appliedFarmPlaceSearch, setAppliedFarmPlaceSearch] = useState("");
  const [fullScreenFarmPicture, setFullScreenFarmPicture] = useState(null);
  const [farmForm, setFarmForm] = useState({
    farm_name: "",
    owner_name: "",
    place: "",
    advance_amount: "",
    advance_date: new Date().toISOString().slice(0, 10),
    farm_picture: ""
  });
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [attendancePage, setAttendancePage] = useState(1);
  const [selectedAttendanceLabour, setSelectedAttendanceLabour] = useState("All Labours");
  const attendancePageSize = 10;
  const [paymentRecords, setPaymentRecords] = useState([]);
  const [paymentPage, setPaymentPage] = useState(1);
  const [selectedLabourName, setSelectedLabourName] = useState("All Labours");
  const paymentPageSize = 10;
  const [reports, setReports] = useState(null);
  const [recordError, setRecordError] = useState("");
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [advanceRecords, setAdvanceRecords] = useState([]);
  const [advanceForm, setAdvanceForm] = useState({
    email: "",
    amount: "",
    advance_date: new Date().toISOString().slice(0, 10),
    advance_time: new Date().toTimeString().slice(0, 5),
    note: ""
  });
  const name = localStorage.getItem("admin_name") || "Admin";

  const openSection = (section) => {
    if (section === activeSection) return;
    setSectionHistory((history) => [...history, activeSection]);
    setActiveSection(section);
  };

  const loadVehicles = async () => {
    setLoadingVehicles(true);
    setVehicleError("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/vehicles");
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to load vehicles");
      setVehicles(Array.isArray(data) ? data : []);
    } catch (error) {
      setVehicleError(error.message);
    } finally {
      setLoadingVehicles(false);
    }
  };

  const loadDailyUpdates = async () => {
    setLoadingDailyUpdates(true);
    setDailyUpdateMessage("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/coconut-daily-updates");
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to load daily updates");
      setDailyUpdates(Array.isArray(data) ? data : []);
    } catch (error) {
      setDailyUpdateMessage(error.message);
    } finally {
      setLoadingDailyUpdates(false);
    }
  };

  const saveDailyUpdate = async (event) => {
    event.preventDefault();
    setDailyUpdateMessage("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/coconut-daily-updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          update_date: dailyUpdateForm.update_date,
          coconut_amount: Number(dailyUpdateForm.coconut_amount),
          daily_expense: Number(dailyUpdateForm.daily_expense),
          market_amount: Number(dailyUpdateForm.market_amount)
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to save daily update");
      setDailyUpdateForm({
        update_date: new Date().toISOString().slice(0, 10),
        coconut_amount: "",
        daily_expense: "",
        market_amount: ""
      });
      setDailyUpdateMessage("Daily update saved successfully.");
      await loadDailyUpdates();
    } catch (error) {
      setDailyUpdateMessage(error.message);
    }
  };

  const loadVehicleExpenses = async (vehicleId) => {
    setLoadingVehicleExpenses(true);
    setVehicleExpenseMessage("");
    try {
      let response;
      let lastError;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          response = await fetch(`http://127.0.0.1:8000/api/admin/vehicle-expenses?vehicle_id=${vehicleId}`);
          break;
        } catch (error) {
          lastError = error;
          if (attempt < 2) await new Promise((resolve) => window.setTimeout(resolve, 300));
        }
      }
      if (!response) throw lastError || new Error("Unable to connect to the server");
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to load vehicle expenses");
      setVehicleExpenses(Array.isArray(data) ? data : []);
    } catch (error) {
      setVehicleExpenseMessage(
        error.message === "Failed to fetch"
          ? "Unable to connect to the server. Please try again."
          : error.message
      );
    } finally {
      setLoadingVehicleExpenses(false);
    }
  };

  const openVehicleExpenses = (vehicle) => {
    setSelectedExpenseVehicle(vehicle);
    setSelectedVehicleExpenses([]);
    setVehicleExpensePage(1);
    setVehicleExpenseForm({
      expense_date: new Date().toISOString().slice(0, 10),
      expense_amount: ""
    });
    setVehicleExpensePage(1);
    openSection("Vehicle Expense");
  };

  const saveVehicleExpense = async (event) => {
    event.preventDefault();
    if (!selectedExpenseVehicle) return;
    setVehicleExpenseMessage("");
    try {
      let response;
      let lastError;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          response = await fetch("http://127.0.0.1:8000/api/admin/vehicle-expenses", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              vehicle_id: selectedExpenseVehicle.id,
              expense_date: vehicleExpenseForm.expense_date,
              expense_amount: Number(vehicleExpenseForm.expense_amount)
            })
          });
          break;
        } catch (error) {
          lastError = error;
          if (attempt < 2) await new Promise((resolve) => window.setTimeout(resolve, 300));
        }
      }
      if (!response) throw lastError || new Error("Unable to connect to the server");
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to save vehicle expense");
      setVehicleExpenseForm({
        expense_date: new Date().toISOString().slice(0, 10),
        expense_amount: ""
      });
      setVehicleExpenseMessage("Vehicle expense saved successfully.");
      await loadVehicleExpenses(selectedExpenseVehicle.id);
    } catch (error) {
      setVehicleExpenseMessage(
        error.message === "Failed to fetch"
          ? "Unable to connect to the server. Please try again."
          : error.message
      );
    }
  };

  const deleteVehicleExpense = async (expense) => {
    if (!window.confirm(`Delete this expense of Rs. ${Number(expense.expense_amount).toFixed(2)}?`)) return;
    setVehicleExpenseMessage("");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/vehicle-expenses/${expense.id}`, {
        method: "DELETE"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to delete vehicle expense");
      setVehicleExpenseMessage("Vehicle expense deleted successfully.");
      await loadVehicleExpenses(selectedExpenseVehicle.id);
    } catch (error) {
      setVehicleExpenseMessage(
        error.message === "Failed to fetch"
          ? "Unable to connect to the server. Please try again."
          : error.message
      );
    }
  };

  const toggleVehicleExpenseSelection = (expenseId) => {
    setSelectedVehicleExpenses((current) =>
      current.includes(expenseId)
        ? current.filter((id) => id !== expenseId)
        : [...current, expenseId]
    );
  };

  const toggleAllVisibleExpenses = () => {
    const visibleIds = paginatedVehicleExpenses.map((expense) => expense.id);
    const allVisibleSelected = visibleIds.length > 0
      && visibleIds.every((id) => selectedVehicleExpenses.includes(id));
    setSelectedVehicleExpenses((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])]
    );
  };

  const deleteSelectedVehicleExpenses = async () => {
    if (selectedVehicleExpenses.length === 0) return;
    if (!window.confirm(`Delete ${selectedVehicleExpenses.length} selected vehicle expense(s)?`)) return;
    setVehicleExpenseMessage("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/vehicle-expenses/delete-selected", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expense_ids: selectedVehicleExpenses })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to delete selected vehicle expenses");
      setSelectedVehicleExpenses([]);
      setVehicleExpenseMessage(data.message);
      await loadVehicleExpenses(selectedExpenseVehicle.id);
    } catch (error) {
      setVehicleExpenseMessage(
        error.message === "Failed to fetch"
          ? "Unable to connect to the server. Please try again."
          : error.message
      );
    }
  };

  const selectVehicleFile = (field, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setVehicleForm((current) => ({ ...current, [field]: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const submitVehicleNumber = async (event) => {
    event.preventDefault();
    const normalizedForm = {
      ...vehicleForm,
      vehicle_name: vehicleForm.vehicle_name.trim(),
      vehicle_number: vehicleForm.vehicle_number.trim().toUpperCase(),
      owner_name: vehicleForm.owner_name.trim()
    };
    if (!normalizedForm.vehicle_name || !normalizedForm.vehicle_number || !normalizedForm.owner_name) return;
    setVehicleError("");
    setVehicleMessage("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(normalizedForm)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to add vehicle");
      setVehicleForm({
        vehicle_name: "",
        vehicle_number: "",
        owner_name: "",
        insurance_pdf: "",
        insurance_start_date: "",
        insurance_close_date: "",
        fc_pdf: "",
        fc_start_date: "",
        fc_close_date: "",
        vehicle_picture: ""
      });
      setVehicleMessage("Vehicle saved successfully.");
      await loadVehicles();
    } catch (error) {
      setVehicleError(error.message);
    }
  };

  const editVehicle = async (event) => {
    event.preventDefault();
    if (!editingVehicle) return;
    setVehicleError("");
    setVehicleMessage("");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/vehicles/${editingVehicle.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingVehicle,
          vehicle_name: editingVehicle.vehicle_name.trim(),
          vehicle_number: editingVehicle.vehicle_number.trim().toUpperCase(),
          owner_name: editingVehicle.owner_name.trim()
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to update vehicle");
      setEditingVehicle(null);
      setVehicleMessage("Vehicle updated successfully.");
      await loadVehicles();
    } catch (error) {
      setVehicleError(error.message);
    }
  };

  const deleteVehicle = async (vehicle) => {
    if (!window.confirm(`Delete vehicle ${vehicle.vehicle_number}?`)) return;
    setVehicleError("");
    setVehicleMessage("");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/vehicles/${vehicle.id}`, {
        method: "DELETE"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to delete vehicle");
      setVehicleMessage("Vehicle deleted successfully.");
      await loadVehicles();
    } catch (error) {
      setVehicleError(error.message);
    }
  };

  const selectEditingVehicleFile = (field, file) => {
    if (!file || !editingVehicle) return;
    const reader = new FileReader();
    reader.onload = () => {
      setEditingVehicle((current) => ({ ...current, [field]: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const goToPreviousSection = () => {
    if (sectionHistory.length <= 1) {
      setActiveSection("Dashboard");
      setSectionHistory(["Dashboard"]);
      return;
    }

    const previousSection = sectionHistory[sectionHistory.length - 1];
    setSectionHistory((history) => history.slice(0, -1));
    setActiveSection(previousSection);
  };

  useEffect(() => {
    if (activeSection === "Vehicle" || activeSection === "Vehicle Records") {
      loadVehicles();
    }

    if (activeSection === "Daily Updates") {
      loadDailyUpdates();
    }

    if (activeSection === "Vehicle Expense" && selectedExpenseVehicle) {
      loadVehicleExpenses(selectedExpenseVehicle.id);
    }

    if (activeSection === "Labour Advance") {
      const loadAdvances = async () => {
        setLoadingRecords(true);
        setRecordError("");
        try {
          const response = await fetch("http://127.0.0.1:8000/api/admin/advances");
          const data = await response.json();
          if (!response.ok) throw new Error(data.detail || "Unable to load labour advances");
          setAdvanceRecords(data);
        } catch (error) {
          setRecordError(error.message);
        } finally {
          setLoadingRecords(false);
        }
      };
      loadAdvances();
    }

    if (activeSection === "Dashboard") {
      const loadDashboardRecords = async () => {
        setDashboardLoading(true);
        try {
          const [labourResponse, farmResponse, attendanceResponse, paymentResponse, reportResponse, vehicleResponse, dailyUpdateResponse] =
            await Promise.all([
              fetch("http://127.0.0.1:8000/api/admin/labours"),
              fetch("http://127.0.0.1:8000/api/admin/farms"),
              fetch("http://127.0.0.1:8000/api/admin/attendance"),
              fetch("http://127.0.0.1:8000/api/admin/payments"),
              fetch("http://127.0.0.1:8000/api/admin/reports"),
              fetch("http://127.0.0.1:8000/api/admin/vehicles"),
              fetch("http://127.0.0.1:8000/api/admin/coconut-daily-updates")
            ]);
          const [labourData, farmData, attendanceData, paymentData, reportData, vehicleData, dailyUpdateData] =
            await Promise.all([
              labourResponse.json(),
              farmResponse.json(),
              attendanceResponse.json(),
              paymentResponse.json(),
              reportResponse.json(),
              vehicleResponse.json(),
              dailyUpdateResponse.json()
            ]);
          setLabours(Array.isArray(labourData) ? labourData : []);
          setFarms(Array.isArray(farmData) ? farmData : []);
          setAttendanceRecords(Array.isArray(attendanceData) ? attendanceData : []);
          setPaymentRecords(Array.isArray(paymentData) ? paymentData : []);
          setVehicles(Array.isArray(vehicleData) ? vehicleData : []);
          setDailyUpdates(Array.isArray(dailyUpdateData) ? dailyUpdateData : []);
          setReports(reportData);
        } catch {
          setRecordError("Unable to load dashboard charts");
        } finally {
          setDashboardLoading(false);
        }
      };
      loadDashboardRecords();
    }

    if (["Attendance", "Payments", "Reports"].includes(activeSection)) {
      const loadAdminRecords = async () => {
        setLoadingRecords(true);
        setRecordError("");
        const endpoint = activeSection === "Attendance"
          ? "attendance"
          : activeSection === "Payments"
            ? "payments"
            : "reports";
        try {
          const response = await fetch(`http://127.0.0.1:8000/api/admin/${endpoint}`);
          const data = await response.json();
          if (!response.ok) throw new Error(data.detail || `Unable to load ${activeSection.toLowerCase()}`);
          if (activeSection === "Attendance") setAttendanceRecords(data);
          if (activeSection === "Payments") setPaymentRecords(data);
          if (activeSection === "Reports") setReports(data);
        } catch (error) {
          setRecordError(error.message);
        } finally {
          setLoadingRecords(false);
        }
      };
      loadAdminRecords();
    }

    if (activeSection === "Farms" || activeSection === "Farm Records") {
      const loadFarms = async () => {
        setLoadingFarms(true);
        setFarmError("");
        try {
          const response = await fetch("http://127.0.0.1:8000/api/admin/farms");
          const data = await response.json();
          if (!response.ok) throw new Error(data.detail || "Unable to load farms");
          setFarms(data);
        } catch (error) {
          setFarmError(error.message);
        } finally {
          setLoadingFarms(false);
        }
      };
      loadFarms();
    }

    if (!["Labours", "Labour Advance"].includes(activeSection)) return;

    const loadLabours = async () => {
      setLoadingLabours(true);
      setLabourError("");
      try {
        const response = await fetch("http://127.0.0.1:8000/api/admin/labours");
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || "Unable to load labours");
        setLabours(data);
      } catch (error) {
        setLabourError(error.message);
      } finally {
        setLoadingLabours(false);
      }
    };

    loadLabours();
  }, [activeSection]);

  const assignWork = async (event) => {
    event.preventDefault();
    setAdminMessage("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/work", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workForm)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to assign work");
      setAdminMessage("Work assigned successfully.");
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const addSalary = async (event) => {
    event.preventDefault();
    setAdminMessage("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/salary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...salaryForm, amount: Number(salaryForm.amount) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to add salary");
      setAdminMessage("Salary added successfully.");
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const createLabourAccount = async (event) => {
    event.preventDefault();
    setAdminMessage("");
    setLabourAccountMessage("");
    try {
      const accountData = {
        ...labourAccountForm,
        email: labourAccountForm.email.trim().toLowerCase()
      };
      const response = await fetch("http://127.0.0.1:8000/api/admin/labours", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(accountData)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to create labour account");
      setLabourAccountMessage("Labour account created successfully.");
      setLabourAccountForm({ name: "", email: "", phone: "", password: "" });
      const laboursResponse = await fetch("http://127.0.0.1:8000/api/admin/labours");
      const laboursData = await laboursResponse.json();
      if (laboursResponse.ok) setLabours(laboursData);
    } catch (error) {
      setLabourAccountMessage(error.message);
    }
  };

  const editLabour = async (event) => {
    event.preventDefault();
    setLabourAccountMessage("");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/labours/${editingLabour.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingLabour.name,
          phone: editingLabour.phone,
          password: editingLabour.password
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to edit labour");
      setLabourAccountMessage("Labour account updated successfully.");
      setEditingLabour(null);
      const laboursResponse = await fetch("http://127.0.0.1:8000/api/admin/labours");
      const laboursData = await laboursResponse.json();
      if (laboursResponse.ok) setLabours(laboursData);
    } catch (error) {
      setLabourAccountMessage(error.message);
    }
  };

  const deleteLabour = async (labour) => {
    if (!window.confirm(`Delete ${labour.name}?`)) return;
    setLabourAccountMessage("");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/labours/${labour.id}`, {
        method: "DELETE"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to delete labour");
      setLabourAccountMessage("Labour account deleted successfully.");
      setLabours((current) => current.filter((item) => item.id !== labour.id));
    } catch (error) {
      setLabourAccountMessage(error.message);
    }
  };

  const sendTomorrowWorkEmail = async (labour) => {
    const email = (labour.email || "").trim();
    if (!email) {
      setLabourAccountMessage("This labour does not have a valid email address.");
      return;
    }

    setLabourAccountMessage("Sending email...");
    try {
      const response = await fetch("http://127.0.0.1:8001/api/admin/labours/send-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to send email");
      setLabourAccountMessage(`Email sent successfully to ${data.recipient}.`);
    } catch (error) {
      setLabourAccountMessage(error.message);
    }
  };

  const addAdvance = async (event) => {
    event.preventDefault();
    setAdminMessage("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/advances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...advanceForm, amount: Number(advanceForm.amount) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to add labour advance");
      setAdminMessage("Labour advance added successfully.");
      setAdvanceForm({
        email: "",
        amount: "",
        advance_date: new Date().toISOString().slice(0, 10),
        advance_time: new Date().toTimeString().slice(0, 5),
        note: ""
      });
      const advancesResponse = await fetch("http://127.0.0.1:8000/api/admin/advances");
      const advancesData = await advancesResponse.json();
      if (advancesResponse.ok) setAdvanceRecords(advancesData);
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const selectFarmPicture = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setFarmForm((current) => ({ ...current, farm_picture: reader.result }));
    reader.readAsDataURL(file);
  };

  const selectEditingFarmPicture = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setEditingFarm((current) => ({ ...current, farm_picture: reader.result }));
    reader.readAsDataURL(file);
  };

  const addFarm = async (event) => {
    event.preventDefault();
    setAdminMessage("");
    setFarmError("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/farms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...farmForm, advance_amount: Number(farmForm.advance_amount) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to add farm");
      setAdminMessage("Farm added successfully.");
      setFarmForm({
        farm_name: "",
        owner_name: "",
        place: "",
        advance_amount: "",
        advance_date: new Date().toISOString().slice(0, 10),
        farm_picture: ""
      });
      const farmsResponse = await fetch("http://127.0.0.1:8000/api/admin/farms");
      const farmsData = await farmsResponse.json();
      if (farmsResponse.ok) setFarms(farmsData);
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const editFarm = async (event) => {
    event.preventDefault();
    setAdminMessage("");
    setFarmError("");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/farms/${editingFarm.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingFarm,
          advance_amount: Number(editingFarm.advance_amount)
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to edit farm");
      setAdminMessage("Farm updated successfully.");
      setEditingFarm(null);
      const farmsResponse = await fetch("http://127.0.0.1:8000/api/admin/farms");
      const farmsData = await farmsResponse.json();
      if (farmsResponse.ok) setFarms(farmsData);
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const deleteFarm = async (farm) => {
    if (!window.confirm(`Delete ${farm.farm_name}?`)) return;
    setAdminMessage("");
    setFarmError("");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/farms/${farm.id}`, {
        method: "DELETE"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to delete farm");
      setAdminMessage("Farm deleted successfully.");
      setFarms((current) => current.filter((item) => item.id !== farm.id));
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const logout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_name");
    navigate("/admin-login");
  };

  const attendanceByWork = ["Tree Climber", "Coconut Loader"].map((workType) => ({
    name: workType,
    count: attendanceRecords.filter((record) => record.work_type === workType).length
  }));
  const maxAttendanceCount = Math.max(...attendanceByWork.map((item) => item.count), 1);
  const attendanceLabourNames = [...new Set(attendanceRecords.map((record) => record.labour_name || record.labour_email).filter(Boolean))]
    .sort((nameA, nameB) => nameA.localeCompare(nameB));
  const filteredAttendanceRecords = selectedAttendanceLabour === "All Labours"
    ? attendanceRecords
    : attendanceRecords.filter((record) => (record.labour_name || record.labour_email) === selectedAttendanceLabour);
  const attendanceTotalPages = Math.max(1, Math.ceil(filteredAttendanceRecords.length / attendancePageSize));
  const paginatedAttendanceRecords = filteredAttendanceRecords.slice(
    (attendancePage - 1) * attendancePageSize,
    attendancePage * attendancePageSize
  );
  const paidCount = paymentRecords.filter((record) => record.status === "Paid" || record.status === "Paid Salary").length;
  const pendingCount = paymentRecords.filter((record) => record.status === "Pending" || record.status === "Expense").length;
  const totalPaymentRecords = paidCount + pendingCount;
  const paidPercent = totalPaymentRecords ? (paidCount / totalPaymentRecords) * 100 : 0;
  const paymentPieBackground = totalPaymentRecords
    ? `conic-gradient(#198348 0% ${paidPercent}%, #e6a23c ${paidPercent}% 100%)`
    : "conic-gradient(#dfe8df 0% 100%)";
  const paymentTotalsByDate = paymentRecords.reduce((totals, record) => {
    const date = record.payment_date || "Unknown";
    totals[date] = (totals[date] || 0) + Number(record.amount || 0);
    return totals;
  }, {});
  const paymentTrend = Object.entries(paymentTotalsByDate)
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .slice(-7);
  const maxPaymentAmount = Math.max(...paymentTrend.map(([, amount]) => amount), 1);
  const paymentTotalPages = Math.max(1, Math.ceil(paymentRecords.length / paymentPageSize));
  const paginatedPaymentRecords = paymentRecords.slice(
    (paymentPage - 1) * paymentPageSize,
    paymentPage * paymentPageSize
  );
  const paymentsByLabour = paymentRecords.reduce((totals, record) => {
    const name = record.labour_name || record.labour_email || "Unknown Labour";
    const amount = Number(record.amount || 0);
    const isTakenMoney = record.status === "Taken The Money" || record.status === "Taking Money";
    totals[name] = (totals[name] || 0) + (isTakenMoney ? -amount : amount);
    return totals;
  }, {});
  const labourPaymentEntries = Object.entries(paymentsByLabour);
  const filteredLabourPaymentEntries = selectedLabourName === "All Labours"
    ? labourPaymentEntries
    : labourPaymentEntries.filter(([labourName]) => labourName === selectedLabourName);
  const totalLabourPayments = filteredLabourPaymentEntries.reduce((total, [, balance]) => total + balance, 0);
  const labourPieColours = ["#198348", "#e6a23c", "#4f87d8", "#8a63d2", "#d85c70", "#20a4a8"];
  let labourPieOffset = 0;
  const labourPieTotal = filteredLabourPaymentEntries.reduce((total, [, balance]) => total + Math.abs(balance), 0);
  const labourPieBackground = labourPieTotal
    ? `conic-gradient(${filteredLabourPaymentEntries.map(([, balance], index) => {
      const start = labourPieOffset;
      labourPieOffset += (Math.abs(balance) / labourPieTotal) * 100;
      return `${labourPieColours[index % labourPieColours.length]} ${start}% ${labourPieOffset}%`;
    }).join(", ")})`
    : "conic-gradient(#dfe8df 0% 100%)";
  const dailyUpdateReferenceDate = appliedDailyUpdateSearchDate
    || dailyUpdates[0]?.update_date
    || "";
  const filteredDailyUpdates = dailyUpdates.filter((update) => {
    if (!dailyUpdateReferenceDate) return true;
    if (dailyUpdatePeriod === "Day") return update.update_date === dailyUpdateReferenceDate;

    const reference = new Date(`${dailyUpdateReferenceDate}T00:00:00`);
    const updateDate = new Date(`${update.update_date}T00:00:00`);
    if (dailyUpdatePeriod === "Week") {
      const start = new Date(reference);
      start.setDate(reference.getDate() - 6);
      return updateDate >= start && updateDate <= reference;
    }
    if (dailyUpdatePeriod === "Month") {
      return updateDate.getFullYear() === reference.getFullYear()
        && updateDate.getMonth() === reference.getMonth();
    }
    return updateDate.getFullYear() === reference.getFullYear();
  });
  const latestDailyUpdate = filteredDailyUpdates[0] || null;
  const latestCoconutAmount = filteredDailyUpdates.reduce((total, update) => total + Number(update.coconut_amount), 0);
  const latestDailyExpense = filteredDailyUpdates.reduce((total, update) => total + Number(update.daily_expense), 0);
  const latestMarketAmount = filteredDailyUpdates.reduce((total, update) => total + Number(update.market_amount), 0);
  const latestDayProfit = latestMarketAmount - (latestCoconutAmount + latestDailyExpense);
  const latestInvestment = latestCoconutAmount + latestDailyExpense;
  const dailyProfitPieBackground = latestMarketAmount > 0
    ? latestDayProfit >= 0
      ? `conic-gradient(#198348 0% ${Math.min(100, (latestInvestment / latestMarketAmount) * 100)}%, #e6a23c ${Math.min(100, (latestInvestment / latestMarketAmount) * 100)}% 100%)`
      : "conic-gradient(#d85c70 0% 100%)"
    : "conic-gradient(#dfe8df 0% 100%)";
  const vehicleExpenseTotalPages = Math.max(1, Math.ceil(vehicleExpenses.length / vehicleExpensePageSize));
  const paginatedVehicleExpenses = vehicleExpenses.slice(
    (vehicleExpensePage - 1) * vehicleExpensePageSize,
    vehicleExpensePage * vehicleExpensePageSize
  );
  const dailyUpdateTotalPages = Math.max(1, Math.ceil(filteredDailyUpdates.length / dailyUpdatePageSize));
  const paginatedDailyUpdates = filteredDailyUpdates.slice(
    (dailyUpdatePage - 1) * dailyUpdatePageSize,
    dailyUpdatePage * dailyUpdatePageSize
  );

  useEffect(() => {
    if (paymentPage > paymentTotalPages) {
      setPaymentPage(paymentTotalPages);
    }
  }, [paymentPage, paymentTotalPages]);

  useEffect(() => {
    if (attendancePage > attendanceTotalPages) {
      setAttendancePage(attendanceTotalPages);
    }
  }, [attendancePage, attendanceTotalPages]);

  useEffect(() => {
    if (vehicleExpensePage > vehicleExpenseTotalPages) {
      setVehicleExpensePage(vehicleExpenseTotalPages);
    }
  }, [vehicleExpensePage, vehicleExpenseTotalPages]);

  useEffect(() => {
    if (dailyUpdatePage > dailyUpdateTotalPages) {
      setDailyUpdatePage(dailyUpdateTotalPages);
    }
  }, [dailyUpdatePage, dailyUpdateTotalPages]);

  useEffect(() => {
    if (
      selectedLabourName !== "All Labours"
      && !labourPaymentEntries.some(([labourName]) => labourName === selectedLabourName)
    ) {
      setSelectedLabourName("All Labours");
    }
  }, [labourPaymentEntries, selectedLabourName]);

  useEffect(() => {
    setPaymentPage(1);
  }, [activeSection]);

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
            <img src={monkeyCoconutLogo} alt="Monkey Coconut Traders" />
            <span>Monkey Coconut Traders</span>
          </h2>
        </div>
        <div className="dashboard-actions">
          <Link className="dashboard-register-link" to="/admin-register">Register New Admin</Link>
          <button type="button" onClick={logout}>Logout</button>
        </div>
      </nav>

      <aside className={`dashboard-sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <h3>Admin Menu</h3>
          <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>×</button>
        </div>
        <ul>
          {["Dashboard", "Labours", "Farms", "Vehicle", "Payments", "Labour Advance", "Reports"].map((section) => (
            <li
              key={section}
              className={activeSection === section ? "active" : ""}
              onClick={() => {
                openSection(section);
                setMenuOpen(false);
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
            aria-label="Go to previous section"
          >
            ← Back
          </button>
        )}
        {activeSection === "Dashboard" ? (
          <>
            <div className="dashboard-welcome">
              <div>
                <span className="dashboard-eyebrow">ADMIN OVERVIEW</span>
                <h1>Welcome back, {name}</h1>
                <p>Here is your plantation business summary.</p>
              </div>
              <div className="dashboard-date">
                <span>Today</span>
                <strong>{new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</strong>
              </div>
            </div>
            <div className="dashboard-cards">
              <section className="dashboard-card-button" onClick={() => openSection("Labours")}>
                <div className="dashboard-card-top">
                  <span className="dashboard-card-icon">👷</span>
                  <span className="dashboard-card-label">WORKFORCE</span>
                </div>
                <strong>{labours.length}</strong>
                <h3>Labours</h3>
                <p>Manage labour profiles and records</p>
              </section>
              <section className="dashboard-card-button" onClick={() => openSection("Farm Records")}>
                <div className="dashboard-card-top">
                  <span className="dashboard-card-icon">🌴</span>
                  <span className="dashboard-card-label">PLANTATION</span>
                </div>
                <strong>{farms.length}</strong>
                <h3>Farms</h3>
                <p>View plantation and farm records</p>
              </section>
              <section className="dashboard-card-button" onClick={() => openSection("Payments")}>
                <div className="dashboard-card-top">
                  <span className="dashboard-card-icon">₹</span>
                  <span className="dashboard-card-label">PAYMENTS</span>
                </div>
                <strong>{paymentRecords.length}</strong>
                <h3>Salary Records</h3>
                <p>Review labour salary transactions</p>
              </section>
              <section className="dashboard-card-button" onClick={() => openSection("Reports")}>
                <div className="dashboard-card-top">
                  <span className="dashboard-card-icon">📊</span>
                  <span className="dashboard-card-label">BUSINESS</span>
                </div>
                <strong>{reports ? Number(reports.total_labours || labours.length) : labours.length}</strong>
                <h3>Management Reports</h3>
                <p>View complete operational insights</p>
              </section>
              <section className="dashboard-card-button" onClick={() => openSection("Vehicle Records")}>
                <div className="dashboard-card-top">
                  <span className="dashboard-card-icon">🚚</span>
                  <span className="dashboard-card-label">FLEET</span>
                </div>
                <strong>{vehicles.length}</strong>
                <h3>Vehicles & Management </h3>
                <p>{vehicles.length === 1 ? "1 vehicle saved" : "View all saved vehicles"}</p>
              </section>
              <section className="dashboard-card-button" onClick={() => openSection("Daily Updates")}>
                <div className="dashboard-card-top">
                  <span className="dashboard-card-icon">🥥</span>
                  <span className="dashboard-card-label">DAILY RECORDS</span>
                </div>
                <strong>{dailyUpdates.length}</strong>
                <h3>Coconuts Daily Updates</h3>
                <p>Manage coconut, expense and market records</p>
              </section>
            </div>
            {dashboardLoading && <p className="table-status">Loading dashboard charts...</p>}
          </>
        ) : activeSection === "Labours" ? (
          <>
            <h1>Labours Profiles </h1>
            <p>Registered labour credentials and profile details.</p>
            <form className="labour-account-form" onSubmit={createLabourAccount}>
              <h3>Create Labour Login</h3>
              <input
                type="text"
                placeholder="Full Name"
                value={labourAccountForm.name}
                onChange={(event) => setLabourAccountForm({ ...labourAccountForm, name: event.target.value })}
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={labourAccountForm.phone}
                onChange={(event) => setLabourAccountForm({ ...labourAccountForm, phone: event.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Email Address"
                value={labourAccountForm.email}
                onChange={(event) => setLabourAccountForm({ ...labourAccountForm, email: event.target.value })}
                required
              />
              <input
                type="password"
                placeholder="Create Password"
                value={labourAccountForm.password}
                onChange={(event) => setLabourAccountForm({ ...labourAccountForm, password: event.target.value })}
                minLength={8}
                required
              />
              <button type="submit">Create Account</button>
            </form>
            {labourAccountMessage && (
              <p className={labourAccountMessage.toLowerCase().includes("unable") || labourAccountMessage.toLowerCase().includes("required") ? "error-message" : "success-message"}>
                {labourAccountMessage}
              </p>
            )}
            <div className="admin-labour-actions">
              <form className="admin-action-card" onSubmit={assignWork}>
                <h3>Assign Work</h3>
                <select value={workForm.email} onChange={(event) => setWorkForm({ ...workForm, email: event.target.value })} required>
                  <option value="">Select Labour</option>
                  {labours.map((labour) => <option key={labour.id} value={labour.email}>{labour.name}</option>)}
                </select>
                <select value={workForm.work_type} onChange={(event) => setWorkForm({ ...workForm, work_type: event.target.value })}>
                  <option>Tree Climber</option>
                  <option>Coconut Loader</option>
                </select>
                <input type="date" value={workForm.work_date} onChange={(event) => setWorkForm({ ...workForm, work_date: event.target.value })} required />
                <input type="text" placeholder="Work location" value={workForm.location} onChange={(event) => setWorkForm({ ...workForm, location: event.target.value })} />
                <button type="submit">Assign Work</button>
              </form>
              <form className="admin-action-card salary-action-card" onSubmit={addSalary}>
                <h3>Add Amount</h3>
                <select value={salaryForm.email} onChange={(event) => setSalaryForm({ ...salaryForm, email: event.target.value })} required>
                  <option value="">Select Labour</option>
                  {labours.map((labour) => <option key={labour.id} value={labour.email}>{labour.name}</option>)}
                </select>
                <label className="salary-amount-field">
                  <span>Amount</span>
                  <input type="number" min="0" step="0.01" value={salaryForm.amount} onChange={(event) => setSalaryForm({ ...salaryForm, amount: event.target.value })} required />
                </label>
                <input type="date" value={salaryForm.payment_date} onChange={(event) => setSalaryForm({ ...salaryForm, payment_date: event.target.value })} required />
                <select value={salaryForm.status} onChange={(event) => setSalaryForm({ ...salaryForm, status: event.target.value })}>
                  <option value="Today Salary">Today Salary (+)</option>
                  <option value="Taken The Money">Taken The Money (-)</option>
                </select>
                <input type="text" placeholder="Note" value={salaryForm.note} onChange={(event) => setSalaryForm({ ...salaryForm, note: event.target.value })} />
                <button type="submit">Add Amount</button>
              </form>
            </div>
            {adminMessage && <p className={adminMessage.toLowerCase().includes("unable") ? "error-message" : "success-message"}>{adminMessage}</p>}
            {loadingLabours && <p className="table-status">Loading labours...</p>}
            {labourError && <p className="error-message">{labourError}</p>}
            {!loadingLabours && !labourError && (
              <div className="labour-table-wrap">
                <table className="labour-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Full Name</th>
                      <th>Phone Number</th>
                      <th>Email Address</th>
                      <th>Password</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {labours.length === 0 ? (
                      <tr><td colSpan="6" className="empty-table">No registered labours found.</td></tr>
                    ) : (
                      labours.map((labour) => (
                        <tr key={labour.id}>
                          <td>{labour.id}</td>
                          <td>{labour.name}</td>
                          <td>{labour.phone}</td>
                          <td>{labour.email || "Not available"}</td>
                          <td>{labour.password || "Not available"}</td>
                          <td>
                            <div className="labour-profile-actions">
                              <button type="button" className="labour-message-button" onClick={() => sendTomorrowWorkEmail(labour)}>
                                Send Mail
                              </button>
                              <button type="button" onClick={() => setEditingLabour({ ...labour })}>Edit</button>
                              <button type="button" className="labour-delete-button" onClick={() => deleteLabour(labour)}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {editingLabour && (
              <div className="labour-edit-overlay" role="dialog" aria-modal="true" aria-label="Edit labour">
                <form className="labour-edit-modal" onSubmit={editLabour}>
                  <h3>Edit Labour</h3>
                  <label>Full Name
                    <input
                      type="text"
                      value={editingLabour.name}
                      onChange={(event) => setEditingLabour({ ...editingLabour, name: event.target.value })}
                      required
                    />
                  </label>
                  <label>Phone Number
                    <input
                      type="tel"
                      value={editingLabour.phone}
                      onChange={(event) => setEditingLabour({ ...editingLabour, phone: event.target.value })}
                      required
                    />
                  </label>
                  <label>Password
                    <input
                      type="text"
                      value={editingLabour.password === "Not available" ? "" : editingLabour.password}
                      onChange={(event) => setEditingLabour({ ...editingLabour, password: event.target.value })}
                      minLength={8}
                      required
                    />
                  </label>
                  <div className="labour-edit-actions">
                    <button type="button" onClick={() => setEditingLabour(null)}>Cancel</button>
                    <button type="submit">Save Changes</button>
                  </div>
                </form>
              </div>
            )}
          </>
        ) : activeSection === "Farm Records" ? (
          <>
            <h1>Farms</h1>
            <p>Search saved coconut farm records by place.</p>
            <form
              className="farm-record-search"
              onSubmit={(event) => {
                event.preventDefault();
                setAppliedFarmPlaceSearch(farmPlaceSearch.trim());
              }}
            >
              <input
                type="text"
                value={farmPlaceSearch}
                onChange={(event) => setFarmPlaceSearch(event.target.value)}
                placeholder="Enter place"
                aria-label="Search farm by place"
              />
              <button type="submit">Search</button>
            </form>
            {farmError && <p className="error-message">{farmError}</p>}
            {loadingFarms ? (
              <p className="table-status">Loading farms...</p>
            ) : (() => {
              const filteredFarms = appliedFarmPlaceSearch
                ? farms.filter((farm) => (farm.place || "").toLowerCase().includes(appliedFarmPlaceSearch.toLowerCase()))
                : farms;
              return filteredFarms.length === 0 ? (
                <p className="empty-table farm-empty">
                  {appliedFarmPlaceSearch ? `No farms found in "${appliedFarmPlaceSearch}".` : "No farms saved yet."}
                </p>
              ) : (
                <div className="farm-record-grid">
                  {filteredFarms.map((farm) => (
                    <article className="farm-record-card" key={farm.id}>
                      {farm.farm_picture
                        ? (
                          <button
                            type="button"
                            className="farm-picture-button"
                            onClick={() => setFullScreenFarmPicture(farm)}
                            aria-label={`View ${farm.farm_name} picture`}
                          >
                            <img src={farm.farm_picture} alt={farm.farm_name} className="farm-record-image" />
                          </button>
                        )
                        : <div className="farm-record-placeholder">🌴</div>}
                      <div className="farm-record-details">
                        <h3>{farm.farm_name}</h3>
                        <p><span>Owner</span><strong>{farm.owner_name}</strong></p>
                        <p><span>Place</span><strong>{farm.place || "-"}</strong></p>
                        <p><span>Advance Taken</span><strong>Rs. {Number(farm.advance_amount).toFixed(2)}</strong></p>
                        <p><span>Date</span><strong>{farm.advance_date}</strong></p>
                      </div>
                    </article>
                  ))}
                </div>
              );
            })()}
            {fullScreenFarmPicture && (
              <div
                className="farm-picture-overlay"
                role="dialog"
                aria-modal="true"
                aria-label="Farm picture"
                onClick={() => setFullScreenFarmPicture(null)}
              >
                <button
                  type="button"
                  className="farm-picture-close"
                  onClick={() => setFullScreenFarmPicture(null)}
                  aria-label="Close farm picture"
                >
                  ×
                </button>
                <img
                  src={fullScreenFarmPicture.farm_picture}
                  alt={fullScreenFarmPicture.farm_name}
                  onClick={(event) => event.stopPropagation()}
                />
              </div>
            )}
          </>
        ) : activeSection === "Farms" ? (
          <>
            <h1>Farms</h1>
            <p>Add and view coconut farm records.</p>
            <form className="farm-admin-form" onSubmit={addFarm}>
              <div className="farm-form-fields">
                <label>Farm Name
                  <input
                    type="text"
                    value={farmForm.farm_name}
                    onChange={(event) => setFarmForm({ ...farmForm, farm_name: event.target.value })}
                    placeholder="Enter farm name"
                    required
                  />
                </label>
                <label>Owner Name
                  <input
                    type="text"
                    value={farmForm.owner_name}
                    onChange={(event) => setFarmForm({ ...farmForm, owner_name: event.target.value })}
                    placeholder="Enter owner name"
                    required
                  />
                </label>
                <label>Place
                  <input
                    type="text"
                    value={farmForm.place}
                    onChange={(event) => setFarmForm({ ...farmForm, place: event.target.value })}
                    placeholder="Enter place"
                  />
                </label>
                <label>Advance Amount
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={farmForm.advance_amount}
                    onChange={(event) => setFarmForm({ ...farmForm, advance_amount: event.target.value })}
                    placeholder="Enter advance amount"
                    required
                  />
                </label>
                <label>Advance Date
                  <input
                    type="date"
                    value={farmForm.advance_date}
                    onChange={(event) => setFarmForm({ ...farmForm, advance_date: event.target.value })}
                    required
                  />
                </label>
              </div>
              <label className="farm-picture-upload">
                {farmForm.farm_picture
                  ? <img src={farmForm.farm_picture} alt="Farm preview" />
                  : <span>🌴<b>Add Farm Picture</b></span>}
                <input type="file" accept="image/*" onChange={selectFarmPicture} />
              </label>
              <button type="submit" className="farm-submit-button">Add Farm</button>
            </form>
            {adminMessage && <p className={adminMessage.toLowerCase().includes("unable") ? "error-message" : "success-message"}>{adminMessage}</p>}
            {farmError && <p className="error-message">{farmError}</p>}
            {loadingFarms ? (
              <p className="table-status">Loading farms...</p>
            ) : (
              <div className="farm-record-grid">
                {farms.length === 0 ? (
                  <p className="empty-table farm-empty">No farms added yet.</p>
                ) : farms.map((farm) => (
                  <article className="farm-record-card" key={farm.id}>
                    {farm.farm_picture
                      ? <img src={farm.farm_picture} alt={farm.farm_name} className="farm-record-image" />
                      : <div className="farm-record-placeholder">🌴</div>}
                    <div className="farm-record-details">
                      <h3>{farm.farm_name}</h3>
                      <p><span>Owner</span><strong>{farm.owner_name}</strong></p>
                      <p><span>Place</span><strong>{farm.place || "-"}</strong></p>
                      <p><span>Advance Taken</span><strong>Rs. {Number(farm.advance_amount).toFixed(2)}</strong></p>
                      <p><span>Date</span><strong>{farm.advance_date}</strong></p>
                    </div>
                    <div className="farm-record-actions">
                      <button type="button" onClick={() => setEditingFarm({ ...farm })}>Edit</button>
                      <button type="button" className="farm-delete-button" onClick={() => deleteFarm(farm)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
            {editingFarm && (
              <div className="farm-edit-overlay" role="dialog" aria-modal="true" aria-label="Edit farm">
                <form className="farm-edit-modal" onSubmit={editFarm}>
                  <h3>Edit Farm</h3>
                  <label>Farm Name
                    <input
                      type="text"
                      value={editingFarm.farm_name}
                      onChange={(event) => setEditingFarm({ ...editingFarm, farm_name: event.target.value })}
                      required
                    />
                  </label>
                  <label>Owner Name
                    <input
                      type="text"
                      value={editingFarm.owner_name}
                      onChange={(event) => setEditingFarm({ ...editingFarm, owner_name: event.target.value })}
                      required
                    />
                  </label>
                  <label>Place
                    <input
                      type="text"
                      value={editingFarm.place || ""}
                      onChange={(event) => setEditingFarm({ ...editingFarm, place: event.target.value })}
                    />
                  </label>
                  <label>Advance Amount
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editingFarm.advance_amount}
                      onChange={(event) => setEditingFarm({ ...editingFarm, advance_amount: event.target.value })}
                      required
                    />
                  </label>
                  <label>Advance Date
                    <input
                      type="date"
                      value={editingFarm.advance_date}
                      onChange={(event) => setEditingFarm({ ...editingFarm, advance_date: event.target.value })}
                      required
                    />
                  </label>
                  <label className="farm-edit-picture">
                    Farm Picture
                    <input type="file" accept="image/*" onChange={selectEditingFarmPicture} />
                  </label>
                  <div className="farm-edit-actions">
                    <button type="button" onClick={() => setEditingFarm(null)}>Cancel</button>
                    <button type="submit">Save Changes</button>
                  </div>
                </form>
              </div>
            )}
          </>
        ) : activeSection === "Daily Updates" ? (
          <>
            <h1>Daily Updates</h1>
            <p>Record coconut, expense and market amounts for each day.</p>
            {dailyUpdateMessage && (
              <p className={dailyUpdateMessage.toLowerCase().includes("unable") || dailyUpdateMessage.toLowerCase().includes("already") ? "error-message" : "success-message"}>
                {dailyUpdateMessage}
              </p>
            )}
            <form className="daily-update-form" onSubmit={saveDailyUpdate}>
              <div className="daily-update-fields">
                <label>Date
                  <input
                    type="date"
                    value={dailyUpdateForm.update_date}
                    onChange={(event) => setDailyUpdateForm({ ...dailyUpdateForm, update_date: event.target.value })}
                    required
                  />
                </label>
                <label>Total Amount of Coconut Farm
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={dailyUpdateForm.coconut_amount}
                    onChange={(event) => setDailyUpdateForm({ ...dailyUpdateForm, coconut_amount: event.target.value })}
                    placeholder="Enter coconut amount"
                    required
                  />
                </label>
                <label>Today Amount of Expense
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={dailyUpdateForm.daily_expense}
                    onChange={(event) => setDailyUpdateForm({ ...dailyUpdateForm, daily_expense: event.target.value })}
                    placeholder="Enter today's expense"
                    required
                  />
                </label>
                <label>Total Market Amount
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={dailyUpdateForm.market_amount}
                    onChange={(event) => setDailyUpdateForm({ ...dailyUpdateForm, market_amount: event.target.value })}
                    placeholder="Enter market amount"
                    required
                  />
                </label>
              </div>
              <button type="submit" className="daily-update-save">Submit</button>
            </form>
            <div
              className="daily-update-filter"
            >
              <div className="daily-update-date-search">
                <label>
                  <span>Select Date</span>
                  <input
                    type="date"
                    value={dailyUpdateSearchDate}
                    onChange={(event) => setDailyUpdateSearchDate(event.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="daily-update-search"
                  onClick={() => {
                    setAppliedDailyUpdateSearchDate(dailyUpdateSearchDate);
                    setDailyUpdatePage(1);
                  }}
                >
                  Search
                </button>
              </div>
              <div className="daily-update-periods">
                {["Day", "Week", "Month", "Year"].map((period) => (
                  <button
                    key={period}
                    type="button"
                    className={dailyUpdatePeriod === period ? "active" : ""}
                    onClick={() => {
                      setDailyUpdatePeriod(period);
                      setDailyUpdatePage(1);
                    }}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
            {loadingDailyUpdates ? (
              <p className="vehicle-empty">Loading daily updates...</p>
            ) : dailyUpdates.length === 0 ? (
              <p className="vehicle-empty">No daily updates added.</p>
            ) : (
              <>
                {latestDailyUpdate && (
                  <div className="daily-profit-chart-card">
                    <div className="chart-card-heading">
                      <h3>{dailyUpdatePeriod} Profit</h3>
                      <span>{dailyUpdateReferenceDate || latestDailyUpdate.update_date}</span>
                    </div>
                    <div className="daily-profit-content">
                      <div
                        className="daily-profit-pie"
                        style={{ background: dailyProfitPieBackground }}
                        role="img"
                        aria-label={`Day profit Rs. ${latestDayProfit.toFixed(2)}`}
                      >
                        <div className="daily-profit-center">
                          <strong>{latestDayProfit >= 0 ? "Profit" : "Loss"}</strong>
                          <span>Rs. {Math.abs(latestDayProfit).toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="daily-profit-legend">
                        <p><span className="legend-dot investment"></span><strong>Investment</strong><b>Rs. {latestInvestment.toFixed(2)}</b></p>
                        <p><span className="legend-dot profit"></span><strong>Market Amount</strong><b>Rs. {latestMarketAmount.toFixed(2)}</b></p>
                      </div>
                    </div>
                  </div>
                )}
                <div className="labour-table-wrap">
                  <table className="labour-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Coconut Amount</th>
                        <th>Today's Expense</th>
                        <th>Market Amount</th>
                        <th>Day Profit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedDailyUpdates.map((update) => {
                        const dayProfit = Number(update.day_profit ?? (
                          Number(update.market_amount) - (
                            Number(update.coconut_amount) + Number(update.daily_expense)
                          )
                        ));
                        return (
                          <tr key={update.id}>
                            <td>{update.update_date}</td>
                            <td>Rs. {Number(update.coconut_amount).toFixed(2)}</td>
                            <td>Rs. {Number(update.daily_expense).toFixed(2)}</td>
                            <td>Rs. {Number(update.market_amount).toFixed(2)}</td>
                            <td>
                              <span className={`balance-badge ${dayProfit >= 0 ? "balance-plus" : "balance-minus"}`}>
                                Rs. {dayProfit.toFixed(2)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {filteredDailyUpdates.length > dailyUpdatePageSize && (
                  <div className="payment-pagination daily-update-pagination">
                    <button type="button" onClick={() => setDailyUpdatePage((page) => Math.max(1, page - 1))} disabled={dailyUpdatePage === 1}>Previous</button>
                    <span>Page {dailyUpdatePage} of {dailyUpdateTotalPages}</span>
                    <button type="button" onClick={() => setDailyUpdatePage((page) => Math.min(dailyUpdateTotalPages, page + 1))} disabled={dailyUpdatePage === dailyUpdateTotalPages}>Next</button>
                  </div>
                )}
              </>
            )}
          </>
        ) : activeSection === "Vehicle Records" ? (
          <>
            <h1>Saved Vehicles</h1>
            <p>Complete vehicle, insurance and FC records.</p>
            {vehicleError && <p className="error-message">{vehicleError}</p>}
            {loadingVehicles ? (
              <p className="vehicle-empty">Loading vehicle records...</p>
            ) : vehicles.length === 0 ? (
              <p className="vehicle-empty">No vehicle records found.</p>
            ) : (
              <div className="vehicle-record-list">
                {vehicles.map((vehicle) => (
                  <article className="vehicle-record-card" key={vehicle.id || vehicle.vehicle_number}>
                    <div className="vehicle-record-header">
                      {vehicle.vehicle_picture
                        ? <img src={vehicle.vehicle_picture} alt={vehicle.vehicle_name || "Vehicle"} />
                        : <span className="vehicle-record-placeholder">🚚</span>}
                      <div>
                        <small>{vehicle.vehicle_name || "Vehicle"}</small>
                        <h2>{vehicle.vehicle_number}</h2>
                      </div>
                      <button
                        type="button"
                        className="vehicle-expense-button"
                        onClick={() => openVehicleExpenses(vehicle)}
                      >
                        Vehicle Expense
                      </button>
                    </div>
                    <div className="vehicle-record-fields">
                      <p><span>Vehicle Name</span><strong>{vehicle.vehicle_name || "-"}</strong></p>
                      <p><span>Vehicle Number</span><strong>{vehicle.vehicle_number || "-"}</strong></p>
                      <p><span>Owner Name</span><strong>{vehicle.owner_name || "-"}</strong></p>
                      <p><span>Insurance Period</span><strong>{vehicle.insurance_start_date || "-"} to {vehicle.insurance_close_date || "-"}</strong></p>
                      <p><span>FC Period</span><strong>{vehicle.fc_start_date || "-"} to {vehicle.fc_close_date || "-"}</strong></p>
                      <p>
                        <span>Documents</span>
                        <strong className="vehicle-record-documents">
                          {vehicle.insurance_pdf && (
                            <span className="vehicle-document-action">
                              <span>Insurance PDF</span>
                              <a href={`http://127.0.0.1:8000/api/admin/vehicles/${vehicle.id}/insurance-pdf`} target="_blank" rel="noreferrer">View</a>
                            </span>
                          )}
                          {vehicle.fc_pdf && (
                            <span className="vehicle-document-action">
                              <span>FC PDF</span>
                              <a href={`http://127.0.0.1:8000/api/admin/vehicles/${vehicle.id}/fc-pdf`} target="_blank" rel="noreferrer">View</a>
                            </span>
                          )}
                          {!vehicle.insurance_pdf && !vehicle.fc_pdf && "-"}
                        </strong>
                      </p>
                    </div>
                    <div className="vehicle-record-actions">
                      <button type="button" onClick={() => setEditingVehicle({ ...vehicle })}>Edit</button>
                      <button type="button" className="vehicle-delete-button" onClick={() => deleteVehicle(vehicle)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
            {editingVehicle && (
              <div className="vehicle-edit-overlay" role="dialog" aria-modal="true" aria-label="Edit vehicle">
                <form className="vehicle-edit-modal" onSubmit={editVehicle}>
                  <h3>Edit Vehicle</h3>
                  <div className="vehicle-edit-grid">
                    <label>Vehicle Name
                      <input type="text" value={editingVehicle.vehicle_name || ""} onChange={(event) => setEditingVehicle({ ...editingVehicle, vehicle_name: event.target.value })} required />
                    </label>
                    <label>Vehicle Number
                      <input type="text" value={editingVehicle.vehicle_number || ""} onChange={(event) => setEditingVehicle({ ...editingVehicle, vehicle_number: event.target.value })} required />
                    </label>
                    <label>Vehicle Owner Name
                      <input type="text" value={editingVehicle.owner_name || ""} onChange={(event) => setEditingVehicle({ ...editingVehicle, owner_name: event.target.value })} required />
                    </label>
                    <label>Vehicle Insurance PDF
                      <input type="file" accept="application/pdf" onChange={(event) => selectEditingVehicleFile("insurance_pdf", event.target.files?.[0])} />
                    </label>
                    <label>Insurance Start Date
                      <input type="date" value={editingVehicle.insurance_start_date || ""} onChange={(event) => setEditingVehicle({ ...editingVehicle, insurance_start_date: event.target.value })} />
                    </label>
                    <label>Insurance Close Date
                      <input type="date" value={editingVehicle.insurance_close_date || ""} onChange={(event) => setEditingVehicle({ ...editingVehicle, insurance_close_date: event.target.value })} />
                    </label>
                    <label>Vehicle FC PDF
                      <input type="file" accept="application/pdf" onChange={(event) => selectEditingVehicleFile("fc_pdf", event.target.files?.[0])} />
                    </label>
                    <label>FC Start Date
                      <input type="date" value={editingVehicle.fc_start_date || ""} onChange={(event) => setEditingVehicle({ ...editingVehicle, fc_start_date: event.target.value })} />
                    </label>
                    <label>FC Close Date
                      <input type="date" value={editingVehicle.fc_close_date || ""} onChange={(event) => setEditingVehicle({ ...editingVehicle, fc_close_date: event.target.value })} />
                    </label>
                    <label>Vehicle Picture
                      <input type="file" accept="image/*" onChange={(event) => selectEditingVehicleFile("vehicle_picture", event.target.files?.[0])} />
                    </label>
                  </div>
                  <div className="vehicle-edit-actions">
                    <button type="button" onClick={() => setEditingVehicle(null)}>Cancel</button>
                    <button type="submit">Save Changes</button>
                  </div>
                </form>
              </div>
            )}
          </>
        ) : activeSection === "Vehicle Expense" ? (
          <>
            <h1>Vehicle Expense</h1>
            {selectedExpenseVehicle ? (
              <p>{selectedExpenseVehicle.vehicle_name || "Vehicle"} - {selectedExpenseVehicle.vehicle_number}</p>
            ) : (
              <p>Select a vehicle to manage expenses.</p>
            )}
            {vehicleExpenseMessage && (
              <p className={vehicleExpenseMessage.toLowerCase().includes("unable") || vehicleExpenseMessage.toLowerCase().includes("required") ? "error-message" : "success-message"}>
                {vehicleExpenseMessage}
              </p>
            )}
            {selectedExpenseVehicle && (
              <>
                <form className="vehicle-expense-form" onSubmit={saveVehicleExpense}>
                  <div className="vehicle-expense-fields">
                    <label>Date
                      <input
                        type="date"
                        value={vehicleExpenseForm.expense_date}
                        onChange={(event) => setVehicleExpenseForm({ ...vehicleExpenseForm, expense_date: event.target.value })}
                        required
                      />
                    </label>
                    <label>Expense
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={vehicleExpenseForm.expense_amount}
                        onChange={(event) => setVehicleExpenseForm({ ...vehicleExpenseForm, expense_amount: event.target.value })}
                        placeholder="Enter expense amount"
                        required
                      />
                    </label>
                  </div>
                  <button type="submit">Save Expense</button>
                </form>
                {loadingVehicleExpenses ? (
                  <p className="vehicle-empty">Loading vehicle expenses...</p>
                ) : (
                  <>
                    <div className="vehicle-expense-total">
                      <span>Total Expense</span>
                      <strong>
                        Rs. {vehicleExpenses.reduce((total, expense) => total + Number(expense.expense_amount), 0).toFixed(2)}
                      </strong>
                    </div>
                    <div className="vehicle-expense-table-toolbar">
                      <label className="vehicle-expense-select-all">
                        <input
                          type="checkbox"
                          checked={
                            paginatedVehicleExpenses.length > 0
                            && paginatedVehicleExpenses.every((expense) => selectedVehicleExpenses.includes(expense.id))
                          }
                          onChange={toggleAllVisibleExpenses}
                        />
                        <span>Select All</span>
                      </label>
                      <button
                        type="button"
                        className="vehicle-expense-delete-selected"
                        onClick={deleteSelectedVehicleExpenses}
                        disabled={selectedVehicleExpenses.length === 0}
                      >
                        Delete Selected ({selectedVehicleExpenses.length})
                      </button>
                    </div>
                    <div className="labour-table-wrap">
                      <table className="labour-table">
                        <thead>
                          <tr>
                            <th>Select</th>
                            <th>Date</th>
                            <th>Expense</th>
                          </tr>
                        </thead>
                        <tbody>
                          {vehicleExpenses.length === 0 ? (
                            <tr><td colSpan="3" className="empty-table">No expenses added.</td></tr>
                          ) : paginatedVehicleExpenses.map((expense) => (
                            <tr key={expense.id}>
                              <td>
                                <input
                                  type="checkbox"
                                  checked={selectedVehicleExpenses.includes(expense.id)}
                                  onChange={() => toggleVehicleExpenseSelection(expense.id)}
                                  aria-label={`Select expense for ${expense.expense_date}`}
                                />
                              </td>
                              <td>{expense.expense_date}</td>
                              <td>Rs. {Number(expense.expense_amount).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {vehicleExpenses.length > vehicleExpensePageSize && (
                      <div className="payment-pagination vehicle-expense-pagination">
                        <button
                          type="button"
                          onClick={() => setVehicleExpensePage((page) => Math.max(1, page - 1))}
                          disabled={vehicleExpensePage === 1}
                        >
                          Previous
                        </button>
                        <span>Page {vehicleExpensePage} of {vehicleExpenseTotalPages}</span>
                        <button
                          type="button"
                          onClick={() => setVehicleExpensePage((page) => Math.min(vehicleExpenseTotalPages, page + 1))}
                          disabled={vehicleExpensePage === vehicleExpenseTotalPages}
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </>
        ) : activeSection === "Vehicle" ? (
          <>
            <h1>Vehicle</h1>
            <p>Manage vehicle records.</p>
            {vehicleError && <p className="error-message">{vehicleError}</p>}
            {vehicleMessage && <p className="success-message">{vehicleMessage}</p>}
            <form className="vehicle-form" onSubmit={submitVehicleNumber}>
              <div className="vehicle-form-heading">
                <span className="dashboard-eyebrow">VEHICLE REGISTRATION</span>
                <h2>Vehicle Details</h2>
              </div>
              <div className="vehicle-form-grid">
                <label>Vehicle Name
                  <input type="text" value={vehicleForm.vehicle_name} onChange={(event) => setVehicleForm({ ...vehicleForm, vehicle_name: event.target.value })} placeholder="Enter vehicle name" required />
                </label>
                <label>Vehicle Number
                  <input type="text" value={vehicleForm.vehicle_number} onChange={(event) => setVehicleForm({ ...vehicleForm, vehicle_number: event.target.value })} placeholder="Enter vehicle number" required />
                </label>
                <label>Vehicle Owner Name
                  <input type="text" value={vehicleForm.owner_name} onChange={(event) => setVehicleForm({ ...vehicleForm, owner_name: event.target.value })} placeholder="Enter owner name" required />
                </label>
                <label>Vehicle Insurance PDF
                  <input type="file" accept="application/pdf" onChange={(event) => selectVehicleFile("insurance_pdf", event.target.files?.[0])} />
                </label>
                <label>Insurance Start Date
                  <input type="date" value={vehicleForm.insurance_start_date} onChange={(event) => setVehicleForm({ ...vehicleForm, insurance_start_date: event.target.value })} />
                </label>
                <label>Insurance Close Date
                  <input type="date" value={vehicleForm.insurance_close_date} onChange={(event) => setVehicleForm({ ...vehicleForm, insurance_close_date: event.target.value })} />
                </label>
                <label>Vehicle FC PDF
                  <input type="file" accept="application/pdf" onChange={(event) => selectVehicleFile("fc_pdf", event.target.files?.[0])} />
                </label>
                <label>FC Start Date
                  <input type="date" value={vehicleForm.fc_start_date} onChange={(event) => setVehicleForm({ ...vehicleForm, fc_start_date: event.target.value })} />
                </label>
                <label>FC Close Date
                  <input type="date" value={vehicleForm.fc_close_date} onChange={(event) => setVehicleForm({ ...vehicleForm, fc_close_date: event.target.value })} />
                </label>
                <label className="vehicle-picture-field">Vehicle Picture
                  <input type="file" accept="image/*" onChange={(event) => selectVehicleFile("vehicle_picture", event.target.files?.[0])} />
                  {vehicleForm.vehicle_picture && <img src={vehicleForm.vehicle_picture} alt="Vehicle preview" />}
                </label>
              </div>
              <button type="submit" className="vehicle-save-button">Save Vehicle</button>
            </form>
            {loadingVehicles ? (
              <p className="vehicle-empty">Loading vehicle records...</p>
            ) : vehicles.length > 0 ? (
              <div className="vehicle-number-grid">
                {vehicles.map((vehicle) => (
                  <article className="vehicle-number-card" key={vehicle.id || vehicle.vehicle_number}>
                    {vehicle.vehicle_picture
                      ? <img className="vehicle-record-picture" src={vehicle.vehicle_picture} alt={vehicle.vehicle_name || "Vehicle"} />
                      : <span className="vehicle-number-icon">🚚</span>}
                    <div className="vehicle-record-details">
                      <small>{vehicle.vehicle_name || "Vehicle"}</small>
                      <strong>{vehicle.vehicle_number}</strong>
                      <span>Owner: {vehicle.owner_name || "-"}</span>
                      {(vehicle.insurance_start_date || vehicle.insurance_close_date) && (
                        <span>Insurance: {vehicle.insurance_start_date || "-"} to {vehicle.insurance_close_date || "-"}</span>
                      )}
                      {(vehicle.fc_start_date || vehicle.fc_close_date) && (
                        <span>FC: {vehicle.fc_start_date || "-"} to {vehicle.fc_close_date || "-"}</span>
                      )}
                      <div className="vehicle-document-links">
                        {vehicle.insurance_pdf && <a href={`http://127.0.0.1:8000/api/admin/vehicles/${vehicle.id}/insurance-pdf`} target="_blank" rel="noreferrer">Insurance PDF</a>}
                        {vehicle.fc_pdf && <a href={`http://127.0.0.1:8000/api/admin/vehicles/${vehicle.id}/fc-pdf`} target="_blank" rel="noreferrer">FC PDF</a>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </>
        ) : activeSection === "Payments" ? (
          <>
            <h1>Labour Payments</h1>
            <p>View salary and payment records.</p>
            {recordError && <p className="error-message">{recordError}</p>}
            {loadingRecords ? (
              <p className="table-status">Loading payment records...</p>
            ) : (
              <>
                <div className="labour-table-wrap">
                  <table className="labour-table">
                  <thead>
                    <tr>
                      <th>Labour</th>
                      <th>Payment Date</th>
                      <th>Amount</th>
                      <th>Note</th>
                      <th>Balance</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentRecords.length === 0 ? (
                      <tr><td colSpan="6" className="empty-table">No payment records found.</td></tr>
                    ) : paginatedPaymentRecords.map((record) => (
                      <tr key={record.id}>
                        <td>
                          <div className="payment-labour-cell">
                            {record.labour_profile_picture
                              ? <img src={record.labour_profile_picture} alt={record.labour_name || "Labour"} />
                              : <span className="payment-labour-placeholder">👷</span>}
                            <span>{record.labour_name || record.labour_email}</span>
                          </div>
                        </td>
                        <td>{record.payment_date}</td>
                        <td>Rs. {Number(record.amount).toFixed(2)}</td>
                        <td>{record.note || "-"}</td>
                        <td>
                          <span className={`balance-badge ${(record.status === "Taken The Money" || record.status === "Taking Money") ? "balance-minus" : "balance-plus"}`}>
                            {(record.status === "Taken The Money" || record.status === "Taking Money") ? "-" : "+"} Rs. {Number(record.amount).toFixed(2)}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${record.status === "Paid" || record.status === "Paid Salary" ? "paid" : "pending"}`}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
                {paymentRecords.length > 0 && (
                  <div className="payment-pagination">
                  <button
                    type="button"
                    onClick={() => setPaymentPage((page) => Math.max(1, page - 1))}
                    disabled={paymentPage === 1}
                  >
                    Previous
                  </button>
                  <span>Page {paymentPage} of {paymentTotalPages}</span>
                  <button
                    type="button"
                    onClick={() => setPaymentPage((page) => Math.min(paymentTotalPages, page + 1))}
                    disabled={paymentPage === paymentTotalPages}
                  >
                    Next
                  </button>
                  </div>
                )}
                {labourPaymentEntries.length > 0 && (
                  <section className="labour-payment-pie-card">
                    <div className="labour-payment-pie-heading">
                      <h3>Labours Payment Distribution chart </h3>
                      <select
                        value={selectedLabourName}
                        onChange={(event) => setSelectedLabourName(event.target.value)}
                        aria-label="Select labour name"
                      >
                        <option>All Labours</option>
                        {labourPaymentEntries.map(([labourName]) => (
                          <option key={labourName}>{labourName}</option>
                        ))}
                      </select>
                    </div>
                    <div className="labour-payment-pie-content">
                      <div
                        className="labour-payment-pie"
                        style={{ background: labourPieBackground }}
                        role="img"
                        aria-label="Pie chart of payment amounts by labour name"
                      >
                        <div className="labour-payment-pie-center">
                          <strong>Rs. {Math.round(totalLabourPayments)}</strong>
                          <span>Balance</span>
                        </div>
                      </div>
                      <div className="labour-payment-pie-legend">
                        {filteredLabourPaymentEntries.map(([labourName, balance], index) => {
                          const labourSalary = paymentRecords
                            .filter((record) => (record.labour_name || record.labour_email || "Unknown Labour") === labourName)
                            .filter((record) => record.status === "Today Salary" || record.status === "Paid Salary")
                            .reduce((total, record) => total + Number(record.amount || 0), 0);
                          const labourGivenMoney = paymentRecords
                            .filter((record) => (record.labour_name || record.labour_email || "Unknown Labour") === labourName)
                            .filter((record) => record.status === "Given The Money")
                            .reduce((total, record) => total + Number(record.amount || 0), 0);
                          const labourTakenMoney = paymentRecords
                            .filter((record) => (record.labour_name || record.labour_email || "Unknown Labour") === labourName)
                            .filter((record) => record.status === "Taken The Money" || record.status === "Taking Money")
                            .reduce((total, record) => total + Number(record.amount || 0), 0);
                          return (
                          <div className="labour-payment-breakdown" key={labourName}>
                          <p>
                            <span
                              className="labour-payment-legend-dot"
                              style={{ background: labourPieColours[index % labourPieColours.length] }}
                            ></span>
                            <strong>{labourName}</strong>
                            <b>{balance < 0 ? "-" : "+"} Rs. {Math.abs(balance).toFixed(2)}</b>
                          </p>
                          <span className="labour-payment-breakdown-values">
                            Today Salary: Rs. {labourSalary.toFixed(2)} | Given Money: Rs. {labourGivenMoney.toFixed(2)} | Taken Money: Rs. {labourTakenMoney.toFixed(2)}
                          </span>
                          </div>
                          );
                        })}
                      </div>
                    </div>
                  </section>
                )}
              </>
            )}
          </>
        ) : activeSection === "Labour Advance" ? (
          <>
            <h1>Labour Advance</h1>
            <p>Add and view advance payments given to labours.</p>
            <form className="advance-admin-form" onSubmit={addAdvance}>
              <label>Labour
                <select value={advanceForm.email} onChange={(event) => setAdvanceForm({ ...advanceForm, email: event.target.value })} required>
                  <option value="">Select Labour</option>
                  {labours.map((labour) => <option key={labour.id} value={labour.email}>{labour.name}</option>)}
                </select>
              </label>
              <label>Advance Amount
                <input type="number" min="0" step="0.01" placeholder="Enter amount" value={advanceForm.amount} onChange={(event) => setAdvanceForm({ ...advanceForm, amount: event.target.value })} required />
              </label>
              <label>Date
                <input type="date" value={advanceForm.advance_date} onChange={(event) => setAdvanceForm({ ...advanceForm, advance_date: event.target.value })} required />
              </label>
              <label>Time
                <input type="time" value={advanceForm.advance_time} onChange={(event) => setAdvanceForm({ ...advanceForm, advance_time: event.target.value })} required />
              </label>
              <label className="advance-note-field">Note
                <input type="text" placeholder="Optional note" value={advanceForm.note} onChange={(event) => setAdvanceForm({ ...advanceForm, note: event.target.value })} />
              </label>
              <button type="submit">Add Advance</button>
            </form>
            {adminMessage && <p className={adminMessage.toLowerCase().includes("unable") ? "error-message" : "success-message"}>{adminMessage}</p>}
            {recordError && <p className="error-message">{recordError}</p>}
            {loadingRecords ? (
              <p className="table-status">Loading labour advances...</p>
            ) : (
              <div className="labour-table-wrap">
                <table className="labour-table">
                  <thead>
                    <tr><th>Labour</th><th>Amount</th><th>Date</th><th>Time</th><th>Note</th></tr>
                  </thead>
                  <tbody>
                    {advanceRecords.length === 0 ? (
                      <tr><td colSpan="5" className="empty-table">No labour advances found.</td></tr>
                    ) : advanceRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{record.labour_name || record.labour_email}</td>
                        <td>Rs. {Number(record.amount).toFixed(2)}</td>
                        <td>{record.advance_date}</td>
                        <td>{record.advance_time}</td>
                        <td>{record.note || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : activeSection === "Reports" ? (
          <>
            <h1>Reports</h1>
            <p>Summary of labour, farm, attendance and payment records.</p>
            {recordError && <p className="error-message">{recordError}</p>}
            {loadingRecords ? (
              <p className="table-status">Loading reports...</p>
            ) : reports ? (
              <div className="admin-report-grid">
                <section><span>Total Labours</span><strong>{reports.total_labours}</strong></section>
                <section><span>Total Farms</span><strong>{reports.total_farms}</strong></section>
                <section><span>Attendance Records</span><strong>{reports.attendance_records}</strong></section>
                <section><span>Present Records</span><strong>{reports.present_records}</strong></section>
                <section><span>Total Payments</span><strong>Rs. {Number(reports.total_payments).toFixed(2)}</strong></section>
                <section><span>Paid Payments</span><strong>{reports.paid_payments}</strong></section>
                <section><span>Pending Payments</span><strong>{reports.pending_payments}</strong></section>
              </div>
            ) : (
              <p className="empty-table">No report data available.</p>
            )}
          </>
        ) : (
          <>
            <h1>{activeSection}</h1>
            <p>This section is not changed.</p>
          </>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
