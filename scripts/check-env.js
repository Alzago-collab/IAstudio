#!/usr/bin/env node

/**
 * Script de vérification de l'environnement IAstudio
 * Vérifie que tous les prérequis sont installés et configurés
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 Vérification de l'environnement IAstudio...\n');

let hasErrors = false;

// Vérifications
const checks = {
  '📦 Node.js': () => {
    try {
      const version = execSync('node --version', { encoding: 'utf8' }).trim();
      const major = parseInt(version.slice(1).split('.')[0]);
      if (major >= 20) {
        return { success: true, message: `Version ${version} ✅` };
      }
      return { success: false, message: `Version ${version} (requis: >= 20)` };
    } catch (e) {
      return { success: false, message: 'Non installé' };
    }
  },

  '📦 npm': () => {
    try {
      const version = execSync('npm --version', { encoding: 'utf8' }).trim();
      return { success: true, message: `Version ${version} ✅` };
    } catch (e) {
      return { success: false, message: 'Non installé' };
    }
  },

  '🧠 Ollama': () => {
    try {
      execSync('ollama --version', { encoding: 'utf8', stdio: 'ignore' });
      return { success: true, message: 'Installé ✅' };
    } catch (e) {
      return { 
        success: false, 
        message: 'Non installé (Télécharger: https://ollama.com)' 
      };
    }
  },

  '📁 node_modules': () => {
    const exists = fs.existsSync(path.join(__dirname, '../node_modules'));
    return exists
      ? { success: true, message: 'Dépendances installées ✅' }
      : { success: false, message: 'Exécuter: npm install' };
  },

  '🗄️ Structure': () => {
    const dirs = ['src', 'tests', 'scripts'];
    const missing = dirs.filter(d => !fs.existsSync(path.join(__dirname, '..', d)));
    return missing.length === 0
      ? { success: true, message: 'Tous les dossiers présents ✅' }
      : { success: false, message: `Dossiers manquants: ${missing.join(', ')}` };
  },

  '⚙️ Config': () => {
    const files = ['package.json', 'vite.config.js', 'tailwind.config.js'];
    const missing = files.filter(f => !fs.existsSync(path.join(__dirname, '..', f)));
    return missing.length === 0
      ? { success: true, message: 'Tous les fichiers de config présents ✅' }
      : { success: false, message: `Fichiers manquants: ${missing.join(', ')}` };
  },
};

// Exécuter les vérifications
Object.entries(checks).forEach(([name, check]) => {
  const result = check();
  console.log(`${name}: ${result.message}`);
  if (!result.success) {
    hasErrors = true;
  }
});

console.log('\n' + '='.repeat(60));

if (hasErrors) {
  console.log('❌ Certaines vérifications ont échoué.');
  console.log('\n📝 Actions recommandées:');
  console.log('   1. Installer Node.js >= 20 si nécessaire');
  console.log('   2. Exécuter: npm install');
  console.log('   3. Installer Ollama: https://ollama.com');
  process.exit(1);
} else {
  console.log('✅ Environnement prêt !');
  console.log('\n🚀 Pour démarrer:');
  console.log('   npm run dev');
  process.exit(0);
}
