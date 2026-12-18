# AI Shop Manager — Request for Quotation (Vendor Brief)

**Requested by:** Aman Sharma  
**Classification:** Confidential / For Vendor Estimation Only  

---

## 01 / Project Brief

**AI Shop Manager**  
A mobile-first business operating system for Indian retailers and service businesses. The owner should be able to run a shop, check exceptions and approve actions from a phone.

### What to quote

| Item | Details |
| :--- | :--- |
| **Product** | One configurable subscription platform with an Android app, responsive web dashboard and platform administration console. Support independent businesses, multiple branches and staff accounts. |
| **Pilot in Ambala** | Use 10–20 shops in Haryana as the planning assumption. Start with general retail, then validate the same product with sweet shops, dairies, salons and liquor retailers. Identify any category-specific gaps. |
| **Required proposal** | Quote the pilot and the complete release separately in INR. Include every module on pages 2–9 in the full price. Break down costs, timelines, dependencies and exclusions using page 6. |
| **Delivery approach** | Show a working product at each milestone. Propose a realistic schedule, team and acceptance tests. Distinguish features ready for live use from prototypes and integrations awaiting approval. |

### Suggested delivery sequence

| Phase | Scope |
| :--- | :--- |
| **A. Shop operations** | Set up secure accounts, billing, stock, ledgers, customer records, basic attendance and owner reporting. Demonstrate an offline sale and recovery. |
| **B. Live pilot** | Add voice, AI planning, staff tasks, approvals, subscriptions, payroll, messaging, reviews and basic campaigns. Deploy to pilot shops and resolve defects. |
| **C. Full release** | Complete Autopilot, forecasting, simulation, growth tools, industry workflows, biometrics, security tests, release and handover. |

### Scope boundary / software only
Record sales and balances only. Exclude merchant payment collection, QR acquiring, wallets, money transfers, withdrawals, banking APIs and automated settlements. Exclude hardware supply and rental. Do not include these items in the price.

---

## 02 / Shop Operations — From billing to daily closing

A sale should update the bill, stock, customer history and reports together. Staff should enter each transaction once, even if the internet connection drops.

### Counter and inventory

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **01** | **Shop setup** | Configure business details, branches, invoice numbering, taxes, staff, opening stock and balances. Import products and customers from CSV with validation and a rejected-row report. |
| **02** | **POS and invoices** | Find items by name, phone camera or supported scanner. Edit quantities, apply authorised discounts, issue GST or non-GST bills and print or share receipts. Record cash, UPI, card, mixed tender or credit as labels only. |
| **03** | **Returns and sync** | Link returns and cancellations to the original bill. Record the reason, approver and stock impact. Queue offline bills locally, show sync status and prevent duplicate invoices or stock changes on retry. |
| **04** | **Stock control** | Track variants, units, cost, selling price, barcode, batch, expiry, wastage, adjustments and branch transfers. Show stock history, low stock, fast and slow sellers, likely shortages and suggested reorder quantities. |
| **05** | **Suppliers** | Maintain vendor contacts, purchase orders, partial goods receipts, purchase returns and supplier invoices. Update quantities on receipt. Track amounts due, due dates, part-settlements recorded manually and reminders. |

### Books and owner reporting

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **06** | **Udhaar ledger** | Track customer credit sales, opening dues, partial repayments recorded by staff, ageing, due dates, statements and consent-based reminders. Keep correction history. |
| **07** | **Day close** | Record expenses, cash in/out, opening float and counted cash. Compare expected and actual cash and flag variances. Show sales by tender, returns, outstanding dues and estimated margins where costs are available. |
| **08** | **Dashboard** | Filter by date and branch. Compare sales, orders, average bill, expenses, inventory, customers, staff, campaigns and open issues. Allow drill-down to source records and export to CSV or PDF. |

### Acceptance test / offline retail sale
Start with 10 units. Sell 3 offline at INR 100 each, with INR 200 cash and INR 100 on credit. Sync twice. Expect one INR 300 bill, 7 units in stock, INR 200 cash movement and INR 100 due.

---

## 03 / People and Platform — Customers, staff and access

