const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
  // System
  getAppPath: () => ipcRenderer.invoke('get-app-path'),
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  
  // ModelCache
  cache: {
    setHot: (modelName) => ipcRenderer.invoke('cache:set-hot', modelName),
    addToWarm: (modelName) => ipcRenderer.invoke('cache:add-to-warm', modelName),
    getStatus: (modelName) => ipcRenderer.invoke('cache:get-status', modelName),
    getAllStatuses: () => ipcRenderer.invoke('cache:get-all-statuses'),
    getStats: () => ipcRenderer.invoke('cache:get-stats'),
    setConfig: (config) => ipcRenderer.invoke('cache:set-config', config),
    evictLRU: () => ipcRenderer.invoke('cache:evict-lru'),
  },
  
  // Ollama
  ollama: {
    ping: () => ipcRenderer.invoke('ollama:ping'),
    startServer: () => ipcRenderer.invoke('ollama:start-server'),
    listModels: () => ipcRenderer.invoke('ollama:list-models'),
    pullModel: (name, onProgress) => {
      return new Promise((resolve, reject) => {
        // Écouter les événements de progression
        const progressHandler = (_, data) => {
          if (data.modelName === name && onProgress) {
            onProgress(data);
          }
        };
        ipcRenderer.on('ollama:pull-progress', progressHandler);
        
        // Appeler l'IPC
        ipcRenderer.invoke('ollama:pull-model', name)
          .then(result => {
            ipcRenderer.removeListener('ollama:pull-progress', progressHandler);
            resolve(result);
          })
          .catch(error => {
            ipcRenderer.removeListener('ollama:pull-progress', progressHandler);
            reject(error);
          });
      });
    },
    deleteModel: (name) => ipcRenderer.invoke('ollama:delete-model', name),
    generate: (model, prompt, options) => ipcRenderer.invoke('ollama:generate', { model, prompt, options }),
    loadModel: (name) => ipcRenderer.invoke('ollama:load-model', name),
  },
  
  // Database
  db: {
    query: (sql, params) => ipcRenderer.invoke('db:query', { sql, params }),
    insert: (table, data) => ipcRenderer.invoke('db:insert', { table, data }),
    update: (table, id, data) => ipcRenderer.invoke('db:update', { table, id, data }),
    delete: (table, id) => ipcRenderer.invoke('db:delete', { table, id }),
    get: (table, id) => ipcRenderer.invoke('db:get', { table, id }),
    getAll: (table, filter) => ipcRenderer.invoke('db:get-all', { table, filter }),
  },
  
  // Orchestrator
  orchestrator: {
    executeTask: (agentId, prompt, options) => {
      return new Promise((resolve, reject) => {
        if (options?.stream && options?.onProgress) {
          // Mode streaming
          const progressHandler = (_, data) => {
            if (data.agentId === agentId) {
              options.onProgress(data);
            }
          };
          ipcRenderer.on('orchestrator:stream', progressHandler);
          
          ipcRenderer.invoke('orchestrator:execute-task', { agentId, prompt, options })
            .then(result => {
              ipcRenderer.removeListener('orchestrator:stream', progressHandler);
              resolve(result);
            })
            .catch(error => {
              ipcRenderer.removeListener('orchestrator:stream', progressHandler);
              reject(error);
            });
        } else {
          // Mode normal
          ipcRenderer.invoke('orchestrator:execute-task', { agentId, prompt, options })
            .then(resolve)
            .catch(reject);
        }
      });
    },
    executeSequential: (teamId, missionData) => {
      return ipcRenderer.invoke('orchestrator:execute-sequential', { teamId, missionData });
    },
    getAgentStatus: (agentId) => {
      return ipcRenderer.invoke('orchestrator:get-agent-status', agentId);
    },
    stopAll: () => {
      return ipcRenderer.invoke('orchestrator:stop-all');
    },
    onProgress: (callback) => {
      ipcRenderer.on('orchestrator:progress', (_, data) => callback(data));
    },
  },
  
  // WebSocket events
  ws: {
    on: (event, callback) => {
      ipcRenderer.on(`ws:${event}`, (_, data) => callback(data));
    },
    emit: (event, data) => ipcRenderer.invoke('ws:emit', { event, data }),
  },
  
  // Events listeners
  on: {
    systemUpdate: (callback) => {
      ipcRenderer.on('system:update', (_, data) => callback(data));
    },
    modelUpdate: (callback) => {
      ipcRenderer.on('model:update', (_, data) => callback(data));
    },
    missionProgress: (callback) => {
      ipcRenderer.on('mission:progress', (_, data) => callback(data));
    },
  },
  
  // Remove listeners
  removeListener: (channel, callback) => {
    ipcRenderer.removeListener(channel, callback);
  },
});
