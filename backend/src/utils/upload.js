// backend/src/utils/upload.js
// Multer en mémoire (buffer) — nécessaire car le disque n'est pas
// persistant sur Vercel. Les fichiers sont ensuite envoyés vers le
// stockage choisi par utils/storage.js.
import multer from "multer";

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
});

export const imageUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const okExt = allowed.test(file.originalname.toLowerCase());
    const okMime = allowed.test(file.mimetype);
    if (okExt && okMime) return cb(null, true);
    cb(new Error("Seules les images (JPG, PNG, GIF, WebP) sont acceptées"));
  },
});
