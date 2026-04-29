import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import API from "../../services/api";
import Modal from "../../components/ui/Modal";
import * as XLSX from "xlsx";

// ============ SOUS-COMPOSANTS ============

function PayrollSummary({ stats }) {
  const items = [
    { label: "Employés", value: stats.totalEmployees || 0, icon: "bi-people-fill", gradient: "from-blue-500 to-cyan-600", bg: "bg-blue-50 dark:bg-blue-900/20", text: "text-blue-600 dark:text-blue-400" },
    { label: "Masse brute", value: `${(stats.totalGross || 0).toLocaleString()} FCFA`, icon: "bi-cash-stack", gradient: "from-green-500 to-emerald-600", bg: "bg-green-50 dark:bg-green-900/20", text: "text-green-600 dark:text-green-400", isCurrency: true },
    { label: "Déductions", value: `${(stats.totalDeductions || 0).toLocaleString()} FCFA`, icon: "bi-dash-circle", gradient: "from-red-500 to-rose-600", bg: "bg-red-50 dark:bg-red-900/20", text: "text-red-600 dark:text-red-400", isCurrency: true },
    { label: "Net à payer", value: `${(stats.totalNet || 0).toLocaleString()} FCFA`, icon: "bi-wallet2", gradient: "from-purple-500 to-violet-600", bg: "bg-purple-50 dark:bg-purple-900/20", text: "text-purple-600 dark:text-purple-400", isCurrency: true },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {items.map((item, i) => (
        <div key={i} className={`relative overflow-hidden ${item.bg} rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all group`}>
          <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${item.gradient} opacity-10 rounded-bl-full transition-transform group-hover:scale-150`}></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium opacity-80">{item.label}</span>
              <i className={`bi ${item.icon} text-2xl ${item.text}`}></i>
            </div>
            <div className={`font-bold ${item.isCurrency ? "text-lg" : "text-3xl"} ${item.text}`}>{item.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function PayrollCard({ payroll, onView }) {
  const initials = payroll.employeeName?.split(" ").map(n => n[0]).join("")?.toUpperCase()?.slice(0, 2) || "??";

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all group hover:-translate-y-1 cursor-pointer" onClick={() => onView(payroll)}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg">{initials}</div>
          <div>
            <h3 className="text-lg font-semibold">{payroll.employeeName}</h3>
            <p className="text-sm text-gray-500">{payroll.position}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${payroll.status === "payé" ? "bg-green-100 text-green-700 border border-green-200" : "bg-yellow-100 text-yellow-700 border border-yellow-200"}`}>
          <i className={`bi bi-${payroll.status === "payé" ? "check-circle" : "clock"} mr-1`}></i>
          {payroll.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm mb-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4">
        <div>
          <span className="text-xs text-gray-400 uppercase">Brut</span>
          <p className="font-medium">{payroll.baseSalary?.toLocaleString()} FCFA</p>
        </div>
        <div>
          <span className="text-xs text-gray-400 uppercase">Déductions</span>
          <p className="font-medium text-red-500">-{payroll.deductions?.toLocaleString()} FCFA</p>
        </div>
        <div className="col-span-2">
          <span className="text-xs text-gray-400 uppercase">Net à payer</span>
          <p className="font-bold text-lg text-green-600">{payroll.netSalary?.toLocaleString()} FCFA</p>
        </div>
      </div>

      <div className="text-xs text-gray-400 flex justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
        <span>Période : {payroll.period}</span>
        <button className="text-blue-500 hover:underline">Voir détails</button>
      </div>
    </div>
  );
}

// ============ COMPOSANT PRINCIPAL ============

export default function Payroll() {
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7));
  const [stats, setStats] = useState({});

  const loadPayroll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get(`/rh/payroll?period=${period}`);
      setPayrolls(res.data.payrolls || []);
      setStats(res.data.stats || {});
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur chargement paie");
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { loadPayroll(); }, [loadPayroll]);

  const handleGenerate = async () => {
    try {
      await API.post("/rh/payroll/generate", { period });
      toast.success("✅ Fiches de paie générées");
      loadPayroll();
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur génération");
    }
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(payrolls.map(p => ({
      "Employé": p.employeeName, "Brut": p.baseSalary, "Déductions": p.deductions, "Net": p.netSalary, "Période": p.period, "Statut": p.status
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Paie");
    XLSX.writeFile(wb, `paie_${period}.xlsx`);
    toast.success("📥 Export téléchargé");
  };

  const months = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(new Date().getFullYear(), i, 1);
    months.push(d.toISOString().slice(0, 7));
  }

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
              <i className="bi bi-cash-stack text-2xl text-white"></i>
            </div>
            Fiches de Paie
          </h1>
          <p className="text-gray-500 mt-2">{payrolls.length} fiche{payrolls.length !== 1 ? "s" : ""}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border flex">
            <button onClick={() => setViewMode("grid")} className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === "grid" ? "bg-green-500 text-white shadow" : "text-gray-500"}`}>
              <i className="bi bi-grid-3x3-gap-fill mr-1"></i> Cartes
            </button>
            <button onClick={() => setViewMode("table")} className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === "table" ? "bg-green-500 text-white shadow" : "text-gray-500"}`}>
              <i className="bi bi-table mr-1"></i> Tableau
            </button>
          </div>
          <button onClick={exportExcel} className="btn btn-outline-success"><i className="bi bi-download mr-1"></i> Export</button>
          <button onClick={handleGenerate} className="btn btn-primary shadow-lg"><i className="bi bi-gear mr-2"></i> Générer la paie</button>
        </div>
      </div>

      <PayrollSummary stats={stats} />

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border mb-6">
        <div className="flex items-center gap-4">
          <label className="form-label mb-0 font-medium">Période :</label>
          <select className="form-select w-auto" value={period} onChange={(e) => setPeriod(e.target.value)}>
            {months.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <button onClick={loadPayroll} className="btn btn-outline-secondary"><i className="bi bi-arrow-clockwise mr-2"></i> Actualiser</button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="loader"></div></div>
      ) : payrolls.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border">
          <i className="bi bi-cash-x text-6xl text-gray-300 mb-4 block"></i>
          <h3 className="text-xl font-semibold mb-2">Aucune fiche de paie</h3>
          <p className="text-gray-500 mb-4">Générez les fiches pour cette période</p>
          <button onClick={handleGenerate} className="btn btn-primary"><i className="bi bi-gear mr-2"></i> Générer la paie</button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {payrolls.map(p => <PayrollCard key={p.id} payroll={p} onView={(p) => { setSelectedPayroll(p); setShowModal(true); }} />)}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border overflow-hidden">
          <table className="table table-hover mb-0">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr><th>Employé</th><th>Brut</th><th>Déductions</th><th>Net</th><th>Période</th><th>Statut</th><th className="pe-4">Actions</th></tr>
            </thead>
            <tbody>
              {payrolls.map(p => {
                const initials = p.employeeName?.split(" ").map(n => n[0]).join("")?.toUpperCase()?.slice(0, 2) || "??";
                return (
                  <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer" onClick={() => { setSelectedPayroll(p); setShowModal(true); }}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">{initials}</div>
                        <div><div className="font-medium">{p.employeeName}</div></div>
                      </div>
                    </td>
                    <td>{p.baseSalary?.toLocaleString()} FCFA</td>
                    <td className="text-red-500">-{p.deductions?.toLocaleString()} FCFA</td>
                    <td className="font-bold text-green-600">{p.netSalary?.toLocaleString()} FCFA</td>
                    <td>{p.period}</td>
                    <td><span className={`badge ${p.status === "payé" ? "bg-success" : "bg-warning"}`}>{p.status}</span></td>
                    <td className="pe-4" onClick={e => e.stopPropagation()}>
                      <button onClick={() => { setSelectedPayroll(p); setShowModal(true); }} className="btn btn-sm btn-outline-secondary"><i className="bi bi-eye"></i></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal show={showModal} onClose={() => setShowModal(false)} title="Fiche de paie détaillée" size="lg">
        {selectedPayroll && (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6 grid grid-cols-2 gap-4">
              <div><h3 className="font-semibold mb-2">Employé</h3><p><strong>{selectedPayroll.employeeName}</strong></p><p>{selectedPayroll.position}</p><p>Période : {selectedPayroll.period}</p></div>
              <div><h3 className="font-semibold mb-2">Entreprise</h3><p><strong>ERP Pro</strong></p><p>Cotonou, Bénin</p></div>
            </div>
            <table className="table">
              <thead><tr><th>Rubrique</th><th className="text-end">Montant</th></tr></thead>
              <tbody>
                <tr><td>Salaire de base</td><td className="text-end">{selectedPayroll.baseSalary?.toLocaleString()} FCFA</td></tr>
                <tr><td>Heures sup.</td><td className="text-end">{selectedPayroll.overtime?.toLocaleString() || "0"} FCFA</td></tr>
                <tr><td>Prime</td><td className="text-end">{selectedPayroll.bonus?.toLocaleString() || "0"} FCFA</td></tr>
                <tr className="border-t"><td><strong>Brut</strong></td><td className="text-end"><strong>{selectedPayroll.baseSalary?.toLocaleString()} FCFA</strong></td></tr>
                <tr><td>Cotisations (5%)</td><td className="text-end text-red-500">-{((selectedPayroll.baseSalary || 0) * 0.05).toLocaleString()} FCFA</td></tr>
                <tr><td>Impôts (10%)</td><td className="text-end text-red-500">-{((selectedPayroll.baseSalary || 0) * 0.10).toLocaleString()} FCFA</td></tr>
                <tr className="border-t bg-green-50 dark:bg-green-900/20"><td><strong className="text-green-700">Net à payer</strong></td><td className="text-end"><strong className="text-green-700 text-lg">{selectedPayroll.netSalary?.toLocaleString()} FCFA</strong></td></tr>
              </tbody>
            </table>
          </div>
        )}
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={() => setShowModal(false)} className="btn btn-outline-secondary">Fermer</button>
          <button onClick={() => toast.info("📥 PDF en cours...")} className="btn btn-primary"><i className="bi bi-download mr-2"></i> Télécharger PDF</button>
        </div>
      </Modal>
    </div>
  );
}