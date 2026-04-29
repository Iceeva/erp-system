// frontend/src/pages/dashboard/Dashboard.jsx
import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import API from "../../services/api";
import { toast } from "react-toastify";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from "recharts";

// ============ CONSTANTES ============
const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4"];

const WELCOME_MESSAGES = [
  "Belle journée pour avancer ! ☀️",
  "Que la productivité soit avec vous ! 🚀",
  "Chaque jour est une opportunité ! 💪",
  "Prêt(e) à faire la différence ? ⭐",
  "Votre succès commence aujourd'hui ! 🎯"
];

const QUICK_STATS_TEMPLATE = [
  {
    key: "revenue",
    label: "Revenus totaux",
    icon: "bi-cash-stack",
    gradient: "from-emerald-500 to-teal-600",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    text: "text-emerald-600 dark:text-emerald-400",
    format: (v) => `${(v || 0).toLocaleString()} FCFA`,
    trend: "+12.5%",
    trendUp: true
  },
  {
    key: "pending",
    label: "Factures en attente",
    icon: "bi-hourglass-split",
    gradient: "from-amber-500 to-yellow-600",
    bg: "bg-amber-50 dark:bg-amber-900/20",
    text: "text-amber-600 dark:text-amber-400",
    format: (v) => v || 0,
    trend: "-3",
    trendUp: true
  },
  {
    key: "totalEmployees",
    label: "Employés actifs",
    icon: "bi-people-fill",
    gradient: "from-purple-500 to-violet-600",
    bg: "bg-purple-50 dark:bg-purple-900/20",
    text: "text-purple-600 dark:text-purple-400",
    format: (v) => v || 0,
    trend: "+2",
    trendUp: true
  },
  {
    key: "lowStock",
    label: "Alertes stock",
    icon: "bi-exclamation-triangle-fill",
    gradient: "from-red-500 to-rose-600",
    bg: "bg-red-50 dark:bg-red-900/20",
    text: "text-red-600 dark:text-red-400",
    format: (v) => v || 0,
    trend: "+5",
    trendUp: false
  }
];

const QUICK_ACTIONS = [
  { label: "Nouvelle facture", icon: "bi-receipt-cutoff", path: "/invoices/create", gradient: "from-blue-500 to-cyan-600", roles: ["admin", "comptable"] },
  { label: "Ajouter employé", icon: "bi-person-plus-fill", path: "/rh/employees", gradient: "from-purple-500 to-pink-600", roles: ["admin", "rh"] },
  { label: "Upload document", icon: "bi-cloud-upload-fill", path: "/documents", gradient: "from-green-500 to-emerald-600", roles: ["admin", "rh", "comptable", "employe"] },
  { label: "Voir planning", icon: "bi-calendar3", path: "/calendar", gradient: "from-orange-500 to-amber-600", roles: ["admin", "rh", "comptable", "employe"] },
  { label: "Gérer stock", icon: "bi-box-seam-fill", path: "/stock", gradient: "from-indigo-500 to-blue-600", roles: ["admin", "rh", "comptable", "employe"] },
  { label: "Messagerie", icon: "bi-chat-dots-fill", path: "/chat", gradient: "from-pink-500 to-rose-600", roles: ["admin", "rh", "comptable", "employe"] }
];

// ============ SOUS-COMPOSANTS ============

/**
 * Carte KPI
 */
