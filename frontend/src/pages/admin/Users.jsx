// frontend/src/pages/admin/Users.jsx
import { useState, useEffect, useContext } from "react";
import { toast } from "react-toastify";
import API from "../../services/api";
import Modal from "../../components/ui/Modal";
import { AuthContext } from "../../context/AuthContext";
import * as XLSX from "xlsx";

// ============ CONSTANTES ============
const ROLE_COLORS = {
  admin: {
    bg: "bg-red-50 dark:bg-red-900/20",
    text: "text-red-700 dark:text-red-400",
    border: "border-red-200 dark:border-red-800",
    icon: "bi-shield-lock-fill",
    gradient: "from-red-500 to-rose-600"
  },
  rh: {
    bg: "bg-purple-50 dark:bg-purple-900/20",
    text: "text-purple-700 dark:text-purple-400",
    border: "border-purple-200 dark:border-purple-800",
    icon: "bi-people-fill",
    gradient: "from-purple-500 to-violet-600"
  },
  comptable: {
    bg: "bg-blue-50 dark:bg-blue-900/20",
    text: "text-blue-700 dark:text-blue-400",
    border: "border-blue-200 dark:border-blue-800",
    icon: "bi-calculator-fill",
    gradient: "from-blue-500 to-cyan-600"
  },
  employe: {
    bg: "bg-green-50 dark:bg-green-900/20",
    text: "text-green-700 dark:text-green-400",
    border: "border-green-200 dark:border-green-800",
    icon: "bi-person-fill",
    gradient: "from-green-500 to-emerald-600"
  }
};

const EMPTY_FORM = {
  email: "",
  firstName: "",
  lastName: "",
  role: "employe",
  phone: "",
  department: "",
  position: "",
  password: ""
};

// ============ SOUS-COMPOSANTS ============

/**
 * Carte résumé des utilisateurs
 */
function UsersSummary({ users }) {
  const total = users.length;
  const active = users.filter(u => u.active).length;
  const inactive = total - active;
  const byRole = {
    admin: users.filter(u => u.role === "admin").length,
    rh: users.filter(u => u.role === "rh").length,
    comptable: users.filter(u => u.role === "comptable").length,
    employe: users.filter(u => u.role === "employe").length,
  };

  const stats = [
    { label: "Total", value: total, icon: "bi-people", color: "from-indigo-500 to-blue-600" },
    { label: "Actifs", value: active, icon: "bi-person-check", color: "from-green-500 to-emerald-600" },
    { label: "Inactifs", value: inactive, icon: "bi-person-x", color: "from-gray-500 to-gray-600" },
    { label: "Admins", value: byRole.admin, icon: "bi-shield-lock", color: "from-red-500 to-rose-600" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, i) => (
        <div
          key={i}
          className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all group"
        >
          <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${stat.color} opacity-10 rounded-bl-full transition-transform group-hover:scale-150`}></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">{stat.label}</span>
              <i className={`bi ${stat.icon} text-xl text-gray-400`}></i>
            </div>
            <div className="text-3xl font-bold">{stat.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Avatar avec initiales et gradient
 */
function UserAvatar({ user, size = "md" }) {
  const sizes = { sm: "w-8 h-8 text-xs", md: "w-10 h-10 text-sm", lg: "w-16 h-16 text-xl" };
  const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase();
  const roleColor = ROLE_COLORS[user.role] || ROLE_COLORS.employe;

  return (
    <div
      className={`${sizes[size]} bg-gradient-to-br ${roleColor.gradient} rounded-xl flex items-center justify-center text-white font-bold shadow-lg`}
      title={`${user.firstName} ${user.lastName}`}
    >
      {initials || "?"}
    </div>
  );
}

/**
 * Badge de rôle
 */
function RoleBadge({ role }) {
  const config = ROLE_COLORS[role] || ROLE_COLORS.employe;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${config.bg} ${config.text} ${config.border}`}>
      <i className={`bi ${config.icon} text-xs`}></i>
      {role.toUpperCase()}
    </span>
  );
}

/**
 * Badge de statut
 */
