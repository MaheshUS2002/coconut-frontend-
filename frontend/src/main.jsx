import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import App from './Home.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import LabourDashboard from './pages/LabourDashboard.jsx'
import PortalApp from './pages/PortalApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/admin-login" element={<PortalApp defaultRole="admin" />} />
        <Route path="/admin-register" element={<Navigate to="/portal" replace />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/labour-login" element={<PortalApp defaultRole="labour" />} />
        <Route path="/labour-dashboard" element={<LabourDashboard />} />
        <Route path="/portal" element={<PortalApp defaultRole="labour" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
