export default function StatCard({ title, value, icon: Icon, sub }) {
  return (
    <div className="bg-dark-card border border-dark-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-dark-muted text-sm">{title}</span>
        {Icon && <Icon size={18} className="text-gold" />}
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      {sub && <div className="text-dark-muted text-xs mt-1">{sub}</div>}
    </div>
  );
}
