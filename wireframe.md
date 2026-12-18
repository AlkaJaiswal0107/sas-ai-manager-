# AI Shop Manager — Web UI Wireframe

One configurable SaaS platform for eight shop categories. Web UI only in this design phase.

---

## 1 / 8 — SaaS business architecture

**Subtitle:** One configurable SaaS platform for eight shop categories. Web UI only in this design phase.

### Architecture Flow
1. **AI Shop Manager — shared platform**  
   Super Admin manages businesses, plans, quotas and feature access.
2. ↓ **Tenant onboarding & access**  
   Shop onboarding → OTP sign-in → assigned business, branch and role → first-time configuration.
3. ↓ **Business Dashboard — one shared workspace**  
   Owner, manager, cashier, staff and family; role and branch permissions control access.
4. ↓ **Business operations — connected records, not separate dashboards**

| Module Group | Scope |
| :--- | :--- |
| **Sales & inventory** | POS / stock / orders |
| **Purchases & finance** | Suppliers / udhaar / expenses |
| **People & customers** | Staff / payroll / CRM / loyalty |
| **Communication** | Inbox / complaints / reviews |
| **Growth & reports** | Marketing / social / analytics |
| **Category operations** | One selected shop workflow |

5. ↓ **Central AI Manager ↔ authorised business records**  
   Analyse → draft → permission and approval check → allowed task / action → result, audit and report. No separate AI or category dashboard.

> **Footer:** RFQ: 01–50 • SaaS overview; actual backend and Android are outside this web wireframe. | Sample layout and fictional data. Web only.

---

## 2 / 8 — Platform access & tenant onboarding

**Subtitle:** Super Admin creates and manages tenants; business users have only assigned access.

### Onboarding Flow
`Onboard shop` → `OTP verification` → `Business / category` → `Branch setup` → `Open workspace`

### Super Admin / Overview

**Sidebar Navigation:**
- Overview (active)
- Businesses
- Subscriptions
- AI Credits
- Audit / Integrations

**KPI Cards:**
- **Businesses:** 20
- **Active trials:** 5
- **Paid / Pro:** 12
- **AI alerts:** 3

**Business and subscription records:**

| Business | Plan | Status | Expiry | Action |
| :--- | :--- | :--- | :--- | :--- |
| Demo Store | Pro | Active | 31 Dec | View / Suspend |
| Demo Salon | Free | Trial | 22 Dec | Manage |

- Onboard / suspend / reactivate • monthly and annual Free, Paid and Pro • trial, renewals, expiry • staff limits, feature access • AI quota, consumption, reset, warnings, reasoned top-up.
- At AI limit, paid AI calls pause; billing continues. Subscription status recorded manually.

### Bottom Panels

| First-time business setup | Access & account controls |
| :--- | :--- |
| Business details, category, branches, tax/invoice numbering; opening stock/balances; CSV product/customer import with rejected-row report. | Owner, manager, cashier, staff, restricted family. Configure branch, view/edit/export, discount, return and payroll permissions. No payment gateway. |

> **Footer:** RFQ: 01, 09, 13–15, 28–30 | Sample layout and fictional data. Web only.

---

## 3 / 8 — Business Dashboard

**Subtitle:** Shared web layout, configurable by business and branch. Avoid duplicate dashboards for every role.

### Workspace Layout

**Sidebar Navigation:**
- Overview (active)
- Sales & billing
- Inventory
- Purchases
- Customers
- Finance
- Staff & payroll
- Orders & delivery
- Messages & reviews
- Marketing
- AI Manager
- Category operations
- Reports
- Settings

**Header Controls:** `Business overview | Business ▼ Branch ▼ Date ▼`

**KPI Cards:**
- **Sales:** ₹25,000
- **Orders:** 85
- **Avg bill:** ₹294
- **Expenses:** ₹3,000
- **Customer dues:** ₹4,200
- **Low stock:** 5
- **Pending tasks:** 3
- **Est. margin:** View

### Open issues and next actions

| Issue | Priority | Source | Action |
| :--- | :--- | :--- | :--- |
| Low milk stock | High | Inventory | Review |
| Late delivery | High | Purchases | Follow up |
| Overdue balance | Normal | Finance | Remind |

### Branch performance / report drill-down

| Branch | Sales | Orders | Expenses |
| :--- | :--- | :--- | :--- |
| Main | ₹15,000 | 50 | ₹1,800 |
| Branch B | ₹10,000 | 35 | ₹1,200 |

- Reports: date/branch filter, sales, orders, inventory, expenses, customer/staff, campaigns and open issues; source drill-down, CSV/PDF export.
- A branch A cashier can bill but cannot view payroll or branch B records, including through AI or direct API.

