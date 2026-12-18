import { useEffect, useState } from 'react';
import { Modal, ReusableButton } from '@/components/ui';
import { PRODUCT_CATEGORIES } from '@/mock-data/products';

const EMPTY = {
  name: '',
  sku: '',
  barcode: '',
  category: 'Groceries',
  description: '',
  unit: 'pcs',
  variant: '',
  size: '',
  weight: '',
  colour: '',
  packSize: '',
  purchaseCost: '',
  sellingPrice: '',
  taxRate: 5,
  minStock: 5,
  stock: 0,
};

/**
 * Add / Edit Product modal with variant fields and validation.
 */
export function ProductFormModal({ isOpen, onClose, initialData, onSave }) {
  const isEdit = Boolean(initialData);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm(
        initialData
          ? {
              ...EMPTY,
              ...initialData,
            }
          : EMPTY
      );
      setError('');
    }
  }, [isOpen, initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim()) {
      setError('Product name and SKU are required.');
      return;
    }
    const cost = Number(form.purchaseCost);
    const price = Number(form.sellingPrice);
    if (Number.isNaN(cost) || cost < 0 || Number.isNaN(price) || price <= 0) {
      setError('Enter valid purchase cost and selling price.');
      return;
    }
    const variantSummary =
      form.variant.trim() ||
      [form.packSize, form.weight, form.size, form.colour]
        .filter(Boolean)
        .join(' / ') ||
      form.unit;

    onSave({
      ...form,
      variant: variantSummary,
      purchaseCost: cost,
      sellingPrice: price,
      taxRate: Number(form.taxRate || 0),
      minStock: Number(form.minStock || 0),
      stock: Number(form.stock || 0),
    });
  };

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Product — ${initialData.name}` : 'Add New Product'}
      subtitle="Configure pricing, tax, minimum stock alert, and product variants."
      size="lg"
      footer={
        <>
          <ReusableButton size="sm" variant="secondary" onClick={onClose}>
            Cancel
          </ReusableButton>
          <ReusableButton type="submit" form="product-form" size="sm">
            {isEdit ? 'Save Product' : 'Create Product'}
          </ReusableButton>
        </>
      }
    >
      <form id="product-form" onSubmit={handleSubmit} className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-700">Product Name *</label>
          <input value={form.name} onChange={set('name')} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">SKU *</label>
          <input value={form.sku} onChange={set('sku')} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Barcode</label>
          <input value={form.barcode} onChange={set('barcode')} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Category</label>
          <select value={form.category} onChange={set('category')} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm">
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Unit</label>
          <select value={form.unit} onChange={set('unit')} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm">
            {['pcs', 'kg', 'g', 'L', 'ml', 'bag', 'box', 'pack'].map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Variant Label</label>
          <input value={form.variant} onChange={set('variant')} placeholder="e.g. 1 kg Pack" className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm" />
        </div>

        {/* Variant attributes */}
        <div className="sm:col-span-2 grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-4">
          <input value={form.size} onChange={set('size')} placeholder="Size" className="h-8 rounded border border-slate-300 bg-white px-2 text-xs" />
          <input value={form.weight} onChange={set('weight')} placeholder="Weight" className="h-8 rounded border border-slate-300 bg-white px-2 text-xs" />
          <input value={form.colour} onChange={set('colour')} placeholder="Colour" className="h-8 rounded border border-slate-300 bg-white px-2 text-xs" />
          <input value={form.packSize} onChange={set('packSize')} placeholder="Pack size" className="h-8 rounded border border-slate-300 bg-white px-2 text-xs" />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">Purchase Cost (₹) *</label>
          <input type="number" min={0} value={form.purchaseCost} onChange={set('purchaseCost')} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Selling Price (₹) *</label>
          <input type="number" min={1} value={form.sellingPrice} onChange={set('sellingPrice')} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Tax (%)</label>
          <input type="number" min={0} value={form.taxRate} onChange={set('taxRate')} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Minimum Stock Level</label>
          <input type="number" min={0} value={form.minStock} onChange={set('minStock')} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Opening / Current Quantity</label>
          <input type="number" min={0} value={form.stock} onChange={set('stock')} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-700">Description</label>
          <textarea rows={2} value={form.description} onChange={set('description')} className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm" />
        </div>
        {error && <p className="sm:col-span-2 text-xs font-medium text-rose-600">{error}</p>}
      </form>
    </Modal>
  );
}
