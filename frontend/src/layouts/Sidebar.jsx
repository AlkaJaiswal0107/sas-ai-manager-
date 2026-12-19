import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Shield,
  Store,
  X,
} from 'lucide-react';
import { ADMIN_NAVIGATION, BUSINESS_NAVIGATION } from '@/app/navigation';
import { useWorkspace } from '@/app/AppProviders';
import { cn } from '@/utils/cn';

/**
 * Shared application sidebar supporting Business Workspace and Super Admin modes.
 */
export function Sidebar({ mobileOpen, onCloseMobile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { sidebarCollapsed, setSidebarCollapsed, activeRole } = useWorkspace();

  const isAdminMode = location.pathname.startsWith('/admin');
  const navItems = isAdminMode
    ? ADMIN_NAVIGATION
    : BUSINESS_NAVIGATION.filter(
        (item) => !item.allowedRoles || item.allowedRoles.includes(activeRole)
      );
  const businessGroups = [
    { label: 'Daily work', ids: ['overview', 'sales', 'orders'] },
    { label: 'Manage your shop', ids: ['inventory', 'purchases', 'customers', 'finance', 'staff'] },
    { label: 'Grow your business', ids: ['communication', 'marketing', 'ai-manager', 'ai-agent', 'categories', 'reports', 'settings'] },
  ].map((group) => ({ ...group, items: navItems.filter((item) => group.ids.includes(item.id)) })).filter((group) => group.items.length);

  const handleModeSwitch = (targetMode) => {
    if (targetMode === 'admin') {
      navigate('/admin/overview');
    } else {
      navigate('/dashboard');
    }
    onCloseMobile?.();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white text-navy-900">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white shadow-sm">
            <Layers className="h-4 w-4 text-teal-300" />
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <p className={cn('truncate text-sm font-semibold', isAdminMode ? 'text-white' : 'text-navy-900')}>
                AI Shop Manager
              </p>
              <p className="truncate text-[11px] font-medium text-indigo-600">
                {isAdminMode ? 'Super Admin Console' : 'Business Workspace'}
              </p>
            </div>
          )}
        </div>

        {/* Desktop collapse toggle */}
        <button
          type="button"
          onClick={() => setSidebarCollapsed((prev) => !prev)}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-indigo-50 hover:text-navy-900"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>

        {/* Mobile close button */}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="inline-flex lg:hidden h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-indigo-50 hover:text-navy-900"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Console Mode Switcher (Business vs Super Admin) */}
      {!sidebarCollapsed && isAdminMode && (
        <div className="border-b border-slate-100 p-3">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeSwitch('business')}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
                !isAdminMode
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:bg-white hover:text-navy-900'
              )}
            >
              <Store className="h-3.5 w-3.5" />
              <span>Business</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('admin')}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
                isAdminMode
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:bg-white hover:text-navy-900'
              )}
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Super Admin</span>
            </button>
          </div>
        </div>
      )}

      {/* Business navigation is grouped by familiar shop tasks; admin navigation remains unchanged. */}
      <nav
        aria-label={isAdminMode ? 'Super Admin Navigation' : 'Business Navigation'}
        className="flex-1 overflow-y-auto scrollbar-thin px-2.5 py-3 space-y-0.5"
      >
        {(isAdminMode ? [{ label: '', items: navItems }] : businessGroups).map((group) => (
          <div key={group.label || 'admin-navigation'} className="mb-3 last:mb-0 space-y-0.5">
            {!isAdminMode && !sidebarCollapsed && <p className="px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{group.label}</p>}
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  onClick={onCloseMobile}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-indigo-100 text-navy-900 shadow-sm'
                        : 'text-slate-600 hover:bg-indigo-50 hover:text-navy-900',
                      sidebarCollapsed && 'justify-center px-2'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isActive
                            ? 'text-indigo-600'
                            : 'text-slate-400 group-hover:text-indigo-600'
                        )}
                      />
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer onboarding shortcut */}
      {isAdminMode && <div className="border-t border-slate-200 p-3">
        <NavLink
          to="/onboarding"
          onClick={onCloseMobile}
          title={sidebarCollapsed ? 'Tenant Onboarding' : undefined}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
              isActive
                ? 'border-indigo-200 bg-indigo-50 text-navy-900'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-navy-900',
              sidebarCollapsed && 'justify-center px-2'
            )
          }
        >
          <Store className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
          {!sidebarCollapsed && <span>Tenant Onboarding</span>}
        </NavLink>
      </div>}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-all duration-200',
          sidebarCollapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile / tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/40"
            onClick={onCloseMobile}
          />
          <aside className="relative z-50 w-64 max-w-[80vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
