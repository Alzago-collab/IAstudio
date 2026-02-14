import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Button, Card, Badge } from '@components/ui';
import TeamWizard from '@components/TeamWizard';

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWizard, setShowWizard] = useState(false);

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    setLoading(true);
    try {
      const result = await window.electron.db.getAll('teams', {});
      setTeams(result || []);
    } catch (error) {
      console.error('Failed to load teams:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = async (teamData) => {
    try {
      // Préparer les données pour la DB
      const team = {
        name: teamData.name,
        description: teamData.description,
        workflow_type: teamData.workflowType,
        agent_ids: JSON.stringify(teamData.selectedAgents),
        status: 'idle',
        stats: JSON.stringify({
          agents_count: teamData.selectedAgents.length,
          missions_count: 0,
          success_rate: 0,
        }),
        created_at: new Date().toISOString(),
        last_active: null,
      };

      await window.electron.db.insert('teams', team);
      
      // Recharger la liste
      await loadTeams();
      
      console.log('✅ Team created successfully');
    } catch (error) {
      console.error('Failed to create team:', error);
      alert('Erreur lors de la création de l\'équipe');
    }
  };

  const getWorkflowIcon = (type) => {
    switch (type) {
      case 'sequential':
        return '➡️';
      case 'parallel':
        return '⚡';
      case 'hierarchical':
        return '🏛️';
      default:
        return '🔄';
    }
  };

  const getWorkflowLabel = (type) => {
    switch (type) {
      case 'sequential':
        return 'Séquentiel';
      case 'parallel':
        return 'Parallèle';
      case 'hierarchical':
        return 'Hiérarchique';
      default:
        return 'Personnalisé';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">
            Mes Équipes
          </h1>
          <p className="text-text-secondary mt-1">
            {teams.length} équipe{teams.length > 1 ? 's' : ''} créée{teams.length > 1 ? 's' : ''}
          </p>
        </div>
        <Button
          onClick={() => setShowWizard(true)}
          variant="primary"
        >
          <span className="mr-2">➕</span>
          Créer une équipe
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="text-6xl mb-4">⏳</div>
            <p className="text-text-secondary">Chargement des équipes...</p>
          </div>
        </div>
      ) : teams.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">👥</div>
          <p className="text-lg text-text-primary mb-2">Aucune équipe créée</p>
          <p className="text-sm text-text-secondary mb-6">
            Les équipes permettent à vos agents de collaborer sur des missions complexes
          </p>
          <Button
            onClick={() => setShowWizard(true)}
            variant="primary"
          >
            <span className="mr-2">➕</span>
            Créer ma première équipe
          </Button>

          {/* Coming Soon Features */}
          <div className="mt-12 max-w-2xl mx-auto">
            <h3 className="text-xl font-semibold text-text-primary mb-6">
              À venir dans Phase 2 🚀
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="text-center p-6">
                <div className="text-4xl mb-3">➡️</div>
                <p className="font-medium text-text-primary mb-2">
                  Workflow Séquentiel
                </p>
                <p className="text-sm text-text-secondary">
                  Les agents travaillent l'un après l'autre
                </p>
              </Card>
              <Card className="text-center p-6">
                <div className="text-4xl mb-3">⚡</div>
                <p className="font-medium text-text-primary mb-2">
                  Workflow Parallèle
                </p>
                <p className="text-sm text-text-secondary">
                  Tous les agents démarrent en même temps
                </p>
              </Card>
              <Card className="text-center p-6">
                <div className="text-4xl mb-3">🏛️</div>
                <p className="font-medium text-text-primary mb-2">
                  Workflow Hiérarchique
                </p>
                <p className="text-sm text-text-secondary">
                  Un coordinateur distribue aux spécialistes
                </p>
              </Card>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((team) => {
            const stats = team.stats ? JSON.parse(team.stats) : {};
            return (
              <Card key={team.id} className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-text-primary">
                      {team.name}
                    </h3>
                    <p className="text-sm text-text-secondary mt-1">
                      {team.description || 'Aucune description'}
                    </p>
                  </div>
                  <Badge variant="secondary">
                    {getWorkflowIcon(team.workflow_type)}{' '}
                    {getWorkflowLabel(team.workflow_type)}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-text-secondary">Agents</span>
                    <span className="text-text-primary font-medium">
                      {stats.agents_count || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-text-secondary">Missions</span>
                    <span className="text-text-primary font-medium">
                      {stats.missions_count || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-text-secondary">Taux succès</span>
                    <span className="text-text-primary font-medium">
                      {stats.success_rate || 0}%
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-border flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    onClick={() => alert('Configurer équipe (Phase 2)')}
                  >
                    ⚙️ Configurer
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => alert('Voir détails (Phase 2)')}
                  >
                    👁️
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => alert('Archiver (Phase 2)')}
                  >
                    🗑️
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Team Wizard Modal */}
      <TeamWizard
        isOpen={showWizard}
        onClose={() => setShowWizard(false)}
        onComplete={handleCreateTeam}
      />
    </motion.div>
  );
}
