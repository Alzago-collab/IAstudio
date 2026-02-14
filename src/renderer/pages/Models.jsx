import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Card, Badge, Button, Modal, Input, ProgressBar } from '@components/ui';
import { useModelsStore } from '@store/modelsStore';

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
      <div className="space-y-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-text-primary">Gestionnaire de Modèles</h1>
            <p className="text-text-secondary mt-1">
              {models.length} modèle{models.length > 1 ? 's' : ''} installé{models.length > 1 ? 's' : ''}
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
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="text-6xl mb-4">⏳</div>
            <p className="text-text-secondary">Chargement des modèles...</p>
          </div>
        </div>
      ) : models.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🧠</div>
          <p className="text-lg text-text-primary mb-2">Aucun modèle installé</p>
          <p className="text-sm text-text-secondary">
            Installez votre premier modèle Ollama pour commencer
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {models.map((model) => {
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
