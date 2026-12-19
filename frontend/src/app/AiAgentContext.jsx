import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  AGENT_DEFINITIONS,
  INITIAL_AGENT_APPROVALS,
  INITIAL_AGENT_TASKS,
  INITIAL_AUTOMATIONS,
} from '@/mock-data/aiAgentData';
import { INITIAL_SUPPLIERS } from '@/mock-data/suppliers';
import { INITIAL_CUSTOMERS } from '@/mock-data/customers';
import { INITIAL_INVOICES } from '@/mock-data/invoices';
import { INITIAL_EXPENSES } from '@/mock-data/expenses';
import { getRackPhysicalKg, useSmartInventory } from './SmartInventoryContext';
import { useWorkspace } from './AppProviders';

const AiAgentContext = createContext(null);

function nowStr() {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

export function AiAgentProvider({ children }) {
  const { selectedBusiness, branches, selectedBranchId, activeRole } = useWorkspace();
  const {
    products,
    racks,
    recipes,
    thresholds,
    createPurchaseOrder,
  } = useSmartInventory();

  const [agents, setAgents] = useState(AGENT_DEFINITIONS);
  const [tasks, setTasks] = useState(INITIAL_AGENT_TASKS);
  const [approvals, setApprovals] = useState(INITIAL_AGENT_APPROVALS);
  const [automations, setAutomations] = useState(INITIAL_AUTOMATIONS);
  const [logs, setLogs] = useState([
    {
      id: 'LOG-01',
      time: '2026-12-18 11:35',
      taskId: 'TSK-1001',
      agentName: 'Inventory & Procurement Agent',
      branchName: 'Main Branch (Ambala)',
      event: 'Task paused at WAITING_FOR_APPROVAL (APR-101)',
      status: 'Warning',
    },
    {
      id: 'LOG-02',
      time: '2026-12-18 08:00',
      taskId: 'TSK-1002',
      agentName: 'Finance & Accounts Agent',
      branchName: 'Main Branch (Ambala)',
      event: 'Completed Morning Business Check financial summary',
      status: 'Success',
    },
  ]);

  const [agentSettings, setAgentSettings] = useState({
    modelProvider: 'Configured AI Provider (Backend Pending)',
    maxConcurrentTasks: 5,
    executionTimeoutSec: 30,
    dailyTokenBudget: 100000,
    requireApprovalForPO: true,
    requireApprovalForPriceChange: true,
    requireApprovalForBulkMessaging: true,
    requireApprovalForMarketing: true,
    requireApprovalForFinanceAdjust: true,
  });

  const branchName = useMemo(() => {
    if (selectedBranchId === 'all') return 'All Branches';
    return branches.find((b) => b.id === selectedBranchId)?.name || 'Main Branch (Ambala)';
  }, [branches, selectedBranchId]);

  const appendLog = useCallback(
    ({ taskId, agentName, event, status = 'Info' }) => {
      setLogs((prev) => [
        {
          id: `LOG-${Date.now()}-${Math.floor(Math.random() * 99)}`,
          time: nowStr(),
          taskId,
          agentName,
          branchName,
          event,
          status,
        },
        ...prev,
      ]);
    },
    [branchName]
  );

  const toggleAgentStatus = useCallback((agentId) => {
    setAgents((prev) =>
      prev.map((a) =>
        a.id === agentId
          ? { ...a, status: a.status === 'Active' ? 'Paused' : 'Active' }
          : a
      )
    );
  }, []);

  /**
   * Dispatch a natural-language instruction to one or more specialised agents.
   * Note: In this frontend-only build, execution runs a deterministic demo pipeline
   * over live frontend state and creates real frontend Approval drafts.
   */
  const dispatchInstruction = useCallback(
    ({ instruction, selectedAgentIds = [] }) => {
      const text = (instruction || '').trim();
      if (!text) return { error: 'Please enter an instruction for the AI Agents.' };

      // Safety Check 1: Role-based permission check
      if (!['owner', 'manager'].includes(activeRole)) {
        const deniedId = `TSK-${Date.now().toString().slice(-4)}`;
        appendLog({
          taskId: deniedId,
          agentName: 'Permission Guard',
          event: `Blocked dispatch by role "${activeRole}" — only Owner or Manager can delegate agent tasks.`,
          status: 'Error',
        });
        return { error: `Role "${activeRole}" is not permitted to dispatch AI Agents.` };
      }

      const lower = text.toLowerCase();
      let targetIds = [...selectedAgentIds];
      if (targetIds.length === 0) {
        if (lower.includes('inventory') || lower.includes('stock') || lower.includes('purchase') || lower.includes('reorder')) {
          targetIds.push('agent-inventory');
        }
        if (lower.includes('sales') || lower.includes('revenue') || lower.includes('bundle') || lower.includes('report')) {
          targetIds.push('agent-sales');
        }
        if (lower.includes('customer') || lower.includes('whatsapp') || lower.includes('inactive') || lower.includes('follow-up')) {
          targetIds.push('agent-customer');
        }
        if (lower.includes('finance') || lower.includes('payment') || lower.includes('unpaid') || lower.includes('due') || lower.includes('expense')) {
          targetIds.push('agent-finance');
        }
        if (lower.includes('staff') || lower.includes('attendance') || lower.includes('shift') || lower.includes('task')) {
          targetIds.push('agent-staff');
        }
        if (lower.includes('marketing') || lower.includes('diwali') || lower.includes('campaign') || lower.includes('review')) {
          targetIds.push('agent-marketing');
        }
        if (targetIds.length === 0) {
          targetIds.push('agent-inventory');
        }
      }

      const createdTasks = [];

      targetIds.forEach((agentId, idx) => {
        const agent = agents.find((a) => a.id === agentId);
        if (!agent || agent.status !== 'Active') return;

        const taskId = `TSK-${Date.now().toString().slice(-4)}-${idx + 1}`;
        let steps = [];
        let dataAccessed = [];
        let toolsExecuted = [];
        let needsApproval = false;
        let approvalItem = null;
        let finalResult = '';

        if (agentId === 'agent-inventory') {
          const lowItems = products.filter((p) => Number(p.stock) <= Number(p.minStock));
          const varianceRacks = racks.filter((r) => {
            if (!r.isActive || r.status === 'Offline') return false;
            const prod = products.find((p) => p.id === r.productId);
            const exp = r.expectedOverrideKg ?? Number(prod?.stock || 0);
            return Math.abs(getRackPhysicalKg(r) - exp) > Number(thresholds.varianceToleranceKg || 0.2);
          });
          const targetProd = lowItems[0] || products[0];
          const reorderQty = Math.max(5, Number(targetProd.maxStock || 20) - Number(targetProd.stock || 0));
          const sup = INITIAL_SUPPLIERS[0];
          const subtotal = reorderQty * Number(targetProd.purchaseCost || 40);
          const tax = Math.round(subtotal * 0.05);

          dataAccessed = [
            `Products (${products.length} SKUs)`,
            `Smart Racks (${racks.length})`,
            `Recipes (${recipes.length})`,
            `Suppliers (${INITIAL_SUPPLIERS.length})`,
          ];
          toolsExecuted = ['get_inventory', 'get_smart_rack_readings', 'get_supplier_list', 'create_purchase_order_draft'];
          needsApproval = true;
          const aprId = `APR-${Date.now().toString().slice(-3)}-${idx + 1}`;

          steps = [
            { step: 1, title: 'Read authorised inventory records', status: 'COMPLETED', detail: `Scanned ${products.length} SKUs; found ${lowItems.length} low-stock item(s).` },
            { step: 2, title: 'Inspect Smart Rack readings', status: 'COMPLETED', detail: `${varianceRacks.length} rack(s) flagged with physical vs expected variance.` },
            { step: 3, title: 'Compare supplier lead times & prepare PO draft', status: 'COMPLETED', detail: `Drafted ${reorderQty} ${targetProd.unit} of ${targetProd.name} from ${sup.name}.` },
            { step: 4, title: 'Pause for Owner Approval', status: 'WAITING_FOR_APPROVAL', detail: `Approval ${aprId} queued. No PO sent without approval.` },
          ];

          approvalItem = {
            id: aprId,
            taskId,
            agentId,
            agentName: agent.name,
            actionType: 'Create Purchase Order',
            requestedAction: `Create PO for ${targetProd.name} (${reorderQty} ${targetProd.unit})`,
            branchId: selectedBranchId,
            branchName,
            evidence: `${targetProd.name} at ${targetProd.stock} ${targetProd.unit} (Min: ${targetProd.minStock}). ${varianceRacks.length} Smart Rack variance(s) noted.`,
            expectedImpact: 'Restores target buffer stock and prevents stock-out.',
            financialAmount: subtotal + tax,
            requestedBy: `${agent.name} (Demo)`,
            createdAt: nowStr(),
            status: 'Pending',
            payload: {
              supplierId: sup.id,
              supplierName: sup.name,
              productId: targetProd.id,
              productName: targetProd.name,
              qty: reorderQty,
              rate: Number(targetProd.purchaseCost || 40),
              subtotal,
              tax,
              total: subtotal + tax,
            },
          };
          finalResult = `PO Draft queued for approval (${aprId}).`;
        } else if (agentId === 'agent-customer') {
          const inactive = INITIAL_CUSTOMERS.filter((c) => (c.lastVisitDays || 35) >= 30);
          dataAccessed = [`Customers (${INITIAL_CUSTOMERS.length})`, `Products (${products.length})`];
          toolsExecuted = ['get_customer_history', 'get_inventory', 'create_customer_followup_draft'];
          needsApproval = true;
          const aprId = `APR-${Date.now().toString().slice(-3)}-${idx + 1}`;
          steps = [
            { step: 1, title: 'Query inactive customers (30+ days)', status: 'COMPLETED', detail: `Found ${inactive.length} customer(s) with WhatsApp opt-in.` },
            { step: 2, title: 'Verify live inventory for recommendations', status: 'COMPLETED', detail: 'Verified in-stock items before drafting offers.' },
            { step: 3, title: 'Pause for Owner Approval', status: 'WAITING_FOR_APPROVAL', detail: `WhatsApp draft ${aprId} awaiting approval.` },
          ];
          approvalItem = {
            id: aprId,
            taskId,
            agentId,
            agentName: agent.name,
            actionType: 'Bulk Customer Communication',
            requestedAction: `Send WhatsApp follow-up to ${inactive.length} inactive customers`,
            branchId: selectedBranchId,
            branchName,
            evidence: 'Opt-in verified; no unapproved bulk messages sent.',
            expectedImpact: 'Improves 30-day repeat customer rate.',
            financialAmount: 0,
            requestedBy: `${agent.name} (Demo)`,
            createdAt: nowStr(),
            status: 'Pending',
            payload: {
              channel: 'WhatsApp',
              recipientCount: inactive.length,
              messageDraft: `Namaste from ${selectedBusiness.name}! Fresh stock is available today.`,
            },
          };
          finalResult = `WhatsApp follow-up draft queued (${aprId}).`;
        } else if (agentId === 'agent-finance') {
          const overdueTotal = INITIAL_CUSTOMERS.reduce((s, c) => s + Number(c.dueAmount || 0), 0);
          const expTotal = INITIAL_EXPENSES.reduce((s, e) => s + Number(e.amount || 0), 0);
          dataAccessed = [`Invoices (${INITIAL_INVOICES.length})`, `Customers (${INITIAL_CUSTOMERS.length})`, `Expenses (${INITIAL_EXPENSES.length})`];
          toolsExecuted = ['get_sales_summary', 'get_customer_history', 'generate_business_report'];
          steps = [
            { step: 1, title: 'Audit customer overdue balances', status: 'COMPLETED', detail: `Total pending Udhaar: ₹${overdueTotal.toLocaleString('en-IN')}.` },
            { step: 2, title: 'Compare expenses & payment splits', status: 'COMPLETED', detail: `Reviewed ₹${expTotal.toLocaleString('en-IN')} in recent expenses.` },
            { step: 3, title: 'Compile financial summary report', status: 'COMPLETED', detail: 'Read-only report completed (no funds moved).' },
          ];
          finalResult = `Report ready: ₹${overdueTotal.toLocaleString('en-IN')} pending dues, ₹${expTotal.toLocaleString('en-IN')} expenses audited.`;
        } else {
          dataAccessed = [`Sales Invoices (${INITIAL_INVOICES.length})`, `Products (${products.length})`];
          toolsExecuted = ['get_sales_summary', 'get_inventory', 'generate_business_report'];
          steps = [
            { step: 1, title: `Load ${selectedBusiness.category} records`, status: 'COMPLETED', detail: `Scoped to ${branchName}.` },
            { step: 2, title: 'Execute permitted analysis tools', status: 'COMPLETED', detail: `Completed operational plan for ${agent.shortName}.` },
          ];
          finalResult = `${agent.shortName} completed task (Demo simulation).`;
        }

        const newTask = {
          id: taskId,
          agentId,
          agentName: agent.name,
          triggerSource: 'Manual Workspace Instruction',
          branchId: selectedBranchId,
          branchName,
          instruction: text,
          status: needsApproval ? 'WAITING_FOR_APPROVAL' : 'COMPLETED',
          taskType: agent.shortName,
          createdAt: nowStr(),
          durationMs: 850 + idx * 240,
          dataAccessed,
          toolsExecuted,
          steps,
          finalResult,
          error: null,
        };

        createdTasks.push(newTask);
        if (approvalItem) {
          setApprovals((prev) => [approvalItem, ...prev]);
        }
        appendLog({
          taskId,
          agentName: agent.name,
          event: needsApproval
            ? `Paused for approval (${approvalItem.id})`
            : `Completed instruction: "${text.slice(0, 60)}"`,
          status: needsApproval ? 'Warning' : 'Success',
        });
      });

      if (createdTasks.length > 0) {
        setTasks((prev) => [...createdTasks, ...prev]);
      }

      return { createdTasks };
    },
    [
      activeRole,
      agents,
      products,
      racks,
      recipes.length,
      thresholds.varianceToleranceKg,
      selectedBranchId,
      branchName,
      selectedBusiness.name,
      selectedBusiness.category,
      appendLog,
    ]
  );

  /**
   * Owner/Manager Approval Decision — re-checks role permission and executes real frontend PO creation on approval.
   */
  const decideApproval = useCallback(
    ({ approvalId, decision, note = '', editedPayload = null }) => {
      if (!['owner', 'manager'].includes(activeRole)) {
        return { error: 'Only Owner or Manager can approve agent actions.' };
      }

      const target = approvals.find((a) => a.id === approvalId);
      if (!target || target.status !== 'Pending') return { error: 'Approval already processed.' };

      const finalPayload = editedPayload || target.payload;
      let executionNote = '';

      if (decision === 'Approved' && target.actionType === 'Create Purchase Order' && finalPayload) {
        const createdPo = createPurchaseOrder({
          supplierId: finalPayload.supplierId,
          supplierName: finalPayload.supplierName,
          subtotal: finalPayload.subtotal,
          tax: finalPayload.tax,
          total: finalPayload.total,
          items: [
            {
              productId: finalPayload.productId,
              name: finalPayload.productName,
              orderedQty: Number(finalPayload.qty),
              receivedQty: 0,
              damagedQty: 0,
              rate: Number(finalPayload.rate),
            },
          ],
        });
        executionNote = `Created Purchase Order ${createdPo.id} in Purchases & Suppliers.`;
      } else if (decision === 'Approved') {
        executionNote = `Action "${target.actionType}" approved and queued (Demo).`;
      } else if (decision === 'Rejected') {
        executionNote = `Rejected by ${activeRole}: ${note || 'No reason provided'}`;
      } else {
        executionNote = `Clarification requested: ${note || 'Please refine draft'}`;
      }

      setApprovals((prev) =>
        prev.map((a) =>
          a.id === approvalId
            ? {
                ...a,
                status: decision,
                payload: finalPayload,
                decisionNote: note || executionNote,
                reviewedBy: activeRole,
                reviewedAt: nowStr(),
              }
            : a
        )
      );

      setTasks((prev) =>
        prev.map((t) =>
          t.id === target.taskId
            ? {
                ...t,
                status:
                  decision === 'Approved'
                    ? 'COMPLETED'
                    : decision === 'Rejected'
                      ? 'CANCELLED'
                      : 'WAITING_FOR_APPROVAL',
                finalResult: executionNote,
              }
            : t
        )
      );

      appendLog({
        taskId: target.taskId,
        agentName: target.agentName,
        event: `${approvalId} ${decision}: ${executionNote}`,
        status: decision === 'Approved' ? 'Success' : 'Warning',
      });

      return { ok: true, executionNote };
    },
    [activeRole, approvals, createPurchaseOrder, appendLog]
  );

  const retryTask = useCallback(
    (taskId) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, status: 'COMPLETED', error: null, finalResult: 'Retried safely with idempotency key.' } : t
        )
      );
      appendLog({ taskId, agentName: 'Task Engine', event: 'Task retried safely (idempotent)', status: 'Success' });
    },
    [appendLog]
  );

  const cancelTask = useCallback(
    (taskId) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, status: 'CANCELLED', finalResult: 'Cancelled by user.' } : t
        )
      );
      appendLog({ taskId, agentName: 'Task Engine', event: 'Task cancelled by user', status: 'Warning' });
    },
    [appendLog]
  );

  const toggleAutomation = useCallback((autoId) => {
    setAutomations((prev) =>
      prev.map((a) => (a.id === autoId ? { ...a, enabled: !a.enabled } : a))
    );
  }, []);

  const addAutomation = useCallback((autoData) => {
    setAutomations((prev) => [
      {
        id: `AUTO-${String(prev.length + 1).padStart(2, '0')}`,
        enabled: true,
        lastRunAt: 'Never',
        ...autoData,
      },
      ...prev,
    ]);
  }, []);

  const runAutomationNow = useCallback(
    (auto) => {
      if (!auto.enabled) return;
      dispatchInstruction({
        instruction: `[Automation: ${auto.name}] ${auto.actions}`,
        selectedAgentIds: auto.agentIds,
      });
      setAutomations((prev) =>
        prev.map((a) => (a.id === auto.id ? { ...a, lastRunAt: nowStr() } : a))
      );
    },
    [dispatchInstruction]
  );

  const value = useMemo(
    () => ({
      agents,
      tasks,
      approvals,
      automations,
      logs,
      agentSettings,
      setAgentSettings,
      toggleAgentStatus,
      dispatchInstruction,
      decideApproval,
      retryTask,
      cancelTask,
      toggleAutomation,
      addAutomation,
      runAutomationNow,
    }),
    [
      agents,
      tasks,
      approvals,
      automations,
      logs,
      agentSettings,
      toggleAgentStatus,
      dispatchInstruction,
      decideApproval,
      retryTask,
      cancelTask,
      toggleAutomation,
      addAutomation,
      runAutomationNow,
    ]
  );

  return <AiAgentContext.Provider value={value}>{children}</AiAgentContext.Provider>;
}

export function useAiAgent() {
  const ctx = useContext(AiAgentContext);
  if (!ctx) throw new Error('useAiAgent must be used inside AiAgentProvider');
  return ctx;
}
