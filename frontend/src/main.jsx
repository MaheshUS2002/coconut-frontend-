import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import App from './Home.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import AdminRegister from './pages/AdminRegister.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import LabourLogin from './pages/LabourLogin.jsx'
import LabourDashboard from './pages/LabourDashboard.jsx'
import PortalApp from './pages/PortalApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-register" element={<AdminRegister />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/labour-login" element={<LabourLogin />} />
        <Route path="/labour-dashboard" element={<LabourDashboard />} />
        <Route path="/portal" element={<PortalApp />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
