# Meridian Enterprise — Business & E-Commerce Platform

Meridian Enterprise is a full-stack B2B/B2C enterprise infrastructure platform combining direct hardware & software e-commerce, advisory services, customer order tracking, role-based access control, and an executive analytics console.

---

## 1. Project Overview

Meridian bridges corporate marketing, technical product discovery, self-serve institutional procurement, and administrative operations in one cohesive TypeScript application:
- **Public Storefront & Corporate Site**: Home, About Us, Hardware & Software Catalog, Product Details with zoom & verified reviews, Enterprise Services, Contact & Global Hubs, and Order Tracking.
- **Full E-Commerce Engine**: Persistent shopping cart drawer and cart page, authenticated/guest wishlist, Zod-validated checkout, coupon/discount validation, inventory-atomic order placement, order confirmation, and fulfillment timeline tracking.
- **Customer & Admin Portals**: JWT-authenticated customer portal (order history, live tracking, wishlist, profile & password management) and an Admin Console with Recharts revenue/category analytics, product/category/inventory/order/customer management, and inquiry triage.

## 2. Problem Statement

Enterprise IT and facilities teams frequently contend with fragmented hardware vendors, opaque pricing, disconnected service inquiry forms, and zero post-purchase visibility. Meridian consolidates hardware catalog discovery, SLA-backed service consultations, real-time inventory procurement, and fleet administration into a single unified web platform.

## 3. Project Objectives

1. Deliver a modern, responsive, accessible (WCAG 2.2 AA-oriented) enterprise UI with reusable design system primitives.
2. Provide real PostgreSQL persistence via Prisma ORM, with zero-dependency local PostgreSQL execution (`@electric-sql/pglite-socket`) for seamless developer onboarding and full production PostgreSQL parity.
3. Enforce strict input validation (Zod on client and server), bcryptjs password hashing, JWT authentication, and Role-Based Access Control (`CUSTOMER` / `ADMIN`).
4. Support safe demo payment processing and optional Cloudinary media integration through documented environment variables without storing sensitive payment card details.

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router v6, Lucide React, Recharts, React Hook Form, Zod |
| **Backend** | Node.js, Express.js, TypeScript, Zod, Helmet, CORS, Express Rate Limit, Morgan, Cookie Parser |
| **Database & ORM** | PostgreSQL, Prisma ORM v6, PGlite Socket (optional embedded local PostgreSQL) |
| **Auth & Security** | `bcryptjs` (12 salt rounds), `jsonwebtoken` (JWT Bearer + HttpOnly Cookie), RBAC middleware |
| **Media & Payments** | Cloudinary SDK (with automatic safe URL demo fallback), Demo Payment Gateway Mode (Stripe-ready env config) |
| **Testing** | Vitest, Supertest, React Testing Library, JSDOM |

## 5. System Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for full diagrams and request lifecycles.

```
React (Vite + Tailwind + Framer Motion)
        │  HTTPS / REST JSON (Bearer JWT + Cookies)
        ▼
Express.js REST API (Helmet, CORS, Rate Limit, Zod Validation, RBAC)
        │  Prisma Client ORM
        ▼
PostgreSQL Database (Hosted PostgreSQL in Prod / Embedded PGlite locally)
```

## 6. Folder Structure

```
meridian-enterprise-platform/
├── client/                     # React + Vite + TypeScript frontend
│   ├── public/                 # robots.txt, sitemap.xml, favicon.svg
│   └── src/
│       ├── components/         # ui/, navigation/, products/, checkout/, auth/
│       ├── config/             # Navigation, services, leadership, stats, FAQs
│       ├── context/            # AuthContext, CartContext, WishlistContext, ToastContext
│       ├── hooks/              # useDocumentTitle, useDebounce
│       ├── layouts/            # MainLayout
│       ├── pages/              # 17 route pages (Storefront, Auth, Customer, Admin)
│       ├── services/           # Typed REST API client
│       ├── types/              # Shared TypeScript interfaces
│       └── utils/              # Currency, date, order status formatting
├── server/                     # Node.js + Express + Prisma backend
│   ├── prisma/
│   │   ├── schema.prisma       # PostgreSQL schema
│   │   ├── setupLocalDb.ts     # Embedded PG schema push helper
│   │   └── seed.ts             # Idempotent enterprise seed script
│   └── src/
│       ├── config/             # env.ts, prisma.ts
│       ├── controllers/        # auth, product, category, order, wishlist, inquiry, admin
│       ├── db/                 # embeddedPg.ts (PGlite TCP socket bridge)
│       ├── middleware/         # auth.ts, errorHandler.ts, validate.ts
│       ├── routes/             # Express route definitions
│       ├── utils/              # jwt.ts, password.ts, cloudinary.ts, logger.ts, asyncHandler.ts
│       └── validators/         # Zod request schemas
├── docs/                       # Detailed architecture, API, DB, style & workflow docs
├── docker-compose.yml          # Production PostgreSQL + API + Frontend orchestration
└── package.json                # Root workspace scripts
```

