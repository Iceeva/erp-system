import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import API from "../../services/api";
import Modal from "../../components/ui/Modal";
import * as XLSX from "xlsx";

// ============ CONSTANTES ============
const CONTRACT_TYPES = ["CDI", "CDD", "Freelance", "Stage", "Intérim", "Alternance"];

const TYPE_CONFIG = {
  CDI: { bg: "bg-green-50 dark:bg-green-900/20", text: "text-green-700 dark:text-green-400", border: "border-green-200 dark:border-green-800", icon: "bi-shield-check", gradient: "from-green-500 to-emerald-600", dot: "bg-green-500" },
  CDD: { bg: "bg-orange-50 dark:bg-orange-900/20", text: "text-orange-700 dark:text-orange-400", border: "border-orange-200 dark:border-orange-800", icon: "bi-clock-history", gradient: "from-orange-500 to-amber-600", dot: "bg-orange-500" },
  Freelance: { bg: "bg-purple-50 dark:bg-purple-900/20", text: "text-purple-700 dark:text-purple-400", border: "border-purple-200 dark:border-purple-800", icon: "bi-briefcase", gradient: "from-purple-500 to-violet-600", dot: "bg-purple-500" },
  Stage: { bg: "bg-blue-50 dark:bg-blue-900/20", text: "text-blue-700 dark:text-blue-400", border: "border-blue-200 dark:border-blue-800", icon: "bi-mortarboard", gradient: "from-blue-500 to-cyan-600", dot: "bg-blue-500" },
  Intérim: { bg: "bg-cyan-50 dark:bg-cyan-900/20", text: "text-cyan-700 dark:text-cyan-400", border: "border-cyan-200 dark:border-cyan-800", icon: "bi-arrow-repeat", gradient: "from-cyan-500 to-teal-600", dot: "bg-cyan-500" },
  Alternance: { bg: "bg-pink-50 dark:bg-pink-900/20", text: "text-pink-700 dark:text-pink-400", border: "border-pink-200 dark:border-pink-800", icon: "bi-book", gradient: "from-pink-500 to-rose-600", dot: "bg-pink-500" }
};

const EMPTY_FORM = {
  employeeName: "", employeeId: "", type: "CDI", position: "", salary: "",
  startDate: "", endDate: "", workingHours: "40h/semaine", benefits: "", clauses: ""
};

// ============ SOUS-COMPOSANTS ============