Quote one shared product with settings for each shop type. State which features are available on Android, on the web and in the platform administration console.

### Business workflows

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **09** | **Shop categories** | General stores need packs and variants. Sweet shops and dairies need weight or volume pricing, short shelf life and wastage. Salons need service menus, bookings, staff assignment and reminders. Liquor retail needs size variants and stock tracking. Flag sector-specific gaps. |
| **10** | **Customer CRM** | Keep profiles, consent, purchase and service history, preferences, notes and visit frequency. Track enquiries from first contact through purchase, repeat visits or inactivity. Assign follow-ups and surface missed tasks. |
| **11** | **Loyalty** | Support points, offers and shop-specific promotional vouchers or gift codes. Track issue, expiry, redemption and reversals. Prevent duplicate use. Exclude cash-out and transferable stored value. |
| **12** | **Staff and payroll** | Track shifts, attendance, overtime, lateness, leave, advances and deductions. Calculate salary from shop rules, allow human review and generate payslips. Include manual attendance and one supported biometric device integration. Name the model and SDK requirements. |

### Account and subscription controls

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **13** | **Permissions** | Use OTP sign-in. Give owners control over businesses and branches. Allow restricted family, manager, cashier and staff accounts. Configure viewing, editing, exporting, discounts, returns and payroll access separately. |
| **14** | **Platform admin** | Onboard, suspend and reactivate shops. Manage trials, monthly and annual Free, Paid and Pro plans, renewals, expiry, staff limits and feature access. Track subscription status manually without a payment gateway. |
| **15** | **Usage credits** | Set AI quotas per plan. Show remaining credits, consumption, reset dates and warnings. Support admin-issued top-ups with a reason and audit log. At the limit, pause paid AI calls while billing continues. |

### Acceptance test / access control
A cashier assigned to branch A can issue a bill but cannot see payroll or branch B data, even through a direct API request or AI query. A permitted owner can compare both branches.

---

## 04 / AI and Communication — AI Manager and customer care

The owner should be able to ask “Aaj ki sales kitni hui?” and check the underlying bills. Quote Hindi, Hinglish and English support. Identify language limitations and any recurring AI costs.

### AI coordination and controls

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **16** | **Business assistant** | Coordinate eight functions across business analysis, sales, inventory, CRM, finance, HR, marketing and reputation. Use authorised shop data and a shop knowledge base. Show date, branch and source records. Explain missing data instead of inventing results. |
| **17** | **Action centre** | Send daily, weekly and monthly summaries. Prioritise stock risks, falling sales, inactive customers, overdue balances, unusual attendance and complaints. Show evidence, proposed action, assignee, due date and status. |
| **18** | **Approvals** | Automate routine alerts, reports and approved FAQs. Require owner approval for campaigns, discounts, purchase orders and public replies. Keep salary changes, disciplinary decisions and refund decisions human-only. Record actor, approval, time and result. |

### Customer conversations and reputation

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **19** | **Shared inbox** | Connect official WhatsApp Business, Instagram and Facebook channels. Group messages, supported comments and mentions by customer. Assign staff, track unresolved conversations and pause AI when a human takes over. |
| **20** | **Messaging** | Answer FAQs on hours, products, prices, stock and bookings. Capture leads and orders. Share receipts, reminders and updates over approved channels. Include push, SMS and separately metered reminder calls. Respect consent, opt-outs, quiet hours and frequency limits. |
| **21** | **Google reviews** | Monitor Google Business Profile reviews. Alert the owner in-app and via WhatsApp for one- and two-star ratings. Draft a reply, request approval, publish where authorised and open an assigned complaint ticket. |
| **22** | **Recovery** | Track issue, priority, follow-up, resolution and closure. Contact customers privately only with authorised details and consent. Offer neutral review requests to eligible customers regardless of sentiment. Report rating and response trends. |

### Acceptance test / complaint recovery
Simulate a one-star review with no phone number. Show the alert, draft, ticket and approval history. Do not send a private message. Replaying the same event must not create a second ticket.

---

## 05 / Growth and Engineering — Marketing and production readiness

