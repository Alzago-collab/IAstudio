export default function Card({ 
  children, 
  className = '',
  hover = false,
  ...props 
}) {
  const baseClasses = 'card';
  const hoverClasses = hover ? 'card-hover' : '';

  return (
    <div 
      className={`${baseClasses} ${hoverClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
