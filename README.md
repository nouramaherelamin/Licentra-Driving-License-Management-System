<div align="center">
  <img src="./frontend/public/assets/images/brand/logo.svg" alt="Licentra — DVLD Digital Platform Logo" width="240" />

  <h1>Licentra — Driving &amp; Vehicle License Department (DVLD) Digital Platform</h1>

  <p>
    <strong>End-to-end digital government licensing platform for Egyptian driving license services — uniting public service discovery, citizen self-service applications, sequential driving examinations, EGP fee &amp; receipt management, and RBAC-governed staff operations.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=000" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=fff" alt="Vite 6" />
    <img src="https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=flat-square&logo=bootstrap&logoColor=fff" alt="Bootstrap 5.3" />
    <img src="https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=nodedotjs&logoColor=fff" alt="Node.js 20+" />
    <img src="https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=fff" alt="Express 4" />
    <img src="https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?style=flat-square&logo=mongodb&logoColor=fff" alt="MongoDB & Mongoose 8" />
    <img src="https://img.shields.io/badge/OpenAPI-3.0-6BA539?style=flat-square&logo=openapiinitiative&logoColor=fff" alt="OpenAPI 3.0" />
    <img src="https://img.shields.io/badge/CI-GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=fff" alt="GitHub Actions CI" />
  </p>

  <p>
    <a href="#project-overview">Overview</a> &middot;
    <a href="#key-features">Features</a> &middot;
    <a href="#application-screenshots">Screenshots</a> &middot;
    <a href="#system-architecture">Architecture</a> &middot;
    <a href="#installation-and-setup">Setup</a> &middot;
    <a href="#documentation-index">Docs</a>
  </p>
</div>

---

## Project Overview

**Licentra** is a full-stack web application modeled after the operational workflows of the **Egyptian Driving & Vehicle License Department (DVLD)**. Designed and engineered as a production-structured modular monolith with a multi-portal React SPA, Licentra digitizes the entire driving license lifecycle — from initial eligibility checks and document verification to sequential testing, EGP fee settlement, license issuance, detention management, and immutable operational auditing.

The platform serves three distinct user groups through a unified codebase and role-isolated architecture:

| Portal | Audience | Core Capabilities |
|---|---|---|
| **Public Portal** | Prospective applicants & citizens | Explore all 7 licensing services, compare 7 Egyptian license classes, calculate server-authoritative EGP fees, review sequential test rules, and read official advisories. |
| **Citizen Self-Service Portal** | Authenticated citizens | Register with 14-digit Egyptian National ID parsing, complete a 5-step guided application wizard, upload/manage supporting documents, settle EGP fees, book/reschedule exam slots, inspect active licenses, and print receipts. |
| **Staff & Admin Operations Portal** | Branch staff & administrators | Role-based operations console (`7` roles, `40+` granular permissions) for reviewing applications and documents, grading Vision/Written/Practical exams, managing exam slots, collecting counter cash, processing refunds, managing detentions, and auditing system activity. |

---

## Problem Statement & Project Objectives

Traditional driver licensing departments often suffer from fragmented in-person paperwork, unclear eligibility prerequisites, manual fee calculations, double-booked examination schedules, and limited audit traceability across staff actions.

**Licentra** was built to address these operational bottlenecks with the following objectives:

1. **Eliminate Front-Desk Friction**: Replace manual intake with automated server-side eligibility checks (age in `Africa/Cairo` timezone, active license checks, detention blocks, and prerequisite enforcement).
2. **Enforce Domain Integrity**: Model the 7-state application lifecycle and strict sequential testing progression (`Vision → Written → Practical`) through deterministic backend state machines rather than client-side assumptions.
3. **Guarantee Financial Accuracy**: Compute all licensing, exam, and fine amounts authoritatively on the server in integer piasters (`1 EGP = 100 piasters`), guarded by idempotency keys and duplicate-payment prevention.
4. **Enforce Least-Privilege Operations**: Separate citizen and staff authentication audiences and govern every operational endpoint with granular Role-Based Access Control (RBAC) and immutable audit logging.
5. **Deliver Enterprise-Grade Engineering Quality**: Pair clean UI/UX with OpenAPI 3.0 documentation, structured logging, automated unit/integration tests, and GitHub Actions CI.

