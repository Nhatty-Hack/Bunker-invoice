import { useState } from 'react';
import { getCustomers, getInvoices } from '../utils/storage';
import { formatCurrency } from '../utils/helpers';
import InvoiceTable from '../components/InvoiceTable';
import { Users, X } from 'lucide-react';

export default function Customers() {
  const customers = getCustomers();
  const invoices = getInvoices();
  const [selected, setSelected] = useState(null);

  function getCustomerStats(customerName) {
    const custInvoices = invoices.filter(
      i => i.customer?.name?.toLowerCase() === customerName.toLowerCase()
    );
    const total = custInvoices.reduce((s, i) => s + (i.total || 0), 0);
    return { invoices: custInvoices, total };
  }

  if (!customers.length) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold text-white mb-6">Customers</h1>
        <div className="text-center text-dark-muted py-20">
          <Users size={40} className="mx-auto mb-3 opacity-30" />
          <p>No customers yet. Create an invoice to add customers.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-6">Customers</h1>

      {selected ? (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-white">{selected.name}</h2>
              {selected.phone && <p className="text-dark-muted text-sm">{selected.phone}</p>}
              {selected.email && <p className="text-dark-muted text-sm">{selected.email}</p>}
            </div>
            <button
              onClick={() => setSelected(null)}
              className="text-dark-muted hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          {(() => {
            const { invoices: custInvoices, total } = getCustomerStats(selected.name);
            return (
              <>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-dark-card border border-dark-border rounded-xl p-4">
                    <div className="text-dark-muted text-sm">Total Invoices</div>
                    <div className="text-2xl font-bold text-white">{custInvoices.length}</div>
                  </div>
                  <div className="bg-dark-card border border-dark-border rounded-xl p-4">
                    <div className="text-dark-muted text-sm">Total Spent</div>
                    <div className="text-2xl font-bold text-gold">{formatCurrency(total)}</div>
                  </div>
                </div>
                <div className="bg-dark-card border border-dark-border rounded-xl p-5">
                  <h3 className="text-white font-semibold mb-4">Invoice History</h3>
                  <InvoiceTable invoices={custInvoices} />
                </div>
              </>
            );
          })()}
        </div>
      ) : (
        <div className="bg-dark-card border border-dark-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-dark-muted border-b border-dark-border">
                <th className="text-left py-3 px-4">Name</th>
                <th className="text-left py-3 px-4">Phone</th>
                <th className="text-left py-3 px-4">Email</th>
                <th className="text-left py-3 px-4">Invoices</th>
                <th className="text-left py-3 px-4">Total Spent</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c, i) => {
                const { invoices: ci, total } = getCustomerStats(c.name);
                return (
                  <tr
                    key={i}
                    onClick={() => setSelected(c)}
                    className="border-b border-dark-border hover:bg-dark-border/30 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 text-white font-medium">{c.name}</td>
                    <td className="py-3 px-4 text-dark-muted">{c.phone || '-'}</td>
                    <td className="py-3 px-4 text-dark-muted">{c.email || '-'}</td>
                    <td className="py-3 px-4 text-white">{ci.length}</td>
                    <td className="py-3 px-4 text-gold font-semibold">{formatCurrency(total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
