// frontend/src/pages/stock/Stock.jsx
import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import API from "../../services/api";
import Modal from "../../components/ui/Modal";
import * as XLSX from "xlsx";

// ============ CONSTANTES ============
const CATEGORIES = ["Informatique", "Fournitures", "Mobilier", "Équipement", "Marketing", "Production", "Autre"];
const UNITS = ["pièce", "kg", "litre", "mètre", "carton", "boîte", "pack", "rouleau"];

const STATUS_CONFIG = {
  out: {
    label: "Rupture",
    color: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800",
    icon: "bi-exclamation-triangle-fill",
    dot: "bg-red-500",
    gradient: "from-red-500 to-rose-600",
    cardBorder: "border-l-red-500"
  },
  low: {
    label: "Stock faible",
    color: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800",
    icon: "bi-exclamation-circle-fill",
    dot: "bg-orange-500",
    gradient: "from-orange-500 to-amber-600",
    cardBorder: "border-l-orange-500"
  },
  ok: {
    label: "Stock OK",
    color: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800",
    icon: "bi-check-circle-fill",
    dot: "bg-green-500",
    gradient: "from-green-500 to-emerald-600",
    cardBorder: "border-l-green-500"
  }
};

const EMPTY_FORM = {
  name: "", category: "", quantity: 0, minStock: 10,
  price: 0, unit: "pièce", description: "", supplier: ""
};

// ============ SOUS-COMPOSANTS ============

/**
 * Résumé statistique enrichi
 */
function StockSummary({ products }) {
  const totalValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
  const lowStock = products.filter(p => p.quantity > 0 && p.quantity <= p.minStock).length;
  const outOfStock = products.filter(p => p.quantity <= 0).length;
  const totalProducts = products.length;
  const averageValue = totalProducts > 0 ? totalValue / totalProducts : 0;

  const stats = [
    {
      label: "Total produits",
      value: totalProducts,
      icon: "bi-box-seam-fill",
      gradient: "from-blue-500 to-cyan-600",
      bg: "bg-blue-50 dark:bg-blue-900/20",
      text: "text-blue-600 dark:text-blue-400"
    },
    {
      label: "Valeur totale",
      value: `${totalValue.toLocaleString()} FCFA`,
      icon: "bi-cash-stack",
      gradient: "from-emerald-500 to-teal-600",
      bg: "bg-emerald-50 dark:bg-emerald-900/20",
      text: "text-emerald-600 dark:text-emerald-400",
      isCurrency: true
    },
    {
      label: "Stock faible",
      value: lowStock,
      icon: "bi-exclamation-triangle-fill",
      gradient: "from-orange-500 to-amber-600",
      bg: "bg-orange-50 dark:bg-orange-900/20",
      text: "text-orange-600 dark:text-orange-400"
    },
    {
      label: "En rupture",
      value: outOfStock,
      icon: "bi-x-circle-fill",
      gradient: "from-red-500 to-rose-600",
      bg: "bg-red-50 dark:bg-red-900/20",
      text: "text-red-600 dark:text-red-400"
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, i) => (
        <div
          key={i}
          className={`relative overflow-hidden ${stat.bg} rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all group`}
        >
          <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${stat.gradient} opacity-10 rounded-bl-full transition-transform group-hover:scale-150`}></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium uppercase tracking-wider opacity-80">{stat.label}</span>
              <i className={`bi ${stat.icon} text-lg ${stat.text}`}></i>
            </div>
            <div className={`font-bold ${stat.isCurrency ? "text-base" : "text-2xl"} ${stat.text}`}>{stat.value}</div>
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
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.ok;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${config.color}`}>
      <span className={`w-2 h-2 rounded-full ${config.dot} ${status === "ok" ? "animate-pulse" : ""}`}></span>
      <i className={`bi ${config.icon} text-xs`}></i>
      {config.label}
    </span>
  );
}

/**
 * Carte produit améliorée
 */
