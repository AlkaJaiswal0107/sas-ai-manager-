import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Info,
  RotateCcw,
  UploadCloud,
  XCircle,
} from 'lucide-react';
import { StatusBadge } from '@/components/common';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { formatINR } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const STEPS = [
  { id: 1, label: 'Upload File' },
  { id: 2, label: 'Map Columns' },
  { id: 3, label: 'Preview Products' },
  { id: 4, label: 'Validate Data' },
  { id: 5, label: 'Confirm Import' },
];

const TARGET_FIELDS = [
  { key: 'name', label: 'Product Name', required: true },
  { key: 'sku', label: 'SKU', required: true },
  { key: 'barcode', label: 'Barcode', required: false },
  { key: 'category', label: 'Category', required: false },
  { key: 'unit', label: 'Unit', required: false },
  { key: 'variant', label: 'Variant', required: false },
  { key: 'purchaseCost', label: 'Purchase Cost', required: true },
  { key: 'sellingPrice', label: 'Selling Price', required: true },
  { key: 'taxRate', label: 'Tax (%)', required: false },
  { key: 'stock', label: 'Opening Quantity', required: false },
  { key: 'minStock', label: 'Minimum Stock Level', required: false },
];

const SAMPLE_CSV_CONTENT = [
  'Product Name,SKU,Barcode,Category,Unit,Variant,Purchase Cost,Selling Price,Tax,Opening Quantity,Minimum Stock Level',
  'Tata Salt 1kg,GR-SLT-1K,8901010002018,Groceries,kg,1 kg Pack,22,28,0,45,10',
  'Amul Butter 500g,DR-BUT-500,8901010002025,Dairy,pcs,500g Brick,245,285,12,18,6',
  'Filter Coffee 200g,BV-COF-200,8901010002032,Beverages,pcs,200g Jar,180,240,5,0,5',
  ',GR-DUP-01,8901010002049,Groceries,pcs,500g,50,70,5,12,4',
  'Sugar 1kg Duplicate SKU,GR-SUG-1K,8901010002056,Groceries,kg,1 kg Pack,40,95,5,20,8',
].join('\n');

/**
 * Simple RFC-4180-compatible CSV parser for browser-side preview.
 */
function parseCsvText(text) {
  const lines = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);

  if (lines.length === 0) return { headers: [], rows: [] };

  const parseLine = (line) => {
    const out = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    out.push(current.trim());
    return out;
  };

  const headers = parseLine(lines[0]);
  const rows = lines.slice(1).map((line) => {
    const cells = parseLine(line);
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cells[idx] ?? '';
    });
    return obj;
  });

  return { headers, rows };
}

function autoMapColumns(headers) {
  const mapping = {};
  const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

  const aliases = {
    name: ['productname', 'name', 'title', 'itemname'],
    sku: ['sku', 'skucode', 'code'],
    barcode: ['barcode', 'ean', 'upc', 'gtin'],
    category: ['category', 'cat'],
    unit: ['unit', 'uom'],
    variant: ['variant', 'variantlabel', 'pack'],
    purchaseCost: ['purchasecost', 'cost', 'costprice', 'buyprice'],
    sellingPrice: ['sellingprice', 'price', 'mrp', 'saleprice'],
    taxRate: ['tax', 'taxrate', 'gst'],
    stock: ['openingquantity', 'stock', 'qty', 'quantity', 'openingstock'],
    minStock: ['minimumstocklevel', 'minstock', 'reorderlevel'],
  };

  TARGET_FIELDS.forEach((field) => {
    const candidates = aliases[field.key] || [normalize(field.key)];
    const matchedHeader = headers.find((h) =>
      candidates.includes(normalize(h))
    );
    mapping[field.key] = matchedHeader || '';
  });

  return mapping;
}

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

/**
 * 5-step Bulk Product Import wizard (browser-side CSV parsing & validation demo).
 */
