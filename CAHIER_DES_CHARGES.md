# 📋 CAHIER DES CHARGES - IAstudio

## 📌 INFORMATIONS GÉNÉRALES

**Nom du projet :** IAstudio (IA Team Studio)  
**Version :** 1.0.0  
**Date de création :** 12 février 2026  
**Type :** Application desktop/web - Plateforme de gestion d'équipes d'agents IA  
**Licence :** Open Source (MIT)  

---

## 🎯 VISION DU PROJET

### Description générale
IAstudio est une plateforme révolutionnaire permettant aux utilisateurs de créer, gérer et orchestrer des équipes d'agents IA collaboratifs. Contrairement aux assistants IA traditionnels qui fonctionnent en solo, IAstudio permet de créer des équipes virtuelles où chaque agent possède des compétences spécifiques et collabore avec les autres pour accomplir des tâches complexes.

### Objectifs principaux
1. **Démocratiser l'IA multi-agents** : Rendre accessible la création d'équipes IA sans compétences techniques avancées
2. **Privacy-first** : Fonctionnement 100% local avec modèles Ollama (zéro coût API)
3. **Collaboration intelligente** : Orchestration automatique de la communication inter-agents
4. **Interface révolutionnaire** : UX/UI artistique et intuitive inspirée des "mission control" et jeux de stratégie
5. **Extensibilité** : Support de modèles locaux (Ollama) et APIs externes (Claude, GPT-4)

### Proposition de valeur unique
- **Multi-modèles simultanés** : Plusieurs modèles Ollama actifs avec gestion intelligente de la RAM
- **Détection automatique** : Configuration optimale selon les ressources système
- **Téléchargement intégré** : Installation de modèles directement depuis l'interface
- **Intégration Telegram** : Contrôle de ses équipes depuis n'importe où
- **Mode tutoriel** : Apprentissage guidé et progressif

---

## 👥 PUBLIC CIBLE

### Utilisateurs primaires
1. **Développeurs/Tech enthusiasts** (30%)
   - Besoin : Automatisation de workflows complexes
   - Pain point : Gestion manuelle de multiples outils IA

2. **Entrepreneurs/Solopreneurs** (40%)
   - Besoin : "Équipe virtuelle" pour marketing, contenu, support
   - Pain point : Coûts élevés d'outils IA multiples

3. **Créateurs de contenu** (20%)
   - Besoin : Assistance pour recherche, rédaction, édition
   - Pain point : Process créatif fragmenté

4. **Étudiants/Chercheurs** (10%)
   - Besoin : Assistance pour recherche et analyse
   - Pain point : Outils IA trop génériques

### Profils utilisateurs
- **Novice** : Utilisateur découvrant l'IA, besoin de guidage complet
- **Intermédiaire** : Connaît les bases de l'IA, veut optimiser ses workflows
- **Expert** : Développeur cherchant contrôle total et personnalisation

---

## 🏗️ ARCHITECTURE TECHNIQUE

### Stack technologique recommandé

#### Frontend
- **Framework** : Electron (desktop) + React/Vue.js
- **UI Library** : Tailwind CSS + Framer Motion (animations)
- **State Management** : Zustand ou Redux
- **Charts/Viz** : Recharts, D3.js

#### Backend
- **Runtime** : Node.js v20+
- **API Framework** : Express.js
- **WebSocket** : Socket.io (temps réel)
- **Database** : SQLite (local) + JSON config files

#### IA/ML
- **Ollama API** : HTTP REST pour gestion modèles locaux
- **APIs externes** : Anthropic Claude, OpenAI (optionnel)
- **Vector DB** : ChromaDB (mémoire long-terme agents)

#### Intégrations
- **Messaging** : Telegraf (Telegram Bot API)
- **File System** : Node fs/fs-extra
- **Process Management** : PM2 ou custom daemon

### Architecture système

```
┌─────────────────────────────────────────────┐
│           FRONTEND (Electron/React)         │
│  - Dashboard                                │
│  - Team Manager                             │
│  - Agent Creator                            │
│  - Model Manager                            │
└─────────────┬───────────────────────────────┘
              │
┌─────────────▼───────────────────────────────┐
│         ORCHESTRATOR ENGINE                 │
│  - Task Queue Management                    │
│  - Agent Communication Bus                  │
│  - Model Load Balancer                      │
│  - Memory Manager (Vector DB)               │
│  - Workflow Engine                          │
└─────────────┬───────────────────────────────┘
              │
        ┌─────┴─────┬─────────┬─────────┐
        │           │         │         │
┌───────▼────┐ ┌───▼────┐ ┌──▼─────┐ ┌▼────────┐
│  Agent 1   │ │Agent 2 │ │Agent 3 │ │Agent N  │
│  (Ollama)  │ │(Ollama)│ │ (API)  │ │(Ollama) │
│ llama3.2   │ │mistral │ │Claude  │ │codellama│
└────────────┘ └────────┘ └────────┘ └─────────┘
        │           │         │         │
        └─────┬─────┴─────────┴─────────┘
              │
┌─────────────▼───────────────────────────────┐
│          OLLAMA SERVER                      │
│  - Model Repository                         │
│  - Inference Engine                         │
│  - GPU/CPU Management                       │
└─────────────────────────────────────────────┘

              │
┌─────────────▼───────────────────────────────┐
│       TELEGRAM INTEGRATION                  │
│  - Bot API Handler                          │
│  - Command Parser                           │
│  - Notification System                      │
└─────────────────────────────────────────────┘
```

---

