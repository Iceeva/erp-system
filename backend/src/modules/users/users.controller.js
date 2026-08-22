// backend/src/modules/users/users.controller.js
import * as service from "./users.service.js";
import { createNotification } from "../notifications/notifications.service.js";
import { logActivity } from "../admin/admin.service.js";
import { saveFile } from "../../utils/storage.js";
import { imageUpload } from "../../utils/upload.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await service.getUsers(req.query);

  if (req.user.role !== "admin") {
    const safe = users.map((u) => ({
      id: u.id,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      role: u.role,
      position: u.position,
      department: u.department,
      avatar: u.avatar,
      active: u.active,
    }));
    return res.json(safe);
  }
  res.json(users);
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await service.getUserById(req.params.id);
  if (!user) return res.status(404).json({ error: "Utilisateur non trouvé" });
  res.json(user);
});

export const create = asyncHandler(async (req, res) => {
  const user = await service.createUser(req.body, req.user.id);
  await createNotification({
    userId: user.id,
    title: "Bienvenue sur ERP Pro",
    message: "Votre compte a été créé. Veuillez compléter votre profil.",
    type: "success",
  });
  await logActivity("user.created", req.user.id, { targetUserId: user.id, role: user.role });
  res.status(201).json(user);
});

export const update = asyncHandler(async (req, res) => {
  const user = await service.updateUser(req.params.id, req.body, req.user);
  await createNotification({
    userId: req.params.id,
    title: "Profil mis à jour",
    message: `${req.user.id === req.params.id ? "Votre" : "Le"} profil a été modifié.`,
    type: "info",
  });
  res.json(user);
});

export const remove = asyncHandler(async (req, res) => {
  await service.deleteUser(req.params.id);
  await logActivity("user.deleted", req.user.id, { targetUserId: req.params.id });
  res.json({ message: "Utilisateur supprimé avec succès" });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await service.updateUser(req.params.id, req.body, req.user);
  res.json(user);
});

export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  await service.changePassword(req.user.id, oldPassword, newPassword);
  res.json({ message: "Mot de passe changé avec succès" });
});

export const adminResetPassword = asyncHandler(async (req, res) => {
  await service.adminResetPassword(req.params.id, req.body.newPassword);
  await createNotification({
    userId: req.params.id,
    title: "Mot de passe réinitialisé",
    message: "Votre mot de passe a été modifié par l'administrateur.",
    type: "warning",
  });
  res.json({ message: "Mot de passe réinitialisé avec succès" });
});

export const toggleActive = asyncHandler(async (req, res) => {
  const user = await service.toggleActive(req.params.id);
  res.json(user);
});

export const uploadAvatar = [
  imageUpload.single("avatar"),
  asyncHandler(async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "Aucun fichier sélectionné" });
    const { url } = await saveFile(req.file.buffer, req.file.originalname, "avatars");
    const user = await service.setAvatar(req.params.id, url);
    res.json(user);
  }),
];

export const getUsersByRole = asyncHandler(async (req, res) => {
  res.json(await service.getUsers({ role: req.params.role }));
});

export const getUsersByDepartment = asyncHandler(async (req, res) => {
  res.json(await service.getUsers({ department: req.params.department }));
});

export const getInactiveUsers = asyncHandler(async (req, res) => {
  res.json(await service.getUsers({ active: false }));
});
