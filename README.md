<div align="center">
  <img src="./frontend/public/assets/images/brand/logo.svg" alt="Licentra Logo" width="260" />

  <h1>Licentra — Driving &amp; Vehicle License Department (DVLD) Digital Platform</h1>

  <p>
    A full-stack digital government licensing platform for Egyptian driving license services — uniting citizen self-service applications, supporting document verification, sequential driving examinations, EGP fee &amp; receipt management, and RBAC-protected staff operations.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=000" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=fff" alt="Vite 6" />
    <img src="https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=fff" alt="Bootstrap 5" />
    <img src="https://img.shields.io/badge/Node.js-20+-339933?logo=nodedotjs&logoColor=fff" alt="Node.js 20+" />
    <img src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=fff" alt="Express 4" />
    <img src="https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?logo=mongodb&logoColor=fff" alt="MongoDB & Mongoose 8" />
  </p>

  <p>
    <strong>Designed &amp; Developed by <a href="https://github.com/nouramaherelamin">Noura Maher</a></strong>
    &nbsp;&middot;&nbsp;
    <a href="https://github.com/nouramaherelamin">GitHub</a>
    &nbsp;&middot;&nbsp;
    <a href="https://www.linkedin.com/in/nouramaherelamin/">LinkedIn</a>
  </p>
</div>

---

## Overview

**Licentra** is a production-structured full-stack web application modeled after the Egyptian Driving &amp; Vehicle License Department (DVLD). It serves three distinct audiences through one cohesive architecture:

1. **Public Website** — Discover official services, compare all 7 Egyptian license classes, calculate authoritative EGP fees, review sequential examination requirements, and read official announcements.
2. **Citizen Portal** — Register with Egyptian 14-digit National ID parsing, run live eligibility checks, upload and manage required supporting documents, submit applications, settle official EGP fees (local-dev simulated gateway), book/reschedule examination slots, inspect licenses, and print receipts.
3. **Staff &amp; Admin Operations Portal** — Role-based dashboard (`RBAC`) for reviewing citizen applications and supporting documents, grading Vision/Written/Practical tests, creating examination slots, recording counter cash payments, issuing refunds, viewing issued licenses, and inspecting immutable audit logs.

---

## Screenshots

### Public Home Page (Desktop 1440px)
![Licentra Home Page](./docs/screenshots/home-desktop.png)

### Citizen Application Wizard — Supporting Documents &amp; Auto-Attachment
![Supporting Documents Step](./docs/screenshots/apply-documents.png)

### Citizen Payments &amp; Official Receipts
![Citizen Payments](./docs/screenshots/citizen-payments.png)

### Admin Operations — Live Payment Ledger &amp; Analytics
![Admin Payments Operations](./docs/screenshots/admin-payments.png)

---

## Core Features

### Citizen &amp; Public Experience
- **7 Official Licensing Services**: First-Time Local License, License Renewal, Lost Replacement, Damaged Replacement, Detained License Release, International Driving Permit (IDP), and Test Retake.
- **Interactive Official EGP Fee Estimator**: Computes live server-configured application fees, class issuance fees, minimum age, validity, and required documents.
- **5-Step Guided Application Wizard**: Service &amp; license class selection → Live server eligibility check → Per-requirement supporting document upload (auto-matching valid existing documents, JPG/PNG/PDF validation, replace/remove/delete pending files) → Review &amp; Submit → Authoritative EGP payment.
- **Test Appointments &amp; Licenses**: Self-bookable examination slot browser filtered by test type (`Vision`, `Written`, `Practical`), reschedule/cancel controls, digital license card display, and detention tracking.
- **Payments &amp; Printable Receipts**: Itemized EGP fee breakdowns, payment history search &amp; status filters, failure recovery, duplicate payment prevention, and printable official receipts.

