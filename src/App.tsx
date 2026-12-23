import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Navigation } from './components/Navigation'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Vehicles } from './pages/Vehicles'
import { CompanyVehicles } from './pages/CompanyVehicles'
import { Maintenance } from './pages/Maintenance'
import { Reports } from './pages/Reports'
import { UserManagement } from './pages/UserManagement'
import { Unauthorized } from './pages/Unauthorized'
import './App.css'

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />

          {/* Protected routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Navigation />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="vehicles" element={<Vehicles />} />
            <Route path="admin/company-vehicles" element={<CompanyVehicles />} />
            <Route path="admin/users" element={<UserManagement />} />
            <Route path="maintenance" element={<Maintenance />} />
            <Route path="admin/reports" element={<Reports />} />
            <Route path="unauthorized" element={<Unauthorized />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  )
}

export default App
