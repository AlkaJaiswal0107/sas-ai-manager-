# Product Requirements Document (PRD) — AI Shop Manager

## 1. Product Vision
AI Shop Manager is a configurable, multi-tenant SaaS business operating system for Indian retailers and service businesses. Owners can monitor operations, check exceptions, and approve actions from a single shared workspace.

## 2. Target Users & Roles
- **Super Admin:** Onboards, suspends, and reactivates businesses; manages Free/Paid/Pro plans, AI credit quotas, and platform audit logs.
- **Owner:** Full access across businesses and branches, approvals, pricing, payroll review, and settings.
- **Manager:** Branch operations, discounts, returns, staff tasks, and inventory controls.
- **Cashier:** Counter POS billing, receipts, and branch-scoped customer records (restricted from payroll and other branches).
- **Staff:** Assigned operational tasks, order packing/delivery, and follow-ups.
- **Restricted Family:** Read-only/limited overview access without sensitive edits or payroll access.

## 3. Supported Shop Categories (One Shared Platform)
1. **General Retail** — Packs, units, barcodes, batches, expiry, and reorder alerts.
2. **Sweet Shop** — Recipes, ingredient costs, production batches, expected vs actual yield, wastage, and festival demand.
3. **Dairy** — Milk supplier collection, litres, fat/SNF quality costing, and daily delivery reconciliation.
4. **Salon** — Service catalogue, bookings, staff assignment, and completed-service-only commission calculation.
5. **Liquor Retail** — Brand & bottle-level stock variance with configurable sales, promotion, and delivery restrictions.
6. **Restaurant** — Menu serving costs, KOT dispatch, and single-deduction ingredient guard.
7. **Clothing Store** — Style, size, colour, season matrix, returns, size gaps, dead stock, and approved markdowns/transfers.
8. **Medical Store** — Batch/expiry alerts, prescription-required flags, and blocked restricted actions pending authorised sign-off.

## 4. Core Functional Modules (RFQ 01–50)
- **Platform & Onboarding:** Super Admin console, manual subscription tracking (Free/Paid/Pro), AI credit quotas & reasoned top-ups, 7-step tenant onboarding with CSV import preview & rejected-row report, and role permission matrix.
- **Shop Operations:** POS billing (Cash, UPI, Card, Credit, Mixed as labels only), bill history & manager-approved returns, inventory & branch transfers, purchase orders & partial goods receipts, customer udhaar ledger, expenses, and daily cash closing reconciliation.
- **People & Fulfilment:** Customer CRM, loyalty points & single-use vouchers, staff shifts, manual attendance, human-reviewed payroll & payslips, task assignment, counter/inbox order fulfilment with stock reservation/release, and wholesaler referral commission reports.
- **AI, Communication & Growth:** Unified mock inbox, message templates, review recovery drafts, stock-aware marketing campaigns, audience segments, AI Business Health Score, demo AI chat assistant, insights, recommendations, smart alerts, illustrative forecasts, and CSV/print reports.

## 5. Scope Boundaries (Software Only)
- Record sales, balances, and operational workflows only.
- **Excluded:** Merchant payment collection, QR acquiring, wallets, money transfers, banking APIs, automated settlements, and hardware supply/rental.
- **Safeguards:** No clinical advice or autonomous medicine substitution; no real alcohol ordering/delivery; no autonomous salary/disciplinary/refund execution without human review.
