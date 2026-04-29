import http from "http";
import app from "../app.js";
import { initSocket } from "../sockets/socket.js";

const server = http.createServer(app);
initSocket(server);

const PORT = 5000;

server.listen(PORT, () => {
  console.log(`
 ╔════════════════════════════════════════════════╗
 ║        🚀  ERP Backend DÉMARRÉ 🚀                  ║
 ╠════════════════════════════════════════════════╣
 ║ PORT: ${PORT}                                     ║
 ║                                                ║
 ║ 📡 http://localhost:${PORT}                       ║
 ╚════════════════════════════════════════════════╝
  `);
});
