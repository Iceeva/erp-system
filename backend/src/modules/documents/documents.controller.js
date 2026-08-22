import * as service from "./documents.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const uploadDoc = asyncHandler(async (req, res) => {
  const doc = await service.createDocument(req.body, req.file, req.user);
  res.status(201).json(doc);
});

export const uploadDocs = asyncHandler(async (req, res) => {
  const docs = await service.createDocuments(req.body, req.files, req.user);
  res.status(201).json(docs);
});

export const getDocs = asyncHandler(async (req, res) => {
  res.json(await service.getDocuments(req.query));
});

export const deleteDoc = asyncHandler(async (req, res) => {
  const doc = await service.deleteDocument(req.params.id, req.user);
  res.json(doc);
});
