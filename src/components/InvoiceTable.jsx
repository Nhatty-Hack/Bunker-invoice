import { useNavigate } from 'react-router-dom';
import Badge from './Badge';
import { formatDate, formatCurrency } from '../utils/helpers';

export default function InvoiceTable({ invoices }) {
  const navigate = useNavigate();

  if (!invoices.length) {
    return (
      <div className="text-center text-dark-muted py-12">
        No invoices yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-dark-muted border-b border-dark-border">
            <th className="text-left py-3 px-2">Invoice #</th>
            <th className="text-left py-3 px-2">Customer</th>
            <th className="text-left py-3 px-2">Date</th>
            <th className="text-left py-3 px-2">Amount</th>
            <th className="text-left py-3 px-2">Status</th>
            <th className="text-left py-3 px-2">Type</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map(inv => (
            <tr
              key={inv.id}
              onClick={() => navigate(`/invoices/${inv.id}`)}
              className="border-b border-dark-border hover:bg-dark-border/30 cursor-pointer transition-colors"
            >
              <td className="py-3 px-2 font-mono text-gold">{inv.id}</td>
              <td className="py-3 px-2 text-white">{inv.customer?.name || '-'}</td>
              <td className="py-3 px-2 text-dark-muted">{formatDate(inv.date)}</td>
              <td className="py-3 px-2 text-white font-semibold">{formatCurrency(inv.total)}</td>
              <td className="py-3 px-2"><Badge status={inv.status} /></td>
              <td className="py-3 px-2">
                {inv.isTaxInvoice ? (
                  <span className="text-xs text-gold border border-gold/30 px-2 py-0.5 rounded">TAX</span>
                ) : (
                  <span className="text-xs text-dark-muted">Standard</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
