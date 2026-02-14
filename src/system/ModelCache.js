/**
 * ModelCache - Système de gestion HOT/WARM/COLD pour les modèles Ollama
 * 
 * HOT (1 modèle) : Toujours en mémoire, jamais éjecté
 * WARM (1-4 modèles) : Cache LRU, éjecté si RAM > seuil
 * COLD (tous les autres) : Sur disque, doit être chargé
 */

class ModelCache {
  constructor(options = {}) {
    // Configuration
    this.maxWarmSize = options.maxWarmSize || 2; // Nombre max de modèles WARM
    this.ramThreshold = options.ramThreshold || 0.90; // Éjection auto si RAM > 90%
    this.checkInterval = options.checkInterval || 5000; // Check RAM toutes les 5s
    
    // État
    this.hotModel = null; // Le modèle toujours chargé
    this.warmModels = new Map(); // Map<modelName, { loadedAt, lastUsed, size }>
    this.coldModels = new Set(); // Set de noms de modèles non chargés
    
    // Statistiques
    this.stats = {
      hits: 0, // Accès à un modèle déjà chargé
      misses: 0, // Accès à un modèle COLD
      evictions: 0, // Nombre d'éjections
      totalLoads: 0, // Nombre total de chargements
    };
    
    // RAM monitoring
    this.ramMonitor = null;
    
    console.log('🔥 ModelCache initialized:', {
      maxWarmSize: this.maxWarmSize,
      ramThreshold: `${this.ramThreshold * 100}%`,
    });
  }
  
  /**
   * Définir le modèle HOT (toujours en mémoire)
   */
  async setHot(modelName) {
    if (!modelName) {
      this.hotModel = null;
      console.log('❄️ No HOT model set');
      return;
    }
    
    // Si déjà HOT, rien à faire
    if (this.hotModel === modelName) {
      console.log(`🔥 "${modelName}" is already HOT`);
      return;
    }
    
    // Retirer du WARM si présent
    if (this.warmModels.has(modelName)) {
      this.warmModels.delete(modelName);
    }
    
    // Retirer du COLD si présent
    this.coldModels.delete(modelName);
    
    // Charger le modèle
    try {
      await this.loadModel(modelName);
      this.hotModel = modelName;
      console.log(`🔥 "${modelName}" set as HOT model`);
    } catch (error) {
      console.error(`❌ Failed to set HOT model "${modelName}":`, error);
      throw error;
    }
  }
  
  /**
   * Ajouter un modèle au cache WARM
   */
  async addToWarm(modelName) {
    // Ne pas ajouter si c'est le HOT
    if (modelName === this.hotModel) {
      console.log(`⚠️ "${modelName}" is HOT, cannot add to WARM`);
      return;
    }
    
    // Si déjà WARM, mettre à jour lastUsed
    if (this.warmModels.has(modelName)) {
      const entry = this.warmModels.get(modelName);
      entry.lastUsed = Date.now();
      this.stats.hits++;
      console.log(`🟡 "${modelName}" already WARM (cache hit)`);
      return;
    }
    
    // Si cache WARM plein, éjecter le LRU
    if (this.warmModels.size >= this.maxWarmSize) {
      await this.evictLRU();
    }
    
    // Charger le modèle
    try {
      const size = await this.loadModel(modelName);
      
      this.warmModels.set(modelName, {
        loadedAt: Date.now(),
        lastUsed: Date.now(),
        size: size || 0,
      });
      
      this.coldModels.delete(modelName);
      this.stats.misses++;
      
      console.log(`🟡 "${modelName}" added to WARM cache (${this.warmModels.size}/${this.maxWarmSize})`);
    } catch (error) {
      console.error(`❌ Failed to add "${modelName}" to WARM:`, error);
      throw error;
    }
  }
  
  /**
   * Éjecter le modèle le moins récemment utilisé (LRU)
   */
  async evictLRU() {
    if (this.warmModels.size === 0) {
      return;
    }
    
    // Trouver le modèle avec le lastUsed le plus ancien
    let lruModel = null;
    let oldestTime = Infinity;
    
    for (const [modelName, entry] of this.warmModels) {
      if (entry.lastUsed < oldestTime) {
        oldestTime = entry.lastUsed;
        lruModel = modelName;
      }
    }
    
    if (lruModel) {
      console.log(`❄️ Evicting LRU model: "${lruModel}"`);
      
      // Retirer du WARM
      this.warmModels.delete(lruModel);
      
      // Ajouter au COLD
      this.coldModels.add(lruModel);
      
      this.stats.evictions++;
      
      // Note: Ollama garde les modèles en mémoire automatiquement
      // On ne fait que gérer notre état logique ici
    }
  }
  
