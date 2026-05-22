export default function Input({
  label,
  error,
  className = '',
  ...props
}) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-primary mb-1.5">
          {label}
        </label>
      )}
      <input
        className={`
          w-full rounded-xl border border-primary/15 bg-cream/30 px-4 py-2.5
          text-primary placeholder:text-teal/40
          focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive
          transition-all duration-200
          ${error ? 'border-rose' : ''}
        `}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-rose">{error}</p>}
    </div>
  );
}
