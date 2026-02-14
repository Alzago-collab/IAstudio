import { create } from 'zustand';

const useToastStore = create((set, get) => ({
  toasts: [],

  // Add a toast notification
  addToast: (toast) => {
    const id = `toast_${Date.now()}`;
    const newToast = {
      id,
      type: toast.type || 'info', // success, error, warning, info
      title: toast.title,
      message: toast.message,
      duration: toast.duration || 3000,
      action: toast.action || null,
    };

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    // Auto-remove after duration
    if (newToast.duration > 0) {
      setTimeout(() => {
        get().removeToast(id);
      }, newToast.duration);
    }

    return id;
  },

  // Remove a toast
  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  // Clear all toasts
  clearToasts: () => {
    set({ toasts: [] });
  },

  // Helper methods
  success: (title, message, options = {}) => {
    return get().addToast({ type: 'success', title, message, ...options });
  },

  error: (title, message, options = {}) => {
    return get().addToast({ type: 'error', title, message, ...options });
  },

  warning: (title, message, options = {}) => {
    return get().addToast({ type: 'warning', title, message, ...options });
  },

  info: (title, message, options = {}) => {
    return get().addToast({ type: 'info', title, message, ...options });
  },
}));

export default useToastStore;
