import pool from "../config/db.js";
import { readJSON, writeJSON } from "./fileHandler.js";

export const dbMode = async () => {
  try {
    await pool.query("SELECT 1");
    return "postgres";
  } catch {
    return "json";
  }
};