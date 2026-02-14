#!/bin/bash

# Script de création de la structure de dossiers pour IAstudio
# Usage: chmod +x setup-structure.sh && ./setup-structure.sh

echo "🚀 Création de la structure de dossiers IAstudio..."
echo ""

# Créer les dossiers principaux
mkdir -p src/{main,renderer,orchestrator,database,api,websocket,integrations,system}

# Renderer (Frontend)
mkdir -p src/renderer/{components,pages,store,utils,hooks,styles,assets}
mkdir -p src/renderer/components/{ui,layout,agents,teams,models,mission,analytics}
mkdir -p src/renderer/assets/{images,icons,fonts}

# Orchestrator (Backend Logic)
mkdir -p src/orchestrator/{core,agents,models,memory,workflows,utils}

# Database
mkdir -p src/database/{migrations,models,repositories}

# API
mkdir -p src/api/{routes,controllers,middleware}

# Integrations
mkdir -p src/integrations/{telegram,apis}

# Tests
mkdir -p tests/{unit,integration,e2e,fixtures}

# Documentation
mkdir -p docs/{user-guide,dev-guide,assets}
mkdir -p docs/assets/{screenshots,diagrams,videos}

# Scripts
mkdir -p scripts

# Config
mkdir -p config

# Templates
mkdir -p templates/{agents,teams}

echo "✅ Structure de dossiers créée avec succès!"
echo ""
echo "📁 Arborescence créée:"
tree -L 3 -d || ls -R

echo ""
echo "🎯 Prochaines étapes:"
echo "  1. npm init -y"
echo "  2. npm install electron react react-dom"
echo "  3. Créer les fichiers de configuration"
echo "  4. Suivre le TODO.md pour le développement"
echo ""
echo "✨ Bon développement!"