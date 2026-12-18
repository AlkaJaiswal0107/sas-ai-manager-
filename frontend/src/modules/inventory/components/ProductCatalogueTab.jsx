import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Barcode,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  Eye,
  MoreVertical,
  Power,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '@/mock-data/products';
import { EmptyState, StatusBadge } from '@/components/common';
import {
  FilterDropdown,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ProductThumbnail } from './ProductThumbnail';
import { formatINR } from '@/utils/formatters';
import { cn } from '@/utils/cn';

/**
 * Computes normalized stock status for display and filtering.
 */
export function getStockStatus(product) {
  const stock = Number(product?.stock || 0);
  const minStock = Number(product?.minStock || 0);
  if (stock <= 0) return 'Out of Stock';
  if (stock <= minStock) return 'Low Stock';
  return 'In Stock';
}

const STOCK_STATUS_TONE = {
  'In Stock': 'success',
  'Low Stock': 'warning',
  'Out of Stock': 'danger',
};

const SORT_OPTIONS = [
  { value: 'name-asc', label: 'Name: A → Z' },
  { value: 'name-desc', label: 'Name: Z → A' },
  { value: 'stock-asc', label: 'Stock: Low → High' },
  { value: 'stock-desc', label: 'Stock: High → Low' },
  { value: 'price-asc', label: 'Price: Low → High' },
  { value: 'price-desc', label: 'Price: High → Low' },
];

/**
 * Professional Product Catalogue with search, filters, sorting, pagination, and row actions.
 */
