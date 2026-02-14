import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Button, Card, Input, Badge } from '@components/ui';

export default function Settings() {
  const [settings, setSettings] = useState({
    // Général
    language: 'fr',
    theme: 'dark',
    tutorialMode: true,
    desktopNotifications: true,

    // Performance
    hotModel: '',
    cacheSize: 2,
    predictiveLoading: true,
    ramLimit: 90,

    // Sécurité
    supervisionMode: 'supervised', // autopilot/supervised/manual
    approvalRequired: {
      systemCommands: true,
      fileDeletion: true,
      networkCalls: true,
      databaseAccess: false,
    },
    autoBackup: true,
    backupFrequency: 'daily',
    detailedLogs: true,

    // Avancé
    ollamaPort: 11434,
    websocketPort: 18789,
    defaultTimeout: 30,
    maxRetries: 3,
    logVerbosity: 'info',
  });

  const [models, setModels] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSettings();
    loadModels();
  }, []);

  const loadSettings = async () => {
    try {
      // Load from database or localStorage
      const stored = localStorage.getItem('app_settings');
      if (stored) {
        setSettings(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const loadModels = async () => {
    try {
      const result = await window.electron.ollama.listModels();
      setModels(result.models || []);
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Save to localStorage
      localStorage.setItem('app_settings', JSON.stringify(settings));

      // Apply cache settings
      if (settings.hotModel) {
        await window.electron.cache.setHot(settings.hotModel);
      }

      await window.electron.cache.setConfig({
        maxWarmSize: settings.cacheSize,
        ramThreshold: settings.ramLimit / 100,
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (confirm('Réinitialiser tous les paramètres ?')) {
      localStorage.removeItem('app_settings');
      window.location.reload();
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'iastudio-settings.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target.result);
          setSettings(imported);
          alert('Configuration importée avec succès');
        } catch (error) {
          alert('Fichier invalide');
        }
      };
      reader.readAsText(file);
    };
    input.click();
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
            Paramètres
          </h1>
          <p className="text-text-secondary">
            Configurez votre environnement IA
          </p>
        </div>

        {saved && (
          <Badge variant="success">✅ Sauvegardé</Badge>
        )}
      </div>

      {/* Général */}
      <Card>
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          ⚙️ Général
        </h3>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-text-secondary text-sm mb-2">
                Langue
              </label>
              <select
                value={settings.language}
                onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                className="w-full px-4 py-2 bg-surface-light border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </div>

            <div>
              <label className="block text-text-secondary text-sm mb-2">
                Thème
              </label>
              <select
                value={settings.theme}
                onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
                className="w-full px-4 py-2 bg-surface-light border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="dark">Sombre</option>
                <option value="light">Clair (Phase 4)</option>
                <option value="auto">Auto (Phase 4)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="tutorialMode"
              checked={settings.tutorialMode}
              onChange={(e) => setSettings({ ...settings, tutorialMode: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="tutorialMode" className="text-text-secondary">
              Mode tutoriel (tooltips et guides)
            </label>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="desktopNotifications"
              checked={settings.desktopNotifications}
              onChange={(e) => setSettings({ ...settings, desktopNotifications: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="desktopNotifications" className="text-text-secondary">
              Notifications desktop
            </label>
          </div>
        </div>
      </Card>

      {/* Performance */}
      <Card>
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          ⚡ Performance
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-text-secondary text-sm mb-2">
              Modèle HOT (toujours en mémoire)
            </label>
            <select
              value={settings.hotModel}
              onChange={(e) => setSettings({ ...settings, hotModel: e.target.value })}
              className="w-full px-4 py-2 bg-surface-light border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Aucun</option>
              {models.map((model) => (
                <option key={model.name} value={model.name}>
                  {model.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-text-secondary text-sm mb-2">
              Taille cache WARM : {settings.cacheSize} modèles
            </label>
            <input
              type="range"
              min="1"
              max="4"
              value={settings.cacheSize}
              onChange={(e) => setSettings({ ...settings, cacheSize: parseInt(e.target.value) })}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-text-secondary mt-1">
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
            </div>
          </div>

          <div>
            <label className="block text-text-secondary text-sm mb-2">
              Limite RAM : {settings.ramLimit}%
            </label>
            <input
              type="range"
              min="70"
              max="95"
              value={settings.ramLimit}
              onChange={(e) => setSettings({ ...settings, ramLimit: parseInt(e.target.value) })}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-text-secondary mt-1">
              <span>70%</span>
              <span>85%</span>
              <span>95%</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="predictiveLoading"
              checked={settings.predictiveLoading}
              onChange={(e) => setSettings({ ...settings, predictiveLoading: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="predictiveLoading" className="text-text-secondary">
              Pré-chargement prédictif (Phase 3)
            </label>
          </div>
        </div>
      </Card>

      {/* Sécurité */}
      <Card>
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          🔒 Sécurité
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-text-secondary text-sm mb-2">
              Mode de supervision
            </label>
            <select
              value={settings.supervisionMode}
              onChange={(e) => setSettings({ ...settings, supervisionMode: e.target.value })}
              className="w-full px-4 py-2 bg-surface-light border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="autopilot">Autopilot (aucune confirmation)</option>
              <option value="supervised">Supervised (confirmations requises)</option>
              <option value="manual">Manual (contrôle total)</option>
            </select>
          </div>

          <div>
            <p className="text-text-secondary text-sm mb-2">
              Actions nécessitant une approbation :
            </p>
            <div className="space-y-2">
              {Object.entries({
                systemCommands: 'Commandes système',
                fileDeletion: 'Suppression de fichiers',
                networkCalls: 'Appels réseau',
                databaseAccess: 'Accès base de données',
              }).map(([key, label]) => (
                <div key={key} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id={key}
                    checked={settings.approvalRequired[key]}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        approvalRequired: {
                          ...settings.approvalRequired,
                          [key]: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4"
                  />
                  <label htmlFor={key} className="text-text-secondary">
                    {label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="autoBackup"
              checked={settings.autoBackup}
              onChange={(e) => setSettings({ ...settings, autoBackup: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="autoBackup" className="text-text-secondary">
              Sauvegardes automatiques
            </label>
          </div>

          {settings.autoBackup && (
            <div>
              <label className="block text-text-secondary text-sm mb-2">
                Fréquence
              </label>
              <select
                value={settings.backupFrequency}
                onChange={(e) => setSettings({ ...settings, backupFrequency: e.target.value })}
                className="w-full px-4 py-2 bg-surface-light border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="daily">Quotidienne</option>
                <option value="weekly">Hebdomadaire</option>
                <option value="monthly">Mensuelle</option>
              </select>
            </div>
          )}
        </div>
      </Card>

      {/* Avancé */}
      <Card>
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          🔧 Avancé
        </h3>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="number"
              label="Port Ollama"
              value={settings.ollamaPort}
              onChange={(e) => setSettings({ ...settings, ollamaPort: parseInt(e.target.value) })}
            />
            <Input
              type="number"
              label="Port WebSocket"
              value={settings.websocketPort}
              onChange={(e) => setSettings({ ...settings, websocketPort: parseInt(e.target.value) })}
            />
            <Input
              type="number"
              label="Timeout (secondes)"
              value={settings.defaultTimeout}
              onChange={(e) => setSettings({ ...settings, defaultTimeout: parseInt(e.target.value) })}
            />
            <Input
              type="number"
              label="Max retries"
              value={settings.maxRetries}
              onChange={(e) => setSettings({ ...settings, maxRetries: parseInt(e.target.value) })}
            />
          </div>

          <div>
            <label className="block text-text-secondary text-sm mb-2">
              Verbosité logs
            </label>
            <select
              value={settings.logVerbosity}
              onChange={(e) => setSettings({ ...settings, logVerbosity: e.target.value })}
              className="w-full px-4 py-2 bg-surface-light border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="error">Error only</option>
              <option value="warn">Warnings</option>
              <option value="info">Info</option>
              <option value="debug">Debug (verbose)</option>
            </select>
          </div>

          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={handleExport}>
              📤 Exporter
            </Button>
            <Button variant="ghost" size="sm" onClick={handleImport}>
              📥 Importer
            </Button>
          </div>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="danger" onClick={handleReset}>
          Réinitialiser
        </Button>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => window.history.back()}>
            Annuler
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? '⏳ Sauvegarde...' : '💾 Sauvegarder'}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
