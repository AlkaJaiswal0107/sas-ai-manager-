import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Edit3, Eye, Plus, ShieldAlert } from 'lucide-react';
import {
  INITIAL_BUSINESSES,
  SHOP_CATEGORIES,
} from '@/mock-data/adminMockData';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  ConfirmationDialog,
  FilterDropdown,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { BusinessFormModal } from './components/BusinessFormModal';
import { BusinessDetailModal } from './components/BusinessDetailModal';
import { formatShortDate } from '@/utils/formatters';

const STATUS_TONE = {
  Active: 'success',
  Trial: 'info',
  Suspended: 'danger',
};

const PAGE_SIZE = 6;

export default function AdminBusinessesPage() {
  const [searchParams] = useSearchParams();
  const [businesses, setBusinesses] = useState(INITIAL_BUSINESSES);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [page, setPage] = useState(1);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return businesses.filter((b) => {
      const matchesSearch =
        !q ||
        b.businessName.toLowerCase().includes(q) ||
        b.ownerName.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || b.status === statusFilter;
      const matchesCat = !categoryFilter || b.category === categoryFilter;
      const matchesPlan = !planFilter || b.plan === planFilter;
      return matchesSearch && matchesStatus && matchesCat && matchesPlan;
    });
  }, [businesses, search, statusFilter, categoryFilter, planFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleSaveBusiness = (formData) => {
    if (editTarget) {
      setBusinesses((prev) =>
        prev.map((b) => (b.id === editTarget.id ? { ...b, ...formData } : b))
      );
    } else {
      const nextId = `TEN-${101 + businesses.length}`;
      const quotaMap = { Free: 300, Paid: 1000, Pro: 2000 };
      const today = new Date().toISOString().slice(0, 10);
      const newBiz = {
        id: nextId,
        ...formData,
        billingCycle: 'Monthly',
        status: formData.plan === 'Free' ? 'Trial' : 'Active',
        trialStatus: formData.plan === 'Free' ? '14-day Trial' : 'Converted',
        renewalDate: '2027-01-18',
        expiryDate: '2027-01-18',
        createdDate: today,
        aiAssigned: quotaMap[formData.plan] || 300,
        aiConsumed: 0,
        aiResetDate: '2027-01-01',
      };
      setBusinesses((prev) => [newBiz, ...prev]);
    }
    setFormModalOpen(false);
    setEditTarget(null);
  };

  const handleConfirmToggle = () => {
    if (!confirmTarget) return;
    const nextStatus =
      confirmTarget.status === 'Suspended' ? 'Active' : 'Suspended';
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === confirmTarget.id ? { ...b, status: nextStatus } : b
      )
    );
    setConfirmTarget(null);
  };

  const columns = [
    {
      key: 'businessName',
      header: 'Business',
      render: (row) => (
        <div>
          <p className="font-semibold text-navy-900">{row.businessName}</p>
          <p className="text-xs text-slate-500">
            {row.ownerName} • {row.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (row) => <span className="text-xs text-slate-600">{row.email}</span>,
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => (
        <span className="text-xs font-medium text-slate-700">{row.category}</span>
      ),
    },
    {
      key: 'branchesCount',
      header: 'Branches',
      align: 'center',
      render: (row) => (
        <span className="font-medium text-navy-900">{row.branchesCount}</span>
      ),
    },
    {
      key: 'plan',
      header: 'Plan',
      render: (row) => (
        <StatusBadge
          tone={
            row.plan === 'Pro'
              ? 'primary'
              : row.plan === 'Paid'
              ? 'success'
              : 'neutral'
          }
        >
          {row.plan}
        </StatusBadge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge tone={STATUS_TONE[row.status] || 'neutral'} dot>
          {row.status}
        </StatusBadge>
      ),
    },
    {
      key: 'createdDate',
      header: 'Created',
      render: (row) => (
        <span className="text-xs text-slate-500">
          {formatShortDate(row.createdDate)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1">
          <ReusableButton
            size="sm"
            variant="ghost"
            icon={Eye}
            onClick={() => setViewTarget(row)}
          >
            View
          </ReusableButton>
          <ReusableButton
            size="sm"
            variant="ghost"
            icon={Edit3}
            onClick={() => {
              setEditTarget(row);
              setFormModalOpen(true);
            }}
          >
            Edit
          </ReusableButton>
          <ReusableButton
            size="sm"
            variant={row.status === 'Suspended' ? 'accent' : 'danger'}
            icon={ShieldAlert}
            onClick={() => setConfirmTarget(row)}
          >
            {row.status === 'Suspended' ? 'Reactivate' : 'Suspend'}
          </ReusableButton>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Businesses Management"
        subtitle="Manage tenant accounts, shop categories, branches, and role-based permissions."
        actions={
          <ReusableButton
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => {
              setEditTarget(null);
              setFormModalOpen(true);
            }}
          >
            Add Business
          </ReusableButton>
        }
      />

      <ReusableCard padding="md">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search business, owner, phone, email..."
            className="w-full sm:w-64"
          />
          <FilterDropdown
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v);
              setPage(1);
            }}
            placeholder="All Statuses"
            options={[
              { value: 'Active', label: 'Active' },
              { value: 'Trial', label: 'Trial' },
              { value: 'Suspended', label: 'Suspended' },
            ]}
          />
          <FilterDropdown
            value={categoryFilter}
            onChange={(v) => {
              setCategoryFilter(v);
              setPage(1);
            }}
            placeholder="All Categories"
            options={SHOP_CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <FilterDropdown
            value={planFilter}
            onChange={(v) => {
              setPlanFilter(v);
              setPage(1);
            }}
            placeholder="All Plans"
            options={[
              { value: 'Free', label: 'Free' },
              { value: 'Paid', label: 'Paid' },
              { value: 'Pro', label: 'Pro' },
            ]}
          />
        </div>
      </ReusableCard>

      <ReusableCard
        padding="none"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              Showing {paginated.length} of {filtered.length} businesses
            </span>
            <div className="flex items-center gap-1.5">
              <ReusableButton
                size="sm"
                variant="secondary"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </ReusableButton>
              <span className="px-2 text-xs font-medium text-slate-600">
                Page {safePage} of {totalPages}
              </span>
              <ReusableButton
                size="sm"
                variant="secondary"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </ReusableButton>
            </div>
          </div>
        }
      >
        <div className="p-4">
          <ReusableTable
            columns={columns}
            data={paginated}
            emptyTitle="No businesses match these filters"
            emptyDescription="Reset filters or add a new business tenant."
          />
        </div>
      </ReusableCard>

      <BusinessFormModal
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setEditTarget(null);
        }}
        initialData={editTarget}
        onSave={handleSaveBusiness}
      />

      <BusinessDetailModal
        business={viewTarget}
        isOpen={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        onEdit={(biz) => {
          setEditTarget(biz);
          setFormModalOpen(true);
        }}
        onToggleStatus={(biz) => setConfirmTarget(biz)}
      />

      <ConfirmationDialog
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleConfirmToggle}
        variant={confirmTarget?.status === 'Suspended' ? 'primary' : 'danger'}
        title={
          confirmTarget?.status === 'Suspended'
            ? `Reactivate ${confirmTarget?.businessName}?`
            : `Suspend ${confirmTarget?.businessName}?`
        }
        message={
          confirmTarget?.status === 'Suspended'
            ? 'This will restore login and billing access for this business.'
            : 'This will suspend workspace access for all staff in this business.'
        }
        confirmLabel={
          confirmTarget?.status === 'Suspended' ? 'Reactivate' : 'Suspend'
        }
      />
    </div>
  );
}