## 🎨 FONCTIONNALITÉS DÉTAILLÉES

### 1. SYSTÈME DE DÉTECTION AUTOMATIQUE

#### 1.1 Détection des ressources système
**Objectif** : Configurer automatiquement l'app selon le matériel disponible

**Spécifications techniques** :
- Détection RAM totale et disponible (os.totalmem(), os.freemem())
- Détection CPU (modèle, nombre de cœurs, architecture)
- Détection GPU (via Ollama API ou nvidia-smi)
- Détection plateforme (macOS, Windows, Linux)
- Détection espace disque disponible

**Modes automatiques** :
```
RAM < 8GB    → Mode "Ultra-Light"  : 1 agent, modèles 3B max
RAM 8-16GB   → Mode "Balanced"     : 2-3 agents, modèles 7B
RAM 16-32GB  → Mode "Performance"  : 4 agents, modèles 7B-13B
RAM 32GB+    → Mode "Beast"        : 6+ agents, modèles 70B possibles
```

**Fonctionnalités** :
- ✅ Scan au premier lancement
- ✅ Re-scan manuel possible
- ✅ Monitoring temps réel de la RAM/CPU
- ✅ Alertes si ressources critiques (< 10% libre)
- ✅ Ajustement dynamique de la stratégie

#### 1.2 Configuration adaptative
- Suggestions de modèles selon RAM
- Limitation automatique du nombre d'agents
- Activation/désactivation fonctionnalités gourmandes

---

### 2. GESTIONNAIRE DE MODÈLES INTÉGRÉ

#### 2.1 Interface de téléchargement
**Objectif** : Permettre l'installation de modèles Ollama sans quitter l'app

**Spécifications** :
- Liste des modèles disponibles (API Ollama + catalogue custom)
- Filtres : Taille, Type (Code/Texte/Multimodal), Popularité
- Badges : "Recommandé", "Nécessite 16GB+", "Installé"
- Barre de progression en temps réel
  - Affichage : XX% (X.X GB / X.X GB)
  - Vitesse de téléchargement
  - Temps restant estimé
- Actions : Pause, Reprise, Annulation
- Validation d'intégrité post-téléchargement

**Fonctionnalités avancées** :
- Installation par batch (sélectionner 3 modèles → installer séquentiellement)
- Planification de téléchargement (télécharger pendant la nuit)
- Notifications desktop quand installation terminée
- Rollback si installation échoue

#### 2.2 Gestion des modèles installés
- Vue liste avec : Nom, Taille, Statut (HOT/WARM/COLD), RAM utilisée
- Actions : 
  - Charger/Décharger manuellement
  - Benchmarker (tester vitesse/qualité)
  - Supprimer
  - Exporter config
- Statistiques par modèle :
  - Nombre de requêtes total
  - Temps moyen de réponse
  - Taux d'utilisation
  - Dernière utilisation

#### 2.3 Système HOT/WARM/COLD
**Objectif** : Optimiser l'utilisation de la RAM

**Logique** :
- **HOT** : 1 modèle toujours en mémoire (coordinateur léger)
- **WARM** : 2-3 modèles gardés en cache LRU (Least Recently Used)
- **COLD** : Modèles nécessitant chargement (2-5 secondes)

**Comportement** :
- Le modèle HOT ne se décharge jamais
- Cache WARM éjecte le moins utilisé si plein
- Pré-chargement prédictif : Si détecte qu'un modèle sera bientôt nécessaire

**Configuration utilisateur** :
- Choix du modèle HOT
- Taille du cache (1-4 modèles)
- Activer/désactiver pré-chargement prédictif

---

### 3. CRÉATION ET GESTION D'AGENTS

#### 3.1 Wizard de création (3 étapes)

**Étape 1 : Informations de base**
- Nom de l'agent (texte libre)
- Avatar (emoji picker ou upload image)
- Rôle (dropdown) :
  - Développeur
  - Rédacteur
  - Chercheur
  - Analyste de données
  - Designer
  - Support client
  - Coordinateur
  - Personnalisé
- Description courte (optionnel)

**Étape 2 : Choix du modèle**
- Liste modèles installés
- Badge "RECOMMANDÉ" basé sur le rôle choisi
- Indicateurs : RAM requise, Vitesse, Qualité
- Option "Installer un nouveau modèle" (redirige vers Model Manager)
- Comparaison rapide (tableau si 2+ sélectionnés)

**Étape 3 : Compétences & Permissions**
- Compétences (checkboxes) :
  - ✅ Exécuter du code
  - ✅ Lire/écrire fichiers
  - ✅ Accès terminal
  - ✅ Navigation web
  - ⬜ Contrôle système avancé
  - ⬜ Accès bases de données
  - ⬜ Envoi d'emails
  - ⬜ Appels API externes

- Mode de supervision :
  - **Autopilot** : 100% autonome
  - **Supervised** : Demande approbation actions importantes
  - **Manual** : Chaque action validée

- Personnalité (textarea, optionnel) :
  - Instructions de comportement
  - Style de communication
  - Exemples de prompts système

- Assignation à une équipe (dropdown, optionnel)

**Bouton final** : "Créer l'agent" → Animation de succès → Redirection vers fiche agent

#### 3.2 Gestion des agents existants

