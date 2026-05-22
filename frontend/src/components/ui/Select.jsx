export default function Select({
  label,
  error,
  options = [],
  placeholder = 'Select...',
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
      <select
        className={`
          w-full rounded-xl border border-primary/15 bg-cream/30 px-4 py-2.5
          text-primary focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive
          transition-all duration-200
          ${error ? 'border-rose' : ''}
        `}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-sm text-rose">{error}</p>}
    </div>
  );
}