---

## Key Features

### Public Experience
- **7 Official Licensing Services**: First-Time Local License, License Renewal, Lost Replacement, Damaged Replacement, Detained License Release, International Driving Permit (IDP), and Test Retake.
- **Interactive EGP Fee Estimator**: Queries live server-configured application fees, class issuance fees, minimum age, validity duration, and required supporting documents across all 7 Egyptian license classes.
- **Examination & Advisories Directory**: Detailed overview of Vision, Written, and Practical exam requirements alongside published official news announcements.
- **Responsive Design & Theme Support**: Mobile-friendly layout with Light and Dark theme support and reduced-motion accessibility rules.

### Citizen Self-Service Portal
- **Egyptian Identity Validation**: Registration and profile workflows structurally parse 14-digit Egyptian National IDs (century, birth date, governorate code, and gender parity) and normalize `+20` Egyptian mobile numbers.
- **5-Step Guided Application Wizard**:
  1. Service & License Class selection
  2. Live server-side eligibility verification
  3. Per-requirement supporting document upload (auto-matching valid existing documents, JPG/PNG/PDF validation, replace/remove/delete pending files)
  4. Application summary review & submission
  5. Server-verified EGP fee settlement
- **Self-Service Test Scheduling**: Browse available examination slots filtered by test type, book appointments, and reschedule or cancel within policy rules.
- **Digital Licenses & Printable Receipts**: View issued local/international licenses, detention status, itemized EGP payment history, and printable official receipts.

### Staff & Admin Operations Portal (RBAC)
- **7 Built-In System Roles**: `system_admin`, `branch_manager`, `licensing_officer`, `counter_clerk`, `examiner`, `traffic_officer`, and `content_editor` — backed by 40+ fine-grained permission keys.
- **Application & Document Review Queue**: Inspect citizen submissions, accept or reject uploaded supporting documents, and approve or reject applications with mandatory recorded reasons.
- **Examination & Slot Operations**: Create and manage examination slots, record Vision/Written/Practical results, and enforce sequential pass prerequisites.
- **Financial & Registry Controls**: Record counter cash payments (`payments.collect_cash`), execute authorized refunds (`payments.refund`), manage license detentions/releases, and search immutable audit logs.

---

## Application Preview

Explore the key interfaces of **Licentra**, from public services to citizen applications and administrative operations.

### Public Experience

| Public Home Page |
|:---:|
| ![Licentra Home](./docs/screenshots/home-desktop.png) |
| **Public Services & Fee Estimator** |

### Core Workflows

| Citizen Portal | Administrative Operations |
|:---:|:---:|
|  ![Citizen Payments](./docs/screenshots/citizen-payments.png) | ![Admin Payments](./docs/screenshots/admin-payments.png) |
| **Payments & Official Receipts** | **Payment Ledger & RBAC Controls** |


---

## Technology Stack

