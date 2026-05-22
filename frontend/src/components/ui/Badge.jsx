const styles = {
  default: 'bg-cream text-primary border-primary/10',
  success: 'bg-olive/15 text-primary border-olive/30',
  warning: 'bg-rose/15 text-primary border-rose/30',
  info: 'bg-teal/10 text-teal border-teal/20',
};

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium border ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
