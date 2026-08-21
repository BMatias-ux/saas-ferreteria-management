import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { SuperAdminRoute } from './components/layout/SuperAdminRoute'
import { Layout } from './components/layout/Layout'

import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Onboarding from './pages/auth/Onboarding'
import Dashboard from './pages/Dashboard'
import TPV from './pages/sales/TPV'
import Products from './pages/products/Products'
import Clients from './pages/clients/Clients'
import Suppliers from './pages/suppliers/Suppliers'
import Purchases from './pages/suppliers/Purchases'
import Logistics from './pages/logistics/Logistics'
import CashRegister from './pages/cash/CashRegister'
import Settings from './pages/settings/Settings'
import SuperAdminPanel from './pages/superadmin/SuperAdminPanel'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/onboarding" element={<Onboarding />} />

            <Route
              path="/superadmin"
              element={
                <SuperAdminRoute>
                  <SuperAdminPanel />
                </SuperAdminRoute>
              }
            />

            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/tpv" element={<TPV />} />
              <Route path="/products" element={<Products />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/suppliers" element={<Suppliers />} />
              <Route path="/purchases" element={<Purchases />} />
              <Route path="/logistics" element={<Logistics />} />
              <Route path="/cash" element={<CashRegister />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
