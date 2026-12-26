# API Documentation — Meridian Enterprise REST API

Base URL (local): `http://localhost:5000/api`

All responses return JSON with `{ success: boolean, message?: string, data?: ... }`.

## 1. Health
- `GET /health` — Returns `{ service, status: "operational", timestamp }`.

## 2. Authentication (`/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new `CUSTOMER` account (`name`, `email`, `password`, optional `company`, `phone`). Returns `{ user, token }` and sets `meridian_token` HttpOnly cookie. |
| `POST` | `/auth/login` | Public | Authenticate user (`email`, `password`). Returns `{ user, token }`. |
| `POST` | `/auth/logout` | Public | Clears `meridian_token` cookie. |
| `POST` | `/auth/forgot-password` | Public | Issues a 1-hour password reset token (returns `demoResetToken` when SMTP is unconfigured). |
| `POST` | `/auth/reset-password` | Public | Resets password using `{ token, password }`. |
| `GET` | `/auth/me` | Bearer/Cookie | Returns authenticated user profile. |
| `PUT` | `/auth/profile` | Bearer/Cookie | Updates user contact & shipping address fields. |
| `PUT` | `/auth/password` | Bearer/Cookie | Updates password after verifying `currentPassword`. |

## 3. Categories (`/categories`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/categories` | Public | Lists all categories with active product counts. |
| `POST` | `/categories` | Admin | Creates a new category. |
| `PUT` | `/categories/:id` | Admin | Updates category metadata. |
| `DELETE` | `/categories/:id` | Admin | Deletes an empty category (rejects if products remain). |

## 4. Products & Reviews (`/products`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | Optional | Supports `search`, `category`, `minPrice`, `maxPrice`, `inStock`, `minRating`, `featured`, `includeInactive` (Admin), `sort` (`featured`, `newest`, `price_asc`, `price_desc`, `rating`), `page`, `limit`. |
| `GET` | `/products/:slug` | Public | Fetches full product details, specifications, customer reviews, and 4 related products. |
| `POST` | `/products` | Admin | Creates a product (processes image URLs via Cloudinary or safe demo mode). |
| `PUT` | `/products/:id` | Admin | Updates product details or stock levels. |
| `DELETE` | `/products/:id` | Admin | Deletes product or archives (`isActive: false`) if linked to existing orders. |
| `POST` | `/products/:id/reviews` | Auth | Submits or updates a user review; verifies purchase history and recalculates product rating atomically. |

## 5. Orders & Coupons (`/orders`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/orders/coupons/validate` | Public | Validates `{ code, subtotal }` and computes discount amount. |
| `POST` | `/orders` | Optional | Validates stock, computes totals server-side, atomically decrements inventory, and creates order + tracking ID. |
| `GET` | `/orders/my` | Auth | Lists orders belonging to the authenticated user. |
| `GET` | `/orders/:orderNumber` | Optional | Retrieves order status, items, and tracking timeline by `MRD-...` reference. |

## 6. Wishlist (`/wishlist`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/wishlist` | Auth | Returns wishlisted products for the signed-in user. |
| `POST` | `/wishlist/:productId` | Auth | Toggles wishlist status (`{ wishlisted: boolean }`). |

## 7. Business Inquiries, Contact & Newsletter
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/services/inquire` | Public | Persists an enterprise service consultation request. |
| `POST` | `/contact` | Public | Persists a contact desk message. |
| `POST` | `/newsletter` | Public | Subscribes an email address idempotently. |

## 8. Admin Operations (`/admin`)
All endpoints require `authenticate` + `requireAdmin`.
- `GET /admin/analytics` — KPIs, `salesSeries`, `categoryBreakdown`, `orderStatusBreakdown`, `lowStockProducts`, `recentOrders`.
- `GET /admin/orders` — Lists all orders (filterable by `status`).
- `PATCH /admin/orders/:id/status` — Updates order fulfillment `status` and optional `trackingNumber`.
- `GET /admin/customers` — Lists users with order counts and total non-cancelled spend.
- `PATCH /admin/customers/:id/role` — Toggles user role (`CUSTOMER` / `ADMIN`).
- `GET /admin/inquiries` — Lists service inquiries and contact messages.
- `PATCH /admin/inquiries/:id/status` & `PATCH /admin/contacts/:id/status` — Updates triage status.
- `GET /admin/coupons` — Lists configured promotional codes.
