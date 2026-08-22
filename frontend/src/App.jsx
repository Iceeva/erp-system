// frontend/src/App.jsx
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { AuthContext } from "./context/AuthContext";
import Home from "./pages/Home/Home";
import Login from "./pages/auth/Login";
import Dashboard from "./pages/dashboard/Dashboard";
import Documents from "./pages/documents/Documents";
import Invoices from "./pages/invoices/Invoices";
import CreateInvoice from "./pages/invoices/CreateInvoice";
import Employees from "./pages/rh/Employees";
import Contracts from "./pages/rh/Contracts";
import Payroll from "./pages/rh/Payroll";
import Attendance from "./pages/rh/Attendance";
import Stock from "./pages/stock/Stock";
import Chat from "./pages/messaging/Chat";
import Calendar from "./pages/appointments/Calendar";
import Reports from "./pages/analytics/Reports";
import Users from "./pages/admin/Users";
import Settings from "./pages/admin/Settings";
import Logs from "./pages/admin/Logs";
import Profile from "./pages/profile/Profile";
import Leaves from "./pages/leaves/Leaves";
import Clients from "./pages/clients/Clients";
import DashboardLayout from "./components/layout/DashboardLayout";
import Loader from "./components/ui/Loader";

// Composant pour vérifier l'authentification
function RequireAuth({ children, roles = [] }) {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  // Afficher un loader pendant la vérification
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-center">
          <Loader />
          <p className="text-white mt-4">Vérification de l'authentification...</p>
        </div>
      </div>
    );
  }

  // Si pas d'utilisateur, rediriger vers login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Vérifier les rôles si spécifiés
  if (roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

// Composant pour rediriger si déjà connecté
function RedirectIfAuth({ children }) {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-center">
          <Loader />
          <p className="text-white mt-4">Chargement...</p>
        </div>
      </div>
    );
  }

  // Si déjà connecté, rediriger selon le rôle
  if (user) {
    const from = location.state?.from?.pathname || getDefaultRoute(user.role);
    return <Navigate to={from} replace />;
  }

  return children;
}

// Route par défaut selon le rôle
function getDefaultRoute(role) {
  switch (role) {
    case "admin": return "/admin/users";
    case "rh": return "/rh/employees";
    case "comptable": return "/invoices";
    default: return "/dashboard";
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Page d'accueil publique */}
        <Route path="/" element={<Home />} />
        
        {/* Login - accessible seulement si NON connecté */}
        <Route
          path="/login"
          element={
            <RedirectIfAuth>
              <Login />
            </RedirectIfAuth>
          }
        />
        
        {/* Routes protégées avec DashboardLayout */}
        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <DashboardLayout>
                <Dashboard />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/documents"
          element={
            <RequireAuth>
              <DashboardLayout>
                <Documents />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/invoices"
          element={
            <RequireAuth roles={["admin", "comptable"]}>
              <DashboardLayout>
                <Invoices />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/invoices/create"
          element={
            <RequireAuth roles={["admin", "comptable"]}>
              <DashboardLayout>
                <CreateInvoice />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/rh/employees"
          element={
            <RequireAuth roles={["admin", "rh"]}>
              <DashboardLayout>
                <Employees />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/rh/contracts"
          element={
            <RequireAuth roles={["admin", "rh"]}>
              <DashboardLayout>
                <Contracts />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/rh/payroll"
          element={
            <RequireAuth roles={["admin", "rh", "comptable"]}>
              <DashboardLayout>
                <Payroll />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/rh/attendance"
          element={
            <RequireAuth roles={["admin", "rh"]}>
              <DashboardLayout>
                <Attendance />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/stock"
          element={
            <RequireAuth>
              <DashboardLayout>
                <Stock />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/calendar"
          element={
            <RequireAuth>
              <DashboardLayout>
                <Calendar />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/chat"
          element={
            <RequireAuth>
              <DashboardLayout>
                <Chat />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/reports"
          element={
            <RequireAuth roles={["admin", "comptable"]}>
              <DashboardLayout>
                <Reports />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/admin/users"
          element={
            <RequireAuth roles={["admin"]}>
              <DashboardLayout>
                <Users />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/admin/settings"
          element={
            <RequireAuth roles={["admin"]}>
              <DashboardLayout>
                <Settings />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/admin/logs"
          element={
            <RequireAuth roles={["admin"]}>
              <DashboardLayout>
                <Logs />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <DashboardLayout>
                <Profile />
              </DashboardLayout>
            </RequireAuth>
          }
        />

        <Route
          path="/clients"
          element={
            <RequireAuth roles={["admin", "comptable"]}>
              <DashboardLayout>
                <Clients />
              </DashboardLayout>
            </RequireAuth>
          }
        />

        <Route
          path="/leaves"
          element={
            <RequireAuth>
              <DashboardLayout>
                <Leaves />
              </DashboardLayout>
            </RequireAuth>
          }
        />

        <Route
          path="/rh/leaves"
          element={
            <RequireAuth roles={["admin", "rh"]}>
              <DashboardLayout>
                <Leaves />
              </DashboardLayout>
            </RequireAuth>
          }
        />
        
        {/* Redirection par défaut */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}