# 📂 STRUCTURE DU PROJET - IAstudio

Ce document détaille l'organisation complète des dossiers et fichiers du projet.

---

## 🌳 Arborescence Complète

```
IAstudio/
│
├── 📄 README.md                    # Présentation du projet
├── 📄 CAHIER_DES_CHARGES.md        # Spécifications complètes
├── 📄 TODO.md                      # Roadmap et tâches
├── 📄 STRUCTURE.md                 # Ce fichier
├── 📄 LICENSE                      # Licence MIT
├── 📄 .gitignore                   # Fichiers à ignorer
├── 📄 package.json                 # Dépendances npm
├── 📄 package-lock.json
├── 📄 tsconfig.json                # Config TypeScript (si TS)
│
├── 📁 src/                         # Code source
│   │
│   ├── 📁 main/                    # Electron Main Process
│   │   ├── 📄 index.js             # Entry point principal
│   │   ├── 📄 windowManager.js     # Gestion fenêtres
│   │   ├── 📄 ipcHandlers.js       # IPC communication
│   │   ├── 📄 autoUpdater.js       # Auto-update
│   │   └── 📄 systemTray.js        # System tray
│   │
│   ├── 📁 renderer/                # Frontend (UI)
│   │   │
│   │   ├── 📄 index.html           # HTML principal
│   │   ├── 📄 index.js             # Entry point renderer
│   │   ├── 📄 App.jsx              # Composant racine
│   │   │
│   │   ├── 📁 components/          # Composants réutilisables
│   │   │   ├── 📁 ui/              # Composants UI de base
│   │   │   │   ├── 📄 Button.jsx
│   │   │   │   ├── 📄 Card.jsx
│   │   │   │   ├── 📄 Input.jsx
│   │   │   │   ├── 📄 Modal.jsx
│   │   │   │   ├── 📄 Badge.jsx
│   │   │   │   ├── 📄 Tooltip.jsx
│   │   │   │   ├── 📄 ProgressBar.jsx
│   │   │   │   └── 📄 Notification.jsx
│   │   │   │
│   │   │   ├── 📁 layout/          # Composants de layout
│   │   │   │   ├── 📄 Header.jsx
│   │   │   │   ├── 📄 Sidebar.jsx
│   │   │   │   ├── 📄 Footer.jsx
│   │   │   │   └── 📄 Layout.jsx
│   │   │   │
│   │   │   ├── 📁 agents/          # Composants agents
│   │   │   │   ├── 📄 AgentCard.jsx
│   │   │   │   ├── 📄 AgentWizard.jsx
│   │   │   │   ├── 📄 AgentList.jsx
│   │   │   │   └── 📄 AgentDetail.jsx
│   │   │   │
│   │   │   ├── 📁 teams/           # Composants équipes
│   │   │   │   ├── 📄 TeamCard.jsx
│   │   │   │   ├── 📄 TeamBuilder.jsx
│   │   │   │   ├── 📄 TeamList.jsx
│   │   │   │   └── 📄 WorkflowDiagram.jsx
│   │   │   │
│   │   │   ├── 📁 models/          # Composants modèles
│   │   │   │   ├── 📄 ModelCard.jsx
│   │   │   │   ├── 📄 ModelDownloader.jsx
│   │   │   │   ├── 📄 ModelList.jsx
│   │   │   │   └── 📄 HotWarmColdBadge.jsx
│   │   │   │
│   │   │   ├── 📁 mission/         # Composants mission control
│   │   │   │   ├── 📄 MissionControl.jsx
│   │   │   │   ├── 📄 AgentStatus.jsx
│   │   │   │   ├── 📄 ConversationFeed.jsx
│   │   │   │   └── 📄 MetricsPanel.jsx
│   │   │   │
│   │   │   └── 📁 analytics/       # Composants analytics
│   │   │       ├── 📄 LineChart.jsx
│   │   │       ├── 📄 BarChart.jsx
│   │   │       ├── 📄 PieChart.jsx
│   │   │       └── 📄 Heatmap.jsx
│   │   │
│   │   ├── 📁 pages/               # Pages/Routes
│   │   │   ├── 📄 Dashboard.jsx
│   │   │   ├── 📄 Teams.jsx
│   │   │   ├── 📄 Agents.jsx
│   │   │   ├── 📄 Models.jsx
│   │   │   ├── 📄 Analytics.jsx
│   │   │   ├── 📄 Tutorial.jsx
│   │   │   ├── 📄 Telegram.jsx
│   │   │   ├── 📄 Settings.jsx
│   │   │   └── 📄 NotFound.jsx
│   │   │
│   │   ├── 📁 store/               # State management
│   │   │   ├── 📄 index.js         # Store principal
│   │   │   ├── 📄 systemStore.js   # RAM, CPU, etc.
│   │   │   ├── 📄 modelsStore.js   # Modèles
│   │   │   ├── 📄 agentsStore.js   # Agents
│   │   │   ├── 📄 teamsStore.js    # Équipes
│   │   │   ├── 📄 missionsStore.js # Missions
│   │   │   └── 📄 settingsStore.js # Paramètres
│   │   │
│   │   ├── 📁 utils/               # Utilitaires frontend
│   │   │   ├── 📄 api.js           # Client API
│   │   │   ├── 📄 websocket.js     # Client WebSocket
│   │   │   ├── 📄 formatting.js    # Formatage (dates, tailles, etc.)
│   │   │   ├── 📄 validation.js    # Validation formulaires
│   │   │   └── 📄 constants.js     # Constantes
│   │   │
│   │   ├── 📁 hooks/               # React Hooks custom
│   │   │   ├── 📄 useWebSocket.js
│   │   │   ├── 📄 useSystemInfo.js
│   │   │   └── 📄 useNotification.js
│   │   │
│   │   ├── 📁 styles/              # Styles
│   │   │   ├── 📄 index.css        # Global styles
│   │   │   ├── 📄 tailwind.css     # Tailwind imports
│   │   │   └── 📄 variables.css    # Variables CSS
│   │   │
│   │   └── 📁 assets/              # Assets statiques
│   │       ├── 📁 images/
│   │       ├── 📁 icons/
│   │       └── 📁 fonts/
│   │
│   ├── 📁 orchestrator/            # Backend Logic
│   │   │
│   │   ├── 📄 index.js             # Entry point orchestrator
│   │   │
│   │   ├── 📁 core/                # Core engine
│   │   │   ├── 📄 Orchestrator.js  # Orchestrator principal
│   │   │   ├── 📄 TaskQueue.js     # File de tâches
│   │   │   ├── 📄 MessageBus.js    # Communication inter-agents
│   │   │   └── 📄 WorkflowEngine.js # Exécution workflows
│   │   │
│   │   ├── 📁 agents/              # Gestion agents
│   │   │   ├── 📄 Agent.js         # Classe Agent
│   │   │   ├── 📄 AgentManager.js  # Gestionnaire agents
│   │   │   └── 📄 AgentExecutor.js # Exécution agent
│   │   │
│   │   ├── 📁 models/              # Gestion modèles
│   │   │   ├── 📄 ModelCache.js    # Cache HOT/WARM/COLD
│   │   │   ├── 📄 OllamaClient.js  # Client Ollama API
│   │   │   └── 📄 PredictiveLoader.js # Pré-chargement
│   │   │
│   │   ├── 📁 memory/              # Système mémoire
│   │   │   ├── 📄 MemoryManager.js # Gestionnaire mémoire
│   │   │   ├── 📄 VectorStore.js   # ChromaDB wrapper
│   │   │   └── 📄 ContextBuilder.js # Construction contexte
│   │   │
│   │   ├── 📁 workflows/           # Types de workflows
│   │   │   ├── 📄 Sequential.js
│   │   │   ├── 📄 Parallel.js
│   │   │   └── 📄 Hierarchical.js
│   │   │
│   │   └── 📁 utils/               # Utilitaires backend
│   │       ├── 📄 logger.js        # Logging
│   │       ├── 📄 retry.js         # Retry logic
│   │       └── 📄 errorHandler.js  # Gestion erreurs
│   │
│   ├── 📁 database/                # Base de données
│   │   │
│   │   ├── 📄 index.js             # Connection DB
│   │   │
│   │   ├── 📁 migrations/          # Migrations SQL
│   │   │   ├── 📄 001_initial.sql
│   │   │   ├── 📄 002_add_models.sql
│   │   │   └── 📄 003_add_missions.sql
│   │   │
│   │   ├── 📁 models/              # Modèles DB
│   │   │   ├── 📄 Agent.js
│   │   │   ├── 📄 Team.js
│   │   │   ├── 📄 Mission.js
│   │   │   ├── 📄 Task.js
│   │   │   ├── 📄 Message.js
│   │   │   └── 📄 Model.js
│   │   │
│   │   └── 📁 repositories/        # Repositories (DAO)
│   │       ├── 📄 AgentRepository.js
│   │       ├── 📄 TeamRepository.js
│   │       ├── 📄 MissionRepository.js
│   │       └── 📄 ModelRepository.js
│   │
│   ├── 📁 api/                     # API REST
│   │   │
│   │   ├── 📄 index.js             # Server Express
│   │   │
│   │   ├── 📁 routes/              # Routes API
│   │   │   ├── 📄 system.js        # /api/system/*
│   │   │   ├── 📄 agents.js        # /api/agents/*
│   │   │   ├── 📄 teams.js         # /api/teams/*
│   │   │   ├── 📄 models.js        # /api/models/*
│   │   │   ├── 📄 missions.js      # /api/missions/*
│   │   │   ├── 📄 analytics.js     # /api/analytics/*
│   │   │   └── 📄 settings.js      # /api/settings/*
│   │   │
│   │   ├── 📁 controllers/         # Controllers
│   │   │   ├── 📄 AgentController.js
│   │   │   ├── 📄 TeamController.js
│   │   │   └── 📄 MissionController.js
│   │   │
│   │   └── 📁 middleware/          # Middlewares
│   │       ├── 📄 errorHandler.js
│   │       ├── 📄 validation.js
│   │       └── 📄 rateLimit.js
│   │
│   ├── 📁 websocket/               # WebSocket Server
│   │   ├── 📄 index.js             # Server Socket.io
│   │   ├── 📄 events.js            # Définition events
│   │   └── 📄 handlers.js          # Handlers events
│   │
│   ├── 📁 integrations/            # Intégrations externes
│   │   │
│   │   ├── 📁 telegram/            # Telegram bot
│   │   │   ├── 📄 bot.js           # Bot principal
│   │   │   ├── 📄 commands.js      # Commandes
│   │   │   ├── 📄 handlers.js      # Handlers messages
│   │   │   └── 📄 notifications.js # Système notifications
│   │   │
│   │   └── 📁 apis/                # APIs externes (optionnel)
│   │       ├── 📄 anthropic.js     # Claude API
│   │       └── 📄 openai.js        # OpenAI API
│   │
│   └── 📁 system/                  # Utilitaires système
│       ├── 📄 SystemDetector.js    # Détection RAM/CPU
│       ├── 📄 SystemMonitor.js     # Monitoring temps réel
│       └── 📄 ConfigManager.js     # Gestion config
│
├── 📁 tests/                       # Tests
│   │
│   ├── 📁 unit/                    # Tests unitaires
│   │   ├── 📄 SystemDetector.test.js
│   │   ├── 📄 ModelCache.test.js
│   │   ├── 📄 Orchestrator.test.js
│   │   └── 📄 MessageBus.test.js
│   │
│   ├── 📁 integration/             # Tests d'intégration
│   │   ├── 📄 agent-workflow.test.js
│   │   ├── 📄 model-switching.test.js
│   │   └── 📄 telegram-bot.test.js
│   │
│   ├── 📁 e2e/                     # Tests end-to-end
│   │   ├── 📄 onboarding.test.js
│   │   └── 📄 mission-complete.test.js
│   │
│   └── 📁 fixtures/                # Données de test
│       ├── 📄 agents.json
│       ├── 📄 teams.json
│       └── 📄 missions.json
│
├── 📁 docs/                        # Documentation
│   │
│   ├── 📄 CAHIER_DES_CHARGES.md    # Déjà créé
│   ├── 📄 TODO.md                  # Déjà créé
│   ├── 📄 STRUCTURE.md             # Ce fichier
│   │
│   ├── 📁 user-guide/              # Guide utilisateur
│   │   ├── 📄 installation.md
│   │   ├── 📄 quick-start.md
│   │   ├── 📄 creating-agents.md
│   │   ├── 📄 building-teams.md
│   │   └── 📄 troubleshooting.md
│   │
│   ├── 📁 dev-guide/               # Guide développeur
│   │   ├── 📄 architecture.md
│   │   ├── 📄 setup-dev.md
│   │   ├── 📄 api-reference.md
│   │   ├── 📄 websocket-events.md
│   │   └── 📄 contributing.md
│   │
│   └── 📁 assets/                  # Assets docs
│       ├── 📁 screenshots/
│       ├── 📁 diagrams/
│       └── 📁 videos/
│
├── 📁 scripts/                     # Scripts utilitaires
│   ├── 📄 setup.js                 # Setup initial projet
│   ├── 📄 migrate.js               # Run migrations DB
│   ├── 📄 seed.js                  # Seed données test
│   ├── 📄 build.js                 # Build production
│   └── 📄 release.js               # Prepare release
│
├── 📁 config/                      # Fichiers de configuration
│   ├── 📄 webpack.config.js        # Webpack
│   ├── 📄 tailwind.config.js       # Tailwind
│   ├── 📄 jest.config.js           # Jest
│   └── 📄 electron-builder.json    # Electron Builder
│
├── 📁 templates/                   # Templates agents/équipes
│   │
│   ├── 📁 agents/                  # Templates agents
│   │   ├── 📄 python-developer.json
│   │   ├── 📄 content-writer.json
│   │   ├── 📄 data-analyst.json
│   │   ├── 📄 research-assistant.json
│   │   └── 📄 project-manager.json
│   │
│   └── 📁 teams/                   # Templates équipes
│       ├── 📄 content-creation.json
│       ├── 📄 dev-team.json
│       ├── 📄 business-intelligence.json
│       └── 📄 research-team.json
│
├── 📁 build/                       # Builds (généré)
│   ├── 📁 win/
│   ├── 📁 mac/
│   └── 📁 linux/
│
└── 📁 dist/                        # Distribution (généré)
    ├── 📄 IAstudio-Setup-1.0.0.exe
    ├── 📄 IAstudio-1.0.0.dmg
    └── 📄 IAstudio-1.0.0.AppImage
```

