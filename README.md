# ERP Pro

Plateforme de gestion d'entreprise (RH, facturation, stock, documents, messagerie, congés, rapports) — **React/Vite + Express + PostgreSQL (Prisma)**, prête pour un déploiement **Vercel**.

## 🆕 Ce qui a changé dans cette refonte

- **Base de données** : migration complète du stockage JSON local vers **PostgreSQL via Prisma** (17 modèles). Le JSON local ne fonctionnait pas sur Vercel car le système de fichiers y est en lecture seule et éphémère.
- **`vercel.json`** entièrement corrigé (l'ancien fichier utilisait une clé `experimentalServices` qui n'existe pas dans l'API Vercel).
- **Stockage de fichiers** compatible serverless via **Vercel Blob** (avec repli sur disque local en développement).
- **Vraie génération de PDF** pour les factures (`pdfkit`), générée à la volée sans stockage.
- **Bugs corrigés** : token JWT non vérifiable (`verifyToken` manquant), statistiques admin globales manquantes, messagerie REST incomplète (édition/suppression/lecture de messages, conversations).
- **Nouveaux modules** : Congés (workflow de demande/approbation), Clients (mini-CRM lié à la facturation).
- **Nouvelle identité visuelle** : palette indigo/ambre/teal, polices Sora + Inter + JetBrains Mono, sidebar et écran de connexion repensés.
- **Numérotation de facture atomique** (transaction DB) pour éviter les doublons en environnement serverless concurrent.
- Repli en **rafraîchissement REST périodique** pour le chat et les notifications quand Socket.IO n'est pas disponible (le cas sur Vercel, qui ne supporte pas les connexions persistantes).

## 📁 Structure

```
erp/
├── backend/            API Express + Prisma
│   ├── api/index.js    Point d'entrée serverless (Vercel)
│   ├── prisma/         schema.prisma + seed.js
│   └── src/
├── frontend/           App React/Vite
└── vercel.json         Config de déploiement (monorepo)
```

## 🚀 Démarrage local

### 1. Prérequis
- Node.js 20+
- Une base PostgreSQL — [Neon](https://neon.tech) (gratuit) est recommandé, mais Supabase ou une instance locale fonctionnent aussi.

### 2. Installation

```bash
npm install          # installe les dépendances backend + frontend, génère le client Prisma
```

### 3. Configuration

```bash
cp backend/.env.example backend/.env
```

Renseigner au minimum `DATABASE_URL` (et `DIRECT_URL` si votre fournisseur l'exige, ex. Neon avec pgbouncer) dans `backend/.env`.

### 4. Créer les tables et charger les données de démo

```bash
npm run prisma:push      # crée/synchronise les tables à partir du schéma
npm run db:seed          # comptes de test + données d'exemple
```

> 💡 Pour un suivi de migrations versionné (recommandé en équipe), utilisez `npm run prisma:migrate` (= `prisma migrate dev --name init` la première fois) à la place de `prisma:push`.

Comptes de démo (mot de passe `Passer@123`) :
- `admin@erp.com` — administrateur
- `rh@erp.com` — RH
- `comptable@erp.com` — comptable
- `employe@erp.com` — employé

### 5. Lancer en développement

```bash
npm run dev   # backend (port 5000) + frontend (port 5173) en parallèle
```

## ☁️ Déploiement sur Vercel

1. **Créer une base PostgreSQL** (ex. [neon.tech](https://neon.tech), gratuit) et copier l'URL de connexion.
2. **(Recommandé) Créer un store Vercel Blob** : dans le dashboard Vercel → Storage → Create Database → Blob, puis copier le token `BLOB_READ_WRITE_TOKEN`. Sans cela, les fichiers uploadés (documents, avatars, pièces jointes du chat) ne seront pas persistés en production.
3. **Importer le projet** sur [vercel.com/new](https://vercel.com/new).
4. **Variables d'environnement** à renseigner dans les réglages du projet Vercel :
   - `DATABASE_URL`
   - `DIRECT_URL` (si applicable)
   - `JWT_SECRET` (chaîne aléatoire longue)
   - `BLOB_READ_WRITE_TOKEN`
   - `CORS_ORIGIN` → l'URL de votre déploiement (ex. `https://votre-projet.vercel.app`)
5. **Avant le premier déploiement**, appliquer le schéma à la base de production depuis votre machine :
   ```bash
   DATABASE_URL="<url-de-production>" DIRECT_URL="<url-de-production>" npm run prisma:push
   DATABASE_URL="<url-de-production>" npm run db:seed
   ```
6. **Déployer** — Vercel construit le frontend (`frontend/dist`) et déploie `backend/api/index.js` comme fonction serverless ; `vercel.json` route `/api/*` vers cette fonction et sert le reste comme SPA.

### ⚠️ Limitation connue : messagerie temps réel

Socket.IO nécessite une connexion persistante que les fonctions serverless de Vercel ne permettent pas. En production sur Vercel, le chat et les notifications basculent automatiquement sur un rafraîchissement REST toutes les 8 à 15 secondes — fonctionnel, mais pas instantané comme en développement local. Pour du temps réel strict en production, il faudrait un service dédié (ex. Pusher, Ably, ou un serveur Node persistant hors Vercel).

## 🧩 Modules

| Module | Description |
|---|---|
| RH | Employés, contrats, paie, présences, **congés** |
| Facturation | Factures, PDF, **clients** |
| Stock | Produits, mouvements d'entrée/sortie, alertes seuil bas |
| Documents | Upload, dossiers, tags |
| Messagerie | Messages directs + canal général, pièces jointes |
| Rapports | Financier, RH |
| Administration | Utilisateurs, logs d'activité, paramètres, sauvegarde |

## 🔐 Sécurité

- Mots de passe hashés (bcrypt)
- JWT avec expiration
- Verrouillage de compte après échecs de connexion répétés
- Contrôle d'accès par rôle (admin / rh / comptable / employe) sur chaque route sensible
- En-têtes de sécurité (Helmet) + limitation de débit
