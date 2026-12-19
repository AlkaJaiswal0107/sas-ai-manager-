import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  Calendar,
  ChevronDown,
  GitBranch,
  LogOut,
  Menu,
  UserCircle2,
} from 'lucide-react';
import { useWorkspace } from '@/app/AppProviders';
import { useSmartInventory } from '@/app/SmartInventoryContext';
import { BUSINESS_NAVIGATION } from '@/app/navigation';
import { FilterDropdown } from '@/components/ui/FilterDropdown';
import { ReusableButton } from '@/components/ui/ReusableButton';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DASHBOARD_DATE_OPTIONS } from '@/mock-data/dashboard';

/** Shared app header; business controls are scoped away from the unchanged admin header. */
export function Header({ onOpenMobileMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [openPanel, setOpenPanel] = useState('');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const {
    businesses,
    selectedBusiness,
    selectedBusinessId,
    setSelectedBusinessId,
    branches,
    selectedBranchId,
    setSelectedBranchId,
    dateRange,
    setDateRange,
    activeRole,
    setActiveRole,
    rolePresets,
  } = useWorkspace();

  const { alerts } = useSmartInventory();
  const isAdminMode = location.pathname.startsWith('/admin');
  const businessOptions = businesses.map((business) => ({ value: business.id, label: business.name }));
  const branchOptions = branches.map((branch) => ({ value: branch.id, label: branch.name }));
  const currentRole = rolePresets.find((role) => role.value === activeRole)?.label || 'Business user';

  const smartNoticeItems = alerts
    .filter((a) => a.status === 'Open')
    .filter((a) => selectedBranchId === 'all' || !a.branchId || a.branchId === selectedBranchId)
    .filter((a) => !a.allowedRoles || a.allowedRoles.includes(activeRole))
    .slice(0, 5)
    .map((a) => ({
      id: a.id,
      label: a.title,
      detail: `${a.type} • ${a.detail}`,
      path: a.path || '/inventory',
    }));

  const noticeItems = [
    ...smartNoticeItems,
    { id: 'po-delay', label: 'Purchase delivery delayed', detail: 'Follow up on an open order', path: '/purchases' },
  ].filter((notice) => BUSINESS_NAVIGATION.find((item) => item.path === notice.path)?.allowedRoles.includes(activeRole));

  return (
    <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-slate-200 bg-white px-3 py-2.5 sm:px-6">
      <div className="order-1 flex min-w-0 flex-1 items-center gap-2.5 lg:flex-none">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-navy-900 lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        {!isAdminMode ? (
          <FilterDropdown label="Business" labelClassName="sr-only lg:not-sr-only" icon={Building2} value={selectedBusinessId} onChange={setSelectedBusinessId} options={businessOptions} selectClassName="w-[168px] max-w-[45vw] text-xs sm:text-sm" />
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-navy-900">Platform Administration Console</span>
            <StatusBadge tone="primary" dot>Super Admin</StatusBadge>
          </div>
        )}
      </div>

      {!isAdminMode && (
        <div className="order-3 flex w-full flex-wrap items-center gap-2 pl-11 sm:w-auto sm:pl-0 lg:order-2">
          <FilterDropdown label="Branch" labelClassName="sr-only lg:not-sr-only" icon={GitBranch} value={selectedBranchId} onChange={setSelectedBranchId} options={branchOptions} selectClassName="w-[138px] max-w-[40vw] text-xs sm:text-sm" />
          <FilterDropdown label="Date" labelClassName="sr-only lg:not-sr-only" icon={Calendar} value={dateRange} onChange={setDateRange} options={DASHBOARD_DATE_OPTIONS} selectClassName="w-[125px] max-w-[38vw] text-xs sm:text-sm" />
          {dateRange === 'custom' && (
            <div className="flex items-center gap-1.5" aria-label="Custom date range">
              <input aria-label="Start date" type="date" value={customStart} onChange={(event) => setCustomStart(event.target.value)} className="h-9 max-w-[132px] rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-700" />
              <span className="text-xs text-slate-400">to</span>
              <input aria-label="End date" type="date" value={customEnd} onChange={(event) => setCustomEnd(event.target.value)} className="h-9 max-w-[132px] rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-700" />
            </div>
          )}
        </div>
      )}

      {isAdminMode ? (
        /* Keep the existing Super Admin role-preview control unchanged. */
        <div className="order-2 flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 lg:order-3">
          <UserCircle2 className="h-4 w-4 shrink-0 text-navy-700" />
          <select aria-label="Preview role" value={activeRole} onChange={(event) => setActiveRole(event.target.value)} className="cursor-pointer bg-transparent text-xs font-medium text-slate-700 focus:outline-none">
            {rolePresets.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
          </select>
        </div>
      ) : (
        <div className="order-2 flex items-center gap-2 lg:order-3">
          <div className="relative">
            <button type="button" aria-label="Notifications" aria-expanded={openPanel === 'notifications'} onClick={() => setOpenPanel(openPanel === 'notifications' ? '' : 'notifications')} className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-navy-900">
              <Bell className="h-4 w-4" />
              {noticeItems.length > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger-600" />}
            </button>
            {openPanel === 'notifications' && (
              <div className="absolute right-0 top-11 z-40 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                <p className="px-2 pb-2 text-sm font-semibold text-navy-900">Notifications</p>
                {noticeItems.length ? noticeItems.map((notice) => <Link key={notice.id || notice.label} to={notice.path} onClick={() => setOpenPanel('')} className="block rounded-lg px-2 py-2 text-sm text-slate-700 hover:bg-slate-50"><span className="block font-medium">{notice.label}</span><span className="line-clamp-2 text-xs text-slate-500">{notice.detail}</span></Link>) : <p className="px-2 py-2 text-xs text-slate-500">No notifications available for this role.</p>}
              </div>
            )}
          </div>
          <div className="relative">
            <button type="button" aria-label="User profile menu" aria-expanded={openPanel === 'profile'} onClick={() => setOpenPanel(openPanel === 'profile' ? '' : 'profile')} className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-slate-700 hover:bg-slate-50">
              <UserCircle2 className="h-4 w-4 text-navy-700" />
              <span className="hidden text-xs font-medium sm:inline">{currentRole}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>
            {openPanel === 'profile' && (
              <div className="absolute right-0 top-11 z-40 w-56 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
                <p className="text-xs text-slate-500">Signed in as</p>
                <p className="mt-1 text-sm font-semibold text-navy-900">{currentRole}</p>
                <p className="mt-1 text-xs text-slate-500">{selectedBusiness.name}</p>
              </div>
            )}
          </div>
        </div>
      )}
      <ReusableButton
        size="sm"
        variant="secondary"
        icon={LogOut}
        onClick={() => navigate('/login')}
      >
        Logout
      </ReusableButton>
    </header>
  );
}