**Vue liste** :
- Filtres : Tous / Actifs / Disponibles / Hors ligne
- Tri : Nom / Utilisation / Performance / Date création
- Cartes agent avec :
  - Avatar + Nom + Rôle
  - Badge de statut (🟢 Actif / 🟡 Occupé / ⚪ Disponible / ⚫ Hors ligne)
  - Modèle utilisé + RAM
  - Équipe assignée
  - Stats clés : X tâches, Y% succès, Z min/tâche
  - Actions rapides : Modifier / Tester / Dupliquer / Désactiver

**Fiche détaillée agent** :
- Toutes infos de création modifiables
- Historique des tâches (10 dernières)
- Graphique de performance (évolution dans le temps)
- Logs de conversation (si disponibles)
- Export de configuration (JSON)

#### 3.3 Templates d'agents
- Bibliothèque de templates pré-configurés :
  - "Python Developer" → codellama, compétences code activées
  - "Content Writer" → mistral/qwen, focus créativité
  - "Data Analyst" → deepseek, accès fichiers + terminal
  - "Research Assistant" → llama3, navigation web activée
  - "Project Manager" → llama3.2:3b, coordinateur léger

- Fonction "Sauvegarder comme template" pour agents custom
- Partage de templates (export/import JSON)

---

### 4. SYSTÈME D'ÉQUIPES

#### 4.1 Création d'équipe

**Méthodes** :
1. **À partir de zéro** : Sélectionner 2+ agents existants
2. **Depuis template** : Templates pré-configurés
3. **Cloner équipe existante** : Dupliquer + modifier

**Configuration équipe** :
- Nom de l'équipe
- Description/Objectif
- Membres (drag & drop agents depuis liste)
- Workflow/Hiérarchie :
  - **Séquentiel** : Agent1 → Agent2 → Agent3
  - **Parallèle** : Tous travaillent simultanément
  - **Hiérarchique** : 1 coordinateur + N spécialistes
  - **Custom** : Définir les interactions manuellement

**Règles de collaboration** :
- Qui peut parler à qui
- Validation obligatoire entre étapes
- Timeout par étape
- Gestion d'erreurs (retry, fallback)

#### 4.2 Templates d'équipes

**Templates fournis** :
1. **Content Creation Team**
   - Researcher (mistral) → Writer (qwen) → Editor (llama3)
   - Use case : Articles de blog, documentation

2. **Dev Team**
   - Architect (llama3.1) → Coder (codellama) → Tester (phi3)
   - Use case : Développement feature complète

3. **Business Intelligence**
   - Data Collector (deepseek) → Analyst (mistral) → Reporter (qwen)
   - Use case : Rapports analytics

4. **Customer Support**
   - Triage Bot (llama3.2:3b) → Specialist (mistral) → Escalation (human)
   - Use case : Support client automatisé

5. **Research Team**
   - Searcher (llama3 + web) → Synthesizer (mistral) → Fact-checker (qwen)
   - Use case : Recherche académique/market research

#### 4.3 Gestion d'équipes

**Dashboard équipes** :
- Liste toutes équipes (Actives / Pause / Archived)
- Carte par équipe :
  - Nom + Description
  - Avatars des membres
  - Statut global
  - Dernière activité
  - Performance (tâches réussies/total)
  - Actions : Démarrer mission / Configurer / Archiver

**Vue détaillée équipe** :
- Membres avec liens vers fiches agents
- Workflow visualisé (diagramme de flux)
- Historique des missions
- Métriques de performance :
  - Temps moyen par mission
  - Taux de succès
  - Goulots d'étranglement (agent le plus lent)
- Logs de communication inter-agents

---

### 5. MISSION CONTROL (Orchestration en temps réel)

#### 5.1 Interface "Mission Control"

**Déclenchement** :
- Depuis dashboard équipe : Bouton "Démarrer nouvelle mission"
- Prompt utilisateur : "Créer un article sur l'IA en 2025"
- OU instructions structurées (formulaire)

**Interface en temps réel** :
```
┌────────────────────────────────────────────┐
│  🎯 Mission: "Créer article sur l'IA"     │
│  Status: 🟡 EN COURS • 12 min 34 sec      │
│  Progress: ████████░░░░ 65%               │
└────────────────────────────────────────────┘

    👤 Alice         🤖 Bob         🎨 Carol
  (Researcher)     (Writer)       (Editor)
     🟢 ACTIF       🟡 OCCUPÉ      ⚪ ATTENTE
     
  ┌──────────┐   ┌──────────┐   ┌──────────┐
  │          │──→│          │──→│          │
  │    ✓     │   │    ⟳     │   │    ○     │
  │ Terminé  │   │ En cours │   │ En queue │
  └──────────┘   └──────────┘   └──────────┘
  
┌────────────────────────────────────────────┐
│ 💬 Conversation Inter-Agents               │
├────────────────────────────────────────────┤
│ Alice → Bob (14:23)                        │
│ "J'ai trouvé 3 tendances clés:            │
│  1. IA conversationnelle...                │
│  Voici le doc: trends.md"                  │
│                                            │
│ Bob → Alice (14:24)                        │
│ "Merci! Je rédige maintenant..."           │
│                                            │
│ [Écrire un message à l'équipe...]          │
└────────────────────────────────────────────┘

┌────────────────────────────────────────────┐
│ 📊 Métriques Temps Réel                    │
│ ⏱️ Temps: 12m 34s / ~18-20 min            │
│ 💾 RAM: 14.2 GB / 32 GB                    │
│ 🔥 CPU: ████░░░░░░ 42%                    │
│ 📁 Fichiers: 2 créés, 1 en cours          │
└────────────────────────────────────────────┘

[⏸️ Pause] [⏹️ Arrêter] [📸 Log] [💬 Intervenir]
```

