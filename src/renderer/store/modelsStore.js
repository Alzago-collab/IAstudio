import { create } from 'zustand';

export const useModelsStore = create((set) => ({
  models: [],
  isLoading: false,
  error: null,

  fetchModels: async () => {
    set({ isLoading: true, error: null });
    try {
      const result = await window.electron.ollama.listModels();
      // Ollama retourne { models: [...] }
      const modelsList = result.models || [];
      set({ models: modelsList, isLoading: false });
    } catch (error) {
      console.error('Failed to fetch models:', error);
      set({ error: error.message, isLoading: false, models: [] });
    }
  },

  addModel: (model) => set((state) => ({ models: [...state.models, model] })),
  
  removeModel: (modelName) => set((state) => ({
    models: state.models.filter((m) => m.name !== modelName),
  })),
}));