function ContractsSummary({ contracts }) {
  const total = contracts.length;
  const signed = contracts.filter(c => c.signed).length;
  const pending = contracts.filter(c => !c.signed).length;
  const cdiCount = contracts.filter(c => c.type === "CDI").length;

  const stats = [
    { label: "Total contrats", value: total, icon: "bi-file-earmark-text", gradient: "from-indigo-500 to-blue-600", bg: "bg-indigo-50 dark:bg-indigo-900/20", text: "text-indigo-600 dark:text-indigo-400" },
    { label: "Signés", value: signed, icon: "bi-check-circle", gradient: "from-green-500 to-emerald-600", bg: "bg-green-50 dark:bg-green-900/20", text: "text-green-600 dark:text-green-400" },
    { label: "En attente", value: pending, icon: "bi-clock", gradient: "from-amber-500 to-yellow-600", bg: "bg-amber-50 dark:bg-amber-900/20", text: "text-amber-600 dark:text-amber-400" },
    { label: "CDI", value: cdiCount, icon: "bi-shield-check", gradient: "from-blue-500 to-cyan-600", bg: "bg-blue-50 dark:bg-blue-900/20", text: "text-blue-600 dark:text-blue-400" },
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

function TypeBadge({ type }) {
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.CDI;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${config.bg} ${config.text} ${config.border}`}>
      <span className={`w-2 h-2 rounded-full ${config.dot}`}></span>
      <i className={`bi ${config.icon} text-xs`}></i>
      {type}
    </span>
  );
}

function SignedBadge({ signed, signedAt }) {
  if (signed) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
        <i className="bi bi-check-circle-fill"></i>
        Signé{ signedAt ? ` le ${new Date(signedAt).toLocaleDateString("fr-FR")}` : ""}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700 border border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800">
      <i className="bi bi-hourglass-split"></i>
      En attente
    </span>
  );
}

function ContractCard({ contract, onSign, onPreview, onDownload }) {
  const config = TYPE_CONFIG[contract.type] || TYPE_CONFIG.CDI;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all group hover:-translate-y-1">
      {/* En-tête */}
      <div className="p-5 pb-0">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-12 h-12 bg-gradient-to-br ${config.gradient} rounded-xl flex items-center justify-center shadow-lg`}>
            <i className={`bi ${config.icon} text-2xl text-white`}></i>
          </div>
          <SignedBadge signed={contract.signed} signedAt={contract.signedAt} />
        </div>
        <h3 className="text-lg font-semibold truncate">{contract.employeeName}</h3>
        <p className="text-sm text-gray-500 truncate">{contract.position}</p>
        <div className="mt-2 flex gap-2 items-center">
          <TypeBadge type={contract.type} />
          <span className="text-sm font-medium text-green-600">{contract.salary?.toLocaleString()} FCFA</span>
        </div>
      </div>

      {/* Détails */}
      <div className="px-5 py-4 mt-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-xs text-gray-400 uppercase">Début</span>
            <p className="font-medium">{new Date(contract.startDate).toLocaleDateString("fr-FR")}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400 uppercase">Fin</span>
            <p className="font-medium">{contract.endDate ? new Date(contract.endDate).toLocaleDateString("fr-FR") : "Illimitée"}</p>
          </div>
          <div className="col-span-2">
            <span className="text-xs text-gray-400 uppercase">Heures</span>
            <p className="font-medium">{contract.workingHours}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900/50 rounded-b-2xl border-t border-gray-100 dark:border-gray-700 flex gap-2">
        <button onClick={() => onPreview(contract)} className="flex-1 btn btn-sm btn-outline-secondary" title="Aperçu">
          <i className="bi bi-eye"></i>
        </button>
        <button onClick={() => onDownload(contract)} className="flex-1 btn btn-sm btn-outline-primary" title="PDF">
          <i className="bi bi-download"></i>
        </button>
        {!contract.signed && (
          <button onClick={() => onSign(contract.id)} className="btn btn-sm btn-success flex-1" title="Signer">
            <i className="bi bi-pen"></i>
          </button>
        )}
      </div>
    </div>
  );
}

function ContractForm({ form, setForm }) {
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <i className="bi bi-file-earmark-text-fill text-3xl text-white"></i>
        </div>
        <h3 className="text-2xl font-bold">Nouveau contrat</h3>
        <p className="text-gray-500 mt-1">Remplissez les informations du contrat</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <label className="form-label font-medium"><i className="bi bi-person-fill mr-2 text-indigo-500"></i> Employé *</label>
          <input type="text" className="form-control" placeholder="Prénom et Nom" value={form.employeeName} onChange={(e) => setForm({ ...form, employeeName: e.target.value })} />
        </div>
        <div>
          <label className="form-label font-medium"><i className="bi bi-tag mr-2 text-indigo-500"></i> Type *</label>
          <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {CONTRACT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label font-medium"><i className="bi bi-briefcase mr-2 text-indigo-500"></i> Poste *</label>
          <input type="text" className="form-control" placeholder="Intitulé du poste" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
        </div>
        <div>
          <label className="form-label font-medium"><i className="bi bi-cash mr-2 text-indigo-500"></i> Salaire brut (FCFA) *</label>
          <input type="number" className="form-control" min="0" placeholder="0" value={form.salary} onChange={(e) => setForm({ ...form, salary: Number(e.target.value) })} />
        </div>
        <div>
          <label className="form-label font-medium"><i className="bi bi-thermometer-half mr-2 text-indigo-500"></i> Heures</label>
          <input type="text" className="form-control" value={form.workingHours} onChange={(e) => setForm({ ...form, workingHours: e.target.value })} />
        </div>
        <div>
          <label className="form-label font-medium"><i className="bi bi-calendar3 mr-2 text-indigo-500"></i> Date début *</label>
          <input type="date" className="form-control" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
        </div>
        <div>
          <label className="form-label font-medium"><i className="bi bi-calendar-x mr-2 text-indigo-500"></i> Date fin</label>
          <input type="date" className="form-control" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          <small className="text-gray-500">Laisser vide pour un CDI</small>
        </div>
        <div className="md:col-span-2">
          <label className="form-label font-medium"><i className="bi bi-gift mr-2 text-indigo-500"></i> Avantages</label>
          <textarea className="form-control" rows="2" placeholder="Assurance, transport, tickets restaurant..." value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className="form-label font-medium"><i className="bi bi-shield-exclamation mr-2 text-indigo-500"></i> Clauses</label>
          <textarea className="form-control" rows="3" placeholder="Confidentialité, non-concurrence..." value={form.clauses} onChange={(e) => setForm({ ...form, clauses: e.target.value })} />
        </div>
      </div>
    </div>
  );
}

