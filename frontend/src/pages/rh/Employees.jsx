// frontend/src/pages/rh/Employees.jsx
import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";
import Modal from "../../components/ui/Modal";
import * as XLSX from "xlsx";

// ============ CONSTANTES ============
const DEPARTMENTS = [
  "Direction", "Commercial", "Marketing", "Informatique", 
  "Ressources Humaines", "Comptabilité", "Logistique", "Production"
];

const CONTRACT_TYPES = ["CDI", "CDD", "Freelance", "Stage", "Intérim", "Alternance"];

const STATUS_CONFIG = {
  active: {
    bg: "bg-green-50 dark:bg-green-900/20",
    text: "text-green-700 dark:text-green-400",
    border: "border-green-200 dark:border-green-800",
    icon: "bi-check-circle-fill",
    dot: "bg-green-500",
    gradient: "from-green-500 to-emerald-600"
  },
  inactive: {
    bg: "bg-gray-50 dark:bg-gray-900/20",
    text: "text-gray-700 dark:text-gray-400",
    border: "border-gray-200 dark:border-gray-800",
    icon: "bi-x-circle-fill",
    dot: "bg-gray-500",
    gradient: "from-gray-500 to-gray-600"
  },
  suspended: {
    bg: "bg-red-50 dark:bg-red-900/20",
    text: "text-red-700 dark:text-red-400",
    border: "border-red-200 dark:border-red-800",
    icon: "bi-pause-circle-fill",
    dot: "bg-red-500",
    gradient: "from-red-500 to-rose-600"
  }
};

const CONTRACT_COLORS = {
  CDI: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800",
  CDD: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800",
  Freelance: "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800",
  Stage: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800",
  Intérim: "bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-900/20 dark:text-cyan-400 dark:border-cyan-800",
  Alternance: "bg-pink-100 text-pink-700 border-pink-200 dark:bg-pink-900/20 dark:text-pink-400 dark:border-pink-800"
};

const EMPTY_FORM = {
  name: "",
  email: "",
  position: "",
  salary: "",
  department: "",
  phone: "",
  address: "",
  startDate: "",
  contractType: "CDI",
  status: "active"
};

// ============ SOUS-COMPOSANTS ============

/**
 * Avatar avec initiales
 */
function EmployeeAvatar({ employee, size = "md" }) {
  const sizes = { sm: "w-8 h-8 text-xs", md: "w-10 h-10 text-sm", lg: "w-16 h-16 text-xl" };
  const initials = employee.name
    ?.split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "??";

  return (
    <div className={`${sizes[size]} bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg`}
      title={employee.name}>
      {initials}
    </div>
  );
}

/**
 * Badge de statut
 */
function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.inactive;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${config.bg} ${config.text} ${config.border}`}>
      <span className={`w-2 h-2 rounded-full ${config.dot} ${status === "active" ? "animate-pulse" : ""}`}></span>
      <i className={`bi ${config.icon} text-xs`}></i>
      {status === "active" ? "Actif" : status === "suspended" ? "Suspendu" : "Inactif"}
    </span>
  );
}

/**
 * Badge de contrat
 */
function ContractBadge({ type }) {
  const colorClass = CONTRACT_COLORS[type] || CONTRACT_COLORS.CDI;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${colorClass}`}>
      <i className="bi bi-file-earmark-text text-xs"></i>
      {type}
    </span>
  );
}

/**
 * Résumé statistique
 */
