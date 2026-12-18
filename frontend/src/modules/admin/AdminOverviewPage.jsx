import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Clock,
  Crown,
  Eye,
  Plus,
  Settings2,
} from 'lucide-react';
import { INITIAL_BUSINESSES } from '@/mock-data/adminMockData';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  ConfirmationDialog,
  FilterDropdown,
  Modal,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { BusinessDetailModal } from './components/BusinessDetailModal';
import { formatShortDate } from '@/utils/formatters';

const STATUS_TONE = {
  Active: 'success',
  Trial: 'info',
  Suspended: 'danger',
};

const PAGE_SIZE = 5;

export default function AdminOverviewPage() {
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState(INITIAL_BUSINESSES);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [viewTarget, setViewTarget] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [activeKpiModal, setActiveKpiModal] = useState(null);

  const kpis = useMemo(() => {
    const total = businesses.length;
    const trials = businesses.filter((b) => b.status === 'Trial').length;
    const paidPro = businesses.filter(
      (b) => b.plan === 'Paid' || b.plan === 'Pro'
    ).length;
    const aiAlerts = businesses.filter(
      (b) => b.aiAssigned > 0 && b.aiConsumed / b.aiAssigned >= 0.85
    ).length;

    return [
      {
        key: 'total',
        label: 'Total Businesses',
        value: total,
        hint: 'Configured tenants',
        icon: Building2,
        tone: 'text-navy-800 bg-navy-50',
      },
      {
        key: 'trials',
        label: 'Active Trials',
        value: trials,
        hint: '14-day evaluation',
        icon: Clock,
        tone: 'text-sky-700 bg-sky-50',
      },
      {
        key: 'paidPro',
        label: 'Paid / Pro Businesses',
        value: paidPro,
        hint: 'Manual billing tracked',
        icon: Crown,
        tone: 'text-teal-700 bg-teal-50',
      },
      {
        key: 'aiAlerts',
        label: 'AI Alerts',
        value: aiAlerts,
        hint: '≥ 85% monthly quota used',
        icon: AlertTriangle,
        tone: 'text-amber-700 bg-amber-50',
      },
    ];
  }, [businesses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return businesses.filter((b) => {
      const matchesSearch =
        !q ||
        b.businessName.toLowerCase().includes(q) ||
        b.ownerName.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [businesses, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleToggleConfirm = () => {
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
      header: 'Business Name',
      render: (row) => (
        <div>
          <p className="font-semibold text-navy-900">{row.businessName}</p>
          <p className="text-xs text-slate-500">
            {row.category} • {row.branchesCount} branch{row.branchesCount > 1 ? 'es' : ''}
          </p>
        </div>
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
      key: 'expiryDate',
      header: 'Expiry Date',
      render: (row) => (
        <span className="text-slate-700">{formatShortDate(row.expiryDate)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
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
            variant="secondary"
            icon={Settings2}
            onClick={() => navigate('/admin/businesses')}
          >
            Manage
          </ReusableButton>
          {row.status === 'Suspended' ? (
            <ReusableButton
              size="sm"
              variant="accent"
              onClick={() => setConfirmTarget(row)}
            >
              Reactivate
            </ReusableButton>
          ) : (
            <ReusableButton
              size="sm"
              variant="danger"
              onClick={() => setConfirmTarget(row)}
            >
              Suspend
            </ReusableButton>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Super Admin — Overview"
        subtitle="Onboard, suspend, and monitor tenant businesses, subscriptions, and AI credit usage."
        actions={
          <>
            <ReusableButton
              variant="secondary"
              size="sm"
              onClick={() => navigate('/admin/businesses')}
            >
              All Businesses
            </ReusableButton>
            <ReusableButton
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => navigate('/onboarding')}
            >
              Onboard Shop
            </ReusableButton>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.key}
              type="button"
              onClick={() => setActiveKpiModal(kpi)}
              className="w-full text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <ReusableCard
                padding="md"
                hoverable
                className="cursor-pointer transition-colors hover:border-teal-400"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                    <p className="mt-1.5 text-2xl font-bold text-navy-950">
                      {kpi.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{kpi.hint}</p>
                  </div>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${kpi.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </ReusableCard>
            </button>
          );
        })}
      </div>

      <ReusableCard
        title="Business and Subscription Records"
        subtitle="At AI limit, paid AI calls pause while billing continues. Subscription status is recorded manually."
        padding="none"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search business or owner..."
              className="w-56"
            />
            <FilterDropdown
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              placeholder="All Statuses"
              options={[
                { value: 'Active', label: 'Active' },
                { value: 'Trial', label: 'Trial' },
                { value: 'Suspended', label: 'Suspended' },
              ]}
            />
          </div>
        }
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
            emptyTitle="No matching businesses"
            emptyDescription="Try clearing the search or status filter."
          />
        </div>
      </ReusableCard>

      <BusinessDetailModal
        business={viewTarget}
        isOpen={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        onToggleStatus={(biz) => setConfirmTarget(biz)}
      />

      <ConfirmationDialog
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleToggleConfirm}
        variant={confirmTarget?.status === 'Suspended' ? 'primary' : 'danger'}
        title={
          confirmTarget?.status === 'Suspended'
            ? `Reactivate ${confirmTarget?.businessName}?`
            : `Suspend ${confirmTarget?.businessName}?`
        }
        message={
          confirmTarget?.status === 'Suspended'
            ? 'This will restore workspace access for the business owner and assigned staff.'
            : 'Suspending this business will pause workspace access until reactivated by Super Admin.'
        }
        confirmLabel={
          confirmTarget?.status === 'Suspended' ? 'Reactivate' : 'Suspend'
        }
      />
      <Modal
        isOpen={Boolean(activeKpiModal)}
        onClose={() => setActiveKpiModal(null)}
        title={activeKpiModal ? `${activeKpiModal.label} (${activeKpiModal.value})` : ''}
        subtitle={activeKpiModal?.hint}
        size="xl"
        footer={
          <ReusableButton
            size="sm"
            variant="secondary"
            onClick={() => setActiveKpiModal(null)}
          >
            Close
          </ReusableButton>
        }
      >
        {activeKpiModal && (
          <ReusableTable
            data={
              activeKpiModal.key === 'trials'
                ? businesses.filter((b) => b.status === 'Trial')
                : activeKpiModal.key === 'paidPro'
                ? businesses.filter((b) => b.plan === 'Paid' || b.plan === 'Pro')
                : activeKpiModal.key === 'aiAlerts'
                ? businesses.filter(
                    (b) => b.aiAssigned > 0 && b.aiConsumed / b.aiAssigned >= 0.85
                  )
                : businesses
            }
            columns={[
              {
                key: 'businessName',
                header: 'Business Name',
                render: (r) => (
                  <div>
                    <p className="font-semibold text-navy-900">{r.businessName}</p>
                    <p className="text-xs text-slate-500">
                      {r.ownerName} • {r.category}
                    </p>
                  </div>
                ),
              },
              {
                key: 'plan',
                header: 'Plan',
                render: (r) => (
                  <StatusBadge
                    tone={
                      r.plan === 'Pro'
                        ? 'primary'
                        : r.plan === 'Paid'
                        ? 'success'
                        : 'neutral'
                    }
                  >
                    {r.plan}
                  </StatusBadge>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (r) => (
                  <StatusBadge tone={STATUS_TONE[r.status] || 'neutral'} dot>
                    {r.status}
                  </StatusBadge>
                ),
              },
              ...(activeKpiModal.key === 'aiAlerts'
                ? [
                    {
                      key: 'aiUsage',
                      header: 'AI Quota Used',
                      align: 'right',
                      render: (r) => {
                        const pct = Math.round((r.aiConsumed / r.aiAssigned) * 100);
                        return (
                          <StatusBadge tone={pct >= 100 ? 'danger' : 'warning'}>
                            {r.aiConsumed} / {r.aiAssigned} ({pct}%)
                          </StatusBadge>
                        );
                      },
                    },
                  ]
                : [
                    {
                      key: 'expiryDate',
                      header: 'Expiry Date',
                      render: (r) => formatShortDate(r.expiryDate),
                    },
                  ]),
            ]}
          />
        )}
      </Modal>
    </div>
  );
}