// ============ COMPOSANT PRINCIPAL ============

export default function Contracts() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedContract, setSelectedContract] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "table"
  const [filters, setFilters] = useState({ search: "", type: "", signed: "" });
  const [form, setForm] = useState(EMPTY_FORM);

  const loadContracts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append("search", filters.search);
      if (filters.type) params.append("type", filters.type);
      if (filters.signed) params.append("signed", filters.signed);
      const res = await API.get(`/rh/contracts?${params.toString()}`);
      setContracts(res.data);
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur chargement contrats");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { loadContracts(); }, [loadContracts]);

  const handleCreate = async () => {
    try {
      await API.post("/rh/contracts", form);
      toast.success("✅ Contrat créé avec succès");
      setShowModal(false);
      setForm(EMPTY_FORM);
      loadContracts();
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur création");
    }
  };

  const handleSign = async (id) => {
    try {
      await API.patch(`/rh/contracts/${id}/sign`);
      toast.success("✍️ Contrat signé");
      loadContracts();
    } catch (err) {
      toast.error("Erreur signature");
    }
  };

  const handleDownload = () => toast.info("📥 PDF en cours de génération...");

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(contracts.map(c => ({
      "Employé": c.employeeName, "Type": c.type, "Poste": c.position,
      "Salaire": c.salary, "Début": c.startDate, "Fin": c.endDate || "Illimitée",
      "Signé": c.signed ? "Oui" : "Non", "Heures": c.workingHours
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Contrats");
    XLSX.writeFile(wb, `contrats_${new Date().toISOString().split("T")[0]}.xlsx`);
    toast.success("📥 Export Excel téléchargé");
  };

  return (
    <div className="p-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <i className="bi bi-file-earmark-text-fill text-2xl text-white"></i>
            </div>
            Contrats
          </h1>
          <p className="text-gray-500 mt-2">{contracts.length} contrat{contracts.length !== 1 ? "s" : ""}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border flex">
            <button onClick={() => setViewMode("grid")} className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === "grid" ? "bg-indigo-500 text-white shadow" : "text-gray-500"}`}>
              <i className="bi bi-grid-3x3-gap-fill mr-1"></i> Cartes
            </button>
            <button onClick={() => setViewMode("table")} className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === "table" ? "bg-indigo-500 text-white shadow" : "text-gray-500"}`}>
              <i className="bi bi-table mr-1"></i> Tableau
            </button>
          </div>
          <button onClick={exportExcel} className="btn btn-outline-success"><i className="bi bi-download mr-1"></i> Export</button>
          <button onClick={() => { setForm(EMPTY_FORM); setShowModal(true); }} className="btn btn-primary shadow-lg"><i className="bi bi-plus-lg mr-2"></i> Nouveau Contrat</button>
        </div>
      </div>

      {/* Summary */}
      <ContractsSummary contracts={contracts} />

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Recherche</label>
            <input type="text" className="form-control" placeholder="Nom employé..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Type</label>
            <select className="form-select" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
              <option value="">Tous</option>
              {CONTRACT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Signature</label>
            <select className="form-select" value={filters.signed} onChange={(e) => setFilters({ ...filters, signed: e.target.value })}>
              <option value="">Tous</option>
              <option value="true">Signés</option>
              <option value="false">Non signés</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-20"><div className="loader"></div></div>
      ) : contracts.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border">
          <i className="bi bi-file-earmark-x text-6xl text-gray-300 mb-4 block"></i>
          <h3 className="text-xl font-semibold mb-2">Aucun contrat</h3>
          <button onClick={() => { setForm(EMPTY_FORM); setShowModal(true); }} className="btn btn-primary mt-4"><i className="bi bi-plus-lg mr-2"></i> Créer un contrat</button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {contracts.map(c => (
            <ContractCard key={c.id} contract={c} onSign={handleSign} onPreview={(c) => { setSelectedContract(c); setShowPreview(true); }} onDownload={handleDownload} />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border overflow-hidden">
          <table className="w-full border-separate border-spacing-y-2">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr><th>Employé</th><th className="pe-10">Type</th><th className="pe-10">Salaire</th><th className="pe-10">Début</th><th className="pe-10">Fin</th><th className="pe-10">Signature</th><th className="pe-4">Actions</th></tr>
            </thead>
            <tbody>
              {contracts.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td><span className="font-medium">{c.employeeName}</span></td>
                  <td><TypeBadge type={c.type} /></td>
                  <td className="text-green-600 font-medium">{c.salary?.toLocaleString()} FCFA</td>
                  <td>{new Date(c.startDate).toLocaleDateString("fr-FR")}</td>
                  <td>{c.endDate ? new Date(c.endDate).toLocaleDateString("fr-FR") : "Illimitée"}</td>
                  <td><SignedBadge signed={c.signed} signedAt={c.signedAt} /></td>
                  <td className="pe-4">
                    <div className="flex gap-1">
                      <button onClick={() => { setSelectedContract(c); setShowPreview(true); }} className="btn btn-sm btn-outline-secondary"><i className="bi bi-eye"></i></button>
                      <button onClick={handleDownload} className="btn btn-sm btn-outline-primary"><i className="bi bi-download"></i></button>
                      {!c.signed && <button onClick={() => handleSign(c.id)} className="btn btn-sm btn-success"><i className="bi bi-pen"></i></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Création */}
      <Modal show={showModal} onClose={() => setShowModal(false)} title="" size="lg">
        <ContractForm form={form} setForm={setForm} />
        <div className="flex justify-end gap-3 mt-8 pt-6 border-t">
          <button onClick={() => setShowModal(false)} className="btn btn-outline-secondary">Annuler</button>
          <button onClick={handleCreate} className="btn btn-primary"><i className="bi bi-plus-lg mr-2"></i> Créer le contrat</button>
        </div>
      </Modal>

      {/* Modal Preview */}
      <Modal show={showPreview} onClose={() => setShowPreview(false)} title="Aperçu du contrat" size="xl">
        {selectedContract && (
          <div className="bg-white p-8 border rounded-lg space-y-4">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold uppercase">Contrat {selectedContract.type}</h2>
            </div>
            <p><strong>Employé :</strong> {selectedContract.employeeName}</p>
            <p><strong>Poste :</strong> {selectedContract.position}</p>
            <p><strong>Salaire :</strong> {selectedContract.salary?.toLocaleString()} FCFA</p>
            <p><strong>Début :</strong> {new Date(selectedContract.startDate).toLocaleDateString("fr-FR")}{selectedContract.endDate ? ` - Fin : ${new Date(selectedContract.endDate).toLocaleDateString("fr-FR")}` : " (Illimitée)"}</p>
            {selectedContract.benefits && <><h3 className="font-semibold mt-4">Avantages</h3><p>{selectedContract.benefits}</p></>}
            {selectedContract.clauses && <><h3 className="font-semibold mt-4">Clauses</h3><p>{selectedContract.clauses}</p></>}
            <div className="mt-8 pt-8 border-t grid grid-cols-2 gap-8">
              <div><p className="font-semibold">Employeur</p><div className="border-b border-dashed pb-2"></div></div>
              <div>
                <p className="font-semibold">Employé</p>
                {selectedContract.signed ? <p className="text-green-600 mt-2">✓ Signé le {new Date(selectedContract.signedAt).toLocaleDateString("fr-FR")}</p> : <div className="border-b border-dashed pb-2"></div>}
              </div>
            </div>
          </div>
        )}
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={() => setShowPreview(false)} className="btn btn-outline-secondary">Fermer</button>
          {selectedContract && !selectedContract.signed && <button onClick={() => { handleSign(selectedContract.id); setShowPreview(false); }} className="btn btn-success"><i className="bi bi-pen mr-2"></i> Signer</button>}
        </div>
      </Modal>
    </div>
  );
}