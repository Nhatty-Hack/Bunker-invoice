const KEYS = {
  INVOICES: 'bunker_invoices',
  CUSTOMERS: 'bunker_customers',
  PRODUCTS: 'bunker_products',
  SETTINGS: 'bunker_settings',
};

export const getInvoices = () => JSON.parse(localStorage.getItem(KEYS.INVOICES) || '[]');
export const saveInvoices = (data) => localStorage.setItem(KEYS.INVOICES, JSON.stringify(data));
export const getCustomers = () => JSON.parse(localStorage.getItem(KEYS.CUSTOMERS) || '[]');
export const saveCustomers = (data) => localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(data));
export const getProducts = () => JSON.parse(localStorage.getItem(KEYS.PRODUCTS) || '[]');
export const saveProducts = (data) => localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(data));
export const getSettings = () => JSON.parse(localStorage.getItem(KEYS.SETTINGS) || '{}');
export const saveSettings = (data) => localStorage.setItem(KEYS.SETTINGS, JSON.stringify(data));

export function getNextInvoiceNumber() {
  const invoices = getInvoices();
  if (invoices.length === 0) return 1;
  return Math.max(...invoices.map(i => i.number || 0)) + 1;
}

export function formatInvoiceId(num) {
  return `INV-${String(num).padStart(3, '0')}`;
}

export function saveInvoice(invoice) {
  const invoices = getInvoices();
  const existingIdx = invoices.findIndex(i => i.id === invoice.id);
  if (existingIdx >= 0) {
    invoices[existingIdx] = invoice;
  } else {
    invoices.unshift(invoice);
  }
  saveInvoices(invoices);

  if (invoice.customer?.name) {
    const customers = getCustomers();
    const existingCustIdx = customers.findIndex(
      c => c.name.toLowerCase() === invoice.customer.name.toLowerCase()
    );
    if (existingCustIdx >= 0) {
      customers[existingCustIdx] = { ...customers[existingCustIdx], ...invoice.customer, updatedAt: new Date().toISOString() };
    } else {
      customers.push({ ...invoice.customer, id: Date.now(), createdAt: new Date().toISOString() });
    }
    saveCustomers(customers);
  }

  if (invoice.items?.length) {
    const products = getProducts();
    invoice.items.forEach(item => {
      if (item.description) {
        const idx = products.findIndex(p => p.name.toLowerCase() === item.description.toLowerCase());
        if (idx >= 0) {
          products[idx].price = item.rate;
        } else {
          products.push({ name: item.description, price: item.rate });
        }
      }
    });
    saveProducts(products);
  }
}