| Layer | Technologies | Engineering Rationale |
|---|---|---|
| **Frontend** | React 19, React Router 7, Vite 6, Bootstrap 5.3, Bootstrap Icons | Fast HMR and production bundling via Vite 6; route-level `React.lazy` code splitting keeps initial load fast while Bootstrap 5 + custom CSS tokens provide a consistent, responsive design system. |
| **Backend** | Node.js 20+ (ES Modules), Express 4, Zod, Pino, `node-cron` | Clean modular monolith structure with schema-first request validation (`zod`), structured JSON logging (`pino`), and timezone-aware background jobs (`Africa/Cairo`). |
| **Database & Storage** | MongoDB, Mongoose 8, Multer, `file-type`, Sharp, Local Disk / Cloudinary | Flexible document modeling with strict Mongoose schemas, partial unique indexes, multi-document ACID transactions (on Replica Set/Atlas), magic-byte file verification, and pluggable media storage. |
| **Security & Auth** | Argon2, `jsonwebtoken`, Helmet, CORS, `express-rate-limit`, `cookie-parser` | Memory-hard Argon2 password hashing, dual-audience short-lived JWTs stored in memory, HTTP-only rotating refresh cookies, CSRF header validation, and input sanitization. |
| **API Docs & QA** | OpenAPI 3.0 (`swagger-ui-express`), Vitest 3, Supertest, ESLint 9, GitHub Actions | Interactive `/api/docs` Swagger UI, automated unit & integration test suites against a real MongoDB Replica Set in CI, and strict linting across both workspaces. |

---

## System Architecture

Licentra is organized as a **3-shell React Single Page Application** communicating over REST (`/api/v1`) with a **domain-modular Express backend**. The backend supports both traditional long-running Node.js servers (with scheduled cron jobs) and serverless execution (`backend/api/index.js` + `backend/vercel.json`).

```mermaid
flowchart TB
    Public["Public Visitor\n(Services · Classes · Fee Estimator · News)"]
    Citizen["Citizen Portal\n(5-Step Wizard · Documents · Slots · Payments)"]
    Staff["Staff / Admin Portal\n(Review · Grading · Cash · Refunds · Audit)"]

    subgraph Frontend["Frontend SPA (React 19 · React Router 7 · Vite 6 · Bootstrap 5)"]
        Layouts["PublicLayout · UserLayout · AdminLayout\n(Route-Level Code Splitting & Theme Context)"]
        Client["API Client (Memory JWT · Auto-Refresh · CSRF Header)\npublicService · citizenService · adminService · authService"]
    end

    subgraph Backend["Backend Modular Monolith (Node.js 20+ · Express 4 · /api/v1)"]
        MW["Security & Pipeline Middleware\nRequest ID · Pino · Helmet · CORS · Rate Limiter · Sanitize · Zod · Auth/RBAC · Idempotency"]
        Modules["Domain Modules\nAuth · People · Applications · Documents · Files · Payments\nTesting · Licensing · Reference · News · Notifications · Audit · Dashboard"]
        Jobs["Background Cron Jobs (node-cron · Africa/Cairo)\nDistributed JobLock · Hold Expiry · Unpaid Expiry · Reminders · Reconciliation"]
    end

    DB[("MongoDB / Mongoose 8\nAdaptive ACID Transactions")]
    Storage[("File Storage\nMulter + Magic-Byte Check + Sharp\n(Local Disk / Optional Cloudinary)")]

    Public --> Layouts
    Citizen --> Layouts
    Staff --> Layouts
    Layouts --> Client
    Client -->|REST JSON + HTTP-Only Refresh Cookies| MW
    MW --> Modules
    Modules --> DB
    Modules --> Storage
    Jobs --> DB
```

---

## Application Lifecycle & Workflow

Every citizen application follows a deterministic **7-state workflow** enforced by `backend/src/modules/applications/statusMachine.js`. Direct services (such as Lost/Damaged Replacement or IDP) transition straight to `ready_for_issuance` after approval, whereas First-Time Local License and Renewal applications enforce sequential testing before issuance.