### Staff &amp; Admin Portal (RBAC)
- **Granular Role-Based Access Control**: Dual-audience JWT authentication (`citizen` vs `staff`) with HTTP-only refresh token cookies, CSRF header protection (`X-Requested-With: dvld-web`), and permission-gated UI &amp; API routes.
- **Application &amp; Document Review Drawer**: Inspect submitted citizen applications, accept/reject pending documents, and approve or reject applications with mandatory reasons.
- **Operations Center**: Test grading queue, examination slot creation, issued licenses registry, counter cash payment collection (`payments.collect_cash`), RBAC-authorized refunds (`payments.refund`), staff user directory, and searchable audit logs.

---

## System Architecture

```mermaid
flowchart TB
    Public["Public Visitor\n(Services · Classes · Fee Estimator · News)"]
    Citizen["Citizen Portal\n(Wizard · Documents · Appointments · Payments)"]
    Staff["Staff / Admin Portal\n(Review · Grading · Cash · Refunds · Audit)"]

    subgraph Frontend["Frontend SPA (React 19 + React Router 7 + Vite 6 + Bootstrap 5)"]
        Layouts["PublicLayout · UserLayout · AdminLayout\n(Route-Level Code Splitting + Shared CopyrightNotice)"]
        Services["API Client (Memory JWT + Auto-Refresh + CSRF)\npublicService · citizenService · adminService · authService"]
    end

    subgraph Backend["Backend Modular Monolith (Node.js 20+ · Express 4 · /api/v1)"]
        MW["Helmet · CORS · Rate Limiters · Zod Validation · Auth & RBAC · Idempotency"]
        Modules["Auth · People · Applications · Documents · Payments · Testing · Licensing · News · Notifications · Audit · Dashboard"]
        Cron["Background Jobs (node-cron)\nHold Expiry · Unpaid Expiry · Reminders · Reconciliation"]
    end

    DB[("MongoDB\n(Mongoose 8 · Standalone Fallback & Replica Set ACID)")]
    Files[("File Storage\n(Multer + Magic-Byte Check + Sharp)")]

    Public --> Layouts
    Citizen --> Layouts
    Staff --> Layouts
    Layouts --> Services
    Services -->|REST JSON + Refresh Cookies| MW
    MW --> Modules
    Modules --> DB
    Modules --> Files
    Cron --> DB
```

---

## Folder Structure

```text
DVLD/
├── frontend/                  # React 19 + Vite 6 SPA (ES Modules & JSX)
│   ├── public/assets/         # Brand logos, vehicle class illustrations, icons, photography
│   ├── src/
│   │   ├── components/        # Common UI (CopyrightNotice, Reveal, Skeletons, Toast) & layout chrome
│   │   ├── context/           # AuthContext & ThemeContext (Light / Dark)
│   │   ├── hooks/             # useAuth, useTheme
│   │   ├── layouts/           # PublicLayout, UserLayout, AdminLayout
│   │   ├── pages/             # public/, auth/, user/, admin/
│   │   ├── services/          # apiClient, authService, publicService, citizenService, adminService
│   │   ├── styles/            # licentra.css, overrides.css, premium.css, motion.css, homeReference.css
│   │   └── utils/             # Formatters (EGP piasters, dates, statuses) & Egyptian NID validators
│   └── tests/                 # Frontend unit tests (Vitest)
├── backend/                   # Node.js 20+ + Express + Mongoose REST API
│   ├── src/
│   │   ├── config/            # Environment validation, CORS, DB, logger, frozen domain constants
│   │   ├── jobs/              # Scheduled maintenance jobs (node-cron)
│   │   ├── modules/           # auth, people, applications, documents, payments, testing, licensing, news, audit, dashboard
│   │   ├── seeds/             # Idempotent seeders (reference catalogs, roles, admin, demo accounts)
│   │   └── shared/            # Middleware, error codes, storage, transaction helper
│   └── tests/                 # Backend unit & integration tests (Vitest + Supertest)
├── docs/                      # Architecture, SRS, OpenAPI spec, ERD, Workflows, Attribution & Screenshots
├── .editorconfig
├── .gitignore
└── README.md
```

