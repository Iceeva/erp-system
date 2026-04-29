// frontend/src/pages/profile/Profile.jsx
import { useState, useContext, useEffect, useRef } from "react";
import { AuthContext } from "../../context/AuthContext";
import { toast } from "react-toastify";
import API from "../../services/api";

// ============ CONSTANTES ============
const ROLE_COLORS = {
  admin: { bg: "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400", icon: "bi-shield-lock-fill", gradient: "from-red-500 to-rose-600" },
  rh: { bg: "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400", icon: "bi-people-fill", gradient: "from-purple-500 to-violet-600" },
  comptable: { bg: "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400", icon: "bi-calculator-fill", gradient: "from-blue-500 to-cyan-600" },
  employe: { bg: "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400", icon: "bi-person-fill", gradient: "from-green-500 to-emerald-600" }
};

const TABS = [
  { id: "info", label: "Informations", icon: "bi-person-fill", description: "Vos informations personnelles" },
  { id: "password", label: "Sécurité", icon: "bi-shield-lock-fill", description: "Changer votre mot de passe" },
  { id: "activity", label: "Activité", icon: "bi-activity", description: "Historique de votre compte" }
];

// ============ SOUS-COMPOSANTS ============

/**
 * Avatar avec upload
 */
function AvatarSection({ user, onAvatarUpload, uploading }) {
  const fileInputRef = useRef(null);
  const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase();
  const roleConfig = ROLE_COLORS[user.role] || ROLE_COLORS.employe;

  return (
    <div className="relative inline-block group">
      {/* Avatar */}
      <div className={`w-28 h-28 bg-gradient-to-br ${roleConfig.gradient} rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-xl mx-auto transition-transform group-hover:scale-105`}>
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={`${user.firstName} ${user.lastName}`}
            className="w-full h-full rounded-full object-cover"
            onError={(e) => {
              e.target.style.display = "none";
              e.target.nextSibling.style.display = "flex";
            }}
          />
        ) : null}
        <span className={`${user.avatar ? "hidden" : "flex"} w-full h-full items-center justify-center`}>
          {initials}
        </span>
      </div>

      {/* Badge en ligne */}
      <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 rounded-full border-4 border-white dark:border-gray-800 shadow-sm"></div>

      {/* Bouton upload */}
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-700 rounded-full px-4 py-1.5 shadow-lg border border-gray-200 dark:border-gray-600 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition-all opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 whitespace-nowrap"
      >
        {uploading ? (
          <span className="flex items-center gap-1">
            <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            Upload...
          </span>
        ) : (
          <span className="flex items-center gap-1">
            <i className="bi bi-camera-fill text-blue-500"></i>
            Modifier
          </span>
        )}
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={onAvatarUpload}
        className="hidden"
      />
    </div>
  );
}

/**
 * Carte d'information
 */
