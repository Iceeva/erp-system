import * as service from "./auth.service.js";

export const register = async (req, res) => {
  const user = await service.register(req.body);
  res.json(user);
};

export const login = async (req, res) => {
  try {
    const data = await service.login(req.body);
    res.json(data);
  } catch (e) {
    res.status(401).json({ error: e.message });
  }
};


export const verify = async (req, res) => {
  try {
    const user = await service.verifyToken(
      req.headers.authorization?.split(" ")[1]
    );
    res.json({ user });
  } catch (e) {
    res.status(401).json({ error: "Token invalide" });
  }
};