## 7. Database Schema

Core models defined in `server/prisma/schema.prisma`:
- `User`, `Category`, `Product`, `Review`, `WishlistItem`, `Coupon`, `Order`, `OrderItem`, `ServiceInquiry`, `ContactMessage`, `NewsletterSubscriber`.

Full ER relationships and field definitions are documented in [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md).

## 8. API Documentation

All endpoints are mounted under `/api`. See [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) for request/response contracts, status codes, and RBAC requirements.

## 9. Installation & Environment Configuration

### Prerequisites
- Node.js `>= 20.0.0`
- npm `>= 10.0.0`
- PostgreSQL 15+ (optional locally — embedded PostgreSQL via PGlite works out of the box when `USE_EMBEDDED_PG=true`)

### Setup Steps
```bash
# 1. Install dependencies
npm install
npm --prefix server install
npm --prefix client install

# 2. Configure environment variables
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Generate Prisma Client, push schema, and seed demo data
npm --prefix server run db:generate
npm --prefix server run db:setup
npm --prefix server run db:seed
```

### Environment Variables (`server/.env`)
| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection URI | `postgresql://postgres:postgres@127.0.0.1:54329/meridian_db?schema=public` |
| `USE_EMBEDDED_PG` | Enable local PGlite TCP server | `true` (set `false` in production) |
| `EMBEDDED_PG_PORT` | Local embedded PG port | `54329` |
| `PORT` | Express API port | `5000` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |
| `JWT_SECRET` | Secret for signing JWTs | Strong 32+ char secret |
| `JWT_EXPIRES_IN` | Token expiration | `7d` |
| `CLOUDINARY_*` | Optional Cloudinary media credentials | Empty (uses safe URL mode) |
| `STRIPE_SECRET_KEY` | Optional Stripe key | Empty (uses safe Demo Payment Mode) |

## 10. Local Development & Demo Instructions

```bash
# Start both backend (port 5000) and frontend (port 5173)
npm run dev
```

Or run separately in two terminals:
```bash
npm --prefix server run dev
npm --prefix client run dev
```

### Seeded Demo Accounts
| Role | Email | Password | Portal |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@meridian.enterprise` | `Admin@1234` | `/admin` |
| **Customer** | `alex.morgan@acme.io` | `Customer@1234` | `/dashboard` |

### Demo Promo Codes & Order Tracking
- **Coupons**: `MERIDIAN10` (10% off $200+), `ENTERPRISE20` (20% off $2,000+), `WELCOME150` ($150 off $1,000+)
- **Sample Tracking Numbers**: `MRD-261224-F631`, `MRD-261118-E527`, `MRD-261022-D418`

## 11. Testing Instructions

```bash
# Run backend API + Zod validation tests
npm --prefix server run test

# Run frontend component + CartContext tests
npm --prefix client run test

# Build production artifacts
npm --prefix server run build
npm --prefix client run build
```

## 12. Deployment Instructions

1. Provision a managed PostgreSQL instance (Neon, Supabase, AWS RDS, or Render PostgreSQL).
2. Set `USE_EMBEDDED_PG="false"`, `NODE_ENV="production"`, a strong `JWT_SECRET`, `CLIENT_URL`, and production `DATABASE_URL` on the API service.
3. Run database migrations and build:
   ```bash
   npm --prefix server run db:generate
   npm --prefix server run db:migrate:deploy
   npm --prefix server run build
   npm --prefix server run start
   ```
4. Set `VITE_API_URL` to your deployed API URL and build the frontend static bundle:
   ```bash
   npm --prefix client run build
   ```
   Serve `client/dist/` via Vercel, Netlify, Cloudflare Pages, or Nginx, or deploy the full stack via `docker-compose.yml`.

## 13. Future Enhancements

- Live Stripe PaymentIntents webhook reconciliation and PDF invoice generation.
- Multi-currency localization (USD, EUR, GBP, SGD) and automated tax calculation.
- Automated email dispatch via SMTP/Resend for order confirmations and password resets.
- Granular sub-admin permissions and audit log export.

## 14. Additional Documentation

- [Project Report](docs/PROJECT_REPORT.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Design System & Style Guide](docs/STYLE_GUIDE.md)
- [Development & User Workflows](docs/WORKFLOW.md)
