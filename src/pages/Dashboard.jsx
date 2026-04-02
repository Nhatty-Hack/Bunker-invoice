import { useNavigate } from 'react-router-dom';
import { Plus, TrendingUp, Calendar, CalendarDays } from 'lucide-react';
import { getInvoices } from '../utils/storage';
import { formatCurrency, isToday, isThisWeek, isThisMonth } from '../utils/helpers';
import StatCard from '../components/StatCard';
import InvoiceTable from '../components/InvoiceTable';

export default function Dashboard() {
  const navigate = useNavigate();
  const invoices = getInvoices();

  const todayTotal = invoices
    .filter(i => isToday(i.date) && i.status === 'paid')
    .reduce((s, i) => s + (i.total || 0), 0);

  const weekTotal = invoices
    .filter(i => isThisWeek(i.date) && i.status === 'paid')
    .reduce((s, i) => s + (i.total || 0), 0);

  const monthTotal = invoices
    .filter(i => isThisMonth(i.date) && i.status === 'paid')
    .reduce((s, i) => s + (i.total || 0), 0);

  const recent = invoices.slice(0, 10);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-dark-muted text-sm">Welcome back to Bunker Coffee Roaster</p>
        </div>
        <button
          onClick={() => navigate('/invoices/new')}
          className="flex items-center gap-2 bg-gold hover:bg-gold-dark text-dark font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={16} />
          New Invoice
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard title="Today's Sales" value={formatCurrency(todayTotal)} icon={TrendingUp} sub="Paid invoices today" />
        <StatCard title="This Week" value={formatCurrency(weekTotal)} icon={Calendar} sub="Paid invoices this week" />
        <StatCard title="This Month" value={formatCurrency(monthTotal)} icon={CalendarDays} sub="Paid invoices this month" />
      </div>

      <div className="bg-dark-card border border-dark-border rounded-xl p-5">
        <h2 className="text-white font-semibold mb-4">Recent Invoices</h2>
        <InvoiceTable invoices={recent} />
      </div>
    </div>
  );
}
