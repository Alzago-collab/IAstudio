import { motion, AnimatePresence } from 'framer-motion';
import useToastStore from '@store/toastStore';
import { Button } from '@components/ui';

export default function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
      default:
        return 'ℹ️';
    }
  };

  const getStyles = (type) => {
    switch (type) {
      case 'success':
        return 'bg-success/10 border-success text-success';
      case 'error':
        return 'bg-error/10 border-error text-error';
      case 'warning':
        return 'bg-warning/10 border-warning text-warning';
      case 'info':
      default:
        return 'bg-info/10 border-info text-info';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-[9999] space-y-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto"
          >
            <div
              className={`min-w-[320px] max-w-md p-4 rounded-lg border-2 shadow-lg bg-surface ${getStyles(
                toast.type
              )}`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">
                  {getIcon(toast.type)}
                </span>
                <div className="flex-1 min-w-0">
                  {toast.title && (
                    <p className="font-semibold text-text-primary mb-1">
                      {toast.title}
                    </p>
                  )}
                  {toast.message && (
                    <p className="text-sm text-text-secondary">
                      {toast.message}
                    </p>
                  )}
                  {toast.action && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={toast.action.onClick}
                      className="mt-2"
                    >
                      {toast.action.label}
                    </Button>
                  )}
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="text-text-secondary hover:text-text-primary transition-colors flex-shrink-0"
                >
                  <span className="text-xl">×</span>
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
