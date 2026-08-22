import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { JWT_SECRET, JWT_EXPIRES } from "../../config/jwt.js";
import prisma from "../../config/db.js";
import { logActivity } from "../admin/admin.service.js";

const sanitize = (user) => {
  const { password, avatarUrl, ...rest } = user;
  return { ...rest, avatar: avatarUrl || null };
};

const signToken = (user) =>
  jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );

export const register = async (data) => {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new Error("Un utilisateur avec cet email existe déjà");

  const hash = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      password: hash,
      role: data.role || "employe",
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
    },
  });
  return sanitize(user);
};

export const login = async ({ email, password }, ip) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error("Email ou mot de passe incorrect");

  if (!user.active) throw new Error("Ce compte a été désactivé");

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const mins = Math.ceil((user.lockedUntil - new Date()) / 60000);
    throw new Error(`Compte temporairement verrouillé, réessayez dans ${mins} min`);
  }

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    const attempts = user.loginAttempts + 1;
    const settings = await prisma.settings.findUnique({ where: { id: 1 } });
    const maxAttempts = settings?.maxLoginAttempts || 5;
    const patch = { loginAttempts: attempts };
    if (attempts >= maxAttempts) {
      patch.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      patch.loginAttempts = 0;
    }
    await prisma.user.update({ where: { id: user.id }, data: patch });
    throw new Error("Email ou mot de passe incorrect");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLogin: new Date(), loginAttempts: 0, lockedUntil: null },
  });

  await logActivity("auth.login", user.id, { ip });

  return { user: sanitize(user), token: signToken(user) };
};

export const verifyToken = async (token) => {
  if (!token) throw new Error("Token manquant");
  const decoded = jwt.verify(token, JWT_SECRET);
  const user = await prisma.user.findUnique({ where: { id: decoded.id } });
  if (!user || !user.active) throw new Error("Utilisateur introuvable ou désactivé");
  return sanitize(user);
};
