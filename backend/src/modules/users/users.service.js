// backend/src/modules/users/users.service.js
import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";

const path = "src/database/users.json";

// Récupérer tous les utilisateurs avec filtres
export const getUsers = (filters = {}) => {
  let users = readJSON(path);
  
  // Appliquer les filtres
  if (filters.role) {
    users = users.filter(u => u.role === filters.role);
  }
  
  if (filters.active !== undefined) {
    users = users.filter(u => u.active === (filters.active === 'true'));
  }
  
  if (filters.department) {
    users = users.filter(u => u.department === filters.department);
  }
  
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    users = users.filter(u => 
      (u.email || "").toLowerCase().includes(searchLower) ||
      (u.firstName || "").toLowerCase().includes(searchLower) ||
      (u.lastName || "").toLowerCase().includes(searchLower) ||
      (u.phone || "").includes(filters.search)
    );
  }
  
  // Toujours exclure les mots de passe des résultats
  return users.map(({ password, ...user }) => user);
};

// Récupérer un utilisateur par ID
export const getUserById = (id) => {
  const users = readJSON(path);
  const user = users.find(u => u.id === id);
  if (!user) return null;
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

// Récupérer par email (pour login)
export const getUserByEmail = (email) => {
  const users = readJSON(path);
  return users.find(u => u.email === email);
};

// Créer un utilisateur
export const createUser = async (data, createdBy) => {
  const users = readJSON(path);
  
  if (users.find(u => u.email === data.email)) {
    throw new Error("Un utilisateur avec cet email existe déjà");
  }
  
  const hashedPassword = await bcrypt.hash(data.password || "Passer@123", 10);
  
  const newUser = {
    id: uuidv4(),
    email: data.email,
    password: hashedPassword,
    firstName: data.firstName || "Nouveau",
    lastName: data.lastName || "Utilisateur",
    role: data.role || "employe",
    phone: data.phone || "",
    department: data.department || "",
    position: data.position || "",
    profileComplete: false,
    avatar: null,
    createdAt: new Date().toISOString(),
    createdBy: createdBy,
    updatedAt: new Date().toISOString(),
    lastLogin: null,
    active: true
  };
  
  users.push(newUser);
  writeJSON(path, users);
  
  const { password, ...userWithoutPassword } = newUser;
  return userWithoutPassword;
};

// Mettre à jour un utilisateur
export const updateUser = (id, data, currentUser) => {
  const users = readJSON(path);
  const index = users.findIndex(u => u.id === id);
  
  if (index === -1) throw new Error("Utilisateur non trouvé");
  
  // Seul l'admin ou le propriétaire peut modifier
  if (currentUser.role !== 'admin' && currentUser.id !== id) {
    throw new Error("Vous n'avez pas les droits pour modifier cet utilisateur");
  }
  
  // Bloquer la modification du rôle sauf pour Admin
  if (data.role && currentUser.role !== 'admin') {
    throw new Error("Seul un administrateur peut modifier le rôle");
  }
  
  users[index] = {
    ...users[index],
    ...data,
    id: users[index].id,
    password: users[index].password,
    role: data.role || users[index].role,
    updatedAt: new Date().toISOString()
  };
  
  writeJSON(path, users);
  
  const { password, ...userWithoutPassword } = users[index];
  return userWithoutPassword;
};

// Supprimer un utilisateur
export const deleteUser = (id) => {
  let users = readJSON(path);
  users = users.filter(u => u.id !== id);
  writeJSON(path, users);
};

// Changer le mot de passe
export const changePassword = async (userId, oldPassword, newPassword) => {
  const users = readJSON(path);
  const user = users.find(u => u.id === userId);
  
  if (!user) throw new Error("Utilisateur non trouvé");
  
  const isValid = await bcrypt.compare(oldPassword, user.password);
  if (!isValid) throw new Error("Ancien mot de passe incorrect");
  
  user.password = await bcrypt.hash(newPassword, 10);
  user.updatedAt = new Date().toISOString();
  
  writeJSON(path, users);
};

// Admin reset password
export const adminResetPassword = async (userId, newPassword) => {
  const users = readJSON(path);
  const user = users.find(u => u.id === userId);
  
  if (!user) throw new Error("Utilisateur non trouvé");
  
  user.password = await bcrypt.hash(newPassword, 10);
  user.updatedAt = new Date().toISOString();
  
  writeJSON(path, users);
};

// Activer/Désactiver
export const toggleActive = (userId) => {
  const users = readJSON(path);
  const user = users.find(u => u.id === userId);
  
  if (!user) throw new Error("Utilisateur non trouvé");
  
  user.active = !user.active;
  user.updatedAt = new Date().toISOString();
  
  writeJSON(path, users);
  
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
};