**Fonctionnalités** :
- ✅ Visualisation du workflow en cours
- ✅ Chat inter-agents en direct
- ✅ Possibilité d'intervenir (envoyer message aux agents)
- ✅ Pause/Reprise de la mission
- ✅ Métriques système temps réel
- ✅ Liste fichiers générés (cliquables)
- ✅ Capture des logs pour debug

#### 5.2 Gestion des erreurs
- Si agent bloqué > X min → Alerte utilisateur
- Options :
  - Relancer l'étape
  - Passer à l'agent suivant
  - Arrêter la mission
- Logs détaillés de l'erreur
- Suggestion de fix (ex: "Agent manque de RAM → Fermer modèles inutilisés")

#### 5.3 Approbation d'actions
**En mode "Supervised"** :
- Popup de validation avant actions sensibles :
  - Exécution de commandes système
  - Suppression de fichiers
  - Appels API coûteux
  - Envoi d'emails/messages

**Interface de validation** :
```
┌──────────────────────────────────────────┐
│ ⚠️ Approbation requise                   │
├──────────────────────────────────────────┤
│ Agent: Bob (Writer)                      │
│ Action: Exécuter commande système        │
│                                          │
│ Commande:                                │
│ $ rm -rf /tmp/old_drafts                │
│                                          │
│ Raison:                                  │
│ "Nettoyer les anciens brouillons        │
│  pour libérer de l'espace"               │
│                                          │
│ ⚠️ Cette action est irréversible         │
│                                          │
│ [✅ Approuver] [❌ Refuser] [⏭️ Ignorer] │
└──────────────────────────────────────────┘
```

---

### 6. INTÉGRATION TELEGRAM

#### 6.1 Configuration du bot

**Setup initial** :
1. Créer bot via @BotFather
2. Copier token dans IAstudio
3. Activer webhook/polling
4. Tester connexion

**Commandes disponibles** :
```
/start       - Initialiser le bot
/help        - Liste des commandes
/status      - État de toutes les équipes
/teams       - Liste des équipes
/agents      - Liste des agents
/create      - Créer une équipe/mission
/task        - Assigner une tâche
/pause       - Mettre en pause
/resume      - Reprendre
/stop        - Arrêter une mission
/logs        - Voir les derniers logs
/config      - Paramètres bot
```

#### 6.2 Notifications
**Types de notifications** :
- 🟢 Tâche démarrée
- ✅ Tâche terminée (avec fichiers)
- ⚠️ Erreur/Blocage
- ❓ Demande d'approbation
- 📊 Résumé quotidien (optionnel)

**Format** :
```
✅ Mission terminée!

🎯 Équipe: Marketing Team
⏱️ Durée: 18 min 42 sec
📁 Fichiers générés:
  • article_ia_2025.md (1,247 mots)
  • trends_research.md (892 mots)

[📥 Télécharger] [👀 Voir détails]
```

#### 6.3 Contrôle conversationnel
**Interaction naturelle** :
```
User: "Demande à l'équipe Marketing de créer un post LinkedIn sur notre nouveau produit"

Bot: ✅ Mission créée pour Marketing Team
     Assignée à: Alice, Bob, Carol
     Temps estimé: ~15 minutes
     
     Je te tiendrai au courant!

[15 min plus tard]

Bot: ✅ Mission terminée!
     📁 linkedin_post.md
     [Télécharger]
```

---

### 7. SYSTÈME DE MÉMOIRE

#### 7.1 Mémoire par agent
**Mémoire court-terme** :
- Contexte de la conversation en cours
- Tâches récentes (dernières 24h)
- Fichiers manipulés récemment

**Mémoire long-terme** :
- Base vectorielle (ChromaDB)
- Faits appris sur l'utilisateur
- Préférences détectées
- Erreurs passées et solutions

**Exemple** :
```
Agent Writer (Bob) se souvient:
• L'utilisateur préfère un ton professionnel
• Articles cibles : 800-1200 mots
• Éviter le jargon technique
• Toujours inclure des exemples concrets
```

#### 7.2 Mémoire partagée (équipe)
- Knowledge Base commune accessible à tous
- Ontologie des concepts (graphe)
- Historique des missions (succès/échecs)
- Workflows optimisés (apprentissage)

---

### 8. ANALYTICS & MONITORING

#### 8.1 Dashboard Analytics

**Métriques globales** :
- Nombre total de tâches (24h, 7j, 30j, all-time)
- Temps moyen par tâche
- Taux de succès global
- RAM/CPU moyenne utilisée
- Économies réalisées (vs APIs payantes)

**Performance par agent** :
- Top performers (classement)
- Évolution dans le temps (graphiques)
- Types de tâches réussies
- Goulots d'étranglement

**Performance par équipe** :
- Temps moyen par mission
- Tâches les plus fréquentes
- Heures de pic d'activité

**Graphiques** :
- Ligne : Activité quotidienne (7 derniers jours)
- Barres : Top 5 types de tâches
- Pie chart : Répartition utilisation par agent
- Heatmap : Activité par heure de la journée

#### 8.2 Monitoring système
- Tableau de bord en temps réel :
  - RAM utilisée / totale (%)
  - CPU utilisé (%)
  - Modèles actifs (HOT/WARM/COLD)
  - Espace disque
  - Latence moyenne Ollama

- Alertes :
  - RAM > 90% → "Fermer modèles inutilisés?"
  - CPU > 80% pendant 5 min → "Réduire charge?"
  - Disque < 10 GB → "Nettoyer anciens modèles?"

