# EMAN NALAM (ஈமான் நலம்) — Architecture & Development Plan

**Organization:** Emaniya Mottukal Charitable Trust  
**Platforms:** Mobile App (React Native + Expo), Admin Dashboard (React.js), Backend API (Java 21 + Spring Boot 3 + PostgreSQL)

---

## 1. System Overview

```text
+---------------------------+       +---------------------------+
|   Mobile App (Expo/RN)    |       |  Admin Web (React + Vite) |
|  Members, Donors, Benef., |       |   Trust Administrators    |
|   Volunteers, Quick Admin |       |   Analytics & Approvals   |
+-------------+-------------+       +-------------+-------------+
              |                                   |
              |  Service Layer (Mock / REST API)  |
              +-----------------+-----------------+
                                |
                                v
              +-----------------------------------+
              |  Spring Boot 3 REST API (Java 21) |
              |   Stateless JWT + RBAC Security   |
              +-----------------+-----------------+
                                |
                                v
              +-----------------------------------+
              |     PostgreSQL (Flyway Managed)   |
              +-----------------------------------+
```

> **Prototype Mode Note:** During Phases 1–3 (Mobile) and Phase 4 (Admin Web), the `services/` layer runs against typed in-memory/mock sample data labeled explicitly as prototype data. No screen claims mock data is connected to a live backend until Phase 6 integration.

---

## 2. User Roles & Permissions

| Role | Code | Mobile Access | Admin Web Access |
| :--- | :--- | :--- | :--- |
| Trust Administrator | `ADMIN` | Overview, quick approvals, events, alerts | Full access to all modules & reports |
| Member | `MEMBER` | Dashboard, Digital ID, Subscriptions, Events, Alerts | — |
| Donor | `DONOR` | Dashboard, Donations & Fund Tracking, Events, Alerts | — |
| Welfare Beneficiary | `BENEFICIARY` | Dashboard, Welfare Applications & Status, Events, Alerts | — |
| Volunteer | `VOLUNTEER` | Dashboard, Volunteer Drives & Hour Logs, Events, Alerts | — |

---

## 3. Visual Identity & Design Tokens

- **Primary Emerald:** `#0F6B4E` (Deep Trust Green: `#0A4D38`)
- **Surface & Background:** Crisp White `#FFFFFF`, Warm Ivory `#F7FAF8`
- **Accent Gold:** Subtle Gold `#C89D3C` (Soft Gold Tint: `#FBF5E6`)
- **Typography:** Clean sans-serif hierarchy with generous line heights for Tamil (`ta`) and English (`en`) legibility
- **Islamic-Inspired Identity:** Subtle geometric arch headers, crescent/star micro-accents, calm symmetry, respectful phrasing (*Assalamu Alaikum* / *அஸ்ஸலாமு அலைக்கும்*)

---

## 4. Implementation Phases

1. **Phase 1:** Project scaffold, Expo mobile foundation, theme tokens, `en`/`ta` i18n, shared state views (loading/empty/error), role-preview auth, navigation shell.
2. **Phase 2:** Mobile Dashboard, Member Directory/Profile, Digital Membership ID (QR), Subscription Management, Notifications.
3. **Phase 3:** Mobile Donations & Fund Tracking, Welfare Assistance Applications, Events & Announcements, Volunteer Management, Summary Reports.
4. **Phase 4:** Admin Web Dashboard (`admin-web/`) with Recharts analytics and approval workflows.
5. **Phase 5:** Java 21 + Spring Boot 3 REST API + PostgreSQL (`backend/`) + Flyway + JWT RBAC.
6. **Phase 6:** End-to-end API integration, validation, and competition polish.
