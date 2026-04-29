// frontend/src/pages/admin/Settings.jsx
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import API from "../../services/api";

// ============ CONSTANTES ============
const TABS = [
  {
    id: "general",
    label: "Général",
    icon: "bi-building-fill",
    gradient: "from-blue-500 to-cyan-600",
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-900/20",
    description: "Informations de l'entreprise, coordonnées et identité"
  },
  {
    id: "finance",
    label: "Finance",
    icon: "bi-cash-stack",
    gradient: "from-green-500 to-emerald-600",
    color: "text-green-500",
    bg: "bg-green-50 dark:bg-green-900/20",
    description: "Paramètres monétaires, taxes et facturation"
  },
  {
    id: "security",
    label: "Sécurité",
    icon: "bi-shield-fill",
    gradient: "from-red-500 to-rose-600",
    color: "text-red-500",
    bg: "bg-red-50 dark:bg-red-900/20",
    description: "Authentification, sessions et accès"
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: "bi-bell-fill",
    gradient: "from-purple-500 to-violet-600",
    color: "text-purple-500",
    bg: "bg-purple-50 dark:bg-purple-900/20",
    description: "Préférences d'alertes et rappels"
  },
  {
    id: "backup",
    label: "Sauvegarde",
    icon: "bi-cloud-arrow-up-fill",
    gradient: "from-orange-500 to-amber-600",
    color: "text-orange-500",
    bg: "bg-orange-50 dark:bg-orange-900/20",
    description: "Sauvegarde et restauration des données"
  }
];

// ============ SOUS-COMPOSANTS ============

/**
 * Section d'en-tête de page
 */
function SettingsHeader({ activeTab, onSave, saving, hasChanges }) {
  const config = TABS.find(t => t.id === activeTab) || TABS[0];

  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <div className={`w-10 h-10 bg-gradient-to-br ${config.gradient} rounded-xl flex items-center justify-center shadow-lg`}>
            <i className={`bi ${config.icon} text-2xl text-white`}></i>
          </div>
          Paramètres Système
        </h1>
        <p className="text-gray-500 mt-2">{config.description}</p>
      </div>

      <button
        onClick={onSave}
        disabled={saving || !hasChanges}
        className={`btn btn-lg shadow-lg transition-all ${hasChanges ? "btn-primary hover:shadow-xl" : "btn-outline-secondary"}`}
      >
        {saving ? (
          <>
            <div className="spinner-border spinner-border-sm mr-2"></div>
            Sauvegarde...
          </>
        ) : (
          <>
            <i className="bi bi-check-lg mr-2"></i>
            Enregistrer les modifications
          </>
        )}
      </button>
    </div>
  );
}

/**
 * Carte onglet de navigation
 */