---

### 9. MODE TUTORIEL

#### 9.1 Onboarding interactif

**Premier lancement** :
```
Étape 1/5 : Bienvenue! 👋
→ Vidéo de 30 sec expliquant le concept
→ [Suivant]

Étape 2/5 : Installer votre premier modèle
→ Détection automatique système
→ Recommandation : "llama3.2:3b (léger et rapide)"
→ [Télécharger] → Barre de progression
→ ✅ Installé!

Étape 3/5 : Créer votre premier agent
→ Wizard guidé avec tooltips
→ Suggestions pré-remplies
→ ✅ "Alice" créée!

Étape 4/5 : Tester votre agent
→ Prompt suggéré : "Résume cet article: [URL]"
→ Observation en temps réel
→ ✅ Résultat obtenu!

Étape 5/5 : Créer votre première équipe
→ Template "Content Creation Team" suggéré
→ Quick setup (2 clics)
→ 🎉 Vous êtes prêt!
```

#### 9.2 Tooltips contextuels
- Apparaissent au survol (première fois uniquement)
- Peuvent être désactivées globalement
- Réactivables depuis Settings
- Exemples :
  - "HOT signifie que ce modèle est toujours en mémoire"
  - "Mode Supervised = l'agent demandera confirmation"

#### 9.3 Playground
- Environnement de test sans conséquences
- Tâches factices pour pratiquer
- Réinitialisation en 1 clic
- Accessible depuis menu Tutorial

#### 9.4 Achievements
- Gamification légère :
  - 🏆 "Première équipe créée"
  - 🏆 "10 missions réussies"
  - 🏆 "Agent expert" (100 tâches avec un agent)
  - 🏆 "Maître des modèles" (5 modèles installés)
- Affichage badge sur profil utilisateur

---

### 10. PARAMÈTRES & CONFIGURATION

#### 10.1 Général
- Langue (Français, English, Español, etc.)
- Fuseau horaire
- Mode tutoriel (ON/OFF)
- Thème (Dark, Light, Auto)
- Notifications desktop (ON/OFF)

#### 10.2 Performance
- Stratégie modèles : Économie / Équilibré / Performance / Beast / Auto
- Modèle HOT par défaut
- Taille cache WARM (1-4 modèles)
- Pré-chargement prédictif (ON/OFF)
- Limite RAM max (slider)

#### 10.3 Sécurité
- Niveau de supervision par défaut (Autopilot / Supervised / Manual)
- Actions nécessitant approbation (checkboxes multiples)
- Sauvegardes automatiques (ON/OFF, fréquence)
- Dossier de sauvegarde (chemin)
- Logs détaillés (ON/OFF)

#### 10.4 Avancé
- Port Ollama (défaut: 11434)
- Port WebSocket (défaut: 18789)
- Timeout par défaut (secondes)
- Max retries en cas d'erreur
- Verbosité logs (Error / Warn / Info / Debug)
- Export/Import configuration complète

---

## 📊 SPÉCIFICATIONS TECHNIQUES DÉTAILLÉES

### Base de données (SQLite)

#### Tables principales

**agents**
```sql
CREATE TABLE agents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  model TEXT NOT NULL,
  avatar TEXT,
  personality TEXT,
  permissions TEXT, -- JSON
  supervision_mode TEXT, -- autopilot/supervised/manual
  team_id TEXT,
  created_at INTEGER,
  updated_at INTEGER,
  stats TEXT -- JSON: {tasks_count, success_rate, avg_time}
);
```

**teams**
```sql
CREATE TABLE teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  workflow_type TEXT, -- sequential/parallel/hierarchical/custom
  workflow_config TEXT, -- JSON
  created_at INTEGER,
  stats TEXT -- JSON
);
```

**missions**
```sql
CREATE TABLE missions (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT, -- pending/running/completed/failed
  started_at INTEGER,
  completed_at INTEGER,
  duration INTEGER,
  result TEXT, -- JSON: {files, summary, errors}
  FOREIGN KEY (team_id) REFERENCES teams(id)
);
```

**tasks**
```sql
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  mission_id TEXT NOT NULL,
  agent_id TEXT NOT NULL,
  description TEXT,
  status TEXT,
  started_at INTEGER,
  completed_at INTEGER,
  result TEXT, -- JSON
  FOREIGN KEY (mission_id) REFERENCES missions(id),
  FOREIGN KEY (agent_id) REFERENCES agents(id)
);
```

**messages** (conversation inter-agents)
```sql
CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  mission_id TEXT NOT NULL,
  from_agent_id TEXT NOT NULL,
  to_agent_id TEXT, -- NULL si broadcast
  content TEXT NOT NULL,
  timestamp INTEGER,
  FOREIGN KEY (mission_id) REFERENCES missions(id)
);
```

**models**
```sql
CREATE TABLE models (
  name TEXT PRIMARY KEY,
  size INTEGER, -- bytes
  status TEXT, -- hot/warm/cold/installing
  installed_at INTEGER,
  last_used INTEGER,
  usage_count INTEGER,
  avg_response_time REAL
);
```

---

### API Interne (REST)

**Endpoints principaux** :

