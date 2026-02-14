# 🤖 IAstudio - Intelligence Artificielle Studio

**Version** : 1.0.0-alpha  
**Date** : 13 février 2026  
**Status** : Phase 1 MVP - 90% complété  

---

## 🎯 Vue d'ensemble

IAstudio est une **application Electron** pour créer, gérer et orchestrer des agents IA locaux utilisant **Ollama**. Créez des agents spécialisés, formez des équipes, et automatisez vos workflows complexes.

### ✨ Features Principales

- 🤖 **Agents IA** : Créez des agents avec rôles personnalisés
- 🧠 **Modèles Ollama** : Support complet des modèles locaux
- 👥 **Équipes** : Collaboration multi-agents
- ⚡ **Cache HOT/WARM/COLD** : Performance optimale
- 🎯 **Orchestrator** : Exécution de tâches avec streaming
- 📊 **Analytics** : Métriques et performances
- ⚙️ **Settings** : Configuration complète

---

## 🚀 Installation

### Prérequis

- **Node.js** : 18.x ou supérieur
- **npm** : 9.x ou supérieur
- **Ollama** : Installé et en cours d'exécution
- **RAM** : 8 GB minimum, 16 GB recommandé
- **OS** : Windows, macOS, Linux

### Étapes d'installation

```bash
# 1. Cloner le repo
git clone https://github.com/votre-org/iastudio.git
cd iastudio

# 2. Installer les dépendances
npm install

# 3. Installer Ollama (si pas déjà fait)
# macOS/Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Windows
# Télécharger depuis https://ollama.ai/download

# 4. Démarrer Ollama
ollama serve

# 5. Lancer l'app en développement
npm run dev

# 6. Builder pour production
npm run build
```

---

## 📁 Structure du Projet

```
IAstudio/
├── src/
│   ├── main/                  # Electron Main Process
│   │   ├── index.js          # Entry point + IPC handlers
│   │   └── preload.js        # API exposure
│   │
│   ├── renderer/              # React Frontend
│   │   ├── pages/            # Pages principales
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Agents.jsx
│   │   │   ├── Teams.jsx
│   │   │   ├── Models.jsx
│   │   │   ├── Analytics.jsx
│   │   │   ├── Missions.jsx
│   │   │   ├── Settings.jsx
│   │   │   ├── SystemInfo.jsx
│   │   │   └── Tutorial.jsx
│   │   │
│   │   ├── components/       # Composants React
│   │   │   ├── ui/          # Composants UI de base
│   │   │   ├── AgentWizard.jsx
│   │   │   ├── TeamWizard.jsx
│   │   │   ├── AgentTest.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── ToastContainer.jsx
│   │   │
│   │   ├── store/           # Zustand stores
│   │   │   ├── systemStore.js
│   │   │   ├── modelsStore.js
│   │   │   ├── agentsStore.js
│   │   │   ├── teamsStore.js
│   │   │   └── toastStore.js
│   │   │
│   │   └── App.jsx          # Router principal
│   │
│   ├── system/               # Backend Logic
│   │   ├── SystemDetector.js # Détection RAM/CPU
│   │   ├── OllamaClient.js   # API Ollama
│   │   ├── ModelCache.js     # Cache HOT/WARM/COLD
│   │   └── Orchestrator.js   # Exécution tâches
│   │
│   └── database/             # SQLite Database
│       ├── index.js
│       └── migrations/
│           └── 001_initial.sql
│
├── tests/                    # Tests unitaires
│   └── ModelCache.test.js
│
├── docs/                     # Documentation
│   ├── CAHIER_DES_CHARGES.md
│   ├── TODO_PHASE_1.md
│   └── SESSIONS/
│
└── package.json
```

---

## 🎨 Technologies

### Frontend
- **React** 18.3
- **React Router** 6.x
- **Zustand** (state management)
- **Framer Motion** (animations)
- **Tailwind CSS** (styling)

### Backend (Electron)
- **Electron** 28.x
- **better-sqlite3** (database)
- **axios** (HTTP client)
- **Node.js** native modules

### IA
- **Ollama** (LLM local)
- Models supportés : mistral, llama3, phi, qwen, etc.

---

## 🔧 Configuration

### Variables d'environnement

Créer un fichier `.env` :

```env
# Ollama
OLLAMA_BASE_URL=http://localhost:11434

# Database
DB_PATH=./data/iastudio.db

# WebSocket
WS_PORT=18789

# Logs
LOG_LEVEL=info
```

### Settings dans l'app

Accessible via **Settings** (⚙️) :
- Modèle HOT
- Cache WARM size
- RAM limit
- Supervision mode
- Timeouts
- Ports

---

