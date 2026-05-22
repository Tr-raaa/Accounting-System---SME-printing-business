export default function Card({ children, className = '', padding = true, interactive = false }) {
  return (
    <div
      className={`bg-white rounded-xl shadow-card border border-primary/5 transition-all duration-200
        ${interactive ? 'card-interactive' : 'hover:shadow-md'}
        ${padding ? 'p-6' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4">
      <div>
        {title && (
          <h3 className="text-lg font-semibold text-primary">{title}</h3>
        )}
        {subtitle && (
          <p className="text-sm text-teal/80 mt-0.5">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}
