# Project Report — Meridian Enterprise Business & E-Commerce Platform

## 1. Executive Summary

Meridian Enterprise is a production-structured full-stack business and e-commerce platform designed to unify institutional hardware procurement, B2B infrastructure services, customer self-service tracking, and executive operational analytics.

## 2. Key Architectural Decisions

- **TypeScript End-to-End**: Shared structural discipline across React 18 frontend (`client/`) and Express.js backend (`server/`) with Zod runtime validation matching TypeScript types.
- **PostgreSQL + Prisma ORM with Zero-Friction Local Runtime**: The Prisma schema targets `postgresql` directly. Locally, `@electric-sql/pglite-socket` exposes a real PostgreSQL wire-protocol socket (`127.0.0.1:54329`) persisted to `server/prisma/pgdata` so developers and tests exercise real PostgreSQL transactions, JSON fields, and arrays without requiring Docker or a system PostgreSQL service. Switching to a hosted PostgreSQL server requires only updating `DATABASE_URL` and setting `USE_EMBEDDED_PG=false`.
- **Security by Design**:
  - Passwords hashed with `bcryptjs` (12 rounds).
  - HTTP hardening via `helmet`, CORS origin controls, and `express-rate-limit`.
  - No payment card numbers stored; Demo Payment Mode handles checkout safely unless Stripe credentials are provisioned.
  - Role-Based Access Control enforced at both React Router (`ProtectedRoute`) and Express middleware (`authenticate`, `requireAdmin`).

## 3. Implemented Modules

1. **Corporate & Marketing Experience**: Hero telemetry showcase, partner strip, animated metrics counters, About Us (mission, leadership, milestones), Enterprise Services with inquiry intake, Contact Us with interactive multi-hub map & FAQ accordion, and Newsletter subscriptions.
2. **E-Commerce Storefront**: Live catalog filtering (search, category, price bounds, stock availability, rating, sort, pagination), Product Detail gallery with zoom lightbox, technical specifications, verified reviews, Cart slide-over drawer, Cart page, Wishlist, Coupon engine, Checkout, Order Confirmation, and Order Tracking timeline.
3. **Portals & Analytics**: Customer Portal (`/dashboard`) and Admin Console (`/admin`) featuring Recharts revenue and category charts, inventory controls, category management, order fulfillment transitions, customer directory, and inquiry triage.

## 4. Verification & Quality Assurance

Automated test coverage includes:
- Backend unit tests for Zod request validators (`server/src/__tests__/validators.test.ts`).
- Backend API integration tests (`server/src/__tests__/api.test.ts`) using Supertest against live PostgreSQL (health, catalog search/filter, registration/login, RBAC 401/403/200 enforcement, coupon validation, transactional order placement with stock decrement, order tracking, and contact validation).
- Frontend unit & component tests (`client/src/__tests__/cart.test.tsx`, `client/src/__tests__/components.test.tsx`) using Vitest and React Testing Library.
