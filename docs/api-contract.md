# EMAN NALAM (ஈமான் நலம்) — REST API Contract (`/api/v1`)

Base URL (local dev): `http://localhost:8080/api/v1`  
OpenAPI / Swagger UI (when backend runs): `http://localhost:8080/swagger-ui.html`  
OpenAPI JSON spec: `http://localhost:8080/v3/api-docs`

## 1. Authentication (`auth`)
- `POST /auth/login` — Body `{ "email": "...", "password": "..." }` -> Returns `{ token, email, fullName, role }`
- `POST /auth/register` — Body `{ "fullName": "...", "email": "...", "password": "...", "role": "MEMBER|DONOR|BENEFICIARY|VOLUNTEER" }` -> Returns `201 Created` `{ token, email, fullName, role }`
- `GET /auth/me` — Bearer JWT -> Current authenticated user summary

## 2. Users & Roles (`users`)
- `GET /users` (`ROLE_ADMIN`) — List user accounts (without password hashes)
- `GET /users/{id}` (`ROLE_ADMIN`) — Get user account summary
- `GET /users/roles` (`ROLE_ADMIN`) — List supported platform roles
- `PATCH /users/{id}/role` (`ROLE_ADMIN`) — Assign a role (`ADMIN`, `MEMBER`, `DONOR`, `BENEFICIARY`, `VOLUNTEER`)
- `PATCH /users/{id}/status` (`ROLE_ADMIN`) — Enable or disable an account

## 3. Membership (`membership`)
- `GET /members?status=&query=` — List, filter, or search trust members
- `GET /members/{id}` — Individual member profile
- `GET /members/{id}/card` — Digital membership ID card payload with `qrPayload`
- `POST /members` (`ROLE_ADMIN`) — Register member
- `PUT /members/{id}` (`ROLE_ADMIN`) — Update member details
- `PATCH /members/{id}/verify` (`ROLE_ADMIN`) — Approve & verify pending member
- `PATCH /members/{id}/reject` (`ROLE_ADMIN`) — Reject/deactivate member

## 4. Subscriptions (`subscriptions`)
- `GET /subscriptions?status=` — List subscription invoices (`PAID`, `DUE`, `OVERDUE`)
- `POST /subscriptions` (`ROLE_ADMIN`) — Create a subscription invoice
- `POST /subscriptions/{id}/pay` — Record subscription payment & generate receipt

## 5. Donations & Funds (`donations`)
- `GET /funds` — List trust funds (`ZAKAT`, `MEDICAL`, `EDUCATION`, `SADAQAH`)
- `GET /donations?category=` — List donations ledger
- `POST /donations` — Create donation & increment fund raised balance transactionally
- `GET /donations/{id}/receipt` — Retrieve donation receipt details

## 6. Welfare Assistance (`welfare`)
- `GET /welfare?status=` — List welfare assistance applications (sensitive applicant fields masked for non-Admin/non-Beneficiary roles)
- `POST /welfare` (`ADMIN`, `BENEFICIARY`, `MEMBER`) — Submit new welfare assistance application
- `PATCH /welfare/{id}/status` (`ROLE_ADMIN`) — Advance welfare status (`PENDING`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `DISBURSED`)

## 7. Events (`events`)
- `GET /events` — List events & announcements
- `GET /events/{id}` — View event details
- `POST /events` (`ROLE_ADMIN`) — Create event or circular
- `PUT /events/{id}` (`ROLE_ADMIN`) — Update event details
- `POST /events/{id}/rsvp` — RSVP to event (enforces capacity limit)

## 8. Volunteers (`volunteers`)
- `GET /volunteers/tasks?status=` — List volunteer duties
- `POST /volunteers/tasks` (`ROLE_ADMIN`) — Create volunteer duty
- `PATCH /volunteers/tasks/{id}/assign` (`ROLE_ADMIN`) — Assign volunteer to task
- `POST /volunteers/tasks/{id}/accept` (`ADMIN`, `VOLUNTEER`, `MEMBER`) — Claim open volunteer duty
- `POST /volunteers/tasks/{id}/complete` (`ADMIN`, `VOLUNTEER`, `MEMBER`) — Mark volunteer duty completed

## 9. Notifications (`notifications`)
- `GET /notifications?unreadOnly=` — List notifications
- `POST /notifications` (`ROLE_ADMIN`) — Broadcast notification
- `PATCH /notifications/{id}/read` — Mark notification read

## 10. Reports & Dashboard (`reports`)
- `GET /dashboard/summary` — Aggregated dashboard counts & fund totals
- `GET /reports/overview` (`ROLE_ADMIN`) — Comprehensive trust KPIs
- `GET /reports/financial` (`ROLE_ADMIN`) — Fund-by-fund & subscription financial report
- `GET /reports/welfare` (`ROLE_ADMIN`) — Welfare application status & disbursement summary
