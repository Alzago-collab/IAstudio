import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Badge } from '@components/ui';

export default function Tutorial() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState([]);

  const steps = [
    {
      id: 'welcome',
      title: 'Bienvenue sur IAstudio ! 👋',
      icon: '🎉',
      description: 'Votre plateforme de gestion d\'agents IA collaboratifs',
      content: (
        <div className="space-y-4">
          <p className="text-text-primary">
            IAstudio vous permet de créer, gérer et orchestrer des agents IA
            qui peuvent travailler seuls ou en équipe pour accomplir des tâches complexes.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <Card className="text-center p-4">
              <div className="text-3xl mb-2">🤖</div>
              <p className="font-medium text-text-primary">Agents IA</p>
              <p className="text-sm text-text-secondary">
                Créez des agents spécialisés
              </p>
            </Card>
            <Card className="text-center p-4">
              <div className="text-3xl mb-2">👥</div>
              <p className="font-medium text-text-primary">Équipes</p>
              <p className="text-sm text-text-secondary">
                Organisez vos agents en équipes
              </p>
            </Card>
            <Card className="text-center p-4">
              <div className="text-3xl mb-2">🎯</div>
              <p className="font-medium text-text-primary">Missions</p>
              <p className="text-sm text-text-secondary">
                Assignez des tâches complexes
              </p>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: 'install-model',
      title: 'Étape 1 : Installer un modèle IA',
      icon: '🧠',
      description: 'Téléchargez votre premier modèle Ollama',
      content: (
        <div className="space-y-4">
          <p className="text-text-primary">
            Les modèles sont les "cerveaux" de vos agents. Vous devez installer
            au moins un modèle pour commencer.
          </p>
          <div className="bg-surface-light p-4 rounded-lg border border-border">
            <p className="text-text-secondary text-sm mb-2">Recommandations :</p>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Badge variant="success">Débutant</Badge>
                <span className="text-text-primary">
                  <strong>mistral:7b</strong> - Léger et rapide (4 GB RAM)
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="info">Intermédiaire</Badge>
                <span className="text-text-primary">
                  <strong>llama3.1:8b</strong> - Équilibré (8 GB RAM)
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="warning">Avancé</Badge>
                <span className="text-text-primary">
                  <strong>qwen2.5:14b</strong> - Puissant (16 GB RAM)
                </span>
              </li>
            </ul>
          </div>
          <Button
            variant="primary"
            onClick={() => navigate('/models')}
            className="w-full"
          >
            📦 Aller sur la page Modèles
          </Button>
        </div>
      ),
    },
    {
      id: 'create-agent',
      title: 'Étape 2 : Créer votre premier agent',
      icon: '🤖',
      description: 'Configurez un agent avec un rôle spécifique',
      content: (
        <div className="space-y-4">
          <p className="text-text-primary">
            Un agent est une IA spécialisée dans un domaine. Vous pouvez créer
            différents agents pour différentes tâches.
          </p>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-surface-light rounded-lg">
              <span className="text-2xl">🎨</span>
              <div>
                <p className="font-medium text-text-primary">Designer</p>
                <p className="text-sm text-text-secondary">
                  Suggestions UI/UX, palettes de couleurs, wireframes
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-surface-light rounded-lg">
              <span className="text-2xl">💻</span>
              <div>
                <p className="font-medium text-text-primary">Développeur</p>
                <p className="text-sm text-text-secondary">
                  Code, debugging, architecture, revue de code
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-surface-light rounded-lg">
              <span className="text-2xl">✍️</span>
              <div>
                <p className="font-medium text-text-primary">Rédacteur</p>
                <p className="text-sm text-text-secondary">
                  Articles, blogs, documentation, copywriting
                </p>
              </div>
            </div>
          </div>
          <Button
            variant="primary"
            onClick={() => navigate('/agents')}
            className="w-full"
          >
            🤖 Créer mon premier agent
          </Button>
        </div>
      ),
    },
    {
      id: 'test-agent',
      title: 'Étape 3 : Tester votre agent',
      icon: '🧪',
      description: 'Vérifiez que tout fonctionne correctement',
      content: (
        <div className="space-y-4">
          <p className="text-text-primary">
            Une fois votre agent créé, testez-le avec différents prompts pour
            voir comment il répond.
          </p>
          <div className="bg-surface-light p-4 rounded-lg border border-border">
            <p className="text-text-secondary text-sm mb-2">
              Exemples de prompts à tester :
            </p>
            <ul className="space-y-2 text-sm">
              <li className="text-text-primary">
                • "Explique-moi le concept de récursion en programmation"
              </li>
              <li className="text-text-primary">
                • "Donne-moi 5 idées de noms pour une startup tech"
              </li>
              <li className="text-text-primary">
                • "Écris un court poème sur l'intelligence artificielle"
              </li>
            </ul>
          </div>
          <div className="bg-primary/10 p-4 rounded-lg border border-primary">
            <p className="text-sm text-text-primary">
              💡 <strong>Astuce :</strong> Activez le mode streaming pour voir
              la réponse en temps réel, mot par mot !
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'create-team',
      title: 'Étape 4 : Créer une équipe (Optionnel)',
      icon: '👥',
      description: 'Faites collaborer plusieurs agents',
      content: (
        <div className="space-y-4">
          <p className="text-text-primary">
            Les équipes permettent à plusieurs agents de travailler ensemble
            sur des projets complexes.
          </p>
          <div className="space-y-3">
            <Card className="p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">➡️</span>
                <p className="font-medium text-text-primary">Séquentiel</p>
              </div>
              <p className="text-sm text-text-secondary">
                Agent 1 fait son travail, puis passe le résultat à Agent 2, etc.
              </p>
            </Card>
            <Card className="p-4 opacity-50">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">⚡</span>
                <p className="font-medium text-text-primary">
                  Parallèle <Badge variant="info">Phase 2</Badge>
                </p>
              </div>
              <p className="text-sm text-text-secondary">
                Tous les agents travaillent en même temps sur différentes parties.
              </p>
            </Card>
          </div>
          <Button
            variant="secondary"
            onClick={() => navigate('/teams')}
            className="w-full"
          >
            👥 Explorer les équipes
          </Button>
        </div>
      ),
    },
    {
      id: 'dashboard',
      title: 'Tableau de Bord',
      icon: '📊',
      description: 'Suivez vos performances',
      content: (
        <div className="space-y-4">
          <p className="text-text-primary">
            Le dashboard vous donne une vue d'ensemble de votre environnement IA :
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-surface-light rounded-lg">
              <div className="text-2xl mb-1">🤖</div>
              <p className="text-xs text-text-secondary">Agents créés</p>
            </div>
            <div className="p-3 bg-surface-light rounded-lg">
              <div className="text-2xl mb-1">🎯</div>
              <p className="text-xs text-text-secondary">Taux de succès</p>
            </div>
            <div className="p-3 bg-surface-light rounded-lg">
              <div className="text-2xl mb-1">⏱️</div>
              <p className="text-xs text-text-secondary">Durée moyenne</p>
            </div>
            <div className="p-3 bg-surface-light rounded-lg">
              <div className="text-2xl mb-1">🧠</div>
              <p className="text-xs text-text-secondary">Modèles installés</p>
            </div>
          </div>
          <Button
            variant="primary"
            onClick={() => navigate('/dashboard')}
            className="w-full"
          >
            📊 Voir le Dashboard
          </Button>
        </div>
      ),
    },
    {
      id: 'completed',
      title: 'Vous êtes prêt ! 🎉',
      icon: '✅',
      description: 'Commencez à utiliser IAstudio',
      content: (
        <div className="space-y-4">
          <p className="text-text-primary text-lg">
            Félicitations ! Vous savez maintenant comment utiliser IAstudio.
          </p>
          <div className="bg-success/10 p-4 rounded-lg border border-success">
            <p className="text-success font-medium mb-2">
              ✅ Ce que vous pouvez faire maintenant :
            </p>
            <ul className="space-y-1 text-sm text-text-primary">
              <li>• Créer plusieurs agents spécialisés</li>
              <li>• Les tester avec différents prompts</li>
              <li>• Former des équipes pour des projets complexes</li>
              <li>• Suivre vos performances dans le dashboard</li>
              <li>• Ajuster les paramètres dans Settings</li>
            </ul>
          </div>
          <div className="bg-primary/10 p-4 rounded-lg border border-primary">
            <p className="text-sm text-text-primary">
              💡 <strong>Astuce :</strong> Vous pouvez désactiver le mode tutoriel
              dans les paramètres une fois que vous êtes à l'aise.
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => navigate('/settings')}
              className="flex-1"
            >
              ⚙️ Paramètres
            </Button>
            <Button
              variant="primary"
              onClick={() => navigate('/dashboard')}
              className="flex-1"
            >
              🚀 Commencer
            </Button>
          </div>
        </div>
      ),
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCompleted([...completed, steps[currentStep].id]);
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    navigate('/dashboard');
  };

  const handleJumpTo = (index) => {
    setCurrentStep(index);
  };

  const currentStepData = steps[currentStep];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            Guide de Démarrage
          </h1>
          <p className="text-text-secondary">
            Apprenez à utiliser IAstudio en quelques minutes
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-4 space-y-2">
              {steps.map((step, index) => (
                <button
                  key={step.id}
                  onClick={() => handleJumpTo(index)}
                  className={`w-full text-left p-3 rounded-lg transition-all ${
                    index === currentStep
                      ? 'bg-primary text-white'
                      : completed.includes(step.id)
                      ? 'bg-success/10 text-text-primary'
                      : 'hover:bg-surface-light text-text-secondary'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{step.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {step.title}
                      </p>
                    </div>
                    {completed.includes(step.id) && (
                      <span className="text-success">✓</span>
                    )}
                  </div>
                </button>
              ))}
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="p-8">
                  {/* Step Header */}
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-5xl">{currentStepData.icon}</span>
                      <div>
                        <h2 className="text-2xl font-bold text-text-primary">
                          {currentStepData.title}
                        </h2>
                        <p className="text-text-secondary">
                          {currentStepData.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Step Content */}
                  <div className="mb-8">{currentStepData.content}</div>

                  {/* Navigation */}
                  <div className="flex justify-between items-center pt-6 border-t border-border">
                    <div>
                      {currentStep > 0 && (
                        <Button variant="ghost" onClick={handlePrevious}>
                          ← Précédent
                        </Button>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <Button variant="secondary" onClick={handleSkip}>
                        Passer
                      </Button>
                      {currentStep < steps.length - 1 ? (
                        <Button variant="primary" onClick={handleNext}>
                          Suivant →
                        </Button>
                      ) : (
                        <Button
                          variant="primary"
                          onClick={() => navigate('/dashboard')}
                        >
                          🚀 Commencer
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="mt-4 text-center text-sm text-text-secondary">
                    {currentStep + 1} / {steps.length}
                  </div>
                </Card>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
