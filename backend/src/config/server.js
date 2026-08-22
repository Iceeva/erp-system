// backend/src/config/server.js
// Utilisé UNIQUEMENT en développement local (npm run dev / npm start).
// Sur Vercel, c'est backend/api/index.js qui sert de point d'entrée.
import http from "http";
import app from "../app.js";
import { initSocket } from "../sockets/socket.js";

const server = http.createServer(app);
initSocket(server);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`
 ╔════════════════════════════════════════════════╗
 ║        🚀  ERP Backend DÉMARRÉ 🚀                ║
 ╠════════════════════════════════════════════════╣
 ║ PORT: ${PORT}
 ║ 📡 http://localhost:${PORT}
 ║ 🩺 http://localhost:${PORT}/api/health
 ╚════════════════════════════════════════════════╝
  `);
});
