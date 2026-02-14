import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useSystemStore } from '@store/systemStore';
import { Card, Badge, ProgressBar } from '@components/ui';

export default function SystemInfo() {
  const { systemInfo, fetchSystemInfo } = useSystemStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSystemInfo = async () => {
      setLoading(true);
      await fetchSystemInfo();
      setLoading(false);
    };

    loadSystemInfo();

    // Refresh every 5 seconds
    const interval = setInterval(fetchSystemInfo, 5000);
    return () => clearInterval(interval);
  }, [fetchSystemInfo]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-6xl mb-4">⚙️</div>
          <p className="text-text-secondary">Détection du système...</p>
        </div>
      </div>
    );
  }

  if (!systemInfo) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <p className="text-text-primary font-semibold mb-2">Erreur de détection</p>
          <p className="text-text-secondary">Impossible de récupérer les informations système</p>
        </div>
      </div>
    );
  }

  const ramUsagePercent = Math.round(
    ((systemInfo.totalMemory - systemInfo.freeMemory) / systemInfo.totalMemory) * 100
  );

  const ramTotalGB = Math.round(systemInfo.totalMemory / (1024 ** 3) * 10) / 10;
  const ramFreeGB = Math.round(systemInfo.freeMemory / (1024 ** 3) * 10) / 10;
  const ramUsedGB = Math.round((systemInfo.totalMemory - systemInfo.freeMemory) / (1024 ** 3) * 10) / 10;

  // Déterminer le mode recommandé
  const getRecommendedMode = (freeGB) => {
    if (freeGB < 8) return { mode: 'ultra-light', color: 'error', icon: '🔴' };
    if (freeGB < 16) return { mode: 'balanced', color: 'warning', icon: '🟡' };
    if (freeGB < 32) return { mode: 'performance', color: 'info', icon: '🔵' };
    return { mode: 'beast', color: 'success', icon: '🟢' };
  };

  const recommendedMode = getRecommendedMode(ramFreeGB);

  // Déterminer la couleur de la barre RAM
  const getRamBarVariant = (percent) => {
    if (percent > 90) return 'error';
    if (percent > 70) return 'warning';
    return 'success';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-text-primary">Informations Système</h1>
        <Badge variant={recommendedMode.color}>
          {recommendedMode.icon} Mode recommandé : {recommendedMode.mode}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* RAM Card */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
              <span className="text-2xl">🧠</span>
              Mémoire RAM
            </h2>
            <Badge variant={getRamBarVariant(ramUsagePercent)}>
              {ramUsagePercent}%
            </Badge>
          </div>

          <ProgressBar 
            value={ramUsagePercent} 
            max={100} 
            variant={getRamBarVariant(ramUsagePercent)}
            size="lg"
          />

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="text-center">
              <p className="text-text-secondary text-sm">Total</p>
              <p className="text-text-primary font-semibold text-lg">{ramTotalGB} GB</p>
            </div>
            <div className="text-center">
              <p className="text-text-secondary text-sm">Utilisée</p>
              <p className="text-text-primary font-semibold text-lg">{ramUsedGB} GB</p>
            </div>
            <div className="text-center">
              <p className="text-text-secondary text-sm">Libre</p>
              <p className="text-text-primary font-semibold text-lg">{ramFreeGB} GB</p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <div className="flex items-start gap-3">
              <span className="text-xl">{recommendedMode.icon}</span>
              <div>
                <p className="text-text-primary font-medium">
                  Mode {recommendedMode.mode} recommandé
                </p>
                <p className="text-text-secondary text-sm mt-1">
                  {ramFreeGB < 8 && "RAM limitée. Utilisez des modèles légers."}
                  {ramFreeGB >= 8 && ramFreeGB < 16 && "RAM suffisante pour 1-2 modèles moyens."}
                  {ramFreeGB >= 16 && ramFreeGB < 32 && "RAM confortable pour 2-3 modèles."}
                  {ramFreeGB >= 32 && "RAM excellente pour mode multi-agents."}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* CPU Card */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
              <span className="text-2xl">⚡</span>
              Processeur
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-text-secondary text-sm">Modèle</p>
              <p className="text-text-primary font-medium">
                {systemInfo.cpus && systemInfo.cpus[0] ? systemInfo.cpus[0].model : 'Non détecté'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-text-secondary text-sm">Cœurs</p>
                <p className="text-text-primary font-semibold text-lg">
                  {systemInfo.cpus ? systemInfo.cpus.length : 0}
                </p>
              </div>
              <div>
                <p className="text-text-secondary text-sm">Architecture</p>
                <p className="text-text-primary font-semibold text-lg">
                  {systemInfo.arch || 'x64'}
                </p>
              </div>
            </div>

            {systemInfo.cpus && systemInfo.cpus[0] && (
              <div>
                <p className="text-text-secondary text-sm">Fréquence</p>
                <p className="text-text-primary font-medium">
                  {systemInfo.cpus[0].speed} MHz
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-border">
            <div className="flex items-start gap-3">
              <span className="text-xl">💡</span>
              <div>
                <p className="text-text-primary font-medium">Recommandation</p>
                <p className="text-text-secondary text-sm mt-1">
                  {systemInfo.cpus && systemInfo.cpus.length >= 8
                    ? "CPU puissant. Excellent pour inférence locale."
                    : systemInfo.cpus && systemInfo.cpus.length >= 4
                    ? "CPU correct pour modèles petits/moyens."
                    : "CPU limité. Préférez des modèles quantizés."}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Platform Card */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
              <span className="text-2xl">💻</span>
              Plateforme
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-text-secondary text-sm">Système d'exploitation</p>
              <p className="text-text-primary font-medium">
                {systemInfo.platform === 'darwin' && '🍎 macOS'}
                {systemInfo.platform === 'win32' && '🪟 Windows'}
                {systemInfo.platform === 'linux' && '🐧 Linux'}
                {!['darwin', 'win32', 'linux'].includes(systemInfo.platform) && systemInfo.platform}
              </p>
            </div>

            <div>
              <p className="text-text-secondary text-sm">Architecture</p>
              <p className="text-text-primary font-medium">
                {systemInfo.arch}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <div className="flex items-start gap-3">
              <span className="text-xl">ℹ️</span>
              <div>
                <p className="text-text-primary font-medium">Compatibilité Ollama</p>
                <p className="text-text-secondary text-sm mt-1">
                  Votre système est compatible avec Ollama.
                  {systemInfo.platform === 'darwin' && " Installez via Homebrew ou DMG."}
                  {systemInfo.platform === 'win32' && " Installez via l'installateur Windows."}
                  {systemInfo.platform === 'linux' && " Installez via curl ou package manager."}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Recommendations Card */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
              <span className="text-2xl">🎯</span>
              Recommandations
            </h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-surface-light rounded-lg">
              <span className="text-xl">📦</span>
              <div>
                <p className="text-text-primary font-medium">Modèles recommandés</p>
                <p className="text-text-secondary text-sm mt-1">
                  {ramFreeGB < 8 && "Llama 3.2 3B, Phi 3.5 Mini (< 4GB)"}
                  {ramFreeGB >= 8 && ramFreeGB < 16 && "Llama 3.2 3B, Mistral 7B, CodeLlama 7B"}
                  {ramFreeGB >= 16 && ramFreeGB < 32 && "Llama 3.1 8B, Mixtral 8x7B, CodeLlama 13B"}
                  {ramFreeGB >= 32 && "Llama 3.1 70B, Mixtral 8x22B, tous modèles supportés"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-surface-light rounded-lg">
              <span className="text-xl">👥</span>
              <div>
                <p className="text-text-primary font-medium">Agents simultanés</p>
                <p className="text-text-secondary text-sm mt-1">
                  {ramFreeGB < 8 && "Maximum 1 agent à la fois"}
                  {ramFreeGB >= 8 && ramFreeGB < 16 && "2-3 agents recommandés"}
                  {ramFreeGB >= 16 && ramFreeGB < 32 && "3-5 agents confortablement"}
                  {ramFreeGB >= 32 && "5-10 agents en mode équipe"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-surface-light rounded-lg">
              <span className="text-xl">🔥</span>
              <div>
                <p className="text-text-primary font-medium">Cache HOT/WARM</p>
                <p className="text-text-secondary text-sm mt-1">
                  {ramFreeGB < 8 && "1 modèle HOT, pas de WARM"}
                  {ramFreeGB >= 8 && ramFreeGB < 16 && "1 HOT + 1 WARM"}
                  {ramFreeGB >= 16 && ramFreeGB < 32 && "1 HOT + 2-3 WARM"}
                  {ramFreeGB >= 32 && "2 HOT + 3-4 WARM"}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom info */}
      <div className="mt-6 p-4 bg-surface rounded-lg border border-border">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🔄</span>
          <div>
            <p className="text-text-primary font-medium">Mise à jour automatique</p>
            <p className="text-text-secondary text-sm">
              Les informations sont actualisées toutes les 5 secondes
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
