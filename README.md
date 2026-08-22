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
├── backend/            API Express + Prisma — projet Vercel #1 (son propre domaine)
│   ├── api/index.js    Point d'entrée serverless
│   ├── vercel.json     Config de déploiement du backend seul
│   ├── prisma/         schema.prisma + seed.js
│   └── src/
├── frontend/           App React/Vite — projet Vercel #2 (son propre domaine)
│   └── vercel.json     Config de déploiement du frontend seul (SPA)
└── package.json        Scripts pratiques pour le dev local uniquement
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

## ☁️ Déploiement (frontend et backend sur des domaines différents)

Le frontend et le backend sont **deux projets Vercel indépendants**, chacun avec son propre `vercel.json` (`frontend/vercel.json` et `backend/vercel.json`) et son propre domaine.

### 1. Déployer le backend

1. [vercel.com/new](https://vercel.com/new) → importer le repo → **Root Directory : `backend`**.
2. Variables d'environnement (Settings → Environment Variables) :
   - `DATABASE_URL`, `DIRECT_URL` → votre base PostgreSQL (ex. [neon.tech](https://neon.tech))
   - `JWT_SECRET` → chaîne aléatoire longue
   - `BLOB_READ_WRITE_TOKEN` → token du store Vercel Blob (Storage → Create Database → Blob)
   - `CORS_ORIGIN` → l'URL du frontend (à compléter après l'étape 2, voir ci-dessous)
3. Déployer. Notez le domaine obtenu, ex. `https://erp-backend.vercel.app`.
4. Appliquer le schéma Prisma à la base de production (depuis votre machine) :
   ```bash
   DATABASE_URL="<url-de-prod>" DIRECT_URL="<url-de-prod>" npm run prisma:push --prefix backend
   DATABASE_URL="<url-de-prod>" npm run db:seed --prefix backend
   ```

### 2. Déployer le frontend

1. [vercel.com/new](https://vercel.com/new) → importer le **même repo** une seconde fois → **Root Directory : `frontend`**.
2. Variable d'environnement :
   - `VITE_API_URL` → `https://erp-backend.vercel.app/api` (l'URL notée à l'étape précédente, **avec** `/api` à la fin)
3. Déployer. Notez le domaine obtenu, ex. `https://erp-frontend.vercel.app`.

### 3. Boucler la boucle CORS

Revenir dans le projet **backend** → Environment Variables → mettre à jour `CORS_ORIGIN` avec le domaine exact du frontend :
```
CORS_ORIGIN="https://erp-frontend.vercel.app"
```
Puis **redéployer le backend** (les variables d'env ne sont prises en compte qu'au prochain déploiement).

> ℹ️ Si vous préférez héberger le backend ailleurs (Railway, Render, VPS...), le principe est identique : `backend/` est une app Express standard (`npm start` la lance), il suffit de définir les mêmes variables d'environnement sur cette plateforme. `backend/vercel.json` n'est utilisé que si vous déployez sur Vercel.

### ⚠️ Limitation connue : messagerie temps réel

Sur Vercel, aucune connexion persistante n'est possible (fonctions serverless), donc Socket.IO ne fonctionne pas — le chat et les notifications basculent automatiquement sur un rafraîchissement REST toutes les 8 à 15 secondes. Si vous déployez le backend sur une plateforme à serveur persistant (Railway, Render, VPS), Socket.IO refonctionne nativement en temps réel sans rien changer au code.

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
