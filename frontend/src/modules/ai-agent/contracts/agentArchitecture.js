/**
 * Backend API Contracts, Agent Tool Schemas, Required Database Entities,
 * and Business-Category Capability Matrix for real backend activation.
 */

export const BACKEND_API_CONTRACTS = [
  {
    method: 'POST',
    endpoint: '/api/v1/agent-tasks/dispatch',
    purpose: 'Parse natural-language instruction, check tenant/branch/role permissions, and enqueue agent task(s).',
    requestBody: '{ tenantId, branchId, userId, role, instruction, targetAgentIds?, idempotencyKey }',
    response: '{ taskId, status: "CREATED" | "PLANNING", assignedAgents, steps }',
  },
  {
    method: 'GET',
    endpoint: '/api/v1/agent-tasks',
    purpose: 'List tasks with filters (agentId, branchId, status, dateRange, triggerSource).',
    requestBody: 'Query params',
    response: '{ tasks: AgentTask[] }',
  },
  {
    method: 'POST',
    endpoint: '/api/v1/agent-tasks/:taskId/retry',
    purpose: 'Safely retry a FAILED task using idempotencyKey to prevent duplicate mutations.',
    requestBody: '{ idempotencyKey }',
    response: '{ taskId, status: "RUNNING" }',
  },
  {
    method: 'POST',
    endpoint: '/api/v1/agent-tasks/:taskId/cancel',
    purpose: 'Cancel a PLANNING, RUNNING, or WAITING_FOR_APPROVAL task.',
    requestBody: '{ reason }',
    response: '{ taskId, status: "CANCELLED" }',
  },
  {
    method: 'POST',
    endpoint: '/api/v1/agent-approvals/:approvalId/decision',
    purpose: 'Re-verify RBAC/branch permissions on backend, record decision, and resume task execution if approved.',
    requestBody: '{ decision: "APPROVED" | "REJECTED" | "CLARIFICATION_REQUESTED", editedPayload?, note }',
    response: '{ approvalId, status, executedActionResult }',
  },
  {
    method: 'POST',
    endpoint: '/api/v1/agent-automations',
    purpose: 'Create or toggle scheduled/event-triggered agent automations with deduplication.',
    requestBody: '{ agentId, triggerType, cronOrEvent, branchId, conditions, actions, requiresApproval, enabled }',
    response: '{ automationId, nextRunAt }',
  },
];

export const AGENT_TOOL_SCHEMAS = [
  {
    name: 'get_inventory',
    access: 'READ',
    allowedAgents: ['agent-inventory', 'agent-sales', 'agent-customer', 'agent-marketing'],
    parameters: '{ branchId: string, lowStockOnly?: boolean, category?: string }',
    returns: 'Authorized product stock, min/max levels, supplier, and tracking method.',
  },
  {
    name: 'get_smart_rack_readings',
    access: 'READ',
    allowedAgents: ['agent-inventory', 'agent-finance'],
    parameters: '{ branchId: string, includeOffline?: boolean }',
    returns: 'Latest physical weight, expected stock, variance, and device status.',
  },
  {
    name: 'get_sales_summary',
    access: 'READ',
    allowedAgents: ['agent-sales', 'agent-finance', 'agent-inventory', 'agent-marketing'],
    parameters: '{ branchId: string, dateRange: "today" | "7d" | "30d" }',
    returns: 'Aggregated revenue, top/bottom SKUs, payment split, and basket combos.',
  },
  {
    name: 'get_supplier_list',
    access: 'READ',
    allowedAgents: ['agent-inventory', 'agent-finance'],
    parameters: '{ productId?: string }',
    returns: 'Supplier pricing, lead time days, and outstanding balance.',
  },
  {
    name: 'get_customer_history',
    access: 'READ',
    allowedAgents: ['agent-customer', 'agent-finance', 'agent-marketing'],
    parameters: '{ branchId: string, inactiveDays?: number, hasDuesOnly?: boolean }',
    returns: 'Customer profiles respecting opt-in/WhatsApp consent flags and dues.',
  },
  {
    name: 'get_attendance',
    access: 'READ',
    allowedAgents: ['agent-staff'],
    parameters: '{ branchId: string, date: string }',
    returns: 'Staff check-ins, absences, late arrivals, and open shift tasks.',
  },
  {
    name: 'create_purchase_order_draft',
    access: 'WRITE (Requires Approval)',
    allowedAgents: ['agent-inventory'],
    parameters: '{ supplierId: string, items: Array<{ productId, qty, rate }>, branchId: string }',
    returns: 'Approval request ID + PO draft (commits to Purchases only after owner approval).',
  },
  {
    name: 'create_customer_followup_draft',
    access: 'WRITE (Requires Approval)',
    allowedAgents: ['agent-customer', 'agent-finance'],
    parameters: '{ customerIds: string[], channel: "WhatsApp" | "SMS", messageTemplate: string }',
    returns: 'Approval request ID for consent-verified customer outreach.',
  },
  {
    name: 'create_staff_task',
    access: 'WRITE (Permitted)',
    allowedAgents: ['agent-staff'],
    parameters: '{ staffId: string, title: string, dueTime: string, branchId: string }',
    returns: 'Created operational task ID.',
  },
  {
    name: 'generate_business_report',
    access: 'READ / REPORT',
    allowedAgents: ['agent-inventory', 'agent-sales', 'agent-finance', 'agent-staff'],
    parameters: '{ branchId: string, reportType: string, period: string }',
    returns: 'Structured summary report.',
  },
];

