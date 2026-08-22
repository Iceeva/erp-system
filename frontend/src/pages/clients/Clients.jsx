// frontend/src/pages/clients/Clients.jsx
import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import API from "../../services/api";
import Modal from "../../components/ui/Modal";

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get("/clients");
      setClients(res.data);
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors du chargement des clients");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", email: "", phone: "", address: "" });
    setShowModal(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({ name: c.name, email: c.email || "", phone: c.phone || "", address: c.address || "" });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await API.patch(`/clients/${editing.id}`, form);
        toast.success("Client mis à jour");
      } else {
        await API.post("/clients", form);
        toast.success("Client créé");
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur");
    }
  };

  const handleDelete = async () => {
    try {
      await API.delete(`/clients/${toDelete.id}`);
      toast.success("Client supprimé");
      setToDelete(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors de la suppression");
    }
  };

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg">
              <i className="bi bi-person-vcard text-2xl text-white"></i>
            </div>
            Clients
          </h1>
          <p className="text-gray-500 mt-2">Votre carnet de clients, lié à la facturation</p>
        </div>
        <button onClick={openCreate} className="btn btn-primary shadow-lg">
          <i className="bi bi-plus-lg mr-2"></i> Nouveau client
        </button>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
          <input
            type="text"
            className="form-control pl-10"
            placeholder="Rechercher un client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="loader"></div></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <i className="bi bi-person-vcard text-6xl text-gray-300 mb-4 block"></i>
          <h3 className="text-xl font-semibold mb-2">Aucun client</h3>
          <p className="text-gray-500">Ajoutez votre premier client ou créez une facture</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((c) => (
            <div key={c.id} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-teal-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow">
                    {c.name[0]?.toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold">{c.name}</h3>
                    <p className="text-xs text-gray-400">{c._count?.invoices || 0} facture(s)</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(c)} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-indigo-600">
                    <i className="bi bi-pencil"></i>
                  </button>
                  <button onClick={() => setToDelete(c)} className="p-2 rounded-lg text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600">
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 text-sm text-gray-500">
                {c.email && <p><i className="bi bi-envelope mr-2"></i>{c.email}</p>}
                {c.phone && <p><i className="bi bi-telephone mr-2"></i>{c.phone}</p>}
                {c.address && <p><i className="bi bi-geo-alt mr-2"></i>{c.address}</p>}
              </div>
              <Link
                to={`/invoices/create?clientId=${c.id}`}
                className="mt-4 inline-flex items-center gap-1 text-sm text-teal-600 hover:text-teal-700 font-medium"
              >
                <i className="bi bi-receipt"></i> Créer une facture
              </Link>
            </div>
          ))}
        </div>
      )}

      <Modal show={showModal} onClose={() => setShowModal(false)} title={editing ? "Modifier le client" : "Nouveau client"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nom *</label>
            <input required className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Téléphone</label>
            <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Adresse</label>
            <textarea className="form-control" rows="2" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}></textarea>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline-secondary">Annuler</button>
            <button type="submit" className="btn btn-primary">{editing ? "Enregistrer" : "Créer"}</button>
          </div>
        </form>
      </Modal>

      <Modal show={!!toDelete} onClose={() => setToDelete(null)} title="Supprimer le client">
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Voulez-vous vraiment supprimer <strong>{toDelete?.name}</strong> ? Cette action est irréversible.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setToDelete(null)} className="btn btn-outline-secondary">Annuler</button>
          <button onClick={handleDelete} className="btn btn-danger">Supprimer</button>
        </div>
      </Modal>
    </div>
  );
}
