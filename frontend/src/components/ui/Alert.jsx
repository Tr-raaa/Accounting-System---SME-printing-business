import { AlertCircle, CheckCircle, Info } from 'lucide-react';

const styles = {
  error: 'bg-rose/10 border-rose/30 text-primary',
  success: 'bg-olive/10 border-olive/30 text-primary',
  info: 'bg-teal/5 border-teal/20 text-primary',
};

const icons = {
  error: AlertCircle,
  success: CheckCircle,
  info: Info,
};

export default function Alert({ variant = 'info', title, children, className = '' }) {
  const Icon = icons[variant];
  return (
    <div
      className={`flex gap-3 p-4 rounded-xl border text-sm ${styles[variant]} ${className}`}
      role="alert"
    >
      <Icon className={`w-5 h-5 flex-shrink-0 ${variant === 'error' ? 'text-rose' : variant === 'success' ? 'text-olive' : 'text-teal'}`} />
      <div>
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        {children}
      </div>
    </div>
  );
}