function TabCard({ tab, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 text-left w-full ${
        isActive
          ? "bg-white dark:bg-gray-800 shadow-lg ring-2 ring-blue-500 scale-105"
          : "bg-white/50 dark:bg-gray-800/50 hover:bg-white dark:hover:bg-gray-800 hover:shadow-md"
      }`}
    >
      <div className={`w-12 h-12 bg-gradient-to-br ${tab.gradient} rounded-xl flex items-center justify-center shadow-lg flex-shrink-0`}>
        <i className={`bi ${tab.icon} text-xl text-white`}></i>
      </div>
      <div className="flex-1 min-w-0">
        <h3 className={`font-semibold ${isActive ? "text-blue-600 dark:text-blue-400" : ""}`}>{tab.label}</h3>
        <p className="text-xs text-gray-500 truncate">{tab.description}</p>
      </div>
      {isActive && (
        <div className="w-3 h-3 bg-blue-500 rounded-full flex-shrink-0"></div>
      )}
    </button>
  );
}

/**
 * Champ de formulaire avec icône
 */
function FormField({ label, icon, children, description }) {
  return (
    <div>
      <label className="form-label font-medium flex items-center gap-2 mb-2">
        <i className={`bi ${icon} text-blue-500`}></i>
        {label}
      </label>
      {children}
      {description && (
        <small className="text-gray-500 mt-1 block">{description}</small>
      )}
    </div>
  );
}

/**
 * Carte section
 */
function SectionCard({ title, icon, gradient, children }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700">
        <div className={`w-10 h-10 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center`}>
          <i className={`bi ${icon} text-lg text-white`}></i>
        </div>
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      {children}
    </div>
  );
}

// ============ SECTION GENERAL ============
function GeneralSection({ settings, setSettings }) {
  return (
    <div className="space-y-6">
      <SectionCard title="Informations de l'entreprise" icon="bi-building" gradient="from-blue-500 to-cyan-600">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Nom de l'entreprise" icon="bi-building">
            <input
              type="text"
              className="form-control"
              value={settings?.companyName || ""}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
              placeholder="ERP Pro Entreprise"
            />
          </FormField>

          <FormField label="Email professionnel" icon="bi-envelope-fill">
            <input
              type="email"
              className="form-control"
              value={settings?.companyEmail || ""}
              onChange={(e) => setSettings({ ...settings, companyEmail: e.target.value })}
              placeholder="contact@entreprise.com"
            />
          </FormField>

          <FormField label="Téléphone" icon="bi-telephone-fill">
            <input
              type="text"
              className="form-control"
              value={settings?.companyPhone || ""}
              onChange={(e) => setSettings({ ...settings, companyPhone: e.target.value })}
              placeholder="+229 00 00 00 00"
            />
          </FormField>

          <FormField label="Adresse" icon="bi-geo-alt-fill">
            <input
              type="text"
              className="form-control"
              value={settings?.companyAddress || ""}
              onChange={(e) => setSettings({ ...settings, companyAddress: e.target.value })}
              placeholder="Cotonou, Bénin"
            />
          </FormField>
        </div>
      </SectionCard>

      <SectionCard title="Préférences régionales" icon="bi-globe2" gradient="from-indigo-500 to-purple-600">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <FormField label="Fuseau horaire" icon="bi-clock-fill" description="Utilisé pour les dates et heures">
            <select
              className="form-select"
              value={settings?.timezone || ""}
              onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
            >
              <option value="Africa/Porto-Novo">Afrique/Porto-Novo (GMT+1)</option>
              <option value="Africa/Cotonou">Afrique/Cotonou (GMT+1)</option>
              <option value="Europe/Paris">Europe/Paris (GMT+1/+2)</option>
              <option value="America/New_York">Amérique/New York (GMT-5)</option>
            </select>
          </FormField>

          <FormField label="Langue par défaut" icon="bi-translate" description="Langue de l'interface">
            <select
              className="form-select"
              value={settings?.defaultLanguage || ""}
              onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}
            >
              <option value="fr">🇫🇷 Français</option>
              <option value="en">🇬🇧 English</option>
              <option value="es">🇪🇸 Español</option>
            </select>
          </FormField>

          <FormField label="Format de date" icon="bi-calendar3" description="Affichage des dates">
            <select
              className="form-select"
              value={settings?.dateFormat || "DD/MM/YYYY"}
              onChange={(e) => setSettings({ ...settings, dateFormat: e.target.value })}
            >
              <option value="DD/MM/YYYY">JJ/MM/AAAA</option>
              <option value="MM/DD/YYYY">MM/JJ/AAAA</option>
              <option value="YYYY-MM-DD">AAAA-MM-JJ</option>
            </select>
          </FormField>
        </div>
      </SectionCard>
    </div>
  );
}

// ============ SECTION FINANCE ============
function FinanceSection({ settings, setSettings }) {
  return (
    <div className="space-y-6">
      <SectionCard title="Monnaie et taxes" icon="bi-cash-stack" gradient="from-green-500 to-emerald-600">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Devise" icon="bi-currency-exchange" description="Code ISO de la devise">
            <select
              className="form-select"
              value={settings?.currency || ""}
              onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
            >
              <option value="XOF">XOF - Franc CFA (UEMOA)</option>
              <option value="XAF">XAF - Franc CFA (CEMAC)</option>
              <option value="EUR">EUR - Euro</option>
              <option value="USD">USD - Dollar US</option>
            </select>
          </FormField>

          <FormField label="Symbole monétaire" icon="bi-currency-dollar">
            <input
              type="text"
              className="form-control"
              value={settings?.currencySymbol || ""}
              onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })}
              placeholder="FCFA"
            />
          </FormField>

          <FormField label="Taux de taxe (%)" icon="bi-percent" description="TVA ou taxe applicable">
            <div className="input-group">
              <input
                type="number"
                className="form-control"
                value={settings?.taxRate || ""}
                onChange={(e) => setSettings({ ...settings, taxRate: Number(e.target.value) })}
                min="0"
                max="100"
              />
              <span className="input-group-text">%</span>
            </div>
          </FormField>

          <FormField label="Nom de la taxe" icon="bi-receipt">
            <input
              type="text"
              className="form-control"
              value={settings?.taxName || ""}
              onChange={(e) => setSettings({ ...settings, taxName: e.target.value })}
              placeholder="TVA"
            />
          </FormField>
        </div>
      </SectionCard>

      <SectionCard title="Facturation" icon="bi-receipt-cutoff" gradient="from-blue-500 to-indigo-600">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Préfixe de facture" icon="bi-hash" description="Ex: INV-2024-0001">
            <input
              type="text"
              className="form-control"
              value={settings?.invoicePrefix || ""}
              onChange={(e) => setSettings({ ...settings, invoicePrefix: e.target.value })}
              placeholder="INV"
            />
          </FormField>

          <FormField label="Prochain numéro" icon="bi-sort-numeric-down" description="Numéro de la prochaine facture">
            <input
              type="number"
              className="form-control"
              value={settings?.invoiceNextNumber || ""}
              onChange={(e) => setSettings({ ...settings, invoiceNextNumber: Number(e.target.value) })}
              min="1"
            />
          </FormField>

          <div className="md:col-span-2 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
            <p className="text-sm text-gray-500">
              <i className="bi bi-info-circle mr-1"></i>
              Aperçu : <strong className="text-blue-600">{settings?.invoicePrefix || "INV"}-{new Date().getFullYear()}-{String(settings?.invoiceNextNumber || 1).padStart(4, "0")}</strong>
            </p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

// ============ SECTION SÉCURITÉ ============
function SecuritySection({ settings, setSettings }) {
  return (
    <div className="space-y-6">
      <SectionCard title="Authentification" icon="bi-shield-fill" gradient="from-red-500 to-rose-600">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Tentatives max de connexion" icon="bi-exclamation-diamond" description="Avant blocage temporaire">
            <input
              type="number"
              className="form-control"
              value={settings?.maxLoginAttempts || ""}
              onChange={(e) => setSettings({ ...settings, maxLoginAttempts: Number(e.target.value) })}
              min="3"
              max="20"
            />
          </FormField>

          <FormField label="Timeout de session (min)" icon="bi-clock-history" description="Inactivité avant déconnexion">
            <input
              type="number"
              className="form-control"
              value={settings?.sessionTimeout || ""}
              onChange={(e) => setSettings({ ...settings, sessionTimeout: Number(e.target.value) })}
              min="5"
              max="1440"
            />
          </FormField>
        </div>

        <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-700">
          <label className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <input
              type="checkbox"
              className="form-check-input mt-1"
              checked={settings?.twoFactorAuth || false}
              onChange={(e) => setSettings({ ...settings, twoFactorAuth: e.target.checked })}
            />
            <div>
              <span className="font-medium">Authentification à deux facteurs (2FA)</span>
              <p className="text-sm text-gray-500 mt-1">Ajoute une couche de sécurité supplémentaire lors de la connexion</p>
            </div>
          </label>

          <label className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors mt-3">
            <input
              type="checkbox"
              className="form-check-input mt-1"
              checked={settings?.forcePasswordChange || false}
              onChange={(e) => setSettings({ ...settings, forcePasswordChange: e.target.checked })}
            />
            <div>
              <span className="font-medium">Forcer le changement de mot de passe</span>
              <p className="text-sm text-gray-500 mt-1">Les nouveaux utilisateurs devront changer leur mot de passe à la première connexion</p>
            </div>
          </label>
        </div>
      </SectionCard>

      <SectionCard title="Politique de mot de passe" icon="bi-lock-fill" gradient="from-purple-500 to-violet-600">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Longueur minimale" icon="bi-rulers">
            <select
              className="form-select"
              value={settings?.minPasswordLength || 6}
              onChange={(e) => setSettings({ ...settings, minPasswordLength: Number(e.target.value) })}
            >
              <option value="6">6 caractères</option>
              <option value="8">8 caractères</option>
              <option value="10">10 caractères</option>
              <option value="12">12 caractères</option>
            </select>
          </FormField>

          <FormField label="Expiration (jours)" icon="bi-calendar-x">
            <select
              className="form-select"
              value={settings?.passwordExpiry || 90}
              onChange={(e) => setSettings({ ...settings, passwordExpiry: Number(e.target.value) })}
            >
              <option value="30">30 jours</option>
              <option value="60">60 jours</option>
              <option value="90">90 jours</option>
              <option value="0">Jamais</option>
            </select>
          </FormField>
        </div>
      </SectionCard>
    </div>
  );
}

// ============ SECTION NOTIFICATIONS ============
function NotificationsSection({ settings, setSettings }) {
  const notificationOptions = [
    { id: "email", label: "Notifications par email", icon: "bi-envelope", description: "Recevoir les alertes importantes par email" },
    { id: "inApp", label: "Notifications in-app", icon: "bi-bell", description: "Notifications dans l'application" },
    { id: "lowStock", label: "Alertes stock faible", icon: "bi-exclamation-triangle", description: "Être notifié quand un produit passe sous le seuil" },
    { id: "appointments", label: "Rappels rendez-vous", icon: "bi-calendar-check", description: "Rappels avant les rendez-vous" },
    { id: "messages", label: "Nouveaux messages", icon: "bi-chat-dots", description: "Notifié lors de nouveaux messages" },
    { id: "invoices", label: "Factures impayées", icon: "bi-receipt", description: "Alertes pour les factures en retard" },
    { id: "reports", label: "Rapports hebdomadaires", icon: "bi-graph-up", description: "Résumé d'activité chaque semaine" },
    { id: "backup", label: "Sauvegardes", icon: "bi-cloud-upload", description: "Confirmation des sauvegardes automatiques" }
  ];

  return (
    <div className="space-y-6">
      <SectionCard title="Canaux de notification" icon="bi-bell-fill" gradient="from-purple-500 to-violet-600">
        <div className="space-y-3">
          {notificationOptions.map(option => (
            <label
              key={option.id}
              className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <input
                type="checkbox"
                className="form-check-input mt-1"
                checked={settings?.notifications?.[option.id] !== false}
                onChange={(e) => setSettings({
                  ...settings,
                  notifications: {
                    ...(settings?.notifications || {}),
                    [option.id]: e.target.checked
                  }
                })}
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <i className={`bi ${option.icon} text-blue-500`}></i>
                  <span className="font-medium">{option.label}</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">{option.description}</p>
              </div>
            </label>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

// ============ SECTION SAUVEGARDE ============
function BackupSection() {
  const handleBackup = async () => {
    try {
      await API.post("/admin/backup");
      toast.success("✅ Sauvegarde créée avec succès");
    } catch (err) {
      toast.error("Erreur lors de la sauvegarde");
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard title="Sauvegarde des données" icon="bi-cloud-arrow-up-fill" gradient="from-orange-500 to-amber-600">
        <div className="text-center py-8">
          <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <i className="bi bi-cloud-arrow-up-fill text-4xl text-white"></i>
          </div>
          <h3 className="text-xl font-semibold mb-2">Créer une sauvegarde</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            Une sauvegarde complète de toutes les données sera créée (utilisateurs, factures, documents, etc.)
          </p>
          <button onClick={handleBackup} className="btn btn-primary btn-lg shadow-lg">
            <i className="bi bi-cloud-arrow-up mr-2"></i>
            Lancer la sauvegarde maintenant
          </button>
        </div>
      </SectionCard>

      <SectionCard title="Sauvegardes récentes" icon="bi-clock-history" gradient="from-blue-500 to-cyan-600">
        <div className="space-y-3">
          {[
            { date: "2024-06-15 09:30", size: "2.4 MB", type: "Automatique" },
            { date: "2024-06-14 09:30", size: "2.3 MB", type: "Automatique" },
            { date: "2024-06-13 09:30", size: "2.3 MB", type: "Automatique" }
          ].map((backup, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                  <i className="bi bi-file-zip text-blue-500"></i>
                </div>
                <div>
                  <p className="font-medium text-sm">{backup.date}</p>
                  <p className="text-xs text-gray-500">{backup.size} • {backup.type}</p>
                </div>
              </div>
              <button className="btn btn-sm btn-outline-secondary">
                <i className="bi bi-download"></i>
              </button>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

// ============ COMPOSANT PRINCIPAL ============

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [originalSettings, setOriginalSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general");

  useEffect(() => { loadSettings(); }, []);

  const loadSettings = async () => {
    try {
      const res = await API.get("/admin/settings");
      setSettings(res.data);
      setOriginalSettings(JSON.stringify(res.data));
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur chargement paramètres");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await API.patch("/admin/settings", settings);
      setSettings(res.data);
      setOriginalSettings(JSON.stringify(res.data));
      toast.success("✅ Paramètres sauvegardés avec succès");
    } catch (err) {
      toast.error("Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = JSON.stringify(settings) !== originalSettings;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Chargement des paramètres...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto animate-fade-in">
      {/* En-tête */}
      <SettingsHeader
        activeTab={activeTab}
        onSave={handleSave}
        saving={saving}
        hasChanges={hasChanges}
      />

      {/* Layout : Onglets + Contenu */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Navigation onglets */}
        <div className="lg:col-span-1">
          <div className="space-y-2 sticky top-6">
            {TABS.map(tab => (
              <TabCard
                key={tab.id}
                tab={tab}
                isActive={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              />
            ))}
          </div>
        </div>

        {/* Contenu */}
        <div className="lg:col-span-3">
          {activeTab === "general" && <GeneralSection settings={settings} setSettings={setSettings} />}
          {activeTab === "finance" && <FinanceSection settings={settings} setSettings={setSettings} />}
          {activeTab === "security" && <SecuritySection settings={settings} setSettings={setSettings} />}
          {activeTab === "notifications" && <NotificationsSection settings={settings} setSettings={setSettings} />}
          {activeTab === "backup" && <BackupSection />}
        </div>
      </div>

      {/* Bannière changements non sauvegardés */}
      {hasChanges && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-in">
          <div className="bg-gray-900 text-white rounded-2xl shadow-2xl px-6 py-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <i className="bi bi-exclamation-triangle-fill text-xl text-white"></i>
            </div>
            <div>
              <p className="font-medium text-sm">Modifications non sauvegardées</p>
              <p className="text-xs text-gray-400">Vous avez des changements en attente</p>
            </div>
            <button onClick={handleSave} disabled={saving} className="btn btn-sm btn-light">
              {saving ? "..." : "Enregistrer"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}