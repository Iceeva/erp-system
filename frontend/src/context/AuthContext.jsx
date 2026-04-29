// frontend/src/context/AuthContext.jsx
import { createContext, useState, useEffect } from "react";
import { toast } from "react-toastify";
import API from "../services/api";

export const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Important : commence à true
  const [token, setToken] = useState(null);

  // Vérifier le token au chargement
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken && storedUser) {
      try {
        // Vérifier que le token est toujours valide
        const res = await API.get("/auth/verify", {
          headers: { Authorization: `Bearer ${storedToken}` }
        });

        setUser(res.data.user || JSON.parse(storedUser));
        setToken(storedToken);
      } catch (err) {
        // Token invalide ou expiré
        console.log("Token invalide, déconnexion...");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
        setToken(null);

        // Ne pas afficher de toast au chargement initial
        if (window.location.pathname !== "/" && window.location.pathname !== "/login") {
          toast.warning("Votre session a expiré. Veuillez vous reconnecter.");
        }
      }
    }

    setLoading(false);
  };

  const login = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setToken(null);
    toast.info("Vous êtes déconnecté");
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated: !!user && !!token
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}