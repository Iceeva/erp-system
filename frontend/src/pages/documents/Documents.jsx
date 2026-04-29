// frontend/src/pages/documents/Documents.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "react-toastify";
import API from "../../services/api";
import Modal from "../../components/ui/Modal";
import * as XLSX from "xlsx";

// ============ CONSTANTES ============
const FILE_TYPE_CONFIG = {
  image: { icon: "bi-file-image", color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20", gradient: "from-blue-500 to-cyan-600", label: "Image" },
  pdf: { icon: "bi-file-pdf", color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20", gradient: "from-red-500 to-rose-600", label: "PDF" },
  word: { icon: "bi-file-word", color: "text-blue-700", bg: "bg-blue-50 dark:bg-blue-900/20", gradient: "from-blue-700 to-indigo-600", label: "Word" },
  excel: { icon: "bi-file-excel", color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20", gradient: "from-green-500 to-emerald-600", label: "Excel" },
  powerpoint: { icon: "bi-file-ppt", color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-900/20", gradient: "from-orange-500 to-amber-600", label: "PowerPoint" },
  video: { icon: "bi-file-play", color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20", gradient: "from-purple-500 to-violet-600", label: "Vidéo" },
  audio: { icon: "bi-file-music", color: "text-pink-500", bg: "bg-pink-50 dark:bg-pink-900/20", gradient: "from-pink-500 to-rose-600", label: "Audio" },
  archive: { icon: "bi-file-zip", color: "text-yellow-600", bg: "bg-yellow-50 dark:bg-yellow-900/20", gradient: "from-yellow-500 to-amber-600", label: "Archive" },
  text: { icon: "bi-file-text", color: "text-gray-500", bg: "bg-gray-50 dark:bg-gray-900/20", gradient: "from-gray-500 to-gray-600", label: "Texte" },
  default: { icon: "bi-file-earmark", color: "text-gray-400", bg: "bg-gray-50 dark:bg-gray-900/20", gradient: "from-gray-400 to-gray-500", label: "Fichier" }
};

const SUGGESTED_TAGS = ["important", "urgent", "contrat", "facture", "rapport", "confidentiel", "brouillon", "final", "2024", "2025", "admin", "rh"];

const DEFAULT_FOLDERS = [
  { id: "root", name: "Racine", parent: null, icon: "bi-house" },
  { id: "contrats", name: "Contrats", parent: "root", icon: "bi-file-earmark-text" },
  { id: "factures", name: "Factures", parent: "root", icon: "bi-receipt" },
  { id: "rh", name: "Ressources Humaines", parent: "root", icon: "bi-people" },
  { id: "admin", name: "Administratif", parent: "root", icon: "bi-shield" },
  { id: "marketing", name: "Marketing", parent: "root", icon: "bi-megaphone" }
];

// ============ SOUS-COMPOSANTS ============

/**
 * Résumé statistique
 */
function DocumentsSummary({ documents, totalSize }) {
  const total = documents.length;
  const typesCount = new Set(documents.map(d => d.type).filter(Boolean)).size;
  const tagsCount = new Set(documents.flatMap(d => d.tags || [])).size;

  const stats = [
    { label: "Total documents", value: total, icon: "bi-file-earmark-fill", gradient: "from-blue-500 to-cyan-600", bg: "bg-blue-50 dark:bg-blue-900/20", text: "text-blue-600 dark:text-blue-400" },
    { label: "Taille totale", value: formatFileSize(totalSize), icon: "bi-hdd", gradient: "from-green-500 to-emerald-600", bg: "bg-green-50 dark:bg-green-900/20", text: "text-green-600 dark:text-green-400", isCurrency: true },
    { label: "Types de fichiers", value: typesCount, icon: "bi-grid-3x3", gradient: "from-purple-500 to-violet-600", bg: "bg-purple-50 dark:bg-purple-900/20", text: "text-purple-600 dark:text-purple-400" },
    { label: "Tags utilisés", value: tagsCount, icon: "bi-tags-fill", gradient: "from-orange-500 to-amber-600", bg: "bg-orange-50 dark:bg-orange-900/20", text: "text-orange-600 dark:text-orange-400" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, i) => (
        <div key={i} className={`relative overflow-hidden ${stat.bg} rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all group`}>
          <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${stat.gradient} opacity-10 rounded-bl-full transition-transform group-hover:scale-150`}></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium opacity-80 uppercase tracking-wider">{stat.label}</span>
              <i className={`bi ${stat.icon} text-lg ${stat.text}`}></i>
            </div>
            <div className={`font-bold ${stat.isCurrency ? "text-sm" : "text-2xl"} ${stat.text}`}>{stat.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Icône de fichier avec couleur selon le type
 */
function FileIcon({ type, size = "md" }) {
  const sizes = { sm: "w-8 h-8 text-lg", md: "w-12 h-12 text-2xl", lg: "w-20 h-20 text-5xl" };
  let fileType = "default";

  if (!type) fileType = "default";
  else if (type.startsWith("image/")) fileType = "image";
  else if (type.includes("pdf")) fileType = "pdf";
  else if (type.includes("word") || type.includes("document")) fileType = "word";
  else if (type.includes("excel") || type.includes("spreadsheet")) fileType = "excel";
  else if (type.includes("presentation") || type.includes("powerpoint")) fileType = "powerpoint";
  else if (type.startsWith("video/")) fileType = "video";
  else if (type.startsWith("audio/")) fileType = "audio";
  else if (type.includes("zip") || type.includes("rar") || type.includes("tar")) fileType = "archive";
  else if (type.startsWith("text/")) fileType = "text";

  const config = FILE_TYPE_CONFIG[fileType];

  return (
    <div className={`${sizes[size]} ${config.bg} rounded-xl flex items-center justify-center`}>
      <i className={`bi ${config.icon} ${sizes[size] === "lg" ? "text-5xl" : "text-2xl"} ${config.color}`}></i>
    </div>
  );
}

/**
 * Badge de tag
 */
function TagBadge({ tag, onClick, onRemove, removable = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800 ${onClick ? "cursor-pointer hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors" : ""}`}
      onClick={onClick}
    >
      <i className="bi bi-tag text-xs"></i>
      {tag}
      {removable && (
        <button onClick={onRemove} className="hover:text-red-500 transition-colors ml-1">
          <i className="bi bi-x text-xs"></i>
        </button>
      )}
    </span>
  );
}

/**
 * Carte document
 */
function DocumentCard({ doc, onPreview, onDownload, onDelete, onTags, onFilterByTag }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all group hover:-translate-y-1 cursor-pointer" onClick={() => onPreview(doc)}>
      {/* Icône */}
      <div className="p-5 pb-0 flex justify-center">
        <FileIcon type={doc.type} size="lg" />
      </div>

      {/* Infos */}
      <div className="p-5">
        <h3 className="font-semibold text-center truncate mb-2" title={doc.name || doc.originalName}>{doc.name || doc.originalName || "Sans nom"}</h3>
        <p className="text-xs text-gray-400 text-center mb-3">{FILE_TYPE_CONFIG[getFileTypeKey(doc.type)]?.label || "Fichier"} • {formatFileSize(doc.size)}</p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 justify-center mb-3 min-h-[28px]">
          {doc.tags?.slice(0, 3).map(tag => (
            <TagBadge key={tag} tag={tag} onClick={(e) => { e.stopPropagation(); onFilterByTag(tag); }} />
          ))}
          {(doc.tags?.length || 0) > 3 && (
            <span className="text-xs text-gray-400">+{doc.tags.length - 3}</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900/50 rounded-b-2xl border-t border-gray-100 dark:border-gray-700 flex gap-1">
        <button onClick={(e) => { e.stopPropagation(); onPreview(doc); }} className="flex-1 btn btn-sm btn-outline-secondary" title="Aperçu">
          <i className="bi bi-eye"></i>
        </button>
        <button onClick={(e) => { e.stopPropagation(); onDownload(doc); }} className="flex-1 btn btn-sm btn-outline-primary" title="Télécharger">
          <i className="bi bi-download"></i>
        </button>
        <button onClick={(e) => { e.stopPropagation(); onTags(doc); }} className="btn btn-sm btn-outline-info" title="Tags">
          <i className="bi bi-tags"></i>
        </button>
        <button onClick={(e) => { e.stopPropagation(); onDelete(doc.id); }} className="btn btn-sm btn-outline-danger" title="Supprimer">
          <i className="bi bi-trash"></i>
        </button>
      </div>
    </div>
  );
}

// ============ UTILITAIRES ============
function getFileTypeKey(type) {
  if (!type) return "default";
  if (type.startsWith("image/")) return "image";
  if (type.includes("pdf")) return "pdf";
  if (type.includes("word") || type.includes("document")) return "word";
  if (type.includes("excel") || type.includes("spreadsheet")) return "excel";
  if (type.includes("presentation") || type.includes("powerpoint")) return "powerpoint";
  if (type.startsWith("video/")) return "video";
  if (type.startsWith("audio/")) return "audio";
  if (type.includes("zip") || type.includes("rar") || type.includes("tar")) return "archive";
  if (type.startsWith("text/")) return "text";
  return "default";
}

function formatFileSize(bytes) {
  if (!bytes) return "0 B";
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

// ============ COMPOSANT PRINCIPAL ============

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [showTagsModal, setShowTagsModal] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [docToDelete, setDocToDelete] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [currentFolder, setCurrentFolder] = useState("root");
  const [folderPath, setFolderPath] = useState(["root"]);
  const [newFolderName, setNewFolderName] = useState("");
  const [newTag, setNewTag] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "table"
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);

  const [filters, setFilters] = useState({ search: "", type: "", tag: "", sortBy: "date", sortOrder: "desc" });
  const [folders, setFolders] = useState(DEFAULT_FOLDERS);

  // Chargement
  const loadDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const params = { folder: currentFolder, ...filters };
      const queryString = new URLSearchParams(params).toString();
      const res = await API.get(`/documents?${queryString}`);
      setDocuments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors du chargement des documents");
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }, [currentFolder, filters]);

  useEffect(() => { loadDocuments(); }, [loadDocuments]);

  // Upload
  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await uploadFiles(files);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const uploadFiles = async (files) => {
    setUploading(true);
    setUploadProgress(0);
    const formData = new FormData();
    formData.append("folder", currentFolder);
    for (let i = 0; i < files.length; i++) {
      formData.append("files", files[i]);
    }
    try {
      await API.post("/documents/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percent);
          }
        }
      });
      toast.success(`✅ ${files.length} document(s) uploadé(s) avec succès`);
      loadDocuments();
    } catch (err) {
      toast.error("Erreur lors de l'upload");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // Drag & Drop
  const handleDragOver = (e) => { e.preventDefault(); setDragOver(true); };
  const handleDragLeave = () => setDragOver(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) uploadFiles(files);
  };

  // CRUD
  const handleDelete = async () => {
    if (!docToDelete) return;
    try {
      await API.delete(`/documents/${docToDelete}`);
      toast.success("🗑️ Document supprimé");
      setShowDeleteConfirm(false);
      setDocToDelete(null);
      if (showPreview && selectedDoc?.id === docToDelete) {
        setShowPreview(false);
        setSelectedDoc(null);
      }
      loadDocuments();
    } catch (err) {
      toast.error("Erreur lors de la suppression");
    }
  };

  const handleDownload = (doc) => {
    const link = document.createElement("a");
    link.href = `http://localhost:5000/uploads/documents/${doc.filename}`;
    link.download = doc.originalName || doc.name || doc.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("📥 Téléchargement démarré");
  };

  const handlePreview = (doc) => {
    setSelectedDoc(doc);
    setShowPreview(true);
  };

  // Tags
  const handleAddTag = async () => {
    if (!selectedDoc || !newTag.trim()) return;
    const updatedTags = [...(selectedDoc.tags || []), newTag.trim().toLowerCase()];
    try {
      await API.patch(`/documents/${selectedDoc.id}`, { tags: updatedTags });
      toast.success("🏷️ Tag ajouté");
      setNewTag("");
      loadDocuments();
      setShowTagsModal(false);
    } catch (err) {
      toast.error("Erreur lors de l'ajout du tag");
    }
  };

  const handleRemoveTag = async (tagToRemove) => {
    if (!selectedDoc) return;
    const updatedTags = (selectedDoc.tags || []).filter(t => t !== tagToRemove);
    try {
      await API.patch(`/documents/${selectedDoc.id}`, { tags: updatedTags });
      toast.success("Tag supprimé");
      loadDocuments();
    } catch (err) {
      toast.error("Erreur lors de la suppression du tag");
    }
  };

  const handleFilterByTag = (tag) => {
    setFilters({ ...filters, tag });
  };

  // Dossiers
  const handleCreateFolder = () => {
    if (!newFolderName.trim()) { toast.error("Veuillez entrer un nom de dossier"); return; }
    const newFolder = { id: `folder-${Date.now()}`, name: newFolderName.trim(), parent: currentFolder, icon: "bi-folder" };
    setFolders([...folders, newFolder]);
    toast.success("📁 Dossier créé");
    setNewFolderName("");
    setShowFolderModal(false);
  };

  const navigateToFolder = (folderId) => {
    setCurrentFolder(folderId);
    const newPath = [];
    let current = folderId;
    while (current) {
      newPath.unshift(current);
      const folder = folders.find(f => f.id === current);
      current = folder?.parent || null;
    }
    setFolderPath(newPath.length > 0 ? newPath : ["root"]);
  };

  const navigateUp = () => {
    const currentFolderObj = folders.find(f => f.id === currentFolder);
    if (currentFolderObj?.parent) {
      navigateToFolder(currentFolderObj.parent);
    }
  };

  // Stats
  const totalSize = documents.reduce((sum, doc) => sum + (doc.size || 0), 0);
  const currentFolderData = folders.filter(f => f.parent === currentFolder);
  const hasActiveFilters = filters.search || filters.type || filters.tag;

  return (
    <div className="p-6 animate-fade-in">
      {/* ============ EN-TÊTE ============ */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg">
              <i className="bi bi-folder-fill text-2xl text-white"></i>
            </div>
            Gestion Documentaire
          </h1>
          <p className="text-gray-500 mt-2">{documents.length} document{documents.length !== 1 ? "s" : ""} • {formatFileSize(totalSize)}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border flex">
            <button onClick={() => setViewMode("grid")} className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === "grid" ? "bg-yellow-500 text-white shadow" : "text-gray-500 hover:text-gray-700"}`}>
              <i className="bi bi-grid-3x3-gap-fill mr-1"></i> Cartes
            </button>
            <button onClick={() => setViewMode("table")} className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === "table" ? "bg-yellow-500 text-white shadow" : "text-gray-500 hover:text-gray-700"}`}>
              <i className="bi bi-table mr-1"></i> Tableau
            </button>
          </div>
          <button onClick={() => setShowFolderModal(true)} className="btn btn-outline-secondary">
            <i className="bi bi-folder-plus mr-2"></i> Nouveau dossier
          </button>
          <button onClick={() => fileInputRef.current?.click()} className="btn btn-primary shadow-lg" disabled={uploading}>
            {uploading ? (
              <><div className="spinner-border spinner-border-sm mr-2"></div> {uploadProgress}%</>
            ) : (
              <><i className="bi bi-cloud-upload mr-2"></i> Uploader</>
            )}
          </button>
          <input ref={fileInputRef} type="file" multiple onChange={handleUpload} className="hidden" style={{ display: "none" }} />
        </div>
      </div>

      {/* ============ RÉSUMÉ ============ */}
      <DocumentsSummary documents={documents} totalSize={totalSize} />

      {/* ============ FIL D'ARIANE ============ */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-3 mb-4 shadow-sm border flex items-center text-sm overflow-x-auto">
        <button onClick={() => navigateToFolder("root")} className="flex items-center gap-1 text-gray-500 hover:text-yellow-600 transition-colors">
          <i className="bi bi-house"></i> Racine
        </button>
        {folderPath.slice(1).map((folderId, index) => {
          const folder = folders.find(f => f.id === folderId);
          return (
            <span key={folderId} className="flex items-center">
              <i className="bi bi-chevron-right mx-2 text-gray-400 text-xs"></i>
              <button onClick={() => navigateToFolder(folderId)} className={`hover:text-yellow-600 transition-colors ${index === folderPath.length - 2 ? "font-semibold text-yellow-600" : "text-gray-500"}`}>
                {folder?.name || folderId}
              </button>
            </span>
          );
        })}
        {currentFolder !== "root" && (
          <button onClick={navigateUp} className="ml-auto text-gray-400 hover:text-gray-600" title="Dossier parent">
            <i className="bi bi-arrow-up-circle"></i>
          </button>
        )}
      </div>

      {/* ============ SOUS-DOSSIERS ============ */}
      {currentFolderData.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-6">
          {currentFolderData.map(folder => (
            <button
              key={folder.id}
              onClick={() => navigateToFolder(folder.id)}
              className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-xl px-4 py-3 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md hover:scale-105 transition-all group"
            >
              <i className={`bi ${folder.icon || "bi-folder-fill"} text-2xl text-yellow-500 group-hover:text-yellow-600`}></i>
              <span className="font-medium text-sm">{folder.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* ============ FILTRES ============ */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
          <div className="md:col-span-2">
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider"><i className="bi bi-search mr-1"></i>Recherche</label>
            <input type="text" className="form-control form-control-sm" placeholder="Nom du fichier..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider"><i className="bi bi-filter mr-1"></i>Type</label>
            <select className="form-select form-select-sm" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
              <option value="">Tous</option>
              <option value="image">Images</option>
              <option value="pdf">PDF</option>
              <option value="document">Documents</option>
              <option value="spreadsheet">Tableurs</option>
              <option value="video">Vidéos</option>
              <option value="archive">Archives</option>
            </select>
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider"><i className="bi bi-tag mr-1"></i>Tag</label>
            <select className="form-select form-select-sm" value={filters.tag} onChange={(e) => setFilters({ ...filters, tag: e.target.value })}>
              <option value="">Tous</option>
              {SUGGESTED_TAGS.map(tag => <option key={tag} value={tag}>{tag}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label text-xs font-medium text-gray-500 uppercase tracking-wider"><i className="bi bi-sort-down mr-1"></i>Trier</label>
            <select className="form-select form-select-sm" value={filters.sortBy} onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}>
              <option value="date">Date</option>
              <option value="name">Nom</option>
              <option value="size">Taille</option>
              <option value="type">Type</option>
            </select>
          </div>
          <div className="flex items-end">
            {hasActiveFilters && (
              <button onClick={() => setFilters({ search: "", type: "", tag: "", sortBy: "date", sortOrder: "desc" })} className="btn btn-outline-secondary btn-sm w-full">
                <i className="bi bi-x-circle mr-1"></i> Réinitialiser
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ============ ZONE DROP ============ */}
      <div
        ref={dropZoneRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-2xl transition-all mb-6 ${dragOver ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 scale-105" : "border-gray-200 dark:border-gray-700"} ${documents.length === 0 && currentFolderData.length === 0 ? "min-h-[300px]" : "min-h-[60px]"}`}
      >
        {dragOver && (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <i className="bi bi-cloud-upload text-5xl text-yellow-500 mb-3 block"></i>
              <p className="text-lg font-semibold text-yellow-600">Déposez vos fichiers ici</p>
              <p className="text-sm text-gray-500">Relâchez pour uploader</p>
            </div>
          </div>
        )}
      </div>

      {/* ============ CONTENU ============ */}
      {uploading && (
        <div className="mb-6 bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border">
          <div className="flex items-center gap-3">
            <div className="spinner-border spinner-border-sm text-yellow-500"></div>
            <span className="font-medium">Upload en cours...</span>
            <span className="text-sm text-gray-500">{uploadProgress}%</span>
          </div>
          <div className="mt-2 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div className="bg-gradient-to-r from-yellow-500 to-amber-600 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="text-center">
            <div className="loader mb-4"></div>
            <p className="text-gray-500">Chargement des documents...</p>
          </div>
        </div>
      ) : documents.length === 0 && currentFolderData.length === 0 && !dragOver ? (
        <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="bi bi-folder2-open text-5xl text-gray-400"></i>
          </div>
          <h3 className="text-xl font-semibold mb-2">Dossier vide</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">Glissez-déposez vos fichiers ici ou utilisez les boutons ci-dessous</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => setShowFolderModal(true)} className="btn btn-outline-secondary">
              <i className="bi bi-folder-plus mr-2"></i> Créer un dossier
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="btn btn-primary">
              <i className="bi bi-cloud-upload mr-2"></i> Uploader des fichiers
            </button>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        /* ============ VUE CARTES ============ */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {documents.map(doc => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              onPreview={handlePreview}
              onDownload={handleDownload}
              onDelete={(id) => { setDocToDelete(id); setShowDeleteConfirm(true); }}
              onTags={(doc) => { setSelectedDoc(doc); setShowTagsModal(true); }}
              onFilterByTag={handleFilterByTag}
            />
          ))}
        </div>
      ) : (
        /* ============ VUE TABLEAU ============ */
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table table-hover mb-0">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50">
                  <th className="ps-4">Document</th>
                  <th>Taille</th>
                  <th>Type</th>
                  <th>Tags</th>
                  <th>Date</th>
                  <th className="pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map(doc => (
                  <tr key={doc.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer" onClick={() => handlePreview(doc)}>
                    <td className="ps-4">
                      <div className="flex items-center gap-3">
                        <FileIcon type={doc.type} size="sm" />
                        <div>
                          <div className="font-medium truncate max-w-[200px]">{doc.name || doc.originalName || "Sans nom"}</div>
                          <div className="text-xs text-gray-400">{doc.filename}</div>
                        </div>
                      </div>
                    </td>
                    <td className="text-sm">{formatFileSize(doc.size)}</td>
                    <td><span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{doc.type?.split("/")[1]?.toUpperCase() || "Fichier"}</span></td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {doc.tags?.slice(0, 2).map(tag => <TagBadge key={tag} tag={tag} onClick={(e) => { e.stopPropagation(); handleFilterByTag(tag); }} />)}
                        {(doc.tags?.length || 0) > 2 && <span className="text-xs text-gray-400">+{doc.tags.length - 2}</span>}
                      </div>
                    </td>
                    <td className="text-sm text-gray-500">{new Date(doc.createdAt || doc.updatedAt).toLocaleDateString("fr-FR")}</td>
                    <td className="pe-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-1">
                        <button onClick={() => handlePreview(doc)} className="btn btn-sm btn-outline-secondary" title="Aperçu"><i className="bi bi-eye"></i></button>
                        <button onClick={() => handleDownload(doc)} className="btn btn-sm btn-outline-primary" title="Télécharger"><i className="bi bi-download"></i></button>
                        <button onClick={() => { setSelectedDoc(doc); setShowTagsModal(true); }} className="btn btn-sm btn-outline-info" title="Tags"><i className="bi bi-tags"></i></button>
                        <button onClick={() => { setDocToDelete(doc.id); setShowDeleteConfirm(true); }} className="btn btn-sm btn-outline-danger" title="Supprimer"><i className="bi bi-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============ MODALS ============ */}

      {/* Modal Prévisualisation */}
      <Modal show={showPreview} onClose={() => { setShowPreview(false); setSelectedDoc(null); }} title="" size="xl">
        {selectedDoc && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <FileIcon type={selectedDoc.type} size="md" />
              <div>
                <h3 className="text-xl font-bold">{selectedDoc.name || selectedDoc.originalName}</h3>
                <p className="text-sm text-gray-500">{formatFileSize(selectedDoc.size)} • {selectedDoc.type}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
              <div><span className="text-xs text-gray-500">Auteur</span><p className="font-medium">{selectedDoc.uploadedBy || "Système"}</p></div>
              <div><span className="text-xs text-gray-500">Date</span><p className="font-medium">{new Date(selectedDoc.createdAt).toLocaleDateString("fr-FR", { dateStyle: "long" })}</p></div>
              <div><span className="text-xs text-gray-500">Dossier</span><p className="font-medium">{folders.find(f => f.id === selectedDoc.folder)?.name || selectedDoc.folder || "Racine"}</p></div>
              <div><span className="text-xs text-gray-500">Taille</span><p className="font-medium">{formatFileSize(selectedDoc.size)}</p></div>
            </div>

            <div>
              <span className="text-sm text-gray-500">Tags :</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedDoc.tags?.map(tag => (
                  <TagBadge key={tag} tag={tag} removable onRemove={() => handleRemoveTag(tag)} />
                ))}
                <button onClick={() => setShowTagsModal(true)} className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 hover:bg-gray-200 transition-colors">
                  <i className="bi bi-plus-lg mr-1"></i> Ajouter
                </button>
              </div>
            </div>

            <div className="border rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900 min-h-[400px] flex items-center justify-center">
              {selectedDoc.type?.startsWith("image/") ? (
                <img src={`http://localhost:5000/uploads/documents/${selectedDoc.filename}`} alt={selectedDoc.name} className="max-w-full max-h-[500px] object-contain" />
              ) : (
                <div className="text-center p-8">
                  <FileIcon type={selectedDoc.type} size="lg" />
                  <p className="text-lg font-semibold mt-4">{selectedDoc.name}</p>
                  <p className="text-gray-500 mb-4">Aperçu non disponible pour ce type de fichier</p>
                  <button onClick={() => handleDownload(selectedDoc)} className="btn btn-primary">
                    <i className="bi bi-download mr-2"></i> Télécharger le fichier
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-between pt-4 border-t">
              <button onClick={() => { setDocToDelete(selectedDoc.id); setShowDeleteConfirm(true); }} className="btn btn-outline-danger">
                <i className="bi bi-trash mr-2"></i> Supprimer
              </button>
              <button onClick={() => handleDownload(selectedDoc)} className="btn btn-primary">
                <i className="bi bi-download mr-2"></i> Télécharger
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Tags */}
      <Modal show={showTagsModal} onClose={() => { setShowTagsModal(false); setNewTag(""); }} title="Gérer les tags" size="md">
        {selectedDoc && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {selectedDoc.tags?.map(tag => (
                <TagBadge key={tag} tag={tag} removable onRemove={() => handleRemoveTag(tag)} />
              ))}
            </div>
            <div className="flex gap-2">
              <input type="text" className="form-control" placeholder="Nouveau tag..." value={newTag} onChange={(e) => setNewTag(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAddTag()} />
              <button onClick={handleAddTag} className="btn btn-primary"><i className="bi bi-plus-lg"></i></button>
            </div>
            <div>
              <label className="form-label text-sm">Tags suggérés</label>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_TAGS.filter(t => !(selectedDoc.tags || []).includes(t)).slice(0, 12).map(tag => (
                  <button key={tag} onClick={() => { setNewTag(tag); handleAddTag(); }} className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 hover:bg-blue-100 hover:text-blue-700 transition-colors">
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        <div className="flex justify-end mt-6">
          <button onClick={() => { setShowTagsModal(false); setNewTag(""); }} className="btn btn-outline-secondary">Fermer</button>
        </div>
      </Modal>

      {/* Modal Dossier */}
      <Modal show={showFolderModal} onClose={() => { setShowFolderModal(false); setNewFolderName(""); }} title="Nouveau dossier" size="sm">
        <div className="space-y-4">
          <div className="text-center">
            <i className="bi bi-folder-plus text-5xl text-yellow-500 mb-3 block"></i>
            <h3 className="text-lg font-semibold">Créer un dossier</h3>
          </div>
          <div>
            <label className="form-label">Nom du dossier</label>
            <input type="text" className="form-control form-control-lg text-center" placeholder="Ex: Contrats 2024" value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()} autoFocus />
          </div>
          <p className="text-sm text-gray-500 text-center">
            Dossier parent : <strong>{folders.find(f => f.id === currentFolder)?.name || "Racine"}</strong>
          </p>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={() => { setShowFolderModal(false); setNewFolderName(""); }} className="btn btn-outline-secondary">Annuler</button>
          <button onClick={handleCreateFolder} className="btn btn-primary"><i className="bi bi-check-lg mr-2"></i> Créer</button>
        </div>
      </Modal>

      {/* Modal Confirmation */}
      <Modal show={showDeleteConfirm} onClose={() => { setShowDeleteConfirm(false); setDocToDelete(null); }} title="" size="sm">
        <div className="text-center">
          <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <i className="bi bi-exclamation-triangle-fill text-2xl text-white"></i>
          </div>
          <h3 className="text-lg font-bold">Confirmer la suppression</h3>
          <p className="text-sm text-gray-500 mt-2">Ce document sera définitivement supprimé.</p>
          <p className="text-xs text-red-500 mt-1">Cette action est irréversible.</p>
          <div className="flex justify-center gap-3 mt-6">
            <button onClick={() => { setShowDeleteConfirm(false); setDocToDelete(null); }} className="btn btn-outline-secondary">Annuler</button>
            <button onClick={handleDelete} className="btn btn-danger"><i className="bi bi-trash mr-2"></i> Supprimer</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}