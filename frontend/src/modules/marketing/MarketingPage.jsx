import { useMemo, useState } from 'react';
import { Edit3, Eye, Plus, Users } from 'lucide-react';
import { CAMPAIGN_TYPES, INITIAL_CAMPAIGNS } from '@/mock-data/marketing';
import { INITIAL_CUSTOMERS } from '@/mock-data/customers';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  FilterDropdown,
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
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from '@/components/charts';
import { formatINR } from '@/utils/formatters';

export default function MarketingPage() {
  const [activeTab, setActiveTab] = useState('campaigns');
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Campaign modals
  const [cmpModalOpen, setCmpModalOpen] = useState(false);
  const [editCmp, setEditCmp] = useState(null);
  const [viewCmp, setViewCmp] = useState(null);
  const [cmpForm, setCmpForm] = useState({
    name: '',
    objective: CAMPAIGN_TYPES[0],
    targetSegment: 'Repeat Customers',
    channel: 'WhatsApp',
    startDate: '2026-12-20',
    endDate: '2026-12-30',
    status: 'Scheduled',
    estimatedAudience: 150,
    budget: 1000,
  });

  // Custom segments (built on top of Phase 5 INITIAL_CUSTOMERS)
  const [customSegments, setCustomSegments] = useState([]);
  const [segModalOpen, setSegModalOpen] = useState(false);
  const [segForm, setSegForm] = useState({ name: '', minPoints: 100 });
  const [viewSegment, setViewSegment] = useState(null);

  const builtInSegments = useMemo(
    () => [
      {
        id: 'SEG-ALL',
        name: 'All Customers',
        rule: 'Complete customer directory',
        members: INITIAL_CUSTOMERS,
      },
      {
        id: 'SEG-NEW',
        name: 'New Customers',
        rule: 'Segment = New',
        members: INITIAL_CUSTOMERS.filter((c) => c.segment === 'New'),
      },
      {
        id: 'SEG-REPEAT',
        name: 'Repeat Customers',
        rule: 'Regular & VIP repeat buyers',
        members: INITIAL_CUSTOMERS.filter(
          (c) => c.segment === 'Regular' || c.segment === 'VIP'
        ),
      },
      {
        id: 'SEG-VIP',
        name: 'High-Value Customers',
        rule: 'Segment = VIP',
        members: INITIAL_CUSTOMERS.filter((c) => c.segment === 'VIP'),
      },
      {
        id: 'SEG-INACTIVE',
        name: 'Inactive Customers',
        rule: 'No recent visit (30+ days)',
        members: INITIAL_CUSTOMERS.filter((c) => c.isInactive),
      },
      {
        id: 'SEG-DUES',
        name: 'Customers with Pending Dues',
        rule: 'Sample udhaar follow-up cohort',
        members: INITIAL_CUSTOMERS.filter((c) => c.id === 'CUS-101' || c.id === 'CUS-103'),
      },
      {
        id: 'SEG-LOYALTY',
        name: 'Loyalty Members',
        rule: 'Loyalty points > 0',
        members: INITIAL_CUSTOMERS.filter((c) => c.loyaltyPoints > 0),
      },
    ],
    []
  );

  const allSegments = [...builtInSegments, ...customSegments];

  const openCmpModal = (cmp = null) => {
    setEditCmp(cmp);
    setCmpForm(
      cmp
        ? { ...cmp }
        : {
            name: '',
            objective: CAMPAIGN_TYPES[0],
            targetSegment: 'Repeat Customers',
            channel: 'WhatsApp',
            startDate: '2026-12-20',
            endDate: '2026-12-30',
            status: 'Scheduled',
            estimatedAudience: 150,
            budget: 1000,
          }
    );
    setCmpModalOpen(true);
  };

  const handleSaveCampaign = (e) => {
    e.preventDefault();
    if (!cmpForm.name.trim()) return;
    if (editCmp) {
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === editCmp.id
            ? {
                ...c,
                ...cmpForm,
                estimatedAudience: Number(cmpForm.estimatedAudience || 0),
                budget: Number(cmpForm.budget || 0),
              }
            : c
        )
      );
    } else {
      setCampaigns((prev) => [
        {
          id: `CMP-${101 + prev.length}`,
          ...cmpForm,
          estimatedAudience: Number(cmpForm.estimatedAudience || 0),
          budget: Number(cmpForm.budget || 0),
          messagesSent: 0,
          deliveryRate: 0,
          responseRate: 0,
          conversionEstimate: 0,
        },
        ...prev,
      ]);
    }
    setCmpModalOpen(false);
  };

  const handleCreateSegment = (e) => {
    e.preventDefault();
    if (!segForm.name.trim()) return;
    const minPts = Number(segForm.minPoints || 0);
    const members = INITIAL_CUSTOMERS.filter((c) => c.loyaltyPoints >= minPts);
    setCustomSegments((prev) => [
      {
        id: `SEG-CUST-${prev.length + 1}`,
        name: segForm.name.trim(),
        rule: `Loyalty points ≥ ${minPts}`,
        members,
      },
      ...prev,
    ]);
    setSegModalOpen(false);
    setSegForm({ name: '', minPoints: 100 });
  };

  const filteredCampaigns = campaigns.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.objective.toLowerCase().includes(q);
    const matchSt = !statusFilter || c.status === statusFilter;
    return matchQ && matchSt;
  });

  const analyticsSummary = useMemo(() => {
    const total = campaigns.length;
    const active = campaigns.filter((c) => c.status === 'Active').length;
    const reach = campaigns.reduce((s, c) => s + c.estimatedAudience, 0);
    const sent = campaigns.reduce((s, c) => s + c.messagesSent, 0);
    return { total, active, reach, sent };
  }, [campaigns]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Marketing & Customer Segments"
        subtitle="Plan campaigns, manage customer audience segments, and review demo campaign analytics."
        actions={
          activeTab === 'campaigns' ? (
            <ReusableButton size="sm" variant="primary" icon={Plus} onClick={() => openCmpModal(null)}>
              Create Campaign
            </ReusableButton>
          ) : activeTab === 'segments' ? (
            <ReusableButton size="sm" variant="primary" icon={Plus} onClick={() => setSegModalOpen(true)}>
              Create Segment
            </ReusableButton>
          ) : (
            <StatusBadge tone="neutral">Demo Analytics Only</StatusBadge>
          )
        }
      />

      {/* Tabs */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
        {[
          { id: 'campaigns', label: `Campaigns (${campaigns.length})` },
          { id: 'segments', label: `Audience Segments (${allSegments.length})` },
          { id: 'analytics', label: 'Campaign Analytics (Demo)' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === t.id ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. CAMPAIGNS */}
      {activeTab === 'campaigns' && (
        <ReusableCard
          title="Marketing Campaigns"
          padding="none"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search campaign..."
                className="w-52"
              />
              <FilterDropdown
                value={statusFilter}
                onChange={setStatusFilter}
                placeholder="All Statuses"
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Scheduled', label: 'Scheduled' },
                  { value: 'Completed', label: 'Completed' },
                ]}
              />
            </div>
          }
        >
          <div className="p-4">
            <ReusableTable
              data={filteredCampaigns}
              columns={[
                {
                  key: 'name',
                  header: 'Campaign',
                  render: (r) => (
                    <div>
                      <p className="font-semibold text-navy-900">{r.name}</p>
                      <p className="text-xs text-slate-500">{r.objective}</p>
                    </div>
                  ),
                },
                { key: 'targetSegment', header: 'Target Segment' },
                { key: 'channel', header: 'Channel' },
                {
                  key: 'dates',
                  header: 'Schedule',
                  render: (r) => (
                    <span className="text-xs text-slate-600">
                      {r.startDate} → {r.endDate}
                    </span>
                  ),
                },
                { key: 'estimatedAudience', header: 'Est. Audience', align: 'right' },
                {
                  key: 'budget',
                  header: 'Mock Budget',
                  align: 'right',
                  render: (r) => formatINR(r.budget),
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (r) => (
                    <StatusBadge
                      tone={
                        r.status === 'Active'
                          ? 'success'
                          : r.status === 'Scheduled'
                          ? 'info'
                          : 'neutral'
                      }
                      dot
                    >
                      {r.status}
                    </StatusBadge>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  align: 'right',
                  render: (r) => (
                    <div className="inline-flex items-center gap-1">
                      <ReusableButton size="sm" variant="ghost" icon={Eye} onClick={() => setViewCmp(r)}>
                        View
                      </ReusableButton>
                      <ReusableButton size="sm" variant="ghost" icon={Edit3} onClick={() => openCmpModal(r)}>
                        Edit
                      </ReusableButton>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </ReusableCard>
      )}

      {/* 2. AUDIENCE SEGMENTS */}
      {activeTab === 'segments' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {allSegments.map((seg) => (
            <ReusableCard
              key={seg.id}
              title={seg.name}
              subtitle={seg.rule}
              hoverable
              footer={
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-medium text-navy-900">
                    <Users className="h-3.5 w-3.5 text-teal-600" />
                    {seg.members.length} customer{seg.members.length === 1 ? '' : 's'}
                  </span>
                  <ReusableButton size="sm" variant="secondary" onClick={() => setViewSegment(seg)}>
                    View List
                  </ReusableButton>
                </div>
              }
            >
              <p className="text-xs text-slate-600">
                Derived from Phase 5 CRM customer records without duplication.
              </p>
            </ReusableCard>
          ))}
        </div>
      )}

      {/* 3. CAMPAIGN ANALYTICS (DEMO) */}
      {activeTab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ReusableCard padding="md">
              <p className="text-xs text-slate-500">Total Campaigns</p>
              <p className="mt-1 text-2xl font-bold text-navy-950">{analyticsSummary.total}</p>
            </ReusableCard>
            <ReusableCard padding="md">
              <p className="text-xs text-slate-500">Active Campaigns</p>
              <p className="mt-1 text-2xl font-bold text-teal-700">{analyticsSummary.active}</p>
            </ReusableCard>
            <ReusableCard padding="md">
              <p className="text-xs text-slate-500">Estimated Reach (Demo)</p>
              <p className="mt-1 text-2xl font-bold text-navy-950">{analyticsSummary.reach}</p>
            </ReusableCard>
            <ReusableCard padding="md">
              <p className="text-xs text-slate-500">Messages Sent (Demo)</p>
              <p className="mt-1 text-2xl font-bold text-navy-950">{analyticsSummary.sent}</p>
            </ReusableCard>
          </div>

          <ReusableCard
            title="Campaign Performance (Demo Metrics)"
            subtitle="Sample delivery, response, and conversion estimates. No real messages were sent."
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={campaigns} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="estimatedAudience" name="Est. Audience" fill="#102a43" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="messagesSent" name="Sent (Demo)" fill="#27ab83" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="conversionEstimate" name="Est. Conversions" fill="#3ebd93" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ReusableCard>
        </div>
      )}

      {/* Create / Edit Campaign Modal */}
      <Modal
        isOpen={cmpModalOpen}
        onClose={() => setCmpModalOpen(false)}
        title={editCmp ? `Edit Campaign — ${editCmp.name}` : 'Create Marketing Campaign'}
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setCmpModalOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="cmp-form" size="sm">Save Campaign</ReusableButton>
          </>
        }
      >
        <form id="cmp-form" onSubmit={handleSaveCampaign} className="grid gap-3 sm:grid-cols-2 text-sm">
          <div className="sm:col-span-2"><label className="block text-xs font-medium text-slate-700">Campaign Name *</label><input required value={cmpForm.name} onChange={(e) => setCmpForm((p) => ({ ...p, name: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Campaign Type</label>
            <select value={cmpForm.objective} onChange={(e) => setCmpForm((p) => ({ ...p, objective: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              {CAMPAIGN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Target Segment</label>
            <select value={cmpForm.targetSegment} onChange={(e) => setCmpForm((p) => ({ ...p, targetSegment: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              {allSegments.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Channel</label>
            <select value={cmpForm.channel} onChange={(e) => setCmpForm((p) => ({ ...p, channel: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              <option value="WhatsApp">WhatsApp (Mock)</option>
              <option value="SMS">SMS (Mock)</option>
              <option value="Email">Email (Mock)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Status</label>
            <select value={cmpForm.status} onChange={(e) => setCmpForm((p) => ({ ...p, status: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              <option value="Scheduled">Scheduled</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div><label className="block text-xs font-medium text-slate-700">Start Date</label><input type="date" value={cmpForm.startDate} onChange={(e) => setCmpForm((p) => ({ ...p, startDate: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">End Date</label><input type="date" value={cmpForm.endDate} onChange={(e) => setCmpForm((p) => ({ ...p, endDate: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Est. Audience</label><input type="number" min={1} value={cmpForm.estimatedAudience} onChange={(e) => setCmpForm((p) => ({ ...p, estimatedAudience: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Mock Budget (₹)</label><input type="number" min={0} value={cmpForm.budget} onChange={(e) => setCmpForm((p) => ({ ...p, budget: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
        </form>
      </Modal>

      {/* View Campaign Modal */}
      <Modal
        isOpen={Boolean(viewCmp)}
        onClose={() => setViewCmp(null)}
        title={viewCmp?.name}
        subtitle={viewCmp ? `${viewCmp.objective} • ${viewCmp.channel}` : ''}
      >
        {viewCmp && (
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-xs text-slate-500">Target Segment:</span><p className="font-medium">{viewCmp.targetSegment}</p></div>
            <div><span className="text-xs text-slate-500">Schedule:</span><p className="font-medium">{viewCmp.startDate} to {viewCmp.endDate}</p></div>
            <div><span className="text-xs text-slate-500">Delivery Rate (Demo):</span><p className="font-semibold text-teal-700">{viewCmp.deliveryRate}%</p></div>
            <div><span className="text-xs text-slate-500">Response Rate (Demo):</span><p className="font-semibold text-navy-900">{viewCmp.responseRate}%</p></div>
          </div>
        )}
      </Modal>

      {/* Create Custom Segment Modal */}
      <Modal
        isOpen={segModalOpen}
        onClose={() => setSegModalOpen(false)}
        title="Create Custom Audience Segment"
        size="sm"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setSegModalOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="seg-form" size="sm">Create Segment</ReusableButton>
          </>
        }
      >
        <form id="seg-form" onSubmit={handleCreateSegment} className="space-y-3 text-sm">
          <div><label className="block text-xs font-medium text-slate-700">Segment Name *</label><input required value={segForm.name} onChange={(e) => setSegForm((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. High Points Shoppers" className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Minimum Loyalty Points</label><input type="number" min={0} value={segForm.minPoints} onChange={(e) => setSegForm((p) => ({ ...p, minPoints: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
        </form>
      </Modal>

      {/* View Segment Members Modal */}
      <Modal
        isOpen={Boolean(viewSegment)}
        onClose={() => setViewSegment(null)}
        title={viewSegment ? `${viewSegment.name} (${viewSegment.members.length})` : ''}
        subtitle={viewSegment?.rule}
        size="lg"
      >
        {viewSegment && (
          <ReusableTable
            data={viewSegment.members}
            emptyTitle="No customers match this segment"
            columns={[
              { key: 'name', header: 'Customer' },
              { key: 'phone', header: 'Phone' },
              { key: 'segment', header: 'Segment' },
              { key: 'consentStatus', header: 'Consent' },
              { key: 'loyaltyPoints', header: 'Points', align: 'right' },
            ]}
          />
        )}
      </Modal>
    </div>
  );
}
