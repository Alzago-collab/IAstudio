import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Card, Badge } from '@components/ui';

export default function Analytics() {
  const [period, setPeriod] = useState('7d'); // 7d, 30d, 3m, all
  const [stats, setStats] = useState({
    missions: { total: 0, completed: 0, failed: 0, running: 0 },
    agents: { total: 0, active: 0, avgPerformance: 0 },
    teams: { total: 0, avgSuccessRate: 0 },
    performance: {
      avgDuration: 0,
      totalTime: 0,
      successRate: 0,
    },
    timeline: [], // Pour graphiques futurs
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [period]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      // Fetch missions
      const missions = await window.electron.db.getAll('missions', {});
      
      // Fetch agents
      const agents = await window.electron.db.getAll('agents', {});
      
      // Fetch teams
      const teams = await window.electron.db.getAll('teams', {});

      // Calculate mission stats
      const missionStats = {
        total: missions.length,
        completed: missions.filter((m) => m.status === 'completed').length,
        failed: missions.filter((m) => m.status === 'failed').length,
        running: missions.filter((m) => m.status === 'running').length,
      };

      // Calculate agent stats
      const agentStats = {
        total: agents.length,
        active: agents.filter((a) => a.status === 'active').length,
        avgPerformance: agents.length > 0 ? 75 : 0, // Mock for now
      };

      // Calculate team stats
      const teamStats = {
        total: teams.length,
        avgSuccessRate: teams.length > 0 ? 85 : 0, // Mock for now
      };

      // Calculate performance
      const completedMissions = missions.filter((m) => m.status === 'completed');
      const avgDuration = completedMissions.length > 0
        ? completedMissions.reduce((sum, m) => sum + (m.duration || 0), 0) / completedMissions.length
        : 0;
      
      const totalTime = missions.reduce((sum, m) => sum + (m.duration || 0), 0);
      const successRate = missions.length > 0
        ? Math.round((missionStats.completed / missions.length) * 100)
        : 0;

      setStats({
        missions: missionStats,
        agents: agentStats,
        teams: teamStats,
        performance: {
          avgDuration: Math.round(avgDuration),
          totalTime: Math.round(totalTime),
          successRate,
        },
        timeline: [], // TODO: Implement timeline data
      });
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const periods = [
    { value: '7d', label: '7 jours' },
    { value: '30d', label: '30 jours' },
    { value: '3m', label: '3 mois' },
    { value: 'all', label: 'Tout' },
  ];

  const formatDuration = (seconds) => {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
    return `${Math.round(seconds / 3600)}h`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-6xl mb-4">📊</div>
          <p className="text-text-secondary">Chargement des analytics...</p>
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-text-primary mb-2">
            Analytics
          </h1>
          <p className="text-text-secondary">
            Performance et statistiques de votre environnement IA
          </p>
        </div>

        {/* Period Selector */}
        <div className="flex gap-2">
          {periods.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                period === p.value
                  ? 'bg-primary text-white'
                  : 'bg-surface-light text-text-secondary hover:text-text-primary'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Missions */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-4xl">🎯</span>
            <Badge variant="primary">{stats.missions.total}</Badge>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">
              {stats.missions.total}
            </p>
            <p className="text-sm text-text-secondary">Missions totales</p>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="text-success">✅ {stats.missions.completed}</span>
            <span className="text-error">❌ {stats.missions.failed}</span>
            <span className="text-warning">⏳ {stats.missions.running}</span>
          </div>
        </Card>

        {/* Success Rate */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-4xl">📈</span>
            <Badge variant="success">{stats.performance.successRate}%</Badge>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">
              {stats.performance.successRate}%
            </p>
            <p className="text-sm text-text-secondary">Taux de succès</p>
          </div>
        </Card>

        {/* Avg Duration */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-4xl">⏱️</span>
            <Badge variant="info">
              {formatDuration(stats.performance.avgDuration)}
            </Badge>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">
              {formatDuration(stats.performance.avgDuration)}
            </p>
            <p className="text-sm text-text-secondary">Durée moyenne</p>
          </div>
        </Card>

        {/* Total Time */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-4xl">⏰</span>
            <Badge variant="accent">
              {formatDuration(stats.performance.totalTime)}
            </Badge>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">
              {formatDuration(stats.performance.totalTime)}
            </p>
            <p className="text-sm text-text-secondary">Temps total</p>
          </div>
        </Card>
      </div>

      {/* Agents & Teams Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold text-text-primary mb-4">
            Performance Agents
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-text-secondary">Total agents</span>
              <span className="text-text-primary font-medium">
                {stats.agents.total}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-text-secondary">Agents actifs</span>
              <span className="text-text-primary font-medium">
                {stats.agents.active}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-text-secondary">Performance moyenne</span>
              <Badge variant="success">{stats.agents.avgPerformance}%</Badge>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-text-primary mb-4">
            Performance Équipes
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-text-secondary">Total équipes</span>
              <span className="text-text-primary font-medium">
                {stats.teams.total}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-text-secondary">Taux succès moyen</span>
              <Badge variant="success">{stats.teams.avgSuccessRate}%</Badge>
            </div>
          </div>
        </Card>
      </div>

      {/* Coming Soon Section */}
      <Card className="text-center py-12">
        <div className="text-6xl mb-4">📊</div>
        <h3 className="text-2xl font-bold text-text-primary mb-2">
          Graphiques Avancés - À Venir
        </h3>
        <p className="text-text-secondary mb-6 max-w-md mx-auto">
          Phase 4 inclura des graphiques interactifs détaillés avec Recharts
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
          <div className="p-4 rounded-lg bg-surface-light">
            <div className="text-3xl mb-2">📈</div>
            <p className="font-medium text-text-primary mb-1">
              Timeline
            </p>
            <p className="text-sm text-text-secondary">
              Activité quotidienne
            </p>
          </div>
          <div className="p-4 rounded-lg bg-surface-light">
            <div className="text-3xl mb-2">📊</div>
            <p className="font-medium text-text-primary mb-1">
              Heatmap
            </p>
            <p className="text-sm text-text-secondary">
              Activité par heure/jour
            </p>
          </div>
          <div className="p-4 rounded-lg bg-surface-light">
            <div className="text-3xl mb-2">🥧</div>
            <p className="font-medium text-text-primary mb-1">
              Distribution
            </p>
            <p className="text-sm text-text-secondary">
              Par agent/équipe
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