```mermaid
stateDiagram-v2
    [*] --> pending_payment : Application Created (Eligibility Verified)
    pending_payment --> submitted : EGP Fee Paid (Online / Counter Cash)
    pending_payment --> cancelled : Citizen Cancelled / Unpaid Expiry Job

    submitted --> in_progress : Staff Approved (Requires Sequential Tests)
    submitted --> ready_for_issuance : Staff Approved (Direct Service)
    submitted --> rejected : Staff Rejected (Mandatory Reason)
    submitted --> cancelled : Cancelled

    in_progress --> ready_for_issuance : All Required Tests Passed\n(Vision → Written → Practical)
    in_progress --> completed : Direct Completion
    in_progress --> rejected : Rejected
    in_progress --> cancelled : Cancelled

    ready_for_issuance --> completed : License Issued / Released
    ready_for_issuance --> rejected : Rejected
    ready_for_issuance --> cancelled : Cancelled

    completed --> [*]
    rejected --> [*]
    cancelled --> [*]
```

---

## Project Structure

```text
DVLD/
├── .github/
│   └── workflows/
│       └── ci.yml                   # GitHub Actions CI: MongoDB 7 RS, lint, tests & build
├── backend/                         # Node.js 20+ / Express / Mongoose REST API
│   ├── api/index.js                 # Vercel serverless entry point
│   ├── src/
│   │   ├── config/                  # Env validation, CORS, DB, Pino logger, domain constants
│   │   ├── docs/                    # OpenAPI 3.0 YAML & Swagger UI mount (/api/docs)
│   │   ├── jobs/                    # 5 locked node-cron maintenance jobs (Africa/Cairo)
│   │   ├── modules/                 # Domain modules: applications, audit, auth, dashboard,
│   │   │                            #   documents, files, licensing, me, news, notifications,
│   │   │                            #   payments (with provider registry), people, public,
│   │   │                            #   reference, roles, testing, users
│   │   ├── seeds/                   # Idempotent seeders (countries, classes, roles, admin, demo)
│   │   ├── shared/                  # Middleware (auth, RBAC, idempotency, upload, rate limit),
│   │   │                            #   storage adapters, Egyptian NID/phone validators, transactions
│   │   ├── app.js                   # Express app factory (Supertest-ready)
│   │   └── server.js                # HTTP server + cron bootstrap
│   ├── tests/
│   │   ├── unit/                    # NID, phone, Arabic normalization, HTML sanitizer, state machine
│   │   └── integration/             # 7 end-to-end Supertest suites covering Phases 1–7
│   └── .env.example
├── frontend/                        # React 19 + Vite 6 SPA
│   ├── public/assets/               # Brand SVGs, license class illustrations, photography
│   ├── src/
│   │   ├── components/              # Common UI (Charts, ErrorBoundary, Toast, Skeletons) & chrome
│   │   ├── context/                 # AuthContext & ThemeContext (Light / Dark)
│   │   ├── hooks/                   # useAuth, useTheme
│   │   ├── layouts/                 # PublicLayout, UserLayout, AdminLayout
│   │   ├── pages/                   # public/ (11), auth/ (2), user/ (5), admin/ (3)
│   │   ├── services/                # apiClient + domain API service modules
│   │   ├── styles/                  # Design tokens, layout overrides, motion & accessibility CSS
│   │   └── utils/                   # EGP piaster formatters & Egyptian NID/phone validators
│   ├── tests/app.test.js            # Frontend validation, formatting & asset integrity tests
│   └── .env.example
├── docs/                            # SRS, Architecture, ERD, OpenAPI, Workflows, PDF Report & Screenshots
├── .editorconfig
├── .gitignore
└── README.md
```

---

## Technical Implementation

### 1. Dual-Audience Authentication & 7-Role RBAC
- **Audience Isolation**: Citizen (`citizen`) and Staff (`staff`) sessions use separate refresh cookies (`dvld_rt_c` and `dvld_rt_s`), independent token lifetimes (`15m` citizen / `10m` staff access tokens), and memory-only JWT storage in the browser (`never` written to `localStorage`).
- **CSRF & Brute-Force Protection**: Auth endpoints enforce `X-Requested-With: dvld-web`, HTTP-only cookies, Argon2 password hashing, account lockout after 5 failed attempts (15 minutes), and route-level rate limiting.
- **Granular Permissions**: Every staff endpoint is protected by permission middleware checking keys from the canonical `PERMISSIONS` catalog (e.g., `applications.review`, `documents.review`, `payments.collect_cash`, `payments.refund`, `tests.record`, `detentions.create`, `audit.view`).

