import { useState } from 'react';
import { ShieldCheck, Store } from 'lucide-react';
import { useWorkspace } from '@/app/AppProviders';
import { CATEGORY_DEFINITIONS } from '@/mock-data/categories';
import { PageHeader, StatusBadge } from '@/components/common';
import { ReusableCard } from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { GeneralRetailWorkflow } from './components/GeneralRetailWorkflow';
import { SweetShopWorkflow } from './components/SweetShopWorkflow';
import { DairyWorkflow } from './components/DairyWorkflow';
import { SalonWorkflow } from './components/SalonWorkflow';
import { LiquorRetailWorkflow } from './components/LiquorRetailWorkflow';
import { RestaurantWorkflow } from './components/RestaurantWorkflow';
import { ClothingStoreWorkflow } from './components/ClothingStoreWorkflow';
import { MedicalStoreWorkflow } from './components/MedicalStoreWorkflow';

export default function CategoriesPage() {
  const { selectedBusiness, activeRole } = useWorkspace();
  const [selectedCategoryId, setSelectedCategoryId] = useState('general-retail');
  const [auditLog, setAuditLog] = useState([
    {
      id: 'CAT-AUD-01',
      time: 'Session Start',
      category: 'General Retail',
      action: 'Shared workspace initialized with role & branch controls',
      role: activeRole,
    },
  ]);

  const activeCategory =
    CATEGORY_DEFINITIONS.find((c) => c.id === selectedCategoryId) ||
    CATEGORY_DEFINITIONS[0];

  const handleAudit = (category, action) => {
    setAuditLog((prev) => [
      {
        id: `CAT-AUD-${Date.now()}`,
        time: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        category,
        action,
        role: activeRole,
      },
      ...prev,
    ]);
  };

  const renderActiveWorkflow = () => {
    switch (selectedCategoryId) {
      case 'sweet-shop':
        return <SweetShopWorkflow onAudit={handleAudit} />;
      case 'dairy':
        return <DairyWorkflow onAudit={handleAudit} />;
      case 'salon':
        return <SalonWorkflow onAudit={handleAudit} />;
      case 'liquor-retail':
        return <LiquorRetailWorkflow onAudit={handleAudit} />;
      case 'restaurant':
        return <RestaurantWorkflow onAudit={handleAudit} />;
      case 'clothing-store':
        return <ClothingStoreWorkflow onAudit={handleAudit} />;
      case 'medical-store':
        return <MedicalStoreWorkflow onAudit={handleAudit} />;
      case 'general-retail':
      default:
        return <GeneralRetailWorkflow />;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Category Operations — Industry Workflows"
        subtitle="One shared platform with configurable workflows for eight shop types. POS, CRM, staff, ledger, AI, and reports remain shared."
        badge={
          <StatusBadge tone="primary" dot>
            {activeCategory.name}
          </StatusBadge>
        }
      />

      {/* Category Switcher & Configuration */}
      <ReusableCard
        title="Select Shop Category (Demo Owner Switcher)"
        subtitle={`${selectedBusiness.name} • Active Role Preview: ${activeRole} • ${activeCategory.configNote}`}
        actions={
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700">
            <Store className="h-4 w-4" />
            8 Shop Categories
          </span>
        }
      >
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_DEFINITIONS.map((cat) => {
            const isSelected = cat.id === selectedCategoryId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  handleAudit(cat.name, `Switched active category view to ${cat.name}`);
                }}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                    : 'border-slate-200 bg-white hover:border-teal-400 hover:bg-slate-50'
                }`}
              >
                <p className="text-sm font-semibold">{cat.name}</p>
                <p
                  className={`mt-1 text-[11px] line-clamp-2 ${
                    isSelected ? 'text-slate-200' : 'text-slate-500'
                  }`}
                >
                  {cat.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </ReusableCard>

      {/* Active Category Workflow */}
      {renderActiveWorkflow()}

      {/* Shared Industry Safeguards & Audit Log */}
      <ReusableCard
        title="Shared Industry Safeguards & Category Audit Log"
        subtitle="Cross-category isolation, approval gates, and frontend action traceability."
        actions={
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
            <ShieldCheck className="h-4 w-4 text-teal-600" />
            Role: {activeRole}
          </span>
        }
        padding="none"
      >
        <div className="p-4">
          <ReusableTable
            data={auditLog.slice(0, 8)}
            columns={[
              { key: 'time', header: 'Time' },
              {
                key: 'category',
                header: 'Category',
                render: (r) => <StatusBadge tone="primary">{r.category}</StatusBadge>,
              },
              { key: 'action', header: 'Action Recorded' },
              { key: 'role', header: 'Role Context' },
            ]}
          />
        </div>
      </ReusableCard>
    </div>
  );
}
