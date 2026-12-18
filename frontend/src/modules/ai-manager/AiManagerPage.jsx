import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Lightbulb,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  INITIAL_AI_ACTIVITY,
  INITIAL_ALERTS,
  INITIAL_INSIGHTS,
  INITIAL_RECOMMENDATIONS,
} from '@/mock-data/aiManager';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  FilterDropdown,
  Modal,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { AiAssistantTab } from './components/AiAssistantTab';
import { AiForecastTab, AiReportsTab } from './components/AiForecastReportsTab';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'assistant', label: 'AI Assistant' },
  { id: 'insights', label: 'Insights' },
  { id: 'recommendations', label: 'Recommendations' },
  { id: 'alerts', label: 'Smart Alerts' },
  { id: 'forecast', label: 'Forecasting' },
  { id: 'reports', label: 'AI Reports' },
  { id: 'history', label: 'Activity History' },
];

export default function AiManagerPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  // Overview filters
  const [overviewBranch, setOverviewBranch] = useState('all');
  const [overviewDate, setOverviewDate] = useState('today');

  // Insights filters
  const [insightCat, setInsightCat] = useState('');
  const [insightPriority, setInsightPriority] = useState('');
  const [insightDate, setInsightDate] = useState('');

  // Recommendations state
  const [recommendations, setRecommendations] = useState(INITIAL_RECOMMENDATIONS);

  // Alerts state & filters
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [alertCat, setAlertCat] = useState('');
  const [alertSev, setAlertSev] = useState('');
  const [viewAlert, setViewAlert] = useState(null);

  // Activity History state
  const [activityLog, setActivityLog] = useState(INITIAL_AI_ACTIVITY);
  const [historySearch, setHistorySearch] = useState('');
  const [historyType, setHistoryType] = useState('');
  const [viewActivity, setViewActivity] = useState(null);

  const appendActivity = ({ type, summary, module, status }) => {
    setActivityLog((prev) => [
      {
        id: `ACT-${Date.now()}`,
        dateTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
        type,
        summary,
        module,
        status,
      },
      ...prev,
    ]);
  };

  const handleRecAction = (rec, nextStatus) => {
    setRecommendations((prev) =>
      prev.map((r) => (r.id === rec.id ? { ...r, status: nextStatus } : r))
    );
    appendActivity({
      type: 'Recommendation Update',
      summary: `${rec.title} marked as ${nextStatus}`,
      module: rec.relatedModule,
      status: nextStatus,
    });
  };

  const handleAlertAction = (alert, nextStatus) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alert.id ? { ...a, status: nextStatus } : a))
    );
    appendActivity({
      type: 'Alert Update',
      summary: `${alert.title} marked as ${nextStatus}`,
      module: alert.module,
      status: nextStatus,
    });
    setViewAlert(null);
  };

  const healthScore = useMemo(() => {
    const base = overviewBranch === 'br-b' ? 74 : overviewBranch === 'br-main' ? 84 : 80;
    return overviewDate === '7d' ? base + 2 : base;
  }, [overviewBranch, overviewDate]);

  const filteredInsights = useMemo(() => {
    return INITIAL_INSIGHTS.filter((ins) => {
      const mCat = !insightCat || ins.category === insightCat;
      const mPri = !insightPriority || ins.priority === insightPriority;
      const mDate = !insightDate || ins.date === insightDate;
      return mCat && mPri && mDate;
    });
  }, [insightCat, insightPriority, insightDate]);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      const mCat = !alertCat || a.category === alertCat;
      const mSev = !alertSev || a.severity === alertSev;
      return mCat && mSev;
    });
  }, [alerts, alertCat, alertSev]);

  const filteredActivity = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return activityLog.filter((act) => {
      const mQ =
        !q ||
        act.summary.toLowerCase().includes(q) ||
        act.module.toLowerCase().includes(q);
      const mType = !historyType || act.type === historyType;
      return mQ && mType;
    });
  }, [activityLog, historySearch, historyType]);

  const activeAlertsCount = alerts.filter((a) => a.status === 'Active').length;
  const pendingRecsCount = recommendations.filter((r) => r.status === 'Pending').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Manager & Decision Support"
        subtitle="Demo business intelligence across sales, inventory, finance, CRM, and staff operations. All metrics are mock data."
        badge={<StatusBadge tone="info" dot>Demo Intelligence</StatusBadge>}
        actions={
          <ReusableButton
            size="sm"
            variant="primary"
            icon={Sparkles}
            onClick={() => setActiveTab('assistant')}
          >
            Ask AI Assistant
          </ReusableButton>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === t.id
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <ReusableCard padding="sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <FilterDropdown
                  label="Branch"
                  value={overviewBranch}
                  onChange={setOverviewBranch}
                  options={[
                    { value: 'all', label: 'All Branches' },
                    { value: 'br-main', label: 'Main Branch' },
                    { value: 'br-b', label: 'Branch B' },
                  ]}
                />
                <FilterDropdown
                  label="Period"
                  value={overviewDate}
                  onChange={setOverviewDate}
                  options={[
                    { value: 'today', label: 'Today' },
                    { value: '7d', label: 'Last 7 Days' },
                    { value: '30d', label: 'Last 30 Days' },
                  ]}
                />
              </div>
              <StatusBadge tone="neutral">Sample / Mock Metrics</StatusBadge>
            </div>
          </ReusableCard>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ReusableCard padding="md" hoverable>
              <p className="text-xs text-slate-500">AI Business Health Score</p>
              <p className="mt-1 text-3xl font-bold text-teal-700">{healthScore} / 100</p>
              <p className="mt-1 text-[11px] text-slate-500">
                Weights: Sales 30%, Margin 25%, Stock 20%, Retention 25%
              </p>
            </ReusableCard>
            <ReusableCard padding="md" hoverable>
              <p className="text-xs text-slate-500">Today’s Business Summary</p>
              <p className="mt-1 text-xl font-bold text-navy-950">₹25,000 • 85 Orders</p>
              <p className="mt-1 text-[11px] text-slate-500">Avg Bill ₹294 • Est. Margin 22.4%</p>
            </ReusableCard>
            <ReusableCard padding="md" hoverable>
              <p className="text-xs text-slate-500">Active Smart Alerts</p>
              <p className="mt-1 text-3xl font-bold text-rose-700">{activeAlertsCount}</p>
              <button
                type="button"
                onClick={() => setActiveTab('alerts')}
                className="mt-1 text-xs font-medium text-teal-700 hover:underline"
              >
                Inspect alerts →
              </button>
            </ReusableCard>
            <ReusableCard padding="md" hoverable>
              <p className="text-xs text-slate-500">Pending Decisions</p>
              <p className="mt-1 text-3xl font-bold text-navy-950">{pendingRecsCount}</p>
              <button
                type="button"
                onClick={() => setActiveTab('recommendations')}
                className="mt-1 text-xs font-medium text-teal-700 hover:underline"
              >
                Review recommendations →
              </button>
            </ReusableCard>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <ReusableCard
              title="Top Business Insights (Demo)"
              actions={
                <ReusableButton size="sm" variant="ghost" onClick={() => setActiveTab('insights')}>
                  View All
                </ReusableButton>
              }
            >
              <div className="space-y-2.5">
                {INITIAL_INSIGHTS.slice(0, 4).map((ins) => (
                  <div
                    key={ins.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-teal-700">{ins.category}</p>
                      <p className="text-sm font-semibold text-navy-900">{ins.title}</p>
                      <p className="text-xs text-slate-500">{ins.metric}</p>
                    </div>
                    <StatusBadge tone={ins.priority === 'High' ? 'danger' : 'info'}>
                      {ins.priority}
                    </StatusBadge>
                  </div>
                ))}
              </div>
            </ReusableCard>

            <ReusableCard
              title="Priority Recommendations (Demo)"
              actions={
                <ReusableButton size="sm" variant="ghost" onClick={() => setActiveTab('recommendations')}>
                  Action Center
                </ReusableButton>
              }
            >
              <div className="space-y-2.5">
                {recommendations.slice(0, 4).map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-navy-900">{rec.title}</p>
                      <p className="text-xs text-slate-500">{rec.expectedBenefit}</p>
                    </div>
                    <StatusBadge
                      tone={
                        rec.status === 'Completed'
                          ? 'success'
                          : rec.status === 'Accepted'
                          ? 'info'
                          : rec.status === 'Dismissed'
                          ? 'neutral'
                          : 'warning'
                      }
                    >
                      {rec.status}
                    </StatusBadge>
                  </div>
                ))}
              </div>
            </ReusableCard>
          </div>
        </div>
      )}

      {/* 2. AI ASSISTANT */}
      {activeTab === 'assistant' && <AiAssistantTab onLogActivity={appendActivity} />}

      {/* 3. BUSINESS INSIGHTS */}
      {activeTab === 'insights' && (
        <div className="space-y-4">
          <ReusableCard padding="sm">
            <div className="flex flex-wrap items-center gap-3">
              <FilterDropdown
                value={insightCat}
                onChange={setInsightCat}
                placeholder="All Categories"
                options={[
                  'Sales',
                  'Revenue',
                  'Expense',
                  'Inventory',
                  'Customer',
                  'Staff',
                  'Branch Performance',
                ].map((c) => ({ value: c, label: c }))}
              />
              <FilterDropdown
                value={insightPriority}
                onChange={setInsightPriority}
                placeholder="All Priorities"
                options={[
                  { value: 'High', label: 'High' },
                  { value: 'Normal', label: 'Normal' },
                ]}
              />
              <FilterDropdown
                value={insightDate}
                onChange={setInsightDate}
                placeholder="All Dates"
                options={[
                  { value: '2026-12-18', label: '2026-12-18' },
                  { value: '2026-12-17', label: '2026-12-17' },
                ]}
              />
            </div>
          </ReusableCard>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredInsights.map((ins) => (
              <ReusableCard
                key={ins.id}
                title={ins.title}
                subtitle={`${ins.category} • ${ins.date}`}
                actions={
                  <StatusBadge tone={ins.priority === 'High' ? 'danger' : 'info'}>
                    {ins.priority}
                  </StatusBadge>
                }
                footer={
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-navy-900">{ins.metric}</span>
                    <ReusableButton
                      size="sm"
                      variant="secondary"
                      icon={ArrowRight}
                      iconPosition="right"
                      onClick={() => navigate(ins.targetRoute)}
                    >
                      {ins.suggestedAction}
                    </ReusableButton>
                  </div>
                }
              >
                <div className="space-y-1.5 text-xs text-slate-600">
                  <p>{ins.description}</p>
                  <p className="font-medium text-teal-700">Impact: {ins.impact}</p>
                </div>
              </ReusableCard>
            ))}
          </div>
        </div>
      )}

      {/* 4. RECOMMENDATIONS & ACTION CENTER */}
      {activeTab === 'recommendations' && (
        <div className="grid gap-4 md:grid-cols-2">
          {recommendations.map((rec) => (
            <ReusableCard
              key={rec.id}
              title={rec.title}
              subtitle={`Module: ${rec.relatedModule} • ${rec.expectedBenefit}`}
              actions={
                <StatusBadge
                  tone={
                    rec.status === 'Completed'
                      ? 'success'
                      : rec.status === 'Accepted'
                      ? 'info'
                      : rec.status === 'Dismissed'
                      ? 'neutral'
                      : 'warning'
                  }
                  dot
                >
                  {rec.status}
                </StatusBadge>
              }
              footer={
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <ReusableButton
                    size="sm"
                    variant="ghost"
                    onClick={() => navigate(rec.targetRoute)}
                  >
                    Open {rec.relatedModule}
                  </ReusableButton>
                  <div className="flex items-center gap-1.5">
                    {rec.status === 'Pending' && (
                      <>
                        <ReusableButton
                          size="sm"
                          variant="secondary"
                          onClick={() => handleRecAction(rec, 'Accepted')}
                        >
                          Accept
                        </ReusableButton>
                        <ReusableButton
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRecAction(rec, 'Dismissed')}
                        >
                          Dismiss
                        </ReusableButton>
                      </>
                    )}
                    {rec.status !== 'Completed' && rec.status !== 'Dismissed' && (
                      <ReusableButton
                        size="sm"
                        variant="accent"
                        icon={CheckCircle2}
                        onClick={() => handleRecAction(rec, 'Completed')}
                      >
                        Mark Completed
                      </ReusableButton>
                    )}
                  </div>
                </div>
              }
            >
              <div className="flex items-start gap-2.5 text-xs text-slate-600">
                <Lightbulb className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                <p>{rec.reason}</p>
              </div>
            </ReusableCard>
          ))}
        </div>
      )}

      {/* 5. SMART ALERTS & RISK MONITORING */}
      {activeTab === 'alerts' && (
        <ReusableCard
          title="Smart Alerts & Risk Monitoring (Mock)"
          padding="none"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <FilterDropdown
                value={alertCat}
                onChange={setAlertCat}
                placeholder="All Categories"
                options={[
                  'Low stock',
                  'Expiring inventory',
                  'Unusual expense',
                  'Sales decline',
                  'Customer dues',
                  'Pending orders',
                  'Staff attendance',
                  'Operational risks',
                ].map((c) => ({ value: c, label: c }))}
              />
              <FilterDropdown
                value={alertSev}
                onChange={setAlertSev}
                placeholder="All Severities"
                options={[
                  { value: 'High', label: 'High' },
                  { value: 'Medium', label: 'Medium' },
                  { value: 'Low', label: 'Low' },
                ]}
              />
            </div>
          }
        >
          <div className="p-4">
            <ReusableTable
              data={filteredAlerts}
              columns={[
                {
                  key: 'title',
                  header: 'Alert',
                  render: (r) => (
                    <div>
                      <p className="font-semibold text-navy-900">{r.title}</p>
                      <p className="text-xs text-slate-500">{r.category} • {r.dateTime}</p>
                    </div>
                  ),
                },
                { key: 'branch', header: 'Branch' },
                { key: 'module', header: 'Module' },
                {
                  key: 'severity',
                  header: 'Severity',
                  render: (r) => (
                    <StatusBadge
                      tone={
                        r.severity === 'High'
                          ? 'danger'
                          : r.severity === 'Medium'
                          ? 'warning'
                          : 'info'
                      }
                    >
                      {r.severity}
                    </StatusBadge>
                  ),
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (r) => (
                    <StatusBadge
                      tone={
                        r.status === 'Resolved'
                          ? 'success'
                          : r.status === 'Dismissed'
                          ? 'neutral'
                          : 'danger'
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
                      <ReusableButton size="sm" variant="ghost" icon={Eye} onClick={() => setViewAlert(r)}>
                        Details
                      </ReusableButton>
                      {r.status === 'Active' && (
                        <>
                          <ReusableButton
                            size="sm"
                            variant="accent"
                            onClick={() => handleAlertAction(r, 'Resolved')}
                          >
                            Resolve
                          </ReusableButton>
                          <ReusableButton
                            size="sm"
                            variant="ghost"
                            icon={XCircle}
                            onClick={() => handleAlertAction(r, 'Dismissed')}
                          >
                            Dismiss
                          </ReusableButton>
                        </>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </ReusableCard>
      )}

      {/* 6. FORECASTING */}
      {activeTab === 'forecast' && <AiForecastTab />}

      {/* 7. AI REPORTS */}
      {activeTab === 'reports' && <AiReportsTab />}

      {/* 8. ACTIVITY HISTORY */}
      {activeTab === 'history' && (
        <ReusableCard
          title="AI Activity History (Demo)"
          padding="none"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search activity..."
                className="w-52"
              />
              <FilterDropdown
                value={historyType}
                onChange={setHistoryType}
                placeholder="All Types"
                options={[
                  { value: 'Assistant Query', label: 'Assistant Query' },
                  { value: 'Alert Generated', label: 'Alert Generated' },
                  { value: 'Insight Generated', label: 'Insight Generated' },
                  { value: 'Recommendation Update', label: 'Recommendation Update' },
                  { value: 'Alert Update', label: 'Alert Update' },
                ]}
              />
            </div>
          }
        >
          <div className="p-4">
            <ReusableTable
              data={filteredActivity}
              columns={[
                { key: 'dateTime', header: 'Date & Time' },
                {
                  key: 'type',
                  header: 'Type',
                  render: (r) => <StatusBadge tone="primary">{r.type}</StatusBadge>,
                },
                { key: 'summary', header: 'Summary' },
                { key: 'module', header: 'Module' },
                { key: 'status', header: 'Status' },
                {
                  key: 'action',
                  header: 'Detail',
                  align: 'right',
                  render: (r) => (
                    <ReusableButton size="sm" variant="ghost" icon={Eye} onClick={() => setViewActivity(r)}>
                      View
                    </ReusableButton>
                  ),
                },
              ]}
            />
          </div>
        </ReusableCard>
      )}

      {/* Alert Detail Modal */}
      <Modal
        isOpen={Boolean(viewAlert)}
        onClose={() => setViewAlert(null)}
        title={viewAlert?.title}
        subtitle={viewAlert ? `${viewAlert.category} • ${viewAlert.branch} • ${viewAlert.dateTime}` : ''}
        footer={
          viewAlert && (
            <>
              <ReusableButton size="sm" variant="secondary" onClick={() => setViewAlert(null)}>
                Close
              </ReusableButton>
              {viewAlert.status === 'Active' && (
                <ReusableButton
                  size="sm"
                  variant="accent"
                  onClick={() => handleAlertAction(viewAlert, 'Resolved')}
                >
                  Mark Resolved
                </ReusableButton>
              )}
            </>
          )
        }
      >
        {viewAlert && (
          <div className="flex items-start gap-3 text-sm text-slate-700">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <p>{viewAlert.details}</p>
          </div>
        )}
      </Modal>

      {/* Activity Detail Modal */}
      <Modal
        isOpen={Boolean(viewActivity)}
        onClose={() => setViewActivity(null)}
        title="AI Activity Record"
        size="sm"
      >
        {viewActivity && (
          <div className="space-y-2 text-sm text-slate-700">
            <p className="flex items-center gap-2 font-semibold text-navy-900">
              <Activity className="h-4 w-4 text-teal-600" />
              {viewActivity.type}
            </p>
            <p>{viewActivity.summary}</p>
            <p className="text-xs text-slate-500">
              Module: {viewActivity.module} • {viewActivity.dateTime} • Status: {viewActivity.status}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
