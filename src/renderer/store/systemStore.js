import { create } from 'zustand';

export const useSystemStore = create((set) => ({
  systemInfo: null,
  isLoading: false,
  error: null,

  fetchSystemInfo: async () => {
    set({ isLoading: true, error: null });
    try {
      const info = await window.electron.getSystemInfo();
      set({ systemInfo: info, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  getRecommendedMode: () => {
    const { systemInfo } = useSystemStore.getState();
    if (!systemInfo) return 'unknown';

    const freeGB = systemInfo.freeMemory / (1024 ** 3);
    if (freeGB < 8) return 'ultra-light';
    if (freeGB < 16) return 'balanced';
    if (freeGB < 32) return 'performance';
    return 'beast';
  },
}));
