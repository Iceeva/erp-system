# 🚀 ERP Pro - Enterprise Resource Planning

![Version](https://img.shields.io/badge/version-2.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![Node](https://img.shields.io/badge/Node.js-18-339933?logo=node.js)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)

**ERP Pro** est une solution complète de gestion d'entreprise permettant de centraliser toutes vos opérations administratives : Ressources Humaines, Comptabilité, Facturation, Gestion documentaire, Stock, Messagerie interne et bien plus encore.

![ERP Pro Dashboard](https://via.placeholder.com/1200x600/0a0a1a/ffffff?text=ERP+Pro+Dashboard)

---

## 📋 Table des matières

- [Fonctionnalités](#-fonctionnalités)
- [Stack Technique](#-stack-technique)
- [Architecture](#-architecture)
- [Prérequis](#-prérequis)
- [Installation](#-installation)
- [Démarrage](#-démarrage)
- [Comptes de test](#-comptes-de-test)
- [Structure du projet](#-structure-du-projet)
- [API Routes](#-api-routes)
- [Sécurité](#-sécurité)
- [Déploiement](#-déploiement)
- [Contribution](#-contribution)
- [License](#-license)

---

## ✨ Fonctionnalités

### 📊 Dashboard
- Tableau de bord interactif avec KPIs
- Graphiques (barres, camembert, courbes)
- Activités récentes en temps réel
- Actions rapides personnalisées par rôle

### 👥 Module RH
- Gestion des employés (CRUD)
- Contrats (CDI, CDD, Freelance, Stage)
- Signature électronique simulée
- Fiches de paie avec génération automatique
- Pointage et suivi des présences
- Export Excel des données RH

### 💰 Facturation
- Création de factures dynamiques
- Numérotation automatique (INV-2024-0001)
- Gestion des statuts (brouillon, envoyée, payée, annulée)
- Génération PDF téléchargeable
- Export Excel des factures
- Dashboard financier avec revenus/dépenses

### 📁 Gestion Documentaire
- Upload multiple avec barre de progression
- Organisation par dossiers
- Prévisualisation (images, PDF)
- Tags et filtres de recherche
- Drag & Drop pour l'upload
- Historique des modifications

### 📦 Gestion de Stock
- CRUD des produits
- Mouvements d'entrée/sortie
- Alertes de stock faible
- Suivi en temps réel des quantités
- Catégorisation des produits
- Export Excel de l'inventaire

### 💬 Messagerie Interne
- Chat en temps réel via WebSocket
- Conversations privées
- Groupe de discussion général
- Indicateur de frappe
- Statut en ligne/hors ligne
- Envoi d'images et fichiers
- Modification et suppression de messages

### 📅 Calendrier
- Vue jour / semaine / mois
- Création de rendez-vous
- Notifications de rappel
- Calendrier interactif

### 📊 Analytics & Rapports
- Rapports financiers
- Rapports RH
- Rapports de stock
- Export CSV et Excel
- Graphiques interactifs

### ⚙️ Administration
- Gestion des utilisateurs (CRUD)
- Attribution des rôles (Admin, RH, Comptable, Employé)
- Activation/désactivation de comptes
- Réinitialisation de mot de passe
- Logs d'activité détaillés
- Paramètres système (entreprise, finance, sécurité)
- Sauvegarde des données

### 👤 Profil Utilisateur
- Modification des informations personnelles
- Changement de mot de passe
- Upload de photo de profil
- Historique de connexion

### 🎨 Interface
- Design SaaS moderne
- Dark mode / Light mode
- Responsive (mobile, tablette, desktop)
- Animations fluides
- Notifications Toast
- Cartes + Tableau avec toggle

---

## 🛠 Stack Technique

### Frontend
| Technologie | Version | Description |
|-------------|---------|-------------|
| React.js | 19.x | Bibliothèque UI |
| React Router | 7.x | Navigation |
| Vite | 8.x | Build tool |
| Tailwind CSS | 3.x | Framework CSS |
| Bootstrap Icons | 1.x | Icônes |
| Recharts | 3.x | Graphiques |
| Socket.io Client | 4.x | WebSocket client |
| Axios | 1.x | Requêtes HTTP |
| React Toastify | 11.x | Notifications |
| SheetJS (xlsx) | Latest | Export Excel |

### Backend
| Technologie | Version | Description |
|-------------|---------|-------------|
| Node.js | 18+ | Runtime JavaScript |
| Express.js | 5.x | Framework HTTP |
| Socket.io | 4.x | WebSocket serveur |
| JWT (jsonwebtoken) | 9.x | Authentification |
| Bcrypt.js | 3.x | Hashage mots de passe |
| Multer | 2.x | Upload fichiers |
| UUID | Latest | Génération d'IDs |
| Helmet | 8.x | Sécurité HTTP |
| Morgan | 1.x | Logging HTTP |
| CORS | 2.x | Cross-Origin |

### Base de données
- **JSON** : Stockage principal des données
- **PostgreSQL** (optionnel) : Mode dégradé automatique JSON → PostgreSQL

---

## 🏗 Architecture

```

erp/
├── backend/ # Serveur Node.js + Express
│ ├── src/
│ │ ├── config/ # Configuration (JWT, DB, serveur)
│ │ ├── database/ # Fichiers JSON (stockage)
│ │ ├── middleware/ # Auth, rôles, erreurs, sécurité
│ │ ├── modules/ # Modules métier (MVC)
│ │ │ ├── auth/ # Authentification
│ │ │ ├── users/ # Utilisateurs
│ │ │ ├── rh/ # RH (employés, contrats, paie)
│ │ │ ├── invoices/ # Facturation
│ │ │ ├── documents/ # Gestion documentaire
│ │ │ ├── stock/ # Stock
│ │ │ ├── messaging/ # Messagerie
│ │ │ ├── appointments/ # Rendez-vous
│ │ │ ├── analytics/ # Analytics
│ │ │ ├── notifications/ # Notifications
│ │ │ └── admin/ # Administration
│ │ ├── routes/ # Routes centralisées
│ │ ├── sockets/ # WebSocket
│ │ └── utils/ # Utilitaires
│ ├── uploads/ # Fichiers uploadés
│ └── package.json
│
├── frontend/ # Application React
│ ├── src/
│ │ ├── components/ # Composants réutilisables
│ │ │ ├── layout/ # Sidebar, Header, Layout
│ │ │ └── ui/ # Modal, DataTable, Loader
│ │ ├── context/ # Contextes React (Auth, Theme)
│ │ ├── hooks/ # Hooks personnalisés
│ │ ├── pages/ # Pages de l'application
│ │ │ ├── admin/ # Users, Settings, Logs
│ │ │ ├── analytics/ # Reports
│ │ │ ├── appointments/ # Calendar
│ │ │ ├── auth/ # Login
│ │ │ ├── dashboard/ # Dashboard
│ │ │ ├── documents/ # Documents
│ │ │ ├── invoices/ # Invoices, CreateInvoice
│ │ │ ├── messaging/ # Chat
│ │ │ ├── profile/ # Profile
│ │ │ ├── rh/ # Employees, Contracts, Payroll, Attendance
│ │ │ └── stock/ # Stock
│ │ ├── services/ # Services API
│ │ └── utils/ # Utilitaires
│ ├── public/ # Fichiers statiques
│ └── package.json
│
├── docs/ # Documentation
└── README.md

```