function ProductCard({ product, onIn, onOut, onDelete, onEdit }) {
  const status = product.quantity <= 0 ? "out" : product.quantity <= product.minStock ? "low" : "ok";
  const config = STATUS_CONFIG[status];

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all group hover:-translate-y-1 border-l-4 ${config.cardBorder} cursor-pointer`} onClick={() => onEdit(product)}>
      {/* En-tête */}
      <div className="p-5 pb-0">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 bg-gradient-to-br ${config.gradient} rounded-xl flex items-center justify-center shadow-lg`}>
              <i className="bi bi-box-seam text-xl text-white"></i>
            </div>
            <div>
              <h3 className="font-semibold text-lg truncate">{product.name}</h3>
              <p className="text-xs text-gray-500">{product.category || "Non catégorisé"}</p>
            </div>
          </div>
          <StatusBadge status={status} />
        </div>
      </div>

      {/* Détails */}
      <div className="px-5 py-4 mt-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-xs text-gray-400 uppercase">Quantité</span>
            <p className={`font-bold text-lg ${status === "out" ? "text-red-600" : status === "low" ? "text-orange-600" : "text-green-600"}`}>
              {product.quantity} <span className="text-sm font-normal text-gray-400">{product.unit}</span>
            </p>
          </div>
          <div>
            <span className="text-xs text-gray-400 uppercase">Prix unitaire</span>
            <p className="font-semibold">{product.price?.toLocaleString()} FCFA</p>
          </div>
          <div className="col-span-2">
            <span className="text-xs text-gray-400 uppercase">Valeur totale</span>
            <p className="font-bold text-indigo-600 dark:text-indigo-400">{(product.price * product.quantity).toLocaleString()} FCFA</p>
          </div>
        </div>
        {product.supplier && (
          <div className="mt-2 text-xs text-gray-400 truncate">
            <i className="bi bi-truck mr-1"></i> {product.supplier}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900/50 rounded-b-2xl border-t border-gray-100 dark:border-gray-700 flex gap-1" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => onIn(product)} className="flex-1 btn btn-sm btn-outline-success" title="Entrée">
          <i className="bi bi-plus-circle mr-1"></i> Entrée
        </button>
        <button onClick={() => onOut(product)} className="flex-1 btn btn-sm btn-outline-danger" title="Sortie">
          <i className="bi bi-dash-circle mr-1"></i> Sortie
        </button>
        <button onClick={() => onEdit(product)} className="btn btn-sm btn-outline-primary" title="Modifier">
          <i className="bi bi-pencil"></i>
        </button>
        <button onClick={() => onDelete(product.id)} className="btn btn-sm btn-outline-danger" title="Supprimer">
          <i className="bi bi-trash"></i>
        </button>
      </div>
    </div>
  );
}

/**
 * Formulaire produit repensé
 */
