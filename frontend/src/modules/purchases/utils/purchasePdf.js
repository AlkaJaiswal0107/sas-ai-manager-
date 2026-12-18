import { formatINR } from '@/utils/formatters';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Opens a clean A4 Purchase Invoice print/Save-as-PDF view in a new window.
 * Works purely in the browser without external PDF dependencies.
 */
export function downloadPurchaseInvoicePdf(invoice, supplier = null) {
  if (!invoice) return;

  const items = Array.isArray(invoice.items) ? invoice.items : [];
  const total = Number(invoice.amount || 0);
  const paid = Number(invoice.paid || 0);
  const balance = Math.max(0, total - paid);
  const statusLabel =
    paid >= total && total > 0 ? 'Paid' : paid > 0 ? 'Partially paid' : 'Unpaid';

  const rowsHtml = items.length
    ? items
        .map(
          (line, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>
          <strong>${escapeHtml(line.name)}</strong>
          ${line.sku ? `<div class="muted">${escapeHtml(line.sku)}</div>` : ''}
        </td>
        <td class="num">${Number(line.qty || 0)} ${escapeHtml(line.unit || '')}</td>
        <td class="num">${formatINR(Number(line.price || 0))}</td>
        <td class="num">${formatINR(Number(line.discount || 0))}</td>
        <td class="num">${Number(line.taxRate || 0)}%</td>
        <td class="num"><strong>${formatINR(
          Number(line.total ?? Math.max(0, Number(line.qty || 0) * Number(line.price || 0) - Number(line.discount || 0)))
        )}</strong></td>
      </tr>`
        )
        .join('')
    : `<tr><td colspan="7" class="empty">Line item breakdown not available for this demo invoice.</td></tr>`;

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Purchase-Invoice-${escapeHtml(invoice.id || 'Draft')}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1e293b; margin: 0; padding: 24px; font-size: 12px; line-height: 1.45; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #101C50; padding-bottom: 14px; margin-bottom: 16px; }
    .brand { font-size: 18px; font-weight: 800; color: #101C50; }
    .sub { color: #64748b; font-size: 11px; margin-top: 2px; }
    .doc-title { text-align: right; }
    .doc-title h1 { margin: 0; font-size: 18px; color: #101C50; letter-spacing: 0.4px; }
    .badge { display: inline-block; margin-top: 4px; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; background: #e5e8f4; color: #101C50; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px; }
    .box { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; background: #f8fafc; }
    .box h3 { margin: 0 0 6px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.6px; color: #64748b; }
    .box p { margin: 2px 0; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    th { background: #101C50; color: #fff; text-align: left; padding: 7px 8px; font-size: 11px; font-weight: 600; }
    td { border-bottom: 1px solid #e2e8f0; padding: 7px 8px; vertical-align: top; }
    .num { text-align: right; white-space: nowrap; }
    .muted { color: #64748b; font-size: 10px; }
    .empty { text-align: center; color: #64748b; padding: 18px; }
    .summary-wrap { display: flex; justify-content: flex-end; }
    .summary { width: 290px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; }
    .summary-row { display: flex; justify-content: space-between; padding: 3px 0; font-size: 12px; }
    .summary-total { border-top: 1.5px solid #101C50; margin-top: 6px; padding-top: 6px; font-size: 14px; font-weight: 800; color: #101C50; }
    .footer { margin-top: 22px; border-top: 1px solid #e2e8f0; padding-top: 10px; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">AI Shop Manager</div>
      <div class="sub">Purchase Invoice Record</div>
    </div>
    <div class="doc-title">
      <h1>PURCHASE INVOICE</h1>
      <div class="sub"><strong>${escapeHtml(invoice.id || 'PINV-DRAFT')}</strong></div>
      <span class="badge">${escapeHtml(statusLabel)}</span>
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <h3>Supplier Details</h3>
      <p><strong>${escapeHtml(invoice.supplierName || supplier?.name || '—')}</strong></p>
      ${supplier?.phone ? `<p>Phone: ${escapeHtml(supplier.phone)}</p>` : ''}
      ${supplier?.address ? `<p>Address: ${escapeHtml(supplier.address)}</p>` : ''}
      ${supplier?.gstin ? `<p>GSTIN: ${escapeHtml(supplier.gstin)}</p>` : ''}
    </div>
    <div class="box">
      <h3>Invoice &amp; Payment Info</h3>
      <p>Supplier Inv No: <strong>${escapeHtml(invoice.supplierInvoiceNumber || '—')}</strong></p>
      <p>Invoice Date: <strong>${escapeHtml(invoice.date || '—')}</strong> | Purchase Date: <strong>${escapeHtml(invoice.purchaseDate || invoice.date || '—')}</strong></p>
      <p>Due Date: <strong>${escapeHtml(invoice.dueDate || '—')}</strong>${invoice.purchaseReference ? ` | Ref: ${escapeHtml(invoice.purchaseReference)}` : ''}</p>
      <p>Payment Method: <strong>${escapeHtml(invoice.paymentMethod || '—')}</strong>${invoice.paymentReference ? ` (${escapeHtml(invoice.paymentReference)})` : ''}</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:32px">#</th>
        <th>Product / SKU</th>
        <th class="num">Qty</th>
        <th class="num">Price</th>
        <th class="num">Discount</th>
        <th class="num">GST</th>
        <th class="num">Line Total</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="summary-wrap">
    <div class="summary">
      ${invoice.subtotal != null ? `<div class="summary-row"><span>Subtotal</span><span>${formatINR(Number(invoice.subtotal || 0))}</span></div>` : ''}
      ${invoice.discount ? `<div class="summary-row"><span>Discount</span><span>-${formatINR(Number(invoice.discount || 0))}</span></div>` : ''}
      ${invoice.tax != null ? `<div class="summary-row"><span>Tax (${invoice.taxMode === 'inter' ? 'IGST' : 'CGST+SGST'})</span><span>${formatINR(Number(invoice.tax || 0))}</span></div>` : ''}
      ${invoice.charges ? `<div class="summary-row"><span>Additional Charges</span><span>${formatINR(Number(invoice.charges || 0))}</span></div>` : ''}
      <div class="summary-row summary-total"><span>Grand Total</span><span>${formatINR(total)}</span></div>
      <div class="summary-row"><span>Amount Paid</span><span>${formatINR(paid)}</span></div>
      <div class="summary-row"><span><strong>Outstanding</strong></span><span><strong>${formatINR(balance)}</strong></span></div>
    </div>
  </div>

  <div class="footer">
    <span>Generated by AI Shop Manager (Frontend Demo)</span>
    <span>Tip: Choose "Save as PDF" in the print dialog destination.</span>
  </div>
  <script>
    window.onload = function () {
      setTimeout(function () { window.print(); }, 150);
    };
  </script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=720');
  if (!win) {
    window.print();
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}
