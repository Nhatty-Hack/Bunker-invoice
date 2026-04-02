import { useParams, useNavigate } from 'react-router-dom';
import { Download, Printer, Share2, Copy, ArrowLeft } from 'lucide-react';
import { getInvoices, saveInvoice, getNextInvoiceNumber, formatInvoiceId, getSettings } from '../utils/storage';
import { formatDate, formatCurrency } from '../utils/helpers';
import { generatePDF } from '../utils/pdf';
import Badge from '../components/Badge';

export default function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const invoices = getInvoices();
  const invoice = invoices.find(i => i.id === id);

  if (!invoice) {
    return (
      <div className="p-6 text-center text-dark-muted">
        Invoice not found.
        <button onClick={() => navigate('/')} className="ml-2 text-gold underline">Go home</button>
      </div>
    );
  }

  function handlePDF() {
    const settings = getSettings();
    generatePDF(invoice, settings);
  }

  function handlePrint() {
    window.print();
  }

  function handleWhatsApp() {
    const text = `*${invoice.isTaxInvoice ? 'TAX INVOICE' : 'INVOICE'}* - ${invoice.id}
Customer: ${invoice.customer?.name || '-'}
Date: ${invoice.date}
${invoice.items.map(i => `- ${i.description}: AED ${parseFloat(i.amount).toFixed(2)}`).join('\n')}
${invoice.isTaxInvoice ? `VAT (5%): AED ${parseFloat(invoice.vatAmount).toFixed(2)}\n` : ''}*TOTAL: AED ${parseFloat(invoice.total).toFixed(2)}*
Status: ${invoice.status.toUpperCase()}`;
    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  }

  function handleDuplicate() {
    const num = getNextInvoiceNumber();
    const dup = {
      ...invoice,
      id: formatInvoiceId(num),
      number: num,
      date: new Date().toISOString().split('T')[0],
      status: 'unpaid',
      createdAt: new Date().toISOString(),
    };
    saveInvoice(dup);
    navigate(`/invoices/${dup.id}`);
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-dark-muted hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <div className="flex gap-2">
          <button
            onClick={handleWhatsApp}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm transition-colors"
          >
            <Share2 size={14} />
            WhatsApp
          </button>
          <button
            onClick={handleDuplicate}
            className="flex items-center gap-2 bg-dark-card border border-dark-border hover:border-gold text-white px-3 py-2 rounded-lg text-sm transition-colors"
          >
            <Copy size={14} />
            Duplicate
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-dark-card border border-dark-border hover:border-gold text-white px-3 py-2 rounded-lg text-sm transition-colors"
          >
            <Printer size={14} />
            Print
          </button>
          <button
            onClick={handlePDF}
            className="flex items-center gap-2 bg-gold hover:bg-gold-dark text-dark font-semibold px-3 py-2 rounded-lg text-sm transition-colors"
          >
            <Download size={14} />
            Download PDF
          </button>
        </div>
      </div>

      {/* Invoice Card */}
      <div id="invoice-preview" className="bg-dark-card border border-dark-border rounded-xl max-w-3xl">
        {/* Gold top bar */}
        <div className="h-1 bg-gold rounded-t-xl" />

        <div className="p-8">
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gold">BUNKER COFFEE ROASTER</h1>
              <p className="text-dark-muted text-sm mt-1">Invoice Management</p>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-white">
                {invoice.isTaxInvoice ? 'TAX INVOICE' : 'INVOICE'}
              </div>
              <div className="text-gold font-mono text-lg">{invoice.id}</div>
              <div className="text-dark-muted text-sm">{formatDate(invoice.date)}</div>
              <div className="mt-2">
                <Badge status={invoice.status} />
              </div>
            </div>
          </div>

          {/* Bill To */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <div className="text-gold text-xs font-semibold uppercase tracking-widest mb-2">Bill To</div>
              <div className="text-white font-semibold">{invoice.customer?.name || '-'}</div>
              {invoice.customer?.phone && <div className="text-dark-muted text-sm">{invoice.customer.phone}</div>}
              {invoice.customer?.email && <div className="text-dark-muted text-sm">{invoice.customer.email}</div>}
              {invoice.isTaxInvoice && invoice.customer?.trn && (
                <div className="text-dark-muted text-sm">TRN: {invoice.customer.trn}</div>
              )}
            </div>
            <div className="text-right">
              <div>
                <div className="text-gold text-xs font-semibold uppercase tracking-widest mb-2">Payment</div>
                <div className="text-white text-sm capitalize">{invoice.paymentMethod?.replace('_', ' ')}</div>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-dark-border/50">
                  <th className="text-left py-3 px-3 text-gold text-xs uppercase tracking-wide rounded-l-lg">Description</th>
                  <th className="text-right py-3 px-3 text-gold text-xs uppercase tracking-wide">Rate</th>
                  <th className="text-right py-3 px-3 text-gold text-xs uppercase tracking-wide">QTY</th>
                  <th className="text-right py-3 px-3 text-gold text-xs uppercase tracking-wide">Disc%</th>
                  <th className="text-right py-3 px-3 text-gold text-xs uppercase tracking-wide rounded-r-lg">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, i) => (
                  <tr key={i} className="border-b border-dark-border last:border-0">
                    <td className="py-3 px-3 text-white">{item.description || '-'}</td>
                    <td className="py-3 px-3 text-dark-muted text-right">AED {parseFloat(item.rate || 0).toFixed(2)}</td>
                    <td className="py-3 px-3 text-dark-muted text-right">{item.qty}</td>
                    <td className="py-3 px-3 text-dark-muted text-right">{item.discount || 0}%</td>
                    <td className="py-3 px-3 text-white font-semibold text-right">AED {parseFloat(item.amount || 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-dark-muted">Subtotal</span>
                <span className="text-white">{formatCurrency(invoice.subtotal)}</span>
              </div>
              {invoice.isTaxInvoice && (
                <div className="flex justify-between text-sm">
                  <span className="text-dark-muted">VAT (5%)</span>
                  <span className="text-white">{formatCurrency(invoice.vatAmount)}</span>
                </div>
              )}
              <div className="flex justify-between bg-gold text-dark font-bold rounded-lg px-3 py-2">
                <span>TOTAL</span>
                <span>{formatCurrency(invoice.total)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div className="mt-6 pt-6 border-t border-dark-border">
              <div className="text-gold text-xs font-semibold uppercase tracking-widest mb-2">Notes</div>
              <p className="text-dark-muted text-sm">{invoice.notes}</p>
            </div>
          )}
        </div>

        {/* Gold bottom bar */}
        <div className="h-1 bg-gold rounded-b-xl" />
      </div>
    </div>
  );
}
