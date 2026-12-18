import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Edit3,
  MessageSquare,
  Plus,
  Send,
  Star,
} from 'lucide-react';
import {
  INITIAL_COMMUNICATION_HISTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_REVIEWS,
  INITIAL_TEMPLATES,
  MOCK_CONVERSATIONS,
} from '@/mock-data/communication';
import { INITIAL_CUSTOMERS } from '@/mock-data/customers';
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

const STAFF_LIST = ['Unassigned', 'Priya Nair', 'Ramesh Kumar', 'Suresh Yadav', 'Anjali Verma'];

export default function CommunicationPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('inbox');

  // 1. Unified Inbox state
  const [conversations, setConversations] = useState(MOCK_CONVERSATIONS);
  const [selectedConvId, setSelectedConvId] = useState(MOCK_CONVERSATIONS[0].id);
  const [inboxSearch, setInboxSearch] = useState('');
  const [channelFilter, setChannelFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [replyText, setReplyText] = useState('');
  const [closeConfirmTarget, setCloseConfirmTarget] = useState(null);

  // 2. Templates state
  const [templates, setTemplates] = useState(INITIAL_TEMPLATES);
  const [tplSearch, setTplSearch] = useState('');
  const [tplModalOpen, setTplModalOpen] = useState(false);
  const [editTpl, setEditTpl] = useState(null);
  const [tplForm, setTplForm] = useState({
    name: '',
    category: 'Order Confirmation',
    active: true,
    body: '',
  });

  // 3. History filter
  const [historyCustomerFilter, setHistoryCustomerFilter] = useState('');

  // 4. Reviews state
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [selectedReviewId, setSelectedReviewId] = useState(INITIAL_REVIEWS[0].id);
  const [reviewSearch, setReviewSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');

  // 5. Notifications state
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const selectedConv = useMemo(
    () => conversations.find((c) => c.id === selectedConvId) || conversations[0],
    [conversations, selectedConvId]
  );

  const filteredConversations = useMemo(() => {
    const q = inboxSearch.trim().toLowerCase();
    return conversations.filter((c) => {
      const matchQ =
        !q ||
        c.customerName.toLowerCase().includes(q) ||
        c.lastMessage.toLowerCase().includes(q);
      const matchCh = !channelFilter || c.channel === channelFilter;
      const matchSt = !statusFilter || c.status === statusFilter;
      return matchQ && matchCh && matchSt;
    });
  }, [conversations, inboxSearch, channelFilter, statusFilter]);

  const updateConv = (id, patch) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedConv) return;
    const msg = {
      id: `M-${Date.now()}`,
      sender: 'staff',
      text: replyText.trim(),
      time: 'Just now',
    };
    updateConv(selectedConv.id, {
      messages: [...selectedConv.messages, msg],
      lastMessage: msg.text,
      updatedAt: 'Just now',
      unreadCount: 0,
    });
    setReplyText('');
  };

  const openTemplateModal = (tpl = null) => {
    setEditTpl(tpl);
    setTplForm(
      tpl
        ? { ...tpl }
        : {
            name: '',
            category: 'Order Confirmation',
            active: true,
            body: 'Hi {{customer_name}}, update from {{business_name}} for {{order_id}}.',
          }
    );
    setTplModalOpen(true);
  };

  const handleSaveTemplate = (e) => {
    e.preventDefault();
    if (!tplForm.name.trim() || !tplForm.body.trim()) return;
    if (editTpl) {
      setTemplates((prev) =>
        prev.map((t) => (t.id === editTpl.id ? { ...t, ...tplForm } : t))
      );
    } else {
      setTemplates((prev) => [
        { id: `TPL-0${prev.length + 1}`, ...tplForm },
        ...prev,
      ]);
    }
    setTplModalOpen(false);
  };

  const filteredTemplates = templates.filter((t) => {
    const q = tplSearch.trim().toLowerCase();
    return (
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
    );
  });

  const filteredHistory = INITIAL_COMMUNICATION_HISTORY.filter(
    (h) => !historyCustomerFilter || h.customerId === historyCustomerFilter
  );

  const selectedReview = useMemo(
    () => reviews.find((r) => r.id === selectedReviewId) || reviews[0],
    [reviews, selectedReviewId]
  );

  const filteredReviews = useMemo(() => {
    const q = reviewSearch.trim().toLowerCase();
    return reviews.filter((r) => {
      const matchQ =
        !q ||
        r.customerName.toLowerCase().includes(q) ||
        r.text.toLowerCase().includes(q);
      const matchRating =
        !ratingFilter ||
        (ratingFilter === 'negative' && r.rating <= 2) ||
        (ratingFilter === 'positive' && r.rating >= 4);
      return matchQ && matchRating;
    });
  }, [reviews, reviewSearch, ratingFilter]);

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Communication, Reviews & Notifications"
        subtitle="Unified mock inbox, message templates, customer history, review drafts, and event alerts."
        actions={
          <StatusBadge tone="neutral">Mock Channels Only</StatusBadge>
        }
      />

      {/* Module Tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1 w-fit">
        {[
          { id: 'inbox', label: 'Unified Inbox' },
          { id: 'templates', label: 'Message Templates' },
          { id: 'history', label: 'Customer History' },
          { id: 'reviews', label: 'Reviews' },
          {
            id: 'notifications',
            label: `Notifications${unreadNotifCount ? ` (${unreadNotifCount})` : ''}`,
          },
        ].map((t) => (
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

      {/* 1. UNIFIED INBOX */}
      {activeTab === 'inbox' && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left: Conversation List */}
          <div className="lg:col-span-5">
            <ReusableCard
              title="Conversations"
              padding="sm"
              actions={
                <div className="flex flex-wrap gap-1.5">
                  <FilterDropdown
                    value={channelFilter}
                    onChange={setChannelFilter}
                    placeholder="All Channels"
                    options={['WhatsApp', 'Email', 'Website Chat', 'Instagram', 'Facebook'].map((c) => ({
                      value: c,
                      label: c,
                    }))}
                  />
                  <FilterDropdown
                    value={statusFilter}
                    onChange={setStatusFilter}
                    placeholder="All"
                    options={[
                      { value: 'Open', label: 'Open' },
                      { value: 'Closed', label: 'Closed' },
                    ]}
                  />
                </div>
              }
            >
              <div className="space-y-3">
                <SearchInput
                  value={inboxSearch}
                  onChange={(e) => setInboxSearch(e.target.value)}
                  placeholder="Search customer or message..."
                />
                <div className="max-h-[460px] space-y-2 overflow-y-auto pr-1">
                  {filteredConversations.map((c) => {
                    const isSelected = c.id === selectedConv?.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedConvId(c.id);
                          updateConv(c.id, { unreadCount: 0 });
                        }}
                        className={`w-full rounded-xl border p-3 text-left transition-colors ${
                          isSelected
                            ? 'border-navy-900 bg-navy-50/60'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-navy-900">
                              {c.customerName}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {c.channel} • {c.contact}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {c.unreadCount > 0 && (
                              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-600 px-1.5 text-[10px] font-bold text-white">
                                {c.unreadCount}
                              </span>
                            )}
                            <StatusBadge tone={c.priority === 'High' ? 'danger' : 'neutral'}>
                              {c.priority}
                            </StatusBadge>
                          </div>
                        </div>
                        <p className="mt-1.5 truncate text-xs text-slate-600">
                          {c.lastMessage}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                          <span>Assigned: {c.assignedStaff}</span>
                          <span>{c.status}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </ReusableCard>
          </div>

          {/* Right: Conversation Detail */}
          <div className="lg:col-span-7">
            {selectedConv && (
              <ReusableCard
                title={`${selectedConv.customerName} (${selectedConv.channel})`}
                subtitle={`${selectedConv.contact} • ${selectedConv.updatedAt}`}
                actions={
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Assign conversation"
                      value={selectedConv.assignedStaff}
                      onChange={(e) =>
                        updateConv(selectedConv.id, { assignedStaff: e.target.value })
                      }
                      className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs"
                    >
                      {STAFF_LIST.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                    <ReusableButton
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        updateConv(selectedConv.id, {
                          unreadCount: selectedConv.unreadCount ? 0 : 1,
                        })
                      }
                    >
                      {selectedConv.unreadCount ? 'Mark Read' : 'Mark Unread'}
                    </ReusableButton>
                    {selectedConv.status === 'Open' ? (
                      <ReusableButton
                        size="sm"
                        variant="secondary"
                        onClick={() => setCloseConfirmTarget(selectedConv)}
                      >
                        Close
                      </ReusableButton>
                    ) : (
                      <ReusableButton
                        size="sm"
                        variant="accent"
                        onClick={() => updateConv(selectedConv.id, { status: 'Open' })}
                      >
                        Reopen
                      </ReusableButton>
                    )}
                  </div>
                }
              >
                <div className="space-y-4">
                  {/* Messages */}
                  <div className="max-h-64 space-y-2.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3">
                    {selectedConv.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex flex-col ${
                          m.sender === 'staff' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-xl px-3 py-2 text-xs ${
                            m.sender === 'staff'
                              ? 'bg-navy-900 text-white'
                              : 'border border-slate-200 bg-white text-slate-800'
                          }`}
                        >
                          {m.text}
                        </div>
                        <span className="mt-0.5 text-[10px] text-slate-400">
                          {m.time}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Internal Note */}
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Internal Staff Note (not visible to customer)
                    </label>
                    <input
                      type="text"
                      value={selectedConv.internalNotes}
                      onChange={(e) =>
                        updateConv(selectedConv.id, { internalNotes: e.target.value })
                      }
                      placeholder="Add internal note..."
                      className="mt-1 h-8 w-full rounded-lg border border-amber-200 bg-amber-50/50 px-3 text-xs text-slate-700"
                    />
                  </div>

                  {/* Reply Composer */}
                  <form onSubmit={handleSendReply} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Type a mock reply (not sent externally)..."
                      className="h-9 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
                    />
                    <ReusableButton type="submit" size="sm" variant="primary" icon={Send}>
                      Send Reply
                    </ReusableButton>
                  </form>
                </div>
              </ReusableCard>
            )}
          </div>
        </div>
      )}

      {/* 2. MESSAGE TEMPLATES */}
      {activeTab === 'templates' && (
        <ReusableCard
          title="Message Templates"
          subtitle="Reusable templates with {{customer_name}}, {{order_id}}, and {{business_name}} variables."
          padding="none"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={tplSearch}
                onChange={(e) => setTplSearch(e.target.value)}
                placeholder="Search templates..."
                className="w-52"
              />
              <ReusableButton size="sm" variant="primary" icon={Plus} onClick={() => openTemplateModal(null)}>
                New Template
              </ReusableButton>
            </div>
          }
        >
          <div className="p-4">
            <ReusableTable
              data={filteredTemplates}
              columns={[
                { key: 'name', header: 'Template Name' },
                { key: 'category', header: 'Category' },
                {
                  key: 'body',
                  header: 'Preview (Sample)',
                  render: (r) => (
                    <span className="block max-w-md truncate text-xs text-slate-600">
                      {r.body
                        .replace('{{customer_name}}', 'Amit Verma')
                        .replace('{{order_id}}', 'INV-001')
                        .replace('{{business_name}}', 'Sharma General Store')}
                    </span>
                  ),
                },
                {
                  key: 'active',
                  header: 'Status',
                  render: (r) => (
                    <StatusBadge tone={r.active ? 'success' : 'neutral'} dot>
                      {r.active ? 'Active' : 'Inactive'}
                    </StatusBadge>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  align: 'right',
                  render: (r) => (
                    <div className="inline-flex items-center gap-1">
                      <ReusableButton
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          setTemplates((prev) =>
                            prev.map((t) =>
                              t.id === r.id ? { ...t, active: !t.active } : t
                            )
                          )
                        }
                      >
                        {r.active ? 'Disable' : 'Enable'}
                      </ReusableButton>
                      <ReusableButton
                        size="sm"
                        variant="ghost"
                        icon={Edit3}
                        onClick={() => openTemplateModal(r)}
                      >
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

      {/* 3. CUSTOMER COMMUNICATION HISTORY */}
      {activeTab === 'history' && (
        <ReusableCard
          title="Customer Communication History"
          subtitle="Sample delivery statuses and conversation references linked to Phase 5 customers."
          padding="none"
          actions={
            <FilterDropdown
              value={historyCustomerFilter}
              onChange={setHistoryCustomerFilter}
              placeholder="All Customers"
              options={INITIAL_CUSTOMERS.map((c) => ({
                value: c.id,
                label: c.name,
              }))}
            />
          }
        >
          <div className="p-4">
            <ReusableTable
              data={filteredHistory}
              columns={[
                { key: 'customerName', header: 'Customer' },
                { key: 'channel', header: 'Channel' },
                { key: 'messageType', header: 'Message Type' },
                { key: 'dateTime', header: 'Date & Time' },
                { key: 'assignedStaff', header: 'Assigned Staff' },
                {
                  key: 'deliveryStatus',
                  header: 'Delivery Status',
                  render: (r) => <StatusBadge tone="info">{r.deliveryStatus}</StatusBadge>,
                },
                { key: 'conversationRef', header: 'Conv Ref' },
              ]}
            />
          </div>
        </ReusableCard>
      )}

      {/* 4. REVIEW MANAGEMENT */}
      {activeTab === 'reviews' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <ReusableCard
              title="Customer Reviews (Mock)"
              padding="sm"
              actions={
                <FilterDropdown
                  value={ratingFilter}
                  onChange={setRatingFilter}
                  placeholder="All Ratings"
                  options={[
                    { value: 'negative', label: 'Negative (1–2 ★)' },
                    { value: 'positive', label: 'Positive (4–5 ★)' },
                  ]}
                />
              }
            >
              <div className="space-y-3">
                <SearchInput
                  value={reviewSearch}
                  onChange={(e) => setReviewSearch(e.target.value)}
                  placeholder="Search reviewer or text..."
                />
                <div className="space-y-2">
                  {filteredReviews.map((rev) => (
                    <button
                      key={rev.id}
                      type="button"
                      onClick={() => setSelectedReviewId(rev.id)}
                      className={`w-full rounded-xl border p-3 text-left transition-colors ${
                        rev.id === selectedReview?.id
                          ? 'border-navy-900 bg-navy-50/50'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-navy-900">
                          {rev.customerName}
                        </span>
                        <StatusBadge tone={rev.rating <= 2 ? 'danger' : 'success'}>
                          <Star className="h-3 w-3 fill-current" />
                          {rev.rating} ★ • {rev.source}
                        </StatusBadge>
                      </div>
                      <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                        {rev.text}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                        <span>{rev.date}</span>
                        <span>{rev.status}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </ReusableCard>
          </div>

          <div className="lg:col-span-6">
            {selectedReview && (
              <ReusableCard
                title={`Review Detail — ${selectedReview.customerName}`}
                subtitle={`${selectedReview.source} • ${selectedReview.date}`}
                actions={
                  <StatusBadge
                    tone={selectedReview.status === 'Responded' ? 'success' : 'warning'}
                    dot
                  >
                    {selectedReview.status}
                  </StatusBadge>
                }
              >
                <div className="space-y-4 text-sm">
                  <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-700">
                    “{selectedReview.text}”
                  </p>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Assign Staff
                    </label>
                    <select
                      value={selectedReview.assignedStaff}
                      onChange={(e) =>
                        setReviews((prev) =>
                          prev.map((r) =>
                            r.id === selectedReview.id
                              ? { ...r, assignedStaff: e.target.value }
                              : r
                          )
                        )
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs"
                    >
                      {STAFF_LIST.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Reply Draft Editor (Local Draft Only)
                    </label>
                    <textarea
                      rows={3}
                      value={selectedReview.replyDraft}
                      onChange={(e) =>
                        setReviews((prev) =>
                          prev.map((r) =>
                            r.id === selectedReview.id
                              ? { ...r, replyDraft: e.target.value }
                              : r
                          )
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-xs"
                    />
                  </div>

                  <ReusableButton
                    size="sm"
                    variant="accent"
                    onClick={() =>
                      setReviews((prev) =>
                        prev.map((r) =>
                          r.id === selectedReview.id
                            ? { ...r, status: 'Responded' }
                            : r
                        )
                      )
                    }
                  >
                    Mark as Responded (Mock)
                  </ReusableButton>
                </div>
              </ReusableCard>
            )}
          </div>
        </div>
      )}

      {/* 5. NOTIFICATION CENTER */}
      {activeTab === 'notifications' && (
        <ReusableCard
          title="Communication Notification Center"
          subtitle="Sample event notifications (no external push service)."
          actions={
            <ReusableButton
              size="sm"
              variant="secondary"
              icon={CheckCheck}
              onClick={() =>
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
              }
            >
              Mark All Read
            </ReusableButton>
          }
        >
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 ${
                  n.read ? 'border-slate-200 bg-white' : 'border-teal-200 bg-teal-50/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <Bell
                    className={`h-4 w-4 mt-0.5 ${
                      n.read ? 'text-slate-400' : 'text-teal-600'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-medium text-navy-900">{n.title}</p>
                    <p className="text-xs text-slate-500">
                      {n.category} • {n.dateTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ReusableButton
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setNotifications((prev) =>
                        prev.map((x) => (x.id === n.id ? { ...x, read: !x.read } : x))
                      )
                    }
                  >
                    {n.read ? 'Mark Unread' : 'Mark Read'}
                  </ReusableButton>
                  <ReusableButton
                    size="sm"
                    variant="secondary"
                    icon={MessageSquare}
                    onClick={() => {
                      if (n.targetRoute) navigate(n.targetRoute);
                      else if (n.targetTab) setActiveTab(n.targetTab);
                    }}
                  >
                    Open
                  </ReusableButton>
                </div>
              </div>
            ))}
          </div>
        </ReusableCard>
      )}

      {/* Template Modal */}
      <Modal
        isOpen={tplModalOpen}
        onClose={() => setTplModalOpen(false)}
        title={editTpl ? `Edit Template — ${editTpl.name}` : 'Create Message Template'}
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setTplModalOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="tpl-form" size="sm">Save Template</ReusableButton>
          </>
        }
      >
        <form id="tpl-form" onSubmit={handleSaveTemplate} className="space-y-3 text-sm">
          <div><label className="block text-xs font-medium text-slate-700">Template Name *</label><input required value={tplForm.name} onChange={(e) => setTplForm((p) => ({ ...p, name: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Category</label>
            <select value={tplForm.category} onChange={(e) => setTplForm((p) => ({ ...p, category: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              {['Order Confirmation', 'Payment Reminder', 'Appointment Reminder', 'Thank-You', 'Promotional Offer', 'Feedback Request'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div><label className="block text-xs font-medium text-slate-700">Message Body *</label><textarea required rows={3} value={tplForm.body} onChange={(e) => setTplForm((p) => ({ ...p, body: e.target.value }))} className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm" /></div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(closeConfirmTarget)}
        onClose={() => setCloseConfirmTarget(null)}
        onConfirm={() => {
          updateConv(closeConfirmTarget.id, { status: 'Closed' });
          setCloseConfirmTarget(null);
        }}
        variant="primary"
        title={`Close conversation with ${closeConfirmTarget?.customerName}?`}
        message="You can reopen closed conversations at any time from the Inbox."
        confirmLabel="Close Conversation"
      />
    </div>
  );
}