function EmployeeSummary({ employees }) {
  const total = employees.length;
  const active = employees.filter(e => e.status === "active").length;
  const departmentsCount = new Set(employees.map(e => e.department).filter(Boolean)).size;
  const cdiCount = employees.filter(e => e.contractType === "CDI").length;

  const stats = [
    { label: "Total employés", value: total, icon: "bi-people-fill", gradient: "from-blue-500 to-cyan-600", bg: "bg-blue-50 dark:bg-blue-900/20", text: "text-blue-600 dark:text-blue-400" },
    { label: "Actifs", value: active, icon: "bi-person-check-fill", gradient: "from-green-500 to-emerald-600", bg: "bg-green-50 dark:bg-green-900/20", text: "text-green-600 dark:text-green-400" },
    { label: "Départements", value: departmentsCount, icon: "bi-diagram-3-fill", gradient: "from-purple-500 to-violet-600", bg: "bg-purple-50 dark:bg-purple-900/20", text: "text-purple-600 dark:text-purple-400" },
    { label: "CDI", value: cdiCount, icon: "bi-shield-check", gradient: "from-amber-500 to-orange-600", bg: "bg-amber-50 dark:bg-amber-900/20", text: "text-amber-600 dark:text-amber-400" },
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

/**
 * Formulaire employé
 */
function EmployeeForm({ form, setForm, errors, isEditing }) {
  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="text-center mb-8">
        <div className={`w-16 h-16 bg-gradient-to-br ${isEditing ? "from-amber-500 to-orange-600" : "from-purple-500 to-pink-600"} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
          <i className={`bi ${isEditing ? "bi-pencil-fill" : "bi-person-plus-fill"} text-3xl text-white`}></i>
        </div>
        <h3 className="text-2xl font-bold">{isEditing ? "Modifier l'employé" : "Nouvel employé"}</h3>
        <p className="text-gray-500 mt-1">
          {isEditing ? `Modification de "${form.name}"` : "Remplissez les informations de l'employé"}
        </p>
      </div>

      {/* Champs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Nom complet */}
        <div className="md:col-span-2">
          <label className="form-label font-medium">
            <i className="bi bi-person-fill mr-2 text-purple-500"></i> Nom complet *
          </label>
          <input
            type="text"
            className={`form-control form-control-lg ${errors.name ? "is-invalid" : ""}`}
            placeholder="Prénom et Nom"
            value={form.name}
            onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors({ ...errors, name: "" }); }}
          />
          {errors.name && <div className="invalid-feedback">{errors.name}</div>}
        </div>

        {/* Email */}
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-envelope-fill mr-2 text-blue-500"></i> Email *
          </label>
          <input
            type="email"
            className={`form-control ${errors.email ? "is-invalid" : ""}`}
            placeholder="employe@exemple.com"
            value={form.email}
            onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors({ ...errors, email: "" }); }}
          />
          {errors.email && <div className="invalid-feedback">{errors.email}</div>}
        </div>

        {/* Téléphone */}
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-telephone-fill mr-2 text-green-500"></i> Téléphone
          </label>
          <div className="input-group">
            <span className="input-group-text">+229</span>
            <input
              type="tel"
              className="form-control"
              placeholder="XX XX XX XX"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
        </div>

        {/* Poste */}
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-briefcase-fill mr-2 text-indigo-500"></i> Poste *
          </label>
          <input
            type="text"
            className={`form-control ${errors.position ? "is-invalid" : ""}`}
            placeholder="Intitulé du poste"
            value={form.position}
            onChange={(e) => { setForm({ ...form, position: e.target.value }); setErrors({ ...errors, position: "" }); }}
          />
          {errors.position && <div className="invalid-feedback">{errors.position}</div>}
        </div>

        {/* Département */}
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-diagram-3-fill mr-2 text-orange-500"></i> Département *
          </label>
          <select
            className={`form-select ${errors.department ? "is-invalid" : ""}`}
            value={form.department}
            onChange={(e) => { setForm({ ...form, department: e.target.value }); setErrors({ ...errors, department: "" }); }}
          >
            <option value="">Sélectionner un département</option>
            {DEPARTMENTS.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          {errors.department && <div className="invalid-feedback">{errors.department}</div>}
        </div>

        {/* Salaire */}
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-cash-stack mr-2 text-emerald-500"></i> Salaire brut (FCFA) *
          </label>
          <div className="input-group">
            <input
              type="number"
              className={`form-control ${errors.salary ? "is-invalid" : ""}`}
              min="0"
              placeholder="0"
              value={form.salary}
              onChange={(e) => { setForm({ ...form, salary: Number(e.target.value) }); setErrors({ ...errors, salary: "" }); }}
            />
            <span className="input-group-text">FCFA</span>
          </div>
          {errors.salary && <div className="invalid-feedback">{errors.salary}</div>}
          {form.salary > 0 && (
            <small className="text-gray-500 mt-1 block">
              <i className="bi bi-info-circle mr-1"></i>
              Net estimé : {(form.salary * 0.85).toLocaleString()} FCFA (après charges ~15%)
            </small>
          )}
        </div>

        {/* Type de contrat */}
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-file-earmark-text-fill mr-2 text-cyan-500"></i> Type de contrat
          </label>
          <select
            className="form-select"
            value={form.contractType}
            onChange={(e) => setForm({ ...form, contractType: e.target.value })}
          >
            {CONTRACT_TYPES.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Date d'embauche */}
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-calendar3 mr-2 text-red-500"></i> Date d'embauche
          </label>
          <input
            type="date"
            className="form-control"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          />
        </div>

        {/* Statut */}
        <div>
          <label className="form-label font-medium">
            <i className="bi bi-toggle-on mr-2 text-gray-500"></i> Statut
          </label>
          <select
            className="form-select"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="active">✅ Actif</option>
            <option value="inactive">⏸️ Inactif</option>
            <option value="suspended">🚫 Suspendu</option>
          </select>
        </div>

        {/* Adresse */}
        <div className="md:col-span-2">
          <label className="form-label font-medium">
            <i className="bi bi-geo-alt-fill mr-2 text-pink-500"></i> Adresse
          </label>
          <textarea
            className="form-control"
            rows="2"
            placeholder="Adresse complète (optionnel)"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}

// ============ COMPOSANT PRINCIPAL ============

export default function Employees() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "table"
  const [filters, setFilters] = useState({ search: "", department: "", status: "" });
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // Chargement
  const loadEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append("search", filters.search);
      if (filters.department) params.append("department", filters.department);
      if (filters.status) params.append("status", filters.status);

      const res = await API.get(`/rh/employees?${params.toString()}`);
      setEmployees(res.data);
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors du chargement des employés");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { loadEmployees(); }, [loadEmployees]);

  // Validation
  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Le nom est requis";
    if (!form.email.trim()) newErrors.email = "L'email est requis";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = "Format email invalide";
    if (!form.position.trim()) newErrors.position = "Le poste est requis";
    if (!form.salary || form.salary <= 0) newErrors.salary = "Le salaire doit être supérieur à 0";
    if (!form.department) newErrors.department = "Le département est requis";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // CRUD
  const resetForm = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setIsEditing(false);
    setSelectedEmployee(null);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (employee) => {
    setSelectedEmployee(employee);
    setForm({
      name: employee.name || "",
      email: employee.email || "",
      position: employee.position || "",
      salary: employee.salary || "",
      department: employee.department || "",
      phone: employee.phone || "",
      address: employee.address || "",
      startDate: employee.startDate || "",
      contractType: employee.contractType || "CDI",
      status: employee.status || "active"
    });
    setIsEditing(true);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    try {
      if (isEditing && selectedEmployee) {
        await API.patch(`/rh/employees/${selectedEmployee.id}`, form);
        toast.success("✅ Employé mis à jour avec succès");
      } else {
        await API.post("/rh/employees", form);
        toast.success("✅ Employé ajouté avec succès");
      }
      setShowModal(false);
      resetForm();
      loadEmployees();
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors de l'enregistrement");
    }
  };

  const handleDelete = async () => {
    if (!employeeToDelete) return;
    try {
      await API.delete(`/rh/employees/${employeeToDelete}`);
      toast.success("🗑️ Employé supprimé");
      setShowDeleteConfirm(false);
      setEmployeeToDelete(null);
      loadEmployees();
    } catch (err) {
      toast.error("Erreur lors de la suppression");
    }
  };

  // Export Excel
  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(employees.map(emp => ({
      "Nom": emp.name,
      "Email": emp.email,
      "Poste": emp.position,
      "Salaire brut": emp.salary,
      "Salaire net estimé": Math.round(emp.salary * 0.85),
      "Département": emp.department,
      "Téléphone": emp.phone || "-",
      "Type de contrat": emp.contractType,
      "Statut": emp.status,
      "Date d'embauche": emp.startDate ? new Date(emp.startDate).toLocaleDateString("fr-FR") : "-"
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Employés");
    XLSX.writeFile(wb, `employes_${new Date().toISOString().split("T")[0]}.xlsx`);
    toast.success("📥 Export Excel téléchargé");
  };

  // Formatage date
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <div className="p-6 animate-fade-in">
      {/* ============ EN-TÊTE ============ */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
              <i className="bi bi-people-fill text-2xl text-white"></i>
            </div>
            Gestion des Employés
          </h1>
          <p className="text-gray-500 mt-2">
            {employees.length} employé{employees.length !== 1 ? "s" : ""} •{" "}
            {employees.filter(e => e.status === "active").length} actif{employees.filter(e => e.status === "active").length !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Toggle vue */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border flex">
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === "grid" ? "bg-purple-500 text-white shadow" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <i className="bi bi-grid-3x3-gap-fill mr-1"></i> Cartes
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

          <button onClick={exportToExcel} className="btn btn-outline-success">
            <i className="bi bi-file-earmark-excel mr-2"></i>
            Export
          </button>

          <button
            onClick={openCreateModal}
            className="btn btn-primary shadow-lg hover:shadow-xl transition-all"
          >
            <i className="bi bi-person-plus mr-2"></i>
            Nouvel Employé
          </button>
        </div>
      </div>

      {/* ============ RÉSUMÉ ============ */}
      <EmployeeSummary employees={employees} />

      {/* ============ FILTRES ============ */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="md:col-span-2">
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">
              <i className="bi bi-search mr-1"></i> Recherche
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="Nom, email, téléphone..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Département</label>
            <select
              className="form-select"
              value={filters.department}
              onChange={(e) => setFilters({ ...filters, department: e.target.value })}
            >
              <option value="">Tous</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</label>
            <select
              className="form-select"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">Tous</option>
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
              <option value="suspended">Suspendu</option>
            </select>
          </div>
          <div className="flex items-end">
            {(filters.search || filters.department || filters.status) && (
              <button
                onClick={() => setFilters({ search: "", department: "", status: "" })}
                className="btn btn-sm btn-outline-secondary w-full"
              >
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
            <p className="text-gray-500">Chargement des employés...</p>
          </div>
        </div>
      ) : employees.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <i className="bi bi-people text-6xl text-gray-300 mb-4 block"></i>
          <h3 className="text-xl font-semibold mb-2">Aucun employé trouvé</h3>
          <p className="text-gray-500 mb-6">Essayez de modifier vos filtres ou ajoutez un nouvel employé</p>
          <button
            onClick={openCreateModal}
            className="btn btn-primary"
          >
            <i className="bi bi-person-plus mr-2"></i>
            Ajouter un employé
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* ============ VUE CARTES ============ */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {employees.map((emp) => (
            <div
              key={emp.id}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all group"
            >
              {/* En-tête carte */}
              <div className="p-5 pb-0">
                <div className="flex items-start justify-between mb-4">
                  <EmployeeAvatar employee={emp} size="lg" />
                  <StatusBadge status={emp.status} />
                </div>
                <h3 className="font-semibold text-lg truncate">{emp.name}</h3>
                <p className="text-sm text-gray-500 truncate">{emp.email}</p>
                <div className="mt-2 flex gap-2">
                  <ContractBadge type={emp.contractType} />
                  <span className="text-xs text-gray-400">{emp.department || "-"}</span>
                </div>
              </div>

              {/* Détails */}
              <div className="px-5 py-4 mt-3 border-t border-gray-100 dark:border-gray-700">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-gray-400 uppercase">Poste</span>
                    <p className="font-medium truncate">{emp.position || "-"}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400 uppercase">Salaire</span>
                    <p className="font-semibold text-green-600">{emp.salary?.toLocaleString()} FCFA</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-xs text-gray-400 uppercase">Embauché le</span>
                    <p className="font-medium">{formatDate(emp.startDate)}</p>
                  </div>
                  {emp.phone && (
                    <div className="col-span-2">
                      <span className="text-xs text-gray-400 uppercase">Téléphone</span>
                      <p className="font-medium">{emp.phone}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900/50 rounded-b-2xl border-t border-gray-100 dark:border-gray-700 flex gap-2">
                <button
                  onClick={() => openEditModal(emp)}
                  className="flex-1 btn btn-sm btn-outline-primary"
                  title="Modifier"
                >
                  <i className="bi bi-pencil"></i>
                </button>
                <button
                  onClick={() => navigate(`/rh/contracts?employee=${emp.id}`)}
                  className="btn btn-sm btn-outline-info"
                  title="Voir contrat"
                >
                  <i className="bi bi-file-earmark-text"></i>
                </button>
                <button
                  onClick={() => { setEmployeeToDelete(emp.id); setShowDeleteConfirm(true); }}
                  className="btn btn-sm btn-outline-danger"
                  title="Supprimer"
                >
                  <i className="bi bi-trash"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ============ VUE TABLEAU ============ */
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table table-hover mb-0">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50">
                  <th className="ps-4">Employé</th>
                  <th className="pe-10">Poste</th>
                  <th className="pe-10">Salaire</th>
                  <th className="pe-10">Département</th>
                  <th className="pe-10">Contrat</th>
                  <th className="pe-10">Statut</th>
                  <th className="pe-10">Embauché le</th>
                  <th className="pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr
                    key={emp.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                    onClick={() => openEditModal(emp)}
                  >
                    <td className="ps-4">
                      <div className="flex items-center gap-3">
                        <EmployeeAvatar employee={emp} size="md" />
                        <div>
                          <div className="font-medium">{emp.name}</div>
                          <div className="text-sm text-gray-500">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{emp.position || "-"}</td>
                    <td className="font-medium text-green-600">{emp.salary?.toLocaleString()} FCFA</td>
                    <td>{emp.department || "-"}</td>
                    <td><ContractBadge type={emp.contractType} /></td>
                    <td><StatusBadge status={emp.status} /></td>
                    <td className="text-sm text-gray-500">{formatDate(emp.startDate)}</td>
                    <td className="pe-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-1">
                        <button onClick={() => openEditModal(emp)} className="btn btn-sm btn-outline-primary" title="Modifier">
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button onClick={() => navigate(`/rh/contracts?employee=${emp.id}`)} className="btn btn-sm btn-outline-info" title="Contrat">
                          <i className="bi bi-file-earmark-text"></i>
                        </button>
                        <button onClick={() => { setEmployeeToDelete(emp.id); setShowDeleteConfirm(true); }} className="btn btn-sm btn-outline-danger" title="Supprimer">
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============ MODAL FORMULAIRE ============ */}
      <Modal
        show={showModal}
        onClose={() => { setShowModal(false); resetForm(); }}
        title=""
        size="lg"
      >
        <EmployeeForm form={form} setForm={setForm} errors={errors} isEditing={isEditing} />
        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
          <button onClick={() => { setShowModal(false); resetForm(); }} className="btn btn-outline-secondary">
            Annuler
          </button>
          <button onClick={handleSubmit} className="btn btn-primary px-6">
            {isEditing ? (
              <><i className="bi bi-check-lg mr-2"></i> Mettre à jour</>
            ) : (
              <><i className="bi bi-person-plus mr-2"></i> Ajouter l'employé</>
            )}
          </button>
        </div>
      </Modal>

      {/* ============ MODAL CONFIRMATION SUPPRESSION ============ */}
      <Modal
        show={showDeleteConfirm}
        onClose={() => { setShowDeleteConfirm(false); setEmployeeToDelete(null); }}
        title=""
        size="sm"
      >
        <div className="text-center">
          <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <i className="bi bi-exclamation-triangle-fill text-2xl text-white"></i>
          </div>
          <h3 className="text-lg font-bold">Confirmer la suppression</h3>
          <p className="text-sm text-gray-500 mt-2">
            Êtes-vous sûr de vouloir supprimer définitivement cet employé ?
          </p>
          <p className="text-xs text-red-500 mt-1">Cette action est irréversible.</p>
          <div className="flex justify-center gap-3 mt-6">
            <button onClick={() => setShowDeleteConfirm(false)} className="btn btn-outline-secondary">
              Annuler
            </button>
            <button onClick={handleDelete} className="btn btn-danger">
              <i className="bi bi-trash mr-2"></i> Supprimer
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}