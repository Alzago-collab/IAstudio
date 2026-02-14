import { create } from 'zustand';

const useAgentsStore = create((set, get) => ({
  agents: [],
  loading: false,
  error: null,

  // Fetch all agents
  fetchAgents: async () => {
    set({ loading: true, error: null });
    try {
      const agents = await window.electron.db.getAll('agents', {});
      set({ agents, loading: false });
    } catch (error) {
      console.error('Failed to fetch agents:', error);
      set({ error: error.message, loading: false });
    }
  },

  // Create new agent
  createAgent: async (agentData) => {
    try {
      const agent = {
        name: agentData.name,
        role: agentData.role,
        description: agentData.description,
        model_name: agentData.modelName,
        model_size: agentData.modelSize,
        temperature: agentData.temperature,
        max_tokens: agentData.maxTokens,
        system_prompt: agentData.systemPrompt || '',
        permissions: JSON.stringify(agentData.permissions),
        mode: agentData.mode,
        status: 'idle',
        created_at: new Date().toISOString(),
        last_active: null,
      };

      await window.electron.db.insert('agents', agent);
      await get().fetchAgents(); // Refresh list
      return { success: true };
    } catch (error) {
      console.error('Failed to create agent:', error);
      return { success: false, error: error.message };
    }
  },

  // Update agent
  updateAgent: async (agentId, updates) => {
    try {
      const updateData = {
        ...updates,
        updated_at: new Date().toISOString(),
      };

      if (updates.permissions) {
        updateData.permissions = JSON.stringify(updates.permissions);
      }

      await window.electron.db.update('agents', agentId, updateData);
      await get().fetchAgents(); // Refresh list
      return { success: true };
    } catch (error) {
      console.error('Failed to update agent:', error);
      return { success: false, error: error.message };
    }
  },

  // Delete agent
  deleteAgent: async (agentId) => {
    try {
      await window.electron.db.delete('agents', agentId);
      await get().fetchAgents(); // Refresh list
      return { success: true };
    } catch (error) {
      console.error('Failed to delete agent:', error);
      return { success: false, error: error.message };
    }
  },

  // Get agent by ID
  getAgentById: (agentId) => {
    const { agents } = get();
    return agents.find((a) => a.id === agentId);
  },

  // Get agents by status
  getAgentsByStatus: (status) => {
    const { agents } = get();
    return agents.filter((a) => a.status === status);
  },

  // Get agents by mode
  getAgentsByMode: (mode) => {
    const { agents } = get();
    return agents.filter((a) => a.mode === mode);
  },

  // Update agent status
  updateAgentStatus: async (agentId, status) => {
    try {
      await window.electron.db.update('agents', agentId, {
        status,
        last_active: status === 'active' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      });
      await get().fetchAgents(); // Refresh list
      return { success: true };
    } catch (error) {
      console.error('Failed to update agent status:', error);
      return { success: false, error: error.message };
    }
  },

  // Get stats
  getStats: () => {
    const { agents } = get();
    return {
      total: agents.length,
      active: agents.filter((a) => a.status === 'active').length,
      idle: agents.filter((a) => a.status === 'idle').length,
      busy: agents.filter((a) => a.status === 'busy').length,
      byMode: {
        solo: agents.filter((a) => a.mode === 'solo').length,
        team: agents.filter((a) => a.mode === 'team').length,
        assistant: agents.filter((a) => a.mode === 'assistant').length,
      },
    };
  },
}));

export default useAgentsStore;
