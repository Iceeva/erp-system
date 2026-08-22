// frontend/src/pages/auth/Login.jsx
import { useState, useContext, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { toast } from "react-toastify";
import API from "../../services/api";
import Logo from "../../components/ui/Logo";

export default function Login() {
  const { user, login, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  
  const [formLoading, setFormLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: ""
  });
  const [errors, setErrors] = useState({});

  // Redirection si déjà connecté
  useEffect(() => {
    if (!authLoading && user) {
      const from = location.state?.from?.pathname || getDefaultRoute(user.role);
      navigate(from, { replace: true });
    }
  }, [user, authLoading, navigate, location]);

  const getDefaultRoute = (role) => {
    switch (role) {
      case "admin": return "/admin/users";
      case "rh": return "/rh/employees";
      case "comptable": return "/invoices";
      default: return "/dashboard";
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!form.email.trim()) {
      newErrors.email = "L'email est requis";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Format d'email invalide";
    }
    
    if (!form.password) {
      newErrors.password = "Le mot de passe est requis";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setFormLoading(true);
    setErrors({});
    
    try {
      const res = await API.post("/auth/login", {
        email: form.email.trim(),
        password: form.password
      });
      
      // Sauvegarder les données
      login({
        user: res.data.user,
        token: res.data.token
      });
      
      toast.success(`Bienvenue ${res.data.user.firstName || res.data.user.email} ! 👋`, {
        position: "top-right",
        autoClose: 3000
      });
      
      // La redirection se fera automatiquement via le useEffect
      
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Erreur de connexion";
      
      toast.error(errorMessage, {
        position: "top-right",
        autoClose: 5000
      });
      
      if (errorMessage.toLowerCase().includes("mot de passe")) {
        setErrors({ password: "Mot de passe incorrect" });
        setForm(prev => ({ ...prev, password: "" }));
      } else if (errorMessage.toLowerCase().includes("utilisateur") || errorMessage.toLowerCase().includes("email")) {
        setErrors({ email: "Email non trouvé" });
      } else if (errorMessage.toLowerCase().includes("désactivé") || errorMessage.toLowerCase().includes("inactif")) {
        setErrors({ email: "Ce compte est désactivé" });
      }
    } finally {
      setFormLoading(false);
    }
  };

  // Si l'auth est en cours de chargement
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-ink via-blue-900 to-ink flex items-center justify-center">
        <div className="text-center">
          <div className="loader mb-4"></div>
          <p className="text-white">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-ink via-blue-900 to-ink flex items-center justify-center p-4">
      {/* Fond décoratif */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }}></div>
      </div>

      <div className="relative w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex hover:scale-105 transition-transform mb-5">
            <Logo size={64} showText={false} />
          </Link>
          <h1 className="text-3xl font-display font-bold text-white mb-2">
            ERP<span className="text-amber-400">Pro</span>
          </h1>
          <p className="text-gray-400">Connectez-vous à votre espace de travail</p>
        </div>

        {/* Card Login */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <i className="bi bi-envelope me-2"></i>
                Adresse email
              </label>
              <div className={`relative ${errors.email ? 'animate-shake' : ''}`}>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="bi bi-person text-gray-400"></i>
                </div>
                <input
                  type="email"
                  className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                    errors.email
                      ? "border-red-500 focus:ring-red-500"
                      : "border-white/10 focus:ring-amber-500 focus:border-amber-500"
                  }`}
                  placeholder="admin@erp.com"
                  value={form.email}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value });
                    if (errors.email) setErrors({ ...errors, email: "" });
                  }}
                  autoFocus
                  disabled={formLoading}
                />
              </div>
              {errors.email && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1 animate-fade-in">
                  <i className="bi bi-exclamation-circle"></i>
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <i className="bi bi-lock me-2"></i>
                Mot de passe
              </label>
              <div className={`relative ${errors.password ? 'animate-shake' : ''}`}>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="bi bi-key text-gray-400"></i>
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  className={`w-full pl-10 pr-12 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                    errors.password
                      ? "border-red-500 focus:ring-red-500"
                      : "border-white/10 focus:ring-amber-500 focus:border-amber-500"
                  }`}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => {
                    setForm({ ...form, password: e.target.value });
                    if (errors.password) setErrors({ ...errors, password: "" });
                  }}
                  disabled={formLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition-colors"
                >
                  <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 text-sm text-red-400 flex items-center gap-1 animate-fade-in">
                  <i className="bi bi-exclamation-circle"></i>
                  {errors.password}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={formLoading}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-teal-600 hover:from-amber-600 hover:to-teal-700 text-ink font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-amber-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {formLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Connexion en cours...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right"></i>
                  Se connecter
                </>
              )}
            </button>
          </form>

          {/* Info comptes test */}
          <div className="mt-6 pt-6 border-t border-white/10">
            <div className="text-center text-sm text-gray-400">
              <p className="mb-2">
                <i className="bi bi-info-circle me-1"></i>
                Comptes de test disponibles
              </p>
              <div className="space-y-1 text-xs">
                <p><strong>Admin :</strong> admin@erp.com / Passer@123</p>
                <p><strong>RH :</strong> rh@erp.com / Passer@123</p>
                <p><strong>Comptable :</strong> comptable@erp.com / Passer@123</p>
                <p><strong>Employé :</strong> employe@erp.com / Passer@123</p>
              </div>
            </div>
          </div>
        </div>

        {/* Retour accueil */}
        <div className="text-center mt-6">
          <Link
            to="/"
            className="text-gray-400 hover:text-white transition-colors text-sm flex items-center justify-center gap-1"
          >
            <i className="bi bi-arrow-left"></i>
            Retour à l'accueil
          </Link>
        </div>
      </div>

      {/* Animation shake */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
          20%, 40%, 60%, 80% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}