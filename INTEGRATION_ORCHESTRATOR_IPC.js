// ============================================================================
// INTEGRATION ORCHESTRATOR - À ajouter dans src/main/index.js
// ============================================================================

const Orchestrator = require('../system/Orchestrator');
const orchestrator = new Orchestrator();

// ============================================================================
// IPC HANDLERS - ORCHESTRATOR
// ============================================================================

// Execute task with an agent
ipcMain.handle('orchestrator:execute-task', async (event, agentId, prompt, options = {}) => {
  try {
    console.log(`[IPC] orchestrator:execute-task - agentId: ${agentId}`);
    
    // Fetch agent from database
    const agent = await new Promise((resolve, reject) => {
      const stmt = dbManager.getDb().prepare('SELECT * FROM agents WHERE id = ?');
      const result = stmt.get(agentId);
      if (!result) {
        reject(new Error('Agent not found'));
      } else {
        // Parse JSON fields
        result.permissions = JSON.parse(result.permissions || '{}');
        resolve(result);
      }
    });

    // Handle streaming with IPC events
    if (options.stream) {
      const modifiedOptions = {
        ...options,
        onProgress: (data) => {
          event.sender.send('orchestrator:stream-progress', {
            agentId,
            ...data,
          });
        },
      };
      
      const result = await orchestrator.executeTask(agent, prompt, modifiedOptions);
      return result;
    }

    // Non-streaming execution
    return await orchestrator.executeTask(agent, prompt, options);
  } catch (error) {
    console.error('[IPC] orchestrator:execute-task error:', error);
    throw error;
  }
});

// Get orchestrator stats
ipcMain.handle('orchestrator:get-stats', async () => {
  try {
    console.log('[IPC] orchestrator:get-stats');
    return orchestrator.getStats();
  } catch (error) {
    console.error('[IPC] orchestrator:get-stats error:', error);
    throw error;
  }
});

// Get task history
ipcMain.handle('orchestrator:get-history', async (event, limit = 50) => {
  try {
    console.log(`[IPC] orchestrator:get-history - limit: ${limit}`);
    return orchestrator.getTaskHistory(limit);
  } catch (error) {
    console.error('[IPC] orchestrator:get-history error:', error);
    throw error;
  }
});

// Clear task history
ipcMain.handle('orchestrator:clear-history', async () => {
  try {
    console.log('[IPC] orchestrator:clear-history');
    orchestrator.clearHistory();
    return { success: true };
  } catch (error) {
    console.error('[IPC] orchestrator:clear-history error:', error);
    throw error;
  }
});

// Get agent status
ipcMain.handle('orchestrator:get-agent-status', async (event, agentId) => {
  try {
    console.log(`[IPC] orchestrator:get-agent-status - agentId: ${agentId}`);
    return orchestrator.getAgentStatus(agentId);
  } catch (error) {
    console.error('[IPC] orchestrator:get-agent-status error:', error);
    throw error;
  }
});

// Get all active agents
ipcMain.handle('orchestrator:get-active-agents', async () => {
  try {
    console.log('[IPC] orchestrator:get-active-agents');
    return orchestrator.getActiveAgents();
  } catch (error) {
    console.error('[IPC] orchestrator:get-active-agents error:', error);
    throw error;
  }
});

console.log('✅ Orchestrator IPC handlers registered');
