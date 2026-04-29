import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import { v4 as uuid } from "uuid";
import { JWT_SECRET, JWT_EXPIRES } from "../../config/jwt.js"; // Utilisez la config

const path = "src/database/users.json";

export const register = async (data) => {
  const users = readJSON(path);
  const hash = await bcrypt.hash(data.password, 10);
  const user = {
    id: uuid(),
    email: data.email,
    password: hash,
    role: data.role || "employe",
    firstName: data.firstName,
    lastName: data.lastName
  };
  users.push(user);
  writeJSON(path, users);
  return user;
};

export const login = async (data) => {
  const users = readJSON(path);
  const user = users.find(u => u.email === data.email);
  if (!user) throw new Error("Utilisateur non trouvé");

  const ok = await bcrypt.compare(data.password, user.password);
  if (!ok) throw new Error("Mot de passe incorrect");

  // Générer le token avec le secret et la durée définie
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES || "7d" });

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName
    },
    token
  };
};