> **Footer:** RFQ: 08, 13, 17, 27, 47 | Sample layout and fictional data. Web only.

---

## 4 / 8 — Daily shop transaction flow

**Subtitle:** At the counter, record a transaction once. Stock, ledger, customer history and reports update together.

### Transaction Flow
`PO / goods receipt` → `Inventory` → `POS sale / order` → `Stock + CRM + ledger` → `Day close / reports`

### Sales & Billing / POS

**Search product / scan barcode:**

| Product | Stock | Price | Add |
| :--- | :--- | :--- | :--- |
| Sugar 1kg | 10 | ₹100 | + |
| Milk 1L | 5 | ₹55 | + |

- GST / non-GST • authorised discount • return against original bill

**Bill INV-001:**

| Item | Qty | Total |
| :--- | :--- | :--- |
| Sugar | 3 | ₹300 |

- **Cash ₹200 | Credit ₹100**
- Primary action: `Issue bill / print / share • Offline sync`

### Connected Impact Cards

| Purchases & suppliers | Inventory | Sales & offline sync |
| :--- | :--- | :--- |
| Vendor contacts, PO, partial receipts, invoice, returns, dues and due-date reminders. Manual settlements only. | Variants, units, batch, expiry, cost, price, stock history, adjustments, transfer, waste, low stock, fast/slow sellers. | Cash/UPI/card/mixed/credit labels; link cancellations and returns to original bill, reason, approver and stock impact. |

| Stock impact | Finance impact | Daily cash close |
| :--- | :--- | :--- |
| 10 units − 3 sold = 7 remaining. Retry must produce one invoice and one stock change. | ₹300 sale → ₹200 cash + ₹100 due. Record repayment, corrections, ageing, due dates and statements. | Opening float, cash in/out, expenses, expected vs counted cash, tender/returns totals, margin and variance. |

> **Footer:** RFQ: 02–08, 38–41 | Sample layout and fictional data. Web only.

---

## 5 / 8 — Customers, staff & order fulfilment

**Subtitle:** Existing records connect throughout the customer journey. Staff actions remain within role and branch permissions.

### Customer & Order Flow
`Enquiry / profile` → `Purchase / booking` → `Order / service` → `History and loyalty` → `Follow-up`

### Top Panels

| Customer CRM & loyalty | Staff, attendance & payroll |
| :--- | :--- |
| Profiles, contacts, preferences, consent, notes, history and frequency. Lead stage, repeat visits, inactive customers, follow-up owner and due dates. Reward points, shop-specific vouchers/gift codes, issue, expiry, redemption and reversal; no duplicate use or cash-out. | Manual or supported biometric attendance, shifts, overtime, lateness, leave, advances and deductions. Shop salary rules → salary calculation → human review → payslip. Role/branch assignments and task completion verification. |

### Order management wireframe — counter or inbox

| Order | Source | Stock | Assigned to | Promised | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| ORD-01 | WhatsApp | Reserved | Staff A | 5 PM | Packing |
| ORD-02 | Counter | Available | Unassigned | 6 PM | New |

**Fulfilment Flow:**
`Confirm stock` → `Reserve / pack` → `Assign delivery` → `Dispatch / proof` → `Close / return`

### Bottom Panels

| Cancellation and failed delivery | Wholesaler referrals |
| :--- | :--- |
| Track failure, cancellation and returns; release unused stock reservations. | Approved wholesalers, referral and purchase references, returns, agreed commission and reconciled report. No funds are moved. |

> **Footer:** RFQ: 10–13, 20, 35, 45, 50 | Sample layout and fictional data. Web only.

---

## 6 / 8 — Customer communication & growth

**Subtitle:** Official channels serve existing business records; campaign and public reply actions require approval.

### Communication Flow
`Inbox / review` → `Lead / issue` → `Draft / assign` → `Owner approval` → `Send / track`

### Shared Inbox & Review Recovery

| Channel | Customer | Status |
| :--- | :--- | :--- |
| WhatsApp | Customer A | Open |
| Instagram | Lead B | New |
| Facebook | Customer C | Resolved |
| Google review | No contact | 1-star / ticket |

**Conversation / complaint panel:**
- Customer: *Do you have milk?* AI draft: *Yes, in stock.*
- Assign staff • human takeover pauses AI • approved reply • issue priority and closure.
- No private outreach without contact and consent.

### Growth & Messaging Cards

