import { motion } from 'framer-motion';
import { useState } from 'react';
import { Button, Card, Badge } from '@components/ui';

export default function AgentTest({ agent, onClose }) {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(null);

  const handleTest = async () => {
    if (!prompt.trim()) {
      alert('Veuillez entrer un prompt');
      return;
    }

    setLoading(true);
    setError(null);
    setResponse('');
    setStreamedText('');
    const startTime = Date.now();

    try {
      if (streaming) {
        // Mode streaming
        await window.electron.orchestrator.executeTask(
          agent.id,
          prompt,
          {
            stream: true,
            onProgress: (data) => {
              setStreamedText(data.fullText);
            },
          }
        );
        setResponse(streamedText);
      } else {
        // Mode normal
        const result = await window.electron.orchestrator.executeTask(
          agent.id,
          prompt,
          { stream: false }
        );
        setResponse(result.result);
      }

      const endTime = Date.now();
      setDuration(endTime - startTime);
    } catch (err) {
      console.error('Task execution failed:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setPrompt('');
    setResponse('');
    setStreamedText('');
    setDuration(0);
    setError(null);
  };

  const examplePrompts = [
    'Explique-moi le concept de récursion en programmation',
    'Écris un poème sur l\'intelligence artificielle',
    'Donne-moi 5 idées de noms pour une startup tech',
    'Résume les avantages du machine learning',
    'Crée un plan de contenu pour un blog tech',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-4xl mx-4 bg-surface rounded-lg shadow-xl border border-border max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🧪</span>
            <div>
              <h2 className="text-xl font-bold text-text-primary">
                Tester l'Agent
              </h2>
              <p className="text-sm text-text-secondary">
                {agent.name} • {agent.role}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            <span className="text-2xl">×</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Agent Info */}
          <Card className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-text-secondary text-sm">Modèle</span>
              <Badge variant="primary">{agent.model_name}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-secondary text-sm">Temperature</span>
              <span className="text-text-primary font-medium">
                {agent.temperature}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-secondary text-sm">Max Tokens</span>
              <span className="text-text-primary font-medium">
                {agent.max_tokens}
              </span>
            </div>
          </Card>

          {/* Example Prompts */}
          <div>
            <p className="text-sm text-text-secondary mb-2">
              Exemples de prompts :
            </p>
            <div className="flex flex-wrap gap-2">
              {examplePrompts.map((example, idx) => (
                <button
                  key={idx}
                  onClick={() => setPrompt(example)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-surface-light hover:bg-primary/10 text-text-secondary hover:text-primary transition-colors border border-border"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Input */}
          <div>
            <label className="block text-text-secondary text-sm font-medium mb-2">
              Votre Prompt
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Posez une question ou donnez une instruction à l'agent..."
              className="w-full px-4 py-3 bg-surface-light border border-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary transition-all resize-none"
              rows={4}
              disabled={loading}
            />
          </div>

          {/* Streaming Toggle */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="streaming"
              checked={streaming}
              onChange={(e) => setStreaming(e.target.checked)}
              disabled={loading}
              className="w-4 h-4"
            />
            <label htmlFor="streaming" className="text-text-secondary text-sm">
              Mode streaming (réponse en temps réel)
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="primary"
              onClick={handleTest}
              disabled={loading || !prompt.trim()}
              className="flex-1"
            >
              {loading ? '⏳ Exécution...' : '▶️ Exécuter'}
            </Button>
            <Button
              variant="ghost"
              onClick={handleClear}
              disabled={loading}
            >
              🗑️ Effacer
            </Button>
          </div>

          {/* Response */}
          {(response || streamedText || error) && (
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-text-primary">
                  Réponse
                </h3>
                {duration > 0 && !loading && (
                  <Badge variant="info">{duration}ms</Badge>
                )}
              </div>

              {error ? (
                <div className="p-4 rounded-lg bg-error/10 border border-error">
                  <p className="text-error font-medium mb-1">Erreur</p>
                  <p className="text-text-secondary text-sm">{error}</p>
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-surface-light border border-border">
                  <p className="text-text-primary whitespace-pre-wrap">
                    {streaming ? streamedText : response}
                    {loading && streaming && (
                      <span className="inline-block w-2 h-4 ml-1 bg-primary animate-pulse" />
                    )}
                  </p>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
