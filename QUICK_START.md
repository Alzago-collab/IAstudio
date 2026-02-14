# 🚀 Guide de Démarrage Rapide - IAstudio

## ✨ Phase 0 est TERMINÉE !

Félicitations ! La configuration de base du projet est complète.

---

## 📦 Installation

### 1. Installer les dépendances
```bash
npm install
```
⏱️ Cela prendra quelques minutes...

### 2. Vérifier qu'Ollama est installé
```bash
ollama --version
```
Si ce n'est pas le cas : https://ollama.com/download

---

## 🎯 Lancer l'application

### Mode développement
```bash
npm run dev
```

Cela va :
1. ✅ Démarrer Vite (React) sur http://localhost:5173
2. ✅ Lancer Electron automatiquement
3. ✅ Activer le hot reload

### Build production
```bash
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
```

---

## 🧪 Tests

```bash
# Lancer tous les tests
npm test

# Tests en mode watch
npm run test:watch

# Tests unitaires seulement
npm run test:unit
```

---

## 📁 Structure du projet

```
/IAstudio
├── src/
│   ├── main/           # Electron main process
│   ├── renderer/       # React frontend
│   ├── database/       # SQLite
│   ├── system/         # Détection système + Ollama
│   └── websocket/      # WebSocket server
├── tests/              # Tests unitaires
└── scripts/            # Scripts utilitaires
```

---

## 🎨 Interface

L'application inclut :
- ✅ Dashboard
- ✅ Gestion des agents
- ✅ Gestion des équipes
- ✅ Gestionnaire de modèles
- ✅ Analytics
- ✅ Tutoriel
- ✅ Paramètres

---

## 🔧 Commandes utiles

```bash
# Linting
npm run lint

# Formatage
npm run format

# Migration DB
npm run db:migrate
```

---

## 🐛 Dépannage

### Electron ne démarre pas
- Vérifiez que Vite est bien démarré (http://localhost:5173)
- Attendez quelques secondes après le démarrage de Vite

### Ollama ne fonctionne pas
```bash
# Vérifier le status
curl http://localhost:11434

# Redémarrer Ollama
ollama serve
```

### Erreur de build
```bash
# Nettoyer et réinstaller
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Documentation

- **Cahier des charges** : `CAHIER_DES_CHARGES.md`
- **TODO** : `TODO.md`
- **Structure** : `Structure.md`
- **Phase 0 Complète** : `PHASE_0_COMPLETE.md`

---

## 🎯 Prochaines étapes

**Phase 1 : MVP Core**
1. Implémenter le Model Manager
2. Créer le wizard d'agent
3. Système de détection automatique
4. Premier agent fonctionnel

---

## ❤️ Support

Des questions ? Consultez la documentation ou ouvrez une issue sur GitHub.

**Made with ❤️ by Marc**

🚀 **Let's build something amazing!**
