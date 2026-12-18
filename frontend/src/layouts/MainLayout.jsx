import { Suspense, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { LoadingState } from '@/components/common/LoadingState';
import { ADMIN_NAVIGATION, BUSINESS_NAVIGATION } from '@/app/navigation';

/**
 * Primary SaaS application shell shared across all modules.
 */
export function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const breadcrumbItems = useMemo(() => {
    const pathname = location.pathname;
    if (pathname === '/onboarding') {
      return [{ label: 'Platform' }, { label: 'Tenant Onboarding' }];
    }

    const isAdmin = pathname.startsWith('/admin');
    const sourceList = isAdmin ? ADMIN_NAVIGATION : BUSINESS_NAVIGATION;
    const matched = sourceList.find((item) => pathname.startsWith(item.path));

    if (!matched) {
      return [{ label: 'Workspace' }];
    }

    return [
      { label: isAdmin ? 'Super Admin' : 'Business Workspace' },
      { label: matched.label },
    ];
  }, [location.pathname]);

  return (
    <div className="flex h-screen overflow-hidden bg-lavender-50">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header onOpenMobileMenu={() => setMobileOpen(true)} />

        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
            <Breadcrumbs items={breadcrumbItems} className="mb-4" />

            <Suspense fallback={<LoadingState label="Loading module..." />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
