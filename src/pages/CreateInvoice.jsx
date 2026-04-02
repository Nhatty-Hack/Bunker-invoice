import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Save } from 'lucide-react';
import {
  getNextInvoiceNumber,
  formatInvoiceId,
  saveInvoice
} from '../utils/storage';
import {
  getLocalDateString,
  calcTotals,
  validateTRN,
  formatCurrency
} from '../utils/helpers';
import CustomerSearch from '../components/CustomerSearch';
import ItemRow from '../components/ItemRow';

function newItem() {
  return { description: '', rate: '', qty: 1, discount: 0, amount: 0 };
}

export default function CreateInvoice() {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState({ name: '', phone: '', email: '', trn: '' });
  const [isTaxInvoice, setIsTaxInvoice] = useState(false);
  const [items, setItems] = useState([newItem()]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [status, setStatus] = useState('paid');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(getLocalDateString());
  const [errors, setErrors] = useState({});

  const { subtotal, vatAmount, total } = calcTotals(items, isTaxInvoice);

  function handleCustomerChange(data) {
    setCustomer(prev => ({ ...prev, ...data }));
  }

  function handleItemChange(idx, updated) {
    setItems(prev => prev.map((item, i) => i === idx ? updated : item));
  }

  function addItem() {
    setItems(prev => [...prev, newItem()]);
  }

  function removeItem(idx) {
    if (items.length === 1) return;
    setItems(prev => prev.filter((_, i) => i !== idx));
  }

  function validate() {
    const errs = {};
    if (!customer.name.trim()) errs.name = 'Customer name is required';
    if (isTaxInvoice && customer.trn && !validateTRN(customer.trn)) {
      errs.trn = 'TRN must be exactly 15 digits';
    }
    if (items.every(i => !i.description)) errs.items = 'At least one item is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    const num = getNextInvoiceNumber();
    const invoice = {
      id: formatInvoiceId(num),
      number: num,
      date,
      customer,
      items,
      subtotal,
      vatRate: isTaxInvoice ? 0.05 : 0,
      vatAmount,
      total,
      isTaxInvoice,
      paymentMethod,
      status,
      notes,
      createdAt: new Date().toISOString(),
    };
    saveInvoice(invoice);
    navigate(`/invoices/${invoice.id}`);
  }

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Create Invoice</h1>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 bg-gold hover:bg-gold-dark text-dark font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          <Save size={16} />
          Save Invoice
        </button>
      </div>

      {/* Invoice Meta */}
      <div className="bg-dark-card border border-dark-border rounded-xl p-5 mb-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-dark-muted text-xs mb-1">Invoice Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="flex items-end gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsTaxInvoice(v => !v)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  isTaxInvoice ? 'bg-gold' : 'bg-dark-border'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isTaxInvoice ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className="text-sm text-white">Tax Invoice (5% VAT)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Customer */}
      <div className="bg-dark-card border border-dark-border rounded-xl p-5 mb-4">
        <h2 className="text-gold text-sm font-semibold mb-4 uppercase tracking-wide">Customer</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-dark-muted text-xs mb-1">Name *</label>
            <CustomerSearch
              value={customer.name}
              onChange={handleCustomerChange}
              placeholder="Customer name"
            />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-dark-muted text-xs mb-1">Phone</label>
            <input
              type="tel"
              value={customer.phone}
              onChange={e => setCustomer(p => ({ ...p, phone: e.target.value }))}
              placeholder="+971501234567"
            />
          </div>
          <div>
            <label className="block text-dark-muted text-xs mb-1">Email</label>
            <input
              type="email"
              value={customer.email}
              onChange={e => setCustomer(p => ({ ...p, email: e.target.value }))}
              placeholder="email@example.com"
            />
          </div>
          {isTaxInvoice && (
            <div>
              <label className="block text-dark-muted text-xs mb-1">Customer TRN (15 digits, optional)</label>
              <input
                type="text"
                value={customer.trn}
                onChange={e => setCustomer(p => ({ ...p, trn: e.target.value }))}
                placeholder="123456789012345"
                maxLength={15}
              />
              {errors.trn && <p className="text-red-400 text-xs mt-1">{errors.trn}</p>}
            </div>
          )}
        </div>
      </div>

      {/* Items */}
      <div className="bg-dark-card border border-dark-border rounded-xl p-5 mb-4">
        <h2 className="text-gold text-sm font-semibold mb-4 uppercase tracking-wide">Items</h2>
        {errors.items && <p className="text-red-400 text-xs mb-2">{errors.items}</p>}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-dark-muted border-b border-dark-border">
                <th className="text-left py-2 px-2">Description</th>
                <th className="text-left py-2 px-2 w-24">Rate (AED)</th>
                <th className="text-left py-2 px-2 w-16">QTY</th>
                <th className="text-left py-2 px-2 w-16">Disc%</th>
                <th className="text-left py-2 px-2 w-28">Amount</th>
                <th className="w-8"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <ItemRow
                  key={idx}
                  item={item}
                  onChange={updated => handleItemChange(idx, updated)}
                  onRemove={() => removeItem(idx)}
                />
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          onClick={addItem}
          className="mt-3 flex items-center gap-2 text-gold hover:text-gold-light text-sm transition-colors"
        >
          <Plus size={14} />
          Add Item
        </button>
      </div>

      {/* Payment & Status */}
      <div className="bg-dark-card border border-dark-border rounded-xl p-5 mb-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-dark-muted text-xs mb-1">Payment Method</label>
            <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank_transfer">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label className="block text-dark-muted text-xs mb-1">Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)}>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-dark-muted text-xs mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Optional notes..."
              rows={2}
            />
          </div>
        </div>
      </div>

      {/* Totals */}
      <div className="bg-dark-card border border-dark-border rounded-xl p-5">
        <div className="flex flex-col items-end gap-2">
          <div className="flex justify-between w-64">
            <span className="text-dark-muted">Subtotal</span>
            <span className="text-white">{formatCurrency(subtotal)}</span>
          </div>
          {isTaxInvoice && (
            <div className="flex justify-between w-64">
              <span className="text-dark-muted">VAT (5%)</span>
              <span className="text-white">{formatCurrency(vatAmount)}</span>
            </div>
          )}
          <div className="flex justify-between w-64 bg-gold text-dark font-bold rounded-lg px-3 py-2 mt-1">
            <span>TOTAL</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
