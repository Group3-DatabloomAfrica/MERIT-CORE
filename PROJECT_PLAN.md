# MERIT-CORE — Project Plan & Audit

> **Mission:** Standalone platform for proof-based hiring — matching individuals to career jobs according to verified skills, not CVs or connections.
>
> **Core Value Proposition:** The right skillset for the right career job. Connect employers, job seekers, universities, and training providers in one trusted system.
>
> **Primary Target Personas:**
> 1. **Members:** Students, fresh graduates, self-taught tech learners, and bootcamp graduates building verified practical skill profiles backed by real project code.
> 2. **Hiring Partners:** Tech startups, corporates, SMEs, and NGOs posting roles with structured skill/level requirements and reviewing ranked applicant shortlists.
> 3. **University Admins:** Institutional verifiers (KNUST, UG Legon, Ashesi, ALX, etc.) auditing code submissions, certifying skill proficiency (Levels 1–4), and tracking market skill demand.
>
> **Project Architecture:** One responsive web application/PWA with role-specific experiences. Dual-database backend architecture: **Neon PostgreSQL** for development/testing and **Render PostgreSQL** for production.

---

## Status Legend

- `[ ]` Not started
- `[~]` In progress / partial
- `[x]` Completed and verified live
- `[!]` Blocked / needs decision
- `[-]` Superseded (legacy concept replaced by proof-based hiring architecture)

---

## 1. Project Foundation and Audit

- [x] Review current frontend structure, routes, components, styling setup, and installed packages.
- [x] Review current backend structure, Express routes, middleware, and error handling.
- [x] Review PostgreSQL schema, migrations, foreign keys, indexes, and existing data (`001`, `002`, `003_merit_core_proof_schema.sql`).
- [x] Verify frontend-to-backend API configuration and environment variables (`VITE_API_URL`, `NEON_DATABASE_URL`, `DATABASE_URL`).
- [x] Dual-database configuration: Neon for testing/dev (`NEON_DATABASE_URL`) and Render for production (`DATABASE_URL`).
- [x] Record what exists, what works, and what was superseded from legacy prototypes.
- [x] Keep secrets out of source control (`.env` in `.gitignore`, parameterized pool connections).
- [~] Email verification: Automated in development/test mode for frictionless live demoing; token hashing & expiry ready for production SMTP.

---

## 2. Roles and Permission Model (Target Personas)

### Core Target User Experiences
- [x] **Member Experience:** Manage verified skill portfolio, attach GitHub repo evidence, explore career jobs with explainable match scores, view skill gaps, and apply with consent.
- [x] **Hiring Partner Experience:** Manage organization profile, publish career openings with structured skill proficiency requirements (Levels 1–4), and review ranked candidate shortlists with match breakdowns.
- [x] **University Admin (Institutional Verifier):** Audit pending student code repositories, certify practical skill levels (1–4), provide faculty review feedback, and view Ghanaian labor-market skill demand.
- [-] **Legacy Variables:** Generic unverified CV uploads, student reminders, and broadcast channels are superseded by the proof-based verified matching pipeline.

### Permission and Data-Model Architecture
- [x] Canonical role normalization in database and backend auth (`member`, `hiring_partner`, `university_admin`, `platform_admin`).
- [x] Company/Institution membership model linking users to `organizations` table via `organization_memberships`.
- [x] Role-permission matrix enforced across backend routes (`/api/verifications`, `/api/skills`, `/api/applications`, `/api/opportunities`).
- [x] Frontend route guarding via `ProtectedRoute.jsx` with `allowedRoles` redirection.
- [x] Restrict verification approval endpoints strictly to authenticated university and platform administrators.

---

## 3. Product and Interface Design (Design System)

- [x] Implement the job finder design system:
  - **Primary:** Vibrant Cobalt Blue (`#1939EE`)
  - **Surface:** Pure White (`#FFFFFF`)
  - **Background:** Crisp Air Soft Grey/Blue (`#F8F9FE`)
  - **Accent:** Warm Gold (`#FFB800`) for verified badges and ratings
  - **Geometry:** Pill buttons (`border-radius: 9999px`) and modern cards (`border-radius: 18px`).
- [x] Zero AI-generic placeholders or lorem ipsum: Real Ghanaian tech ecosystem data (Hubtel, Zeepay, mPharma, Paystack Ghana, KNUST, UG Legon, Ashesi, ALX).
- [x] State-aware Navigation Bar (`Navbar.jsx`) with dynamic links per persona, role badges, user avatar, and 1-click Demo Switcher pill group.
- [x] Responsive layout across mobile, tablet, and desktop viewports.
- [x] High-contrast accessible color combinations meeting WCAG 2.1 AA standards.