### 2. Egyptian Domain Validation & Eligibility Engine
- **14-Digit National ID Parser** (`egyptianNationalId.js`): Normalizes Arabic-Indic digits, validates century (`2`/`3`), real calendar birth date against `Africa/Cairo` today, approved governorate codes, and gender parity.
- **Active Uniqueness Guards**: `eligibilityEngine.js` builds deterministic active-application keys (e.g., `NLL:<personId>:<classId>`, `LIC:<sourceLicenseId>`) to prevent duplicate concurrent applications.

### 3. Authoritative EGP Payments & Idempotency
- **Integer Piaster Arithmetic**: All fees are stored and calculated on the server in integer piasters (`1 EGP = 100 piasters`) to avoid floating-point rounding defects. Client-supplied totals are ignored.
- **Idempotency Middleware** (`idempotency.js`): Critical mutating routes require an `Idempotency-Key` header hashed with user scope, HTTP method, path, and payload hash, caching 2xx responses in MongoDB with a 24-hour TTL and returning `409 IDEMPOTENCY_CONFLICT` on mismatched payload reuse.
- **Pluggable Payment Providers**: Implemented via a provider registry supporting `simulatedOnline` (local development), `counterCash` (staff counter collection), and a `paymob` adapter stub ready for live credentials and webhook verification.

### 4. Secure File Uploads & Media Processing
- **Magic-Byte Inspection**: `upload.js` buffers uploads in memory via Multer and validates actual binary headers using `file-type` rather than trusting client MIME headers or file extensions.
- **Image Normalization & Pluggable Storage**: Images are processed with `sharp` and persisted to local disk (`./storage`) or optionally to Cloudinary when credentials are configured.

### 5. Distributed-Lock Background Jobs
Five `node-cron` jobs run on `Africa/Cairo` schedules wrapped in MongoDB `JobLock` leases to prevent duplicate execution across instances:
1. `expireAppointmentHolds` (every minute) — releases unpaid slot holds.
2. `reconcilePayments` (every 5 minutes) — reconciles stale pending online payments.
3. `sendAppointmentReminders` (hourly) — dispatches 24-hour exam reminders.
4. `expireUnpaidApplications` (daily at 02:00 Cairo) — cancels stale unpaid applications.
5. `notifyExpiringLicenses` (daily at 08:00 Cairo) — alerts citizens within 30 days of license expiry.

---

## Installation and Setup

### Prerequisites
- **Node.js** `>= 20.0.0` and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/dvld`) or a **MongoDB Atlas** cluster

### 1. Clone the Repository
```bash
git clone https://github.com/nouramaherelamin/DVLD.git
cd DVLD
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
```
Open `backend/.env` and configure at minimum:
- `MONGODB_URI` — your local MongoDB or Atlas connection string
- `JWT_ACCESS_SECRET` — a strong random secret (minimum 32 characters)
- `SEED_ADMIN_PASSWORD` — a strong unique password for the initial `system_admin` account

Then install dependencies, seed reference catalogs/roles/admin, and start the API server:
```bash
npm install
npm run seed
npm run seed:demo   # Optional: seeds local development demo citizen & branch_manager accounts
npm run dev
```
- API Base URL: `http://localhost:5000/api/v1`
- Health Check: `http://localhost:5000/api/health`
- Interactive Swagger UI: `http://localhost:5000/api/docs`

### 3. Frontend Setup
Open a second terminal from the repository root:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
- Frontend URL: `http://localhost:5173`
- By default, `VITE_API_BASE_URL=/api/v1` proxies cleanly to `http://localhost:5000` through `frontend/vite.config.mjs`.