export function BulkImportTab({ existingProducts = [], onConfirmImport }) {
  const fileInputRef = useRef(null);
  const [step, setStep] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [fileMeta, setFileMeta] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [sourceHeaders, setSourceHeaders] = useState([]);
  const [rawRows, setRawRows] = useState([]);
  const [columnMap, setColumnMap] = useState({});
  const [mappedRows, setMappedRows] = useState([]);
  const [importDoneCount, setImportDoneCount] = useState(null);
  const [fileNotice, setFileNotice] = useState('');

  const buildMappedRows = (rows, mapping) =>
    rows.map((raw, idx) => ({
      _rowId: idx + 1,
      name: mapping.name ? raw[mapping.name] ?? '' : '',
      sku: mapping.sku ? raw[mapping.sku] ?? '' : '',
      barcode: mapping.barcode ? raw[mapping.barcode] ?? '' : '',
      category: (mapping.category ? raw[mapping.category] : '') || 'Groceries',
      unit: (mapping.unit ? raw[mapping.unit] : '') || 'pcs',
      variant: mapping.variant ? raw[mapping.variant] ?? '' : '',
      purchaseCost: mapping.purchaseCost ? raw[mapping.purchaseCost] ?? '' : '',
      sellingPrice: mapping.sellingPrice ? raw[mapping.sellingPrice] ?? '' : '',
      taxRate: mapping.taxRate ? raw[mapping.taxRate] ?? '5' : '5',
      stock: mapping.stock ? raw[mapping.stock] ?? '0' : '0',
      minStock: mapping.minStock ? raw[mapping.minStock] ?? '5' : '5',
    }));

  const loadParsedData = (headers, rows, meta, notice = '') => {
    const mapping = autoMapColumns(headers);
    setFileMeta(meta);
    setSourceHeaders(headers);
    setRawRows(rows);
    setColumnMap(mapping);
    setMappedRows(buildMappedRows(rows, mapping));
    setImportDoneCount(null);
    setFileNotice(notice);
    setUploadProgress(100);
  };

  const handleFileSelected = (file) => {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'xls', 'xlsx'].includes(ext || '')) {
      setFileNotice('Unsupported file format. Please select a CSV, XLS, or XLSX file.');
      return;
    }

    setUploadProgress(35);

    if (ext === 'csv') {
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const { headers, rows } = parseCsvText(text);
        if (headers.length === 0) {
          setFileNotice('The selected CSV appears empty.');
          setUploadProgress(0);
          return;
        }
        loadParsedData(headers, rows, {
          name: file.name,
          size: formatBytes(file.size),
          type: 'CSV',
        });
      };
      reader.readAsText(file);
    } else {
      // XLS / XLSX preview without external Excel parser dependency
      const { headers, rows } = parseCsvText(SAMPLE_CSV_CONTENT);
      loadParsedData(
        headers,
        rows,
        {
          name: file.name,
          size: formatBytes(file.size),
          type: ext.toUpperCase(),
        },
        `Excel (${ext.toUpperCase()}) binary parsing is simulated with sample rows in this frontend-only phase. Use CSV for live browser parsing.`
      );
    }
  };

  const handleLoadSample = () => {
    const { headers, rows } = parseCsvText(SAMPLE_CSV_CONTENT);
    loadParsedData(headers, rows, {
      name: 'sample-retail-products.csv',
      size: '0.6 KB',
      type: 'CSV (Demo)',
    });
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ai-shop-product-import-template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleMappingChange = (targetKey, sourceCol) => {
    const nextMap = { ...columnMap, [targetKey]: sourceCol };
    setColumnMap(nextMap);
    setMappedRows(buildMappedRows(rawRows, nextMap));
  };

  const handleEditCell = (rowId, key, value) => {
    setMappedRows((prev) =>
      prev.map((r) => (r._rowId === rowId ? { ...r, [key]: value } : r))
    );
  };

  const validationReport = useMemo(() => {
    const existingSkus = new Set(
      existingProducts.map((p) => p.sku.trim().toLowerCase())
    );
    const seenInFile = new Set();

    const evaluated = mappedRows.map((row) => {
      const issues = [];
      const missingFields = [];

      if (!String(row.name).trim()) missingFields.push('Product Name');
      if (!String(row.sku).trim()) missingFields.push('SKU');

      const cost = Number(row.purchaseCost);
      const price = Number(row.sellingPrice);
      if (row.purchaseCost === '' || Number.isNaN(cost) || cost < 0) {
        issues.push('Invalid purchase cost');
      }
      if (row.sellingPrice === '' || Number.isNaN(price) || price <= 0) {
        issues.push('Invalid selling price');
      }

      const skuNorm = String(row.sku).trim().toLowerCase();
      let isDuplicate = false;
      if (skuNorm) {
        if (existingSkus.has(skuNorm) || seenInFile.has(skuNorm)) {
          isDuplicate = true;
          issues.push('Duplicate SKU');
        }
        seenInFile.add(skuNorm);
      }

      if (missingFields.length > 0) {
        issues.unshift(`Missing: ${missingFields.join(', ')}`);
      }

      return {
        ...row,
        isValid: issues.length === 0,
        isDuplicate,
        hasMissing: missingFields.length > 0,
        issues,
      };
    });

    const validRows = evaluated.filter((r) => r.isValid);
    const invalidRows = evaluated.filter((r) => !r.isValid);
    const duplicateCount = evaluated.filter((r) => r.isDuplicate).length;
    const missingCount = evaluated.filter((r) => r.hasMissing).length;

    return {
      rows: evaluated,
      validRows,
      invalidRows,
      duplicateCount,
      missingCount,
    };
  }, [mappedRows, existingProducts]);

  const handleFinalImport = () => {
    const itemsToAdd = validationReport.validRows.map((r) => ({
      name: String(r.name).trim(),
      sku: String(r.sku).trim(),
      barcode: String(r.barcode || '').trim(),
      category: String(r.category || 'Groceries').trim(),
      unit: String(r.unit || 'pcs').trim(),
      variant: String(r.variant || r.unit || 'pcs').trim(),
      purchaseCost: Number(r.purchaseCost || 0),
      sellingPrice: Number(r.sellingPrice || 0),
      taxRate: Number(r.taxRate || 0),
      stock: Number(r.stock || 0),
      minStock: Number(r.minStock || 5),
      velocity: 'Fast',
      isActive: true,
    }));

    onConfirmImport(itemsToAdd);
    setImportDoneCount(itemsToAdd.length);
  };

  const resetWizard = () => {
    setStep(1);
    setFileMeta(null);
    setUploadProgress(0);
    setSourceHeaders([]);
    setRawRows([]);
    setColumnMap({});
    setMappedRows([]);
    setImportDoneCount(null);
    setFileNotice('');
  };

  return (
    <div className="space-y-5">
      {/* Stepper Header */}
      <ReusableCard className="px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-navy-950">
              Bulk Product Import
            </h2>
            <p className="text-xs text-slate-500">
              Import hundreds of SKUs from CSV or Excel spreadsheets with column mapping and validation.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ReusableButton
              size="sm"
              variant="secondary"
              icon={Download}
              onClick={handleDownloadTemplate}
            >
              Download Sample Template
            </ReusableButton>
            {fileMeta && (
              <ReusableButton
                size="sm"
                variant="ghost"
                icon={RotateCcw}
                onClick={resetWizard}
              >
                Start Over
              </ReusableButton>
            )}
          </div>
        </div>

        <nav aria-label="Import steps" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {STEPS.map((s) => {
            const isCurrent = step === s.id;
            const isComplete = step > s.id;
            const canJump = Boolean(fileMeta) && s.id <= 5;
            return (
              <button
                key={s.id}
                type="button"
                disabled={!canJump}
                onClick={() => canJump && setStep(s.id)}
                className={cn(
                  'flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors',
                  isCurrent
                    ? 'border-navy-900 bg-navy-900 text-white'
                    : isComplete
                      ? 'border-success-200 bg-success-50 text-success-800'
                      : 'border-slate-200 bg-slate-50 text-slate-500',
                  canJump && !isCurrent && 'hover:border-navy-300'
                )}
              >
                <span
                  className={cn(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
                    isCurrent
                      ? 'bg-white text-navy-900'
                      : isComplete
                        ? 'bg-success-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                  )}
                >
                  {s.id}
                </span>
                <span className="truncate font-medium">{s.label}</span>
              </button>
            );
          })}
        </nav>
      </ReusableCard>

      {/* Step 1: Upload File */}
      {step === 1 && (
        <ReusableCard>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFileSelected(file);
            }}
            className={cn(
              'flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors',
              isDragging
                ? 'border-indigo-500 bg-indigo-50/60'
                : 'border-slate-300 bg-slate-50/60 hover:border-navy-300'
            )}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-800">
              <UploadCloud className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-navy-950">
              Drag & drop your product spreadsheet here
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Supported formats: <strong className="text-slate-700">CSV, XLS, XLSX</strong>
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <ReusableButton
                size="md"
                icon={FileSpreadsheet}
                onClick={() => fileInputRef.current?.click()}
              >
                Upload File
              </ReusableButton>
              <ReusableButton
                size="md"
                variant="secondary"
                onClick={handleLoadSample}
              >
                Load Sample CSV Data
              </ReusableButton>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xls,.xlsx"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelected(file);
                e.target.value = '';
              }}
            />
          </div>

          {fileNotice && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-warning-200 bg-warning-50 px-3.5 py-2.5 text-xs text-warning-800">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning-600" />
              <span>{fileNotice}</span>
            </div>
          )}

          {fileMeta && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success-50 text-success-700">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-navy-950">
                      {fileMeta.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {fileMeta.size} • {fileMeta.type} • {rawRows.length} rows detected
                    </p>
                  </div>
                </div>
                <StatusBadge tone="success" dot>
                  Ready to Map
                </StatusBadge>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-success-600 transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-5 flex justify-end">
            <ReusableButton
              size="md"
              icon={ArrowRight}
              iconPosition="right"
              disabled={!fileMeta}
              onClick={() => setStep(2)}
            >
              Continue to Map Columns
            </ReusableButton>
          </div>
        </ReusableCard>
      )}

      {/* Step 2: Map Columns */}
      {step === 2 && (
        <ReusableCard
          title="Step 2 — Map Spreadsheet Columns"
          subtitle="Match columns from your uploaded file to AI Shop Manager product fields"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TARGET_FIELDS.map((field) => (
              <div
                key={field.key}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
              >
                <label className="flex items-center justify-between text-xs font-semibold text-navy-900">
                  <span>
                    {field.label}
                    {field.required && <span className="text-danger-600"> *</span>}
                  </span>
                  {columnMap[field.key] ? (
                    <span className="text-[11px] font-medium text-success-700">
                      Mapped
                    </span>
                  ) : (
                    <span className="text-[11px] font-normal text-slate-400">
                      Unmapped
                    </span>
                  )}
                </label>
                <select
                  value={columnMap[field.key] || ''}
                  onChange={(e) => handleMappingChange(field.key, e.target.value)}
                  className="mt-1.5 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700"
                >
                  <option value="">— Skip / Default —</option>
                  {sourceHeaders.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between">
            <ReusableButton
              size="md"
              variant="secondary"
              icon={ArrowLeft}
              onClick={() => setStep(1)}
            >
              Back
            </ReusableButton>
            <ReusableButton
              size="md"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => setStep(3)}
            >
              Preview Products
            </ReusableButton>
          </div>
        </ReusableCard>
      )}

      {/* Step 3: Preview Products */}
      {step === 3 && (
        <ReusableCard
          title="Step 3 — Preview & Quick Edit Products"
          subtitle="Review parsed rows and edit any values directly before validation"
          padding="none"
        >
          <div className="overflow-x-auto p-4">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2.5 text-left font-semibold text-slate-500">#</th>
                  <th className="px-3 py-2.5 text-left font-semibold text-slate-500">Product Name</th>
                  <th className="px-3 py-2.5 text-left font-semibold text-slate-500">SKU</th>
                  <th className="px-3 py-2.5 text-left font-semibold text-slate-500">Category</th>
                  <th className="px-3 py-2.5 text-left font-semibold text-slate-500">Cost (₹)</th>
                  <th className="px-3 py-2.5 text-left font-semibold text-slate-500">Price (₹)</th>
                  <th className="px-3 py-2.5 text-left font-semibold text-slate-500">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {mappedRows.map((row) => (
                  <tr key={row._rowId}>
                    <td className="px-3 py-2 text-slate-400">{row._rowId}</td>
                    <td className="px-3 py-2">
                      <input
                        value={row.name}
                        onChange={(e) => handleEditCell(row._rowId, 'name', e.target.value)}
                        placeholder="Required"
                        className="h-8 w-44 rounded border border-slate-200 px-2 text-xs"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        value={row.sku}
                        onChange={(e) => handleEditCell(row._rowId, 'sku', e.target.value)}
                        placeholder="Required"
                        className="h-8 w-28 rounded border border-slate-200 px-2 font-mono text-xs"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        value={row.category}
                        onChange={(e) => handleEditCell(row._rowId, 'category', e.target.value)}
                        className="h-8 w-28 rounded border border-slate-200 px-2 text-xs"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        value={row.purchaseCost}
                        onChange={(e) => handleEditCell(row._rowId, 'purchaseCost', e.target.value)}
                        className="h-8 w-20 rounded border border-slate-200 px-2 text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        value={row.sellingPrice}
                        onChange={(e) => handleEditCell(row._rowId, 'sellingPrice', e.target.value)}
                        className="h-8 w-20 rounded border border-slate-200 px-2 text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        value={row.stock}
                        onChange={(e) => handleEditCell(row._rowId, 'stock', e.target.value)}
                        className="h-8 w-16 rounded border border-slate-200 px-2 text-xs tabular-nums"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
            <ReusableButton
              size="md"
              variant="secondary"
              icon={ArrowLeft}
              onClick={() => setStep(2)}
            >
              Back
            </ReusableButton>
            <ReusableButton
              size="md"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => setStep(4)}
            >
              Validate Data
            </ReusableButton>
          </div>
        </ReusableCard>
      )}

      {/* Step 4: Validate Data */}
      {step === 4 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-success-200 bg-success-50/70 p-3.5">
              <p className="text-xs font-medium text-success-800">Valid Rows</p>
              <p className="mt-1 text-2xl font-bold text-success-800 tabular-nums">
                {validationReport.validRows.length}
              </p>
            </div>
            <div className="rounded-xl border border-danger-200 bg-danger-50/70 p-3.5">
              <p className="text-xs font-medium text-danger-800">Invalid Rows</p>
              <p className="mt-1 text-2xl font-bold text-danger-800 tabular-nums">
                {validationReport.invalidRows.length}
              </p>
            </div>
            <div className="rounded-xl border border-warning-200 bg-warning-50/70 p-3.5">
              <p className="text-xs font-medium text-warning-800">Duplicate SKUs</p>
              <p className="mt-1 text-2xl font-bold text-warning-800 tabular-nums">
                {validationReport.duplicateCount}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="text-xs font-medium text-slate-600">Missing Required</p>
              <p className="mt-1 text-2xl font-bold text-navy-950 tabular-nums">
                {validationReport.missingCount}
              </p>
            </div>
          </div>

          <ReusableCard
            title="Step 4 — Validation Results"
            subtitle="Rows with errors will be skipped unless corrected in Preview"
            padding="none"
          >
            <div className="overflow-x-auto p-4">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2.5 text-left font-semibold text-slate-500">Row</th>
                    <th className="px-3 py-2.5 text-left font-semibold text-slate-500">Product</th>
                    <th className="px-3 py-2.5 text-left font-semibold text-slate-500">SKU</th>
                    <th className="px-3 py-2.5 text-right font-semibold text-slate-500">Price</th>
                    <th className="px-3 py-2.5 text-left font-semibold text-slate-500">Status</th>
                    <th className="px-3 py-2.5 text-left font-semibold text-slate-500">Validation Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {validationReport.rows.map((row) => (
                    <tr key={row._rowId}>
                      <td className="px-3 py-2.5 text-slate-400">#{row._rowId}</td>
                      <td className="px-3 py-2.5 font-medium text-navy-900">
                        {row.name || <span className="italic text-danger-600">Missing name</span>}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-slate-700">
                        {row.sku || <span className="italic text-danger-600">Missing SKU</span>}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {formatINR(Number(row.sellingPrice || 0))}
                      </td>
                      <td className="px-3 py-2.5">
                        {row.isValid ? (
                          <StatusBadge tone="success" dot>Valid</StatusBadge>
                        ) : (
                          <StatusBadge tone="danger" dot>Invalid</StatusBadge>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {row.isValid ? (
                          <span className="text-success-700">Ready to import</span>
                        ) : (
                          <span className="font-medium text-danger-700">
                            {row.issues.join(' • ')}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
              <ReusableButton
                size="md"
                variant="secondary"
                icon={ArrowLeft}
                onClick={() => setStep(3)}
              >
                Back to Edit Rows
              </ReusableButton>
              <ReusableButton
                size="md"
                icon={ArrowRight}
                iconPosition="right"
                disabled={validationReport.validRows.length === 0}
                onClick={() => setStep(5)}
              >
                Continue to Confirm
              </ReusableButton>
            </div>
          </ReusableCard>
        </div>
      )}

      {/* Step 5: Confirm Import */}
      {step === 5 && (
        <ReusableCard
          title="Step 5 — Confirm Bulk Import"
          subtitle="Frontend-only demonstration: valid rows will be added to your local Product Catalogue state"
        >
          {importDoneCount !== null ? (
            <div className="rounded-xl border border-success-200 bg-success-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-success-600" />
              <h3 className="mt-3 text-base font-semibold text-navy-950">
                {importDoneCount} Products Added to Frontend Catalogue
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                This simulated import updated local React state only (no backend database changes).
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <ReusableButton size="sm" variant="secondary" onClick={resetWizard}>
                  Import Another File
                </ReusableButton>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-xl border border-success-200 bg-success-50/60 p-4">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-success-600" />
                  <div>
                    <p className="text-sm font-semibold text-navy-950">
                      {validationReport.validRows.length} Valid Products Ready
                    </p>
                    <p className="text-xs text-slate-600">
                      Will be added to the Product Catalogue
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  {validationReport.invalidRows.length > 0 ? (
                    <AlertTriangle className="h-6 w-6 shrink-0 text-warning-600" />
                  ) : (
                    <XCircle className="h-6 w-6 shrink-0 text-slate-400" />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-navy-950">
                      {validationReport.invalidRows.length} Invalid Rows Skipped
                    </p>
                    <p className="text-xs text-slate-600">
                      Duplicate SKUs or missing required fields
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-electric-200 bg-electric-50/60 px-3.5 py-2.5 text-xs text-electric-800">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  UI Demonstration Notice: No files are uploaded to a server and no backend database records are created.
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <ReusableButton
                  size="md"
                  variant="secondary"
                  icon={ArrowLeft}
                  onClick={() => setStep(4)}
                >
                  Back
                </ReusableButton>
                <ReusableButton
                  size="md"
                  variant="primary"
                  onClick={handleFinalImport}
                >
                  Confirm Import ({validationReport.validRows.length} Products)
                </ReusableButton>
              </div>
            </div>
          )}
        </ReusableCard>
      )}
    </div>
  );
}