Connect marketing decisions to inventory, customer history and margins. Identify which actions use official APIs, which need third-party approval and which require a manual fallback.

### Growth tools

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **23** | **Campaigns** | Select goal, audience, product, offer, channel, optional budget and schedule. Suggest message variants for birthdays, festivals, repeat orders, cross-selling and 30/60/90-day win-back campaigns. Require approval before sending. |
| **24** | **Stock-aware offers** | Suggest bundles or clearance offers for slow sellers. Enforce minimum margin, available stock, consent and suppression rules at send time. Track planned, active, completed and failed campaigns with retry controls. |
| **25** | **Social media** | Create weekly and monthly calendars, captions, creative briefs, calls to action and short video scripts. Support approval and scheduled publishing to Instagram, Facebook, LinkedIn and X where available. State paid API dependencies. |
| **26** | **Web and search** | Manage shop profiles and local listings. Research keywords, draft SEO articles, edit page metadata and publish approved content to a supported website. Quote the supported CMS. Track search performance and describe an auditable method for AI search mentions. |
| **27** | **Results** | Report reach, clicks, enquiries, conversions, repeat purchases and attributed revenue. Explain attribution limits. Mark unavailable metrics clearly and separate third-party advertising spend. |

### Technical requirements

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **28** | **Data protection** | Isolate each business across storage, APIs, reports and AI retrieval. Encrypt data in transit and at rest. Limit support access and log sensitive actions. Describe consent records, data export, deletion, retention and biometric data handling. |
| **29** | **Reliability** | Provide staging and production environments, automated tests, monitoring, alerts, backups, restore tests and rollback. State uptime, recovery targets, sync conflict rules, integration retry logic and load-test assumptions. |
| **30** | **Integrations** | List providers, account owners, approval lead times and alternatives. Specify compatible scanners, printers and attendance devices. Quote software integration only. Document all recurring licence and API costs. |

### Acceptance test / campaign safeguards
Approve a promotion, then reduce stock below its threshold and opt out one customer. Demonstrate suppression before sending, an audit record and a clear explanation for the shop owner.

---

## 06 / AI Operations — How Autopilot runs a shift

The owner sets limits by branch and task. Every action should have an owner, a deadline and a way to verify the result. Unresolved work carries over to the next shift.

### Operating modes and control

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **31** | **Autopilot** | Manual mode provides information only. Assistant mode prepares drafts for approval. Autopilot executes permitted routine tasks within owner-defined limits. Default to Assistant. Show active rules, affected branches and a preview before enabling a rule. |
| **32** | **Voice manager** | Accept spoken Hindi, Punjabi, Hinglish and English. Provide spoken answers and a readable transcript. Confirm ambiguous names, amounts and quantities. A voice command cannot override an account restriction or replace required approval. |
| **33** | **Business memory** | Keep shop hours, preferred suppliers, reorder rules, margin limits and owner preferences separate by business and branch. Let owners inspect, correct or remove remembered preferences. A chat message cannot change a protected rule. |
| **34** | **Daily planner** | At opening, check attendance, stock, expiry, orders, bookings and unfinished work. Rank tasks by urgency and expected impact. Replan after absences, late deliveries or unexpected demand. Explain changes to the owner. |

### Execution and follow-up

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **35** | **Staff tasks** | Assign tasks by role, location, shift and workload. Set a deadline and completion criteria, remind overdue staff and reassign when authorised. Verify completion against a stock record, delivery confirmation or manager sign-off. |
| **36** | **Emergency alerts** | Configure severity, contacts, quiet-hour exceptions and acknowledgement windows. Escalate unresolved critical issues by push, approved messaging or an authorised call. Limit repeat attempts and log delivery failures. |
| **37** | **Safety controls** | Include a pause switch for one rule, one shop or all automation. Cancel queued actions on pause. Check permissions again before execution. Prevent duplicate actions after retries. Record evidence, outcome and any corrective action. |

### Acceptance test / late delivery
A supplier misses a delivery window. Create one follow-up task and send one pre-approved reminder. If still unresolved, alert the owner. A confirmed receipt closes the task and cancels further reminders.

