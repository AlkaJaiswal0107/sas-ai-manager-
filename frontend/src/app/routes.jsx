import { lazy } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { EmptyState } from '@/components/common/EmptyState';
import { ReusableButton } from '@/components/ui/ReusableButton';
import LoginPage from '@/modules/auth/LoginPage';

// Developer 1 — Core Platform, Admin, Onboarding & Operations
const AdminOverviewPage = lazy(() => import('@/modules/admin/AdminOverviewPage'));
const AdminBusinessesPage = lazy(() => import('@/modules/admin/AdminBusinessesPage'));
const AdminSubscriptionsPage = lazy(() => import('@/modules/admin/AdminSubscriptionsPage'));
const AdminAiCreditsPage = lazy(() => import('@/modules/admin/AdminAiCreditsPage'));
const AdminAuditPage = lazy(() => import('@/modules/admin/AdminAuditPage'));
const OnboardingPage = lazy(() => import('@/modules/onboarding/OnboardingPage'));
const DashboardPage = lazy(() => import('@/modules/dashboard/DashboardPage'));
const SalesPage = lazy(() => import('@/modules/sales/SalesPage'));
const InventoryPage = lazy(() => import('@/modules/inventory/InventoryPage'));
const PurchasesPage = lazy(() => import('@/modules/purchases/PurchasesPage'));
const FinancePage = lazy(() => import('@/modules/finance/FinancePage'));
const ReportsPage = lazy(() => import('@/modules/reports/ReportsPage'));
const SettingsPage = lazy(() => import('@/modules/settings/SettingsPage'));

// Developer 2 — CRM, Staff, Orders, Communication, Growth, AI & Categories
const CustomersPage = lazy(() => import('@/modules/customers/CustomersPage'));
const StaffPage = lazy(() => import('@/modules/staff/StaffPage'));
const OrdersPage = lazy(() => import('@/modules/orders/OrdersPage'));
const CommunicationPage = lazy(() => import('@/modules/communication/CommunicationPage'));
const MarketingPage = lazy(() => import('@/modules/marketing/MarketingPage'));
const AiManagerPage = lazy(() => import('@/modules/ai-manager/AiManagerPage'));
const AiAgentPage = lazy(() => import('@/modules/ai-agent/AiAgentPage'));
const CategoriesPage = lazy(() => import('@/modules/categories/CategoriesPage'));

/**
 * Centralized application routing.
 * All routes render inside MainLayout so individual modules never duplicate the shell.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route element={<MainLayout />}>
        {/* Business Workspace Routes */}
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/sales" element={<SalesPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/purchases" element={<PurchasesPage />} />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/finance" element={<FinancePage />} />
        <Route path="/staff" element={<StaffPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/communication" element={<CommunicationPage />} />
        <Route path="/marketing" element={<MarketingPage />} />
        <Route path="/ai-manager" element={<AiManagerPage />} />
        <Route path="/ai-agent" element={<AiAgentPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />

        {/* Tenant Onboarding */}
        <Route path="/onboarding" element={<OnboardingPage />} />

        {/* Super Admin Console Routes */}
        <Route path="/admin" element={<Navigate to="/admin/overview" replace />} />
        <Route path="/admin/overview" element={<AdminOverviewPage />} />
        <Route path="/admin/businesses" element={<AdminBusinessesPage />} />
        <Route path="/admin/subscriptions" element={<AdminSubscriptionsPage />} />
        <Route path="/admin/ai-credits" element={<AdminAiCreditsPage />} />
        <Route path="/admin/audit" element={<AdminAuditPage />} />

        {/* Fallback */}
        <Route
          path="*"
          element={
            <EmptyState
              title="Page Not Found (404)"
              description="The requested route does not exist in AI Shop Manager."
              action={
                <Link to="/dashboard">
                  <ReusableButton size="sm">Back to Dashboard</ReusableButton>
                </Link>
              }
            />
          }
        />
      </Route>
    </Routes>
  );
}
