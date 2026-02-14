import { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback(({ 
    title, 
    message, 
    type = 'info',
    duration = 5000 
  }) => {
    const id = Date.now();
    const notification = { id, title, message, type };

    setNotifications((prev) => [...prev, notification]);

    if (duration > 0) {
      setTimeout(() => {
        removeNotification(id);
      }, duration);
    }

    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <NotificationContext.Provider value={{ addNotification, removeNotification }}>
      {children}
      <NotificationContainer notifications={notifications} onRemove={removeNotification} />
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
}

function NotificationContainer({ notifications, onRemove }) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm w-full">
      <AnimatePresence>
        {notifications.map((notification) => (
          <Notification
            key={notification.id}
            notification={notification}
            onClose={() => onRemove(notification.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

function Notification({ notification, onClose }) {
  const { title, message, type } = notification;

  const typeConfig = {
    success: {
      icon: '✅',
      bgColor: 'bg-success bg-opacity-10',
      borderColor: 'border-success',
      textColor: 'text-success',
    },
    error: {
      icon: '❌',
      bgColor: 'bg-error bg-opacity-10',
      borderColor: 'border-error',
      textColor: 'text-error',
    },
    warning: {
      icon: '⚠️',
      bgColor: 'bg-warning bg-opacity-10',
      borderColor: 'border-warning',
      textColor: 'text-warning',
    },
    info: {
      icon: 'ℹ️',
      bgColor: 'bg-info bg-opacity-10',
      borderColor: 'border-info',
      textColor: 'text-info',
    },
  };

  const config = typeConfig[type] || typeConfig.info;

  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      transition={{ duration: 0.3 }}
      className={`${config.bgColor} border-l-4 ${config.borderColor} p-4 rounded-lg shadow-lg backdrop-blur-sm`}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl">{config.icon}</span>
        <div className="flex-1">
          {title && (
            <h4 className={`font-semibold ${config.textColor} mb-1`}>
              {title}
            </h4>
          )}
          {message && (
            <p className="text-sm text-text-secondary">
              {message}
            </p>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-text-secondary hover:text-text-primary transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}

export default Notification;
