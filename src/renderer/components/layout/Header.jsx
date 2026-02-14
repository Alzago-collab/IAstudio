import { useSystemStore } from '@store/systemStore';
import { useEffect } from 'react';

export default function Header() {
  const { systemInfo, fetchSystemInfo } = useSystemStore();

  useEffect(() => {
    fetchSystemInfo();
    const interval = setInterval(fetchSystemInfo, 5000);
    return () => clearInterval(interval);
  }, [fetchSystemInfo]);

  const ramUsagePercent = systemInfo
    ? Math.round(((systemInfo.totalMemory - systemInfo.freeMemory) / systemInfo.totalMemory) * 100)
    : 0;

  return (
    <header className="h-16 bg-surface border-b border-border flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-text-primary">Bienvenue dans IAstudio</h2>
      </div>

      {/* System Info */}
      <div className="flex items-center gap-6">
        {systemInfo && (
          <>
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-secondary">RAM:</span>
              <div className="w-24 h-2 bg-surface-light rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    ramUsagePercent > 90 ? 'bg-error' : ramUsagePercent > 70 ? 'bg-warning' : 'bg-success'
                  }`}
                  style={{ width: `${ramUsagePercent}%` }}
                />
              </div>
              <span className="text-xs text-text-secondary">{ramUsagePercent}%</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-text-secondary">CPU:</span>
              <span className="text-xs text-text-primary">{systemInfo.cpus?.length || 0} cores</span>
            </div>
          </>
        )}

        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
          <span className="text-xs text-text-secondary">Online</span>
        </div>
      </div>
    </header>
  );
}
