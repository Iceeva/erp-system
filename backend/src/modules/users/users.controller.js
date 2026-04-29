// backend/src/modules/users/users.controller.js
import * as service from "./users.service.js";
import { createNotification } from "../notifications/notifications.service.js";
import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configuration upload avatar
const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/avatars";
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar-${req.params.id}-${Date.now()}${ext}`);
  }
});

const avatarUpload = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Seules les images (JPG, PNG, GIF, WebP) sont acceptées"));
    }
  }
}).single("avatar");

// ✅ Récupérer tous les utilisateurs (pour messagerie et admin)
export const getAllUsers = (req, res) => {
  try {
    const filters = req.query;
    const users = service.getUsers(filters);
    
    // Pour les non-admin, on ne renvoie que les infos de base
    if (req.user.role !== "admin") {
      const safeUsers = users.map(u => ({
        id: u.id,
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        role: u.role,
        position: u.position,
        department: u.department,
        avatar: u.avatar,
        active: u.active
      }));
      return res.json(safeUsers);
    }
    
    res.json(users);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// Récupérer un utilisateur par ID
export const getUserById = (req, res) => {
  try {
    const user = service.getUserById(req.params.id);
    if (!user) return res.status(404).json({ error: "Utilisateur non trouvé" });
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// Créer un utilisateur (Admin seulement)
export const create = (req, res) => {
  try {
    const user = service.createUser(req.body, req.user.id);
    
    createNotification({
      userId: user.id,
      title: "Bienvenue sur ERP Pro",
      message: "Votre compte a été créé. Veuillez compléter votre profil.",
      type: "success"
    });
    
    res.status(201).json(user);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

// Mettre à jour un utilisateur
export const update = (req, res) => {
  try {
    const user = service.updateUser(req.params.id, req.body, req.user);
    
    createNotification({
      userId: req.params.id,
      title: "Profil mis à jour",
      message: `${req.user.id === req.params.id ? "Votre" : "Le"} profil a été modifié.`,
      type: "info"
    });
    
    res.json(user);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

// Supprimer un utilisateur (Admin seulement)
export const remove = (req, res) => {
  try {
    service.deleteUser(req.params.id);
    res.json({ message: "Utilisateur supprimé avec succès" });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

// Mise à jour du profil utilisateur
export const updateProfile = (req, res) => {
  try {
    const user = service.updateUser(req.params.id, req.body, req.user);
    res.json(user);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

// Changer le mot de passe
export const changePassword = (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    service.changePassword(req.user.id, oldPassword, newPassword);
    res.json({ message: "Mot de passe changé avec succès" });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

// Admin reset password
export const adminResetPassword = (req, res) => {
  try {
    const { newPassword } = req.body;
    service.adminResetPassword(req.params.id, newPassword);
    
    createNotification({
      userId: req.params.id,
      title: "Mot de passe réinitialisé",
      message: "Votre mot de passe a été modifié par l'administrateur.",
      type: "warning"
    });
    
    res.json({ message: "Mot de passe réinitialisé avec succès" });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

// Activer/Désactiver un utilisateur
export const toggleActive = (req, res) => {
  try {
    const user = service.toggleActive(req.params.id);
    res.json(user);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

/**
 * Upload avatar - ✅ CORRIGÉ avec readJSON/writeJSON importés
 */
export const uploadAvatar = (req, res) => {
  avatarUpload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    
    if (!req.file) {
      return res.status(400).json({ error: "Aucun fichier sélectionné" });
    }
    
    try {
      const avatarUrl = `/uploads/avatars/${req.file.filename}`;
      
      // ✅ Utiliser readJSON et writeJSON importés en haut du fichier
      const users = readJSON("src/database/users.json");
      const userIndex = users.findIndex(u => u.id === req.params.id);
      
      if (userIndex === -1) {
        return res.status(404).json({ error: "Utilisateur non trouvé" });
      }
      
      // Mettre à jour l'avatar
      users[userIndex].avatar = avatarUrl;
      users[userIndex].updatedAt = new Date().toISOString();
      writeJSON("src/database/users.json", users);
      
      console.log(`✅ Avatar mis à jour pour ${users[userIndex].email}: ${avatarUrl}`);
      
      // Renvoyer l'utilisateur sans le mot de passe
      const { password, ...userWithoutPassword } = users[userIndex];
      res.json(userWithoutPassword);
    } catch (e) {
      console.error("❌ Erreur upload avatar:", e);
      res.status(500).json({ error: e.message });
    }
  });
};

// Routes pour l'admin
export const getUsersByRole = (req, res) => {
  try {
    const users = service.getUsers({ role: req.params.role });
    res.json(users);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

export const getUsersByDepartment = (req, res) => {
  try {
    const users = service.getUsers({ department: req.params.department });
    res.json(users);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

export const getInactiveUsers = (req, res) => {
  try {
    const users = service.getUsers({ active: false });
    res.json(users);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};