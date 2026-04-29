import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import path from "path";

const logsPath = "src/database/logs.json";
const settingsPath = "src/database/settings.json";

// Statistiques admin
export const getAdminStats = () => {
  const users = readJSON("src/database/users.json");
  const invoices = readJSON("src/database/invoices.json");
  const logs = readJSON(logsPath);
  
  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.active).length;
  const totalRevenue = invoices
    .filter(i => i.status === "paid")
    .reduce((sum, i) => sum + i.total, 0);
  
  const recentLogs = logs
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);
  
  return {
    totalUsers,
    activeUsers,
    totalRevenue,
    recentLogs,
    usersByRole: {
      admin: users.filter(u => u.role === "admin").length,
      rh: users.filter(u => u.role === "rh").length,
      comptable: users.filter(u => u.role === "comptable").length,
      employe: users.filter(u => u.role === "employe").length,
    }
  };
};

// Gestion des logs
export const logActivity = (action, userId, details = {}) => {
  const logs = readJSON(logsPath);
  
  logs.push({
    id: uuidv4(),
    action,
    userId,
    details,
    ip: details.ip || "localhost",
    createdAt: new Date().toISOString()
  });
  
  writeJSON(logsPath, logs);
};

export const getLogs = (filters = {}) => {
  let logs = readJSON(logsPath);
  
  if (filters.type) {
    logs = logs.filter(l => l.action === filters.type);
  }
  
  if (filters.userId) {
    logs = logs.filter(l => l.userId === filters.userId);
  }
  
  if (filters.startDate) {
    logs = logs.filter(l => new Date(l.createdAt) >= new Date(filters.startDate));
  }
  
  if (filters.endDate) {
    logs = logs.filter(l => new Date(l.createdAt) <= new Date(filters.endDate));
  }
  
  // Pagination
  const page = parseInt(filters.page) || 1;
  const limit = parseInt(filters.limit) || 50;
  const start = (page - 1) * limit;
  const end = start + limit;
  
  return {
    logs: logs.slice(start, end),
    total: logs.length,
    page,
    totalPages: Math.ceil(logs.length / limit)
  };
};

// Paramètres système
export const getSettings = () => {
  return readJSON(settingsPath);
};

export const updateSettings = (updates) => {
  const settings = readJSON(settingsPath);
  const updated = { ...settings, ...updates, updatedAt: new Date().toISOString() };
  writeJSON(settingsPath, updated);
  return updated;
};

// Backup system
export const createBackup = () => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.join("backups", `backup-${timestamp}`);
  
  fs.mkdirSync(backupDir, { recursive: true });
  
  const dbPath = path.join("src", "database");
  const files = fs.readdirSync(dbPath);
  
  files.forEach(file => {
    fs.copyFileSync(
      path.join(dbPath, file),
      path.join(backupDir, file)
    );
  });
  
  return {
    id: `backup-${timestamp}`,
    path: backupDir,
    files: files.length,
    createdAt: new Date().toISOString()
  };
};