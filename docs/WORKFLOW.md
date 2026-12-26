# Application Workflows — Meridian Enterprise Platform

## 1. End-to-End Procurement Workflow

```mermaid
sequenceDiagram
  actor Buyer
  participant Catalog as Catalog & Detail UI
  participant Cart as CartContext (LocalStorage)
  participant Checkout as CheckoutPage
  participant API as POST /api/orders
  participant DB as PostgreSQL (Prisma)

  Buyer->>Catalog: Filter, search, inspect specs
  Buyer->>Cart: Add items (quantity capped by stock)
  Buyer->>Checkout: Enter address & apply coupon (MERIDIAN10)
  Checkout->>API: Validate coupon & submit order payload
  API->>DB: Transaction: check stock, decrement inventory, create Order + OrderItems
  DB-->>API: Confirmed Order (MRD-XXXXXX + TRK-XXXXXXXX)
  API-->>Checkout: 201 Created
  Checkout->>Buyer: Clear cart & show Order Confirmation + Timeline
```

## 2. Authentication & RBAC Flow

1. **Registration / Sign-In**: Passwords are hashed using `bcryptjs` (12 rounds). Upon verification, the backend signs a JWT (`JWT_SECRET`, `7d` default) and sets both an `HttpOnly` cookie (`meridian_token`) and JSON `token` for SPA Bearer requests.
2. **Route Protection**:
   - Frontend `ProtectedRoute` checks `AuthContext` before rendering `/dashboard` or `/admin`.
   - Backend `authenticate` + `requireAdmin` verify JWT signatures and database user roles on every privileged API call.
3. **Password Recovery**: `POST /api/auth/forgot-password` generates a cryptographically random 48-char hex token valid for 1 hour (`resetTokenExp`). Without SMTP configured, `demoResetToken` is safely surfaced in the UI for local testing.

## 3. Admin Fulfillment & Inventory Workflow

1. Admin signs in (`admin@meridian.enterprise`) and opens `/admin`.
2. **Analytics Tab** aggregates live PostgreSQL orders into monthly revenue series and category bar charts.
3. **Products & Inventory Tab** allows instant stock adjustments, new SKU creation, editing, and safe archival of products referenced by historical orders.
4. **Orders Tab** advances orders from `CONFIRMED` -> `PROCESSING` -> `SHIPPED` -> `DELIVERED`, immediately updating the customer's `/track-order` and `/dashboard` timelines.