  /**
   * Éjecter tous les WARM si RAM > seuil
   */
  async evictIfNeeded() {
    const systemInfo = await this.getSystemInfo();
    const ramUsagePercent = (systemInfo.totalMemory - systemInfo.freeMemory) / systemInfo.totalMemory;
    
    if (ramUsagePercent > this.ramThreshold) {
      console.log(`⚠️ RAM usage ${(ramUsagePercent * 100).toFixed(1)}% > ${this.ramThreshold * 100}%`);
      console.log(`❄️ Evicting all WARM models to free memory`);
      
      // Déplacer tous les WARM vers COLD
      for (const modelName of this.warmModels.keys()) {
        this.coldModels.add(modelName);
      }
      
      this.warmModels.clear();
      this.stats.evictions++;
    }
  }
  
  /**
   * Obtenir le statut d'un modèle
   */
  getStatus(modelName) {
    if (modelName === this.hotModel) {
      return 'hot';
    }
    if (this.warmModels.has(modelName)) {
      return 'warm';
    }
    return 'cold';
  }
  
  /**
   * Obtenir tous les modèles avec leur statut
   */
  getAllStatuses() {
    const statuses = {};
    
    // HOT
    if (this.hotModel) {
      statuses[this.hotModel] = 'hot';
    }
    
    // WARM
    for (const modelName of this.warmModels.keys()) {
      statuses[modelName] = 'warm';
    }
    
    // COLD
    for (const modelName of this.coldModels) {
      statuses[modelName] = 'cold';
    }
    
    return statuses;
  }
  
  /**
   * Charger un modèle dans Ollama
   */
  async loadModel(modelName) {
    console.log(`⏳ Loading model: "${modelName}"...`);
    
    try {
      // Note: Cette méthode doit être implémentée pour appeler Ollama
      // Pour l'instant, c'est un placeholder
      // Dans la vraie implémentation, on appellerait window.electron.ollama.loadModel()
      
      // Simuler le chargement
      await new Promise(resolve => setTimeout(resolve, 100));
      
      this.stats.totalLoads++;
      console.log(`✅ Model "${modelName}" loaded`);
      
      // Retourner la taille estimée (à implémenter correctement)
      return 0;
    } catch (error) {
      console.error(`❌ Failed to load model "${modelName}":`, error);
      throw error;
    }
  }
  
  /**
   * Obtenir les infos système (RAM)
   */
  async getSystemInfo() {
    // Note: À implémenter en appelant window.electron.getSystemInfo()
    // Pour l'instant, retourner des valeurs par défaut
    const os = require('os');
    return {
      totalMemory: os.totalmem(),
      freeMemory: os.freemem(),
    };
  }
  
  /**
   * Démarrer le monitoring RAM
   */
  startMonitoring() {
    if (this.ramMonitor) {
      console.log('⚠️ RAM monitor already running');
      return;
    }
    
    console.log(`🔍 Starting RAM monitor (interval: ${this.checkInterval}ms)`);
    
    this.ramMonitor = setInterval(async () => {
      await this.evictIfNeeded();
    }, this.checkInterval);
  }
  
  /**
   * Arrêter le monitoring RAM
   */
  stopMonitoring() {
    if (this.ramMonitor) {
      clearInterval(this.ramMonitor);
      this.ramMonitor = null;
      console.log('🛑 RAM monitor stopped');
    }
  }
  
  /**
   * Obtenir les statistiques
   */
  getStats() {
    return {
      ...this.stats,
      hotModel: this.hotModel,
      warmCount: this.warmModels.size,
      coldCount: this.coldModels.size,
      hitRate: this.stats.hits / (this.stats.hits + this.stats.misses) || 0,
    };
  }
  
  /**
   * Réinitialiser les statistiques
   */
  resetStats() {
    this.stats = {
      hits: 0,
      misses: 0,
      evictions: 0,
      totalLoads: 0,
    };
    console.log('📊 Stats reset');
  }
  
  /**
   * Nettoyer et libérer les ressources
   */
  destroy() {
    this.stopMonitoring();
    this.warmModels.clear();
    this.coldModels.clear();
    this.hotModel = null;
    console.log('🗑️ ModelCache destroyed');
  }
}

module.exports = ModelCache;
