// frontend/src/pages/admin/Logs.jsx
import { useState, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import API from "../../services/api";
import Modal from "../../components/ui/Modal";

// ============ CONSTANTES ============
const ACTION_TYPES = {
  "user.created": {
    label: "Création utilisateur",
    icon: "bi-person-plus-fill",
    color: "bg-green-100 text-green-700 border-green-200",
    dot: "bg-green-500",
    gradient: "from-green-500 to-emerald-600"
  },
  "user.updated": {
    label: "Modification utilisateur",
    icon: "bi-pencil-fill",
    color: "bg-amber-100 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    gradient: "from-amber-500 to-orange-600"
  },
  "user.deleted": {
    label: "Suppression utilisateur",
    icon: "bi-person-x-fill",
    color: "bg-red-100 text-red-700 border-red-200",
    dot: "bg-red-500",
    gradient: "from-red-500 to-rose-600"
  },
  "login": {
    label: "Connexion",
    icon: "bi-box-arrow-in-right",
    color: "bg-blue-100 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
    gradient: "from-blue-500 to-cyan-600"
  },
  "login.failed": {
    label: "Échec connexion",
    icon: "bi-shield-exclamation",
    color: "bg-orange-100 text-orange-700 border-orange-200",
    dot: "bg-orange-500",
    gradient: "from-orange-500 to-red-600"
  },
  "invoice.created": {
    label: "Création facture",
    icon: "bi-receipt",
    color: "bg-indigo-100 text-indigo-700 border-indigo-200",
    dot: "bg-indigo-500",
    gradient: "from-indigo-500 to-purple-600"
  },
  "document.uploaded": {
    label: "Upload document",
    icon: "bi-cloud-upload-fill",
    color: "bg-cyan-100 text-cyan-700 border-cyan-200",
    dot: "bg-cyan-500",
    gradient: "from-cyan-500 to-blue-600"
  },
  "settings.updated": {
    label: "Paramètres modifiés",
    icon: "bi-gear-fill",
    color: "bg-purple-100 text-purple-700 border-purple-200",
    dot: "bg-purple-500",
    gradient: "from-purple-500 to-violet-600"
  }
};

const DEFAULT_ACTION = {
  label: "Action système",
  icon: "bi-activity",
  color: "bg-gray-100 text-gray-700 border-gray-200",
  dot: "bg-gray-500",
  gradient: "from-gray-500 to-gray-600"
};

const PERIOD_PRESETS = [
  { label: "Aujourd'hui", days: 0 },
  { label: "7 derniers jours", days: 7 },
  { label: "30 derniers jours", days: 30 },
  { label: "Ce mois", days: "month" }
];

// ============ SOUS-COMPOSANTS ============

/**
 * Résumé statistique
 */
function LogsSummary({ logs, allLogs }) {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayCount = logs.filter(l => new Date(l.createdAt) >= todayStart).length;
  const errorCount = allLogs.filter(l => 
    l.action.includes("failed") || l.action.includes("error") || l.action.includes("deleted")
  ).length;
  const uniqueUsers = new Set(allLogs.map(l => l.userId)).size;
  const topAction = useMemo(() => {
    const counts = {};
    allLogs.forEach(l => { counts[l.action] = (counts[l.action] || 0) + 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted[0]?.[0] || "N/A";
  }, [allLogs]);

  const stats = [
    { label: "Total événements", value: allLogs.length, icon: "bi-journal-text", gradient: "from-indigo-500 to-blue-600" },
    { label: "Aujourd'hui", value: todayCount, icon: "bi-calendar-check", gradient: "from-green-500 to-emerald-600" },
    { label: "Utilisateurs uniques", value: uniqueUsers, icon: "bi-people", gradient: "from-purple-500 to-violet-600" },
    { label: "Action la + fréquente", value: ACTION_TYPES[topAction]?.label || topAction, icon: "bi-star", gradient: "from-amber-500 to-orange-600", isText: true },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, i) => (
        <div
          key={i}
          className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all group"
        >
          <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${stat.gradient} opacity-10 rounded-bl-full transition-transform group-hover:scale-150`}></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">{stat.label}</span>
              <i className={`bi ${stat.icon} text-xl text-gray-400`}></i>
            </div>
            <div className={`font-bold ${stat.isText ? "text-sm" : "text-3xl"}`}>
              {typeof stat.value === "string" ? stat.value.substring(0, 20) : stat.value}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Badge d'action
 */
function ActionBadge({ action }) {
  const config = ACTION_TYPES[action] || DEFAULT_ACTION;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${config.color}`}>
      <i className={`bi ${config.icon} text-xs`}></i>
      {config.label}
    </span>
  );
}

/**
 * Détail formaté
 */
function FormattedDetails({ details }) {
  if (!details) return <span className="text-gray-400 italic">-</span>;

  try {
    const parsed = typeof details === "string" ? JSON.parse(details) : details;
    
    // Afficher les champs clés
    const keys = Object.keys(parsed);
    if (keys.length === 0) return <span className="text-gray-400 italic">-</span>;

    return (
      <div className="space-y-1 text-xs">
        {keys.slice(0, 3).map(key => (
          <div key={key} className="flex gap-2">
            <span className="text-gray-400 font-medium">{key}:</span>
            <span className="text-gray-600 dark:text-gray-300 truncate max-w-[150px]">
              {typeof parsed[key] === "object" ? JSON.stringify(parsed[key]).substring(0, 40) : String(parsed[key]).substring(0, 40)}
            </span>
          </div>
        ))}
        {keys.length > 3 && (
          <span className="text-gray-400">+{keys.length - 3} autres</span>
        )}
      </div>
    );
  } catch {
    return <span className="text-xs text-gray-500">{String(details).substring(0, 60)}</span>;
  }
}

/**
 * Timeline d'une entrée
 */
function TimelineEntry({ log, isLast }) {
  const config = ACTION_TYPES[log.action] || DEFAULT_ACTION;

  return (
    <div className="flex gap-4 pb-4">
      {/* Ligne verticale */}
      <div className="relative flex flex-col items-center">
        <div className={`w-3 h-3 rounded-full ${config.dot} ring-4 ring-offset-2 ring-gray-50 dark:ring-gray-900 z-10`}></div>
        {!isLast && <div className="w-0.5 flex-1 bg-gray-200 dark:bg-gray-700 mt-2"></div>}
      </div>

      {/* Contenu */}
      <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <ActionBadge action={log.action} />
          </div>
          <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
            {new Date(log.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-xs text-gray-400">Utilisateur</span>
            <p className="font-medium">{log.userId || "Système"}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400">Adresse IP</span>
            <code className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">
              {log.details?.ip || "N/A"}
            </code>
          </div>
          <div className="col-span-2">
            <span className="text-xs text-gray-400">Détails</span>
            <FormattedDetails details={log.details} />
          </div>
        </div>

        <div className="mt-2 text-xs text-gray-400">
          {new Date(log.createdAt).toLocaleDateString("fr-FR", { 
            weekday: "long", day: "numeric", month: "long", year: "numeric" 
          })}
        </div>
      </div>
    </div>
  );
}

// ============ COMPOSANT PRINCIPAL ============

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [allLogs, setAllLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("timeline"); // "timeline" | "table"
  const [selectedLog, setSelectedLog] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({
    type: "",
    userId: "",
    startDate: "",
    endDate: "",
    period: "30"
  });

  // Appliquer le preset de période
  const applyPeriodPreset = (preset) => {
    const now = new Date();
    let start = new Date();

    if (preset.days === 0) {
      start.setHours(0, 0, 0, 0);
    } else if (preset.days === "month") {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      start.setDate(now.getDate() - preset.days);
    }

    setFilters({
      ...filters,
      startDate: start.toISOString().split("T")[0],
      endDate: now.toISOString().split("T")[0],
      period: String(preset.days)
    });
  };

  useEffect(() => {
    loadLogs();
  }, [filters, pagination.page]);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.type) params.append("type", filters.type);
      if (filters.userId) params.append("userId", filters.userId);
      if (filters.startDate) params.append("startDate", filters.startDate);
      if (filters.endDate) params.append("endDate", filters.endDate);
      params.append("page", pagination.page);
      params.append("limit", "50");

      const res = await API.get(`/admin/logs?${params.toString()}`);
      setLogs(res.data.logs || []);
      setPagination({
        page: res.data.page || 1,
        totalPages: res.data.totalPages || 1,
        total: res.data.total || 0
      });

      // Charger tous les logs pour les stats (sans pagination)
      if (pagination.page === 1) {
        const allParams = new URLSearchParams();
        if (filters.startDate) allParams.append("startDate", filters.startDate);
        if (filters.endDate) allParams.append("endDate", filters.endDate);
        allParams.append("limit", "1000");
        const allRes = await API.get(`/admin/logs?${allParams.toString()}`);
        setAllLogs(allRes.data.logs || []);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors du chargement des logs");
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    const csvContent = [
      ["Date", "Heure", "Action", "Utilisateur", "IP", "Détails"].join(","),
      ...logs.map(log => [
        new Date(log.createdAt).toLocaleDateString("fr-FR"),
        new Date(log.createdAt).toLocaleTimeString("fr-FR"),
        ACTION_TYPES[log.action]?.label || log.action,
        log.userId || "Système",
        log.details?.ip || "N/A",
        `"${JSON.stringify(log.details || {}).replace(/"/g, '""')}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `logs_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    toast.success("📥 Export CSV téléchargé");
  };

  return (
    <div className="p-6 animate-fade-in">
      {/* ============ EN-TÊTE ============ */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg">
              <i className="bi bi-journal-text text-2xl text-white"></i>
            </div>
            Logs d'activité
          </h1>
          <p className="text-gray-500 mt-2">
            {pagination.total} événement{pagination.total !== 1 ? "s" : ""} enregistré{pagination.total !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Toggle vue */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border flex">
            <button
              onClick={() => setViewMode("timeline")}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === "timeline" ? "bg-purple-500 text-white shadow" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <i className="bi bi-clock-history mr-1"></i> Timeline
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === "table" ? "bg-purple-500 text-white shadow" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <i className="bi bi-table mr-1"></i> Tableau
            </button>
          </div>

          <button onClick={exportCSV} className="btn btn-outline-success">
            <i className="bi bi-download mr-2"></i>
            Export CSV
          </button>
        </div>
      </div>

      {/* ============ RÉSUMÉ ============ */}
      <LogsSummary logs={logs} allLogs={allLogs} />

      {/* ============ FILTRES ============ */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6">
        {/* Périodes rapides */}
        <div className="flex gap-2 p-4 border-b border-gray-100 dark:border-gray-700 overflow-x-auto">
          {PERIOD_PRESETS.map(preset => (
            <button
              key={preset.days}
              onClick={() => applyPeriodPreset(preset)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                filters.period === String(preset.days)
                  ? "bg-purple-500 text-white shadow"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Filtres détaillés */}
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Type</label>
              <select
                className="form-select form-select-sm"
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              >
                <option value="">Tous les types</option>
                {Object.entries(ACTION_TYPES).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Utilisateur</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="ID utilisateur..."
                value={filters.userId}
                onChange={(e) => setFilters({ ...filters, userId: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Date début</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Date fin</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              />
            </div>
            <div className="flex items-end gap-2">
              <button onClick={loadLogs} className="btn btn-sm btn-primary flex-1">
                <i className="bi bi-funnel mr-1"></i> Filtrer
              </button>
              <button
                onClick={() => setFilters({ type: "", userId: "", startDate: "", endDate: "", period: "" })}
                className="btn btn-sm btn-outline-secondary"
                title="Réinitialiser"
              >
                <i className="bi bi-x-circle"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ============ CONTENU ============ */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="text-center">
            <div className="loader mb-4"></div>
            <p className="text-gray-500">Chargement des logs...</p>
          </div>
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <i className="bi bi-journal-x text-6xl text-gray-300 mb-4 block"></i>
          <h3 className="text-xl font-semibold mb-2">Aucun log trouvé</h3>
          <p className="text-gray-500">Essayez de modifier vos filtres</p>
        </div>
      ) : viewMode === "timeline" ? (
        /* ============ VUE TIMELINE ============ */
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <div className="space-y-0">
            {logs.map((log, index) => (
              <div key={log.id || index} onClick={() => { setSelectedLog(log); setShowDetailModal(true); }} className="cursor-pointer">
                <TimelineEntry log={log} isLast={index === logs.length - 1} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* ============ VUE TABLEAU ============ */
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-y-0">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50">
                  <th className="ps-4">Action</th>
                  <th>Utilisateur</th>
                  <th>Détails</th>
                  <th>IP</th>
                  <th className="pe-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                    onClick={() => { setSelectedLog(log); setShowDetailModal(true); }}
                  >
                    <td className="ps-4"><ActionBadge action={log.action} /></td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                          {(log.userId || "S")[0].toUpperCase()}
                        </div>
                        <span className="font-medium text-sm">{log.userId || "Système"}</span>
                      </div>
                    </td>
                    <td>
                      <FormattedDetails details={log.details} />
                    </td>
                    <td>
                      <code className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                        {log.details?.ip || "N/A"}
                      </code>
                    </td>
                    <td className="pe-4">
                      <div className="text-sm">
                        <div>{new Date(log.createdAt).toLocaleDateString("fr-FR")}</div>
                        <div className="text-xs text-gray-400">
                          {new Date(log.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============ PAGINATION ============ */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 px-2">
          <span className="text-sm text-gray-500">
            Page {pagination.page} sur {pagination.totalPages} • {pagination.total} résultats
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPagination(p => ({ ...p, page: Math.max(1, p.page - 1) }))}
              disabled={pagination.page === 1}
              className="btn btn-sm btn-outline-secondary"
            >
              <i className="bi bi-chevron-left"></i> Précédent
            </button>
            <button
              onClick={() => setPagination(p => ({ ...p, page: Math.min(p.totalPages, p.page + 1) }))}
              disabled={pagination.page === pagination.totalPages}
              className="btn btn-sm btn-outline-secondary"
            >
              Suivant <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>
      )}

      {/* ============ MODAL DÉTAIL ============ */}
      <Modal
        show={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title=""
        size="md"
      >
        {selectedLog && (
          <div className="space-y-6">
            <div className="text-center">
              <div className={`w-14 h-14 bg-gradient-to-br ${(ACTION_TYPES[selectedLog.action] || DEFAULT_ACTION).gradient} rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg`}>
                <i className={`bi ${(ACTION_TYPES[selectedLog.action] || DEFAULT_ACTION).icon} text-2xl text-white`}></i>
              </div>
              <h3 className="text-xl font-bold">{(ACTION_TYPES[selectedLog.action] || DEFAULT_ACTION).label}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {new Date(selectedLog.createdAt).toLocaleString("fr-FR", {
                  dateStyle: "full", timeStyle: "medium"
                })}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                <span className="text-xs text-gray-500 uppercase">Utilisateur</span>
                <p className="font-semibold mt-1">{selectedLog.userId || "Système"}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                <span className="text-xs text-gray-500 uppercase">Adresse IP</span>
                <p className="font-semibold mt-1">
                  <code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded text-xs">
                    {selectedLog.details?.ip || "N/A"}
                  </code>
                </p>
              </div>
              <div className="col-span-2 bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                <span className="text-xs text-gray-500 uppercase">Détails complets</span>
                <pre className="mt-2 text-xs overflow-x-auto whitespace-pre-wrap font-mono">
                  {JSON.stringify(selectedLog.details || {}, null, 2)}
                </pre>
              </div>
            </div>

            <div className="flex justify-end">
              <button onClick={() => setShowDetailModal(false)} className="btn btn-outline-secondary">
                Fermer
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}