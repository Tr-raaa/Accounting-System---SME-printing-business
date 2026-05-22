import { Inbox } from 'lucide-react';

export default function EmptyState({
  title = 'Tidak ada data',
  message,
  action,
  icon: Icon = Inbox,
}) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center animate-in">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cream to-white flex items-center justify-center mb-4 shadow-card border border-primary/5">
        <Icon className="w-8 h-8 text-olive/50" />
      </div>
      <p className="font-semibold text-primary text-base">{title}</p>
      {message && (
        <p className="text-sm text-teal/70 mt-2 max-w-sm leading-relaxed">{message}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
