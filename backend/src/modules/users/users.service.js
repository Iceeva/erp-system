import bcrypt from "bcryptjs";
import prisma from "../../config/db.js";

// Le frontend existant attend un champ `avatar` (nom historique) ; on le
// mappe depuis `avatarUrl` en base pour rester compatible sans tout réécrire côté UI.
const sanitize = (user) => {
  if (!user) return user;
  const { password, avatarUrl, ...rest } = user;
  return { ...rest, avatar: avatarUrl || null };
};

export const getUsers = async (filters = {}) => {
  const where = {};
  if (filters.role) where.role = filters.role;
  if (filters.active !== undefined) where.active = filters.active === "true" || filters.active === true;
  if (filters.department) where.department = filters.department;
  if (filters.search) {
    const s = filters.search;
    where.OR = [
      { email: { contains: s, mode: "insensitive" } },
      { firstName: { contains: s, mode: "insensitive" } },
      { lastName: { contains: s, mode: "insensitive" } },
      { phone: { contains: s } },
    ];
  }
  const users = await prisma.user.findMany({ where, orderBy: { createdAt: "desc" } });
  return users.map(sanitize);
};

export const getUserById = async (id) => sanitize(await prisma.user.findUnique({ where: { id } }));

export const getUserByEmail = (email) => prisma.user.findUnique({ where: { email } });

export const createUser = async (data, createdBy) => {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new Error("Un utilisateur avec cet email existe déjà");

  const hashedPassword = await bcrypt.hash(data.password || "Passer@123", 10);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      password: hashedPassword,
      firstName: data.firstName || "Nouveau",
      lastName: data.lastName || "Utilisateur",
      role: data.role || "employe",
      phone: data.phone || "",
      department: data.department || "",
      position: data.position || "",
      createdBy,
    },
  });
  return sanitize(user);
};

export const updateUser = async (id, data, currentUser) => {
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) throw new Error("Utilisateur non trouvé");

  if (currentUser.role !== "admin" && currentUser.id !== id) {
    throw new Error("Vous n'avez pas les droits pour modifier cet utilisateur");
  }
  if (data.role && currentUser.role !== "admin") {
    throw new Error("Seul un administrateur peut modifier le rôle");
  }

  const patch = { ...data };
  delete patch.id;
  delete patch.password;
  if (!patch.role) delete patch.role;

  const user = await prisma.user.update({ where: { id }, data: patch });
  return sanitize(user);
};

export const deleteUser = (id) => prisma.user.delete({ where: { id } });

export const changePassword = async (userId, oldPassword, newPassword) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("Utilisateur non trouvé");

  const valid = await bcrypt.compare(oldPassword, user.password);
  if (!valid) throw new Error("Ancien mot de passe incorrect");

  await prisma.user.update({
    where: { id: userId },
    data: { password: await bcrypt.hash(newPassword, 10) },
  });
};

export const adminResetPassword = async (userId, newPassword) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("Utilisateur non trouvé");

  await prisma.user.update({
    where: { id: userId },
    data: { password: await bcrypt.hash(newPassword, 10) },
  });
};

export const toggleActive = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("Utilisateur non trouvé");

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { active: !user.active },
  });
  return sanitize(updated);
};

export const setAvatar = async (userId, avatarUrl) => {
  const user = await prisma.user.update({ where: { id: userId }, data: { avatarUrl } });
  return sanitize(user);
};
