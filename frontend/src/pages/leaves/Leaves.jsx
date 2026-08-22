// frontend/src/pages/leaves/Leaves.jsx
import { useState, useEffect, useContext, useCallback } from "react";
import { toast } from "react-toastify";
import API from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import Modal from "../../components/ui/Modal";

const TYPE_LABELS = {
  CONGE_PAYE: "Congé payé",
  MALADIE: "Congé maladie",
  SANS_SOLDE: "Sans solde",
  MATERNITE: "Congé maternité",
  PATERNITE: "Congé paternité",
  AUTRE: "Autre",
};

const STATUS_CONFIG = {
  pending: { label: "En attente", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400" },
  approved: { label: "Approuvé", color: "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400" },
  rejected: { label: "Refusé", color: "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400" },
};

function StatusBadge({ status }) {
  const c = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${c.color}`}>{c.label}</span>;
}

export default function Leaves() {
  const { user } = useContext(AuthContext);
  const isManager = user.role === "admin" || user.role === "rh";

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [decisionNote, setDecisionNote] = useState("");
  const [decisionTarget, setDecisionTarget] = useState(null);
  const [form, setForm] = useState({ type: "CONGE_PAYE", startDate: "", endDate: "", reason: "" });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get("/leaves");
      setRequests(res.data);
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors du chargement des congés");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/leaves", form);
      toast.success("Demande de congé envoyée");
      setShowModal(false);
      setForm({ type: "CONGE_PAYE", startDate: "", endDate: "", reason: "" });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors de l'envoi de la demande");
    }
  };

  const handleDecision = async (target, status) => {
    try {
      await API.patch(`/leaves/${target.id}/${status === "approved" ? "approve" : "reject"}`, {
        note: decisionNote,
      });
      toast.success(status === "approved" ? "Congé approuvé" : "Congé refusé");
      setDecisionTarget(null);
      setDecisionNote("");
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur");
    }
  };

  const days = (start, end) =>
    Math.round((new Date(end) - new Date(start)) / 86400000) + 1;

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-700 rounded-xl flex items-center justify-center shadow-lg">
              <i className="bi bi-airplane text-2xl text-white"></i>
            </div>
            Congés
          </h1>
          <p className="text-gray-500 mt-2">
            {isManager ? "Gérer les demandes de congés de l'équipe" : "Vos demandes de congés"}
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary shadow-lg">
          <i className="bi bi-plus-lg mr-2"></i> Nouvelle demande
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="loader"></div></div>
      ) : requests.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <i className="bi bi-calendar-x text-6xl text-gray-300 mb-4 block"></i>
          <h3 className="text-xl font-semibold mb-2">Aucune demande de congé</h3>
          <p className="text-gray-500">Commencez par créer une nouvelle demande</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <table className="w-full border-separate border-spacing-y-2">
            <thead className="bg-gray-50 dark:bg-gray-900/50 text-left text-sm text-gray-500">
              <tr>
                {isManager && <th className="ps-4 py-2">Employé</th>}
                <th className="py-2">Type</th>
                <th className="py-2">Période</th>
                <th className="py-2">Durée</th>
                <th className="py-2">Motif</th>
                <th className="py-2">Statut</th>
                {isManager && <th className="pe-4 py-2">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  {isManager && <td className="ps-4 font-medium">{r.employee?.name}</td>}
                  <td>{TYPE_LABELS[r.type] || r.type}</td>
                  <td className="text-sm">
                    {new Date(r.startDate).toLocaleDateString("fr-FR")} → {new Date(r.endDate).toLocaleDateString("fr-FR")}
                  </td>
                  <td>{days(r.startDate, r.endDate)} j.</td>
                  <td className="text-sm text-gray-500 max-w-xs truncate">{r.reason || "-"}</td>
                  <td><StatusBadge status={r.status} /></td>
                  {isManager && (
                    <td className="pe-4">
                      {r.status === "pending" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDecision(r, "approved")}
                            className="btn btn-sm btn-success"
                            title="Approuver"
                          >
                            <i className="bi bi-check-lg"></i>
                          </button>
                          <button
                            onClick={() => setDecisionTarget(r)}
                            className="btn btn-sm btn-danger"
                            title="Refuser"
                          >
                            <i className="bi bi-x-lg"></i>
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Nouvelle demande */}
      <Modal show={showModal} onClose={() => setShowModal(false)} title="Nouvelle demande de congé">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Type de congé</label>
            <select className="form-control" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Date de début</label>
              <input type="date" required className="form-control" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date de fin</label>
              <input type="date" required className="form-control" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Motif (optionnel)</label>
            <textarea className="form-control" rows="3" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}></textarea>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline-secondary">Annuler</button>
            <button type="submit" className="btn btn-primary">Envoyer la demande</button>
          </div>
        </form>
      </Modal>

      {/* Refus avec motif */}
      <Modal show={!!decisionTarget && decisionTarget.status === "pending"} onClose={() => setDecisionTarget(null)} title="Refuser la demande">
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Vous pouvez préciser un motif de refus (optionnel).</p>
          <textarea className="form-control" rows="3" value={decisionNote} onChange={(e) => setDecisionNote(e.target.value)} placeholder="Motif du refus..."></textarea>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDecisionTarget(null)} className="btn btn-outline-secondary">Annuler</button>
            <button onClick={() => handleDecision(decisionTarget, "rejected")} className="btn btn-danger">Confirmer le refus</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