### 4. Running Tests, Linting & Production Build
```bash
# Backend ESLint & Vitest/Supertest suite
npm --prefix backend run lint
npm --prefix backend test

# Frontend ESLint, Vitest unit tests & Vite production bundle
npm --prefix frontend run lint
npm --prefix frontend test
npm --prefix frontend run build
```

> **Note:** Integration tests in `backend/tests/integration/` require a reachable MongoDB instance (the GitHub Actions CI pipeline automatically spins up MongoDB 7.0 with replica set `rs0`).

---

## Usage Instructions

1. **Public Portal (`/`)**: Browse `/services`, `/license-classes`, `/driving-tests`, and `/news`, or use the live **Official EGP Fee Estimator** directly on the home page.
2. **Citizen Self-Service (`/register`, `/login`, `/apply`, `/user/overview`)**:
   - Register with any structurally valid 14-digit Egyptian National ID and Egyptian mobile number (`010`/`011`/`012`/`015`), or run `npm --prefix backend run seed:demo` locally and use the development-only **"Explore Demo Accounts"** helper on `/login` (`import.meta.env.DEV` only — never rendered in production builds).
   - Launch the **5-Step Application Wizard** at `/apply`, verify eligibility, upload supporting documents (JPG/PNG/PDF up to 5 MB), submit, and complete simulated EGP payment.
   - Manage applications (`/user/applications`), test appointments & digital licenses (`/user/licenses`, `/user/appointments`), and printable receipts (`/user/payments`).
3. **Staff & Admin Operations (`/admin/login`, `/admin/overview`, `/admin/applications`, `/admin/operations`)**:
   - Sign in using your seeded `system_admin` account or the local development `branch_manager` demo account.
   - Review pending applications and documents, schedule examination slots, record Vision/Written/Practical test scores, collect counter cash payments, issue refunds, and inspect audit logs.
4. **API Exploration (`/api/docs`)**: Open `http://localhost:5000/api/docs` to inspect and test all Public, Citizen (`/me`), and Staff endpoints defined in OpenAPI 3.0.

---

## Role, Contributions & Demonstrated Skills

**Role:** Full-Stack Software Engineer & System Architect (End-to-End Solo Project)

**Key Contributions:**
- Authored the complete technical specification suite (SRS, System Architecture, Database/ERD Design, OpenAPI 3.0 spec, Traceability Matrix, and Business Workflows) under [`docs/`](./docs/README.md).
- Designed and implemented the modular Node.js/Express/MongoDB backend — including dual-audience JWT authentication, 7-role RBAC, eligibility engine, 7-state application state machine, integer piaster payment engine, idempotency middleware, magic-byte file verification, and 5 distributed-lock cron jobs.
- Built the 3-shell React 19 SPA (`PublicLayout`, `UserLayout`, `AdminLayout`) with 20+ lazy-loaded pages, a 5-step guided application wizard, interactive EGP fee estimator, printable receipts, and RBAC-gated admin operations center.
- Configured automated testing (Vitest + Supertest) and GitHub Actions CI/CD pipelines.

**Demonstrated Engineering Competencies:**
- Full-stack JavaScript architecture (React 19, Vite 6, Node.js 20+, Express 4, MongoDB/Mongoose 8)
- Domain-driven business workflow & state-machine design
- Application security (Argon2, dual-audience JWTs, HTTP-only refresh rotation, CSRF defenses, RBAC, magic-byte upload inspection)
- Financial & concurrency engineering (integer currency arithmetic, idempotency keys, ACID transactions, distributed cron locks)
- Technical documentation, OpenAPI 3.0 contract design, and automated QA/CI

---

## Challenges, Technical Decisions & Known Limitations

