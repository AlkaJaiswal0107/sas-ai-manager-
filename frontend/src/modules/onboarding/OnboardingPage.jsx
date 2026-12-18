import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_ROLE_PERMISSIONS,
  SHOP_CATEGORIES,
} from '@/mock-data/adminMockData';
import {
  CSV_CUSTOMER_PREVIEW,
  CSV_PRODUCT_PREVIEW,
} from '@/mock-data/onboardingMockData';
import { PageHeader, StatusBadge } from '@/components/common';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { BusinessPermissionsPanel } from '@/modules/admin/components/BusinessPermissionsPanel';

const STEPS = [
  { id: 1, title: 'Business Info' },
  { id: 2, title: 'OTP Verification' },
  { id: 3, title: 'Configuration' },
  { id: 4, title: 'Branch Setup' },
  { id: 5, title: 'Opening Stock & CSV' },
  { id: 6, title: 'Access Setup' },
  { id: 7, title: 'Final Summary' },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [completed, setCompleted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1: Business Information
  const [bizInfo, setBizInfo] = useState({
    businessName: 'Sharma General Store',
    ownerName: 'Rajesh Sharma',
    phone: '9812044101',
    email: 'rajesh@sharmastore.in',
    category: 'General retail',
  });

  // Step 2: OTP Verification (mock)
  const [otp, setOtp] = useState('482910');
  const [otpVerified, setOtpVerified] = useState(false);

  // Step 3: Business Configuration
  const [config, setConfig] = useState({
    taxMode: 'GST',
    gstin: '06ABCDE1234F1Z5',
    defaultTaxRate: '18',
    invoicePrefix: 'INV-2026-',
    startingNumber: '001',
  });

  // Step 4: Branch Setup
  const [branches, setBranches] = useState([
    {
      id: 1,
      name: 'Main Branch',
      address: 'Shop 14, Sadar Bazaar, Ambala',
      contact: '9812044101',
      type: 'Flagship / Main',
    },
  ]);

  // Step 5: Opening Stock & CSV Import Preview
  const [importTab, setImportTab] = useState('products');
  const [productsImported, setProductsImported] = useState(false);
  const [customersImported, setCustomersImported] = useState(false);

  // Step 6: Access Setup
  const [permissions, setPermissions] = useState(DEFAULT_ROLE_PERMISSIONS);

  const validateCurrentStep = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!bizInfo.businessName.trim() || !bizInfo.ownerName.trim()) {
        setErrorMsg('Business name and owner name are required.');
        return false;
      }
      if (bizInfo.phone.replace(/\D/g, '').length < 10) {
        setErrorMsg('Enter a valid 10-digit phone number.');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bizInfo.email.trim())) {
        setErrorMsg('Enter a valid email address.');
        return false;
      }
    }
    if (step === 2 && !otpVerified) {
      setErrorMsg('Please verify the mock OTP before continuing.');
      return false;
    }
    if (step === 3 && !config.invoicePrefix.trim()) {
      setErrorMsg('Invoice prefix is required.');
      return false;
    }
    if (step === 4) {
      const hasEmpty = branches.some(
        (b) => !b.name.trim() || !b.address.trim() || !b.contact.trim()
      );
      if (hasEmpty) {
        setErrorMsg('Fill all branch name, address, and contact fields.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    if (step < 6) {
      setStep((s) => s + 1);
    } else {
      setCompleted(true);
    }
  };

  const handleVerifyOtp = () => {
    if (otp.trim().length < 4) {
      setErrorMsg('Enter at least 4 digits for mock OTP verification.');
      return;
    }
    setErrorMsg('');
    setOtpVerified(true);
  };

  const addBranchRow = () => {
    setBranches((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: `Branch ${prev.length + 1}`,
        address: '',
        contact: '',
        type: 'Retail Outlet',
      },
    ]);
  };

  const updateBranch = (id, field, value) => {
    setBranches((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    );
  };

  const removeBranch = (id) => {
    if (branches.length <= 1) return;
    setBranches((prev) => prev.filter((b) => b.id !== id));
  };

  const resetWizard = () => {
    setStep(1);
    setCompleted(false);
    setOtpVerified(false);
    setErrorMsg('');
  };

  const activeRows =
    importTab === 'products' ? CSV_PRODUCT_PREVIEW : CSV_CUSTOMER_PREVIEW;
  const rejectedRows = activeRows.filter((r) => !r.valid);

  if (completed) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Tenant Onboarding Complete"
          subtitle="Business workspace is configured and ready for Phase 3 operational modules."
          badge={
            <StatusBadge tone="success" dot>
              Workspace Ready
            </StatusBadge>
          }
        />

        <ReusableCard
          title="Onboarding Summary"
          subtitle={`${bizInfo.businessName} (${bizInfo.category})`}
          footer={
            <div className="flex flex-wrap items-center justify-between gap-2">
              <ReusableButton
                size="sm"
                variant="secondary"
                icon={RotateCcw}
                onClick={resetWizard}
              >
                Onboard Another Shop
              </ReusableButton>
              <ReusableButton
                size="sm"
                variant="accent"
                onClick={() => navigate('/dashboard')}
              >
                Open Workspace
              </ReusableButton>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
              <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0" />
              <div>
                <p className="font-semibold">
                  {bizInfo.businessName} has been onboarded (mock frontend state).
                </p>
                <p className="text-xs text-teal-700">
                  Owner: {bizInfo.ownerName} • {bizInfo.phone} • {bizInfo.email}
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 text-sm">
              <div className="rounded-lg border border-slate-200 p-3.5">
                <p className="text-xs text-slate-500">Tax & Invoicing</p>
                <p className="mt-1 font-semibold text-navy-900">
                  {config.taxMode} ({config.defaultTaxRate}%)
                </p>
                <p className="text-xs text-slate-500">
                  Next bill: {config.invoicePrefix}
                  {config.startingNumber}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3.5">
                <p className="text-xs text-slate-500">Branches Configured</p>
                <p className="mt-1 font-semibold text-navy-900">
                  {branches.length} Branch{branches.length > 1 ? 'es' : ''}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {branches.map((b) => b.name).join(', ')}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3.5">
                <p className="text-xs text-slate-500">CSV Imports</p>
                <p className="mt-1 font-semibold text-navy-900">
                  Products: {productsImported ? '3 valid' : 'Skipped'} • Customers:{' '}
                  {customersImported ? '2 valid' : 'Skipped'}
                </p>
                <p className="text-xs text-slate-500">
                  Rejected rows flagged for review
                </p>
              </div>
            </div>
          </div>
        </ReusableCard>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenant Onboarding Wizard"
        subtitle="Onboard shop → OTP verification → Business / category → Branch setup → Open workspace."
        badge={<StatusBadge tone="primary">Step {step} of 7</StatusBadge>}
      />

      {/* Stepper Bar */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {STEPS.map((s) => {
          const isActive = s.id === step;
          const isDone = s.id < step;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (s.id < step) {
                  setErrorMsg('');
                  setStep(s.id);
                }
              }}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                isActive
                  ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                  : isDone
                  ? 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                  : 'border-slate-200 bg-white text-slate-500'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  isActive
                    ? 'bg-teal-500 text-white'
                    : isDone
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {isDone ? '✓' : s.id}
              </span>
              <span className="truncate">{s.title}</span>
            </button>
          );
        })}
      </div>

      {/* Step Card */}
      <ReusableCard
        title={`Step ${step}: ${STEPS[step - 1].title}`}
        footer={
          <div className="flex items-center justify-between">
            <ReusableButton
              size="sm"
              variant="secondary"
              disabled={step === 1}
              onClick={() => {
                setErrorMsg('');
                setStep((s) => Math.max(1, s - 1));
              }}
            >
              Previous
            </ReusableButton>
            <ReusableButton size="sm" variant="primary" onClick={handleNext}>
              {step === 6 ? 'Review Summary (Step 7)' : 'Next Step'}
            </ReusableButton>
          </div>
        }
      >
        {errorMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Business Name *
              </label>
              <input
                type="text"
                value={bizInfo.businessName}
                onChange={(e) =>
                  setBizInfo((p) => ({ ...p, businessName: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Owner Name *
              </label>
              <input
                type="text"
                value={bizInfo.ownerName}
                onChange={(e) =>
                  setBizInfo((p) => ({ ...p, ownerName: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Phone Number *
              </label>
              <input
                type="text"
                value={bizInfo.phone}
                onChange={(e) =>
                  setBizInfo((p) => ({ ...p, phone: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Email *
              </label>
              <input
                type="email"
                value={bizInfo.email}
                onChange={(e) =>
                  setBizInfo((p) => ({ ...p, email: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">
                Business Category *
              </label>
              <select
                value={bizInfo.category}
                onChange={(e) =>
                  setBizInfo((p) => ({ ...p, category: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              >
                {SHOP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="max-w-md space-y-4">
            <p className="text-sm text-slate-600">
              Mock OTP verification for{' '}
              <strong className="text-navy-900">{bizInfo.phone}</strong>. No actual
              SMS is sent in this frontend-only phase.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={otp}
                maxLength={6}
                onChange={(e) => {
                  setOtp(e.target.value);
                  setOtpVerified(false);
                }}
                placeholder="Enter 6-digit OTP"
                className="h-10 w-44 rounded-lg border border-slate-300 px-3 text-center text-base font-semibold tracking-widest"
              />
              <ReusableButton
                variant={otpVerified ? 'accent' : 'primary'}
                onClick={handleVerifyOtp}
              >
                {otpVerified ? 'Verified' : 'Verify OTP'}
              </ReusableButton>
            </div>
            {otpVerified && (
              <div className="flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                <span>Mock OTP verified successfully. You may proceed to Step 3.</span>
              </div>
            )}
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Business Category
              </label>
              <select
                value={bizInfo.category}
                onChange={(e) =>
                  setBizInfo((p) => ({ ...p, category: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              >
                {SHOP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Tax Mode (GST / Non-GST)
              </label>
              <select
                value={config.taxMode}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, taxMode: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              >
                <option value="GST">GST Registered</option>
                <option value="Non-GST">Non-GST / Composition</option>
              </select>
            </div>
            {config.taxMode === 'GST' && (
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  GSTIN
                </label>
                <input
                  type="text"
                  value={config.gstin}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, gstin: e.target.value }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Default Tax Rate (%)
              </label>
              <select
                value={config.defaultTaxRate}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, defaultTaxRate: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              >
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Invoice Prefix *
              </label>
              <input
                type="text"
                value={config.invoicePrefix}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, invoicePrefix: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Starting Invoice Number
              </label>
              <input
                type="text"
                value={config.startingNumber}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, startingNumber: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-600">
                Configure one or more branches for {bizInfo.businessName}.
              </p>
              <ReusableButton
                size="sm"
                variant="secondary"
                icon={Plus}
                onClick={addBranchRow}
              >
                Add Branch
              </ReusableButton>
            </div>

            {branches.map((br, idx) => (
              <div
                key={br.id}
                className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Branch Name *
                  </label>
                  <input
                    type="text"
                    value={br.name}
                    onChange={(e) => updateBranch(br.id, 'name', e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Address *
                  </label>
                  <input
                    type="text"
                    value={br.address}
                    onChange={(e) =>
                      updateBranch(br.id, 'address', e.target.value)
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Contact Number *
                  </label>
                  <input
                    type="text"
                    value={br.contact}
                    onChange={(e) =>
                      updateBranch(br.id, 'contact', e.target.value)
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Branch Type
                    </label>
                    <select
                      value={br.type}
                      onChange={(e) => updateBranch(br.id, 'type', e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm"
                    >
                      <option value="Flagship / Main">Flagship / Main</option>
                      <option value="Retail Outlet">Retail Outlet</option>
                      <option value="Warehouse / Godown">Warehouse / Godown</option>
                    </select>
                  </div>
                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => removeBranch(br.id)}
                      aria-label="Remove branch"
                      className="h-9 rounded-lg border border-rose-200 px-2.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* STEP 5 */}
        {step === 5 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setImportTab('products')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                    importTab === 'products'
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Product CSV Import
                </button>
                <button
                  type="button"
                  onClick={() => setImportTab('customers')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                    importTab === 'customers'
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Customer & Opening Balance CSV
                </button>
              </div>

              <ReusableButton
                size="sm"
                variant="accent"
                icon={FileSpreadsheet}
                onClick={() =>
                  importTab === 'products'
                    ? setProductsImported(true)
                    : setCustomersImported(true)
                }
              >
                {(importTab === 'products' ? productsImported : customersImported)
                  ? 'Valid Rows Imported'
                  : 'Import Valid Rows'}
              </ReusableButton>
            </div>

            {/* CSV Preview Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold text-slate-500">
                      Row
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-slate-500">
                      Name
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-slate-500">
                      {importTab === 'products' ? 'SKU / Price / Stock' : 'Phone / Opening Due'}
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-slate-500">
                      Validation
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {activeRows.map((r) => (
                    <tr
                      key={r.row}
                      className={r.valid ? '' : 'bg-rose-50/50'}
                    >
                      <td className="px-3 py-2 font-medium">#{r.row}</td>
                      <td className="px-3 py-2 font-semibold text-navy-900">
                        {r.name}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {importTab === 'products'
                          ? `${r.sku || '—'} • ${r.price} • Qty: ${r.stock}`
                          : `${r.phone} • Due: ${r.openingDue} • Consent: ${r.consent}`}
                      </td>
                      <td className="px-3 py-2">
                        {r.valid ? (
                          <StatusBadge tone="success">Valid</StatusBadge>
                        ) : (
                          <StatusBadge tone="danger">{r.error}</StatusBadge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Rejected Row Report */}
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
              <p className="font-semibold">
                Rejected Row Report ({rejectedRows.length} row
                {rejectedRows.length > 1 ? 's' : ''} excluded):
              </p>
              <ul className="mt-1 list-disc pl-5 space-y-0.5">
                {rejectedRows.map((r) => (
                  <li key={r.row}>
                    Row #{r.row} ({r.name}): {r.error}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* STEP 6 */}
        {step === 6 && (
          <BusinessPermissionsPanel
            permissions={permissions}
            onChange={setPermissions}
            compact
          />
        )}
      </ReusableCard>
    </div>
  );
}
