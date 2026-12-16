# EMAN NALAM (ஈமான் நலம்) — Emaniya Mottukal Competition Presentation Dossier

Centralized Trust Management Mobile Platform for **Emaniya Mottukal**

---

## 1. Project Overview
**EMAN NALAM (ஈமான் நலம்)** is a bilingual (**English & Tamil**) cross-platform mobile application (built with React Native & Expo) paired with a React.js Administrator Web Portal and a modular Java 21 / Spring Boot 3 / PostgreSQL REST backend. It unifies membership governance, digital verification cards, recurring subscriptions, fund-wise donations, confidential welfare relief, community events, volunteer coordination, notifications, visual reporting, and a read-only AI Trust Assistant under strict Role-Based Access Control (RBAC).

---

## 2. Problem Statement
Community charitable trusts like Emaniya Mottukal frequently rely on disconnected spreadsheets, WhatsApp broadcasts, paper receipts, and manual registers. This creates five operational bottlenecks:
1. **Fragmented Records:** Membership lists, subscription renewals, and donation receipts live in separate silos without unified audit trails.
2. **Identity Verification Friction:** Field drives and relief camps lack instant digital member/volunteer verification IDs.
3. **Lack of Financial Transparency:** Donors want clear visibility into Zakat, Medical Aid, Education, and Sadaqah fund targets vs. disbursements.
4. **Slow & Sensitive Welfare Processing:** Beneficiary aid applications (Medical, Education, Emergency) require strict privacy while giving administrators clear approval history.
5. **Language Barrier:** Trustees, senior members, volunteers, and beneficiaries need seamless switching between **English** and **Tamil (தமிழ்)**.

---

## 3. Proposed Solution
EMAN NALAM centralizes Trust operations in a green-white-gold, Islamic-inspired mobile experience tailored to **five distinct user roles** (`Trust Administrator`, `Member`, `Donor`, `Welfare Beneficiary`, `Volunteer`):
- **Dual-Mode Architecture:** Works instantaneously in **Prototype Demo Mode** (offline sample data for instant presentation) and **Live Spring Boot JWT Mode** (real PostgreSQL persistence, Flyway migrations, Swagger/OpenAPI APIs).
- **Confidentiality by Design:** Beneficiary personal details are visible only to `ADMIN` and the owning `BENEFICIARY`, enforced in both mobile UI scoping and Spring Boot API response masking.
- **Read-Only AI Trust Assistant:** Demonstrates natural-language Trust analytics with strict guardrails preventing unauthorized approvals or financial mutations.

---

## 4. Main Features
1. **Splash, Welcome & Bilingual Language Toggle:** Instant English (`en`) / Tamil (`ta`) switching across all screens.
2. **JWT Authentication & Role-Based Navigation (RBAC):** Custom tabs, permitted modules, and protected screens for `ADMIN`, `MEMBER`, `DONOR`, `BENEFICIARY`, and `VOLUNTEER`.
3. **Membership Management & Digital ID Card:** Register, search, filter, approve/reject members, edit profiles, and generate flippable QR Digital Membership ID passes.
4. **Subscription Management:** Monthly/Annual subscription plans, overdue alerts, mock invoice settlement, digital receipts, and admin reminders.
5. **Donations & Fund Tracking:** Separate Trust pools (`ZAKAT`, `MEDICAL`, `EDUCATION`, `SADAQAH`), anonymous giving option, real-time fund progress, and receipts.
6. **Welfare Assistance Workflow:** Submit `EDUCATION`, `MEDICAL`, `FINANCIAL`, `EMERGENCY`, or `OTHER` cases; multi-stage review (`PENDING` -> `UNDER_REVIEW` -> `APPROVED` / `REJECTED` -> `DISBURSED`) with audit remarks.
7. **Events & Volunteer Hub:** Upcoming drives/camps, RSVP capacity tracking, participant lists, volunteer registration, skill profiles, duty claiming (`OPEN` -> `ASSIGNED` -> `COMPLETED`), and hour tracking.
8. **Administrator Dashboard & Visualizations:** KPI summary cards, 6-month Donations vs. Disbursed bar chart, Membership Growth SVG area chart, Fund Target vs. Collection progress bars, Welfare status/category breakdown, and Fund Utilization donut gauge.
9. **Notifications & Preferences:** Category-filtered alerts, unread badges, deep navigation links, and notification toggles.
10. **AI Trust Assistant (Simulated Prototype):** Instant English/Tamil read-only answers on active members, monthly donations, pending welfare, overdue subscriptions, and events, with refusal guardrails on administrative mutations.
11. **Spring Boot REST API + React Admin Web Portal:** Modular 10-package backend (`/api/v1/**`) documented with OpenAPI/Swagger UI.

