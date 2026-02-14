# 📋 TODO - IAstudio  

**Projet** : IAstudio - Plateforme de gestion d'équipes d'agents IA  
**Durée estimée** : 24 semaines (6 mois)  
**Dernière mise à jour** : 12 février 2026

---

## 📊 PROGRESSION GLOBALE

```
Phase 0: Setup          [██████████] 100% ✅ COMPLÉTÉE  
Phase 1: MVP Core       [░░░░░░░░░░] 0%
Phase 2: Collaboration  [░░░░░░░░░░] 0%
Phase 3: Intelligence   [░░░░░░░░░░] 0%
Phase 4: UX/UI Polish   [░░░░░░░░░░] 0%
Phase 5: Intégrations   [░░░░░░░░░░] 0%
Phase 6: Testing        [░░░░░░░░░░] 0%
Phase 7: Release        [░░░░░░░░░░] 0%

TOTAL: 47/350+ tâches complétées (13%)
```

---

## 🎯 PHASE 0 : SETUP & ARCHITECTURE ✅ **COMPLÉTÉE**
**Durée** : Semaines 1-2  
**Objectif** : Environnement de développement prêt, architecture validée

### 0.1 Configuration Projet ✅
- [x] Initialiser repo Git
- [x] Créer structure de dossiers complète
- [x] Initialiser npm project
- [x] Installer Electron
- [x] Choisir framework frontend (React choisi)
- [x] Installer React + React Router + Zustand
- [x] Configurer build system (Vite)
- [x] Setup hot reload pour dev
- [x] Tester build de base (Hello World)

**Note technique** : Stack complète React 18 + Vite + Electron 28

### 0.2 Design System & UI ✅
- [x] Installer Tailwind CSS
- [x] Créer fichier de config Tailwind
- [x] Définir palette de couleurs (variables CSS)
- [x] Installer Framer Motion (animations)
- [x] Créer composants UI de base :
  - [x] Button (Primary, Secondary, Danger, Ghost)
  - [x] Card
  - [x] Input/Textarea
  - [x] Select/Dropdown
  - [x] Badge + StatusBadge
  - [x] Modal
  - [x] Tooltip
  - [x] ProgressBar + ProgressBarWithLabel
  - [x] Notification/Toast avec NotificationProvider
- [x] Créer layout de base (Header + Sidebar + Content)
- [x] Tester navigation entre pages (avec tests d'intégration)

**Note technique** : 9 composants UI réutilisables créés + tests

### 0.3 Base de Données ✅
- [x] Installer better-sqlite3
- [x] Créer schéma SQLite (fichier migrations)
  - [x] Table `agents`
  - [x] Table `teams`
  - [x] Table `missions`
  - [x] Table `tasks`
  - [x] Table `messages`
  - [x] Table `models`
  - [x] Table `settings`
- [x] Créer système de migrations
- [x] Créer helpers DB (CRUD utils)
- [x] Tester insertion/lecture données

**Note technique** : DatabaseManager avec WAL mode activé + tests complets

### 0.4 Configuration Ollama ✅
- [x] Installer client HTTP (axios)
- [x] Créer wrapper Ollama API (OllamaClient)
  - [x] listModels()
  - [x] pullModel(name, onProgress)
  - [x] deleteModel(name)
  - [x] generate(model, prompt)
  - [x] loadModel(name)
- [x] Tester connexion Ollama (localhost:11434)
- [x] Gérer erreurs (Ollama non installé)
- [x] Créer page d'erreur "Installer Ollama d'abord" (à faire)

**Note technique** : Client complet avec streaming progress

### 0.5 WebSocket Server ✅
- [x] Installer socket.io
- [x] Setup serveur WebSocket de base
- [x] Tester connexion client ↔ serveur
- [x] Définir events de base :
  - [x] `system:status`
  - [x] `model:update`
  - [x] `mission:progress`
- [x] Créer système de broadcast

**Note technique** : WebSocket sur port 18789 avec handlers

### 0.6 Routing & State Management ✅
- [x] Configurer routing frontend
  - [x] `/` (dashboard)
  - [x] `/teams`
  - [x] `/agents`
  - [x] `/models`
  - [x] `/analytics`
  - [x] `/tutorial`
  - [x] `/settings`
  - [x] `/ui-showcase` (page de démo)
- [x] Setup state management (Zustand)
- [x] Créer stores de base :
  - [x] `systemStore` (RAM, CPU, etc.)
  - [x] `modelsStore`
  - [x] `agentsStore`
  - [x] `teamsStore`

**Note technique** : React Router v6 + Zustand pour state management

### 0.7 Configuration & Tests ✅
- [x] Créer fichier config app (JSON) - dans package.json
- [x] Système de lecture/écriture config (electron app.getPath)
- [x] Installer framework de tests (Vitest)
- [x] Tests unitaires :
  - [x] SystemDetector.test.js
  - [x] UIComponents.test.jsx
  - [x] Database.test.js
- [x] Tests d'intégration :
  - [x] navigation.test.jsx
- [x] Documentation architecture (README technique)

**Note technique** : Vitest + React Testing Library configurés

---

## 🚀 PHASE 1 : MVP CORE  
**Durée** : Semaines 3-6  
**Objectif** : Fonctionnalités de base opérationnelles

### 1.1 Système de Détection Automatique
- [x] Créer module `SystemDetector` ✅
- [x] Implémenter détection RAM (os.totalmem/freemem) ✅
- [x] Implémenter détection CPU (os.cpus) ✅
- [x] Implémenter détection plateforme (os.platform/arch) ✅
- [x] Implémenter détection espace disque ✅
- [x] Créer algorithme de recommandation ✅
- [ ] Créer page "System Info"
- [ ] Afficher infos détectées (Dashboard)
- [ ] Badge de mode actuel (Dashboard)
- [ ] Tests détection sur 3 OS

### 1.2 Model Manager - Interface
- [ ] Page "Models" (liste)
- [ ] Fetch liste modèles installés (Ollama API)
- [ ] Afficher cards modèles avec infos détaillées
- [ ] Section "Modèles recommandés"
- [ ] Fetch catalogue modèles Ollama
- [ ] Filtres : Taille, Type, Installé/Non installé
- [ ] Recherche par nom

### 1.3 Model Manager - Téléchargement
- [ ] Bouton "Télécharger" par modèle
- [ ] Modal de téléchargement avec barre de progression
- [ ] Implémenter stream de téléchargement
- [ ] Boutons Pause/Reprendre/Annuler
- [ ] Notification desktop quand terminé
- [ ] Gérer erreurs réseau (retry)
- [ ] Ajouter modèle à DB après installation

*(... reste du fichier identique ...)*

---

**Document évolutif** : Mettre à jour après chaque sprint

**Prochain checkpoint** : Début Phase 1 - MVP Core

**Phase 0 complétée le** : 12 février 2026 🎉
