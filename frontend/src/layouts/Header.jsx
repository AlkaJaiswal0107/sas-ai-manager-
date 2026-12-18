import {
  Building2,
  Calendar,
  GitBranch,
  LogOut,
  Menu,
  UserCircle2,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useWorkspace } from '@/app/AppProviders';
import { FilterDropdown } from '@/components/ui/FilterDropdown';
import { ReusableButton } from '@/components/ui/ReusableButton';
import { StatusBadge } from '@/components/common/StatusBadge';

/**
 * Top application bar with Business, Branch, and Date filters (Wireframe 3/8).
 */
export function Header({ onOpenMobileMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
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
    dateRangeOptions,
    activeRole,
    setActiveRole,
    rolePresets,
  } = useWorkspace();

  const isAdminMode = location.pathname.startsWith('/admin');

  const businessOptions = businesses.map((b) => ({
    value: b.id,
    label: b.name,
  }));

  const branchOptions = branches.map((br) => ({
    value: br.id,
    label: br.name,
  }));

  return (
    <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6">
      {/* Left: mobile menu button + workspace selectors */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-navy-900"
        >
          <Menu className="h-4 w-4" />
        </button>

        {!isAdminMode ? (
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              icon={Building2}
              value={selectedBusinessId}
              onChange={setSelectedBusinessId}
              options={businessOptions}
              selectClassName="max-w-[190px] text-xs sm:text-sm"
            />
            <FilterDropdown
              icon={GitBranch}
              value={selectedBranchId}
              onChange={setSelectedBranchId}
              options={branchOptions}
              selectClassName="max-w-[175px] text-xs sm:text-sm"
            />
            <FilterDropdown
              icon={Calendar}
              value={dateRange}
              onChange={setDateRange}
              options={dateRangeOptions}
              selectClassName="hidden sm:block text-xs sm:text-sm"
            />
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-navy-900">
              Platform Administration Console
            </span>
            <StatusBadge tone="primary" dot>
              Super Admin
            </StatusBadge>
          </div>
        )}
      </div>

      {/* Right: category indicator + role preview */}
      <div className="flex items-center gap-2.5">
        {!isAdminMode && (
          <StatusBadge tone="success" className="hidden md:inline-flex">
            {selectedBusiness.category} • {selectedBusiness.plan}
          </StatusBadge>
        )}

        <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
          <UserCircle2 className="h-4 w-4 text-navy-700 shrink-0" />
          <select
            aria-label="Preview role"
            value={activeRole}
            onChange={(e) => setActiveRole(e.target.value)}
            className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none cursor-pointer"
          >
            {rolePresets.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </div>

        <ReusableButton
          size="sm"
          variant="secondary"
          icon={LogOut}
          onClick={() => navigate('/login')}
        >
          Logout
        </ReusableButton>
      </div>
    </header>
  );
}