---

## 📝 Descriptions des Dossiers Principaux

### 🔵 `/src/main/` - Electron Main Process
Gère la fenêtre de l'application, les communications IPC, l'auto-update, le system tray.

### 🟢 `/src/renderer/` - Frontend (UI)
Interface utilisateur complète : composants, pages, state management, styles.

### 🟣 `/src/orchestrator/` - Backend Logic
Cœur de l'application : orchestration des agents, gestion des workflows, communication inter-agents.

### 🟡 `/src/database/` - Base de Données
Schémas SQLite, migrations, modèles, repositories.

### 🔴 `/src/api/` - API REST
Serveur Express avec routes, controllers, middlewares.

### 🟠 `/src/websocket/` - WebSocket Server
Communication temps réel pour Mission Control et monitoring.

### 🟤 `/src/integrations/` - Intégrations Externes
Telegram bot, APIs externes (Claude, OpenAI).

### ⚫ `/src/system/` - Utilitaires Système
Détection hardware, monitoring RAM/CPU, configuration.

---

## 🛠️ Fichiers de Configuration Importants

### `package.json`
```json
{
  "name": "iastudio",
  "version": "0.1.0",
  "description": "Plateforme de gestion d'équipes IA",
  "main": "src/main/index.js",
  "scripts": {
    "dev": "electron .",
    "build": "electron-builder",
    "test": "jest",
    "lint": "eslint src/"
  },
  "dependencies": {
    "electron": "^28.0.0",
    "react": "^18.2.0",
    "tailwindcss": "^3.4.0",
    "better-sqlite3": "^9.2.0",
    "socket.io": "^4.6.0",
    "telegraf": "^4.15.0",
    "chromadb": "^1.7.0"
  }
}
```

