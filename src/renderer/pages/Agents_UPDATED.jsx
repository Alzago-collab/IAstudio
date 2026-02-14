import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Button, Card, Badge } from '@components/ui';
import AgentWizard from '@components/AgentWizard';
import AgentTest from '@components/AgentTest';

export default function Agents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWizard, setShowWizard] = useState(false);
  const [testingAgent, setTestingAgent] = useState(null);
  const [editingAgent, setEditingAgent] = useState(null);

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    setLoading(true);
    try {
      const result = await window.electron.db.getAll('agents', {});
      setAgents(result || []);
    } catch (error) {
      console.error('Failed to load agents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAgent = async (agentData) => {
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
      await loadAgents();
      
      console.log('✅ Agent created successfully');
    } catch (error) {
      console.error('Failed to create agent:', error);
      alert('Erreur lors de la création de l\'agent');
    }
  };

  const handleUpdateAgent = async (agentData) => {
    try {
      const updates = {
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
        updated_at: new Date().toISOString(),
      };

      await window.electron.db.update('agents', editingAgent.id, updates);
      await loadAgents();
      setEditingAgent(null);
      
      console.log('✅ Agent updated successfully');
    } catch (error) {
      console.error('Failed to update agent:', error);
      alert('Erreur lors de la modification de l\'agent');
    }
  };

  const handleDeleteAgent = async (agentId) => {
    if (!confirm('Supprimer cet agent ?')) return;

    try {
      await window.electron.db.delete('agents', agentId);
      await loadAgents();
    } catch (error) {
      console.error('Failed to delete agent:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return { variant: 'success', icon: '🟢', label: 'Actif' };
      case 'busy':
        return { variant: 'warning', icon: '🟡', label: 'Occupé' };
      case 'idle':
      default:
        return { variant: 'secondary', icon: '⚪', label: 'Inactif' };
    }
  };

  const getModeIcon = (mode) => {
    switch (mode) {
      case 'solo':
        return '🎯';
      case 'team':
        return '👥';
      case 'assistant':
        return '🤝';
      default:
        return '🤖';
    }
  };

  const prepareAgentForEdit = (agent) => {
    return {
      name: agent.name,
      role: agent.role,
      description: agent.description,
      modelName: agent.model_name,
      modelSize: agent.model_size,
      temperature: agent.temperature,
      max_tokens: agent.max_tokens,
      systemPrompt: agent.system_prompt,
      permissions: JSON.parse(agent.permissions || '{}'),
      mode: agent.mode,
    };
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
            Mes Agents
          </h1>
          <p className="text-text-secondary mt-1">
            {agents.length} agent{agents.length > 1 ? 's' : ''} créé{agents.length > 1 ? 's' : ''}
          </p>
        </div>
        <Button
          onClick={() => setShowWizard(true)}
          variant="primary"
        >
          <span className="mr-2">➕</span>
          Créer un agent
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="text-6xl mb-4">⏳</div>
            <p className="text-text-secondary">Chargement des agents...</p>
          </div>
        </div>
      ) : agents.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🤖</div>
          <p className="text-lg text-text-primary mb-2">Aucun agent créé</p>
          <p className="text-sm text-text-secondary mb-6">
            Créez votre premier agent pour commencer
          </p>
          <Button
            onClick={() => setShowWizard(true)}
            variant="primary"
          >
            <span className="mr-2">➕</span>
            Créer mon premier agent
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent) => {
            const statusBadge = getStatusBadge(agent.status);
            const permissions = JSON.parse(agent.permissions || '{}');

            return (
              <Card key={agent.id} className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="text-4xl">
                      {getModeIcon(agent.mode)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-text-primary truncate">
                        {agent.name}
                      </h3>
                      <p className="text-sm text-text-secondary truncate">
                        {agent.role}
                      </p>
                    </div>
                  </div>
                  <Badge variant={statusBadge.variant}>
                    {statusBadge.icon} {statusBadge.label}
                  </Badge>
                </div>

                <p className="text-text-secondary text-sm line-clamp-2">
                  {agent.description}
                </p>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-text-secondary">Modèle</span>
                    <span className="text-text-primary font-medium">
                      {agent.model_name}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-text-secondary">Temperature</span>
                    <span className="text-text-primary font-medium">
                      {agent.temperature}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-text-secondary">Max Tokens</span>
                    <span className="text-text-primary font-medium">
                      {agent.max_tokens}
                    </span>
                  </div>
                </div>

                {/* Permissions */}
                <div className="flex gap-2 flex-wrap">
                  {permissions.fileAccess && (
                    <Badge variant="info">📁 Files</Badge>
                  )}
                  {permissions.networkAccess && (
                    <Badge variant="info">🌐 Network</Badge>
                  )}
                  {permissions.databaseAccess && (
                    <Badge variant="info">🗄️ DB</Badge>
                  )}
                </div>

                <div className="pt-4 border-t border-border flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    onClick={() => setTestingAgent(agent)}
                  >
                    ▶️ Tester
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingAgent(agent);
                      setShowWizard(true);
                    }}
                  >
                    ✏️
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDeleteAgent(agent.id)}
                  >
                    🗑️
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Wizard Modal (Create or Edit) */}
      {showWizard && (
        <AgentWizard
          isOpen={showWizard}
          onClose={() => {
            setShowWizard(false);
            setEditingAgent(null);
          }}
          onComplete={editingAgent ? handleUpdateAgent : handleCreateAgent}
          initialData={editingAgent ? prepareAgentForEdit(editingAgent) : null}
          mode={editingAgent ? 'edit' : 'create'}
        />
      )}

      {/* Test Modal */}
      {testingAgent && (
        <AgentTest
          agent={testingAgent}
          onClose={() => setTestingAgent(null)}
        />
      )}
    </motion.div>
  );
}
