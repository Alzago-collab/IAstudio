export default function ProgressBar({ 
  value = 0,
  max = 100,
  size = 'md',
  variant = 'primary',
  showLabel = false,
  className = '',
}) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const sizes = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  const variants = {
    primary: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    error: 'bg-error',
  };

  return (
    <div className={className}>
      <div className={`w-full bg-surface-light rounded-full overflow-hidden ${sizes[size]}`}>
        <div
          className={`h-full ${variants[variant]} transition-all duration-300 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <div className="text-xs text-text-secondary mt-1 text-right">
          {Math.round(percentage)}%
        </div>
      )}
    </div>
  );
}

export function ProgressBarWithLabel({ 
  value,
  max,
  label,
  ...props 
}) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-text-secondary">{label}</span>
        <span className="text-sm text-text-primary font-medium">
          {Math.round(percentage)}%
        </span>
      </div>
      <ProgressBar value={value} max={max} {...props} />
    </div>
  );
}
