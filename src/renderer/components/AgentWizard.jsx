import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button, Input, Badge } from '@components/ui';

export default function AgentWizard({ isOpen, onClose, onComplete }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    // Étape 1 : Identité
    name: '',
    role: '',
    description: '',
    
    // Étape 2 : Modèle
    modelName: '',
    modelSize: '',
    
    // Étape 3 : Configuration
    temperature: 0.7,
    maxTokens: 2000,
    systemPrompt: '',
    permissions: {
      fileAccess: false,
      networkAccess: false,
      databaseAccess: false,
    },
    mode: 'solo', // solo, team, assistant
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handlePermissionToggle = (permission) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [permission]: !prev.permissions[permission],
      },
    }));
  };

  const validateStep = (currentStep) => {
    const newErrors = {};

    if (currentStep === 1) {
      if (!formData.name.trim()) {
        newErrors.name = 'Le nom est requis';
      }
      if (!formData.role.trim()) {
        newErrors.role = 'Le rôle est requis';
      }
      if (!formData.description.trim()) {
        newErrors.description = 'La description est requise';
      }
    }

    if (currentStep === 2) {
      if (!formData.modelName.trim()) {
        newErrors.modelName = 'Vous devez choisir un modèle';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      if (step < 3) {
        setStep(step + 1);
      } else {
        handleComplete();
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = async () => {
    if (onComplete) {
      await onComplete(formData);
    }
    handleClose();
  };

  const handleClose = () => {
    setStep(1);
    setFormData({
      name: '',
      role: '',
      description: '',
      modelName: '',
      modelSize: '',
      temperature: 0.7,
      maxTokens: 2000,
      systemPrompt: '',
      permissions: {
        fileAccess: false,
        networkAccess: false,
        databaseAccess: false,
      },
      mode: 'solo',
    });
    setErrors({});
    if (onClose) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl mx-4 bg-surface rounded-lg shadow-xl border border-border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-text-primary">
                Créer un Agent
              </h2>
              <p className="text-sm text-text-secondary mt-1">
                Étape {step} sur 3
              </p>
            </div>
            <button
              onClick={handleClose}
              className="text-text-secondary hover:text-text-primary transition-colors"
            >
              <span className="text-2xl">×</span>
            </button>
          </div>

          {/* Progress bar */}
          <div className="mt-4 flex gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex-1 h-1 rounded-full transition-colors ${
                  s <= step ? 'bg-primary' : 'bg-surface-light'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 max-h-[60vh] overflow-y-auto">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <Step1
                formData={formData}
                errors={errors}
                onChange={handleChange}
              />
            )}
            {step === 2 && (
              <Step2
                formData={formData}
                errors={errors}
                onChange={handleChange}
              />
            )}
            {step === 3 && (
              <Step3
                formData={formData}
                errors={errors}
                onChange={handleChange}
                onPermissionToggle={handlePermissionToggle}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border flex justify-between">
          <Button
            variant="secondary"
            onClick={step === 1 ? handleClose : handleBack}
          >
            {step === 1 ? 'Annuler' : 'Retour'}
          </Button>

          <Button variant="primary" onClick={handleNext}>
            {step === 3 ? '✅ Créer l\'agent' : 'Suivant →'}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

// ============================================================================
// STEP 1 : Identité de l'agent
// ============================================================================
function Step1({ formData, errors, onChange }) {
  const rolesSuggestions = [
    { icon: '🎨', label: 'Designer', description: 'Création visuelle et UI/UX' },
    { icon: '💻', label: 'Développeur', description: 'Code et architecture' },
    { icon: '📊', label: 'Analyste', description: 'Data et insights' },
    { icon: '✍️', label: 'Rédacteur', description: 'Contenu et communication' },
    { icon: '🔬', label: 'Chercheur', description: 'Recherche et documentation' },
    { icon: '🎯', label: 'Chef de projet', description: 'Coordination et planification' },
  ];

  return (
    <motion.div
      key="step1"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          🤖 Identité de l'agent
        </h3>
        <p className="text-text-secondary text-sm">
          Définissez qui est votre agent et quel est son rôle dans votre équipe.
        </p>
      </div>

      {/* Nom */}
      <div>
        <label className="block text-text-secondary text-sm font-medium mb-2">
          Nom de l'agent <span className="text-error">*</span>
        </label>
        <Input
          value={formData.name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="Ex: Sophie, CodeMaster, DataWizard..."
          error={errors.name}
        />
        {errors.name && (
          <p className="text-error text-sm mt-1">{errors.name}</p>
        )}
      </div>

      {/* Rôle */}
      <div>
        <label className="block text-text-secondary text-sm font-medium mb-2">
          Rôle <span className="text-error">*</span>
        </label>
        <Input
          value={formData.role}
          onChange={(e) => onChange('role', e.target.value)}
          placeholder="Ex: Développeur Full-Stack, Rédacteur technique..."
          error={errors.role}
        />
        {errors.role && (
          <p className="text-error text-sm mt-1">{errors.role}</p>
        )}

        {/* Suggestions de rôles */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          {rolesSuggestions.map((role) => (
            <button
              key={role.label}
              onClick={() => onChange('role', role.label)}
              className="flex items-start gap-2 p-3 rounded-lg border border-border hover:border-primary hover:bg-surface-light transition-colors text-left"
            >
              <span className="text-2xl">{role.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-text-primary font-medium text-sm">
                  {role.label}
                </p>
                <p className="text-text-secondary text-xs truncate">
                  {role.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-text-secondary text-sm font-medium mb-2">
          Description <span className="text-error">*</span>
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => onChange('description', e.target.value)}
          placeholder="Décrivez en détail les compétences et responsabilités de cet agent..."
          className={`w-full px-4 py-3 bg-surface-light border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary transition-all resize-none ${
            errors.description ? 'border-error' : 'border-border'
          }`}
          rows={4}
        />
        {errors.description && (
          <p className="text-error text-sm mt-1">{errors.description}</p>
        )}
        <p className="text-text-secondary text-xs mt-1">
          {formData.description.length} / 500 caractères
        </p>
      </div>
    </motion.div>
  );
}

// ============================================================================
// STEP 2 : Choix du modèle
// ============================================================================
function Step2({ formData, errors, onChange }) {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);

  useState(() => {
    const loadModels = async () => {
      try {
        const result = await window.electron.ollama.listModels();
        setModels(result.models || []);
      } catch (error) {
        console.error('Failed to load models:', error);
      } finally {
        setLoading(false);
      }
    };
    loadModels();
  }, []);

  const formatSize = (bytes) => {
    if (!bytes) return 'N/A';
    const gb = bytes / (1024 ** 3);
    return `${gb.toFixed(1)} GB`;
  };

  return (
    <motion.div
      key="step2"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          🧠 Choix du modèle
        </h3>
        <p className="text-text-secondary text-sm">
          Sélectionnez le modèle IA qui alimentera cet agent.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">⏳</div>
          <p className="text-text-secondary">Chargement des modèles...</p>
        </div>
      ) : models.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">📦</div>
          <p className="text-text-primary font-medium mb-2">
            Aucun modèle installé
          </p>
          <p className="text-text-secondary text-sm">
            Installez un modèle depuis la page Models
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {models.map((model) => (
            <button
              key={model.name}
              onClick={() => {
                onChange('modelName', model.name);
                onChange('modelSize', formatSize(model.size));
              }}
              className={`w-full p-4 rounded-lg border transition-all text-left ${
                formData.modelName === model.name
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50 hover:bg-surface-light'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-text-primary font-medium">
                      {model.name}
                    </p>
                    {formData.modelName === model.name && (
                      <Badge variant="primary">✓ Sélectionné</Badge>
                    )}
                  </div>
                  <p className="text-text-secondary text-sm mt-1">
                    Taille: {formatSize(model.size)}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {errors.modelName && (
        <p className="text-error text-sm">{errors.modelName}</p>
      )}
    </motion.div>
  );
}

// ============================================================================
// STEP 3 : Configuration avancée
// ============================================================================
function Step3({ formData, errors, onChange, onPermissionToggle }) {
  const modes = [
    {
      value: 'solo',
      icon: '🎯',
      label: 'Solo',
      description: 'Agent indépendant, travaille seul',
    },
    {
      value: 'team',
      icon: '👥',
      label: 'Équipe',
      description: 'Collabore avec d\'autres agents',
    },
    {
      value: 'assistant',
      icon: '🤝',
      label: 'Assistant',
      description: 'Aide l\'utilisateur directement',
    },
  ];

  return (
    <motion.div
      key="step3"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          ⚙️ Configuration
        </h3>
        <p className="text-text-secondary text-sm">
          Paramètres avancés et permissions de l'agent.
        </p>
      </div>

      {/* Mode */}
      <div>
        <label className="block text-text-secondary text-sm font-medium mb-3">
          Mode de fonctionnement
        </label>
        <div className="grid grid-cols-3 gap-3">
          {modes.map((mode) => (
            <button
              key={mode.value}
              onClick={() => onChange('mode', mode.value)}
              className={`p-4 rounded-lg border transition-all ${
                formData.mode === mode.value
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="text-3xl mb-2">{mode.icon}</div>
              <p className="text-text-primary font-medium text-sm mb-1">
                {mode.label}
              </p>
              <p className="text-text-secondary text-xs">
                {mode.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Temperature */}
      <div>
        <label className="block text-text-secondary text-sm font-medium mb-2">
          Temperature: {formData.temperature}
        </label>
        <input
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={formData.temperature}
          onChange={(e) => onChange('temperature', parseFloat(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-text-secondary mt-1">
          <span>Précis (0)</span>
          <span>Créatif (2)</span>
        </div>
      </div>

      {/* Max Tokens */}
      <div>
        <label className="block text-text-secondary text-sm font-medium mb-2">
          Max Tokens
        </label>
        <Input
          type="number"
          value={formData.maxTokens}
          onChange={(e) => onChange('maxTokens', parseInt(e.target.value))}
          min="100"
          max="8000"
        />
      </div>

      {/* Permissions */}
      <div>
        <label className="block text-text-secondary text-sm font-medium mb-3">
          Permissions
        </label>
        <div className="space-y-2">
          {[
            { key: 'fileAccess', icon: '📁', label: 'Accès aux fichiers' },
            { key: 'networkAccess', icon: '🌐', label: 'Accès réseau' },
            { key: 'databaseAccess', icon: '🗄️', label: 'Accès base de données' },
          ].map((permission) => (
            <label
              key={permission.key}
              className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-surface-light cursor-pointer transition-colors"
            >
              <input
                type="checkbox"
                checked={formData.permissions[permission.key]}
                onChange={() => onPermissionToggle(permission.key)}
                className="w-4 h-4"
              />
              <span className="text-xl">{permission.icon}</span>
              <span className="text-text-primary">{permission.label}</span>
            </label>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
