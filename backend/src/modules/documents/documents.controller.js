import * as service from "./documents.service.js";

export const uploadDoc = (req, res) => {
  try {
    const doc = service.createDocument(req.body, req.file, req.user);
    res.json(doc);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

export const getDocs = (req, res) => {
  const docs = service.getDocuments(req.query);
  res.json(docs);
};

export const deleteDoc = (req, res) => {
  try {
    const doc = service.deleteDocument(req.params.id, req.user);
    res.json(doc);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};