import { create } from 'zustand';

const useTeamsStore = create((set, get) => ({
  teams: [],
  loading: false,
  error: null,

  // Fetch all teams
  fetchTeams: async () => {
    set({ loading: true, error: null });
    try {
      const teams = await window.electron.db.getAll('teams', {});
      set({ teams, loading: false });
    } catch (error) {
      console.error('Failed to fetch teams:', error);
      set({ error: error.message, loading: false });
    }
  },

  // Create new team
  createTeam: async (teamData) => {
    try {
      const team = {
        id: `team_${Date.now()}`,
        name: teamData.name,
        description: teamData.description || '',
        workflow_type: teamData.workflowType || 'sequential',
        workflow_config: JSON.stringify(teamData.workflowConfig || {}),
        created_at: Date.now(),
        updated_at: Date.now(),
        stats: JSON.stringify({
          agents_count: teamData.agents?.length || 0,
          missions_count: 0,
          success_rate: 0,
        }),
      };

      await window.electron.db.insert('teams', team);
      await get().fetchTeams(); // Refresh list
      return { success: true, teamId: team.id };
    } catch (error) {
      console.error('Failed to create team:', error);
      return { success: false, error: error.message };
    }
  },

  // Update team
  updateTeam: async (teamId, updates) => {
    try {
      const updateData = {
        ...updates,
        updated_at: Date.now(),
      };

      if (updates.workflowConfig) {
        updateData.workflow_config = JSON.stringify(updates.workflowConfig);
      }

      if (updates.stats) {
        updateData.stats = JSON.stringify(updates.stats);
      }

      await window.electron.db.update('teams', teamId, updateData);
      await get().fetchTeams(); // Refresh list
      return { success: true };
    } catch (error) {
      console.error('Failed to update team:', error);
      return { success: false, error: error.message };
    }
  },

  // Delete team
  deleteTeam: async (teamId) => {
    try {
      await window.electron.db.delete('teams', teamId);
      await get().fetchTeams(); // Refresh list
      return { success: true };
    } catch (error) {
      console.error('Failed to delete team:', error);
      return { success: false, error: error.message };
    }
  },

  // Get team by ID
  getTeamById: (teamId) => {
    const { teams } = get();
    return teams.find((t) => t.id === teamId);
  },

  // Get teams by workflow type
  getTeamsByWorkflow: (workflowType) => {
    const { teams } = get();
    return teams.filter((t) => t.workflow_type === workflowType);
  },

  // Get stats
  getStats: () => {
    const { teams } = get();
    const allStats = teams.map((t) => JSON.parse(t.stats || '{}'));

    return {
      total: teams.length,
      totalMissions: allStats.reduce((sum, s) => sum + (s.missions_count || 0), 0),
      avgSuccessRate: teams.length > 0
        ? Math.round(
            allStats.reduce((sum, s) => sum + (s.success_rate || 0), 0) / teams.length
          )
        : 0,
      byWorkflow: {
        sequential: teams.filter((t) => t.workflow_type === 'sequential').length,
        parallel: teams.filter((t) => t.workflow_type === 'parallel').length,
        hierarchical: teams.filter((t) => t.workflow_type === 'hierarchical').length,
        custom: teams.filter((t) => t.workflow_type === 'custom').length,
      },
    };
  },
}));

export default useTeamsStore;
