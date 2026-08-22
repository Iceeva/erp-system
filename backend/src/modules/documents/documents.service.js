import prisma from "../../config/db.js";
import { saveFile } from "../../utils/storage.js";

export const createDocument = async (data, file, user) => {
  if (!file) throw new Error("Aucun fichier fourni");

  const { url } = await saveFile(file.buffer, file.originalname, "documents");

  return prisma.document.create({
    data: {
      name: data.name || file.originalname,
      filename: file.originalname,
      url,
      type: file.mimetype,
      size: file.size,
      tags: data.tags ? data.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
      folder: data.folder || "root",
      uploadedById: user.id,
      history: { create: { action: "created", userId: user.id } },
    },
  });
};

export const createDocuments = async (data, files, user) => {
  if (!files || files.length === 0) throw new Error("Aucun fichier fourni");
  return Promise.all(files.map((file) => createDocument(data, file, user)));
};

export const getDocuments = async (query) => {
  const where = {};
  if (query.search) where.name = { contains: query.search, mode: "insensitive" };
  if (query.tag) where.tags = { has: query.tag };
  if (query.folder && query.folder !== "root") where.folder = query.folder;

  return prisma.document.findMany({
    where,
    include: { uploadedBy: { select: { firstName: true, lastName: true } } },
    orderBy: { createdAt: "desc" },
  });
};

export const deleteDocument = async (id, user) => {
  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc) throw new Error("Document introuvable");
  await prisma.document.delete({ where: { id } });
  return doc;
};
