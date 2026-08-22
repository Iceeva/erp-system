// backend/api/index.js
// Point d'entrée serverless pour Vercel : une app Express est directement
// utilisable comme handler de fonction Node (signature (req, res)).
// Vercel route toutes les requêtes /api/* vers ce fichier (voir vercel.json).
import app from "../src/app.js";

export default app;