---

## Local Installation &amp; Setup

### Prerequisites
- **Node.js `>= 20.0.0`** and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/dvld`) or **MongoDB Atlas**

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Update backend/.env with your MONGODB_URI and a strong JWT_ACCESS_SECRET
npm install
npm run seed
npm run seed:demo   # Optional: creates local development demo accounts
npm run dev
```
The API starts on `http://localhost:5000` (base path `/api/v1`, Swagger docs at `/api/docs`).

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
# Default VITE_API_BASE_URL=/api/v1 proxies cleanly to http://localhost:5000 via Vite
npm install
npm run dev
```
The frontend starts on `http://localhost:5173`.

---

## Local Development Demo Accounts

When `npm --prefix backend run seed:demo` is executed locally, the Login page displays an **"Explore Demo Accounts"** helper in development builds (`import.meta.env.DEV` only — never rendered in production):

| Role | Portal | Identifier / Username | Password |
|---|---|---|---|
| **Citizen Demo** | `/login` | `30106150101215` *(or `citizen.demo@dvld.gov.eg`)* | `DvldCitizen#2026` |
| **Staff (`branch_manager`)** | `/admin/login` | `staff_demo` | `DvldStaff#2026` |

> Never reuse local development demo passwords in production environments.

---

## Payment System &amp; Simulation Disclosure

- All fees are calculated **authoritatively on the server** in integer piasters (`1 EGP = 100 piasters`). Client-submitted amounts or statuses are ignored.
- Online citizen payments currently use a **Local Development Simulated Gateway** (`provider: "simulated"`), clearly labeled throughout the UI. **No real card numbers, CVV values, or real money transfers are processed.**
- Staff counter cash payments (`POST /api/v1/payments/cash`) and refunds (`POST /api/v1/payments/:id/refund`) enforce strict backend RBAC (`payments.collect_cash`, `payments.refund`) and audit logging.

---

## Testing &amp; Quality Checks

```bash
# Frontend: ESLint, Unit Tests, and Production Build
npm --prefix frontend run lint
npm --prefix frontend test
npm --prefix frontend run build

# Backend: ESLint & Automated Test Suite
npm --prefix backend run lint
npm --prefix backend test
```

---

## Known Limitations

- **External Payment Gateway**: Real card/wallet charging (e.g., Paymob, Fawry, Stripe), signed provider webhooks, and bank settlement exports require external gateway integration on the backend.
- **Contact Form, Newsletter &amp; Live Chat**: No backend endpoints currently exist for public contact messages, newsletter subscriptions, or live chat; the UI displays transparent informational states rather than faking submissions.
- **Standalone Local MongoDB**: Local standalone MongoDB instances do not support multi-document ACID transactions; the backend's `withTransaction` helper detects this safely in local dev, whereas production deployments should use a MongoDB Replica Set / Atlas cluster.

---

## Documentation &amp; Attribution

- **[Documentation Index](./docs/README.md)**
- **[OpenAPI 3.0 Spec](./docs/api/openapi.yaml)** &amp; **[API Documentation](./docs/api/api-documentation.md)**
- **[System Architecture](./docs/architecture/system-architecture.md)** &amp; **[Database Design](./docs/database/database-design.md)**
- **[Attribution &amp; Third-Party Notices](./docs/ATTRIBUTION.md)**

---

<div align="center">
  <p>
    <strong>&copy; 2026 Noura Maher. All Rights Reserved.</strong><br />
    Designed &amp; Developed by <a href="https://github.com/nouramaherelamin">Noura Maher</a> &middot;
    <a href="https://github.com/nouramaherelamin">GitHub</a> &middot;
    <a href="https://www.linkedin.com/in/nouramaherelamin/">LinkedIn</a>
  </p>
</div>
