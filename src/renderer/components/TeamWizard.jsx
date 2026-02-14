import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button, Input, Badge } from '@components/ui';

export default function TeamWizard({ isOpen, onClose, onComplete }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    workflowType: 'sequential',
    selectedAgents: [],
  });
  const [agents, setAgents] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      loadAgents();
    }
  }, [isOpen]);

  const loadAgents = async () => {
    try {
      const result = await window.electron.db.getAll('agents', {});
      setAgents(result || []);
    } catch (error) {
      console.error('Failed to load agents:', error);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const toggleAgent = (agentId) => {
    setFormData(prev => ({
      ...prev,
      selectedAgents: prev.selectedAgents.includes(agentId)
        ? prev.selectedAgents.filter(id => id !== agentId)
        : [...prev.selectedAgents, agentId],
    }));
  };

  const validateStep = (currentStep) => {
    const newErrors = {};

    if (currentStep === 1) {
      if (!formData.name.trim()) {
        newErrors.name = 'Le nom est requis';
      }
    }

    if (currentStep === 2) {
      if (formData.selectedAgents.length === 0) {
        newErrors.agents = 'Sélectionnez au moins un agent';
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
      description: '',
      workflowType: 'sequential',
      selectedAgents: [],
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
                Créer une Équipe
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
                agents={agents}
                onToggleAgent={toggleAgent}
              />
            )}
            {step === 3 && (
              <Step3
                formData={formData}
                errors={errors}
                onChange={handleChange}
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
            {step === 3 ? '✅ Créer l\'équipe' : 'Suivant →'}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

// ============================================================================
// STEP 1 : Informations de base
// ============================================================================
function Step1({ formData, errors, onChange }) {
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
          👥 Informations de l'équipe
        </h3>
        <p className="text-text-secondary text-sm">
          Donnez un nom et une description à votre équipe.
        </p>
      </div>

      {/* Nom */}
      <div>
        <label className="block text-text-secondary text-sm font-medium mb-2">
          Nom de l'équipe <span className="text-error">*</span>
        </label>
        <Input
          value={formData.name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="Ex: Content Team, Dev Squad, Research Group..."
          error={errors.name}
        />
        {errors.name && (
          <p className="text-error text-sm mt-1">{errors.name}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-text-secondary text-sm font-medium mb-2">
          Description (optionnel)
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => onChange('description', e.target.value)}
          placeholder="Décrivez l'objectif de cette équipe..."
          className="w-full px-4 py-3 bg-surface-light border border-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary transition-all resize-none"
          rows={4}
        />
        <p className="text-text-secondary text-xs mt-1">
          {formData.description.length} / 300 caractères
        </p>
      </div>
    </motion.div>
  );
}

// ============================================================================
// STEP 2 : Sélection des agents
// ============================================================================
function Step2({ formData, errors, agents, onToggleAgent }) {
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
          🤖 Sélection des agents
        </h3>
        <p className="text-text-secondary text-sm">
          Choisissez les agents qui feront partie de cette équipe.
        </p>
      </div>

      {agents.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">🤖</div>
          <p className="text-text-primary font-medium mb-2">
            Aucun agent disponible
          </p>
          <p className="text-text-secondary text-sm">
            Créez des agents d'abord
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {agents.map((agent) => {
            const isSelected = formData.selectedAgents.includes(agent.id);
            return (
              <button
                key={agent.id}
                onClick={() => onToggleAgent(agent.id)}
                className={`w-full p-4 rounded-lg border transition-all text-left ${
                  isSelected
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50 hover:bg-surface-light'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="text-3xl">
                      {agent.mode === 'solo' ? '🎯' : agent.mode === 'team' ? '👥' : '🤝'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-text-primary font-medium">
                        {agent.name}
                      </p>
                      <p className="text-text-secondary text-sm truncate">
                        {agent.role}
                      </p>
                    </div>
                  </div>
                  {isSelected && (
                    <Badge variant="primary">✓ Sélectionné</Badge>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {errors.agents && (
        <p className="text-error text-sm">{errors.agents}</p>
      )}

      <div className="text-sm text-text-secondary">
        {formData.selectedAgents.length} agent(s) sélectionné(s)
      </div>
    </motion.div>
  );
}

// ============================================================================
// STEP 3 : Type de workflow
// ============================================================================
function Step3({ formData, errors, onChange }) {
  const workflows = [
    {
      value: 'sequential',
      icon: '➡️',
      label: 'Séquentiel',
      description: 'Les agents travaillent l\'un après l\'autre',
      details: 'Agent 1 → Agent 2 → Agent 3',
    },
    {
      value: 'parallel',
      icon: '⚡',
      label: 'Parallèle',
      description: 'Tous les agents travaillent en même temps',
      details: 'Agent 1 + Agent 2 + Agent 3 simultanés',
    },
    {
      value: 'hierarchical',
      icon: '🏛️',
      label: 'Hiérarchique',
      description: 'Un coordinateur distribue aux spécialistes',
      details: 'Coordinateur → Spécialistes → Synthèse',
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
          🔄 Type de workflow
        </h3>
        <p className="text-text-secondary text-sm">
          Comment les agents de votre équipe doivent-ils collaborer ?
        </p>
      </div>

      <div className="space-y-3">
        {workflows.map((workflow) => (
          <button
            key={workflow.value}
            onClick={() => onChange('workflowType', workflow.value)}
            className={`w-full p-4 rounded-lg border transition-all text-left ${
              formData.workflowType === workflow.value
                ? 'border-primary bg-primary/10'
                : 'border-border hover:border-primary/50'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="text-3xl">{workflow.icon}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-text-primary font-medium">
                    {workflow.label}
                  </p>
                  {formData.workflowType === workflow.value && (
                    <Badge variant="primary">✓</Badge>
                  )}
                </div>
                <p className="text-text-secondary text-sm mb-2">
                  {workflow.description}
                </p>
                <p className="text-text-secondary text-xs italic">
                  {workflow.details}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="p-4 rounded-lg bg-surface-light border border-border">
        <p className="text-sm text-text-secondary">
          💡 <strong>Note :</strong> Les workflows Parallèle et Hiérarchique seront
          disponibles dans la Phase 2.
        </p>
      </div>
    </motion.div>
  );
}
