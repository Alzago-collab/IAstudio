const OllamaClient = require('./OllamaClient');

class Orchestrator {
  constructor() {
    this.ollamaClient = new OllamaClient();
    this.taskQueue = [];
    this.activeAgents = new Map(); // agentId -> { status, currentTask }
    this.taskHistory = []; // Pour analytics
  }

  /**
   * Exécute une tâche simple avec un agent
   * @param {Object} agent - L'agent qui exécute la tâche
   * @param {string} prompt - Le prompt/instruction
   * @param {Object} options - Options d'exécution
   * @returns {Promise<Object>} Résultat de la tâche
   */
  async executeTask(agent, prompt, options = {}) {
    const taskId = `task_${Date.now()}`;
    const startTime = Date.now();

    console.log(`🎯 Starting task ${taskId} for agent ${agent.name}`);

    // Marquer l'agent comme occupé
    this.activeAgents.set(agent.id, {
      status: 'busy',
      currentTask: taskId,
      startTime,
    });

    try {
      // Construire le prompt avec contexte
      const systemPrompt = agent.system_prompt || this._getDefaultSystemPrompt(agent);
      const fullPrompt = this._buildPrompt(systemPrompt, prompt, options);

      // Timeout par défaut : 30 secondes
      const timeout = options.timeout || 30000;

      // Exécuter avec Ollama
      const result = await Promise.race([
        this._executeWithOllama(agent, fullPrompt, options),
        this._timeout(timeout),
      ]);

      const duration = Date.now() - startTime;

      // Log succès
      const taskResult = {
        taskId,
        agentId: agent.id,
        agentName: agent.name,
        prompt,
        result: result.response,
        duration,
        timestamp: new Date().toISOString(),
        status: 'completed',
        error: null,
      };

      this.taskHistory.push(taskResult);
      console.log(`✅ Task ${taskId} completed in ${duration}ms`);

      return taskResult;
    } catch (error) {
      const duration = Date.now() - startTime;

      // Log erreur
      const taskResult = {
        taskId,
        agentId: agent.id,
        agentName: agent.name,
        prompt,
        result: null,
        duration,
        timestamp: new Date().toISOString(),
        status: 'failed',
        error: error.message,
      };

      this.taskHistory.push(taskResult);
      console.error(`❌ Task ${taskId} failed:`, error.message);

      throw error;
    } finally {
      // Libérer l'agent
      this.activeAgents.delete(agent.id);
    }
  }

  /**
   * Exécute avec Ollama
   */
  async _executeWithOllama(agent, prompt, options) {
    const requestOptions = {
      model: agent.model_name,
      prompt,
      temperature: agent.temperature || 0.7,
      max_tokens: agent.max_tokens || 2000,
      stream: options.stream || false,
    };

    // Si streaming, gérer les callbacks
    if (options.stream && options.onProgress) {
      return await this.ollamaClient.generateStream(
        requestOptions.model,
        requestOptions.prompt,
        {
          temperature: requestOptions.temperature,
          num_predict: requestOptions.max_tokens,
        },
        options.onProgress
      );
    }

    // Mode non-streaming
    return await this.ollamaClient.generate(
      requestOptions.model,
      requestOptions.prompt,
      {
        temperature: requestOptions.temperature,
        num_predict: requestOptions.max_tokens,
      }
    );
  }

  /**
   * Promise timeout
   */
  _timeout(ms) {
    return new Promise((_, reject) => {
      setTimeout(() => reject(new Error(`Task timeout after ${ms}ms`)), ms);
    });
  }

  /**
   * Construit le prompt complet avec contexte
   */
  _buildPrompt(systemPrompt, userPrompt, options) {
    let fullPrompt = '';

    // Ajouter le system prompt
    if (systemPrompt) {
      fullPrompt += `${systemPrompt}\n\n`;
    }

    // Ajouter le contexte si fourni
    if (options.context) {
      fullPrompt += `Context:\n${options.context}\n\n`;
    }

    // Ajouter le prompt utilisateur
    fullPrompt += `User: ${userPrompt}\n`;
    fullPrompt += `Assistant:`;

    return fullPrompt;
  }

  /**
   * System prompt par défaut selon le rôle
   */
  _getDefaultSystemPrompt(agent) {
    const prompts = {
      'Développeur': 'You are an expert software developer. Provide clear, concise, and accurate code solutions.',
      'Rédacteur': 'You are a professional writer. Create engaging, well-structured content.',
      'Analyste': 'You are a data analyst. Provide insightful analysis with clear explanations.',
      'Designer': 'You are a creative designer. Suggest innovative and user-friendly designs.',
      'Chercheur': 'You are a thorough researcher. Provide accurate, well-sourced information.',
      'Chef de projet': 'You are an experienced project manager. Give practical, actionable advice.',
    };

    return prompts[agent.role] || `You are a helpful AI assistant specialized in ${agent.role}.`;
  }

  /**
   * Obtenir le statut d'un agent
   */
  getAgentStatus(agentId) {
    return this.activeAgents.get(agentId) || { status: 'idle' };
  }

  /**
   * Obtenir les agents actifs
   */
  getActiveAgents() {
    return Array.from(this.activeAgents.entries()).map(([agentId, info]) => ({
      agentId,
      ...info,
    }));
  }

  /**
   * Obtenir l'historique des tâches
   */
  getTaskHistory(limit = 50) {
    return this.taskHistory.slice(-limit).reverse();
  }

  /**
   * Obtenir les stats
   */
  getStats() {
    const completed = this.taskHistory.filter((t) => t.status === 'completed').length;
    const failed = this.taskHistory.filter((t) => t.status === 'failed').length;
    const total = this.taskHistory.length;

    const durations = this.taskHistory
      .filter((t) => t.status === 'completed')
      .map((t) => t.duration);

    const avgDuration =
      durations.length > 0
        ? durations.reduce((sum, d) => sum + d, 0) / durations.length
        : 0;

    return {
      total,
      completed,
      failed,
      successRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      avgDuration: Math.round(avgDuration),
      activeAgents: this.activeAgents.size,
    };
  }

  /**
   * Clear l'historique
   */
  clearHistory() {
    this.taskHistory = [];
    console.log('📝 Task history cleared');
  }
}

module.exports = Orchestrator;