---

## 5. Technology Stack
- **Mobile Application:** React Native, Expo (SDK 54+), TypeScript, React Navigation (Native Stack & Bottom Tabs), `react-i18next`, `react-native-svg`, `@expo/vector-icons`
- **Admin Web Dashboard:** React.js 18, TypeScript, Vite, Recharts, Lucide Icons, i18next
- **Backend API:** Java 21 LTS, Spring Boot 3.4.2, Spring Security (Stateless HS256 JWT + BCrypt), Spring Data JPA, Jakarta Bean Validation, Springdoc OpenAPI / Swagger UI
- **Database & Migrations:** PostgreSQL 16 (Docker Compose) + Flyway (`V1__init_schema.sql`, `V2__seed_sample_data.sql`) + H2 (PostgreSQL compatibility mode for automated tests)
- **Testing & Quality:** JUnit 5, Mockito unit tests across all services, `@SpringBootTest` / `MockMvc` API integration suite, TypeScript strict checking (`tsc --noEmit`), Vite & Expo bundle exports

---

## 6. Illustrative Development Timeline (12-Week Production Roadmap)
| Phase | Duration | Deliverables |
|---|---|---|
| **Phase 1: Discovery & UI/UX** | Weeks 1–2 | Requirements, Trust workflows, emerald/gold design system, wireframes, Tamil/English taxonomy |
| **Phase 2: Mobile Core & RBAC** | Weeks 3–5 | Navigation architecture, 5 role experiences, Digital ID QR, Membership, Subscriptions, Donations, Welfare, Events/Volunteers |
| **Phase 3: Backend & Database** | Weeks 6–8 | PostgreSQL schema + Flyway, Java 21 / Spring Boot 3 modular services, JWT RBAC, OpenAPI docs, unit/API tests |
| **Phase 4: Integration & Web Admin** | Weeks 9–10 | Mobile REST client integration, offline fallback handling, React.js Admin Dashboard & charts |
| **Phase 5: QA, Security & Pilot** | Weeks 11–12 | Device testing (Android/iOS), accessibility & Tamil proofreading, Play Store / Internal App Sharing release |

---

## 7. Estimated Development & Operating Cost (Illustrative Indian Nonprofit Scale)
- **MVP Prototype Delivery (Academic / Competition Team):** Minimal direct cash outlay (~₹15,000 – ₹35,000 for Google Play Console registration, Apple Developer enrollment, test devices, and managed cloud staging).
- **Commercial Agency Build Estimate (if outsourced end-to-end):** ~₹4,50,000 – ₹7,50,000 (covering Mobile UI/UX, React Native app, Spring Boot API, Admin Web portal, and QA).
- **Estimated Monthly Cloud Hosting (Production):** ~₹2,500 – ₹5,500/month (managed PostgreSQL + containerized Spring Boot API + static Web Admin hosting + automated backups; excludes payment gateway per-transaction fees if Razorpay/UPI Collect is added later).

---

## 8. Future Enhancements
1. **Live UPI / Razorpay Payment Gateway & Automated 80G Tax Receipts:** Verified webhooks and PDF receipts sent via WhatsApp/email.
2. **Offline-First Field Camp Mode:** Encrypted local SQLite queue for volunteer verification and ration distribution in low-connectivity rural camps.
3. **Push Notifications (FCM / Expo Push):** Instant alerts for subscription dues, emergency drives, and welfare decisions.
4. **Secure Document Uploads:** S3-compatible encrypted storage for beneficiary medical bills and scholarship bonafide certificates.
5. **Production RAG AI Trust Assistant:** Server-side LLM orchestration querying read-only PostgreSQL views with strict audit logging.

