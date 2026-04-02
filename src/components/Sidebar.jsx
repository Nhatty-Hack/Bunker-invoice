import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Plus,
  Users,
  BarChart2,
  Settings,
  Coffee
} from 'lucide-react';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/invoices/new', label: 'New Invoice', icon: Plus },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/reports', label: 'Reports', icon: BarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="w-56 min-h-screen bg-dark-card border-r border-dark-border flex flex-col">
      <div className="p-5 border-b border-dark-border flex items-center gap-2">
        <Coffee size={24} className="text-gold" />
        <div>
          <div className="text-gold font-bold text-sm leading-tight">BUNKER</div>
          <div className="text-dark-muted text-xs">Coffee Roaster</div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-gold/10 text-gold border border-gold/20'
                  : 'text-dark-muted hover:text-white hover:bg-dark-border'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-dark-border">
        <p className="text-dark-muted text-xs text-center">Invoice Manager v1.0</p>
      </div>
    </aside>
  );
}
