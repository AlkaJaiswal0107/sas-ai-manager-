import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Barcode,
  Boxes,
  ImagePlus,
  IndianRupee,
  Layers,
  Package,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_UNITS,
  TRACKING_METHODS,
} from '@/mock-data/products';
import { ReusableButton } from '@/components/ui';
import { ProductThumbnail } from './ProductThumbnail';
import { formatINR } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const EMPTY = {
  name: '',
  sku: '',
  barcode: '',
  category: 'Groceries',
  brand: '',
  description: '',
  image: '',
  unit: 'pcs',
  variant: '',
  size: '',
  weight: '',
  colour: '',
  packSize: '',
  purchaseCost: '',
  sellingPrice: '',
  mrp: '',
  taxRate: 5,
  minStock: 5,
  maxStock: 50,
  stock: 0,
  openingStock: 0,
  supplier: '',
  storageLocation: 'Main Shelf',
  trackingMethod: 'POS-based inventory',
  warehouse: 'Main Branch',
  velocity: 'Fast',
  isActive: true,
};

const UNITS = PRODUCT_UNITS;
const BRANCHES = ['Main Branch', 'Branch B', 'Central Warehouse'];

/**
 * Premium Add / Edit Product right-side drawer (full-screen on mobile)
 * organized into 5 structured sections with image upload & live previews.
 */
