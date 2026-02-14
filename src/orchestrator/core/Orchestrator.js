/**
 * Orchestrator Engine - Moteur principal d'orchestration des agents
 * 
 * Gère l'exécution des tâches, la coordination des agents et les workflows
 */

import EventEmitter from 'events';

export class Orchestrator extends EventEmitter {
  constructor() {
    super();
    this.taskQueue = [];
    this.activeAgents = new Map(); // agentId -> { agent, task, status }
    this.results = new Map(); // taskId -> result
    this.isRunning = false;
  }

  /**
   * Execute une tâche simple avec un seul agent
   * @param {Object} task - La tâche à exécuter
   * @param {Object} agent - L'agent qui va exécuter la tâche
   * @param {Object} ollamaClient - Client Ollama pour l'exécution
   * @returns {Promise<Object>} Résultat de l'exécution
   */
  async executeTask(task, agent, ollamaClient) {
    const taskId = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      console.log(`🚀 [Orchestrator] Executing task ${taskId} with agent ${agent.name}`);
      
      // Marquer l'agent comme actif
      this.activeAgents.set(agent.id, {
        agent,
        task,
        status: 'running',
        startTime: Date.now(),
      });

      // Emit event de début
      this.emit('task:started', { taskId, agentId: agent.id, task });

      // Construire le prompt avec le contexte de l'agent
      const systemPrompt = agent.system_prompt || this.buildDefaultSystemPrompt(agent);
      const prompt = this.buildTaskPrompt(task, agent);

      // Appeler Ollama pour générer la réponse
      const startTime = Date.now();
      const response = await ollamaClient.generate(agent.model_name, prompt, {
        temperature: agent.temperature || 0.7,
        max_tokens: agent.max_tokens || 2000,
        system: systemPrompt,
      });

      const executionTime = Date.now() - startTime;

      // Résultat de l'exécution
      const result = {
        taskId,
        agentId: agent.id,
        agentName: agent.name,
        success: true,
        output: response,
        executionTime,
        timestamp: new Date().toISOString(),
      };

      // Stocker le résultat
      this.results.set(taskId, result);

      // Mettre à jour le statut de l'agent
      this.activeAgents.set(agent.id, {
        agent,
        task,
        status: 'completed',
        result,
      });

      // Emit event de succès
      this.emit('task:completed', result);

      console.log(`✅ [Orchestrator] Task ${taskId} completed in ${executionTime}ms`);

      return result;
    } catch (error) {
      console.error(`❌ [Orchestrator] Task ${taskId} failed:`, error);

      const errorResult = {
        taskId,
        agentId: agent.id,
        agentName: agent.name,
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
      };

      // Stocker l'erreur
      this.results.set(taskId, errorResult);

      // Mettre à jour le statut
      this.activeAgents.set(agent.id, {
        agent,
        task,
        status: 'failed',
        error: error.message,
      });

      // Emit event d'erreur
      this.emit('task:failed', errorResult);

      throw error;
    } finally {
      // Nettoyer après un délai
      setTimeout(() => {
        this.activeAgents.delete(agent.id);
      }, 5000);
    }
  }

  /**
   * Construit un prompt système par défaut basé sur le rôle de l'agent
   */
  buildDefaultSystemPrompt(agent) {
    return `You are ${agent.name}, a ${agent.role}.
${agent.description}

Your capabilities:
- File access: ${agent.permissions?.fileAccess ? 'Yes' : 'No'}
- Network access: ${agent.permissions?.networkAccess ? 'Yes' : 'No'}
- Database access: ${agent.permissions?.databaseAccess ? 'Yes' : 'No'}

Always be professional, concise, and helpful.`;
  }

  /**
   * Construit le prompt de la tâche
   */
  buildTaskPrompt(task, agent) {
    if (typeof task === 'string') {
      return task;
    }

    return `Task: ${task.title || 'Untitled Task'}

${task.description || task.prompt || ''}

${task.context ? `Context:\n${task.context}` : ''}

Please complete this task according to your role as a ${agent.role}.`;
  }

  /**
   * Execute un workflow séquentiel (agents travaillent l'un après l'autre)
   * @param {Array} agents - Liste des agents
   * @param {Object} mission - La mission à exécuter
   * @param {Object} ollamaClient - Client Ollama
   * @returns {Promise<Array>} Résultats de tous les agents
   */
  async executeSequential(agents, mission, ollamaClient) {
    console.log(`🔄 [Orchestrator] Starting sequential workflow with ${agents.length} agents`);
    
    let context = mission.description || mission.prompt;
    const results = [];

    for (let i = 0; i < agents.length; i++) {
      const agent = agents[i];
      console.log(`📍 [Orchestrator] Step ${i + 1}/${agents.length}: ${agent.name}`);

      try {
        // Créer la tâche pour cet agent
        const task = {
          title: `${mission.title} - Step ${i + 1}`,
          description: context,
          stepNumber: i + 1,
          totalSteps: agents.length,
        };

        // Exécuter la tâche
        const result = await this.executeTask(task, agent, ollamaClient);
        results.push(result);

        // Le contexte pour le prochain agent est le résultat du précédent
        if (result.success && result.output) {
          context = `Previous agent (${agent.name}) output:\n${result.output}\n\nContinue the work based on this output.`;
        }

        // Emit progress
        this.emit('workflow:progress', {
          step: i + 1,
          total: agents.length,
          percentage: ((i + 1) / agents.length) * 100,
          currentAgent: agent.name,
        });
      } catch (error) {
        console.error(`❌ [Orchestrator] Sequential workflow failed at step ${i + 1}:`, error);
        
        // Décider si on continue ou on arrête
        this.emit('workflow:error', {
          step: i + 1,
          agent: agent.name,
          error: error.message,
        });

        // Pour l'instant, on arrête en cas d'erreur
        throw new Error(`Workflow failed at step ${i + 1} (${agent.name}): ${error.message}`);
      }
    }

    console.log(`✅ [Orchestrator] Sequential workflow completed`);
    this.emit('workflow:completed', { results });

    return results;
  }

  /**
   * Obtient le statut d'un agent
   */
  getAgentStatus(agentId) {
    return this.activeAgents.get(agentId) || { status: 'idle' };
  }

  /**
   * Obtient tous les agents actifs
   */
  getActiveAgents() {
    return Array.from(this.activeAgents.values());
  }

  /**
   * Obtient le résultat d'une tâche
   */
  getTaskResult(taskId) {
    return this.results.get(taskId);
  }

  /**
   * Vide la file d'attente
   */
  clearQueue() {
    this.taskQueue = [];
    console.log('🗑️ [Orchestrator] Task queue cleared');
  }

  /**
   * Arrête tous les agents actifs
   */
  async stopAll() {
    console.log('🛑 [Orchestrator] Stopping all active agents');
    this.isRunning = false;
    
    // Marquer tous les agents comme arrêtés
    for (const [agentId, data] of this.activeAgents.entries()) {
      this.activeAgents.set(agentId, {
        ...data,
        status: 'stopped',
      });
    }

    this.emit('orchestrator:stopped');
  }
}

export default Orchestrator;
