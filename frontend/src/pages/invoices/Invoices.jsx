// frontend/src/pages/invoices/Invoices.jsx
import { useState, useEffect, useContext, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { toast } from "react-toastify";
import API from "../../services/api";
import Modal from "../../components/ui/Modal";
import * as XLSX from "xlsx";

// ============ CONSTANTES ============
const STATUS_CONFIG = {
  paid: {
    label: "Payée",
    color: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800",
    icon: "bi-check-circle-fill",
    dot: "bg-green-500",
    gradient: "from-green-500 to-emerald-600",
    cardBorder: "border-l-green-500"
  },
  pending: {
    label: "En attente",
    color: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800",
    icon: "bi-clock-fill",
    dot: "bg-yellow-500",
    gradient: "from-yellow-500 to-amber-600",
    cardBorder: "border-l-yellow-500"
  },
  overdue: {
    label: "En retard",
    color: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800",
    icon: "bi-exclamation-triangle-fill",
    dot: "bg-red-500",
    gradient: "from-red-500 to-rose-600",
    cardBorder: "border-l-red-500"
  },
  cancelled: {
    label: "Annulée",
    color: "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800",
    icon: "bi-x-circle-fill",
    dot: "bg-gray-500",
    gradient: "from-gray-500 to-gray-600",
    cardBorder: "border-l-gray-500"
  },
  draft: {
    label: "Brouillon",
    color: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800",
    icon: "bi-pencil-fill",
    dot: "bg-blue-500",
    gradient: "from-blue-500 to-cyan-600",
    cardBorder: "border-l-blue-500"
  }
};

// ============ SOUS-COMPOSANTS ============

/**
 * Résumé statistique
 */
function InvoicesSummary({ stats, formatCurrency }) {
  const items = [
    {
      label: "Total factures",
      value: stats.total || 0,
      icon: "bi-receipt",
      gradient: "from-blue-500 to-cyan-600",
      bg: "bg-blue-50 dark:bg-blue-900/20",
      text: "text-blue-600 dark:text-blue-400"
    },
    {
      label: "Payées",
      value: stats.paid || 0,
      icon: "bi-check-circle",
      gradient: "from-green-500 to-emerald-600",
      bg: "bg-green-50 dark:bg-green-900/20",
      text: "text-green-600 dark:text-green-400"
    },
    {
      label: "En attente",
      value: stats.pending || 0,
      icon: "bi-clock",
      gradient: "from-yellow-500 to-amber-600",
      bg: "bg-yellow-50 dark:bg-yellow-900/20",
      text: "text-yellow-600 dark:text-yellow-400"
    },
    {
      label: "En retard",
      value: stats.overdue || 0,
      icon: "bi-exclamation-triangle",
      gradient: "from-red-500 to-rose-600",
      bg: "bg-red-50 dark:bg-red-900/20",
      text: "text-red-600 dark:text-red-400"
    },
    {
      label: "Revenus totaux",
      value: formatCurrency(stats.totalRevenue || 0),
      icon: "bi-cash-stack",
      gradient: "from-emerald-500 to-teal-600",
      bg: "bg-emerald-50 dark:bg-emerald-900/20",
      text: "text-emerald-600 dark:text-emerald-400",
      isCurrency: true
    },
    {
      label: "Taux de paiement",
      value: `${stats.paymentRate || 0}%`,
      icon: "bi-percent",
      gradient: "from-purple-500 to-violet-600",
      bg: "bg-purple-50 dark:bg-purple-900/20",
      text: "text-purple-600 dark:text-purple-400"
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
      {items.map((item, i) => (
        <div
          key={i}
          className={`relative overflow-hidden ${item.bg} rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all group`}
        >
          <div
            className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${item.gradient} opacity-10 rounded-bl-full transition-transform group-hover:scale-150`}
          ></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium opacity-80 uppercase tracking-wider">{item.label}</span>
              <i className={`bi ${item.icon} text-lg ${item.text}`}></i>
            </div>
            <div className={`font-bold ${item.isCurrency ? "text-sm" : "text-2xl"} ${item.text}`}>
              {item.value}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Badge de statut
 */
function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.draft;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${config.color}`}>
      <span className={`w-2 h-2 rounded-full ${config.dot}`}></span>
      <i className={`bi ${config.icon} text-xs`}></i>
      {config.label}
    </span>
  );
}

/**
 * Carte facture
 */
function InvoiceCard({ invoice, onView, onStatusChange, onDownload, onDuplicate, onDelete, formatCurrency }) {
  const config = STATUS_CONFIG[invoice.status] || STATUS_CONFIG.draft;
  const clientInitial = (invoice.client?.name || invoice.clientName || "C")[0].toUpperCase();

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all group hover:-translate-y-1 border-l-4 ${config.cardBorder}`}
    >
      {/* En-tête */}
      <div className="p-5 pb-0">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 bg-gradient-to-br ${config.gradient} rounded-xl flex items-center justify-center text-white font-bold shadow-lg`}>
              {clientInitial}
            </div>
            <div>
              <h3 className="font-semibold text-blue-600 dark:text-blue-400">{invoice.number}</h3>
              <p className="text-xs text-gray-500">
                {new Date(invoice.createdAt).toLocaleDateString("fr-FR")}
              </p>
            </div>
          </div>
          <StatusBadge status={invoice.status} />
        </div>

        <h4 className="font-medium truncate">{invoice.client?.name || invoice.clientName || "Client inconnu"}</h4>
        {invoice.client?.email && (
          <p className="text-xs text-gray-400 truncate">{invoice.client.email}</p>
        )}
      </div>

      {/* Montants */}
      <div className="px-5 py-4 mt-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="grid grid-cols-3 gap-3 text-sm">
          <div>
            <span className="text-xs text-gray-400 uppercase">HT</span>
            <p className="font-medium">{formatCurrency(invoice.subtotal)}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400 uppercase">TVA</span>
            <p className="font-medium">{formatCurrency(invoice.tax)}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400 uppercase">TTC</span>
            <p className="font-bold text-lg text-green-600">{formatCurrency(invoice.total)}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900/50 rounded-b-2xl border-t border-gray-100 dark:border-gray-700 flex gap-1">
        <button
          onClick={() => onView(invoice)}
          className="flex-1 btn btn-sm btn-outline-secondary"
          title="Détails"
        >
          <i className="bi bi-eye"></i>
        </button>
        <button
          onClick={() => onDownload(invoice)}
          className="flex-1 btn btn-sm btn-outline-primary"
          title="PDF"
        >
          <i className="bi bi-download"></i>
        </button>

        <div className="dropdown">
          <button
            className="btn btn-sm btn-outline-secondary dropdown-toggle"
            data-bs-toggle="dropdown"
            title="Plus"
          >
            <i className="bi bi-three-dots"></i>
          </button>
          <ul className="dropdown-menu dropdown-menu-end">
            {(invoice.status === "pending" || invoice.status === "overdue") && (
              <li>
                <button
                  onClick={() => onStatusChange(invoice.id, "paid")}
                  className="dropdown-item text-green-600"
                >
                  <i className="bi bi-check-circle me-2"></i>Marquer payée
                </button>
              </li>
            )}
            {invoice.status !== "cancelled" && invoice.status !== "paid" && (
              <li>
                <button
                  onClick={() => onStatusChange(invoice.id, "cancelled")}
                  className="dropdown-item text-red-600"
                >
                  <i className="bi bi-x-circle me-2"></i>Annuler
                </button>
              </li>
            )}
            <li><hr className="dropdown-divider" /></li>
            <li>
              <button onClick={() => onDuplicate(invoice)} className="dropdown-item">
                <i className="bi bi-copy me-2"></i>Dupliquer
              </button>
            </li>
            <li><hr className="dropdown-divider" /></li>
            <li>
              <button onClick={() => onDelete(invoice.id)} className="dropdown-item text-danger">
                <i className="bi bi-trash me-2"></i>Supprimer
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// ============ COMPOSANT PRINCIPAL ============

export default function Invoices() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "table"
  const [stats, setStats] = useState({});

  const [filters, setFilters] = useState({
    search: "",
    status: "",
    client: "",
    dateFrom: "",
    dateTo: "",
    minAmount: "",
    maxAmount: ""
  });

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append("search", filters.search);
      if (filters.status) params.append("status", filters.status);
      if (filters.client) params.append("client", filters.client);
      if (filters.dateFrom) params.append("dateFrom", filters.dateFrom);
      if (filters.dateTo) params.append("dateTo", filters.dateTo);
      if (filters.minAmount) params.append("minAmount", filters.minAmount);
      if (filters.maxAmount) params.append("maxAmount", filters.maxAmount);

      const res = await API.get(`/invoices?${params.toString()}`);
      const data = res.data.invoices || res.data;
      setInvoices(data);
      setStats(calculateStats(data));
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors du chargement des factures");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  const calculateStats = (data) => {
    const total = data.length;
    const paid = data.filter((i) => i.status === "paid").length;
    const pending = data.filter((i) => i.status === "pending").length;
    const overdue = data.filter((i) => i.status === "overdue").length;
    const cancelled = data.filter((i) => i.status === "cancelled").length;
    const totalRevenue = data
      .filter((i) => i.status === "paid")
      .reduce((sum, i) => sum + (i.total || 0), 0);
    const pendingAmount = data
      .filter((i) => i.status === "pending" || i.status === "overdue")
      .reduce((sum, i) => sum + (i.total || 0), 0);

    return {
      total,
      paid,
      pending,
      overdue,
      cancelled,
      totalRevenue,
      pendingAmount,
      paymentRate: total > 0 ? ((paid / total) * 100).toFixed(1) : 0
    };
  };

  const handleStatusChange = async (invoiceId, newStatus) => {
    try {
      await API.patch(`/invoices/${invoiceId}`, { status: newStatus });
      const config = STATUS_CONFIG[newStatus];
      toast.success(`✅ Facture marquée comme "${config?.label || newStatus}"`);
      loadInvoices();
    } catch (err) {
      toast.error("Erreur lors de la mise à jour du statut");
    }
  };

  const handleDelete = async () => {
    if (!invoiceToDelete) return;
    try {
      await API.delete(`/invoices/${invoiceToDelete}`);
      toast.success("🗑️ Facture supprimée");
      setShowDeleteConfirm(false);
      setInvoiceToDelete(null);
      loadInvoices();
    } catch (err) {
      toast.error("Erreur lors de la suppression");
    }
  };

  const handleDuplicate = async (invoice) => {
    try {
      const newInvoice = { ...invoice };
      delete newInvoice.id;
      delete newInvoice.number;
      delete newInvoice.createdAt;
      newInvoice.status = "draft";

      await API.post("/invoices", newInvoice);
      toast.success("📋 Facture dupliquée avec succès");
      loadInvoices();
    } catch (err) {
      toast.error("Erreur lors de la duplication");
    }
  };

  const handleDownloadPDF = async (invoice) => {
    try {
      toast.info("📥 Génération du PDF en cours...");
      const res = await API.get(`/invoices/${invoice.id}/pdf`, {
        responseType: "blob"
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `Facture_${invoice.number}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("✅ PDF téléchargé");
    } catch (err) {
      toast.error("Erreur lors du téléchargement du PDF");
    }
  };

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(
      invoices.map((inv) => ({
        "N° Facture": inv.number,
        Client: inv.client?.name || inv.clientName,
        Date: new Date(inv.createdAt).toLocaleDateString("fr-FR"),
        "Sous-total (FCFA)": inv.subtotal,
        "TVA (FCFA)": inv.tax,
        "Total TTC (FCFA)": inv.total,
        Statut: STATUS_CONFIG[inv.status]?.label || inv.status,
        "Créée par": inv.createdBy
      }))
    );

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Factures");
    XLSX.writeFile(wb, `factures_${new Date().toISOString().split("T")[0]}.xlsx`);
    toast.success("📥 Export Excel téléchargé");
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XAF",
      minimumFractionDigits: 0
    }).format(value || 0);
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      status: "",
      client: "",
      dateFrom: "",
      dateTo: "",
      minAmount: "",
      maxAmount: ""
    });
  };

  const hasActiveFilters = filters.search || filters.status || filters.client || filters.dateFrom || filters.dateTo || filters.minAmount || filters.maxAmount;

  return (
    <div className="p-6 animate-fade-in">
      {/* ============ EN-TÊTE ============ */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
              <i className="bi bi-receipt text-2xl text-white"></i>
            </div>
            Facturation
          </h1>
          <p className="text-gray-500 mt-2">
            {stats.total || 0} facture{(stats.total || 0) !== 1 ? "s" : ""} •{" "}
            {stats.paid || 0} payée{(stats.paid || 0) !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Toggle vue */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border flex">
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === "grid" ? "bg-blue-500 text-white shadow" : "text-gray-500 hover:text-gray-700"}`}
            >
              <i className="bi bi-grid-3x3-gap-fill mr-1"></i> Cartes
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === "table" ? "bg-blue-500 text-white shadow" : "text-gray-500 hover:text-gray-700"}`}
            >
              <i className="bi bi-table mr-1"></i> Tableau
            </button>
          </div>

          <button onClick={exportToExcel} className="btn btn-outline-success">
            <i className="bi bi-file-earmark-excel mr-2"></i>
            Export
          </button>

          <Link to="/invoices/create" className="btn btn-primary shadow-lg hover:shadow-xl transition-all">
            <i className="bi bi-plus-lg mr-2"></i>
            Nouvelle Facture
          </Link>
        </div>
      </div>

      {/* ============ RÉSUMÉ KPIs ============ */}
      <InvoicesSummary stats={stats} formatCurrency={formatCurrency} />

      {/* ============ FILTRES ============ */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">
              <i className="bi bi-search mr-1"></i> Recherche
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="N° facture, nom client..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</label>
            <select
              className="form-select"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">Tous</option>
              <option value="paid">Payées</option>
              <option value="pending">En attente</option>
              <option value="overdue">En retard</option>
              <option value="cancelled">Annulées</option>
              <option value="draft">Brouillons</option>
            </select>
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Date début</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
            />
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Date fin</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
            />
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Montant min (FCFA)</label>
            <input
              type="number"
              className="form-control form-control-sm"
              placeholder="0"
              value={filters.minAmount}
              onChange={(e) => setFilters({ ...filters, minAmount: e.target.value })}
            />
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Montant max (FCFA)</label>
            <input
              type="number"
              className="form-control form-control-sm"
              placeholder="Max"
              value={filters.maxAmount}
              onChange={(e) => setFilters({ ...filters, maxAmount: e.target.value })}
            />
          </div>
          <div className="col-span-2 flex items-end gap-2">
            <button onClick={loadInvoices} className="btn btn-primary btn-sm flex-1">
              <i className="bi bi-funnel mr-1"></i> Filtrer
            </button>
            {hasActiveFilters && (
              <button onClick={resetFilters} className="btn btn-outline-secondary btn-sm">
                <i className="bi bi-x-circle mr-1"></i> Réinitialiser
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ============ CONTENU ============ */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="text-center">
            <div className="loader mb-4"></div>
            <p className="text-gray-500">Chargement des factures...</p>
          </div>
        </div>
      ) : invoices.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <i className="bi bi-receipt-cutoff text-6xl text-gray-300 mb-4 block"></i>
          <h3 className="text-xl font-semibold mb-2">Aucune facture trouvée</h3>
          <p className="text-gray-500 mb-6">Essayez de modifier vos filtres ou créez une nouvelle facture</p>
          <Link to="/invoices/create" className="btn btn-primary">
            <i className="bi bi-plus-lg mr-2"></i>
            Créer une facture
          </Link>
        </div>
      ) : viewMode === "grid" ? (
        /* ============ VUE CARTES ============ */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {invoices.map((inv) => (
            <InvoiceCard
              key={inv.id}
              invoice={inv}
              onView={(inv) => {
                setSelectedInvoice(inv);
                setShowModal(true);
              }}
              onStatusChange={handleStatusChange}
              onDownload={handleDownloadPDF}
              onDuplicate={handleDuplicate}
              onDelete={(id) => {
                setInvoiceToDelete(id);
                setShowDeleteConfirm(true);
              }}
              formatCurrency={formatCurrency}
            />
          ))}
        </div>
      ) : (
        /* ============ VUE TABLEAU ============ */
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table table-hover mb-0">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50">
                  <th className="ps-4">N° Facture</th>
                  <th>Client</th>
                  <th className="text-end">Montant HT</th>
                  <th className="text-end">TVA</th>
                  <th className="text-end">Total TTC</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th className="pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                    onClick={() => {
                      setSelectedInvoice(inv);
                      setShowModal(true);
                    }}
                  >
                    <td className="ps-4">
                      <span className="font-semibold text-blue-600 dark:text-blue-400">{inv.number}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">
                          {(inv.client?.name || inv.clientName || "C")[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-sm">{inv.client?.name || inv.clientName}</div>
                          {inv.client?.email && <div className="text-xs text-gray-400">{inv.client.email}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="text-end text-sm">{formatCurrency(inv.subtotal)}</td>
                    <td className="text-end text-sm">{formatCurrency(inv.tax)}</td>
                    <td className="text-end font-bold text-green-600">{formatCurrency(inv.total)}</td>
                    <td>
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="text-sm text-gray-500">
                      {new Date(inv.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="pe-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-1">
                        <button
                          onClick={() => {
                            setSelectedInvoice(inv);
                            setShowModal(true);
                          }}
                          className="btn btn-sm btn-outline-secondary"
                          title="Détails"
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          onClick={() => handleDownloadPDF(inv)}
                          className="btn btn-sm btn-outline-primary"
                          title="PDF"
                        >
                          <i className="bi bi-download"></i>
                        </button>
                        <div className="dropdown">
                          <button className="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">
                            <i className="bi bi-three-dots"></i>
                          </button>
                          <ul className="dropdown-menu dropdown-menu-end">
                            {(inv.status === "pending" || inv.status === "overdue") && (
                              <li>
                                <button onClick={() => handleStatusChange(inv.id, "paid")} className="dropdown-item text-green-600">
                                  <i className="bi bi-check-circle me-2"></i>Marquer payée
                                </button>
                              </li>
                            )}
                            <li><button onClick={() => handleDuplicate(inv)} className="dropdown-item"><i className="bi bi-copy me-2"></i>Dupliquer</button></li>
                            <li><hr className="dropdown-divider" /></li>
                            <li>
                              <button
                                onClick={() => {
                                  setInvoiceToDelete(inv.id);
                                  setShowDeleteConfirm(true);
                                }}
                                className="dropdown-item text-danger"
                              >
                                <i className="bi bi-trash me-2"></i>Supprimer
                              </button>
                            </li>
                          </ul>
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

      {/* ============ MODAL DÉTAIL FACTURE ============ */}
      <Modal
        show={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedInvoice(null);
        }}
        title=""
        size="xl"
      >
        {selectedInvoice && (
          <div className="space-y-6">
            {/* En-tête */}
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
                    <i className="bi bi-receipt text-2xl text-white"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Facture {selectedInvoice.number}</h3>
                    <p className="text-sm text-gray-500">
                      Créée le {new Date(selectedInvoice.createdAt).toLocaleDateString("fr-FR", { dateStyle: "full" })}
                    </p>
                  </div>
                </div>
              </div>
              <StatusBadge status={selectedInvoice.status} />
            </div>

            {/* Infos client et émetteur */}
            <div className="grid grid-cols-2 gap-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-xl">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Facturé à</p>
                <p className="font-semibold text-lg">{selectedInvoice.client?.name || selectedInvoice.clientName}</p>
                <p className="text-sm text-gray-500">{selectedInvoice.client?.email || selectedInvoice.clientEmail}</p>
                <p className="text-sm text-gray-500">{selectedInvoice.client?.address || selectedInvoice.clientAddress}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Émetteur</p>
                <p className="font-semibold text-lg">ERP Pro Entreprise</p>
                <p className="text-sm text-gray-500">Cotonou, Bénin</p>
                <p className="text-sm text-gray-500">N° Fiscal : CM-EMP-001</p>
              </div>
            </div>

            {/* Lignes de facture */}
            <div className="overflow-x-auto">
              <table className="table mb-0">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th>Description</th>
                    <th className="text-center">Qté</th>
                    <th className="text-end">Prix unitaire</th>
                    <th className="text-end">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.items?.map((item, i) => (
                    <tr key={i} className="border-b">
                      <td className="font-medium">{item.name || item.description || `Article ${i + 1}`}</td>
                      <td className="text-center">{item.quantity}</td>
                      <td className="text-end">{formatCurrency(item.price)}</td>
                      <td className="text-end font-medium">{formatCurrency(item.quantity * item.price)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2">
                    <td colSpan="3" className="text-end text-gray-500">Sous-total HT</td>
                    <td className="text-end font-medium">{formatCurrency(selectedInvoice.subtotal)}</td>
                  </tr>
                  <tr>
                    <td colSpan="3" className="text-end text-gray-500">TVA (18%)</td>
                    <td className="text-end">{formatCurrency(selectedInvoice.tax)}</td>
                  </tr>
                  <tr className="bg-green-50 dark:bg-green-900/20">
                    <td colSpan="3" className="text-end font-bold text-lg">Total TTC</td>
                    <td className="text-end font-bold text-xl text-green-600">{formatCurrency(selectedInvoice.total)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Notes */}
            {selectedInvoice.notes && (
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
                <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
                  <i className="bi bi-sticky mr-2"></i>
                  {selectedInvoice.notes}
                </p>
              </div>
            )}

            {/* Conditions */}
            {selectedInvoice.terms && (
              <p className="text-xs text-gray-500 italic">
                <i className="bi bi-info-circle mr-1"></i>
                {selectedInvoice.terms}
              </p>
            )}

            {/* Actions */}
            <div className="flex justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
              <div className="flex gap-2">
                {selectedInvoice.status !== "paid" && selectedInvoice.status !== "cancelled" && (
                  <button
                    onClick={() => {
                      handleStatusChange(selectedInvoice.id, "paid");
                      setShowModal(false);
                    }}
                    className="btn btn-success"
                  >
                    <i className="bi bi-check-circle mr-2"></i>
                    Marquer comme payée
                  </button>
                )}
                {selectedInvoice.status !== "cancelled" && (
                  <button
                    onClick={() => {
                      handleStatusChange(selectedInvoice.id, "cancelled");
                      setShowModal(false);
                    }}
                    className="btn btn-outline-danger"
                  >
                    <i className="bi bi-x-circle mr-2"></i>
                    Annuler la facture
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleDuplicate(selectedInvoice)}
                  className="btn btn-outline-secondary"
                >
                  <i className="bi bi-copy mr-2"></i>
                  Dupliquer
                </button>
                <button onClick={() => handleDownloadPDF(selectedInvoice)} className="btn btn-primary">
                  <i className="bi bi-download mr-2"></i>
                  Télécharger PDF
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ============ MODAL CONFIRMATION SUPPRESSION ============ */}
      <Modal
        show={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setInvoiceToDelete(null);
        }}
        title=""
        size="sm"
      >
        <div className="text-center">
          <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <i className="bi bi-exclamation-triangle-fill text-2xl text-white"></i>
          </div>
          <h3 className="text-lg font-bold">Confirmer la suppression</h3>
          <p className="text-sm text-gray-500 mt-2">
            Êtes-vous sûr de vouloir supprimer définitivement cette facture ?
          </p>
          <p className="text-xs text-red-500 mt-1">Cette action est irréversible.</p>
          <div className="flex justify-center gap-3 mt-6">
            <button
              onClick={() => {
                setShowDeleteConfirm(false);
                setInvoiceToDelete(null);
              }}
              className="btn btn-outline-secondary"
            >
              Annuler
            </button>
            <button onClick={handleDelete} className="btn btn-danger">
              <i className="bi bi-trash mr-2"></i>
              Supprimer
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}