const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    backgroundColor: '#0f1419',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    frame: true,
    titleBarStyle: 'default',
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../build/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Database initialization
const dbManager = require('../database');

app.whenReady().then(async () => {
  try {
    // Initialize database first
    console.log('🗄️  Initializing database...');
    await dbManager.initialize();
    console.log('✅ Database initialized successfully');
    
    // Then create window
    createWindow();
    
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  } catch (error) {
    console.error('❌ Failed to initialize database:', error);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers
ipcMain.handle('get-app-path', () => {
  return app.getPath('userData');
});

ipcMain.handle('get-system-info', () => {
  const SystemDetector = require('../system/SystemDetector');
  const detector = new SystemDetector();
  return detector.getAllInfo();
});

// Ollama IPC Handlers
const OllamaClient = require('../system/OllamaClient');
const ollamaClient = new OllamaClient();

// ModelCache
const ModelCache = require('../system/ModelCache');
const modelCache = new ModelCache({
  maxWarmSize: 2, // Par défaut, 2 modèles WARM
  ramThreshold: 0.95, // Éjecter si RAM > 95% (ajusté pour dev)
  checkInterval: 10000, // Check toutes les 10s (moins agressif)
});

// Orchestrator
const { Orchestrator } = require('../orchestrator/core');
const orchestrator = new Orchestrator();

// Setup orchestrator event listeners for WebSocket broadcasting
orchestrator.on('task:started', (data) => {
  if (mainWindow) {
    mainWindow.webContents.send('orchestrator:progress', {
      type: 'task:started',
      ...data,
    });
  }
});

orchestrator.on('task:completed', (data) => {
  if (mainWindow) {
    mainWindow.webContents.send('orchestrator:progress', {
      type: 'task:completed',
      ...data,
    });
  }
});

orchestrator.on('task:failed', (data) => {
  if (mainWindow) {
    mainWindow.webContents.send('orchestrator:progress', {
      type: 'task:failed',
      ...data,
    });
  }
});

orchestrator.on('workflow:progress', (data) => {
  if (mainWindow) {
    mainWindow.webContents.send('orchestrator:progress', {
      type: 'workflow:progress',
      ...data,
    });
  }
});

orchestrator.on('workflow:completed', (data) => {
  if (mainWindow) {
    mainWindow.webContents.send('orchestrator:progress', {
      type: 'workflow:completed',
      ...data,
    });
  }
});

// Démarrer le monitoring RAM (seulement en production)
if (process.env.NODE_ENV !== 'development') {
  modelCache.startMonitoring();
} else {
  console.log('⚠️  RAM monitoring disabled in development mode');
}

ipcMain.handle('ollama:ping', async () => {
  try {
    return await ollamaClient.ping();
  } catch (error) {
    console.error('Ollama ping error:', error);
    return false;
  }
});

ipcMain.handle('ollama:list-models', async () => {
  try {
    return await ollamaClient.listModels();
  } catch (error) {
    console.error('Ollama list models error:', error);
    throw error;
  }
});

ipcMain.handle('ollama:pull-model', async (event, modelName) => {
  try {
    return await ollamaClient.pullModel(modelName, (progress) => {
      // Envoyer la progression au renderer
      event.sender.send('ollama:pull-progress', {
        modelName,
        ...progress,
      });
    });
  } catch (error) {
    console.error('Ollama pull model error:', error);
    throw error;
  }
});

ipcMain.handle('ollama:delete-model', async (_, modelName) => {
  try {
    return await ollamaClient.deleteModel(modelName);
  } catch (error) {
    console.error('Ollama delete model error:', error);
    throw error;
  }
});

ipcMain.handle('ollama:generate', async (_, { model, prompt, options }) => {
  try {
    return await ollamaClient.generate(model, prompt, options);
  } catch (error) {
    console.error('Ollama generate error:', error);
    throw error;
  }
});

ipcMain.handle('ollama:load-model', async (_, modelName) => {
  try {
    return await ollamaClient.loadModel(modelName);
  } catch (error) {
    console.error('Ollama load model error:', error);
    throw error;
  }
});

ipcMain.handle('ollama:start-server', async () => {
  try {
    const { spawn } = require('child_process');
    
    // Lancer ollama serve en arrière-plan
    const ollamaProcess = spawn('ollama', ['serve'], {
      detached: true,
      stdio: 'ignore',
    });
    
    // Détacher le processus pour qu'il continue même si Electron se ferme
    ollamaProcess.unref();
    
    console.log('✅ Ollama server started');
    
    // Attendre 2 secondes que le serveur démarre
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    return { success: true, message: 'Ollama server started' };
  } catch (error) {
    console.error('Failed to start Ollama server:', error);
    throw error;
  }
});

// ModelCache IPC Handlers
ipcMain.handle('cache:set-hot', async (_, modelName) => {
  try {
    await modelCache.setHot(modelName);
    return { success: true, hotModel: modelCache.hotModel };
  } catch (error) {
    console.error('Cache set-hot error:', error);
    throw error;
  }
});

ipcMain.handle('cache:add-to-warm', async (_, modelName) => {
  try {
    await modelCache.addToWarm(modelName);
    return { success: true };
  } catch (error) {
    console.error('Cache add-to-warm error:', error);
    throw error;
  }
});

ipcMain.handle('cache:get-status', async (_, modelName) => {
  try {
    return modelCache.getStatus(modelName);
  } catch (error) {
    console.error('Cache get-status error:', error);
    throw error;
  }
});

ipcMain.handle('cache:get-all-statuses', async () => {
  try {
    return modelCache.getAllStatuses();
  } catch (error) {
    console.error('Cache get-all-statuses error:', error);
    throw error;
  }
});

ipcMain.handle('cache:get-stats', async () => {
  try {
    return modelCache.getStats();
  } catch (error) {
    console.error('Cache get-stats error:', error);
    throw error;
  }
});

ipcMain.handle('cache:set-config', async (_, config) => {
  try {
    if (config.maxWarmSize !== undefined) {
      modelCache.maxWarmSize = config.maxWarmSize;
    }
    if (config.ramThreshold !== undefined) {
      modelCache.ramThreshold = config.ramThreshold;
    }
    return { success: true, config: {
      maxWarmSize: modelCache.maxWarmSize,
      ramThreshold: modelCache.ramThreshold,
    }};
  } catch (error) {
    console.error('Cache set-config error:', error);
    throw error;
  }
});

ipcMain.handle('cache:evict-lru', async () => {
  try {
    await modelCache.evictLRU();
    return { success: true };
  } catch (error) {
    console.error('Cache evict-lru error:', error);
    throw error;
  }
});

// Database IPC Handlers
ipcMain.handle('db:query', async (_, { sql, params }) => {
  try {
    const db = dbManager.getDb();
    return db.prepare(sql).all(params || []);
  } catch (error) {
    console.error('DB query error:', error);
    throw error;
  }
});

ipcMain.handle('db:insert', async (_, { table, data }) => {
  try {
    const db = dbManager.getDb();
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map(() => '?').join(', ');
    const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
    const result = db.prepare(sql).run(values);
    return { id: result.lastInsertRowid, changes: result.changes };
  } catch (error) {
    console.error('DB insert error:', error);
    throw error;
  }
});

ipcMain.handle('db:update', async (_, { table, id, data }) => {
  try {
    const db = dbManager.getDb();
    const keys = Object.keys(data);
    const values = Object.values(data);
    const setClause = keys.map(key => `${key} = ?`).join(', ');
    const sql = `UPDATE ${table} SET ${setClause} WHERE id = ?`;
    const result = db.prepare(sql).run([...values, id]);
    return { changes: result.changes };
  } catch (error) {
    console.error('DB update error:', error);
    throw error;
  }
});

ipcMain.handle('db:delete', async (_, { table, id }) => {
  try {
    const db = dbManager.getDb();
    const sql = `DELETE FROM ${table} WHERE id = ?`;
    const result = db.prepare(sql).run(id);
    return { changes: result.changes };
  } catch (error) {
    console.error('DB delete error:', error);
    throw error;
  }
});

ipcMain.handle('db:get', async (_, { table, id }) => {
  try {
    const db = dbManager.getDb();
    const sql = `SELECT * FROM ${table} WHERE id = ?`;
    return db.prepare(sql).get(id);
  } catch (error) {
    console.error('DB get error:', error);
    throw error;
  }
});

ipcMain.handle('db:get-all', async (_, { table, filter }) => {
  try {
    const db = dbManager.getDb();
    let sql = `SELECT * FROM ${table}`;
    const params = [];
    
    if (filter && Object.keys(filter).length > 0) {
      const conditions = Object.keys(filter).map(key => `${key} = ?`);
      sql += ` WHERE ${conditions.join(' AND ')}`;
      params.push(...Object.values(filter));
    }
    
    return db.prepare(sql).all(params);
  } catch (error) {
    console.error('DB get-all error:', error);
    throw error;
  }
});

// Orchestrator IPC Handlers
ipcMain.handle('orchestrator:execute-task', async (event, { agentId, prompt, options }) => {
  try {
    console.log(`🎯 [Main] Executing task for agent ${agentId}`);
    
    // Récupérer l'agent depuis la DB
    const db = dbManager.getDb();
    const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(agentId);
    
    if (!agent) {
      throw new Error(`Agent ${agentId} not found`);
    }
    
    // Parser les permissions si nécessaire
    if (typeof agent.permissions === 'string') {
      agent.permissions = JSON.parse(agent.permissions);
    }
    
    // Créer l'objet task
    const task = {
      title: 'User Task',
      description: prompt,
      prompt: prompt,
    };
    
    // Exécuter la tâche avec l'orchestrator
    const result = await orchestrator.executeTask(task, agent, ollamaClient);
    
    // Sauvegarder en DB
    const taskData = {
      agent_id: agentId,
      title: task.title,
      description: task.description,
      status: result.success ? 'completed' : 'failed',
      result: result.output || result.error,
      execution_time: result.executionTime,
      created_at: new Date().toISOString(),
      completed_at: result.timestamp,
    };
    
    const insertResult = db.prepare(`
      INSERT INTO tasks (agent_id, title, description, status, result, execution_time, created_at, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      taskData.agent_id,
      taskData.title,
      taskData.description,
      taskData.status,
      taskData.result,
      taskData.execution_time,
      taskData.created_at,
      taskData.completed_at
    );
    
    console.log(`✅ [Main] Task completed and saved with ID ${insertResult.lastInsertRowid}`);
    
    return {
      ...result,
      taskDbId: insertResult.lastInsertRowid,
    };
  } catch (error) {
    console.error('❌ [Main] Orchestrator execute-task error:', error);
    throw error;
  }
});

ipcMain.handle('orchestrator:execute-sequential', async (event, { teamId, missionData }) => {
  try {
    console.log(`🔄 [Main] Executing sequential workflow for team ${teamId}`);
    
    // Récupérer l'équipe depuis la DB
    const db = dbManager.getDb();
    const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
    
    if (!team) {
      throw new Error(`Team ${teamId} not found`);
    }
    
    // Parser les agent_ids
    const agentIds = JSON.parse(team.agent_ids || '[]');
    
    if (agentIds.length === 0) {
      throw new Error('Team has no agents');
    }
    
    // Récupérer tous les agents
    const placeholders = agentIds.map(() => '?').join(',');
    const agents = db.prepare(`SELECT * FROM agents WHERE id IN (${placeholders})`).all(agentIds);
    
    // Parser les permissions
    agents.forEach(agent => {
      if (typeof agent.permissions === 'string') {
        agent.permissions = JSON.parse(agent.permissions);
      }
    });
    
    // Créer l'objet mission
    const mission = {
      title: missionData.title || 'Team Mission',
      description: missionData.description || missionData.prompt,
      prompt: missionData.prompt || missionData.description,
    };
    
    // Exécuter le workflow
    const results = await orchestrator.executeSequential(agents, mission, ollamaClient);
    
    console.log(`✅ [Main] Sequential workflow completed with ${results.length} results`);
    
    return {
      success: true,
      results,
      teamId,
      totalSteps: agents.length,
    };
  } catch (error) {
    console.error('❌ [Main] Orchestrator execute-sequential error:', error);
    throw error;
  }
});

ipcMain.handle('orchestrator:get-agent-status', async (_, agentId) => {
  try {
    return orchestrator.getAgentStatus(agentId);
  } catch (error) {
    console.error('Orchestrator get-agent-status error:', error);
    throw error;
  }
});

ipcMain.handle('orchestrator:stop-all', async () => {
  try {
    await orchestrator.stopAll();
    return { success: true };
  } catch (error) {
    console.error('Orchestrator stop-all error:', error);
    throw error;
  }
});