function KpiCard({ label, value, icon, gradient, bg, text, trend, trendUp }) {
  return (
    <div className={`relative overflow-hidden ${bg} rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all group`}>
      {/* Fond animé */}
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${gradient} opacity-10 rounded-bl-full transition-transform group-hover:scale-150`}></div>
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium uppercase tracking-wider opacity-80">{label}</span>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg}`}>
            <i className={`bi ${icon} text-lg ${text}`}></i>
          </div>
        </div>
        
        <div className="flex items-end justify-between">
          <div>
            <div className={`text-2xl font-bold ${text}`}>{value}</div>
            {trend && (
              <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${trendUp ? "text-green-500" : "text-red-500"}`}>
                <i className={`bi bi-arrow-${trendUp ? "up" : "down"}-right`}></i>
                <span>{trend} ce mois</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Carte action rapide
 */
function QuickActionCard({ action }) {
  return (
    <Link
      to={action.path}
      className={`relative overflow-hidden bg-gradient-to-br ${action.gradient} text-white rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group cursor-pointer block`}
    >
      <div className="absolute top-0 right-0 w-16 h-16 bg-white opacity-10 rounded-bl-full transition-transform group-hover:scale-150"></div>
      <div className="relative z-10">
        <i className={`bi ${action.icon} text-3xl mb-3 block`}></i>
        <span className="font-semibold text-sm">{action.label}</span>
      </div>
    </Link>
  );
}

/**
 * Barre de bienvenue
 */
function WelcomeBanner({ user }) {
  const hour = new Date().getHours();
  let greeting = "Bonjour";
  if (hour < 12) greeting = "Bonjour";
  else if (hour < 18) greeting = "Bon après-midi";
  else greeting = "Bonsoir";

  const randomMessage = WELCOME_MESSAGES[Math.floor(Math.random() * WELCOME_MESSAGES.length)];

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-6 md:p-8 mb-8 shadow-xl">
      {/* Cercles décoratifs */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/4"></div>
      <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-white opacity-5 rounded-full translate-y-1/2"></div>
      
      <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
            {greeting}, <span className="text-yellow-300">{user.firstName}</span> 👋
          </h1>
          <p className="text-blue-100 text-sm md:text-base">{randomMessage}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 text-white text-sm">
            <i className="bi bi-calendar3 mr-2"></i>
            {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ COMPOSANT PRINCIPAL ============

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const res = await API.get("/analytics/dashboard");
      setStats(res.data);

      setRecentActivities([
        { id: 1, action: "Nouvelle facture créée", user: "Admin", time: "Il y a 5 min", icon: "bi-receipt", color: "text-blue-500", bg: "bg-blue-100 dark:bg-blue-900/30" },
        { id: 2, action: "Document uploadé", user: "Marie K.", time: "Il y a 15 min", icon: "bi-file-earmark-arrow-up", color: "text-green-500", bg: "bg-green-100 dark:bg-green-900/30" },
        { id: 3, action: "Employé ajouté", user: "RH", time: "Il y a 1 heure", icon: "bi-person-plus", color: "text-purple-500", bg: "bg-purple-100 dark:bg-purple-900/30" },
        { id: 4, action: "Stock modifié", user: "Jean T.", time: "Il y a 2 heures", icon: "bi-box-seam", color: "text-orange-500", bg: "bg-orange-100 dark:bg-orange-900/30" },
        { id: 5, action: "Contrat signé", user: "Alice D.", time: "Il y a 3 heures", icon: "bi-pen", color: "text-pink-500", bg: "bg-pink-100 dark:bg-pink-900/30" },
      ]);
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors du chargement du dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 text-lg">Chargement de votre tableau de bord...</p>
        </div>
      </div>
    );
  }

  // Données pour les graphiques
  const revenueData = [
    { month: "Jan", revenus: 1200000, depenses: 800000, profit: 400000 },
    { month: "Fév", revenus: 1500000, depenses: 900000, profit: 600000 },
    { month: "Mar", revenus: 1800000, depenses: 1000000, profit: 800000 },
    { month: "Avr", revenus: 1400000, depenses: 850000, profit: 550000 },
    { month: "Mai", revenus: 2000000, depenses: 1100000, profit: 900000 },
    { month: "Juin", revenus: 2200000, depenses: 1200000, profit: 1000000 },
  ];

  const departmentData = [
    { name: "Commercial", value: 35 },
    { name: "Marketing", value: 25 },
    { name: "IT", value: 20 },
    { name: "RH", value: 10 },
    { name: "Finance", value: 10 },
  ];

  const trendData = [
    { month: "Jan", value: 85 },
    { month: "Fév", value: 90 },
    { month: "Mar", value: 88 },
    { month: "Avr", value: 95 },
    { month: "Mai", value: 92 },
    { month: "Juin", value: 100 },
  ];

  const userQuickActions = QUICK_ACTIONS.filter(action => action.roles.includes(user.role));

  return (
    <div className="p-6 space-y-6 animate-fade-in max-w-[1600px] mx-auto">
      {/* ============ BANNIÈRE BIENVENUE ============ */}
      <WelcomeBanner user={user} />

      {/* ============ ACTIONS RAPIDES ============ */}
      <div>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <i className="bi bi-lightning-charge-fill text-yellow-500"></i>
          Actions rapides
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {userQuickActions.map((action, i) => (
            <QuickActionCard key={i} action={action} />
          ))}
        </div>
      </div>

      {/* ============ KPIs ============ */}
      <div>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <i className="bi bi-graph-up-arrow text-blue-500"></i>
          Indicateurs clés
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {QUICK_STATS_TEMPLATE.map((stat, i) => (
            <KpiCard
              key={i}
              label={stat.label}
              value={stat.format(stats?.[stat.key])}
              icon={stat.icon}
              gradient={stat.gradient}
              bg={stat.bg}
              text={stat.text}
              trend={stat.trend}
              trendUp={stat.trendUp}
            />
          ))}
        </div>
      </div>

      {/* ============ GRAPHIQUES ============ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenus vs Dépenses */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-graph-up text-blue-500"></i>
              </div>
              Revenus vs Dépenses
            </h3>
            <div className="flex gap-2">
              <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full">6 mois</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={revenueData} barGap={8}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
              <Tooltip 
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }}
                formatter={(value) => `${value.toLocaleString()} FCFA`}
              />
              <Legend />
              <Bar dataKey="revenus" name="Revenus" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              <Bar dataKey="depenses" name="Dépenses" fill="#ef4444" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tendance */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-activity text-purple-500"></i>
            </div>
            Tendance
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} domain={[80, 105]} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }} />
              <Area type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} fill="url(#colorValue)" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="text-center mt-2">
            <span className="text-sm text-green-500 font-medium">+15% de progression</span>
          </div>
        </div>
      </div>

      {/* ============ DEUXIÈME LIGNE ============ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Répartition départements */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-pie-chart text-purple-500"></i>
            </div>
            Répartition par département
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={departmentData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                dataKey="value"
              >
                {departmentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {departmentData.map((dept, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }}></span>
                <span className="text-gray-500">{dept.name}</span>
                <span className="font-medium ml-auto">{dept.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Activités récentes */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-activity text-green-500"></i>
              </div>
              Activités récentes
            </h3>
            <button className="text-sm text-blue-500 hover:underline">Voir tout</button>
          </div>
          <div className="space-y-1">
            {recentActivities.map((activity, index) => (
              <div
                key={activity.id}
                className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors group"
              >
                <div className={`w-10 h-10 rounded-xl ${activity.bg} flex items-center justify-center ${activity.color} group-hover:scale-110 transition-transform`}>
                  <i className={`bi ${activity.icon} text-lg`}></i>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{activity.action}</p>
                  <p className="text-xs text-gray-500">par {activity.user}</p>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">{activity.time}</span>
                {index < recentActivities.length - 1 && (
                  <div className="hidden group-hover:block">
                    <i className="bi bi-chevron-right text-gray-300"></i>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}