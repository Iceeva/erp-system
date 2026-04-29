import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import path from "path";

const dbPath = "src/database/documents.json";

// S'assurer que le fichier existe
if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, "[]", "utf8");
}

export const createDocument = (data, file, user) => {
  const docs = readJSON(dbPath);

  const newDoc = {
    id: uuidv4(),
    name: data.name || file.originalname,
    filename: file.filename,
    type: file.mimetype,
    size: file.size,
    tags: data.tags ? data.tags.split(",") : [],
    folder: data.folder || "root",
    uploadedBy: user.id,
    createdAt: new Date(),
    history: [
      {
        action: "created",
        date: new Date(),
        user: user.id
      }
    ]
  };

  docs.push(newDoc);
  writeJSON(dbPath, docs);

  return newDoc;
};

export const getDocuments = (query) => {
  console.log("📄 GET /documents - query:", query);
  let docs = [];
  try {
    docs = readJSON(dbPath);
  } catch (err) {
    console.error("❌ Erreur lecture documents.json:", err);
    return [];
  }

  console.log(`📦 ${docs.length} documents chargés`);

  if (query.search) {
    const search = query.search.toLowerCase();
    docs = docs.filter(d => d.name.toLowerCase().includes(search));
  }

  if (query.tag) {
    docs = docs.filter(d => d.tags.includes(query.tag));
  }

  if (query.folder && query.folder !== "root") {
    docs = docs.filter(d => d.folder === query.folder);
  }

  return docs;
};

export const deleteDocument = (id, user) => {
  let docs = readJSON(path);

  const doc = docs.find(d => d.id === id);
  if (!doc) throw new Error("Document introuvable");

  docs = docs.filter(d => d.id !== id);
  writeJSON(path, docs);

  return doc;
};