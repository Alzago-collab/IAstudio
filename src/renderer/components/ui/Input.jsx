export default function Input({ 
  type = 'text',
  placeholder,
  value,
  onChange,
  disabled = false,
  error = false,
  className = '',
  ...props 
}) {
  const baseClasses = 'input';
  const errorClasses = error ? 'border-error focus:border-error focus:ring-error' : '';
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : '';

  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`${baseClasses} ${errorClasses} ${disabledClasses} ${className}`}
      {...props}
    />
  );
}

export function Textarea({ 
  placeholder,
  value,
  onChange,
  disabled = false,
  rows = 4,
  error = false,
  className = '',
  ...props 
}) {
  const baseClasses = 'input resize-none';
  const errorClasses = error ? 'border-error focus:border-error focus:ring-error' : '';
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : '';

  return (
    <textarea
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      rows={rows}
      className={`${baseClasses} ${errorClasses} ${disabledClasses} ${className}`}
      {...props}
    />
  );
}
