export default function Badge({ 
  children,
  variant = 'info',
  className = '',
  ...props 
}) {
  const baseClasses = 'badge';
  
  const variants = {
    success: 'badge-success',
    warning: 'badge-warning',
    error: 'badge-error',
    info: 'badge-info',
  };

  return (
    <span 
      className={`${baseClasses} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const statusConfig = {
    active: { variant: 'success', icon: '🟢', label: 'Actif' },
    busy: { variant: 'warning', icon: '🟡', label: 'Occupé' },
    available: { variant: 'info', icon: '⚪', label: 'Disponible' },
    offline: { variant: 'error', icon: '⚫', label: 'Hors ligne' },
  };

  const config = statusConfig[status] || statusConfig.offline;

  return (
    <Badge variant={config.variant}>
      <span className="mr-1">{config.icon}</span>
      {config.label}
    </Badge>
  );
}
