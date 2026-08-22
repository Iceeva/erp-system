import { API_ORIGIN } from "../services/api";

// Résout une URL de fichier renvoyée par l'API : si c'est déjà une URL
// absolue (ex: Vercel Blob en production), on la retourne telle quelle ;
// sinon (fallback disque local en dev), on la préfixe avec l'origine du backend.
export const resolveAssetUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_ORIGIN}${url}`;
};