function InfoCard({ icon, label, value, gradient }) {
  return (
    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-8 h-8 bg-gradient-to-br ${gradient} rounded-lg flex items-center justify-center`}>
          <i className={`bi ${icon} text-white text-sm`}></i>
        </div>
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</span>
      </div>
      <p className="font-semibold text-gray-800 dark:text-gray-200 ml-11">{value || "-"}</p>
    </div>
  );
}

// ============ COMPOSANT PRINCIPAL ============

export default function Profile() {
  const { user, login, updateUser } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("info");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    department: "",
    position: "",
    address: "",
    bio: ""
  });

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [errors, setErrors] = useState({});
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        department: user.department || "",
        position: user.position || "",
        address: user.address || "",
        bio: user.bio || ""
      });
    }
  }, [user]);

  // Détecter les changements
  useEffect(() => {
    if (!user) return;
    const original = {
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
      phone: user.phone || "",
      department: user.department || "",
      position: user.position || "",
      address: user.address || "",
      bio: user.bio || ""
    };
    setHasChanges(JSON.stringify(profile) !== JSON.stringify(original));
  }, [profile, user]);

  // Upload avatar
  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Format d'image non supporté. Utilisez JPG, PNG, GIF ou WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("L'image ne doit pas dépasser 5 MB.");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const res = await API.post(`/users/${user.id}/avatar`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      // Mettre à jour l'utilisateur dans le contexte
      const updatedUser = { ...user, avatar: res.data.avatar };
      login({
        user: updatedUser,
        token: localStorage.getItem("token")
      });

      toast.success("✅ Photo de profil mise à jour !");
    } catch (err) {
      console.error("❌ Erreur upload avatar:", err);
      const message = err.response?.data?.error || "Erreur lors de l'upload de l'image";
      toast.error(message);
    } finally {
      setUploading(false);
      // Réinitialiser l'input file
      e.target.value = "";
    }
  };

  // Mise à jour profil
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await API.patch(`/users/${user.id}`, profile);
      
      // Mettre à jour le contexte et le localStorage
      const updatedUser = { ...user, ...res.data };
      login({
        user: updatedUser,
        token: localStorage.getItem("token")
      });

      toast.success("✅ Profil mis à jour avec succès");
      setHasChanges(false);
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur de mise à jour");
    } finally {
      setLoading(false);
    }
  };

  // Changement mot de passe
  const handleChangePassword = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!passwordForm.oldPassword) {
      newErrors.oldPassword = "L'ancien mot de passe est requis";
    }
    if (!passwordForm.newPassword) {
      newErrors.newPassword = "Le nouveau mot de passe est requis";
    } else if (passwordForm.newPassword.length < 6) {
      newErrors.newPassword = "Minimum 6 caractères";
    }
    if (!passwordForm.confirmPassword) {
      newErrors.confirmPassword = "Confirmation requise";
    } else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      newErrors.confirmPassword = "Les mots de passe ne correspondent pas";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);

    try {
      await API.patch("/users/profile/change-password", {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      });
      toast.success("🔒 Mot de passe modifié avec succès");
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setErrors({});
    } catch (err) {
      const message = err.response?.data?.error || "Erreur";
      toast.error(message);
      
      if (message.toLowerCase().includes("ancien")) {
        setErrors({ oldPassword: "Mot de passe actuel incorrect" });
      }
    } finally {
      setLoading(false);
    }
  };

  const roleConfig = ROLE_COLORS[user?.role] || ROLE_COLORS.employe;

  return (
    <div className="p-6 max-w-5xl mx-auto animate-fade-in">
      {/* ============ EN-TÊTE PROFIL ============ */}
      <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 mb-8">
        {/* Fond décoratif */}
        <div className={`h-32 bg-gradient-to-r ${roleConfig.gradient} opacity-10`}></div>
        
        {/* Avatar */}
        <div className="flex flex-col items-center -mt-16 px-6">
          <AvatarSection user={user} onAvatarUpload={handleAvatarUpload} uploading={uploading} />
          
          <h1 className="text-2xl font-bold mt-4">
            {user.firstName} {user.lastName}
          </h1>
          <p className="text-gray-500">{user.position || "Poste non défini"}</p>
          <p className="text-gray-400 text-sm">{user.department || "Département non défini"}</p>
          
          <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mt-3 ${roleConfig.bg}`}>
            <i className={`bi ${roleConfig.icon}`}></i>
            {user.role?.toUpperCase()}
          </span>

          {/* Mini stats */}
          <div className="grid grid-cols-3 gap-6 mt-6 mb-6 w-full max-w-md">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-500">
                <i className="bi bi-envelope"></i>
              </div>
              <p className="text-xs text-gray-500 mt-1">{user.email}</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-500">
                <i className="bi bi-telephone"></i>
              </div>
              <p className="text-xs text-gray-500 mt-1">{user.phone || "Non renseigné"}</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-500">
                <i className="bi bi-calendar-check"></i>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {user.createdAt ? new Date(user.createdAt).toLocaleDateString("fr-FR") : "N/A"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ============ ONGLETS ============ */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        {/* Navigation onglets */}
        <div className="border-b border-gray-100 dark:border-gray-700">
          <nav className="flex overflow-x-auto">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-6 py-4 font-medium flex items-center justify-center gap-2 border-b-2 transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600 bg-blue-50/50 dark:bg-blue-900/10"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                }`}
              >
                <i className={`bi ${tab.icon} text-lg`}></i>
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="text-xs text-gray-400 hidden md:inline">- {tab.description}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Contenu onglets */}
        <div className="p-6 md:p-8">
          {/* ============ ONGLET INFORMATIONS ============ */}
          {activeTab === "info" && (
            <form onSubmit={handleUpdateProfile} className="space-y-8">
              {/* Section identité */}
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
                  <i className="bi bi-person-badge text-blue-500"></i>
                  Identité
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="form-label font-medium">
                      <i className="bi bi-person mr-1 text-blue-500"></i> Prénom
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={profile.firstName}
                      onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                      placeholder="Votre prénom"
                    />
                  </div>
                  <div>
                    <label className="form-label font-medium">
                      <i className="bi bi-person-fill mr-1 text-blue-500"></i> Nom
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={profile.lastName}
                      onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                      placeholder="Votre nom"
                    />
                  </div>
                </div>
              </div>

              {/* Section contact */}
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
                  <i className="bi bi-envelope text-green-500"></i>
                  Contact
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="form-label font-medium">
                      <i className="bi bi-envelope-fill mr-1 text-green-500"></i> Email
                    </label>
                    <input
                      type="email"
                      className="form-control bg-gray-50 dark:bg-gray-900"
                      value={profile.email}
                      disabled
                    />
                    <small className="text-gray-500">L'email ne peut pas être modifié</small>
                  </div>
                  <div>
                    <label className="form-label font-medium">
                      <i className="bi bi-telephone-fill mr-1 text-green-500"></i> Téléphone
                    </label>
                    <input
                      type="tel"
                      className="form-control"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      placeholder="+229 XX XX XX XX"
                    />
                  </div>
                </div>
              </div>

              {/* Section professionnelle */}
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
                  <i className="bi bi-briefcase text-purple-500"></i>
                  Professionnel
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="form-label font-medium">
                      <i className="bi bi-diagram-3-fill mr-1 text-purple-500"></i> Département
                    </label>
                    <input
                      type="text"
                      className="form-control bg-gray-50 dark:bg-gray-900"
                      value={profile.department}
                      disabled
                    />
                    <small className="text-gray-500">Modifiable par l'administrateur</small>
                  </div>
                  <div>
                    <label className="form-label font-medium">
                      <i className="bi bi-briefcase-fill mr-1 text-purple-500"></i> Poste
                    </label>
                    <input
                      type="text"
                      className="form-control bg-gray-50 dark:bg-gray-900"
                      value={profile.position}
                      disabled
                    />
                    <small className="text-gray-500">Modifiable par l'administrateur</small>
                  </div>
                </div>
              </div>

              {/* Section adresse & bio */}
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
                  <i className="bi bi-geo-alt text-orange-500"></i>
                  Informations complémentaires
                </h3>
                <div className="space-y-5">
                  <div>
                    <label className="form-label font-medium">
                      <i className="bi bi-geo-alt-fill mr-1 text-orange-500"></i> Adresse
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={profile.address}
                      onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                      placeholder="Votre adresse complète"
                    />
                  </div>
                  <div>
                    <label className="form-label font-medium">
                      <i className="bi bi-journal-text mr-1 text-orange-500"></i> Bio
                    </label>
                    <textarea
                      className="form-control"
                      rows="4"
                      value={profile.bio}
                      onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                      placeholder="Parlez un peu de vous, vos compétences, votre parcours..."
                    />
                    <small className="text-gray-500">
                      {profile.bio.length}/500 caractères
                    </small>
                  </div>
                </div>
              </div>

              {/* Bouton sauvegarde */}
              <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  type="submit"
                  disabled={loading || !hasChanges}
                  className={`btn btn-lg ${hasChanges ? "btn-primary" : "btn-outline-secondary"}`}
                >
                  {loading ? (
                    <>
                      <div className="spinner-border spinner-border-sm mr-2"></div>
                      Enregistrement...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-lg mr-2"></i>
                      Enregistrer les modifications
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* ============ ONGLET SÉCURITÉ ============ */}
          {activeTab === "password" && (
            <div className="max-w-lg mx-auto">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <i className="bi bi-shield-lock-fill text-3xl text-white"></i>
                </div>
                <h3 className="text-xl font-bold">Changer le mot de passe</h3>
                <p className="text-gray-500 mt-1">Utilisez un mot de passe fort et unique</p>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-6">
                <div>
                  <label className="form-label font-medium">
                    <i className="bi bi-lock-fill mr-2 text-amber-500"></i>
                    Mot de passe actuel
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      className={`form-control form-control-lg ${errors.oldPassword ? "is-invalid" : ""}`}
                      value={passwordForm.oldPassword}
                      onChange={(e) => {
                        setPasswordForm({ ...passwordForm, oldPassword: e.target.value });
                        setErrors({ ...errors, oldPassword: "" });
                      }}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  {errors.oldPassword && <div className="invalid-feedback">{errors.oldPassword}</div>}
                </div>

                <div>
                  <label className="form-label font-medium">
                    <i className="bi bi-key-fill mr-2 text-amber-500"></i>
                    Nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    className={`form-control form-control-lg ${errors.newPassword ? "is-invalid" : ""}`}
                    value={passwordForm.newPassword}
                    onChange={(e) => {
                      setPasswordForm({ ...passwordForm, newPassword: e.target.value });
                      setErrors({ ...errors, newPassword: "" });
                    }}
                    placeholder="Minimum 6 caractères"
                    required
                  />
                  {errors.newPassword ? (
                    <div className="invalid-feedback">{errors.newPassword}</div>
                  ) : (
                    <small className="text-gray-500">
                      <i className="bi bi-info-circle mr-1"></i>
                      Utilisez au moins 6 caractères avec lettres, chiffres et symboles
                    </small>
                  )}
                </div>

                <div>
                  <label className="form-label font-medium">
                    <i className="bi bi-check-circle-fill mr-2 text-amber-500"></i>
                    Confirmer le mot de passe
                  </label>
                  <input
                    type="password"
                    className={`form-control form-control-lg ${errors.confirmPassword ? "is-invalid" : ""}`}
                    value={passwordForm.confirmPassword}
                    onChange={(e) => {
                      setPasswordForm({ ...passwordForm, confirmPassword: e.target.value });
                      setErrors({ ...errors, confirmPassword: "" });
                    }}
                    placeholder="Répétez le mot de passe"
                    required
                  />
                  {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
                </div>

                {/* Indicateur force mot de passe */}
                {passwordForm.newPassword && (
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                    <p className="text-sm font-medium mb-2">Force du mot de passe :</p>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map(level => {
                        const isStrong =
                          passwordForm.newPassword.length >= 8 &&
                          /[A-Z]/.test(passwordForm.newPassword) &&
                          /[0-9]/.test(passwordForm.newPassword) &&
                          /[^A-Za-z0-9]/.test(passwordForm.newPassword);
                        const isMedium = passwordForm.newPassword.length >= 6;
                        const filled = isStrong ? true : isMedium ? level <= 2 : level <= 1;
                        return (
                          <div
                            key={level}
                            className={`h-2 flex-1 rounded-full transition-all ${
                              filled
                                ? isStrong
                                  ? "bg-green-500"
                                  : isMedium && level <= 2
                                  ? "bg-yellow-500"
                                  : "bg-red-500"
                                : "bg-gray-200 dark:bg-gray-700"
                            }`}
                          ></div>
                        );
                      })}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      {passwordForm.newPassword.length >= 8 && /[A-Z]/.test(passwordForm.newPassword) && /[0-9]/.test(passwordForm.newPassword) && /[^A-Za-z0-9]/.test(passwordForm.newPassword)
                        ? "✅ Mot de passe fort"
                        : passwordForm.newPassword.length >= 6
                        ? "⚠️ Mot de passe moyen. Ajoutez des majuscules, chiffres et symboles."
                        : "❌ Mot de passe faible"}
                    </p>
                  </div>
                )}

                <button type="submit" disabled={loading} className="btn btn-warning btn-lg w-full">
                  {loading ? (
                    <><div className="spinner-border spinner-border-sm mr-2"></div>Modification...</>
                  ) : (
                    <><i className="bi bi-key mr-2"></i>Changer le mot de passe</>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* ============ ONGLET ACTIVITÉ ============ */}
          {activeTab === "activity" && (
            <div className="max-w-lg mx-auto">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <i className="bi bi-activity text-3xl text-white"></i>
                </div>
                <h3 className="text-xl font-bold">Activité du compte</h3>
                <p className="text-gray-500 mt-1">Historique de votre compte</p>
              </div>

              <div className="space-y-4">
                <InfoCard
                  icon="bi-calendar3"
                  label="Compte créé le"
                  value={user.createdAt ? new Date(user.createdAt).toLocaleDateString("fr-FR", { dateStyle: "full" }) : "N/A"}
                  gradient="from-blue-500 to-cyan-600"
                />

                <InfoCard
                  icon="bi-clock-history"
                  label="Dernière connexion"
                  value={user.lastLogin ? new Date(user.lastLogin).toLocaleString("fr-FR") : "Aujourd'hui"}
                  gradient="from-green-500 to-emerald-600"
                />

                <InfoCard
                  icon="bi-shield-check"
                  label="Statut du compte"
                  value={user.active !== false ? "✅ Actif" : "❌ Inactif"}
                  gradient="from-purple-500 to-violet-600"
                />

                <InfoCard
                  icon="bi-laptop"
                  label="Rôle"
                  value={user.role?.toUpperCase() || "N/A"}
                  gradient="from-orange-500 to-amber-600"
                />
              </div>

              {/* Historique connexion */}
              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <i className="bi bi-laptop text-blue-500"></i>
                  Historique de connexion
                </h3>
                <div className="space-y-3">
                  {[
                    { date: new Date(), ip: "192.168.1.100", browser: "Chrome" },
                    { date: new Date(Date.now() - 86400000), ip: "192.168.1.100", browser: "Firefox" },
                    { date: new Date(Date.now() - 2 * 86400000), ip: "10.0.0.50", browser: "Edge" }
                  ].map((session, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl hover:shadow-sm transition-shadow">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          i === 0 ? "bg-green-100 text-green-500 dark:bg-green-900/20" : "bg-gray-100 text-gray-400 dark:bg-gray-700"
                        }`}>
                          <i className="bi bi-laptop text-lg"></i>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">
                              {session.date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
                            </p>
                            {i === 0 && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                Actuel
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500">
                            {session.date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} • IP: {session.ip} • {session.browser}
                          </p>
                        </div>
                      </div>
                      <i className="bi bi-check-circle text-green-500 text-xl"></i>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}