---

## 9. Polished 7–10 Minute Competition Demonstration Flow (Target: 8 Min Demo + 2 Min Q&A)

### Pre-Demo Checklist (2 minutes before stage)
- Mobile app open at the **Welcome** screen (or **Splash** -> **Welcome**) in **Demo Mode**.
- Optional backup tab: `http://localhost:8080/swagger-ui.html` (if live backend is running) and React Admin Web portal (`admin-web`).

### Timed Script

- **[0:00 – 1:00] Hook, Problem & Brand Identity (Splash -> Welcome -> Login)**
  - Launch app from the **EMAN NALAM** app icon -> show the emerald-and-gold **Splash Screen** transitioning smoothly to **Welcome**.
  - State the problem concisely: fragmented spreadsheets, paper receipts, lack of beneficiary privacy, and language barriers.
  - Tap the top language switcher (**EN -> தமிழ்**) to prove instant Tamil localization across headings and buttons; toggle back or continue bilingually.

- **[1:00 – 2:15] Role-Based Access & Member Digital ID (`MEMBER` Role)**
  - On **Login**, tap **Instant Preview** for **Trust Member** (`Mohamed Yusuf`).
  - Point out the role-specific Member Home summary and clean 5-tab bar (no admin-only screens exposed).
  - Open **Digital Membership ID**, show QR verification badge, flip card (**View Verification Details**), and tap **Copy Member Code**.

- **[2:15 – 3:30] Subscriptions & Charitable Donations (`MEMBER` / `DONOR`)**
  - Open **Subscriptions**, highlight `PAID` vs `DUE` / `OVERDUE` breakdown, tap **Pay Now** on December invoice -> show instant generated receipt (`EM-RCP-...`).
  - Switch role or open **Donations**, select **Zakat / Medical** fund, donate ₹5,000 (show **Anonymous Well-Wisher** toggle), confirm -> display instant **Donation Receipt** and incremented fund total.

- **[3:30 – 4:45] Beneficiary Privacy & Welfare Workflow (`BENEFICIARY` -> `ADMIN`)**
  - Sign in as **Welfare Beneficiary** (`Syed Ibrahim`): open **Welfare Assistance** — note they ONLY see their own cases; demonstrate submitting an Education/Medical aid application.
  - Switch role to **Trust Administrator** (`Haji Abdul Rahman`): open **Welfare Assistance**, filter `Pending`, open case, add reviewer remarks, and **Approve** — timeline history updates immediately.

- **[4:45 – 6:00] Community Events & Volunteer Hub (`ADMIN` & `VOLUNTEER`)**
  - Open **Events & Announcements**, open *Monthly Food Kit Distribution Drive*, tap **Register / RSVP**, view participants & assigned volunteers.
  - Open **Volunteer Hub**, show volunteer skill profiles & logged hours, claim or complete an open duty and show hours update.

- **[6:00 – 7:15] Executive Reports & Visual Analytics (`ADMIN`)**
  - Open **Reports & Statistics**: walk through the 6 KPI tiles, **Donations vs. Disbursed** paired bar chart, **Membership Growth (+39%)** SVG area chart, **Trust Fund Collection vs. Target** progress bars, and **Fund Utilization** donut ring.
  - Briefly demonstrate **Preview UI States (`Loading / Empty / Error`)** bar to show resilience engineering.

- **[7:15 – 8:15] AI Trust Assistant & Guardrail Demo (`ADMIN`)**
  - Tap the **AI Trust Assistant** shortcut (sparkles icon on Admin Home):
  - Tap **"How many active members do we have?"** and **"How much donation was collected this month?"** — show `"Simulated • Sample Data"` transparency tag.
  - Tap **"Approve the pending welfare application"** — highlight the amber **Read-Only Guardrail** refusal proving AI cannot execute admin or financial mutations.

- **[8:15 – 9:00] Full-Stack Architecture Close**
  - Briefly show **Settings -> Live API (JWT)** toggle (proving prototype + Spring Boot 3 / Java 21 / PostgreSQL architecture with centralized API error handling & mock fallback) and wrap up for Judges' Q&A.
