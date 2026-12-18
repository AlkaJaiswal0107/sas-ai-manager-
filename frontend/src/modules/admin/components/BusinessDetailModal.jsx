import { useState } from 'react';
import { Building2, Mail, MapPin, Phone, User } from 'lucide-react';
import { Modal, ReusableButton } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { BusinessPermissionsPanel } from './BusinessPermissionsPanel';

const STATUS_TONE = {
  Active: 'success',
  Trial: 'info',
  Suspended: 'danger',
};

/**
 * Detailed business view modal with Overview tab and Access & Permissions tab.
 */
export function BusinessDetailModal({
  business,
  isOpen,
  onClose,
  onEdit,
  onToggleStatus,
}) {
  const [activeTab, setActiveTab] = useState('details');

  if (!business) return null;

  const aiPct = business.aiAssigned
    ? Math.min(100, Math.round((business.aiConsumed / business.aiAssigned) * 100))
    : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={business.businessName}
      subtitle={`${business.id} • ${business.category} • Created ${business.createdDate}`}
      size="xl"
      footer={
        <>
          <ReusableButton variant="secondary" size="sm" onClick={onClose}>
            Close
          </ReusableButton>
          {onEdit && (
            <ReusableButton
              variant="secondary"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(business);
              }}
            >
              Edit Business
            </ReusableButton>
          )}
          {onToggleStatus && (
            <ReusableButton
              variant={business.status === 'Suspended' ? 'accent' : 'danger'}
              size="sm"
              onClick={() => {
                onClose();
                onToggleStatus(business);
              }}
            >
              {business.status === 'Suspended' ? 'Reactivate' : 'Suspend'}
            </ReusableButton>
          )}
        </>
      }
    >
      {/* Tabs */}
      <div className="mb-4 flex gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('details')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            activeTab === 'details'
              ? 'bg-navy-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Business Details
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('permissions')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            activeTab === 'permissions'
              ? 'bg-navy-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Access & Permissions
        </button>
      </div>

      {activeTab === 'details' ? (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Owner & Contact
                </span>
                <StatusBadge tone={STATUS_TONE[business.status] || 'neutral'} dot>
                  {business.status}
                </StatusBadge>
              </div>
              <div className="space-y-1.5 text-sm text-slate-700">
                <p className="flex items-center gap-2">
                  <User className="h-4 w-4 text-slate-400" />
                  <span className="font-medium">{business.ownerName}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span>{business.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span>{business.email}</span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                  <span>
                    {business.address}, {business.city}, {business.state} — {business.pincode}
                  </span>
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Subscription & AI Quota
              </span>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Plan</p>
                  <p className="font-semibold text-navy-900">
                    {business.plan} ({business.billingCycle})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Branches</p>
                  <p className="flex items-center gap-1 font-semibold text-navy-900">
                    <Building2 className="h-3.5 w-3.5 text-teal-600" />
                    {business.branchesCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Expiry Date</p>
                  <p className="font-medium text-slate-800">{business.expiryDate}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">AI Credits Used</p>
                  <p className="font-medium text-slate-800">
                    {business.aiConsumed} / {business.aiAssigned} ({aiPct}%)
                  </p>
                </div>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full ${
                    aiPct >= 90 ? 'bg-rose-500' : aiPct >= 75 ? 'bg-amber-500' : 'bg-teal-600'
                  }`}
                  style={{ width: `${aiPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <BusinessPermissionsPanel />
      )}
    </Modal>
  );
}
