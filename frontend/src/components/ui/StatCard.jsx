export default function StatCard({ label, value, icon: Icon, accent = 'olive' }) {
  const accents = {
    olive: 'bg-olive/15 text-olive',
    teal: 'bg-teal/10 text-teal',
    rose: 'bg-rose/15 text-rose',
    primary: 'bg-primary/10 text-primary',
  };

  return (
    <div className="bg-white rounded-xl shadow-card p-5 border border-primary/5 card-interactive group">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-teal/80">
            {label}
          </p>
          <p className="text-xl font-bold text-primary mt-1 truncate group-hover:text-teal transition-colors">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-xl ${accents[accent]}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
