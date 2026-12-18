import { useMemo, useState } from 'react';
import { AlertTriangle, Coins, PlusCircle } from 'lucide-react';
import { INITIAL_BUSINESSES } from '@/mock-data/adminMockData';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  ConfirmationDialog,
  Modal,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from '@/components/charts';
import { formatShortDate } from '@/utils/formatters';

function getWarningMeta(pct) {
  if (pct >= 100) return { label: 'Limit Reached (Paused)', tone: 'danger' };
  if (pct >= 85) return { label: 'Near Limit', tone: 'warning' };
  return { label: 'Healthy', tone: 'success' };
}

export default function AdminAiCreditsPage() {
  const [businesses, setBusinesses] = useState(INITIAL_BUSINESSES);
  const [search, setSearch] = useState('');
  const [topupTarget, setTopupTarget] = useState(null);
  const [topupAmount, setTopupAmount] = useState('500');
  const [topupReason, setTopupReason] = useState('');
  const [topupError, setTopupError] = useState('');
  const [confirmTopupOpen, setConfirmTopupOpen] = useState(false);
  const [topupLog, setTopupLog] = useState([]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return businesses.filter(
      (b) => !q || b.businessName.toLowerCase().includes(q)
    );
  }, [businesses, search]);

  const chartData = useMemo(
    () =>
      businesses.map((b) => ({
        name: b.businessName.split(' ').slice(0, 2).join(' '),
        Consumed: b.aiConsumed,
        Remaining: Math.max(0, b.aiAssigned - b.aiConsumed),
      })),
    [businesses]
  );

  const openTopupModal = (biz) => {
    setTopupTarget(biz);
    setTopupAmount('500');
    setTopupReason('');
    setTopupError('');
  };

  const handleConfirmTopup = (e) => {
    e.preventDefault();
    const amount = Number(topupAmount);
    if (!Number.isInteger(amount) || amount <= 0) {
      setTopupError('Enter a positive integer credit amount.');
      return;
    }
    if (!topupReason.trim()) {
      setTopupError('A reason is required for the top-up audit log.');
      return;
    }
    setTopupError('');
    setConfirmTopupOpen(true);
  };

  const executeTopup = () => {
    const amount = Number(topupAmount);
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === topupTarget.id
          ? { ...b, aiAssigned: b.aiAssigned + amount }
          : b
      )
    );

    setTopupLog((prev) => [
      {
        id: `TOP-${Date.now()}`,
        businessName: topupTarget.businessName,
        amount,
        reason: topupReason.trim(),
        time: 'Just now',
      },
      ...prev,
    ]);

    setConfirmTopupOpen(false);
    setTopupTarget(null);
  };

  const columns = [
    {
      key: 'businessName',
      header: 'Business Name',
      render: (row) => (
        <div>
          <p className="font-semibold text-navy-900">{row.businessName}</p>
          <p className="text-xs text-slate-500">{row.plan} Plan</p>
        </div>
      ),
    },
    {
      key: 'aiAssigned',
      header: 'Assigned',
      align: 'right',
      render: (row) => (
        <span className="font-medium text-navy-900">{row.aiAssigned}</span>
      ),
    },
    {
      key: 'aiConsumed',
      header: 'Consumed',
      align: 'right',
      render: (row) => <span>{row.aiConsumed}</span>,
    },
    {
      key: 'remaining',
      header: 'Remaining',
      align: 'right',
      render: (row) => {
        const rem = Math.max(0, row.aiAssigned - row.aiConsumed);
        return (
          <span className="font-semibold text-teal-700">{rem}</span>
        );
      },
    },
    {
      key: 'aiResetDate',
      header: 'Reset Date',
      render: (row) => (
        <span className="text-xs text-slate-600">
          {formatShortDate(row.aiResetDate)}
        </span>
      ),
    },
    {
      key: 'usagePct',
      header: 'Usage %',
      render: (row) => {
        const pct = row.aiAssigned
          ? Math.min(100, Math.round((row.aiConsumed / row.aiAssigned) * 100))
          : 0;
        return (
          <div className="flex items-center gap-2 min-w-[110px]">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full ${
                  pct >= 100
                    ? 'bg-rose-600'
                    : pct >= 85
                    ? 'bg-amber-500'
                    : 'bg-teal-600'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs font-medium text-slate-700">{pct}%</span>
          </div>
        );
      },
    },
    {
      key: 'warning',
      header: 'Warning Status',
      render: (row) => {
        const pct = row.aiAssigned
          ? Math.round((row.aiConsumed / row.aiAssigned) * 100)
          : 0;
        const meta = getWarningMeta(pct);
        return (
          <StatusBadge tone={meta.tone} dot>
            {meta.label}
          </StatusBadge>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <ReusableButton
          size="sm"
          variant="secondary"
          icon={PlusCircle}
          onClick={() => openTopupModal(row)}
        >
          Issue Credits
        </ReusableButton>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Credits Management"
        subtitle="Set quotas per plan, monitor consumption, and issue reasoned top-ups. At the limit, paid AI calls pause while billing continues."
      />

      {/* Credit Usage Visualization */}
      <ReusableCard
        title="AI Credit Consumption Overview"
        subtitle="Consumed vs remaining credits across active tenant businesses"
      >
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="Consumed" stackId="a" fill="#102a43" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Remaining" stackId="a" fill="#27ab83" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ReusableCard>

      {/* AI Credits Table */}
      <ReusableCard
        title="Business AI Credit Quotas"
        padding="none"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by business..."
            className="w-60"
          />
        }
      >
        <div className="p-4">
          <ReusableTable columns={columns} data={filtered} />
        </div>
      </ReusableCard>

      {/* Recent Top-up Confirmation Log */}
      {topupLog.length > 0 && (
        <ReusableCard title="Recent Admin Top-ups (Session Log)" padding="md">
          <ul className="space-y-2 text-xs text-slate-700">
            {topupLog.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal-200 bg-teal-50/50 px-3 py-2"
              >
                <span className="flex items-center gap-2 font-medium text-navy-900">
                  <Coins className="h-3.5 w-3.5 text-teal-600" />
                  +{item.amount} credits issued to {item.businessName}
                </span>
                <span className="text-slate-600">Reason: {item.reason}</span>
              </li>
            ))}
          </ul>
        </ReusableCard>
      )}

      {/* Top-up Modal */}
      <Modal
        isOpen={Boolean(topupTarget)}
        onClose={() => setTopupTarget(null)}
        title={
          topupTarget ? `Issue AI Credits — ${topupTarget.businessName}` : ''
        }
        subtitle="Admin-issued top-ups require a reason for the audit log."
        size="sm"
        footer={
          <>
            <ReusableButton
              size="sm"
              variant="secondary"
              onClick={() => setTopupTarget(null)}
            >
              Cancel
            </ReusableButton>
            <ReusableButton type="submit" form="topup-form" size="sm" variant="accent">
              Confirm Top-up
            </ReusableButton>
          </>
        }
      >
        {topupTarget && (
          <form id="topup-form" onSubmit={handleConfirmTopup} className="space-y-4">
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
              <span>
                Current remaining:{' '}
                <strong>
                  {Math.max(0, topupTarget.aiAssigned - topupTarget.aiConsumed)}
                </strong>{' '}
                of {topupTarget.aiAssigned} credits.
              </span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Top-up Amount *
              </label>
              <input
                type="number"
                min={1}
                value={topupAmount}
                onChange={(e) => setTopupAmount(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Reason for Top-up *
              </label>
              <textarea
                rows={3}
                value={topupReason}
                onChange={(e) => setTopupReason(e.target.value)}
                placeholder="e.g. Diwali festival campaign surge"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm"
              />
            </div>

            {topupError && (
              <p className="text-xs font-medium text-rose-600">{topupError}</p>
            )}
          </form>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={confirmTopupOpen}
        onClose={() => setConfirmTopupOpen(false)}
        onConfirm={executeTopup}
        variant="primary"
        title="Confirm AI Credit Top-up"
        message={
          topupTarget
            ? `Issue +${topupAmount} AI credits to ${topupTarget.businessName}? Reason: "${topupReason.trim()}"`
            : ''
        }
        confirmLabel="Issue Credits"
      />
    </div>
  );
}