function StatusBadge({ active }) {
  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${
      active
        ? "bg-green-50 text-green-700 border border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
        : "bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
    }`}>
      <span className={`w-2 h-2 rounded-full ${active ? "bg-green-500 animate-pulse" : "bg-red-500"}`}></span>
      {active ? "Actif" : "Inactif"}
    </span>
  );
}

// ============ COMPOSANT PRINCIPAL ============

export default function Users() {
  const { user: currentUser } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    role: "",
    department: "",
    active: ""
  });
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [resetPassword, setResetPassword] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "table"

  // Charger les utilisateurs
  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const res = await API.get(`/users?${params.toString()}`);
      setUsers(res.data);
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors du chargement des utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [filters]);

  // Validation du formulaire
  const validateForm = () => {
    const errors = {};
    if (!form.email.trim()) errors.email = "L'email est requis";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = "Format email invalide";
    if (!form.firstName.trim()) errors.firstName = "Le prénom est requis";
    if (!form.lastName.trim()) errors.lastName = "Le nom est requis";
    if (!selectedUser && !form.password && form.password !== "") {
      // Le mot de passe est optionnel (généré automatiquement si vide)
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Créer/Mettre à jour
  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (selectedUser) {
        await API.patch(`/users/${selectedUser.id}`, {
          email: form.email,
          firstName: form.firstName,
          lastName: form.lastName,
          role: form.role,
          phone: form.phone,
          department: form.department,
          position: form.position
        });
        toast.success("✅ Utilisateur mis à jour");
      } else {
        await API.post("/users", form);
        toast.success("✅ Utilisateur créé avec succès");
      }
      setShowModal(false);
      resetForm();
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors de l'enregistrement");
    }
  };

  // Supprimer
  const handleDelete = async () => {
    if (!userToDelete) return;
    try {
      await API.delete(`/users/${userToDelete.id}`);
      toast.success("🗑️ Utilisateur supprimé");
      setShowDeleteConfirm(false);
      setUserToDelete(null);
      loadUsers();
    } catch (err) {
      toast.error("Erreur lors de la suppression");
    }
  };

  // Activer/Désactiver
  const handleToggleActive = async (userId) => {
    try {
      await API.patch(`/users/${userId}/toggle-active`);
      toast.success("Statut modifié");
      loadUsers();
    } catch (err) {
      toast.error("Erreur lors du changement de statut");
    }
  };

  // Reset password
  const handleResetPassword = async () => {
    if (!selectedUser || !resetPassword) return;
    try {
      await API.patch(`/users/${selectedUser.id}/admin-reset-password`, { newPassword: resetPassword });
      toast.success("🔑 Mot de passe réinitialisé");
      setShowResetModal(false);
      setResetPassword("");
    } catch (err) {
      toast.error("Erreur lors de la réinitialisation");
    }
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setFormErrors({});
    setSelectedUser(null);
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setForm({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      phone: user.phone || "",
      department: user.department || "",
      position: user.position || "",
      password: ""
    });
    setFormErrors({});
    setShowModal(true);
  };

  // Export Excel
  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(users.map(u => ({
      "Email": u.email,
      "Nom": u.lastName,
      "Prénom": u.firstName,
      "Rôle": u.role.toUpperCase(),
      "Département": u.department || "-",
      "Poste": u.position || "-",
      "Téléphone": u.phone || "-",
      "Actif": u.active ? "Oui" : "Non",
      "Créé le": new Date(u.createdAt).toLocaleDateString("fr-FR")
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Utilisateurs");
    XLSX.writeFile(wb, `utilisateurs_${new Date().toISOString().split("T")[0]}.xlsx`);
    toast.success("📥 Export Excel téléchargé");
  };

  // Formater la date
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("fr-FR", {
      day: "numeric", month: "short", year: "numeric"
    });
  };

  return (
    <div className="p-6 animate-fade-in">
      {/* ============ EN-TÊTE ============ */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
              <i className="bi bi-people-fill text-2xl text-white"></i>
            </div>
            Gestion des Utilisateurs
          </h1>
          <p className="text-gray-500 mt-2">
            {users.length} utilisateur{users.length !== 1 ? "s" : ""} •{" "}
            {users.filter(u => u.active).length} actif{users.filter(u => u.active).length !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Toggle vue */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border flex">
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === "grid" ? "bg-blue-500 text-white shadow" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <i className="bi bi-grid-3x3-gap-fill mr-1"></i> Cartes
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === "table" ? "bg-blue-500 text-white shadow" : "text-gray-500 hover:text-gray-700"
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
            onClick={() => { resetForm(); setShowModal(true); }}
            className="btn btn-primary shadow-lg hover:shadow-xl transition-all"
          >
            <i className="bi bi-person-plus mr-2"></i>
            Nouvel Utilisateur
          </button>
        </div>
      </div>

      {/* ============ RÉSUMÉ ============ */}
      <UsersSummary users={users} />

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
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Rôle</label>
            <select
              className="form-select"
              value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            >
              <option value="">Tous</option>
              <option value="admin">Admin</option>
              <option value="rh">RH</option>
              <option value="comptable">Comptable</option>
              <option value="employe">Employé</option>
            </select>
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Département</label>
            <select
              className="form-select"
              value={filters.department}
              onChange={(e) => setFilters({ ...filters, department: e.target.value })}
            >
              <option value="">Tous</option>
              <option value="Direction">Direction</option>
              <option value="Ressources Humaines">RH</option>
              <option value="Comptabilité">Comptabilité</option>
              <option value="Marketing">Marketing</option>
              <option value="Informatique">Informatique</option>
            </select>
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</label>
            <select
              className="form-select"
              value={filters.active}
              onChange={(e) => setFilters({ ...filters, active: e.target.value })}
            >
              <option value="">Tous</option>
              <option value="true">Actif</option>
              <option value="false">Inactif</option>
            </select>
          </div>
        </div>
        {/* Bouton reset rapide */}
        {(filters.search || filters.role || filters.department || filters.active) && (
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <button
              onClick={() => setFilters({ search: "", role: "", department: "", active: "" })}
              className="btn btn-sm btn-outline-secondary"
            >
              <i className="bi bi-x-circle mr-1"></i> Réinitialiser les filtres
            </button>
          </div>
        )}
      </div>

      {/* ============ CONTENU ============ */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="text-center">
            <div className="loader mb-4"></div>
            <p className="text-gray-500">Chargement des utilisateurs...</p>
          </div>
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <i className="bi bi-people text-6xl text-gray-300 mb-4 block"></i>
          <h3 className="text-xl font-semibold mb-2">Aucun utilisateur trouvé</h3>
          <p className="text-gray-500 mb-6">Essayez de modifier vos filtres ou créez un nouvel utilisateur</p>
          <button
            onClick={() => { resetForm(); setShowModal(true); }}
            className="btn btn-primary"
          >
            <i className="bi bi-person-plus mr-2"></i>
            Créer un utilisateur
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* ============ VUE CARTES ============ */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {users.map((user) => (
            <div
              key={user.id}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all group"
            >
              {/* En-tête carte */}
              <div className="p-5 pb-0">
                <div className="flex items-start justify-between mb-4">
                  <UserAvatar user={user} size="lg" />
                  <StatusBadge active={user.active} />
                </div>
                <h3 className="font-semibold text-lg truncate">
                  {user.firstName} {user.lastName}
                </h3>
                <p className="text-sm text-gray-500 truncate">{user.email}</p>
                <div className="mt-2">
                  <RoleBadge role={user.role} />
                </div>
              </div>

              {/* Détails */}
              <div className="px-5 py-4 mt-3 border-t border-gray-100 dark:border-gray-700">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-gray-400 uppercase">Département</span>
                    <p className="font-medium truncate">{user.department || "-"}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400 uppercase">Poste</span>
                    <p className="font-medium truncate">{user.position || "-"}</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-xs text-gray-400 uppercase">Créé le</span>
                    <p className="font-medium">{formatDate(user.createdAt)}</p>
                  </div>
                  {user.phone && (
                    <div className="col-span-2">
                      <span className="text-xs text-gray-400 uppercase">Téléphone</span>
                      <p className="font-medium">{user.phone}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900/50 rounded-b-2xl border-t border-gray-100 dark:border-gray-700 flex gap-2">
                <button
                  onClick={() => openEditModal(user)}
                  className="flex-1 btn btn-sm btn-outline-primary"
                  title="Modifier"
                >
                  <i className="bi bi-pencil"></i>
                </button>
                <button
                  onClick={() => handleToggleActive(user.id)}
                  className={`flex-1 btn btn-sm ${user.active ? "btn-outline-warning" : "btn-outline-success"}`}
                  title={user.active ? "Désactiver" : "Activer"}
                >
                  <i className={`bi ${user.active ? "bi-toggle-on" : "bi-toggle-off"}`}></i>
                </button>
                <button
                  onClick={() => { setSelectedUser(user); setShowResetModal(true); }}
                  className="btn btn-sm btn-outline-info"
                  title="Mot de passe"
                >
                  <i className="bi bi-key"></i>
                </button>
                {user.id !== currentUser?.id && (
                  <button
                    onClick={() => { setUserToDelete(user); setShowDeleteConfirm(true); }}
                    className="btn btn-sm btn-outline-danger"
                    title="Supprimer"
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ============ VUE TABLEAU ============ */
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-y-0">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50">
                  <th className="ps-4">Utilisateur</th>
                  <th className="pe-10">Rôle</th>
                  <th className="pe-10">Département</th>
                  <th className="pe-10">Poste</th>
                  <th className="pe-10">Statut</th>
                  <th className="pe-10">Créé le</th>
                  <th className="pe-10">Actions</th>
                </tr>
              </thead>
              <tbody className="[&>tr>td]:py-4">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer" onClick={() => openEditModal(user)}>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar user={user} size="md" />
                        <div>
                          <div className="font-medium">{user.firstName} {user.lastName}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4"><RoleBadge role={user.role} /></td>
                    <td className="py-4 px-4">{user.department || "-"}</td>
                    <td className="py-4 px-4">{user.position || "-"}</td>
                    <td className="py-4 px-4"><StatusBadge active={user.active} /></td>
                    <td className="text-sm text-gray-500">{formatDate(user.createdAt)}</td>
                    <td className="pe-4">
                      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => openEditModal(user)} className="btn btn-sm btn-outline-primary" title="Modifier">
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button onClick={() => handleToggleActive(user.id)} className={`btn btn-sm ${user.active ? "btn-outline-warning" : "btn-outline-success"}`} title={user.active ? "Désactiver" : "Activer"}>
                          <i className={`bi ${user.active ? "bi-toggle-on" : "bi-toggle-off"}`}></i>
                        </button>
                        <button onClick={() => { setSelectedUser(user); setShowResetModal(true); }} className="btn btn-sm btn-outline-info" title="Mot de passe">
                          <i className="bi bi-key"></i>
                        </button>
                        {user.id !== currentUser?.id && (
                          <button onClick={() => { setUserToDelete(user); setShowDeleteConfirm(true); }} className="btn btn-sm btn-outline-danger" title="Supprimer">
                            <i className="bi bi-trash"></i>
                          </button>
                        )}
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
        <div className="text-center mb-8">
          <div className={`w-16 h-16 bg-gradient-to-br ${selectedUser ? "from-amber-500 to-orange-600" : "from-blue-500 to-cyan-600"} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
            <i className={`bi ${selectedUser ? "bi-pencil-fill" : "bi-person-plus-fill"} text-3xl text-white`}></i>
          </div>
          <h3 className="text-2xl font-bold">{selectedUser ? "Modifier l'utilisateur" : "Nouvel utilisateur"}</h3>
          <p className="text-gray-500 mt-1">
            {selectedUser ? `Modification de ${selectedUser.firstName} ${selectedUser.lastName}` : "Remplissez les informations pour créer un compte"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Email */}
          <div>
            <label className="form-label font-medium">
              <i className="bi bi-envelope mr-1 text-blue-500"></i> Email *
            </label>
            <input
              type="email"
              className={`form-control ${formErrors.email ? "is-invalid" : ""}`}
              value={form.email}
              onChange={(e) => { setForm({ ...form, email: e.target.value }); setFormErrors({ ...formErrors, email: "" }); }}
              placeholder="utilisateur@exemple.com"
            />
            {formErrors.email && <div className="invalid-feedback">{formErrors.email}</div>}
          </div>

          {/* Rôle */}
          <div>
            <label className="form-label font-medium">
              <i className="bi bi-shield mr-1 text-purple-500"></i> Rôle *
            </label>
            <select
              className="form-select"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="employe">👤 Employé</option>
              <option value="rh">👥 RH</option>
              <option value="comptable">💰 Comptable</option>
              <option value="admin">🛡️ Admin</option>
            </select>
          </div>

          {/* Prénom */}
          <div>
            <label className="form-label font-medium">
              <i className="bi bi-person mr-1 text-green-500"></i> Prénom *
            </label>
            <input
              type="text"
              className={`form-control ${formErrors.firstName ? "is-invalid" : ""}`}
              value={form.firstName}
              onChange={(e) => { setForm({ ...form, firstName: e.target.value }); setFormErrors({ ...formErrors, firstName: "" }); }}
              placeholder="Prénom"
            />
            {formErrors.firstName && <div className="invalid-feedback">{formErrors.firstName}</div>}
          </div>

          {/* Nom */}
          <div>
            <label className="form-label font-medium">
              <i className="bi bi-person-fill mr-1 text-green-500"></i> Nom *
            </label>
            <input
              type="text"
              className={`form-control ${formErrors.lastName ? "is-invalid" : ""}`}
              value={form.lastName}
              onChange={(e) => { setForm({ ...form, lastName: e.target.value }); setFormErrors({ ...formErrors, lastName: "" }); }}
              placeholder="Nom"
            />
            {formErrors.lastName && <div className="invalid-feedback">{formErrors.lastName}</div>}
          </div>

          {/* Téléphone */}
          <div>
            <label className="form-label font-medium">
              <i className="bi bi-telephone mr-1 text-indigo-500"></i> Téléphone
            </label>
            <input
              type="tel"
              className="form-control"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+229 01 XX XX XX XX"
            />
          </div>

          {/* Département */}
          <div>
            <label className="form-label font-medium">
              <i className="bi bi-diagram-3 mr-1 text-orange-500"></i> Département
            </label>
            <select
              className="form-select"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            >
              <option value="">Sélectionner</option>
              <option value="Direction">Direction</option>
              <option value="Ressources Humaines">Ressources Humaines</option>
              <option value="Comptabilité">Comptabilité</option>
              <option value="Marketing">Marketing</option>
              <option value="Informatique">Informatique</option>
              <option value="Commercial">Commercial</option>
            </select>
          </div>

          {/* Poste */}
          <div>
            <label className="form-label font-medium">
              <i className="bi bi-briefcase mr-1 text-cyan-500"></i> Poste
            </label>
            <input
              type="text"
              className="form-control"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              placeholder="Intitulé du poste"
            />
          </div>

          {/* Mot de passe (création uniquement) */}
          {!selectedUser && (
            <div>
              <label className="form-label font-medium">
                <i className="bi bi-lock mr-1 text-red-500"></i> Mot de passe
              </label>
              <input
                type="password"
                className="form-control"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Laisser vide = génération auto"
              />
              <small className="text-gray-500">Laissez vide pour générer "Passer@123" automatiquement</small>
            </div>
          )}
        </div>

        {/* Pied du modal */}
        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
          <button onClick={() => { setShowModal(false); resetForm(); }} className="btn btn-outline-secondary">
            Annuler
          </button>
          <button onClick={handleSubmit} className="btn btn-primary px-6">
            {selectedUser ? (
              <><i className="bi bi-check-lg mr-2"></i> Mettre à jour</>
            ) : (
              <><i className="bi bi-person-plus mr-2"></i> Créer l'utilisateur</>
            )}
          </button>
        </div>
      </Modal>

      {/* ============ MODAL RÉINITIALISATION ============ */}
      <Modal
        show={showResetModal}
        onClose={() => { setShowResetModal(false); setResetPassword(""); }}
        title=""
        size="sm"
      >
        {selectedUser && (
          <>
            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                <i className="bi bi-key-fill text-2xl text-white"></i>
              </div>
              <h3 className="text-lg font-bold">Réinitialiser le mot de passe</h3>
              <p className="text-sm text-gray-500">
                Pour <strong>{selectedUser.firstName} {selectedUser.lastName}</strong>
              </p>
            </div>

            <div className="mb-4">
              <label className="form-label">Nouveau mot de passe</label>
              <input
                type="password"
                className="form-control"
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
                placeholder="Min. 6 caractères"
                onKeyDown={(e) => e.key === "Enter" && handleResetPassword()}
              />
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowResetModal(false)} className="btn btn-outline-secondary">
                Annuler
              </button>
              <button
                onClick={handleResetPassword}
                disabled={!resetPassword}
                className="btn btn-warning"
              >
                <i className="bi bi-key mr-2"></i> Réinitialiser
              </button>
            </div>
          </>
        )}
      </Modal>

      {/* ============ MODAL CONFIRMATION SUPPRESSION ============ */}
      <Modal
        show={showDeleteConfirm}
        onClose={() => { setShowDeleteConfirm(false); setUserToDelete(null); }}
        title=""
        size="sm"
      >
        {userToDelete && (
          <>
            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="bi bi-exclamation-triangle-fill text-2xl text-white"></i>
              </div>
              <h3 className="text-lg font-bold">Confirmer la suppression</h3>
              <p className="text-sm text-gray-500 mt-2">
                Êtes-vous sûr de vouloir supprimer définitivement{" "}
                <strong>{userToDelete.firstName} {userToDelete.lastName}</strong> ?
              </p>
              <p className="text-xs text-red-500 mt-1">Cette action est irréversible.</p>
            </div>

            <div className="flex justify-center gap-3">
              <button onClick={() => setShowDeleteConfirm(false)} className="btn btn-outline-secondary">
                Annuler
              </button>
              <button onClick={handleDelete} className="btn btn-danger">
                <i className="bi bi-trash mr-2"></i> Supprimer
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}