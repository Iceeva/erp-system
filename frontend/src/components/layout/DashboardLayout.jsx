import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { ThemeContext } from "../../context/ThemeContext";
import Logo from "../ui/Logo";
import { resolveAssetUrl } from "../../utils/resolveAssetUrl";

export default function DashboardLayout({ children }) {
  const { user, logout } = useContext(AuthContext);
  const { dark, toggleTheme } = useContext(ThemeContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { label: "Dashboard", icon: "bi-speedometer2", path: "/dashboard", roles: ["admin", "rh", "comptable", "employe"] },
    { label: "Documents", icon: "bi-folder", path: "/documents", roles: ["admin", "rh", "comptable", "employe"] },
    { label: "Facturation", icon: "bi-receipt", path: "/invoices", roles: ["admin", "comptable"] },
    { label: "Clients", icon: "bi-person-vcard", path: "/clients", roles: ["admin", "comptable"] },
    {
      label: "RH", icon: "bi-people", path: "/rh/employees", roles: ["admin", "rh"],
      submenu: [
        { label: "Employés", path: "/rh/employees", icon: "bi-person-lines-fill" },
        { label: "Contrats", path: "/rh/contracts", icon: "bi-file-earmark-text" },
        { label: "Paie", path: "/rh/payroll", icon: "bi-cash" },
        { label: "Présences", path: "/rh/attendance", icon: "bi-calendar-check" },
        { label: "Congés", path: "/rh/leaves", icon: "bi-airplane" },
      ],
    },
    { label: "Congés", icon: "bi-airplane", path: "/leaves", roles: ["employe"] },
    { label: "Stock", icon: "bi-box-seam", path: "/stock", roles: ["admin", "rh", "comptable", "employe"] },
    { label: "Calendrier", icon: "bi-calendar3", path: "/calendar", roles: ["admin", "rh", "comptable", "employe"] },
    { label: "Messagerie", icon: "bi-chat-dots", path: "/chat", roles: ["admin", "rh", "comptable", "employe"] },
    { label: "Rapports", icon: "bi-graph-up", path: "/reports", roles: ["admin", "comptable"] },
    {
      label: "Administration", icon: "bi-shield-lock", path: "/admin/users", roles: ["admin"],
      submenu: [
        { label: "Utilisateurs", path: "/admin/users", icon: "bi-people-fill" },
        { label: "Paramètres", path: "/admin/settings", icon: "bi-gear" },
        { label: "Logs", path: "/admin/logs", icon: "bi-journal-text" },
      ],
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + "/");

  const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`;

  const NavLink = ({ item, sub = false }) => (
    <Link
      to={item.path}
      onClick={() => setMobileMenuOpen(false)}
      className={`relative flex items-center gap-3 ${sub ? "px-4 py-2 mb-1 text-sm ml-4" : "px-4 py-2.5 mx-2"} rounded-lg transition-colors ${
        isActive(item.path)
          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium"
          : "text-gray-300/80 hover:bg-white/5 hover:text-white"
      }`}
    >
      {isActive(item.path) && (
        <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-amber-500" />
      )}
      <i className={`bi ${item.icon} text-lg`}></i>
      {(sidebarOpen || sub) && <span>{item.label}</span>}
    </Link>
  );

  return (
    <div className="flex h-screen bg-paper dark:bg-[#0b0f17]">
      {/* Sidebar Desktop */}
      <aside
        className={`${sidebarOpen ? "w-64" : "w-20"} bg-ink border-r border-white/5 transition-all duration-300 hidden lg:flex lg:flex-col`}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/5 shrink-0">
          {sidebarOpen && (
            <Link to="/dashboard" className="min-w-0">
              <Logo size={32} showText textClassName="text-white text-base" />
            </Link>
          )}
          {!sidebarOpen && (
            <Link to="/dashboard" className="mx-auto">
              <Logo size={32} showText={false} />
            </Link>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-gray-400 hover:text-white p-1"
            aria-label="Réduire/agrandir le menu"
          >
            <i className={`bi bi-chevron-${sidebarOpen ? "left" : "right"}`}></i>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 space-y-1">
          {menuItems.map((item) => {
            if (!item.roles.includes(user.role)) return null;
            return (
              <div key={item.path}>
                <NavLink item={item} />
                {item.submenu && sidebarOpen && (
                  <div className="mt-1 space-y-1">
                    {item.submenu.map((sub) => (
                      <NavLink key={sub.path} item={sub} sub />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-white/5 p-4 shrink-0">
          <div className="flex items-center gap-3">
            {user.avatar ? (
              <img
                src={resolveAssetUrl(user.avatar)}
                alt=""
                className="w-10 h-10 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold shrink-0" style={{ background: "linear-gradient(135deg, #e8a33d, #147d74)" }}>
                {initials}
              </div>
            )}
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate text-white text-sm">{user.firstName} {user.lastName}</div>
                <div className="text-xs text-gray-400 truncate capitalize">{user.role}</div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 sm:px-6 shrink-0">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-gray-600 dark:text-gray-300 p-2 -ml-2"
            aria-label="Ouvrir le menu"
          >
            <i className="bi bi-list text-2xl"></i>
          </button>

          <div className="flex items-center gap-2 sm:gap-4 ml-auto">
            <Link to="/notifications" className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300">
              <i className="bi bi-bell text-xl"></i>
            </Link>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300"
              aria-label="Changer de thème"
            >
              <i className={`bi ${dark ? "bi-sun" : "bi-moon"} text-xl`}></i>
            </button>

            <Link to="/profile" className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300">
              <i className="bi bi-person-circle text-xl"></i>
            </Link>

            <button onClick={handleLogout} className="p-2 rounded-lg text-danger hover:bg-red-50 dark:hover:bg-red-900/20">
              <i className="bi bi-box-arrow-right text-xl"></i>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-paper dark:bg-[#0b0f17]">
          {children}
        </main>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-72 bg-ink shadow-xl flex flex-col">
            <div className="h-16 flex items-center justify-between px-4 border-b border-white/5 shrink-0">
              <Logo size={32} textClassName="text-white text-base" />
              <button onClick={() => setMobileMenuOpen(false)} className="text-gray-400 hover:text-white p-1">
                <i className="bi bi-x-lg text-xl"></i>
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-4 space-y-1">
              {menuItems.map((item) => {
                if (!item.roles.includes(user.role)) return null;
                return (
                  <div key={item.path}>
                    <NavLink item={item} />
                    {item.submenu && (
                      <div className="mt-1 space-y-1">
                        {item.submenu.map((sub) => (
                          <NavLink key={sub.path} item={sub} sub />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
