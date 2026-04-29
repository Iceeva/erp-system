import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { ThemeContext } from "../../context/ThemeContext";
import NotificationContext from "../../context/NotificationContext";

export default function DashboardLayout({ children }) {
  const { user, logout } = useContext(AuthContext);
  const { dark, toggleTheme } = useContext(ThemeContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const menuItems = [
    {
      label: "Dashboard",
      icon: "bi-speedometer2",
      path: "/dashboard",
      roles: ["admin", "rh", "comptable", "employe"]
    },
    {
      label: "Documents",
      icon: "bi-folder",
      path: "/documents",
      roles: ["admin", "rh", "comptable", "employe"]
    },
    {
      label: "Facturation",
      icon: "bi-receipt",
      path: "/invoices",
      roles: ["admin", "comptable"]
    },
    {
      label: "RH",
      icon: "bi-people",
      path: "/rh/employees",
      roles: ["admin", "rh"],
      submenu: [
        { label: "Employés", path: "/rh/employees", icon: "bi-person-lines-fill" },
        { label: "Contrats", path: "/rh/contracts", icon: "bi-file-earmark-text" },
        { label: "Paie", path: "/rh/payroll", icon: "bi-cash" },
        { label: "Présences", path: "/rh/attendance", icon: "bi-calendar-check" }
      ]
    },
    {
      label: "Stock",
      icon: "bi-box-seam",
      path: "/stock",
      roles: ["admin", "rh", "comptable", "employe"]
    },
    {
      label: "Calendrier",
      icon: "bi-calendar3",
      path: "/calendar",
      roles: ["admin", "rh", "comptable", "employe"]
    },
    {
      label: "Messagerie",
      icon: "bi-chat-dots",
      path: "/chat",
      roles: ["admin", "rh", "comptable", "employe"]
    },
    {
      label: "Rapports",
      icon: "bi-graph-up",
      path: "/reports",
      roles: ["admin", "comptable"]
    },
    {
      label: "Administration",
      icon: "bi-shield-lock",
      path: "/admin/users",
      roles: ["admin"],
      submenu: [
        { label: "Utilisateurs", path: "/admin/users", icon: "bi-people-fill" },
        { label: "Paramètres", path: "/admin/settings", icon: "bi-gear" },
        { label: "Logs", path: "/admin/logs", icon: "bi-journal-text" }
      ]
    }
  ];
  
  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  
  const isActive = (path) => location.pathname === path;
  
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar Desktop */}
      <aside className={`${
        sidebarOpen ? "w-64" : "w-20"
      } bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 hidden lg:block`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center justify-between px-4 border-b">
            {sidebarOpen && (
              <Link to="/dashboard" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <i className="bi bi-shield-fill text-white text-sm"></i>
                </div>
                <span className="font-bold text-lg">ERP Pro</span>
              </Link>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="btn btn-sm btn-ghost"
            >
              <i className={`bi bi-chevron-${sidebarOpen ? "left" : "right"}`}></i>
            </button>
          </div>
          
          {/* Menu */}
          <nav className="flex-1 overflow-y-auto py-4">
            {menuItems.map((item) => {
              if (!item.roles.includes(user.role)) return null;
              
              return (
                <div key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 mx-2 rounded-lg transition-colors ${
                      isActive(item.path)
                        ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    <i className={`bi ${item.icon} text-lg`}></i>
                    {sidebarOpen && <span>{item.label}</span>}
                  </Link>
                  
                  {/* Submenu */}
                  {item.submenu && sidebarOpen && (
                    <div className="ml-4">
                      {item.submenu.map((sub) => (
                        <Link
                          key={sub.path}
                          to={sub.path}
                          className={`flex items-center gap-3 px-4 py-2 mb-1 rounded-lg text-sm transition-colors ${
                            isActive(sub.path)
                              ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600"
                              : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                          }`}
                        >
                          <i className={`bi ${sub.icon}`}></i>
                          <span>{sub.label}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
          
          {/* User */}
          <div className="border-t p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold">
                {user.firstName[0]}{user.lastName[0]}
              </div>
              {sidebarOpen && (
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{user.firstName} {user.lastName}</div>
                  <div className="text-xs text-gray-500 truncate">{user.role}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-gray-800 border-b flex items-center justify-between px-6">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden btn btn-ghost"
          >
            <i className="bi bi-list text-2xl"></i>
          </button>
          
          <div className="flex items-center gap-4 ml-auto">
            {/* Notifications */}
            <button className="btn btn-ghost relative">
              <i className="bi bi-bell text-xl"></i>
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            
            {/* Thème */}
            <button onClick={toggleTheme} className="btn btn-ghost">
              <i className={`bi ${dark ? "bi-sun" : "bi-moon"} text-xl`}></i>
            </button>
            
            {/* Profile */}
            <Link to="/profile" className="btn btn-ghost">
              <i className="bi bi-person-circle text-xl"></i>
            </Link>
            
            {/* Logout */}
            <button onClick={handleLogout} className="btn btn-ghost text-red-500">
              <i className="bi bi-box-arrow-right text-xl"></i>
            </button>
          </div>
        </header>
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
          {children}
        </main>
      </div>
      
      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-800 shadow-xl">
            {/* Mobile menu content (similaire à la sidebar) */}
          </div>
        </div>
      )}
    </div>
  );
}