```
GET    /api/system/info          - Infos système (RAM, CPU, etc.)
GET    /api/system/status        - Status app (running, agents actifs, etc.)

GET    /api/models               - Liste modèles installés
POST   /api/models/download      - Télécharger modèle
DELETE /api/models/:name         - Supprimer modèle
POST   /api/models/:name/load    - Charger en mémoire
POST   /api/models/:name/unload  - Décharger

GET    /api/agents               - Liste agents
POST   /api/agents               - Créer agent
GET    /api/agents/:id           - Détails agent
PUT    /api/agents/:id           - Modifier agent
DELETE /api/agents/:id           - Supprimer agent
POST   /api/agents/:id/test      - Tester agent

GET    /api/teams                - Liste équipes
POST   /api/teams                - Créer équipe
GET    /api/teams/:id            - Détails équipe
PUT    /api/teams/:id            - Modifier équipe
DELETE /api/teams/:id            - Supprimer équipe

POST   /api/missions             - Démarrer mission
GET    /api/missions/:id         - Status mission
POST   /api/missions/:id/pause   - Mettre en pause
POST   /api/missions/:id/resume  - Reprendre
POST   /api/missions/:id/stop    - Arrêter

GET    /api/analytics            - Statistiques globales
GET    /api/analytics/agents/:id - Stats par agent
GET    /api/analytics/teams/:id  - Stats par équipe

GET    /api/settings             - Configuration app
PUT    /api/settings             - Modifier config
```

---

### WebSocket (Temps réel)

**Events émis par le serveur** :
```javascript
// Status système
'system:ram_update'      → { used: 14.2, total: 32, percent: 44 }
'system:cpu_update'      → { percent: 42 }
'system:alert'           → { type: 'warning', message: 'RAM > 90%' }

// Modèles
'model:loading'          → { name: 'mistral:7b', progress: 45 }
'model:loaded'           → { name: 'mistral:7b' }
'model:unloaded'         → { name: 'codellama:7b' }
'model:download:progress'→ { name: 'qwen2.5', percent: 67, speed: 8.2 }

// Missions
'mission:started'        → { missionId, teamId }
'mission:progress'       → { missionId, percent: 45 }
'mission:task_completed' → { missionId, taskId, agentId }
'mission:completed'      → { missionId, result }
'mission:failed'         → { missionId, error }

// Messages inter-agents
'message:new'            → { missionId, fromAgent, toAgent, content, timestamp }

// Notifications
'notification:new'       → { type, title, message, timestamp }
```

**Events reçus du client** :
```javascript
'agent:create'           → { name, role, model, ... }
'mission:start'          → { teamId, description }
'mission:pause'          → { missionId }
'mission:intervene'      → { missionId, message }
'model:download'         → { name }
```

---

## 🎨 DESIGN SYSTEM

### Palette de couleurs

**Thème sombre (principal)** :
```
Background:     #0f1419  (Noir profond)
Surface:        #1a1f2e  (Gris foncé)
Surface Light:  #252b3b  (Gris moyen)

Primary:        #00d9ff  (Cyan néon)
Secondary:      #7c3aed  (Violet)
Accent:         #f59e0b  (Orange)

Success:        #10b981  (Vert)
Warning:        #f59e0b  (Orange)
Error:          #ef4444  (Rouge)
Info:           #3b82f6  (Bleu)

Text Primary:   #e2e8f0  (Blanc cassé)
Text Secondary: #94a3b8  (Gris clair)
Text Disabled:  #64748b  (Gris foncé)

Border:         #334155  (Gris bordure)
```

**Thème clair (optionnel)** :
```
Background:     #ffffff
Surface:        #f8fafc
Primary:        #0ea5e9
...
```

### Typographie

```
Font Family: 'Inter', system-ui, sans-serif

Headings:
- H1: 32px, Bold (700)
- H2: 24px, Semibold (600)
- H3: 20px, Semibold (600)
- H4: 18px, Medium (500)

Body:
- Large: 16px, Regular (400)
- Normal: 14px, Regular (400)
- Small: 12px, Regular (400)

Code:
- Font: 'Fira Code', monospace
- Size: 14px
```

### Composants UI

**Boutons** :
- Primary : Background cyan, texte noir, hover +10% luminosité
- Secondary : Border cyan, texte cyan, hover background 10% opacity
- Danger : Background rouge, texte blanc
- Ghost : Transparent, hover background 5% white

**Cards** :
- Background surface
- Border radius: 12px
- Padding: 20px
- Shadow: 0 4px 6px rgba(0,0,0,0.1)
- Hover: Shadow plus prononcé + scale 1.02

**Badges** :
- Status : Rond 8px (🟢🟡⚪⚫)
- Text badge : Petit rectangle, padding 4px 8px, font 12px

**Inputs** :
- Background surface light
- Border 1px solid border color
- Focus: Border cyan, glow cyan
- Height: 40px
- Border radius: 8px

---

## 🚀 ROADMAP DE DÉVELOPPEMENT

### Phase 0 : Setup & Architecture (Semaine 1-2)
- [ ] Setup projet (Electron + React/Vue)
- [ ] Architecture dossiers
- [ ] Config Tailwind + design system
- [ ] Setup SQLite + migrations
- [ ] Config Ollama API client
- [ ] WebSocket server base
- [ ] Routing frontend
- [ ] State management

### Phase 1 : MVP Core (Semaine 3-6)
- [ ] Système de détection automatique
- [ ] Model Manager (liste, statut HOT/WARM/COLD)
- [ ] Téléchargement de modèles (barre progression)
- [ ] Création d'agents (wizard 3 étapes)
- [ ] Liste et gestion agents
- [ ] CRUD équipes basique
- [ ] Orchestrator engine (task queue)
- [ ] Exécution simple d'une tâche (1 agent)

