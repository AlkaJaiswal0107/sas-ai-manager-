# Project Rules & Engineering Guidelines — AI Shop Manager

## 1. Frontend-Only Boundaries
- This repository currently implements the **frontend web application only** inside `frontend/`.
- **Do not** create a backend server, database schemas, migrations, Prisma models, or REST/GraphQL API endpoints unless explicitly requested.
- **Do not** integrate real AI/LLM providers, SMS/OTP gateways, payment gateways, WhatsApp/Meta/Google APIs, or biometric/POS hardware drivers.
- All data and workflows must use structured mock data (`frontend/src/mock-data/`) and local React state.

## 2. Technology Stack Rules
- Use **React 18 + Vite + JavaScript/JSX + Tailwind CSS + React Router + Lucide React + Recharts**.
- **Do not** introduce TypeScript or Next.js.
- Keep `node_modules/`, `dist/`, and `.vite/` excluded via root `.gitignore`.

## 3. UI & Design System Rules
- Maintain the light enterprise SaaS theme (`navy` primary, `teal` accent, clean white cards, subtle borders).
- Reuse `MainLayout`, `Sidebar`, `Header`, and shared components in `frontend/src/components/` rather than duplicating shells or tables.
- Do not create separate dashboards for each of the 8 shop categories; use the shared workspace and `CategoriesPage`.
- Every interactive control must perform a meaningful frontend state update or clearly indicate a future integration placeholder.

## 4. Module Ownership & Git Rules
- Preserve the single `main` branch workflow unless feature branches are explicitly requested.
- Keep Developer 1 (`admin`, `onboarding`, `dashboard`, `sales`, `inventory`, `purchases`, `finance`, `reports`, `settings`, `layouts`, `components`) and Developer 2 (`customers`, `staff`, `orders`, `communication`, `marketing`, `ai-manager`, `categories`) modules cleanly separated.
- Always run `npm run build` inside `frontend/` after code changes to verify zero build or import errors.

## 5. Domain Safety Rules
- Payment modes (`Cash`, `UPI`, `Card`, `Credit`, `Mixed`) are recording labels only.
- Payroll is a human-review/payslip-preview workflow only.
- Medical workflows must never provide clinical advice or autonomous medicine substitution.
- Restaurant KOT and Sweet Shop production batches must prevent duplicate ingredient deductions.
- Salon commissions must calculate only on `Completed` appointments.
