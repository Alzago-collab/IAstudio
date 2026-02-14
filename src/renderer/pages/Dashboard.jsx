import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Badge, ProgressBar } from '@components/ui';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    agents: 0,
    teams: 0,
    missions: { total: 0, completed: 0, running: 0, failed: 0 },
    models: { total: 0, hot: null, warm: 0 },
    system: { ramUsage: 0, ramTotal: 0, cpuCores: 0 },
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load agents count
      const agents = await window.electron.db.getAll('agents', {});
      
      // Load teams count
      const teams = await window.electron.db.getAll('teams', {});
      
      // Load missions stats
      const missions = await window.electron.db.getAll('missions', {});
      const missionStats = {
        total: missions.length,
        completed: missions.filter(m => m.status === 'completed').length,
        running: missions.filter(m => m.status === 'running').length,
        failed: missions.filter(m => m.status === 'failed').length,
      };
      
      // Load models info
      const modelsResult = await window.electron.ollama.listModels();
      const modelsList = modelsResult.models || [];
      const cacheStatuses = await window.electron.cache.getAllStatuses();
      
      let hotModel = null;
      let warmCount = 0;
      
      if (cacheStatuses) {
        Object.entries(cacheStatuses).forEach(([name, status]) => {
          if (status === 'hot') hotModel = name;
          if (status === 'warm') warmCount++;
        });
      }
      
      // Load system info
      const systemInfo = await window.electron.getSystemInfo();
      
      setStats({
        agents: agents.length,
        teams: teams.length,
        missions: missionStats,
        models: {
          total: modelsList.length,
          hot: hotModel,
          warm: warmCount,
        },
        system: {
          ramUsage: systemInfo.ram.used,
          ramTotal: systemInfo.ram.total,
          cpuCores: systemInfo.cpu.cores,
        },
      });
      
      // Recent activity (last 5 missions)
      const recent = missions
        .sort((a, b) => new Date(b.started_at || 0) - new Date(a.started_at || 0))
        .slice(0, 5);
      setRecentActivity(recent);
      
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSuccessRate = () => {
    if (stats.missions.total === 0) return 0;
    return Math.round((stats.missions.completed / stats.missions.total) * 100);
  };

  const getRAMPercentage = () => {
    if (stats.system.ramTotal === 0) return 0;
    return Math.round((stats.system.ramUsage / stats.system.ramTotal) * 100);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return { variant: 'success', label: 'Complété', icon: '✅' };
      case 'running':
        return { variant: 'warning', label: 'En cours', icon: '⏳' };
      case 'failed':
        return { variant: 'error', label: 'Échoué', icon: '❌' };
      default:
        return { variant: 'secondary', label: 'En attente', icon: '⏸️' };
    }
  };

  const quickActions = [
    {
      icon: '🤖',
      label: 'Créer un agent',
      description: 'Nouveau membre d\'équipe',
      color: 'primary',
      action: () => navigate('/agents'),
    },
    {
      icon: '👥',
      label: 'Créer une équipe',
      description: 'Organiser vos agents',
      color: 'secondary',
      action: () => navigate('/teams'),
    },
    {
      icon: '📦',
      label: 'Installer un modèle',
      description: 'Ajouter des capacités',
      color: 'accent',
      action: () => navigate('/models'),
    },
    {
      icon: '📊',
      label: 'Voir Analytics',
      description: 'Performance détaillée',
      color: 'info',
      action: () => navigate('/analytics'),
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-6xl mb-4">⏳</div>
          <p className="text-text-secondary">Chargement du dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-text-primary mb-2">
          Dashboard
        </h1>
        <p className="text-text-secondary">
          Vue d'ensemble de votre environnement IA
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Agents */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-4xl">🤖</span>
            <Badge variant="primary">{stats.agents}</Badge>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">
              {stats.agents}
            </p>
            <p className="text-sm text-text-secondary">Agents créés</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() => navigate('/agents')}
          >
            Gérer →
          </Button>
        </Card>

        {/* Teams */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-4xl">👥</span>
            <Badge variant="secondary">{stats.teams}</Badge>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">
              {stats.teams}
            </p>
            <p className="text-sm text-text-secondary">Équipes actives</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() => navigate('/teams')}
          >
            Gérer →
          </Button>
        </Card>

        {/* Missions */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-4xl">🎯</span>
            <Badge variant="success">{getSuccessRate()}%</Badge>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">
              {stats.missions.completed}/{stats.missions.total}
            </p>
            <p className="text-sm text-text-secondary">
              Missions complétées
            </p>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="text-warning">⏳ {stats.missions.running}</span>
            <span className="text-error">❌ {stats.missions.failed}</span>
          </div>
        </Card>

        {/* Models */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-4xl">🧠</span>
            <Badge variant="accent">{stats.models.total}</Badge>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">
              {stats.models.total}
            </p>
            <p className="text-sm text-text-secondary">Modèles installés</p>
          </div>
          <div className="flex gap-2 text-xs">
            {stats.models.hot && (
              <Badge variant="error">🔥 HOT</Badge>
            )}
            {stats.models.warm > 0 && (
              <Badge variant="warning">🟡 {stats.models.warm} WARM</Badge>
            )}
          </div>
        </Card>
      </div>

      {/* System Health */}
      <Card>
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          Santé du Système
        </h3>
        <div className="space-y-4">
          {/* RAM */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-text-secondary">
                Utilisation RAM
              </span>
              <span className="text-sm text-text-primary font-medium">
                {stats.system.ramUsage.toFixed(1)} / {stats.system.ramTotal.toFixed(1)} GB
                ({getRAMPercentage()}%)
              </span>
            </div>
            <ProgressBar
              value={getRAMPercentage()}
              showLabel={false}
              className={
                getRAMPercentage() > 90
                  ? 'bg-error'
                  : getRAMPercentage() > 70
                  ? 'bg-warning'
                  : 'bg-success'
              }
            />
          </div>

          {/* CPU */}
          <div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-secondary">CPU</span>
              <span className="text-sm text-text-primary font-medium">
                {stats.system.cpuCores} cores
              </span>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() => navigate('/system-info')}
          >
            Voir détails →
          </Button>
        </div>
      </Card>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          Actions Rapides
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <motion.button
              key={index}
              onClick={action.action}
              className="p-4 rounded-lg border border-border hover:border-primary bg-surface hover:bg-surface-light transition-all text-left"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="text-4xl mb-2">{action.icon}</div>
              <p className="text-text-primary font-medium mb-1">
                {action.label}
              </p>
              <p className="text-text-secondary text-sm">
                {action.description}
              </p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      {recentActivity.length > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary">
              Activité Récente
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/analytics')}
            >
              Tout voir →
            </Button>
          </div>

          <div className="space-y-3">
            {recentActivity.map((mission) => {
              const badge = getStatusBadge(mission.status);
              return (
                <div
                  key={mission.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-surface-light"
                >
                  <div className="flex-1">
                    <p className="text-text-primary font-medium">
                      {mission.title || 'Mission sans titre'}
                    </p>
                    <p className="text-text-secondary text-sm">
                      {mission.description || 'Aucune description'}
                    </p>
                  </div>
                  <Badge variant={badge.variant}>
                    {badge.icon} {badge.label}
                  </Badge>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Welcome Message (if no activity) */}
      {stats.agents === 0 && stats.teams === 0 && (
        <Card className="text-center py-12">
          <div className="text-6xl mb-4">👋</div>
          <h3 className="text-2xl font-bold text-text-primary mb-2">
            Bienvenue sur IAstudio !
          </h3>
          <p className="text-text-secondary mb-6 max-w-md mx-auto">
            Commencez par créer votre premier agent IA pour automatiser vos tâches
          </p>
          <div className="flex gap-3 justify-center">
            <Button
              variant="primary"
              onClick={() => navigate('/agents')}
            >
              🤖 Créer un agent
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate('/tutorial')}
            >
              📚 Voir le tutoriel
            </Button>
          </div>
        </Card>
      )}
    </motion.div>
  );
}
