import { io } from "socket.io-client";
import { API_ORIGIN } from "../services/api";

// ⚠️ Socket.IO ne fonctionne pas sur les fonctions serverless de Vercel
// (pas de connexion persistante). En production sur Vercel, cette connexion
// échouera silencieusement — le reste de l'app continue de fonctionner via
// les appels REST classiques. Voir README pour plus de détails.
const socket = io(API_ORIGIN || undefined, {
  transports: ["websocket", "polling"],
  reconnectionAttempts: 5,
  autoConnect: true,
});

socket.on("connect_error", () => {
  // Échec silencieux : normal en environnement serverless (Vercel).
});

export default socket;