---

## 07 / AI Decision Support — Stock, purchasing and profit

Make recommendations traceable to the underlying records. Show confidence, missing information and the likely effect of each suggestion before the owner acts.

### Stock and purchasing

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **38** | **Invoice scanner** | Read supplier bills from photos or PDFs. Extract supplier, invoice number, items, units, quantity, tax, discounts and totals. Match products, flag uncertain values and duplicates, and require verification before posting. |
| **39** | **Purchase manager** | Compare supplier rates using consistent units, freight, minimum order, quality history, lead time and delivery reliability. Show expected savings and a fallback vendor. Draft an order within the stock budget for owner approval. |
| **40** | **Demand forecast** | Estimate demand by product, branch and day using past sales, weekends, festivals, promotions, stock-outs and available weather signals. Show a range, the data used and a fallback for a new shop. Compare forecasts with actual sales. |
| **41** | **Waste prevention** | Prioritise batches expiring first. Identify waste from spoilage, damage and excess production. Suggest smaller batches, transfers or approved clearance offers. Track waste by reason, quantity and cost. |

### Margin and loss controls

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **42** | **Pricing manager** | Use unit cost, overhead assumptions, tax treatment and target margin to propose a selling price. Show the current and proposed margin. Respect owner limits and category rules. Require approval before changing prices. |
| **43** | **Profit optimizer** | Explain changes in margin using purchase costs, discounts, waste, staffing and product mix. Rank actions by estimated impact. Compare realised results with estimates and avoid double-counting savings. |
| **44** | **Fraud indicators** | Flag unusual voids, repeated discounts, returns, cash differences and stock mismatches by shift. Link to the original records. Let a manager investigate and mark false alarms. Never treat an anomaly as proof of theft or discipline staff automatically. |

### Acceptance test / purchase invoice
Upload the same invoice twice. Flag the duplicate and a low-confidence quantity. After correction and approval, create only one purchase record. Update stock only for quantities physically received.

---

## 08 / Fulfilment and Strategy — Orders and business planning

Support decisions beyond the counter. Show which figures come from recorded transactions, which come from external sources and which depend on the owner’s assumptions.

### Order management and market signals

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **45** | **Delivery manager** | Capture orders from the counter or inbox. Confirm availability, reserve stock, assign packing and delivery, and show promised times. Track dispatch, proof of delivery, failed attempts, cancellations and returns. Release unused reservations. |
| **46** | **Competitor analysis** | Compare nearby businesses using permitted public sources or owner-provided observations. Show comparable pack sizes, prices, offers, ratings and review themes with source and freshness. Mark missing or stale values and avoid automatic price matching. |
| **47** | **Business health** | Provide a score out of 100 with visible weights for sales, margin, stock, customer retention, service and unresolved tasks. Explain each change and recommend three actions. Withhold the score if there is too little data to support it. |
| **48** | **Business simulator** | Allow owners to edit assumptions and compare a baseline with alternative scenarios. Show break-even points, expected margin and downside risks. Keep simulations separate from live records. Save and compare scenarios without changing prices or stock. |

### Required simulator questions

| Area | Question |
| :--- | :--- |
| **Staffing and growth** | What additional sales would cover one more employee? Would another branch break even after including rent, labour, setup costs and possible lost sales at the existing branch? |
| **Price and volume** | How many additional units must sell after a 10% price cut to maintain gross profit? Show when the reduced price no longer covers unit cost. |
| **Stock and targets** | How long could INR 200,000 of new stock last at current demand? What average daily sales would support INR 100,000 monthly operating profit, given trading days, fixed expenses and contribution margin? |

### Acceptance test / discount simulation
At INR 100 selling price and INR 70 unit cost, 100 units earn INR 3,000 gross profit. A 10% price cut leaves INR 20 per unit. The simulator must show 150 units required, a 50% increase, with no live price change.

---

## 09 / Industry Workflows — One platform, eight shop types

Quote a shared platform with configurable workflows. Break out the incremental cost for each shop type. Include all eight in the full-release total and identify any specialist integrations or restrictions.

### 49 Category-specific operations

