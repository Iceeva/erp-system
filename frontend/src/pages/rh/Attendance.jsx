import { useState, useEffect, useContext, useCallback } from "react";
import { toast } from "react-toastify";
import API from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import Modal from "../../components/ui/Modal";

// ============ CONSTANTES ============
const STATUS_CONFIG = {
  present: { label: "Présent", color: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800", dot: "bg-green-500", icon: "bi-person-check-fill", gradient: "from-green-500 to-emerald-600" },
  absent: { label: "Absent", color: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800", dot: "bg-red-500", icon: "bi-person-x-fill", gradient: "from-red-500 to-rose-600" },
  late: { label: "En retard", color: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800", dot: "bg-orange-500", icon: "bi-exclamation-triangle-fill", gradient: "from-orange-500 to-amber-600" },
  left: { label: "Parti", color: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800", dot: "bg-blue-500", icon: "bi-box-arrow-right", gradient: "from-blue-500 to-cyan-600" },
  early: { label: "Départ anticipé", color: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800", dot: "bg-yellow-500", icon: "bi-clock-history", gradient: "from-yellow-500 to-orange-600" }
};

// ============ SOUS-COMPOSANTS ============

function AttendanceSummary({ attendance }) {
  const present = attendance.filter(a => a.checkIn && !a.checkOut).length;
  const absent = attendance.filter(a => !a.checkIn).length;
  const left = attendance.filter(a => a.checkOut).length;
  const late = attendance.filter(a => { if (!a.checkIn) return false; return new Date(a.checkIn).getHours() >= 9; }).length;

  const stats = [
    { label: "Présents", value: present, icon: "bi-person-check-fill", gradient: "from-green-500 to-emerald-600", bg: "bg-green-50 dark:bg-green-900/20", text: "text-green-600 dark:text-green-400" },
    { label: "Absents", value: absent, icon: "bi-person-x-fill", gradient: "from-red-500 to-rose-600", bg: "bg-red-50 dark:bg-red-900/20", text: "text-red-600 dark:text-red-400" },
    { label: "Partis", value: left, icon: "bi-box-arrow-right", gradient: "from-blue-500 to-cyan-600", bg: "bg-blue-50 dark:bg-blue-900/20", text: "text-blue-600 dark:text-blue-400" },
    { label: "En retard", value: late, icon: "bi-exclamation-triangle-fill", gradient: "from-orange-500 to-amber-600", bg: "bg-orange-50 dark:bg-orange-900/20", text: "text-orange-600 dark:text-orange-400" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, i) => (
        <div key={i} className={`relative overflow-hidden ${stat.bg} rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all group`}>
          <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${stat.gradient} opacity-10 rounded-bl-full transition-transform group-hover:scale-150`}></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium opacity-80">{stat.label}</span>
              <i className={`bi ${stat.icon} text-2xl ${stat.text}`}></i>
            </div>
            <div className={`text-3xl font-bold ${stat.text}`}>{stat.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.absent;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${config.color}`}>
      <span className={`w-2 h-2 rounded-full ${config.dot} ${status === "present" ? "animate-pulse" : ""}`}></span>
      <i className={`bi ${config.icon} text-xs`}></i>
      {config.label}
    </span>
  );
}

function AttendanceCard({ record }) {
  let status = "absent";
  if (!record.checkIn) status = "absent";
  else if (record.checkIn && !record.checkOut) {
    status = new Date(record.checkIn).getHours() >= 9 ? "late" : "present";
  } else if (record.checkOut) {
    const hours = (new Date(record.checkOut) - new Date(record.checkIn)) / 3600000;
    status = hours < 4 ? "early" : "left";
  }

  const config = STATUS_CONFIG[status];
  const initials = record.employeeName?.[0] || "?";

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 bg-gradient-to-br ${config.gradient} rounded-xl flex items-center justify-center text-white font-bold shadow-lg text-xl`}>{initials}</div>
          <div>
            <h3 className="text-lg font-semibold">{record.employeeName || "Inconnu"}</h3>
            <p className="text-sm text-gray-500">{record.position || "Employé"}</p>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4">
        <div>
          <span className="text-xs text-gray-400 uppercase">Arrivée</span>
          <p className="font-medium">{record.checkIn ? new Date(record.checkIn).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "--:--"}</p>
        </div>
        <div>
          <span className="text-xs text-gray-400 uppercase">Départ</span>
          <p className="font-medium">{record.checkOut ? new Date(record.checkOut).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "--:--"}</p>
        </div>
        <div className="col-span-2">
          <span className="text-xs text-gray-400 uppercase">Durée</span>
          <p className="font-semibold text-indigo-600">
            {record.checkIn && record.checkOut ? `${((new Date(record.checkOut) - new Date(record.checkIn)) / 3600000).toFixed(1)}h` : "-"}
          </p>
        </div>
      </div>
    </div>
  );
}

// ============ COMPOSANT PRINCIPAL ============

export default function Attendance() {
  const { user } = useContext(AuthContext);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState("day");
  const [viewMode, setViewMode] = useState("grid");
  const [checkedIn, setCheckedIn] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const date = currentDate.toISOString().split("T")[0];
      const res = await API.get(`/rh/attendance?date=${date}&view=${view}`);
      setAttendance(res.data);
      if (user.role === "employe") {
        const today = res.data.find(a => a.employeeId === user.id && new Date(a.checkIn).toDateString() === new Date().toDateString());
        setCheckedIn(!!today?.checkIn && !today?.checkOut);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur chargement présences");
    } finally {
      setLoading(false);
    }
  }, [currentDate, view]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCheckIn = async () => {
    try {
      await API.post("/rh/attendance/checkin", { employeeId: user.id, timestamp: new Date().toISOString() });
      toast.success("✅ Pointage d'entrée enregistré !");
      setCheckedIn(true);
      loadData();
    } catch (err) { toast.error("Erreur pointage"); }
  };

  const handleCheckOut = async () => {
    try {
      await API.post("/rh/attendance/checkout", { employeeId: user.id, timestamp: new Date().toISOString() });
      toast.success("👋 Pointage de sortie enregistré !");
      setCheckedIn(false);
      loadData();
    } catch (err) { toast.error("Erreur pointage"); }
  };

  const navigateDay = (dir) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + dir);
    setCurrentDate(d);
  };

  const today = () => setCurrentDate(new Date());

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
              <i className="bi bi-calendar-check text-2xl text-white"></i>
            </div>
            Pointage & Présences
          </h1>
          <p className="text-gray-500 mt-2">Suivi quotidien des présences</p>
        </div>
        {user.role === "employe" && (
          <div className="flex gap-3">
            {!checkedIn ? (
              <button onClick={handleCheckIn} className="btn btn-success btn-lg shadow-lg"><i className="bi bi-box-arrow-in-right mr-2"></i> Pointer l'entrée</button>
            ) : (
              <button onClick={handleCheckOut} className="btn btn-danger btn-lg shadow-lg"><i className="bi bi-box-arrow-right mr-2"></i> Pointer la sortie</button>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border mb-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigateDay(-1)} className="btn btn-outline-secondary"><i className="bi bi-chevron-left"></i></button>
            <h2 className="text-xl font-semibold min-w-[220px] text-center capitalize">
              {currentDate.toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </h2>
            <button onClick={() => navigateDay(1)} className="btn btn-outline-secondary"><i className="bi bi-chevron-right"></i></button>
            <button onClick={today} className="btn btn-outline-primary btn-sm">Aujourd'hui</button>
          </div>
          <div className="flex gap-2">
            {["day", "week", "month"].map(v => (
              <button key={v} onClick={() => setView(v)} className={`btn btn-sm ${view === v ? "btn-primary" : "btn-outline-secondary"}`}>
                {v === "day" ? "Jour" : v === "week" ? "Semaine" : "Mois"}
              </button>
            ))}
            <div className="border-l mx-2"></div>
            <button onClick={() => setViewMode("grid")} className={`btn btn-sm ${viewMode === "grid" ? "btn-primary" : "btn-outline-secondary"}`}>
              <i className="bi bi-grid-3x3-gap-fill mr-1"></i> Cartes
            </button>
            <button onClick={() => setViewMode("table")} className={`btn btn-sm ${viewMode === "table" ? "btn-primary" : "btn-outline-secondary"}`}>
              <i className="bi bi-table mr-1"></i> Tableau
            </button>
          </div>
        </div>
      </div>

      <AttendanceSummary attendance={attendance} />

      {loading ? (
        <div className="flex justify-center py-20"><div className="loader"></div></div>
      ) : attendance.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border">
          <i className="bi bi-calendar-x text-6xl text-gray-300 mb-4 block"></i>
          <h3 className="text-xl font-semibold mb-2">Aucune donnée</h3>
          <p className="text-gray-500">Aucun pointage pour cette période</p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {attendance.map(record => <AttendanceCard key={record.id} record={record} />)}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border overflow-hidden">
          <table className="w-full border-separate border-spacing-y-2">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr><th className="ps-4">Employé</th><th className="pe-10">Arrivée</th><th className="pe-10">Départ</th><th className="pe-10">Durée</th><th className="pe-10">Statut</th></tr>
            </thead>
            <tbody>
              {attendance.map(record => {
                let status = "absent";
                if (!record.checkIn) status = "absent";
                else if (record.checkIn && !record.checkOut) status = new Date(record.checkIn).getHours() >= 9 ? "late" : "present";
                else if (record.checkOut) { const hours = (new Date(record.checkOut) - new Date(record.checkIn)) / 3600000; status = hours < 4 ? "early" : "left"; }
                const initials = record.employeeName?.[0] || "?";
                return (
                  <tr key={record.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 bg-gradient-to-br ${STATUS_CONFIG[status].gradient} rounded-lg flex items-center justify-center text-white font-bold text-xs`}>{initials}</div>
                        <span className="font-medium">{record.employeeName || "Inconnu"}</span>
                      </div>
                    </td>
                    <td>{record.checkIn ? new Date(record.checkIn).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "--:--"}</td>
                    <td>{record.checkOut ? new Date(record.checkOut).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "--:--"}</td>
                    <td className="font-medium">{record.checkIn && record.checkOut ? `${((new Date(record.checkOut) - new Date(record.checkIn)) / 3600000).toFixed(1)}h` : "-"}</td>
                    <td><StatusBadge status={status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}