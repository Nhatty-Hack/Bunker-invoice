export function getLocalDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '-';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
}

export function formatCurrency(amount) {
  return `AED ${parseFloat(amount || 0).toFixed(2)}`;
}

export function calcItemAmount(rate, qty, discount) {
  const r = parseFloat(rate) || 0;
  const q = parseFloat(qty) || 0;
  const d = parseFloat(discount) || 0;
  return r * q * (1 - d / 100);
}

export function calcTotals(items, isTaxInvoice) {
  const subtotal = items.reduce((sum, item) => sum + (item.amount || 0), 0);
  const vatAmount = isTaxInvoice ? subtotal * 0.05 : 0;
  const total = subtotal + vatAmount;
  return { subtotal, vatAmount, total };
}

export function validateTRN(trn) {
  if (!trn) return true;
  return /^\d{15}$/.test(trn);
}

export function isToday(dateStr) {
  return dateStr === getLocalDateString();
}

export function isThisWeek(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  return date >= startOfWeek;
}

export function isThisMonth(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}
