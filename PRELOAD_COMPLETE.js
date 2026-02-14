// ============================================================================
// PRELOAD API COMPLETE - src/main/preload.js
// ============================================================================

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  // ========================================================================
  // OLLAMA API
  // ========================================================================
  ollama: {
    listModels: () => ipcRenderer.invoke('ollama:list-models'),
    pullModel: (modelName) => ipcRenderer.invoke('ollama:pull-model', modelName),
    deleteModel: (modelName) => ipcRenderer.invoke('ollama:delete-model', modelName),
    loadModel: (modelName) => ipcRenderer.invoke('ollama:load-model', modelName),
    startServer: () => ipcRenderer.invoke('ollama:start-server'),
    
    // Listen to pull progress
    onPullProgress: (callback) => {
      ipcRenderer.on('ollama:pull-progress', (event, data) => callback(data));
    },
    removePullProgressListener: (callback) => {
      ipcRenderer.removeListener('ollama:pull-progress', callback);
    },
  },

  // ========================================================================
  // DATABASE API
  // ========================================================================
  db: {
    getAll: (table, filter) => ipcRenderer.invoke('db:get-all', table, filter),
    get: (table, id) => ipcRenderer.invoke('db:get', table, id),
    insert: (table, data) => ipcRenderer.invoke('db:insert', table, data),
    update: (table, id, data) => ipcRenderer.invoke('db:update', table, id, data),
    delete: (table, id) => ipcRenderer.invoke('db:delete', table, id),
    query: (sql, params) => ipcRenderer.invoke('db:query', sql, params),
  },

  // ========================================================================
  // SYSTEM API
  // ========================================================================
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),

  // ========================================================================
  // MODEL CACHE API
  // ========================================================================
  cache: {
    setHot: (modelName) => ipcRenderer.invoke('cache:set-hot', modelName),
    addToWarm: (modelName) => ipcRenderer.invoke('cache:add-to-warm', modelName),
    getStatus: (modelName) => ipcRenderer.invoke('cache:get-status', modelName),
    getAllStatuses: () => ipcRenderer.invoke('cache:get-all-statuses'),
    getStats: () => ipcRenderer.invoke('cache:get-stats'),
    setConfig: (config) => ipcRenderer.invoke('cache:set-config', config),
  },

  // ========================================================================
  // WEBSOCKET API
  // ========================================================================
  ws: {
    connect: () => ipcRenderer.invoke('ws:connect'),
    disconnect: () => ipcRenderer.invoke('ws:disconnect'),
    send: (event, data) => ipcRenderer.invoke('ws:send', event, data),
    
    // Listen to WebSocket events
    on: (event, callback) => {
      ipcRenderer.on(`ws:${event}`, (_, data) => callback(data));
    },
    off: (event, callback) => {
      ipcRenderer.removeListener(`ws:${event}`, callback);
    },
  },

  // ========================================================================
  // ORCHESTRATOR API ⭐ NEW
  // ========================================================================
  orchestrator: {
    executeTask: (agentId, prompt, options) => 
      ipcRenderer.invoke('orchestrator:execute-task', agentId, prompt, options),
    
    getStats: () => 
      ipcRenderer.invoke('orchestrator:get-stats'),
    
    getHistory: (limit) => 
      ipcRenderer.invoke('orchestrator:get-history', limit),
    
    clearHistory: () => 
      ipcRenderer.invoke('orchestrator:clear-history'),
    
    getAgentStatus: (agentId) => 
      ipcRenderer.invoke('orchestrator:get-agent-status', agentId),
    
    getActiveAgents: () => 
      ipcRenderer.invoke('orchestrator:get-active-agents'),
    
    // Listen to streaming progress
    onStreamProgress: (callback) => {
      ipcRenderer.on('orchestrator:stream-progress', (event, data) => callback(data));
    },
    removeStreamProgressListener: (callback) => {
      ipcRenderer.removeListener('orchestrator:stream-progress', callback);
    },
  },
});

console.log('✅ Preload API exposed to renderer');
