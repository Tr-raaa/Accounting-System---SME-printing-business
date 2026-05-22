export default function Loading({ message = 'Loading...', variant = 'spinner' }) {
  if (variant === 'inline') {
    return (
      <span className="inline-flex items-center gap-2 text-sm text-teal">
        <span className="w-4 h-4 border-2 border-olive/30 border-t-olive rounded-full animate-spin" />
        {message}
      </span>
    );
  }

  return (
    <div
      className="flex flex-col items-center justify-center py-16 gap-4"
      role="status"
      aria-live="polite"
    >
      <div className="relative">
        <div className="w-12 h-12 border-3 border-olive/20 border-t-olive rounded-full animate-spin" />
      </div>
      <p className="text-sm text-teal font-medium">{message}</p>
    </div>
  );
}
