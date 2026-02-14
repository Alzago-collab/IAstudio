import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Card, Badge, Button, Modal, Input, ProgressBar } from '@components/ui';
import { useModelsStore } from '@store/modelsStore';

// Modèles recommandés selon les cas d'usage
const RECOMMENDED_MODELS = [
  {
    name: 'llama3.2:3b',
    icon: '🦙',
    description: 'Léger et rapide - Idéal pour débuter',
    useCase: 'Texte général, conversations',
    size: '~2 GB',
    tags: ['Petit', 'Rapide', 'Général']
  },
  {
    name: 'mistral:7b',
    icon: '🌬️',
    description: 'Équilibré performance/vitesse',
    useCase: 'Analyse, rédaction, assistance',
    size: '~4 GB',
    tags: ['Moyen', 'Équilibré', 'Polyvalent']
  },
  {
    name: 'codellama:7b',
    icon: '💻',
    description: 'Spécialisé en programmation',
    useCase: 'Code, debug, architecture',
    size: '~4 GB',
    tags: ['Moyen', 'Code', 'Dev']
  },
  {
    name: 'phi3:medium',
    icon: '🧠',
    description: 'Compact mais puissant',
    useCase: 'Raisonnement, logique',
    size: '~8 GB',
    tags: ['Moyen', 'Raisonnement']
  },
];