| Messaging & reviews | Marketing campaigns | Social / web & results |
| :--- | :--- | :--- |
| FAQ, leads/orders, receipt/reminder via approved channels; push, SMS, metered calls, quiet hours, opt-outs. Low review alert, draft, approve, publish, assigned ticket. | Goal, audience, product, offer, budget, schedule, channel; birthday/festival/win-back. Margin, stock, consent and suppression rechecked before send; retry and audit. | Calendar, caption, video script, creative, approved publishing. Listings, keywords, SEO articles, metadata, supported CMS. Reach/clicks/leads/conversions/repeat sales, attribution and spend. |

### Campaign / complaint safeguards
Track consent and suppression, avoid duplicate tickets, neutral review requests regardless of sentiment. Monitor rating/response trends and distinguish recorded metrics from missing metrics. All integrations depend on official API approvals; business can use manual fallback.

> **Footer:** RFQ: 19–27, 30 | Sample layout and fictional data. Web only.

---

## 7 / 8 — AI Manager — decision and action flow

**Subtitle:** One AI layer across analysis, sales, inventory, CRM, finance, HR, marketing and reputation.

### AI Flow
`Authorised records` → `Analyse / recommend` → `Draft with evidence` → `Permission / approval` → `Execute / audit`

### Modes: `Assistant (default) | Manual | Autopilot`

**Query & Voice Panel:**
- **Owner:** *Aaj ki sales kitni hui?*
- **AI:** *Main branch sales ₹15,000; evidence: 50 bills. Date/branch/source visible.*
- Voice + transcript: Hindi, Punjabi, Hinglish, English

**Proposed Actions Table:**

| Proposed action | Evidence | Status |
| :--- | :--- | :--- |
| Low-stock reorder | Inventory | Approval |
| Delivery reminder | PO-001 | Assigned |
| Review reply | Review #01 | Approval |

### AI Capabilities

| Planner & control | Stock & purchasing intelligence | Margin & business strategy |
| :--- | :--- | :--- |
| Daily/weekly/monthly summary, opening checks and replanning. Staff role/shift assignment, due date, evidence, escalation and emergency alert. Business memory editable by owner. | Invoice OCR with uncertain values and duplicate check; physical receipt updates stock. Normalised supplier comparison, demand forecast range, expiry and waste prevention. | Pricing approval, realised profit vs estimate; unusual returns/discounts/cash (not proof of theft); competitor evidence, health score with visible weights, simulator baseline vs alternative. |

### Safeguards

| Approval rules and safety | Traceability and limits |
| :--- | :--- |
| Owner approval for campaigns, discounts, purchase orders and public replies. Refund, salary and discipline decisions human-only. Preview rule limits by branch, pause rule/shop/all; cancel queued work. | Voice confirms ambiguity. AI cannot override permissions. Recheck before execution, deduplicate, retain actor/time/result, confidence/missing data. AI credits and quota warning; no invented results; simulations never change live records. |

> **Footer:** RFQ: 15–18, 31–44, 46–48 | Sample layout and fictional data. Web only.

---

## 8 / 8 — Category workflows & shared safeguards

**Subtitle:** Select one category during shop setup. All eight share the same billing, staff, CRM, ledger, AI and report structure.

### Eight Shop Categories

| Category | Workflow Scope |
| :--- | :--- |
| **General retail** | Packs, units, barcode, batches/expiry; supplier unit cost and expiry risk. |
| **Sweet shop** | Recipes, ingredient cost, yield, production batch, shelf life; festival demand and waste. |
| **Dairy** | Milk supplier collection, litres, fat/SNF, quality costing, daily delivery, missed/returned/spoiled. |
| **Salon** | Schedules, appointment, services, cancellation/reminder, staff assignment and commission review. |
| **Liquor retail** | Brand, pack size, bottle variance; configured sales/promotion/delivery restrictions and approvals. |
| **Restaurant** | Kitchen orders and dispatch; ingredients deducted once, serving cost, substitution, waste and margin. |
| **Clothing stores** | Style, size, colour, season, exchanges, returns, size gaps, transfer or approved markdown. |
| **Medical stores** | Batch/expiry, returns, near-expiry alerts, prescription checks and authorised sign-off; no clinical advice. |

### Boundaries & Scope

| Shared technical boundaries (not extra UI) | Integrations & release scope |
| :--- | :--- |
| Business isolation across storage/API/report/AI; encryption, support access, consent/export/delete/retention, biometric handling. Staging/production, monitoring, tests, backup/restore, rollback, offline and retry rules. | Official providers with approvals, device compatibility, licence/API costs. Web UI now; Android and backend implementation later. No merchant payment collection, bank, wallet, transfer, settlement or hardware supply. |

> **Footer:** RFQ: 09, 28–30, 49A–H • Source: original AI Shop Manager RFQ, pages 1–10. | Sample layout and fictional data. Web only.