export function ProductFormModal({
  isOpen,
  onClose,
  initialData,
  prefillBarcode = '',
  onSave,
}) {
  const isEdit = Boolean(initialData);
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        ...EMPTY,
        ...initialData,
        isActive: initialData.isActive !== false,
      });
    } else {
      setForm({
        ...EMPTY,
        barcode: prefillBarcode || '',
      });
    }
    setFieldErrors({});
    setFormError('');
  }, [isOpen, initialData, prefillBarcode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const setField = (key) => (e) => {
    const value =
      e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
    if (formError) setFormError('');
  };

  const handleImageFile = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateBarcode = () => {
    const randomDigits = Math.floor(100000000000 + Math.random() * 899999999999);
    setForm((prev) => ({ ...prev, barcode: `8${randomDigits}` }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = {};
    if (!form.name.trim()) errors.name = 'Product name is required.';
    if (!form.sku.trim()) errors.sku = 'SKU is required.';

    const cost = Number(form.purchaseCost);
    const price = Number(form.sellingPrice);
    if (form.purchaseCost === '' || Number.isNaN(cost) || cost < 0) {
      errors.purchaseCost = 'Enter a valid purchase cost (₹0 or more).';
    }
    if (form.sellingPrice === '' || Number.isNaN(price) || price <= 0) {
      errors.sellingPrice = 'Selling price must be greater than ₹0.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError('Please fix the highlighted required fields before saving.');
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
      name: form.name.trim(),
      sku: form.sku.trim(),
      barcode: form.barcode.trim(),
      variant: variantSummary,
      purchaseCost: cost,
      sellingPrice: price,
      mrp: form.mrp ? Number(form.mrp) : undefined,
      taxRate: Number(form.taxRate || 0),
      minStock: Number(form.minStock || 0),
      stock: Number(form.stock || 0),
    });
  };

  const costNum = Number(form.purchaseCost || 0);
  const priceNum = Number(form.sellingPrice || 0);
  const profit = priceNum - costNum;
  const marginPct =
    priceNum > 0 && !Number.isNaN(profit)
      ? Math.round((profit / priceNum) * 100)
      : 0;

  const openingQty = Number(form.stock || 0);
  const minQty = Number(form.minStock || 0);
  const previewStatus =
    openingQty <= 0
      ? 'Out of Stock'
      : openingQty <= minQty
        ? 'Low Stock'
        : 'In Stock';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-navy-950/45 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel: full-screen on mobile, spacious drawer on md+ */}
      <div className="relative z-10 flex h-full w-full flex-col bg-white shadow-2xl md:max-w-3xl md:border-l md:border-slate-200">
        {/* Fixed Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div>
            <h2
              id="product-drawer-title"
              className="text-lg font-semibold tracking-tight text-navy-950"
            >
              {isEdit ? `Edit Product — ${initialData.name}` : 'Add New Product'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Create a product, configure pricing and manage stock details.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product form"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Single Scrollable Body */}
        <form
          id="product-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto scrollbar-thin bg-lavender-50/40 px-5 py-5 sm:px-6 space-y-5"
        >
          {formError && (
            <div className="flex items-center gap-2 rounded-lg border border-danger-200 bg-danger-50 px-3.5 py-2.5 text-xs font-medium text-danger-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-danger-600" />
              <span>{formError}</span>
            </div>
          )}

          {/* Section 1: Product Identity */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
                <Package className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-navy-950">
                  Section 1 — Product Identity
                </h3>
                <p className="text-[11px] text-slate-500">
                  Core identifiers, category classification, and product image
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-12">
              {/* Image Upload Area */}
              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Product Image
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingImage(true);
                  }}
                  onDragLeave={() => setIsDraggingImage(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingImage(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleImageFile(file);
                  }}
                  className={cn(
                    'flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-3 text-center transition-colors',
                    isDraggingImage
                      ? 'border-indigo-500 bg-indigo-50/70'
                      : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                  )}
                >
                  {form.image ? (
                    <div className="space-y-2.5 w-full">
                      <img
                        src={form.image}
                        alt="Product preview"
                        className="mx-auto h-28 w-28 rounded-lg border border-slate-200 object-cover bg-white"
                      />
                      <div className="flex items-center justify-center gap-1.5">
                        <ReusableButton
                          size="sm"
                          variant="secondary"
                          icon={Upload}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          Replace
                        </ReusableButton>
                        <ReusableButton
                          size="sm"
                          variant="ghost"
                          icon={Trash2}
                          onClick={() =>
                            setForm((prev) => ({ ...prev, image: '' }))
                          }
                          className="text-danger-600 hover:bg-danger-50 hover:text-danger-700"
                        >
                          Remove
                        </ReusableButton>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 py-2">
                      <ProductThumbnail
                        product={form}
                        size="lg"
                        className="mx-auto"
                      />
                      <div>
                        <p className="text-xs font-medium text-slate-700">
                          Drag & drop image
                        </p>
                        <p className="text-[11px] text-slate-400">
                          PNG, JPG up to 2MB
                        </p>
                      </div>
                      <ReusableButton
                        size="sm"
                        variant="secondary"
                        icon={ImagePlus}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Upload Image
                      </ReusableButton>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageFile(file);
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>

              {/* Identity Fields */}
              <div className="sm:col-span-8 grid gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700">
                    Product Name <span className="text-danger-600">*</span>
                  </label>
                  <input
                    value={form.name}
                    onChange={setField('name')}
                    placeholder="e.g. Organic Basmati Rice 5kg"
                    className={cn(
                      'mt-1 h-9 w-full rounded-lg border px-3 text-sm',
                      fieldErrors.name ? 'border-danger-600' : 'border-slate-300'
                    )}
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-[11px] font-medium text-danger-600">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    SKU <span className="text-danger-600">*</span>
                  </label>
                  <input
                    value={form.sku}
                    onChange={setField('sku')}
                    placeholder="e.g. GR-RIC-5K"
                    className={cn(
                      'mt-1 h-9 w-full rounded-lg border px-3 font-mono text-sm',
                      fieldErrors.sku ? 'border-danger-600' : 'border-slate-300'
                    )}
                  />
                  {fieldErrors.sku && (
                    <p className="mt-1 text-[11px] font-medium text-danger-600">
                      {fieldErrors.sku}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Barcode (EAN / UPC)
                  </label>
                  <div className="mt-1 flex gap-1.5">
                    <div className="relative flex-1">
                      <Barcode className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        value={form.barcode}
                        onChange={setField('barcode')}
                        placeholder="8901010001011"
                        className="h-9 w-full rounded-lg border border-slate-300 pl-8 pr-2.5 font-mono text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleGenerateBarcode}
                      title="Generate sample barcode"
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={setField('category')}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Brand (Optional)
                  </label>
                  <input
                    value={form.brand}
                    onChange={setField('brand')}
                    placeholder="e.g. India Gate, Amul"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700">
                    Product Description
                  </label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={setField('description')}
                    placeholder="Brief shelf description, pack highlights, or storage notes..."
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Variants & Packaging */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-navy-950">
                  Section 2 — Variants & Packaging
                </h3>
                <p className="text-[11px] text-slate-500">
                  Configure unit of measure, pack size, and variant attributes
                </p>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Variant Label
                </label>
                <input
                  value={form.variant}
                  onChange={setField('variant')}
                  placeholder="e.g. 1 kg Pack, 500ml Bottle"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Unit
                </label>
                <select
                  value={form.unit}
                  onChange={setField('unit')}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 sm:grid-cols-4">
              <div>
                <label className="block text-[11px] font-medium text-slate-600">
                  Size
                </label>
                <input
                  value={form.size}
                  onChange={setField('size')}
                  placeholder="e.g. Large"
                  className="mt-1 h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600">
                  Weight
                </label>
                <input
                  value={form.weight}
                  onChange={setField('weight')}
                  placeholder="e.g. 500g"
                  className="mt-1 h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600">
                  Colour
                </label>
                <input
                  value={form.colour}
                  onChange={setField('colour')}
                  placeholder="e.g. Gold"
                  className="mt-1 h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600">
                  Pack Size
                </label>
                <input
                  value={form.packSize}
                  onChange={setField('packSize')}
                  placeholder="e.g. Box of 12"
                  className="mt-1 h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs"
                />
              </div>
            </div>
          </section>

          {/* Section 3: Pricing & Tax */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-success-50 text-success-700">
                  <IndianRupee className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-navy-950">
                    Section 3 — Pricing & Tax
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Purchase cost, retail selling price, and GST/tax rate
                  </p>
                </div>
              </div>
              {priceNum > 0 && (
                <div className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                  Est. Margin:{' '}
                  <span
                    className={cn(
                      'font-bold',
                      profit >= 0 ? 'text-success-700' : 'text-danger-600'
                    )}
                  >
                    {formatINR(profit)} ({marginPct}%)
                  </span>
                </div>
              )}
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
                <label className="block text-xs font-medium text-slate-700">
                  Purchase Cost (₹) <span className="text-danger-600">*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.purchaseCost}
                  onChange={setField('purchaseCost')}
                  placeholder="0.00"
                  className={cn(
                    'mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm font-medium tabular-nums',
                    fieldErrors.purchaseCost
                      ? 'border-danger-600'
                      : 'border-slate-300'
                  )}
                />
                {fieldErrors.purchaseCost && (
                  <p className="mt-1 text-[11px] font-medium text-danger-600">
                    {fieldErrors.purchaseCost}
                  </p>
                )}
              </div>

              <div className="rounded-xl border-2 border-navy-200 bg-navy-50/35 p-3.5">
                <label className="block text-xs font-semibold text-navy-900">
                  Selling Price (₹) <span className="text-danger-600">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  step="0.01"
                  value={form.sellingPrice}
                  onChange={setField('sellingPrice')}
                  placeholder="0.00"
                  className={cn(
                    'mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-base font-bold text-navy-950 tabular-nums',
                    fieldErrors.sellingPrice
                      ? 'border-danger-600'
                      : 'border-navy-300'
                  )}
                />
                {fieldErrors.sellingPrice && (
                  <p className="mt-1 text-[11px] font-medium text-danger-600">
                    {fieldErrors.sellingPrice}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Tax / GST (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.taxRate}
                  onChange={setField('taxRate')}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  MRP (₹) (Optional)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.mrp}
                  onChange={setField('mrp')}
                  placeholder="Max Retail Price"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
                />
              </div>
            </div>
          </section>

          {/* Section 4: Inventory & Stock */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-electric-50 text-electric-700">
                <Boxes className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-navy-950">
                  Section 4 — Inventory & Stock
                </h3>
                <p className="text-[11px] text-slate-500">
                  Opening stock, low-stock reorder alert, and branch assignment
                </p>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Opening / Current Quantity
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={setField('stock')}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm font-semibold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Minimum Stock Level
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.minStock}
                  onChange={setField('minStock')}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Warehouse / Branch
                </label>
                <select
                  value={form.warehouse}
                  onChange={setField('warehouse')}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  {BRANCHES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Maximum Stock Level
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.maxStock}
                  onChange={setField('maxStock')}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Supplier
                </label>
                <input
                  type="text"
                  value={form.supplier}
                  onChange={setField('supplier')}
                  placeholder="e.g. Mahajan Traders"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Storage Location / Rack
                </label>
                <input
                  type="text"
                  value={form.storageLocation}
                  onChange={setField('storageLocation')}
                  placeholder="e.g. Rack A-01"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Inventory Tracking Method
              </label>
              <select
                value={form.trackingMethod}
                onChange={setField('trackingMethod')}
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                {TRACKING_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            {/* Informational Stock Preview */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-electric-200/70 bg-electric-50/50 px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-700">
                <span>
                  Opening Stock:{' '}
                  <strong className="font-semibold text-navy-950">
                    {openingQty} {form.unit}
                  </strong>
                </span>
                <span>
                  Minimum Stock Alert:{' '}
                  <strong className="font-semibold text-navy-950">
                    {minQty} {form.unit}
                  </strong>
                </span>
              </div>
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                  previewStatus === 'Out of Stock'
                    ? 'bg-danger-100 text-danger-800'
                    : previewStatus === 'Low Stock'
                      ? 'bg-warning-100 text-warning-800'
                      : 'bg-success-100 text-success-800'
                )}
              >
                {previewStatus}
              </span>
            </div>
          </section>

          {/* Section 5: Additional Information */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-navy-950">
                  Section 5 — Additional Information
                </h3>
                <p className="text-[11px] text-slate-500">
                  Catalogue visibility and sales velocity classification
                </p>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Turnover Velocity
                </label>
                <select
                  value={form.velocity}
                  onChange={setField('velocity')}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="Fast">Fast Moving</option>
                  <option value="Slow">Slow Moving</option>
                </select>
              </div>

              <div className="flex items-end pb-1.5">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={setField('isActive')}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <span>Active in POS & Catalogue</span>
                </label>
              </div>
            </div>
          </section>
        </form>

        {/* Fixed Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-3.5 sm:px-6">
          <p className="hidden text-xs text-slate-400 sm:block">
            Fields marked <span className="text-danger-600">*</span> are required
          </p>
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <ReusableButton size="md" variant="secondary" onClick={onClose}>
              Cancel
            </ReusableButton>
            <ReusableButton type="submit" form="product-form" size="md">
              {isEdit ? 'Save Product' : 'Create Product'}
            </ReusableButton>
          </div>
        </div>
      </div>
    </div>
  );
}
