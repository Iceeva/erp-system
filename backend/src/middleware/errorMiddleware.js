export const errorHandler = (err, req, res, next) => {
  console.error("❌ Error:", err.message);
  
  if (err.name === "ValidationError") {
    return res.status(400).json({
      error: "Erreur de validation",
      details: err.message
    });
  }
  
  if (err.name === "UnauthorizedError") {
    return res.status(401).json({
      error: "Non autorisé",
      details: "Token invalide ou expiré"
    });
  }
  
  return res.status(err.status || 500).json({
    error: err.message || "Erreur interne du serveur"
  });
};

export const notFound = (req, res) => {
  res.status(404).json({
    error: "Route non trouvée",
    path: req.originalUrl
  });
};