### Key Technical Decisions
- **Adaptive MongoDB Transactions (`withTransaction`)**: Local standalone MongoDB installations do not support multi-document ACID transactions. The `withTransaction` helper detects replica-set capability at runtime — executing snapshot/majority ACID transactions on MongoDB Replica Sets / Atlas while falling back cleanly for zero-friction local developer setup.
- **Modular Monolith over Microservices**: Licensing, testing, payments, and detentions share tight transactional invariants. A modular monolith preserves clear domain boundaries (`backend/src/modules/*`) while enabling single-cluster ACID transactions and straightforward deployment.
- **Memory-Only Access Tokens**: Storing JWT access tokens exclusively in JavaScript memory (paired with HTTP-only rotating refresh cookies) mitigates XSS token theft compared to `localStorage`.

### Transparent Disclosure & Known Limitations
- **Simulated Online Payment Gateway**: Online citizen payments currently operate through a clearly labeled **Local Development Simulated Gateway** (`provider: "simulated"`). No real credit card numbers, CVVs, or real monetary transfers are processed.
- **Public Contact Form, Newsletter & Live Chat**: No backend persistence endpoints currently exist for public contact inquiries, newsletter subscriptions, or live chat; the UI communicates transparent informational states rather than faking submissions.
- **Portfolio & Academic Disclaimer**: Licentra is an independent engineering portfolio project inspired by Egyptian DVLD workflows. It is **not** affiliated with or deployed by the Egyptian Ministry of Interior.

---

## Future Improvements

- **Live Payment Gateway Integration**: Connect the existing `paymob.provider.js` adapter stub to live Paymob/Fawry credentials with HMAC-verified webhooks and automated bank settlement exports.
- **Real-Time Notification Delivery**: Extend the in-app `notifications` module with outbound SMS/Email providers for appointment reminders, document review outcomes, and license expiry alerts.
- **Full Bilingual RTL/LTR Interface**: Expand the existing Arabic/English backend data models and Egyptian domain validators into a full frontend RTL/LTR language switcher.
- **Public Inquiry Ticketing**: Add backend endpoints and staff triage queues for public contact form inquiries.

---

## Documentation Index

Comprehensive architectural and engineering documentation is maintained in the [`docs/`](./docs/README.md) directory:

- **[Documentation Index](./docs/README.md)** — Master map of all engineering specifications
- **[Final Architectural Report (PDF)](./docs/DVLD_Egypt_Final_Architectural_Report.pdf)** — Complete capstone architectural report
- **[Software Requirements Specification (SRS)](./docs/srs/software-requirements-specification.md)** — Functional & non-functional requirements
- **[System Architecture](./docs/architecture/system-architecture.md)** &amp; **[Security &amp; Permissions](./docs/architecture/security-and-permissions.md)** — Architecture and 7-role RBAC matrix
- **[Database Design](./docs/database/database-design.md)** &amp; **[ERD Analysis](./docs/database/erd-analysis.md)** — MongoDB schema design, indexes, and ACID transactions
- **[Business Workflows](./docs/workflows/business-workflows.md)** — End-to-end specifications for all 7 licensing services
- **[OpenAPI 3.0 Spec](./docs/api/openapi.yaml)** &amp; **[API Documentation](./docs/api/api-documentation.md)** — Complete REST API contract

---

## Author & Contact
<div align="center">
  
**Noura Maher Elamin**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Profile-0A66C2?style=for-the-badge\&logo=linkedin\&logoColor=white)](https://www.linkedin.com/in/nouramaherelamin/)
[![GitHub](https://img.shields.io/badge/GitHub-Profile-181717?style=for-the-badge\&logo=github\&logoColor=white)](https://github.com/nouramaherelamin)

---

## License & Attribution

**&copy; 2026 Noura Maher. All Rights Reserved.**

No open-source license is granted for redistribution or commercial reuse of this codebase without prior permission. Third-party open-source dependencies used in this project remain licensed under their respective licenses; see **[Attribution &amp; Third-Party Notices](./docs/ATTRIBUTION.md)** for full details.