### Phase 2 : Collaboration (Semaine 7-10)
- [ ] Communication inter-agents (message bus)
- [ ] Workflows (séquentiel, parallèle)
- [ ] Mission Control interface
- [ ] Monitoring temps réel (WebSocket)
- [ ] Système d'approbation (mode supervised)
- [ ] Gestion d'erreurs & retry
- [ ] Logs détaillés

### Phase 3 : Intelligence (Semaine 11-14)
- [ ] Système de mémoire (ChromaDB)
- [ ] Pré-chargement prédictif
- [ ] Templates agents & équipes
- [ ] Learning from mistakes
- [ ] Performance auto-tuning
- [ ] Monitoring système (RAM/CPU) avec alertes

### Phase 4 : UX/UI Polish (Semaine 15-17)
- [ ] Dashboard Analytics
- [ ] Graphiques de performance
- [ ] Mode tutoriel complet (onboarding)
- [ ] Tooltips contextuels
- [ ] Animations (Framer Motion)
- [ ] Thème clair (optionnel)
- [ ] Achievements system

### Phase 5 : Intégrations (Semaine 18-20)
- [ ] Telegram bot setup
- [ ] Commandes Telegram (/start, /status, etc.)
- [ ] Notifications Telegram
- [ ] Contrôle conversationnel
- [ ] File upload/download Telegram
- [ ] Settings page complet

### Phase 6 : Testing & Stabilisation (Semaine 21-23)
- [ ] Tests unitaires (critiques)
- [ ] Tests d'intégration
- [ ] Tests de charge (RAM/CPU)
- [ ] Bug fixes
- [ ] Optimisation performances
- [ ] Documentation utilisateur
- [ ] Documentation développeur

### Phase 7 : Packaging & Release (Semaine 24)
- [ ] Build Electron (Windows, macOS, Linux)
- [ ] Installateurs (.exe, .dmg, .AppImage)
- [ ] Auto-update system
- [ ] Telemetry (optionnel, opt-in)
- [ ] Release notes
- [ ] Site web projet
- [ ] Open source release (GitHub)

---

## 🔐 SÉCURITÉ & PRIVACY

### Principes
1. **Local-first** : Toutes les données restent sur la machine utilisateur
2. **Zero tracking** : Aucune télémétrie par défaut (opt-in uniquement)
3. **Sandboxing** : Agents s'exécutent avec permissions limitées
4. **Encryption** : Données sensibles chiffrées (tokens API, etc.)

### Mesures de sécurité
- Agents ne peuvent pas accéder aux fichiers système critiques
- Confirmation obligatoire avant actions destructives
- Logs détaillés de toutes actions sensibles
- Isolation des workspaces par équipe
- Rate limiting sur requêtes Ollama

---

## 📈 MÉTRIQUES DE SUCCÈS

### KPIs Techniques
- Temps de réponse moyen < 5 secondes
- Taux de succès des tâches > 90%
- Utilisation RAM optimisée (< 70% du total)
- Zéro crash sur 100 missions

### KPIs Utilisateur
- Onboarding complété en < 10 minutes
- Première équipe créée en < 5 minutes
- Taux de rétention 7 jours > 60%
- NPS (Net Promoter Score) > 40

### KPIs Business (si applicable)
- 10,000 téléchargements en 3 mois
- 1,000 utilisateurs actifs mensuels (MAU)
- 500 GitHub stars en 6 mois
- 50 contributions communauté

---

## 🧪 PLAN DE TEST

### Tests unitaires
- Détection système (mocks)
- Téléchargement modèles (mocks Ollama API)
- CRUD agents/équipes
- Task queue logic
- Message routing

### Tests d'intégration
- Workflow complet : Créer agent → Créer équipe → Lancer mission
- Communication inter-agents
- Telegram bot (end-to-end)
- Hot/Warm/Cold switching

### Tests de charge
- 10 agents simultanés
- 5 équipes actives
- RAM usage avec 4 modèles WARM
- CPU usage avec workflows parallèles

### Tests UX
- Onboarding avec 5 utilisateurs novices
- Création d'équipe en < 5 min
- Feedback sur UI (A/B testing si possible)

---

## 📚 DOCUMENTATION

### Pour utilisateurs
1. Guide de démarrage rapide (Quick Start)
2. Tutoriels vidéo (YouTube)
3. FAQ
4. Guide des templates
5. Troubleshooting
6. Best practices

### Pour développeurs
1. Architecture overview
2. Setup environnement dev
3. API documentation
4. Contribution guidelines
5. Code style guide
6. Plugin/extension system (futur)

---

## 🌐 INTERNATIONALISATION (i18n)

### Langues supportées (MVP)
- Français 🇫🇷
- English 🇬🇧

### Langues futures
- Español 🇪🇸
- Deutsch 🇩🇪
- 日本語 🇯🇵
- 中文 🇨🇳

### Implémentation
- i18next pour React
- Fichiers JSON par langue
- Détection auto locale système
- Sélection manuelle dans Settings

---

## 🔮 FONCTIONNALITÉS FUTURES (Post-MVP)

### Version 2.0
- [ ] Support APIs multiples (OpenAI, Mistral AI, Cohere)
- [ ] Web app (en plus de desktop)
- [ ] Collaboration temps réel (multi-users)
- [ ] Marketplace de templates agents/équipes
- [ ] Plugin system (extensions communauté)
- [ ] Voice mode (interaction vocale)
- [ ] Mobile apps (iOS/Android) - contrôle à distance

