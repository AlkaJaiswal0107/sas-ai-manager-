# AI Memory — AI Shop Manager

## 1. Project Context
- **Product:** AI Shop Manager — a mobile-first, multi-tenant SaaS business operating system for Indian retailers and service businesses (pilot planning assumption: 10–20 shops in Ambala, Haryana).
- **Current Phase:** Frontend-only web application (`frontend/`) with mock data and local React state. No backend, database, Prisma, or external APIs are connected.
- **Repository Root:** `d:\list  KT\shop manager\` (single Git branch `main`).

## 2. Technology Stack
- **Framework:** React 18 (`react@^18.3.1`, `react-dom@^18.3.1`) + Vite 6 (`vite@^6.0.7`)
- **Language:** JavaScript / JSX (no TypeScript, no Next.js)
- **Styling:** Tailwind CSS 3 (`navy` primary + `teal` accent light theme)
- **Routing:** `react-router-dom@^7.1.1` (centralized in `frontend/src/app/routes.jsx`)
- **Icons & Charts:** `lucide-react`, `recharts`

## 3. Architecture & Folder Structure
- `frontend/src/app/` — `AppProviders.jsx` (workspace context: business, branch, date range, role preview, sidebar collapse), `navigation.js`, `routes.jsx`
- `frontend/src/layouts/` — `MainLayout.jsx`, `Sidebar.jsx` (role-filtered Business nav + Super Admin nav), `Header.jsx` (selectors + Logout)
- `frontend/src/components/` — Reusable UI (`ui/`), common (`common/`), `ReusableTable`, and Recharts barrel (`charts/`)
- `frontend/src/modules/` — Feature modules (`auth`, `admin`, `onboarding`, `dashboard`, `sales`, `inventory`, `purchases`, `finance`, `reports`, `settings`, `customers`, `staff`, `orders`, `communication`, `marketing`, `ai-manager`, `categories`)
- `frontend/src/mock-data/` — Separate mock datasets for every module

## 4. Implemented Modules & Recent Decisions
- **Phases 1–9 Completed:** Foundation & design system, Super Admin & 7-step Onboarding, Business Dashboard & Charts, POS/Inventory/Purchases/Finance/Reports, Customers/Staff/Orders, Communication/Reviews/Marketing, AI Manager, and all 8 Industry Workflows.
- **Auth & Demo Login:** `/login` (`LoginPage.jsx`) supports mock OTP (`123456`) plus one-click **Business Demo** (`/dashboard`) and **Super Admin Demo** (`/admin/overview`) buttons, paired with a **Logout** button in `Header.jsx`.
- **Super Admin KPI Redirects:** Clicking KPI cards on `/admin/overview` navigates directly to `/admin/businesses`, `/admin/businesses?status=Trial`, `/admin/subscriptions`, and `/admin/ai-credits`.

## 5. Two-Developer Ownership Map
- **Developer 1:** `layouts/`, `components/`, `app/`, `admin/`, `onboarding/`, `dashboard/`, `sales/`, `inventory/`, `purchases/`, `finance/`, `reports/`, `settings/`
- **Developer 2:** `customers/`, `staff/`, `orders/`, `communication/`, `marketing/`, `ai-manager/`, `categories/`
