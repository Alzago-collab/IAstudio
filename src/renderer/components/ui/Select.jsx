export default function Select({ 
  options = [],
  value,
  onChange,
  placeholder = 'Sélectionner...',
  disabled = false,
  error = false,
  className = '',
  ...props 
}) {
  const baseClasses = 'input cursor-pointer';
  const errorClasses = error ? 'border-error focus:border-error focus:ring-error' : '';
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : '';

  return (
    <select
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`${baseClasses} ${errorClasses} ${disabledClasses} ${className}`}
      {...props}
    >
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((option) => (
        <option 
          key={option.value} 
          value={option.value}
        >
          {option.label}
        </option>
      ))}
    </select>
  );
}
