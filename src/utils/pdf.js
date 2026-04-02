import jsPDF from 'jspdf';

export function generatePDF(invoice, settings) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Dark background
  doc.setFillColor(15, 15, 15);
  doc.rect(0, 0, 210, 297, 'F');

  // Gold accent line top
  doc.setFillColor(201, 168, 76);
  doc.rect(0, 0, 210, 3, 'F');

  // Company name
  doc.setTextColor(201, 168, 76);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('BUNKER COFFEE ROASTER', 20, 25);

  // Invoice label
  const label = invoice.isTaxInvoice ? 'TAX INVOICE' : 'INVOICE';
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text(label, 190, 20, { align: 'right' });

  // Invoice number & date
  doc.setFontSize(10);
  doc.setTextColor(180, 180, 180);
  doc.text(`Invoice #: ${invoice.id}`, 190, 27, { align: 'right' });
  doc.text(`Date: ${invoice.date}`, 190, 33, { align: 'right' });

  // Status badge
  const statusColor = invoice.status === 'paid' ? [34, 197, 94] : [239, 68, 68];
  doc.setFillColor(...statusColor);
  doc.roundedRect(20, 32, 22, 7, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.status.toUpperCase(), 31, 37, { align: 'center' });

  // Divider
  doc.setDrawColor(42, 42, 42);
  doc.line(20, 44, 190, 44);

  // Bill To
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(201, 168, 76);
  doc.setFontSize(9);
  doc.text('BILL TO', 20, 52);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.text(invoice.customer.name || '-', 20, 59);
  doc.setFontSize(9);
  doc.setTextColor(180, 180, 180);
  let billY = 65;
  if (invoice.customer.phone) { doc.text(`Phone: ${invoice.customer.phone}`, 20, billY); billY += 5; }
  if (invoice.customer.email) { doc.text(`Email: ${invoice.customer.email}`, 20, billY); billY += 5; }
  if (invoice.isTaxInvoice && invoice.customer.trn) { doc.text(`TRN: ${invoice.customer.trn}`, 20, billY); }

  // Company TRN (right side)
  if (invoice.isTaxInvoice && settings?.companyTRN) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(201, 168, 76);
    doc.setFontSize(9);
    doc.text('COMPANY TRN', 190, 52, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(180, 180, 180);
    doc.text(settings.companyTRN, 190, 59, { align: 'right' });
  }

  // Items table header
  const tableTop = 85;
  doc.setFillColor(26, 26, 26);
  doc.rect(20, tableTop, 170, 8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(201, 168, 76);

  doc.text('DESCRIPTION', 22, tableTop + 5.5);
  doc.text('RATE', 102, tableTop + 5.5);
  doc.text('QTY', 125, tableTop + 5.5);
  doc.text('DISC%', 140, tableTop + 5.5);
  doc.text('AMOUNT', 168, tableTop + 5.5, { align: 'right' });

  // Items rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  let y = tableTop + 8;
  invoice.items.forEach((item, i) => {
    const bg = i % 2 === 0 ? [20, 20, 20] : [26, 26, 26];
    doc.setFillColor(...bg);
    doc.rect(20, y, 170, 7, 'F');
    doc.setTextColor(220, 220, 220);
    const desc = String(item.description || '-');
    const truncated = desc.length > 38 ? desc.substring(0, 35) + '...' : desc;
    doc.text(truncated, 22, y + 5);
    doc.text(`AED ${parseFloat(item.rate || 0).toFixed(2)}`, 102, y + 5);
    doc.text(String(item.qty || 0), 125, y + 5);
    doc.text(`${item.discount || 0}%`, 140, y + 5);
    doc.text(`AED ${parseFloat(item.amount || 0).toFixed(2)}`, 188, y + 5, { align: 'right' });
    y += 7;
  });

  // Totals section
  y += 5;
  doc.setDrawColor(42, 42, 42);
  doc.line(20, y, 190, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(180, 180, 180);
  doc.text('Subtotal:', 140, y);
  doc.setTextColor(255, 255, 255);
  doc.text(`AED ${parseFloat(invoice.subtotal || 0).toFixed(2)}`, 190, y, { align: 'right' });
  y += 6;

  if (invoice.isTaxInvoice) {
    doc.setTextColor(180, 180, 180);
    doc.text('VAT (5%):', 140, y);
    doc.setTextColor(255, 255, 255);
    doc.text(`AED ${parseFloat(invoice.vatAmount || 0).toFixed(2)}`, 190, y, { align: 'right' });
    y += 6;
  }

  doc.setFillColor(201, 168, 76);
  doc.rect(130, y, 60, 8, 'F');
  doc.setTextColor(15, 15, 15);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('TOTAL:', 132, y + 5.5);
  doc.text(`AED ${parseFloat(invoice.total || 0).toFixed(2)}`, 188, y + 5.5, { align: 'right' });
  y += 15;

  // Payment method
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(180, 180, 180);
  const pm = invoice.paymentMethod ? invoice.paymentMethod.charAt(0).toUpperCase() + invoice.paymentMethod.slice(1) : 'Cash';
  doc.text(`Payment Method: ${pm}`, 20, y);

  // Notes
  if (invoice.notes) {
    y += 8;
    doc.setTextColor(201, 168, 76);
    doc.setFont('helvetica', 'bold');
    doc.text('NOTES', 20, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(180, 180, 180);
    const noteLines = doc.splitTextToSize(invoice.notes, 170);
    noteLines.forEach(line => {
      doc.text(line, 20, y);
      y += 5;
    });
  }

  // Bank details
  if (settings?.bankDetails) {
    y += 8;
    doc.setFillColor(26, 26, 26);
    const lines = settings.bankDetails.split('\n').filter(Boolean);
    const boxHeight = 10 + lines.length * 5;
    doc.rect(20, y, 170, boxHeight, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(201, 168, 76);
    doc.text('BANK DETAILS', 22, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(200, 200, 200);
    lines.forEach((line, i) => {
      doc.text(line, 22, y + 12 + i * 5);
    });
    y += boxHeight + 5;
  }

  // Footer
  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.text('Thank you for your business!', 105, 285, { align: 'center' });
  // Gold bottom line
  doc.setFillColor(201, 168, 76);
  doc.rect(0, 294, 210, 3, 'F');

  doc.save(`invoice-${invoice.id}.pdf`);
}