export default function Models() {
  const { models, fetchModels, isLoading } = useModelsStore();
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [modelToInstall, setModelToInstall] = useState('');
  const [installing, setInstalling] = useState(false);
  const [installProgress, setInstallProgress] = useState(0);
  const [ollamaConnected, setOllamaConnected] = useState(false);
  const [modelStatuses, setModelStatuses] = useState({});
  const [cacheStats, setCacheStats] = useState(null);
  
  // Nouveaux états pour recherche et filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSize, setFilterSize] = useState('all'); // all, small, medium, large
  const [filterStatus, setFilterStatus] = useState('all'); // all, hot, warm, cold
  const [filterFamily, setFilterFamily] = useState('all'); // all, llama, mistral, codellama, etc.

  useEffect(() => {
    checkOllamaConnection();
    loadModels();
    loadCacheStatuses();
    
    // Rafraîchir les statuts toutes les 5 secondes
    const interval = setInterval(() => {
      loadCacheStatuses();
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const checkOllamaConnection = async () => {
    try {
      const connected = await window.electron.ollama.ping();
      setOllamaConnected(connected);
    } catch (error) {
      console.error('Ollama ping failed:', error);
      setOllamaConnected(false);
    }
  };
  
  const handleStartOllama = async () => {
    try {
      setInstalling(true);
      await window.electron.ollama.startServer();
      
      // Attendre un peu puis recheck la connexion
      setTimeout(async () => {
        await checkOllamaConnection();
        setInstalling(false);
      }, 3000);
    } catch (error) {
      console.error('Failed to start Ollama:', error);
      alert('Erreur lors du démarrage d\'Ollama. Assurez-vous qu\'Ollama est installé.');
      setInstalling(false);
    }
  };

  const loadModels = async () => {
    await fetchModels();
  };
  
  const loadCacheStatuses = async () => {
    try {
      const statuses = await window.electron.cache.getAllStatuses();
      setModelStatuses(statuses);
      
      const stats = await window.electron.cache.getStats();
      setCacheStats(stats);
    } catch (error) {
      console.error('Failed to load cache statuses:', error);
    }
  };
  
  const getStatusBadge = (modelName) => {
    const status = modelStatuses[modelName] || 'cold';
    
    switch (status) {
      case 'hot':
        return { variant: 'error', icon: '🔥', label: 'HOT' };
      case 'warm':
        return { variant: 'warning', icon: '🟡', label: 'WARM' };
      case 'cold':
      default:
        return { variant: 'secondary', icon: '❄️', label: 'COLD' };
    }
  };
  
  const handleSetHot = async (modelName) => {
    try {
      await window.electron.cache.setHot(modelName);
      await loadCacheStatuses();
    } catch (error) {
      console.error('Failed to set HOT:', error);
      alert('Erreur lors de la définition du modèle HOT');
    }
  };
  
  const handleAddToWarm = async (modelName) => {
    try {
      await window.electron.cache.addToWarm(modelName);
      await loadCacheStatuses();
    } catch (error) {
      console.error('Failed to add to WARM:', error);
      alert('Erreur lors de l\'ajout au cache WARM');
    }
  };

  const handleInstallModel = async () => {
    if (!modelToInstall.trim()) return;

    setInstalling(true);
    setInstallProgress(0);

    try {
      await window.electron.ollama.pullModel(modelToInstall, (progress) => {
        // Calculer le pourcentage de progression
        if (progress.completed && progress.total) {
          const percent = Math.round((progress.completed / progress.total) * 100);
          setInstallProgress(percent);
        }
      });

      // Rafraîchir la liste des modèles
      await loadModels();
      setShowInstallModal(false);
      setModelToInstall('');
    } catch (error) {
      console.error('Failed to install model:', error);
      alert('Erreur lors de l\'installation du modèle');
    } finally {
      setInstalling(false);
      setInstallProgress(0);
    }
  };

  const handleDeleteModel = async (modelName) => {
    if (!confirm(`Supprimer le modèle "${modelName}" ?`)) return;

    try {
      await window.electron.ollama.deleteModel(modelName);
      await loadModels();
    } catch (error) {
      console.error('Failed to delete model:', error);
      alert('Erreur lors de la suppression du modèle');
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return 'N/A';
    const gb = bytes / (1024 ** 3);
    return `${gb.toFixed(2)} GB`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  // Fonction pour catégoriser la taille
  const getSizeCategory = (bytes) => {
    if (!bytes) return 'unknown';
    const gb = bytes / (1024 ** 3);
    if (gb < 5) return 'small';
    if (gb < 15) return 'medium';
    return 'large';
  };

  // Fonction pour extraire la famille du modèle
  const getModelFamily = (modelName) => {
    if (!modelName) return 'other';
    const name = modelName.toLowerCase();
    if (name.includes('llama')) return 'llama';
    if (name.includes('mistral')) return 'mistral';
    if (name.includes('codellama')) return 'codellama';
    if (name.includes('phi')) return 'phi';
    if (name.includes('gemma')) return 'gemma';
    return 'other';
  };

  // Filtrer les modèles
  const filteredModels = models.filter(model => {
    // Filtre recherche
    if (searchQuery && !model.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // Filtre taille
    if (filterSize !== 'all') {
      const sizeCategory = getSizeCategory(model.size);
      if (sizeCategory !== filterSize) return false;
    }

    // Filtre statut
    if (filterStatus !== 'all') {
      const status = modelStatuses[model.name] || 'cold';
      if (status !== filterStatus) return false;
    }

    // Filtre famille
    if (filterFamily !== 'all') {
      const family = getModelFamily(model.name);
      if (family !== filterFamily) return false;
    }

    return true;
  });

  // Vérifier quels modèles recommandés sont déjà installés
  const recommendedWithStatus = RECOMMENDED_MODELS.map(rec => ({
    ...rec,
    isInstalled: models.some(m => m.name === rec.name)
  }));

  if (!ollamaConnected) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-center h-full">
          <Card className="max-w-md text-center">
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-xl font-bold text-text-primary mb-2">
              Ollama non détecté
            </h2>
            <p className="text-text-secondary mb-4">
              Assurez-vous qu'Ollama est installé et en cours d'exécution.
            </p>
            <div className="space-y-3">
              <div className="flex gap-3">
                <Button 
                  onClick={handleStartOllama} 
                  variant="primary"
                  disabled={installing}
                  className="flex-1"
                >
                  {installing ? '⏳ Démarrage...' : '🚀 Démarrer Ollama'}
                </Button>
                <Button 
                  onClick={checkOllamaConnection} 
                  variant="secondary"
                  disabled={installing}
                  className="flex-1"
                >
                  🔄 Réessayer
                </Button>
              </div>
              <div className="text-center">
                <p className="text-sm text-text-secondary">
                  Ollama pas installé ?{' '}
                  <a
                    href="https://ollama.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Télécharger ici →
                  </a>
                </p>
              </div>
            </div>
          </Card>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="space-y-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-text-primary">Gestionnaire de Modèles</h1>
            <p className="text-text-secondary mt-1">
              {filteredModels.length} sur {models.length} modèle{models.length > 1 ? 's' : ''}
            </p>
          </div>
          <Button onClick={() => setShowInstallModal(true)} variant="primary">
            <span className="mr-2">⬇️</span>
            Installer un modèle
          </Button>
        </div>
        
        {/* Cache Stats */}
        {cacheStats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="text-center">
                <div className="text-2xl mb-1">🔥</div>
                <div className="text-text-secondary text-sm">HOT</div>
                <div className="text-text-primary font-semibold text-lg">
                  {cacheStats.hotModel || 'Aucun'}
                </div>
              </div>
            </Card>
            
            <Card className="p-4">
              <div className="text-center">
                <div className="text-2xl mb-1">🟡</div>
                <div className="text-text-secondary text-sm">WARM Cache</div>
                <div className="text-text-primary font-semibold text-lg">
                  {cacheStats.warmCount} modèles
                </div>
              </div>
            </Card>
            
            <Card className="p-4">
              <div className="text-center">
                <div className="text-2xl mb-1">🎯</div>
                <div className="text-text-secondary text-sm">Hit Rate</div>
                <div className="text-text-primary font-semibold text-lg">
                  {(cacheStats.hitRate * 100).toFixed(0)}%
                </div>
              </div>
            </Card>
            
            <Card className="p-4">
              <div className="text-center">
                <div className="text-2xl mb-1">📊</div>
                <div className="text-text-secondary text-sm">Total Loads</div>
                <div className="text-text-primary font-semibold text-lg">
                  {cacheStats.totalLoads}
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Section Modèles Recommandés */}
        {recommendedWithStatus.some(r => !r.isInstalled) && (
          <div>
            <h2 className="text-xl font-bold text-text-primary mb-4">
              ⭐ Modèles Recommandés
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {recommendedWithStatus
                .filter(rec => !rec.isInstalled)
                .map((model) => (
                <Card key={model.name} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-3xl">{model.icon}</span>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-text-primary truncate">
                        {model.name}
                      </h3>
                      <p className="text-xs text-text-secondary">
                        {model.size}
                      </p>
                    </div>
                  </div>
                  
                  <p className="text-text-secondary text-xs">
                    {model.description}
                  </p>
                  
                  <div className="flex flex-wrap gap-1">
                    {model.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <p className="text-text-secondary text-xs">
                    💡 <span className="font-medium">{model.useCase}</span>
                  </p>
                  
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setModelToInstall(model.name);
                      setShowInstallModal(true);
                    }}
                  >
                    ⬇️ Installer
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Barre de recherche et filtres */}
        <div className="space-y-3">
          {/* Recherche */}
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="🔍 Rechercher un modèle..."
            className="w-full"
          />

          {/* Filtres */}
          <div className="flex flex-wrap gap-3">
            {/* Filtre Taille */}
            <select
              value={filterSize}
              onChange={(e) => setFilterSize(e.target.value)}
              className="px-4 py-2 bg-surface-light border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">Toutes tailles</option>
              <option value="small">Petit (&lt; 5 GB)</option>
              <option value="medium">Moyen (5-15 GB)</option>
              <option value="large">Grand (&gt; 15 GB)</option>
            </select>

            {/* Filtre Statut */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 bg-surface-light border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">Tous statuts</option>
              <option value="hot">🔥 HOT</option>
              <option value="warm">🟡 WARM</option>
              <option value="cold">❄️ COLD</option>
            </select>

            {/* Filtre Famille */}
            <select
              value={filterFamily}
              onChange={(e) => setFilterFamily(e.target.value)}
              className="px-4 py-2 bg-surface-light border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">Toutes familles</option>
              <option value="llama">🦙 Llama</option>
              <option value="mistral">🌬️ Mistral</option>
              <option value="codellama">💻 CodeLlama</option>
              <option value="phi">🧠 Phi</option>
              <option value="gemma">💎 Gemma</option>
              <option value="other">🔧 Autre</option>
            </select>

            {/* Bouton reset filtres */}
            {(searchQuery || filterSize !== 'all' || filterStatus !== 'all' || filterFamily !== 'all') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setFilterSize('all');
                  setFilterStatus('all');
                  setFilterFamily('all');
                }}
              >
                🔄 Réinitialiser
              </Button>
            )}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="text-6xl mb-4">⏳</div>
            <p className="text-text-secondary">Chargement des modèles...</p>
          </div>
        </div>
      ) : filteredModels.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">
            {models.length === 0 ? '🧠' : '🔍'}
          </div>
          <p className="text-lg text-text-primary mb-2">
            {models.length === 0 ? 'Aucun modèle installé' : 'Aucun résultat'}
          </p>
          <p className="text-sm text-text-secondary mb-6">
            {models.length === 0 
              ? 'Installez votre premier modèle Ollama pour commencer'
              : 'Essayez de modifier vos filtres ou votre recherche'
            }
          </p>
          {models.length === 0 && (
            <Button
              onClick={() => setShowInstallModal(true)}
              variant="primary"
            >
              <span className="mr-2">⬇️</span>
              Installer un modèle
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredModels.map((model) => {
            const statusBadge = getStatusBadge(model.name);
            
            return (
            <Card key={model.name} className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-text-primary break-all">
                    {model.name}
                  </h3>
                  <p className="text-sm text-text-secondary mt-1">
                    Modifié: {formatDate(model.modified_at)}
                  </p>
                </div>
                <Badge variant={statusBadge.variant}>
                  {statusBadge.icon} {statusBadge.label}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-text-secondary text-sm">Taille</span>
                  <span className="text-text-primary font-medium">
                    {formatSize(model.size)}
                  </span>
                </div>
                
                {model.details && (
                  <>
                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary text-sm">Format</span>
                      <span className="text-text-primary font-medium">
                        {model.details.format || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary text-sm">Famille</span>
                      <span className="text-text-primary font-medium">
                        {model.details.family || 'N/A'}
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="pt-4 border-t border-border space-y-2">
                <div className="flex gap-2">
                  <Button
                    variant={statusBadge.label === 'HOT' ? 'primary' : 'ghost'}
                    size="sm"
                    className="flex-1"
                    onClick={() => handleSetHot(model.name)}
                    disabled={statusBadge.label === 'HOT'}
                  >
                    🔥 {statusBadge.label === 'HOT' ? 'HOT' : 'Set HOT'}
                  </Button>
                  <Button
                    variant={statusBadge.label === 'WARM' ? 'warning' : 'ghost'}
                    size="sm"
                    className="flex-1"
                    onClick={() => handleAddToWarm(model.name)}
                    disabled={statusBadge.label === 'WARM' || statusBadge.label === 'HOT'}
                  >
                    🟡 {statusBadge.label === 'WARM' ? 'WARM' : 'Add WARM'}
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1"
                    onClick={() => alert('Tester le modèle (à implémenter)')}
                  >
                    ▶️ Tester
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDeleteModel(model.name)}
                  >
                    🗑️
                  </Button>
                </div>
              </div>
            </Card>
            );
          })}
        </div>
      )}

      {/* Modal d'installation */}
      {showInstallModal && (
        <Modal
          isOpen={showInstallModal}
          onClose={() => !installing && setShowInstallModal(false)}
          title="Installer un modèle"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-text-secondary text-sm mb-2">
                Nom du modèle
              </label>
              <Input
                value={modelToInstall}
                onChange={(e) => setModelToInstall(e.target.value)}
                placeholder="Ex: llama3.2:3b, mistral:7b, codellama:7b"
                disabled={installing}
              />
              <p className="text-text-secondary text-xs mt-2">
                Consultez{' '}
                <a
                  href="https://ollama.com/library"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  la bibliothèque Ollama
                </a>{' '}
                pour voir tous les modèles disponibles
              </p>
            </div>

            {installing && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">Téléchargement en cours...</span>
                  <span className="text-text-primary font-medium">{installProgress}%</span>
                </div>
                <ProgressBar value={installProgress} max={100} variant="primary" />
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => setShowInstallModal(false)}
                variant="secondary"
                className="flex-1"
                disabled={installing}
              >
                Annuler
              </Button>
              <Button
                onClick={handleInstallModel}
                variant="primary"
                className="flex-1"
                disabled={!modelToInstall.trim() || installing}
              >
                {installing ? 'Installation...' : 'Installer'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </motion.div>
  );
}