export const REQUIRED_DATABASE_ENTITIES = [
  {
    table: 'ai_agents',
    columns: 'id, tenant_id, agent_key, name, system_prompt, allowed_tools_json, allowed_roles_json, is_enabled, model_id',
  },
  {
    table: 'agent_tasks',
    columns: 'id, tenant_id, branch_id, agent_id, trigger_source, user_instruction, status, idempotency_key, created_by, started_at, completed_at, error_message',
  },
  {
    table: 'agent_task_steps',
    columns: 'id, task_id, step_order, action_type, tool_name, input_json, output_json, status, duration_ms',
  },
  {
    table: 'agent_approvals',
    columns: 'id, task_id, tenant_id, branch_id, agent_id, action_type, payload_json, evidence_summary, financial_impact, status, reviewed_by, reviewed_at, decision_note',
  },
  {
    table: 'agent_automations',
    columns: 'id, tenant_id, branch_id, agent_id, name, trigger_type, schedule_cron, event_name, conditions_json, requires_approval, is_enabled, last_run_at',
  },
  {
    table: 'agent_audit_logs',
    columns: 'id, tenant_id, branch_id, task_id, actor_type, actor_id, event_type, details_json, created_at',
  },
];

export const CATEGORY_AGENT_CAPABILITIES = {
  'General retail': [
    'Stock & Smart Rack reconciliation',
    'Supplier purchase planning & PO drafts',
    'Customer Udhaar dues follow-up',
    'Product sales & combo analysis',
  ],
  Restaurant: [
    'Recipe-based ingredient consumption',
    'Kitchen Smart Rack monitoring',
    'Food wastage & variance analysis',
    'Daily kitchen closing reports',
  ],
  'Sweet shop': [
    'Ingredient & milk/sugar consumption',
    'Festival production planning',
    'Batch & expiry monitoring',
    'Festival demand campaigns',
  ],
  Dairy: [
    'Daily milk inventory & consumption',
    'Spoilage & cold-chain monitoring',
    'Morning supplier purchase planning',
  ],
  'Liquor retail': [
    'Bottle-wise & barcode sales reconciliation',
    'Stock discrepancy monitoring',
    'Compliance-restricted promotional checks',
  ],
  Salon: [
    'Customer rebooking follow-ups',
    'Appointment & staff task management',
    'Consumable product stock monitoring',
  ],
  'Clothing store': [
    'Size & colour availability tracking',
    'Slow-moving stock identification',
    'Replenishment & return monitoring',
  ],
  'Medical store': [
    'Batch & near-expiry monitoring',
    'Replenishment preparation',
    'Dispensing & compliance safeguards',
  ],
};
