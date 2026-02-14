const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { app } = require('electron');

class DatabaseManager {
  constructor() {
    this.db = null;
    this.dbPath = null;
  }

  initialize() {
    const userDataPath = app.getPath('userData');
    const dbDir = path.join(userDataPath, 'database');
    
    // Créer le dossier si nécessaire
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    this.dbPath = path.join(dbDir, 'iastudio.db');
    this.db = new Database(this.dbPath);
    
    // Enable WAL mode pour meilleures performances
    this.db.pragma('journal_mode = WAL');
    
    // Exécuter les migrations
    this.runMigrations();
    
    console.log('✅ Database initialized at:', this.dbPath);
  }

  runMigrations() {
    const migrationsPath = path.join(__dirname, 'migrations', '001_initial.sql');
    const migration = fs.readFileSync(migrationsPath, 'utf-8');
    
    // Séparer et exécuter chaque statement
    const statements = migration
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);
    
    statements.forEach(statement => {
      try {
        this.db.exec(statement);
      } catch (error) {
        console.error('Migration error:', error.message);
      }
    });
    
    console.log('✅ Migrations executed');
  }

  getDb() {
    return this.db;
  }

  close() {
    if (this.db) {
      this.db.close();
      console.log('✅ Database closed');
    }
  }
}

const dbManager = new DatabaseManager();
module.exports = dbManager;
