# 🛠️ DEVELOPER GUIDE - IAstudio

## 🎯 Vue d'ensemble

Ce guide est destiné aux développeurs souhaitant contribuer à IAstudio ou comprendre son architecture interne.

---

## 📋 Table des matières

1. [Setup Développement](#setup-développement)
2. [Architecture](#architecture)
3. [Conventions de Code](#conventions-de-code)
4. [Workflow Git](#workflow-git)
5. [Tests](#tests)
6. [Debugging](#debugging)
7. [Contribution](#contribution)

---

## 🚀 Setup Développement

### Prérequis

- Node.js >= 20
- npm >= 10
- Ollama installé et en cours d'exécution
- Git

### Installation

```bash
# Cloner le repo
git clone https://github.com/yourusername/iastudio.git
cd iastudio

# Installer les dépendances
npm install

# Vérifier l'environnement
node scripts/check-env.js

# Lancer en dev
npm run dev
```

### Structure des dépendances

```
Dependencies (production)
├── react (18.2.0)           # UI framework
├── electron (28.0.0)        # Desktop app
├── socket.io (4.6.0)        # WebSocket
├── better-sqlite3 (9.2.2)   # Database
└── ...

DevDependencies
├── vite (5.0.8)             # Build tool
├── vitest (1.0.4)           # Testing
├── tailwindcss (3.4.0)      # CSS framework
└── ...
```

---

## 🏗️ Architecture

### Vue globale

```
┌─────────────────────────────────────┐
│      RENDERER (React Frontend)      │
│  ┌─────────┐  ┌─────────┐          │
│  │ Pages   │  │ Store   │          │
│  └─────────┘  └─────────┘          │
│  ┌─────────────────────────┐       │
│  │    Components (UI)      │       │
│  └─────────────────────────┘       │
└──────────┬──────────────────────────┘
           │ IPC
┌──────────▼──────────────────────────┐
│      MAIN (Electron Process)        │
│  ┌──────────┐  ┌──────────┐        │
│  │ Database │  │ System   │        │
│  └──────────┘  └──────────┘        │
└──────────┬──────────────────────────┘
           │
┌──────────▼──────────────────────────┐
│     WEBSOCKET SERVER                │
└──────────┬──────────────────────────┘
           │
┌──────────▼──────────────────────────┐
│     OLLAMA API                      │
└─────────────────────────────────────┘
```

### Organisation des fichiers

```
src/
├── main/              # Electron main process
│   ├── index.js       # Entry point
│   └── preload.js     # IPC bridge
│
├── renderer/          # Frontend React
│   ├── components/    # Composants réutilisables
│   │   ├── ui/        # Composants UI de base
│   │   └── layout/    # Layout (Header, Sidebar)
│   ├── pages/         # Pages/Routes
│   ├── store/         # Zustand stores
│   ├── utils/         # Utilitaires
│   └── styles/        # CSS global
│
├── database/          # SQLite
│   ├── index.js       # Database manager
│   └── migrations/    # Migrations SQL
│
├── system/            # Système
│   ├── SystemDetector.js
│   └── OllamaClient.js
│
└── websocket/         # WebSocket server
    └── index.js
```

### Flux de données

1. **User Input** → React Component
2. **Component** → Zustand Store (state update)
3. **Store** → IPC call to Main Process
4. **Main Process** → Database / Ollama / WebSocket
5. **Response** → IPC back to Renderer
6. **Renderer** → Update UI

---

## 📝 Conventions de Code

### Naming

```javascript
// Composants : PascalCase
const UserProfile = () => {};

// Fonctions : camelCase
const fetchUserData = () => {};

// Constantes : UPPER_SNAKE_CASE
const MAX_RETRIES = 3;

// Fichiers : camelCase pour .js, PascalCase pour composants .jsx
// ✅ userProfile.js, UserProfile.jsx
// ❌ user_profile.js, user-profile.jsx
```

### Structure composant React

```javascript
import { useState, useEffect } from 'react';
import { useStore } from '@store';
import { Button, Card } from '@components/ui';

export default function MyComponent({ prop1, prop2 }) {
  // 1. Hooks
  const [state, setState] = useState(null);
  const { data } = useStore();

  // 2. Effects
  useEffect(() => {
    // ...
  }, []);

  // 3. Handlers
  const handleClick = () => {
    // ...
  };

  // 4. Render
  return (
    <Card>
      <Button onClick={handleClick}>
        Click me
      </Button>
    </Card>
  );
}
```

### Imports

```javascript
// Order:
// 1. External libraries
import { useState } from 'react';
import { motion } from 'framer-motion';

// 2. Internal components/utils
import { Button } from '@components/ui';
import { formatDate } from '@utils';

// 3. Styles
import './styles.css';
```

### Commentaires

```javascript
/**
 * Fonction qui fait X
 * @param {string} param1 - Description
 * @param {number} param2 - Description
 * @returns {Promise<Object>} Description
 */
async function myFunction(param1, param2) {
  // TODO: Amélioration future
  // FIXME: Bug connu
  // NOTE: Information importante
}
```

---

## 🌳 Workflow Git

### Branches

```
main              # Production
├── develop       # Development
│   ├── feature/agent-wizard
│   ├── feature/model-manager
│   └── fix/database-migration
```

### Commits

Format : `<type>(<scope>): <message>`

Types :
- `feat`: Nouvelle fonctionnalité
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting
- `refactor`: Refactoring
- `test`: Tests
- `chore`: Maintenance

Exemples :
```bash
git commit -m "feat(agents): add wizard step 1"
git commit -m "fix(database): handle migration error"
git commit -m "docs(readme): update installation guide"
```

### Pull Request

1. Fork le repo
2. Créer une branche feature
3. Coder + tests
4. Push + ouvrir PR
5. Code review
6. Merge

---

## 🧪 Tests

### Lancer les tests

```bash
# Tous les tests
npm test

# Tests unitaires
npm run test:unit

# Tests en watch mode
npm run test:watch

# Coverage
npm test -- --coverage
```

### Écrire un test

```javascript
// tests/unit/MyComponent.test.jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MyComponent from '@components/MyComponent';

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('handles click', () => {
    const { getByRole } = render(<MyComponent />);
    const button = getByRole('button');
    // ... test logic
  });
});
```

### Coverage minimum

- Composants critiques : 80%+
- Utilitaires : 90%+
- UI components : 60%+

---

## 🐛 Debugging

### Frontend (React)

```bash
# Ouvrir DevTools
npm run dev
# Puis Ctrl+Shift+I dans Electron
```

### Backend (Main Process)

```javascript
// Logs
console.log('[Main]', data);

// Debugger
debugger; // Point d'arrêt
```

### Database

```javascript
// Dans DatabaseManager
db.on('trace', (sql) => {
  console.log('[SQL]', sql);
});
```

### WebSocket

```javascript
// Dans WebSocketServer
socket.on('*', (event, data) => {
  console.log('[WS Event]', event, data);
});
```

---

## 🤝 Contribution

### Checklist PR

- [ ] Code suit les conventions
- [ ] Tests ajoutés/mis à jour
- [ ] Tests passent (`npm test`)
- [ ] Linting ok (`npm run lint`)
- [ ] Documentation mise à jour
- [ ] Pas de console.log oubliés
- [ ] Pas de code commenté
- [ ] Commit messages clairs

### Process de Review

1. **Automated checks** (CI/CD)
   - Tests
   - Linting
   - Build

2. **Code review** (humain)
   - Architecture
   - Lisibilité
   - Performance
   - Sécurité

3. **Approval** → Merge

---

## 📚 Ressources

### Documentation officielle

- [React](https://react.dev)
- [Electron](https://electronjs.org/docs)
- [Vite](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Ollama API](https://ollama.com/docs/api)

### Outils recommandés

- **IDE** : VS Code
- **Extensions** :
  - ESLint
  - Prettier
  - Tailwind CSS IntelliSense
  - React Developer Tools

### Communauté

- GitHub Issues
- Discord (à venir)
- Twitter : @iastudio_ai

---

## ❓ FAQ Développeur

**Q: Comment ajouter une nouvelle page ?**
```javascript
// 1. Créer src/renderer/pages/MyPage.jsx
// 2. Ajouter route dans App.jsx
// 3. Ajouter dans Sidebar.jsx
```

**Q: Comment ajouter un nouveau composant UI ?**
```javascript
// 1. Créer src/renderer/components/ui/MyComponent.jsx
// 2. Export dans src/renderer/components/ui/index.js
// 3. Ajouter tests
```

**Q: Comment accéder à la DB depuis le renderer ?**
```javascript
// Via IPC
const data = await window.electron.invoke('db:query', sql);
```

---

**Dernière mise à jour** : 12 février 2026  
**Maintenu par** : Marc  
**Questions ?** Ouvrir une issue GitHub
