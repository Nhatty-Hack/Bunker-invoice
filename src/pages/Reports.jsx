import { getInvoices } from '../utils/storage';
import { formatCurrency } from '../utils/helpers';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';

export default function Reports() {
  const invoices = getInvoices();

  // 30-day sales data
  const now = new Date();
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayInvoices = invoices.filter(inv => inv.date === dateStr && inv.status === 'paid');
    const total = dayInvoices.reduce((s, inv) => s + (inv.total || 0), 0);
    days.push({
      date: `${d.getDate()}/${d.getMonth() + 1}`,
      total,
    });
  }

  // Top 5 items
  const itemMap = {};
  invoices.forEach(inv => {
    inv.items?.forEach(item => {
      if (item.description) {
        if (!itemMap[item.description]) itemMap[item.description] = 0;
        itemMap[item.description] += item.amount || 0;
      }
    });
  });
  const topItems = Object.entries(itemMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, total]) => ({ name, total }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-card border border-dark-border rounded-lg p-3 text-sm">
          <p className="text-dark-muted">{label}</p>
          <p className="text-gold font-semibold">{formatCurrency(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + (i.total || 0), 0);
  const unpaidTotal = invoices.filter(i => i.status === 'unpaid').reduce((s, i) => s + (i.total || 0), 0);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-6">Reports</h1>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-dark-card border border-dark-border rounded-xl p-4">
          <div className="text-dark-muted text-sm">Total Revenue</div>
          <div className="text-2xl font-bold text-gold">{formatCurrency(totalRevenue)}</div>
        </div>
        <div className="bg-dark-card border border-dark-border rounded-xl p-4">
          <div className="text-dark-muted text-sm">Total Invoices</div>
          <div className="text-2xl font-bold text-white">{invoices.length}</div>
        </div>
        <div className="bg-dark-card border border-dark-border rounded-xl p-4">
          <div className="text-dark-muted text-sm">Unpaid Amount</div>
          <div className="text-2xl font-bold text-red-400">{formatCurrency(unpaidTotal)}</div>
        </div>
      </div>

      <div className="bg-dark-card border border-dark-border rounded-xl p-5 mb-6">
        <h2 className="text-white font-semibold mb-4">30-Day Sales</h2>
        {days.some(d => d.total > 0) ? (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={days}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
              <XAxis dataKey="date" tick={{ fill: '#6B6B6B', fontSize: 11 }} tickLine={false} interval={4} />
              <YAxis tick={{ fill: '#6B6B6B', fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="total"
                stroke="#C9A84C"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#C9A84C' }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center text-dark-muted py-16">No sales data yet.</div>
        )}
      </div>

      <div className="bg-dark-card border border-dark-border rounded-xl p-5">
        <h2 className="text-white font-semibold mb-4">Top 5 Items by Revenue</h2>
        {topItems.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topItems} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#6B6B6B', fontSize: 11 }} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fill: '#aaa', fontSize: 11 }} tickLine={false} axisLine={false} width={120} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="total" radius={[0, 4, 4, 0]}>
                {topItems.map((_, i) => (
                  <Cell key={i} fill={i === 0 ? '#C9A84C' : '#A07830'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center text-dark-muted py-12">No item data yet.</div>
        )}
      </div>
    </div>
  );
}