### `.gitignore`
```
node_modules/
dist/
build/
*.log
.env
.DS_Store
*.db
*.sqlite
```

---

## 🚀 Scripts npm

```bash
# Développement
npm run dev              # Lancer en mode dev
npm run dev:renderer     # Lancer uniquement frontend
npm run dev:main         # Lancer uniquement main process

# Build
npm run build           # Build pour production
npm run build:win       # Build Windows
npm run build:mac       # Build macOS
npm run build:linux     # Build Linux

# Tests
npm test                # Run tous les tests
npm run test:unit       # Tests unitaires
npm run test:integration # Tests d'intégration
npm run test:e2e        # Tests end-to-end
npm run test:watch      # Tests en mode watch

# Qualité code
npm run lint            # Linter
npm run format          # Formatter (Prettier)
npm run typecheck       # TypeScript check

# Database
npm run db:migrate      # Run migrations
npm run db:seed         # Seed données test
npm run db:reset        # Reset database

# Release
npm run release         # Préparer release
npm run publish         # Publier (GitHub Releases)
```

---

## 📊 Tailles Estimées

```
Total projet (sans node_modules) : ~50 MB
node_modules/                     : ~500 MB
Build Windows (.exe)              : ~150 MB
Build macOS (.dmg)                : ~160 MB
Build Linux (.AppImage)           : ~140 MB
```

