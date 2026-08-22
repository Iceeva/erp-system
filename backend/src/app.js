import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";
import path from "path";

import routes from "./routes/index.js";
import { securityMiddleware } from "./middleware/security.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();

// Nécessaire derrière le proxy de Vercel pour que req.ip / rate-limit fonctionnent correctement
app.set("trust proxy", 1);

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        return cb(null, true);
      }
      cb(new Error("Non autorisé par la politique CORS"));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Fichiers uploadés en local (utile seulement en dev ; en production, les
// fichiers sont servis directement depuis Vercel Blob via leur URL publique).
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

app.use(securityMiddleware);

app.get("/api/health", (req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
