const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

describe('Database Operations', () => {
  let db;
  const testDbPath = path.join(__dirname, 'test.db');

  beforeEach(() => {
    // Créer une DB de test
    db = new Database(testDbPath);

    // Charger et exécuter le schéma
    const schema = fs.readFileSync(
      path.join(__dirname, '../../src/database/migrations/001_initial.sql'),
      'utf-8'
    );

    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    statements.forEach(statement => {
      try {
        db.exec(statement);
      } catch (error) {
        // Ignorer les erreurs de création (tables déjà existantes)
      }
    });
  });

  afterEach(() => {
    db.close();
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  describe('Agents Table', () => {
    it('should insert an agent', () => {
      const agent = {
        id: uuidv4(),
        name: 'Test Agent',
        role: 'Developer',
        model: 'codellama:7b',
        avatar: '🤖',
        personality: 'Helpful coding assistant',
        permissions: JSON.stringify(['code', 'files']),
        supervision_mode: 'supervised',
        created_at: Date.now(),
        updated_at: Date.now(),
        stats: JSON.stringify({ tasks_count: 0, success_rate: 0, avg_time: 0 })
      };

      const stmt = db.prepare(`
        INSERT INTO agents (id, name, role, model, avatar, personality, permissions, supervision_mode, created_at, updated_at, stats)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const result = stmt.run(
        agent.id,
        agent.name,
        agent.role,
        agent.model,
        agent.avatar,
        agent.personality,
        agent.permissions,
        agent.supervision_mode,
        agent.created_at,
        agent.updated_at,
        agent.stats
      );

      expect(result.changes).toBe(1);
    });

    it('should read an agent', () => {
      // Insert
      const agentId = uuidv4();
      const insertStmt = db.prepare(`
        INSERT INTO agents (id, name, role, model, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      insertStmt.run(agentId, 'Test Agent', 'Developer', 'codellama:7b', Date.now(), Date.now());

      // Read
      const selectStmt = db.prepare('SELECT * FROM agents WHERE id = ?');
      const agent = selectStmt.get(agentId);

      expect(agent).toBeDefined();
      expect(agent.name).toBe('Test Agent');
      expect(agent.role).toBe('Developer');
    });

    it('should update an agent', () => {
      // Insert
      const agentId = uuidv4();
      db.prepare('INSERT INTO agents (id, name, role, model, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(agentId, 'Old Name', 'Developer', 'codellama:7b', Date.now(), Date.now());

      // Update
      const updateStmt = db.prepare('UPDATE agents SET name = ? WHERE id = ?');
      updateStmt.run('New Name', agentId);

      // Verify
      const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(agentId);
      expect(agent.name).toBe('New Name');
    });

    it('should delete an agent', () => {
      // Insert
      const agentId = uuidv4();
      db.prepare('INSERT INTO agents (id, name, role, model, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(agentId, 'Test Agent', 'Developer', 'codellama:7b', Date.now(), Date.now());

      // Delete
      const deleteStmt = db.prepare('DELETE FROM agents WHERE id = ?');
      const result = deleteStmt.run(agentId);

      expect(result.changes).toBe(1);

      // Verify
      const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(agentId);
      expect(agent).toBeUndefined();
    });
  });

  describe('Models Table', () => {
    it('should insert a model', () => {
      const stmt = db.prepare(`
        INSERT INTO models (name, size, status, installed_at, usage_count)
        VALUES (?, ?, ?, ?, ?)
      `);

      const result = stmt.run('llama3.2:3b', 2000000000, 'cold', Date.now(), 0);
      expect(result.changes).toBe(1);
    });

    it('should read models by status', () => {
      // Insert
      db.prepare('INSERT INTO models (name, size, status) VALUES (?, ?, ?)')
        .run('model1', 1000000, 'hot');
      db.prepare('INSERT INTO models (name, size, status) VALUES (?, ?, ?)')
        .run('model2', 2000000, 'warm');
      db.prepare('INSERT INTO models (name, size, status) VALUES (?, ?, ?)')
        .run('model3', 3000000, 'cold');

      // Read hot models
      const hotModels = db.prepare('SELECT * FROM models WHERE status = ?').all('hot');
      expect(hotModels).toHaveLength(1);
      expect(hotModels[0].name).toBe('model1');
    });
  });

  describe('Teams and Missions', () => {
    it('should create a team and mission', () => {
      const teamId = uuidv4();
      const missionId = uuidv4();

      // Insert team
      db.prepare('INSERT INTO teams (id, name, workflow_type, created_at, updated_at) VALUES (?, ?, ?, ?, ?)')
        .run(teamId, 'Dev Team', 'sequential', Date.now(), Date.now());

      // Insert mission
      db.prepare('INSERT INTO missions (id, team_id, title, status, started_at) VALUES (?, ?, ?, ?, ?)')
        .run(missionId, teamId, 'Test Mission', 'running', Date.now());

      // Verify
      const mission = db.prepare('SELECT * FROM missions WHERE id = ?').get(missionId);
      expect(mission).toBeDefined();
      expect(mission.team_id).toBe(teamId);
    });
  });
});