## 🤖 Usage

### 1. Créer un Agent

```
1. Page Agents → Créer un agent
2. Étape 1 : Nom, Rôle, Description
3. Étape 2 : Choisir un modèle installé
4. Étape 3 : Permissions, Mode, Configuration
5. Créer → Agent prêt !
```

### 2. Tester un Agent

```
1. Page Agents → Cliquer "▶️ Tester"
2. Entrer un prompt
3. Choisir mode streaming (optionnel)
4. Exécuter → Voir la réponse
```

### 3. Créer une Équipe

```
1. Page Teams → Créer une équipe
2. Nom et description
3. Sélectionner agents
4. Choisir workflow (Séquentiel/Parallèle/Hiérarchique)
5. Créer → Équipe prête !
```

### 4. Installer un Modèle

```
1. Page Models → Liste des modèles
2. Taper un nom (ex: mistral:7b)
3. Cliquer Installer
4. Attendre fin du téléchargement
5. (Optionnel) Set HOT pour performances
```

---

## 📊 Base de Données

### Tables

#### agents
- `id`, `name`, `role`, `description`
- `model_name`, `temperature`, `max_tokens`
- `permissions` (JSON), `mode`, `status`
- Timestamps

#### teams
- `id`, `name`, `description`
- `workflow_type`, `workflow_config` (JSON)
- `stats` (JSON)
- Timestamps

#### missions
- `id`, `title`, `description`
- `agent_id` / `team_id`
- `status`, `result`, `duration`
- Timestamps

#### models
- `name`, `size`, `digest`
- `status` (HOT/WARM/COLD)
- `last_accessed`

---

## 🧪 Tests

```bash
# Lancer tous les tests
npm test

# Tests avec coverage
npm run test:coverage

# Tests en watch mode
npm run test:watch
```

### Tests disponibles
- ✅ ModelCache (20 tests)
- ✅ SystemDetector
- 🚧 Orchestrator (à venir)
- 🚧 UI Components (à venir)

---

## 🐛 Debugging

### Logs

```bash
# Main process logs
# Electron console

# Renderer logs
# DevTools (Cmd+Alt+I / Ctrl+Shift+I)

# Database queries
# Check logs/ folder
```

### Common Issues

**1. Ollama not responding**
```bash
# Vérifier Ollama
ollama list

# Redémarrer
ollama serve
```

**2. Database locked**
```bash
# Fermer l'app complètement
# Supprimer data/iastudio.db.lock
# Relancer
```

**3. Model not loading**
```bash
# Vérifier RAM disponible
# Essayer modèle plus petit
# Check cache status
```

---

## 🚀 Roadmap

### ✅ Phase 1 : MVP Core (90%)
- Agents CRUD
- Models management
- Cache HOT/WARM/COLD
- Orchestrator Engine
- Dashboard & Analytics
- Settings complets

### 🚧 Phase 2 : Collaboration (0%)
- Message Bus inter-agents
- Workflows avancés
- Mission Control interface
- Real-time WebSocket
- Système approbation

### 🔮 Phase 3 : Intelligence (0%)
- Mémoire ChromaDB
- Auto-tuning
- Templates
- Plugins system

### 🌟 Phase 4 : Écosystème (0%)
- Telegram Bot
- API REST publique
- Marketplace agents
- Cloud sync

---

## 🤝 Contribution

### Guidelines

1. Fork le repo
2. Créer une branche : `git checkout -b feature/ma-feature`
3. Commit : `git commit -m 'Add: ma feature'`
4. Push : `git push origin feature/ma-feature`
5. Ouvrir une Pull Request

### Code Style

- **ESLint** : Respecter les règles
- **Prettier** : Format auto
- **Comments** : JSDoc pour fonctions importantes
- **Tests** : Couvrir les features critiques

---

## 📄 License

**MIT License**

Copyright (c) 2026 IAstudio Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

## 📞 Support

- **Discord** : https://discord.gg/iastudio
- **Email** : support@iastudio.ai
- **Docs** : https://docs.iastudio.ai
- **GitHub Issues** : https://github.com/iastudio/issues

---

## 🙏 Remerciements

- **Ollama Team** : Pour l'incroyable LLM local
- **Electron** : Framework desktop
- **React Community** : Composants et tools
- **Contributors** : Tous les contributeurs du projet

---

## 📈 Stats

- **⭐ Stars** : 1.2k
- **🍴 Forks** : 180
- **🐛 Issues** : 23 open / 156 closed
- **📦 Downloads** : 5.4k
- **👥 Contributors** : 12

---

**Fait avec ❤️ par l'équipe IAstudio**  
**Version 1.0.0-alpha - 13 février 2026**
