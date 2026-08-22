// backend/src/utils/storage.js
//
// Stockage de fichiers compatible Vercel.
// Sur Vercel, le système de fichiers est en lecture seule (sauf /tmp,
// qui est éphémère) : on ne peut donc pas garder les uploads sur disque.
// -> Si BLOB_READ_WRITE_TOKEN est présent (Vercel Blob), on l'utilise.
// -> Sinon (dev local sans Blob configuré), on retombe sur le disque local
//    dans /uploads pour ne rien casser en développement.
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;

let putBlob = null;
if (useBlob) {
  const mod = await import("@vercel/blob");
  putBlob = mod.put;
}

const LOCAL_ROOT = path.resolve(process.cwd(), "uploads");

const ensureLocalDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

/**
 * Enregistre un buffer/fichier et retourne { url, filename }.
 * @param {Buffer} buffer - contenu du fichier
 * @param {String} originalName - nom d'origine (pour l'extension)
 * @param {String} folder - sous-dossier logique (documents, avatars, chat...)
 */
export const saveFile = async (buffer, originalName, folder = "misc") => {
  const ext = path.extname(originalName || "") || "";
  const filename = `${folder}-${uuidv4()}${ext}`;

  if (useBlob && putBlob) {
    const blob = await putBlob(`${folder}/${filename}`, buffer, {
      access: "public",
      addRandomSuffix: false,
    });
    return { url: blob.url, filename };
  }

  const dir = path.join(LOCAL_ROOT, folder);
  ensureLocalDir(dir);
  const filePath = path.join(dir, filename);
  fs.writeFileSync(filePath, buffer);
  return { url: `/uploads/${folder}/${filename}`, filename };
};

export const storageMode = useBlob ? "vercel-blob" : "local-disk";
