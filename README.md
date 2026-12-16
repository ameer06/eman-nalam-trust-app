# EMAN NALAM (ஈமான் நலம்) — Emaniya Mottukal Digital Platform

Centralized charitable trust platform built in modular phases:

- `mobile/` — React Native + Expo (TypeScript) mobile app for Members, Donors, Welfare Beneficiaries, Volunteers & Trust Administrators (English & Tamil)
- `admin-web/` — React.js + Vite + TypeScript + Recharts Admin Web Dashboard
- `backend/` — Java 21 + Spring Boot 3 REST API with JWT RBAC, Flyway & PostgreSQL
- `docs/` — [architecture.md](docs/architecture.md) and [api-contract.md](docs/api-contract.md)

## Quick Start

### 1. Mobile App (`mobile/`)
```bash
cd mobile
npm install
npm start
```
Runs in **Prototype Mode** (sample data) by default. Copy `.env.example` to `.env` to configure `EXPO_PUBLIC_API_BASE_URL`.

### 2. Admin Web Dashboard (`admin-web/`)
```bash
cd admin-web
npm install
npm run dev
```
Supports both **Prototype Admin Portal** sign-in and live **Spring Boot JWT** login.

### 3. Backend API (`backend/`)
1. Configure `backend/.env` from `backend/.env.example` (set `POSTGRES_PASSWORD`, `JWT_SECRET`, and optional `DEMO_USER_PASSWORD`).
2. Start PostgreSQL (`docker compose up -d`) or point `DB_URL` to your PostgreSQL instance.
3. Run the API:
```bash
cd backend
mvn spring-boot:run
```
4. Run automated integration tests (H2 PostgreSQL-compatibility mode):
```bash
cd backend
mvn test
```