| Sub-ID | Shop Type | Requirement |
| :--- | :--- | :--- |
| **49A** | **General retail** | Track packs, units, barcodes, batches and expiry. Compare supplier unit costs and flag stock at risk of expiring before sale. |
| **49B** | **Sweet shops** | Maintain recipes, ingredient costs, expected yield, production batches and shelf life. Forecast festival demand, suggest daily production quantities and reconcile actual yield with wastage. |
| **49C** | **Dairies** | Record milk collections, supplier, litres, fat and SNF readings. Support configurable quality-based costing, daily customer delivery lists, missed deliveries, returns and spoilage. |
| **49D** | **Salons** | Manage staff schedules, bookings, services, cancellations and reminders. Calculate commissions on completed work for manager review. |
| **49E** | **Liquor retail** | Track brands, pack sizes, individual bottle counts and stock variance. Provide configurable restrictions on sales, promotions and delivery. Disable unsupported workflows and identify any required local approvals before rollout. |
| **49F** | **Restaurants** | Track kitchen orders and dispatch. Deduct ingredients once. Report costs per serving, substitutions, cancellations, waste and margins. |
| **49G** | **Clothing stores** | Track style, size, colour, season, exchanges and returns. Flag size gaps and dead stock. Suggest transfers or approved markdowns. |
| **49H** | **Medical stores** | Track batch, expiry, returns and near-expiry alerts. Support configurable prescription checks and authorised staff review. Block restricted actions pending sign-off. Exclude clinical advice and autonomous medicine substitution. |

### 50 Wholesaler network

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **50** | **Referral records** | Match interested shops with approved wholesalers. Track introductions, purchase references, returns and agreed commission rules. Produce a reconciled commission report for review. No funds are moved. |

### Acceptance test / different shop types
Show the same owner switching between a sweet shop and a salon. A production batch should update ingredients only at the sweet shop. A completed appointment should update commission only at the salon.

---

## 10 / Vendor Response — Quotation and handover

Return an itemised commercial and technical proposal in INR. Mark each requirement 01–50, including 49A–H as included, partially included, optional or excluded. Explain every gap and its cost.

### 01 Commercial response / use the same assumptions for every proposal

| Item | Requirement |
| :--- | :--- |
| **Build costs** | List design, Android, web, admin, backend, AI, integrations, testing, deployment and training separately. Give price, effort, weeks and acceptance criteria for A, B and C. Show A+B pilot total, full A+B+C total and applicable taxes. |
| **Monthly costs** | Show total and per-shop costs at 20, 100, 1,000 and 10,000 active shops. Separate hosting, database, backups, monitoring, AI, messaging, OTP, voice, third-party APIs and support. Show fixed fees, unit rates, allowances and overages. |
| **Comparison scenario** | Per shop per month assume 2 users, 3,000 bills, 300 AI questions, 30 AI summaries, 200 WhatsApp messages, 50 SMS, 10 call minutes, 60 voice minutes, 50 invoice scans and 1 GB stored. State assumptions for tokens and message categories. Model higher usage separately. |
| **Terms** | State quote validity, milestone invoices, dependencies, delay handling, cancellation, change request rates and any minimum commitment. Price optional iOS, and deeper accounting integrations separately. |

### 02 Delivery commitments

| Item | Requirement |
| :--- | :--- |
| **Team and evidence** | Provide the proposed architecture, technology stack, team roles, start window, milestone calendar and two relevant examples. Include a demo plan, pilot onboarding, feedback process and production release checklist. |
| **Ownership** | Use client-controlled repositories, cloud, domain, app store and API accounts. Transfer all custom code, designs and IP to the client upon full payment. Disclose third-party licences, reusable components and vendor dependencies. |
| **Release and support** | Include Play Store submission, deployment scripts, schema, API documentation, test results, training, manuals and handover. Quote 90 days of post-launch defect support, an extension to 180 days and annual maintenance. State response and resolution times by severity. |

### Final acceptance
Demonstrate the agreed workflows on Android and web, resolve critical defects, verify a backup restore and provide client access to code and production accounts. List outstanding provider approvals separately.