---

## 🔒 Fichiers Sensibles (Ne PAS commit)

```
.env                    # Variables d'environnement
config/secrets.json     # Secrets (tokens API)
*.db                    # Bases de données locales
logs/*.log              # Fichiers de log
node_modules/           # Dépendances
dist/                   # Builds
build/                  # Artifacts de build
.vscode/                # Config IDE (sauf settings.json partagé)
```

---

## 🎯 Prochaines Étapes

1. **Créer structure de base**
   ```bash
   mkdir -p src/{main,renderer,orchestrator,database,api,websocket}
   mkdir -p src/renderer/{components,pages,store,utils,styles,assets}
   mkdir -p tests/{unit,integration,e2e}
   mkdir -p docs/{user-guide,dev-guide}
   ```

2. **Initialiser npm**
   ```bash
   npm init -y
   ```

3. **Installer dépendances de base**
   ```bash
   npm install electron react react-dom
   npm install -D webpack webpack-cli electron-builder
   ```

4. **Créer fichiers de config**
   - `webpack.config.js`
   - `tailwind.config.js`
   - `jest.config.js`
   - `.gitignore`

5. **Premier commit**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Project structure"
   ```

---

## 📚 Ressources Utiles

- **Electron** : https://electronjs.org/docs
- **React** : https://react.dev
- **Tailwind** : https://tailwindcss.com
- **Socket.io** : https://socket.io/docs
- **Ollama API** : https://ollama.com/docs/api
- **Telegraf** : https://telegraf.js.org

---

**Document de référence** : Conserver ce fichier à jour au fil du développement

**Dernière mise à jour** : 12 février 2026