export function ProductCatalogueTab({
  products = [],
  search,
  onSearchChange,
  catFilter,
  onCatFilterChange,
  stockFilter,
  onStockFilterChange,
  activeFilter,
  onActiveFilterChange,
  onViewProduct,
  onEditProduct,
  onAdjustStock,
  onScanProduct,
  onDuplicateProduct,
  onToggleActive,
  onRecordWastage,
  onAddProduct,
}) {
  const [sortBy, setSortBy] = useState('name-asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [openMenuId, setOpenMenuId] = useState(null);
  const menuContainerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target)
      ) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = products.filter((p) => {
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q));

      const matchCat = !catFilter || p.category === catFilter;

      const status = getStockStatus(p);
      const matchStock =
        stockFilter === 'all' ||
        (stockFilter === 'in' && status === 'In Stock') ||
        (stockFilter === 'low' && status === 'Low Stock') ||
        (stockFilter === 'out' && status === 'Out of Stock');

      const isActive = p.isActive !== false;
      const matchActive =
        activeFilter === 'all' ||
        (activeFilter === 'active' && isActive) ||
        (activeFilter === 'inactive' && !isActive);

      return matchQuery && matchCat && matchStock && matchActive;
    });

    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'stock-asc':
          return Number(a.stock) - Number(b.stock);
        case 'stock-desc':
          return Number(b.stock) - Number(a.stock);
        case 'price-asc':
          return Number(a.sellingPrice) - Number(b.sellingPrice);
        case 'price-desc':
          return Number(b.sellingPrice) - Number(a.sellingPrice);
        case 'name-asc':
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return sorted;
  }, [products, search, catFilter, stockFilter, activeFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
  }, [search, catFilter, stockFilter, activeFilter, sortBy, pageSize]);

  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, safePage, pageSize]);

  const hasFilters =
    Boolean(search.trim()) ||
    Boolean(catFilter) ||
    stockFilter !== 'all' ||
    activeFilter !== 'all';

  const resetFilters = () => {
    onSearchChange('');
    onCatFilterChange('');
    onStockFilterChange('all');
    onActiveFilterChange('all');
  };

  return (
    <ReusableCard padding="none" className="overflow-visible">
      {/* Toolbar */}
      <div className="border-b border-slate-100 px-5 py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <SearchInput
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search name, SKU, barcode..."
              className="w-full sm:w-64"
            />
            <FilterDropdown
              value={catFilter}
              onChange={onCatFilterChange}
              placeholder="All Categories"
              options={PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c }))}
              className="w-full sm:w-44"
            />
            <FilterDropdown
              value={activeFilter}
              onChange={(v) => onActiveFilterChange(v || 'all')}
              placeholder="All Statuses"
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'active', label: 'Active Only' },
                { value: 'inactive', label: 'Inactive Only' },
              ]}
              className="w-full sm:w-36"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
            {/* Stock status quick pills */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'in', label: 'In Stock' },
                { id: 'low', label: 'Low Stock' },
                { id: 'out', label: 'Out of Stock' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => onStockFilterChange(pill.id)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                    stockFilter === pill.id
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600 hover:text-navy-900'
                  )}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {/* Sort selector */}
            <div className="relative inline-flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs font-medium text-slate-700 hover:border-slate-300 focus:border-indigo-500 focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {hasFilters && (
              <ReusableButton
                size="sm"
                variant="ghost"
                icon={RotateCcw}
                onClick={resetFilters}
              >
                Reset
              </ReusableButton>
            )}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredAndSorted.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="No matching products"
            description="Try adjusting your search query, category, or stock status filters."
            action={
              hasFilters ? (
                <ReusableButton size="sm" variant="secondary" onClick={resetFilters}>
                  Clear All Filters
                </ReusableButton>
              ) : (
                <ReusableButton size="sm" onClick={onAddProduct}>
                  Add First Product
                </ReusableButton>
              )
            }
          />
        </div>
      ) : (
        <>
          {/* Desktop & Tablet Table */}
          <div className="hidden md:block overflow-x-auto" ref={menuContainerRef}>
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50/80">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Product
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    SKU / Barcode
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Variant
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    Purchase Cost
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    Selling Price
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    Available Stock
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    Stock Status
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginated.map((product) => {
                  const stockStatus = getStockStatus(product);
                  const isActive = product.isActive !== false;
                  const menuOpen = openMenuId === product.id;

                  return (
                    <tr
                      key={product.id}
                      className={cn(
                        'transition-colors hover:bg-lavender-50/60',
                        !isActive && 'opacity-65'
                      )}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <ProductThumbnail product={product} size="md" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onViewProduct(product)}
                                className="truncate font-semibold text-navy-900 hover:text-indigo-600 text-left"
                              >
                                {product.name}
                              </button>
                              {!isActive && (
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                                  Inactive
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 max-w-[220px] truncate text-xs text-slate-500">
                              {product.brand
                                ? `${product.brand} • ${product.description || ''}`
                                : product.description || '—'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-mono text-xs font-semibold text-navy-900">
                          {product.sku}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                          {product.barcode || 'No barcode'}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                          {product.category}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-xs font-medium text-slate-800">
                          {product.variant || '—'}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Unit: {product.unit}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap tabular-nums text-slate-600">
                        {formatINR(Number(product.purchaseCost || 0))}
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap tabular-nums">
                        <span className="font-semibold text-navy-950">
                          {formatINR(Number(product.sellingPrice || 0))}
                        </span>
                        <p className="text-[11px] text-slate-400">
                          Tax {product.taxRate ?? 0}%
                        </p>
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap tabular-nums">
                        <span
                          className={cn(
                            'font-bold',
                            stockStatus === 'Out of Stock'
                              ? 'text-danger-600'
                              : stockStatus === 'Low Stock'
                                ? 'text-warning-700'
                                : 'text-navy-900'
                          )}
                        >
                          {product.stock} {product.unit}
                        </span>
                        <p className="text-[11px] text-slate-400">
                          Min: {product.minStock}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge
                          tone={STOCK_STATUS_TONE[stockStatus]}
                          dot
                        >
                          {stockStatus}
                        </StatusBadge>
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="relative inline-flex items-center justify-end gap-1">
                          <ReusableButton
                            size="sm"
                            variant="ghost"
                            icon={Eye}
                            onClick={() => onViewProduct(product)}
                            aria-label={`View ${product.name}`}
                          >
                            View
                          </ReusableButton>
                          <ReusableButton
                            size="sm"
                            variant="ghost"
                            icon={Edit3}
                            onClick={() => onEditProduct(product)}
                            aria-label={`Edit ${product.name}`}
                          >
                            Edit
                          </ReusableButton>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenuId(menuOpen ? null : product.id)
                            }
                            aria-label="More actions"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>

                          {menuOpen && (
                            <div className="absolute right-0 top-9 z-30 w-48 rounded-xl border border-slate-200 bg-white py-1.5 text-left shadow-lg">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onAdjustStock(product);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
                                Adjust Stock
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onScanProduct(product);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <Barcode className="h-3.5 w-3.5 text-slate-400" />
                                Open in Scanner
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onDuplicateProduct(product);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <Copy className="h-3.5 w-3.5 text-slate-400" />
                                Duplicate Product
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onToggleActive(product);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <Power className="h-3.5 w-3.5 text-slate-400" />
                                {isActive ? 'Mark Inactive' : 'Mark Active'}
                              </button>
                              <div className="my-1 border-t border-slate-100" />
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onRecordWastage(product);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-danger-600 hover:bg-danger-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Record Wastage
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="divide-y divide-slate-100 md:hidden">
            {paginated.map((product) => {
              const stockStatus = getStockStatus(product);
              const isActive = product.isActive !== false;
              return (
                <div key={product.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ProductThumbnail product={product} size="md" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-navy-900">
                          {product.name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {product.sku} • {product.category}
                        </p>
                      </div>
                    </div>
                    <StatusBadge tone={STOCK_STATUS_TONE[stockStatus]} dot>
                      {stockStatus}
                    </StatusBadge>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2.5 text-xs">
                    <div>
                      <span className="text-[11px] text-slate-500">Cost</span>
                      <p className="font-medium text-slate-700 tabular-nums">
                        {formatINR(Number(product.purchaseCost || 0))}
                      </p>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500">Price</span>
                      <p className="font-semibold text-navy-950 tabular-nums">
                        {formatINR(Number(product.sellingPrice || 0))}
                      </p>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500">Stock</span>
                      <p className="font-bold text-navy-900 tabular-nums">
                        {product.stock} {product.unit}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500">
                      {product.variant || product.unit}
                      {!isActive ? ' • Inactive' : ''}
                    </span>
                    <div className="flex items-center gap-1">
                      <ReusableButton
                        size="sm"
                        variant="ghost"
                        icon={Eye}
                        onClick={() => onViewProduct(product)}
                      >
                        View
                      </ReusableButton>
                      <ReusableButton
                        size="sm"
                        variant="secondary"
                        icon={Edit3}
                        onClick={() => onEditProduct(product)}
                      >
                        Edit
                      </ReusableButton>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>
                Showing{' '}
                <strong className="font-semibold text-navy-900">
                  {(safePage - 1) * pageSize + 1}
                </strong>
                –
                <strong className="font-semibold text-navy-900">
                  {Math.min(safePage * pageSize, filteredAndSorted.length)}
                </strong>{' '}
                of{' '}
                <strong className="font-semibold text-navy-900">
                  {filteredAndSorted.length}
                </strong>{' '}
                products
              </span>
              <span className="text-slate-300">|</span>
              <label className="inline-flex items-center gap-1.5">
                <span>Rows:</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="h-7 rounded border border-slate-200 bg-white px-1.5 text-xs font-medium text-slate-700"
                >
                  {[8, 15, 25, 50].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex items-center gap-1.5">
              <ReusableButton
                size="sm"
                variant="secondary"
                icon={ChevronLeft}
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </ReusableButton>
              <span className="px-2 text-xs font-medium text-slate-600 tabular-nums">
                Page {safePage} of {totalPages}
              </span>
              <ReusableButton
                size="sm"
                variant="secondary"
                icon={ChevronRight}
                iconPosition="right"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </ReusableButton>
            </div>
          </div>
        </>
      )}
    </ReusableCard>
  );
}