### Version 3.0
- [ ] Auto-coding : Agents qui améliorent leur propre code
- [ ] Multi-modal : Agents qui génèrent vidéos, audio, etc.
- [ ] Federated learning : Agents apprennent entre utilisateurs (privacy-preserving)
- [ ] Cloud deployment option (pour ceux sans bon PC)
- [ ] Enterprise features (SSO, audit logs, team management)

---

## 💰 MODÈLE ÉCONOMIQUE

### Open Source (MVP)
- Code 100% open source (MIT License)
- Gratuit pour tous
- Pas de freemium

### Monétisation future (optionnelle)
1. **Cloud hosted version** (SaaS)
   - Free tier : 2 équipes, 5 agents
   - Pro : 20€/mois - Unlimited
   - Enterprise : Sur devis

2. **Premium templates & agents**
   - Marketplace avec templates payants
   - Communauté peut vendre leurs créations

3. **Support & Formation**
   - Support prioritaire
   - Consultations personnalisées
   - Formations entreprises

4. **Self-hosted Enterprise**
   - Version avec features entreprise
   - Support dédié
   - SLA garanti

---

## 🤝 COMMUNAUTÉ & CONTRIBUTION

### Plateformes
- GitHub : Code source + issues + discussions
- Discord : Chat communauté + support
- Twitter/X : Annonces + updates
- YouTube : Tutoriels vidéo
- Blog/Medium : Articles techniques

### Programme de contribution
- Good first issues taggés
- Guide de contribution détaillé
- Code of conduct
- Reconnaissance contributeurs (changelog)
- Swag pour top contributors

---

## 📞 SUPPORT

### Canaux
1. **Documentation** (self-service)
2. **Discord** (communauté)
3. **GitHub Issues** (bugs)
4. **Email** (pour entreprises)

### SLA (pour version payante future)
- Free : Best effort (communauté)
- Pro : < 24h response
- Enterprise : < 4h response, phone support

---

## 🏁 CRITÈRES DE SUCCÈS MVP

### Fonctionnel
✅ Détection auto système fonctionnelle  
✅ 3 modèles Ollama installables via UI  
✅ Création d'agents (wizard complet)  
✅ Création d'équipes avec 3 workflows  
✅ Exécution d'une mission complète (3 agents collaborant)  
✅ Mission Control interface temps réel  
✅ Telegram bot avec 5 commandes de base  
✅ Analytics basiques (dashboard)  
✅ Mode tutoriel (onboarding)  
✅ Builds Windows + macOS + Linux  

### Qualité
✅ Zéro crash durant demo (30 min)  
✅ UI responsive (pas de lag)  
✅ Utilisation RAM optimale  
✅ Documentation utilisateur complète  

### Timing
✅ MVP prêt en 24 semaines (6 mois)  
✅ Beta publique en semaine 20  
✅ Release 1.0 en semaine 24  

---

## 📝 NOTES & REMARQUES

### Choix techniques justifiés
- **Electron** : Permet desktop cross-platform + UI riche
- **Ollama** : Gratuit, local, large choix de modèles
- **SQLite** : Léger, pas de serveur, parfait pour local
- **Telegram** : API simple, très utilisé, asynchro

### Risques identifiés
1. **RAM** : Limiter nombre de modèles chargés simultanément
2. **Latence** : Pré-chargement prédictif pour masquer chargement
3. **Complexité UI** : Mode tutoriel crucial pour adoption
4. **Ollama dépendance** : Documenter installation Ollama clairement

### Décisions à prendre
- [ ] Framework frontend final (React vs Vue.js)
- [ ] Nom de marque final (IAstudio vs autre)
- [ ] Logo & branding
- [ ] Licence précise (MIT vs Apache 2.0)

---

## 📅 JALONS CLÉS

| Date | Jalon | Objectif |
|------|-------|----------|
| Sem 2 | Architecture validée | Setup complet, premier écran |
| Sem 6 | MVP Core fonctionnel | 1 agent peut exécuter 1 tâche |
| Sem 10 | Collaboration opérationnelle | 3 agents collaborent |
| Sem 14 | Intelligence implémentée | Mémoire + prédiction |
| Sem 17 | UI/UX finalisée | Interface complète et polie |
| Sem 20 | Beta publique | 50 beta testers |
| Sem 24 | Release 1.0 | Disponible sur GitHub |

---

## 📧 CONTACT PROJET

**Créateur** : Marc  
**Email** : [À définir]  
**GitHub** : [À définir]  
**Discord** : [À définir]  

---

## ✅ CHECKLIST AVANT LANCEMENT

### Technique
- [ ] Code reviewé et refactorisé
- [ ] Tests passent (>80% coverage)
- [ ] Pas de credentials hardcodés
- [ ] Logs de debug retirés
- [ ] Performance optimisée (profiling fait)

### Documentation
- [ ] README.md complet
- [ ] CONTRIBUTING.md présent
- [ ] LICENSE fichier ajouté
- [ ] Changelog initial
- [ ] Documentation utilisateur publiée

### Packaging
- [ ] Builds testés sur 3 OS
- [ ] Installateurs signés (si possible)
- [ ] Auto-update configuré
- [ ] Telemetry opt-in (si applicable)

### Communication
- [ ] Site web projet live
- [ ] Vidéo démo (2-3 min)
- [ ] Post Medium/blog préparé
- [ ] Tweet de lancement rédigé
- [ ] Discord serveur configuré

---

**Document vivant** : Ce cahier des charges sera mis à jour au fil du développement.

**Dernière mise à jour** : 12 février 2026  
**Version** : 1.0.0