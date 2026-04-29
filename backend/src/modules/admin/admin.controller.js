import * as service from "./admin.service.js";

// Dashboard Admin
export const getAdminDashboard = (req, res) => {
  try {
    const stats = service.getAdminStats();
    res.json(stats);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// Logs d'activité
export const getLogs = (req, res) => {
  try {
    const { type, userId, startDate, endDate, page, limit } = req.query;
    const logs = service.getLogs({ type, userId, startDate, endDate, page, limit });
    res.json(logs);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// Configuration système
export const getSettings = (req, res) => {
  try {
    const settings = service.getSettings();
    res.json(settings);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const updateSettings = (req, res) => {
  try {
    const settings = service.updateSettings(req.body);
    res.json(settings);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

// Backup
export const createBackup = (req, res) => {
  try {
    const backup = service.createBackup();
    res.json(backup);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// Statistiques globales
export const getGlobalStats = (req, res) => {
  try {
    const stats = service.getGlobalStats();
    res.json(stats);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};