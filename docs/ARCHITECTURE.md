# System Architecture — Meridian Enterprise Platform

## 1. Architectural Overview

Meridian follows a decoupled three-tier client–server architecture with strict separation between presentation, business validation/controllers, and relational persistence.

```mermaid
flowchart LR
  User["Browser / Client App"] -->|"HTTPS + Vite Proxy"| Client["React 18 + Vite SPA"]
  Client -->|"REST JSON + JWT Bearer / HttpOnly Cookie"| API["Express.js API Gateway"]
  API -->|"Helmet, CORS, Rate Limit, Zod"| Controllers["Domain Controllers"]
  Controllers -->|"Prisma Client ORM"| DB[("PostgreSQL Database")]
  Controllers -.->|"Optional Credentials"| Cloud["Cloudinary / Stripe"]
```

## 2. Frontend Architecture (`client/src`)

- **Routing & Code Splitting**: `App.tsx` uses `React.lazy` and `Suspense` across 17 routes inside `MainLayout` so initial bundle payload stays lean.
- **State Management**:
  - `AuthContext`: Hydrates session via `GET /api/auth/me`, manages Bearer token + HttpOnly cookie lifecycle, exposes `isAuthenticated` and `isAdmin`.
  - `CartContext`: Persists line items in `localStorage` (`meridian_cart_v1`), enforces stock ceilings, exposes slide-over drawer controls and real-time subtotals.
  - `WishlistContext`: Synchronizes wishlists with `/api/wishlist` for signed-in users and `localStorage` for guests.
  - `ToastContext`: Global accessible notification stack (`aria-live="polite"`).
- **UI & Motion Layer**: Built on Tailwind CSS design tokens and Framer Motion wrapped in `<MotionConfig reducedMotion="user">`.

## 3. Backend Architecture (`server/src`)

- **Security Middleware Stack**: `helmet` security headers, origin-aware `cors` with credentials, `express-rate-limit` (500 req / 15 min per IP), `cookie-parser`, and `morgan` logging.
- **Validation Layer**: Every mutating route runs `validateBody(zodSchema)` middleware before invoking controllers, returning structured `400` field errors.
- **Authentication & RBAC**:
  - `authenticate`: Verifies JWT from `Authorization: Bearer` header or `meridian_token` cookie and confirms user existence in PostgreSQL.
  - `optionalAuthenticate`: Attaches user context if present without blocking guest checkout or catalog browsing.
  - `requireAdmin`: Guards `/api/admin/*` and catalog write routes to `role === 'ADMIN'`.
- **Database Strategy (`embeddedPg.ts`)**:
  - Uses standard Prisma PostgreSQL (`provider = "postgresql"`).
  - When `USE_EMBEDDED_PG=true`, boots an in-process `@electric-sql/pglite` PostgreSQL engine exposed over TCP via `PGLiteSocketServer` (`127.0.0.1:54329`) so full Postgres semantics, transactions, JSON fields, and array columns run locally with zero external dependencies.
  - In production, setting `USE_EMBEDDED_PG=false` connects Prisma directly to any managed PostgreSQL server.
