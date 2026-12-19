import { createContext, useContext, useMemo, useState } from 'react';
import {
  DATE_RANGE_OPTIONS,
  MOCK_BUSINESSES,
  ROLE_PRESETS,
} from '@/mock-data/workspaceContextData';
import { SmartInventoryProvider } from './SmartInventoryContext';
import { AiAgentProvider } from './AiAgentContext';

const WorkspaceContext = createContext(null);

/**
 * Holds UI-only workspace context (Business, Branch, Date Range, Console Mode, Role Preview).
 */
export function AppProviders({ children }) {
  const [selectedBusinessId, setSelectedBusinessId] = useState(
    MOCK_BUSINESSES[0].id
  );
  const [selectedBranchId, setSelectedBranchId] = useState(
    MOCK_BUSINESSES[0].branches[0].id
  );
  const [dateRange, setDateRange] = useState(DATE_RANGE_OPTIONS[0].value);
  const [activeRole, setActiveRole] = useState(ROLE_PRESETS[0].value);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const selectedBusiness = useMemo(
    () =>
      MOCK_BUSINESSES.find((b) => b.id === selectedBusinessId) ||
      MOCK_BUSINESSES[0],
    [selectedBusinessId]
  );

  const handleBusinessChange = (businessId) => {
    setSelectedBusinessId(businessId);
    const nextBiz = MOCK_BUSINESSES.find((b) => b.id === businessId);
    if (nextBiz?.branches?.length) {
      setSelectedBranchId(nextBiz.branches[0].id);
    }
  };

  const value = useMemo(
    () => ({
      businesses: MOCK_BUSINESSES,
      selectedBusiness,
      selectedBusinessId,
      setSelectedBusinessId: handleBusinessChange,
      branches: selectedBusiness.branches,
      selectedBranchId,
      setSelectedBranchId,
      dateRange,
      setDateRange,
      dateRangeOptions: DATE_RANGE_OPTIONS,
      activeRole,
      setActiveRole,
      rolePresets: ROLE_PRESETS,
      sidebarCollapsed,
      setSidebarCollapsed,
    }),
    [
      selectedBusiness,
      selectedBusinessId,
      selectedBranchId,
      dateRange,
      activeRole,
      sidebarCollapsed,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      <SmartInventoryProvider>
        <AiAgentProvider>{children}</AiAgentProvider>
      </SmartInventoryProvider>
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside AppProviders');
  }
  return ctx;
}
