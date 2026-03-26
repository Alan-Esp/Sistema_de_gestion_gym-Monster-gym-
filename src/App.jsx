import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/layout/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import SociosPage from './pages/SociosPage'
import NuevoSocioPage from './pages/NuevoSocioPage'
import SocioDetallePage from './pages/SocioDetallePage'
import PagoPage from './pages/PagoPage'
import VisitasPage from './pages/VisitasPage'
import CorteCaljaPage from './pages/CorteCajaPage'
import AccesoHuellaPage from './pages/AccesoHuellaPage'
import AdminPage from './pages/admin/AdminPage'
import EmpleadosPage from './pages/admin/EmpleadosPage'
import PreciosPage from './pages/admin/PreciosPage'
import ReportesPage from './pages/admin/ReportesPage'
import ConfigPage from './pages/admin/ConfigPage'

function ProtectedRoute({ children, adminOnly = false }) {
  const { empleado } = useAuth()
  if (!empleado) return <Navigate to="/login" replace />
  if (adminOnly && empleado.rol !== 'admin') return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { empleado, logoutCount } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={
        empleado ? <Navigate to="/" replace /> : <LoginPage key={logoutCount} />
      } />

      <Route path="/" element={
        <ProtectedRoute><Layout /></ProtectedRoute>
      }>
        <Route index element={<DashboardPage />} />
        <Route path="socios" element={<SociosPage />} />
        <Route path="socios/nuevo" element={<NuevoSocioPage />} />
        <Route path="socios/:id" element={<SocioDetallePage />} />
        <Route path="socios/:id/pago" element={<PagoPage />} />
        <Route path="visitas" element={<VisitasPage />} />
        <Route path="acceso" element={<AccesoHuellaPage />} />
        <Route path="corte" element={<CorteCaljaPage />} />

        {/* Rutas solo admin */}
        <Route path="admin" element={<ProtectedRoute adminOnly><AdminPage /></ProtectedRoute>} />
        <Route path="admin/empleados" element={<ProtectedRoute adminOnly><EmpleadosPage /></ProtectedRoute>} />
        <Route path="admin/precios" element={<ProtectedRoute adminOnly><PreciosPage /></ProtectedRoute>} />
        <Route path="admin/reportes" element={<ProtectedRoute adminOnly><ReportesPage /></ProtectedRoute>} />
        <Route path="admin/config" element={<ProtectedRoute adminOnly><ConfigPage /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  )
}