---

## 4. Frontend Foundation and PWA

- [x] React Router 6 route tree with role-aware `ProtectedRoute` wrappers.
- [x] Vite 5 build pipeline with zero build errors and zero lint warnings.
- [x] Web App Manifest (`manifest.json`) updated to MERIT-CORE brand name, description, `#1939EE` theme color, and icons.
- [x] Graceful error boundaries, loading skeletons, and empty state fallbacks across all views.
- [~] Service worker offline static asset caching configuration.

---

## 5. Authentication and Account Security

- [x] Canonical registration endpoint (`POST /api/auth/register`) supporting Member, Hiring Partner, and University Admin roles.
- [x] Organization auto-association for hiring partners and academic institutions.
- [x] Bcrypt password hashing (cost factor 12) and duplicate email protection.
- [x] JWT token generation containing `id`, `email`, and canonical `role`.
- [x] 1-Click Demo Login (`POST /api/auth/demo-login`) for frictionless switching between:
  - Kwame Mensah (`kwame.mensah@meritcore.demo`, Member)
  - Hubtel Talent Lead (`talent@hubtel.com`, Hiring Partner)
  - Prof. Kwame Osei-Tutu (`verifications@knust.edu.gh`, University Admin)
- [x] Protected frontend state with `localStorage` token persistence and automatic authorization headers.
- [x] Centralized auth middleware (`middleware/authMiddleware.js`) decoding and verifying JWT tokens.

---

## 6. Member Experience ("Right Skillset for the Right Career Job")

- [x] **Member Career Dashboard (`/dashboard`):** Real-time metrics (verified skills count, active applications, target match readiness), verified skills carousel, and recommended matching roles.
- [x] **Verified Skills Portfolio (`/profile`):**
  - Live display of claimed vs. university-verified skills with proficiency indicators (Levels 1–4).
  - Code evidence links directly opening student GitHub repositories.
  - Interactive modal to add new skills, specify claimed level, submit GitHub repository URL, and auto-enqueue for university audit.
- [x] **Opportunities Explorer (`/opportunities`):**
  - Search and filter by job type (Full-time, Internship), location (Accra, Kumasi, Remote), and required skills.
  - Required skill badges displaying minimum proficiency levels.
  - Real-time match score badge calculated per role.
- [x] **Explainable Match Breakdown (`/opportunities/:id`):**
  - Deep-dive match spotlight comparing member's verified skills against role requirements.
  - Granular breakdown: "Verified & Matched Skills" vs. "Identified Skills Gaps".
  - Explainable rationale explaining why the candidate matches and what is needed to close gaps.
  - Consent-based Application: "Apply with Verified Skills & Consent" submitting verified credentials directly to the employer without CVs.
- [x] **Applications Tracker (`/applications`):**
  - Live fetch from `GET /api/applications/my`.
  - Application status tracking (`submitted`, `shortlisted`, `interview`, `offered`, `rejected`).
  - Stored match score and timestamp display.

---

## 7. Hiring Partner Experience

- [x] **Hiring Partner Dashboard (`/provider`):**
  - Pipeline overview: Active openings, total applicants, shortlisted candidates, interview stages.
  - Quick-action shortcuts to post structured skill-based roles.
- [x] **Structured Job Creation (`/provider/create-opportunity`):**
  - Post career opportunities with title, department, employment type, location, and salary/stipend.
  - Structured skill selector allowing employers to choose exact required skills (e.g. React, Node.js, SQL) and specify required proficiency levels (1–4).
- [x] **Manage Posted Roles (`/provider/opportunities`):**
  - View all openings published by the authorized organization with live applicant tallies.
- [x] **Ranked Candidate Shortlist & Review (`/provider/applications`):**
  - Ranked applicant shortlists sorted by deterministic match score.
  - Detailed applicant card showing verified skills, claimed skills, and verified GitHub repository links.
  - Live status progression controls: Update applicant stage (`shortlisted`, `interview`, `offered`, `rejected`).

---

## 8. University Admin Experience (The Institutional Verifier)

- [x] **University Verifier Portal (`/university`):**
  - Summary metrics: Pending verification queue size, verified skills certified, audit throughput.
- [x] **Verification Audit Queue (`GET /api/verifications/queue`):**
  - Lists student project code submissions awaiting verification.
  - Shows student name, institution, target skill, claimed proficiency, and direct link to inspect the student's GitHub repository.