function ProductForm({ form, setForm, errors, isEditing }) {
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className={`w-16 h-16 bg-gradient-to-br ${isEditing ? "from-amber-500 to-orange-600" : "from-indigo-500 to-blue-600"} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
          <i className="bi bi-box-seam text-3xl text-white"></i>
        </div>
        <h3 className="text-2xl font-bold">{isEditing ? "Modifier le produit" : "Nouveau produit"}</h3>
        <p className="text-gray-500 mt-1">{isEditing ? `Modification de "${form.name}"` : "Ajoutez un nouveau produit au stock"}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Nom */}
        <div className="md:col-span-2">
          <label className="form-label font-medium">
            <i className="bi bi-tag-fill mr-2 text-indigo-500"></i> Nom du produit *
          </label>
          <input
            type="text"
            className={`form-control form-control-lg ${errors.name ? "is-invalid" : ""}`}
            placeholder="ex: Clé USB 64Go SanDisk"
            value={form.name}
            onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors({ ...errors, name: "" }); }}
          />
          {errors.name && <div className="invalid-feedback">{errors.name}</div>}
        </div>

        {/* Catégorie + Unité */}
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-grid-fill mr-2 text-indigo-500"></i> Catégorie
          </label>
          <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="">Sélectionner</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-rulers mr-2 text-indigo-500"></i> Unité
          </label>
          <select className="form-select" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
            {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>

        {/* Quantité + Prix */}
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-plus-slash-minus mr-2 text-indigo-500"></i> Quantité initiale
          </label>
          <input type="number" className="form-control" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
        </div>
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-cash-stack mr-2 text-indigo-500"></i> Prix unitaire (FCFA)
          </label>
          <div className="input-group">
            <input type="number" className={`form-control ${errors.price ? "is-invalid" : ""}`} min="0" placeholder="0" value={form.price} onChange={(e) => { setForm({ ...form, price: Number(e.target.value) }); setErrors({ ...errors, price: "" }); }} />
            <span className="input-group-text">FCFA</span>
          </div>
          {errors.price && <div className="invalid-feedback">{errors.price}</div>}
        </div>

        {/* Stock min + Aperçu valeur */}
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-exclamation-diamond-fill mr-2 text-indigo-500"></i> Stock minimum
          </label>
          <input type="number" className="form-control" min="0" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })} />
          <small className="text-gray-500 mt-1 block">Alerte déclenchée sous ce seuil</small>
        </div>
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-eye-fill mr-2 text-indigo-500"></i> Valeur totale estimée
          </label>
          <div className="form-control bg-gray-50 dark:bg-gray-900 font-semibold text-indigo-600 dark:text-indigo-400 text-lg">
            {(form.price * form.quantity).toLocaleString()} FCFA
          </div>
        </div>

        {/* Fournisseur + Description */}
        <div className="md:col-span-2">
          <label className="form-label font-medium">
            <i className="bi bi-truck mr-2 text-indigo-500"></i> Fournisseur
          </label>
          <input type="text" className="form-control" placeholder="Nom du fournisseur (optionnel)" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className="form-label font-medium">
            <i className="bi bi-card-text mr-2 text-indigo-500"></i> Description
          </label>
          <textarea className="form-control" rows="2" placeholder="Description du produit (optionnel)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
      </div>
    </div>
  );
}

// ============ COMPOSANT PRINCIPAL ============

export default function Stock() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "table"
  const [movementType, setMovementType] = useState("IN");
  const [movementQuantity, setMovementQuantity] = useState(1);
  const [movementReason, setMovementReason] = useState("");
  const [filters, setFilters] = useState({ search: "", category: "", stockStatus: "" });
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append("search", filters.search);
      if (filters.category) params.append("category", filters.category);
      if (filters.stockStatus) params.append("stockStatus", filters.stockStatus);
      const res = await API.get(`/stock?${params.toString()}`);
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur chargement stock");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Le nom est obligatoire";
    if (form.price < 0) newErrors.price = "Le prix ne peut pas être négatif";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setIsEditing(false);
    setSelectedProduct(null);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    try {
      if (isEditing && selectedProduct) {
        await API.patch(`/stock/${selectedProduct.id}`, form);
        toast.success("✅ Produit modifié");
      } else {
        await API.post("/stock", form);
        toast.success("✅ Produit ajouté");
      }
      setShowFormModal(false);
      resetForm();
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur");
    }
  };

  const handleMovement = async () => {
    if (!selectedProduct || movementQuantity <= 0) return;
    try {
      await API.patch(`/stock/${selectedProduct.id}`, { type: movementType, quantity: movementQuantity, reason: movementReason });
      toast.success(`📦 Mouvement ${movementType === "IN" ? "d'entrée" : "de sortie"} enregistré`);
      setShowMovementModal(false);
      setMovementQuantity(1);
      setMovementReason("");
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur");
    }
  };

  const handleDelete = async () => {
    if (!productToDelete) return;
    try {
      await API.delete(`/stock/${productToDelete}`);
      toast.success("🗑️ Produit supprimé");
      setShowDeleteConfirm(false);
      setProductToDelete(null);
      loadProducts();
    } catch (err) {
      toast.error("Erreur suppression");
    }
  };

  const openEdit = (product) => {
    setSelectedProduct(product);
    setForm({
      name: product.name, category: product.category || "", quantity: product.quantity,
      minStock: product.minStock, price: product.price, unit: product.unit || "pièce",
      description: product.description || "", supplier: product.supplier || ""
    });
    setIsEditing(true);
    setShowFormModal(true);
  };

  const openMovementModal = (product, type) => {
    setSelectedProduct(product);
    setMovementType(type);
    setMovementQuantity(1);
    setMovementReason("");
    setShowMovementModal(true);
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(products.map(p => ({
      "Produit": p.name, "Catégorie": p.category, "Quantité": p.quantity, "Unité": p.unit,
      "Prix unitaire": p.price, "Valeur totale": p.price * p.quantity,
      "Stock min": p.minStock, "Statut": p.quantity <= 0 ? "Rupture" : p.quantity <= p.minStock ? "Faible" : "OK",
      "Fournisseur": p.supplier || "-"
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Stock");
    XLSX.writeFile(wb, `stock_${new Date().toISOString().split("T")[0]}.xlsx`);
    toast.success("📥 Export Excel téléchargé");
  };

  const hasActiveFilters = filters.search || filters.category || filters.stockStatus;

  return (
    <div className="p-6 animate-fade-in">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <i className="bi bi-box-seam text-2xl text-white"></i>
            </div>
            Gestion du Stock
          </h1>
          <p className="text-gray-500 mt-2">{products.length} produit{products.length !== 1 ? "s" : ""} référencé{products.length !== 1 ? "s" : ""}</p>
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
          <button onClick={() => { resetForm(); setShowFormModal(true); }} className="btn btn-primary shadow-lg"><i className="bi bi-plus-lg mr-2"></i> Nouveau Produit</button>
        </div>
      </div>

      {/* Résumé */}
      <StockSummary products={products} />

      {/* Filtres */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Recherche</label>
            <input type="text" className="form-control form-control-sm" placeholder="Nom du produit..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Catégorie</label>
            <select className="form-select form-select-sm" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
              <option value="">Toutes</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</label>
            <select className="form-select form-select-sm" value={filters.stockStatus} onChange={(e) => setFilters({ ...filters, stockStatus: e.target.value })}>
              <option value="">Tous</option>
              <option value="ok">Stock OK</option>
              <option value="low">Stock faible</option>
              <option value="out">En rupture</option>
            </select>
          </div>
          <div className="flex items-end">
            {hasActiveFilters && (
              <button onClick={() => setFilters({ search: "", category: "", stockStatus: "" })} className="btn btn-outline-secondary btn-sm w-full">
                <i className="bi bi-x-circle mr-1"></i> Réinitialiser
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Contenu */}
      {loading ? (
        <div className="flex justify-center py-20"><div className="loader"></div></div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border">
          <i className="bi bi-box2 text-6xl text-gray-300 mb-4 block"></i>
          <h3 className="text-xl font-semibold mb-2">Aucun produit</h3>
          <p className="text-gray-500 mb-4">Ajoutez votre premier produit au stock</p>
          <button onClick={() => { resetForm(); setShowFormModal(true); }} className="btn btn-primary"><i className="bi bi-plus-lg mr-2"></i> Ajouter un produit</button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map(p => (
            <ProductCard key={p.id} product={p}
              onIn={(prod) => openMovementModal(prod, "IN")}
              onOut={(prod) => openMovementModal(prod, "OUT")}
              onDelete={(id) => { setProductToDelete(id); setShowDeleteConfirm(true); }}
              onEdit={openEdit}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border overflow-hidden">
          <table className="w-full border-separate border-spacing-y-0">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr><th className="pe-10">Produit</th><th className="pe-10">Catégorie</th><th className="pe-10">Quantité</th><th className="pe-10">Prix U.</th><th className="pe-10">Valeur</th><th className="pe-10">Statut</th><th className="pe-10">Actions</th></tr>
            </thead>
            <tbody className="[&>tr>td]:py-4">
              {products.map(p => {
                const status = p.quantity <= 0 ? "out" : p.quantity <= p.minStock ? "low" : "ok";
                return (
                  <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer" onClick={() => openEdit(p)}>
                    <td><div className="font-medium">{p.name}</div><div className="text-xs text-gray-500">{p.supplier || ""}</div></td>
                    <td>{p.category || "-"}</td>
                    <td className={`font-bold ${status === "out" ? "text-red-600" : status === "low" ? "text-orange-600" : "text-green-600"}`}>{p.quantity} {p.unit}</td>
                    <td>{p.price?.toLocaleString()} FCFA</td>
                    <td className="font-semibold text-indigo-600">{(p.price * p.quantity).toLocaleString()} FCFA</td>
                    <td><StatusBadge status={status} /></td>
                    <td className="pe-4" onClick={e => e.stopPropagation()}>
                      <div className="flex gap-1">
                        <button onClick={() => openMovementModal(p, "IN")} className="btn btn-sm btn-outline-success"><i className="bi bi-plus-circle"></i></button>
                        <button onClick={() => openMovementModal(p, "OUT")} className="btn btn-sm btn-outline-danger"><i className="bi bi-dash-circle"></i></button>
                        <button onClick={() => openEdit(p)} className="btn btn-sm btn-outline-primary"><i className="bi bi-pencil"></i></button>
                        <button onClick={() => { setProductToDelete(p.id); setShowDeleteConfirm(true); }} className="btn btn-sm btn-outline-danger"><i className="bi bi-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      <Modal show={showFormModal} onClose={() => setShowFormModal(false)} title="" size="lg">
        <ProductForm form={form} setForm={setForm} errors={errors} isEditing={isEditing} />
        <div className="flex justify-end gap-3 mt-8 pt-6 border-t">
          <button onClick={() => { setShowFormModal(false); resetForm(); }} className="btn btn-outline-secondary">Annuler</button>
          <button onClick={handleSubmit} className="btn btn-primary btn-lg">
            {isEditing ? <><i className="bi bi-pencil mr-2"></i> Mettre à jour</> : <><i className="bi bi-plus-lg mr-2"></i> Ajouter le produit</>}
          </button>
        </div>
      </Modal>

      <Modal show={showMovementModal} onClose={() => setShowMovementModal(false)} title="" size="md">
        {selectedProduct && (
          <div className="space-y-6">
            <div className="text-center">
              <div className={`w-14 h-14 bg-gradient-to-br ${movementType === "IN" ? "from-green-500 to-emerald-600" : "from-red-500 to-rose-600"} rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg`}>
                <i className={`bi bi-arrow-${movementType === "IN" ? "down" : "up"}-circle text-2xl text-white`}></i>
              </div>
              <h3 className="text-xl font-bold">{movementType === "IN" ? "Entrée de stock" : "Sortie de stock"}</h3>
              <p className="text-gray-500 mt-1"><strong>{selectedProduct.name}</strong> • Stock: <span className="font-bold text-blue-600">{selectedProduct.quantity} {selectedProduct.unit}</span></p>
            </div>

            <div>
              <label className="form-label font-medium">Type</label>
              <div className="flex gap-3">
                <button onClick={() => setMovementType("IN")} className={`flex-1 py-4 rounded-xl font-semibold text-lg transition-all ${movementType === "IN" ? "bg-green-500 text-white shadow-lg scale-105" : "bg-gray-100 dark:bg-gray-700 text-gray-600"}`}>
                  <i className="bi bi-arrow-down-circle mr-2"></i> Entrée
                </button>
                <button onClick={() => setMovementType("OUT")} className={`flex-1 py-4 rounded-xl font-semibold text-lg transition-all ${movementType === "OUT" ? "bg-red-500 text-white shadow-lg scale-105" : "bg-gray-100 dark:bg-gray-700 text-gray-600"}`}>
                  <i className="bi bi-arrow-up-circle mr-2"></i> Sortie
                </button>
              </div>
            </div>

            <div>
              <label className="form-label font-medium">Quantité</label>
              <input type="number" className="form-control form-control-lg text-center text-2xl font-bold" min="1" value={movementQuantity} onChange={(e) => setMovementQuantity(Number(e.target.value))} />
            </div>

            <div>
              <label className="form-label font-medium">Motif</label>
              <select className="form-select" value={movementReason} onChange={(e) => setMovementReason(e.target.value)}>
                <option value="">Sélectionner</option>
                {movementType === "IN" ? (
                  <><option value="Achat">📦 Achat fournisseur</option><option value="Retour">↩️ Retour client</option><option value="Ajustement">⚙️ Ajustement inventaire</option></>
                ) : (
                  <><option value="Vente">💰 Vente</option><option value="Utilisation">🔧 Utilisation interne</option><option value="Perte">💔 Perte/Casse</option><option value="Ajustement">⚙️ Ajustement inventaire</option></>
                )}
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button onClick={() => setShowMovementModal(false)} className="btn btn-outline-secondary btn-lg">Annuler</button>
              <button onClick={handleMovement} className={`btn btn-lg ${movementType === "IN" ? "btn-success" : "btn-danger"}`} disabled={movementQuantity <= 0 || !movementReason}>
                <i className={`bi bi-${movementType === "IN" ? "plus" : "dash"}-circle mr-2`}></i>
                Valider {movementType === "IN" ? "l'entrée" : "la sortie"}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal show={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="" size="sm">
        <div className="text-center">
          <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center mx-auto mb-3"><i className="bi bi-exclamation-triangle-fill text-2xl text-white"></i></div>
          <h3 className="text-lg font-bold">Confirmer la suppression</h3>
          <p className="text-sm text-gray-500 mt-2">Supprimer définitivement ce produit ?</p>
          <div className="flex justify-center gap-3 mt-6">
            <button onClick={() => setShowDeleteConfirm(false)} className="btn btn-outline-secondary">Annuler</button>
            <button onClick={handleDelete} className="btn btn-danger"><i className="bi bi-trash mr-2"></i> Supprimer</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}