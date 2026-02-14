import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Button, Card, Badge, Input } from '@components/ui';
import useToastStore from '@store/toastStore';

export default function Missions() {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filter, setFilter] = useState('all'); // all, running, completed, failed
  const toast = useToastStore();

  useEffect(() => {
    loadMissions();
    const interval = setInterval(loadMissions, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, []);

  const loadMissions = async () => {
    try {
      const result = await window.electron.db.getAll('missions', {});
      setMissions(result || []);
    } catch (error) {
      console.error('Failed to load missions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMission = async (missionId) => {
    if (!confirm('Supprimer cette mission ?')) return;

    try {
      await window.electron.db.delete('missions', missionId);
      await loadMissions();
      toast.success('Mission supprimée');
    } catch (error) {
      console.error('Failed to delete mission:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return { variant: 'success', label: 'Complété', icon: '✅' };
      case 'running':
        return { variant: 'warning', label: 'En cours', icon: '⏳' };
      case 'failed':
        return { variant: 'error', label: 'Échoué', icon: '❌' };
      case 'pending':
        return { variant: 'secondary', label: 'En attente', icon: '⏸️' };
      default:
        return { variant: 'secondary', label: status, icon: '❓' };
    }
  };

  const filteredMissions = missions.filter((m) => {
    if (filter === 'all') return true;
    return m.status === filter;
  });

  const stats = {
    total: missions.length,
    running: missions.filter((m) => m.status === 'running').length,
    completed: missions.filter((m) => m.status === 'completed').length,
    failed: missions.filter((m) => m.status === 'failed').length,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-text-primary mb-2">
            Missions
          </h1>
          <p className="text-text-secondary">
            Gérez les tâches de vos agents et équipes
          </p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          variant="primary"
        >
          <span className="mr-2">➕</span>
          Nouvelle mission
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">Total</p>
              <p className="text-2xl font-bold text-text-primary">
                {stats.total}
              </p>
            </div>
            <div className="text-3xl">🎯</div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">En cours</p>
              <p className="text-2xl font-bold text-warning">
                {stats.running}
              </p>
            </div>
            <div className="text-3xl">⏳</div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">Complétées</p>
              <p className="text-2xl font-bold text-success">
                {stats.completed}
              </p>
            </div>
            <div className="text-3xl">✅</div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">Échouées</p>
              <p className="text-2xl font-bold text-error">
                {stats.failed}
              </p>
            </div>
            <div className="text-3xl">❌</div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {[
          { value: 'all', label: 'Toutes' },
          { value: 'running', label: 'En cours' },
          { value: 'completed', label: 'Complétées' },
          { value: 'failed', label: 'Échouées' },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === f.value
                ? 'bg-primary text-white'
                : 'bg-surface-light text-text-secondary hover:text-text-primary'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Missions List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="text-6xl mb-4">⏳</div>
            <p className="text-text-secondary">Chargement des missions...</p>
          </div>
        </div>
      ) : filteredMissions.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🎯</div>
          <p className="text-lg text-text-primary mb-2">
            {filter === 'all'
              ? 'Aucune mission'
              : `Aucune mission ${
                  filter === 'running'
                    ? 'en cours'
                    : filter === 'completed'
                    ? 'complétée'
                    : 'échouée'
                }`}
          </p>
          <p className="text-sm text-text-secondary mb-6">
            Créez votre première mission pour commencer
          </p>
          <Button
            onClick={() => setShowCreateModal(true)}
            variant="primary"
          >
            <span className="mr-2">➕</span>
            Nouvelle mission
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredMissions.map((mission) => {
            const statusBadge = getStatusBadge(mission.status);
            const startedAt = mission.started_at
              ? new Date(mission.started_at).toLocaleString('fr-FR')
              : 'Non démarré';

            return (
              <Card key={mission.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-text-primary">
                        {mission.title || 'Mission sans titre'}
                      </h3>
                      <Badge variant={statusBadge.variant}>
                        {statusBadge.icon} {statusBadge.label}
                      </Badge>
                    </div>
                    <p className="text-text-secondary text-sm">
                      {mission.description || 'Aucune description'}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        alert('Voir détails (Phase 2)')
                      }
                    >
                      👁️
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDeleteMission(mission.id)}
                    >
                      🗑️
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-text-secondary">Agent/Équipe :</span>
                    <span className="text-text-primary font-medium ml-2">
                      {mission.agent_name || mission.team_name || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-secondary">Démarré :</span>
                    <span className="text-text-primary font-medium ml-2">
                      {startedAt}
                    </span>
                  </div>
                  {mission.duration && (
                    <div>
                      <span className="text-text-secondary">Durée :</span>
                      <span className="text-text-primary font-medium ml-2">
                        {mission.duration}s
                      </span>
                    </div>
                  )}
                </div>

                {mission.result && (
                  <div className="mt-4 p-4 rounded-lg bg-surface-light">
                    <p className="text-text-secondary text-sm mb-1">
                      Résultat :
                    </p>
                    <p className="text-text-primary text-sm whitespace-pre-wrap line-clamp-3">
                      {mission.result}
                    </p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Mission Modal - Phase 2 */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowCreateModal(false)}
          />
          <Card className="relative w-full max-w-md mx-4 p-6">
            <h3 className="text-xl font-bold text-text-primary mb-4">
              Nouvelle Mission
            </h3>
            <p className="text-text-secondary mb-4">
              La création de missions sera disponible dans la Phase 2.
            </p>
            <p className="text-text-secondary text-sm mb-6">
              Pour l'instant, testez vos agents directement depuis la page Agents
              avec le bouton "▶️ Tester".
            </p>
            <Button
              variant="primary"
              onClick={() => setShowCreateModal(false)}
              className="w-full"
            >
              Compris
            </Button>
          </Card>
        </div>
      )}
    </motion.div>
  );
}