- [x] **Interactive Review & Certification (`POST /api/verifications/review/:id`):**
  - Faculty modal to certify verified level (Level 1 to Level 4) or request code revisions.
  - Faculty feedback notes stored and reflected immediately on the student's public profile.
- [x] **Ghanaian Labor-Market Demand Radar:**
  - Real-time aggregation of skills most frequently demanded by Ghanaian employers (PostgreSQL, React, Node.js, Docker, etc.) to inform university curriculum alignment.

---

## 9. Matching Engine & Explainability

- [x] **Deterministic Explainable Match Algorithm (`GET /api/applications/match/:id`):**
  - **100% Weight:** University-verified skills meeting or exceeding the employer's required proficiency level.
  - **80% Weight:** Self-reported skills backed by code proof awaiting verification.
  - **Proportional Credit:** Partial scores for adjacent proficiency levels.
  - **0% Weight:** Missing required skills (flagged explicitly as skills gaps).
- [x] Output schema contains:
  ```json
  {
    "score": 92,
    "match_percentage": 92,
    "matched": [{"skill": "React", "level": 3, "required": 3, "status": "verified"}],
    "gaps": [{"skill": "Docker", "required_level": 2, "user_level": 0}],
    "rationale": "Strong fit: 2 of 3 required skills verified by KNUST faculty."
  }
  ```
- [x] Zero black-box AI hallucinations: 100% deterministic, explainable, and verifiable.

---

## 10. Database and Dual Environment Architecture

- [x] **Neon PostgreSQL (Testing & Development):**
  - Connected via `NEON_DATABASE_URL` with SSL connection pooling.
  - Migration script `backend/migrations/003_merit_core_proof_schema.sql` applied.
  - Realistic Ghanaian ecosystem data seeded via `backend/seedDevData.js`.
- [x] **Render PostgreSQL (Production):**
  - Connected via `DATABASE_URL`.
  - Schema migrations tested and ready for production deployment.
- [x] Database connection switcher in `backend/db.js` prioritizing `NEON_DATABASE_URL` in development and `DATABASE_URL` in production.
- [x] Cleaned legacy placeholder data to eliminate orphaned records.

---

## 11. Quality Assurance and Accessibility

- [x] Zero frontend build errors (`npm run build` succeeds in ~3.4s).
- [x] Zero ESLint warnings or syntax errors.
- [x] End-to-end user journeys tested for Members, Hiring Partners, and University Admins.
- [x] Accessible contrast ratios (>7:1 on Cobalt Blue against Pure White).
- [x] Responsive layout verified across mobile drawer navigation and desktop wide screens.

---

## 12. Deployment and Documentation

- [x] Updated documentation reflecting the proof-based hiring mission.
- [x] Tested backend daemon running on port 5000 (`http://localhost:5000/api`).
- [x] Tested frontend Vite development server running on port 5173 (`http://localhost:5173`).
- [x] Swagger API documentation available at `http://localhost:5000/api-docs`.

---

## Progress Notes

### 2026-10-19 — Comprehensive Audit & MERIT-CORE Realignment
- **Mission Realignment:** Aligned the project plan strictly with MERIT-CORE's core value proposition: **the right skillset for the right career job**, discarding obsolete variables from legacy job boards (unverified CVs, external application redirect links, generic student reminders).
- **Three Core Personas Verified:**
  1. **Member:** Complete career profile with code evidence portfolio, interactive GitHub proof submission modal, explainable match breakdown with skill gap visibility, and 1-click consent-based application.
  2. **Hiring Partner:** Complete employer dashboard, structured job creation with required skills and levels (1–4), and ranked applicant shortlists with real status updates.
  3. **University Admin:** Dedicated institutional verifier portal (`/university`), live audit queue for reviewing student GitHub repositories, certification of skill levels (1–4), and Ghanaian market demand radar.
- **Dual-Database Verification:** Verified database connection switcher in `backend/db.js` (Neon PostgreSQL for development/testing and Render PostgreSQL for production). Tested live connection against Neon database with 10 core skills, 8 organizations, and active demo accounts.
- **Design System Polish:** Verified Cobalt Blue (`#1939EE`), Pure White (`#FFFFFF`), Crisp Air (`#F8F9FE`), and Warm Gold (`#FFB800`) throughout the entire application. Zero generic AI placeholders or lorem ipsum remain.
- **Build & Quality Assurance:** Vite production build passes with exit code 0. All protected routes and API endpoints operational.
