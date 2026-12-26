# Database Schema — Meridian Enterprise Platform

Defined in `server/prisma/schema.prisma` using PostgreSQL and Prisma ORM v6.

## Entity Relationship Diagram

```mermaid
erDiagram
  User ||--o{ Order : places
  User ||--o{ Review : writes
  User ||--o{ WishlistItem : saves
  Category ||--o{ Product : contains
  Product ||--o{ OrderItem : referenced_in
  Product ||--o{ Review : receives
  Product ||--o{ WishlistItem : saved_in
  Order ||--|{ OrderItem : includes
```

## Models Summary

| Model | Key Fields | Purpose |
| :--- | :--- | :--- |
| `User` | `id`, `name`, `email` (unique), `passwordHash`, `role` (`CUSTOMER`/`ADMIN`), `company`, shipping address, `resetToken` | Account identity, profile, and RBAC |
| `Category` | `id`, `name` (unique), `slug` (unique), `description`, `imageUrl` | Product taxonomy |
| `Product` | `id`, `name`, `slug` (unique), `sku` (unique), `price`, `compareAtPrice`, `stock`, `lowStockThreshold`, `rating`, `reviewCount`, `images[]`, `specifications` (Json), `tags[]`, `isFeatured`, `isActive` | Catalog items & inventory |
| `Review` | `id`, `rating`, `title`, `comment`, `isVerifiedPurchase`, `userId`, `productId` | Verified customer ratings (`@@unique([userId, productId])`) |
| `WishlistItem` | `id`, `userId`, `productId` | Persistent user shortlist (`@@unique([userId, productId])`) |
| `Coupon` | `id`, `code` (unique), `discountType` (`PERCENT`/`FIXED`), `discountValue`, `minOrderAmount`, `maxUses`, `usedCount`, `isActive` | Promotional & enterprise discount rules |
| `Order` | `id`, `orderNumber` (unique), `trackingNumber`, `status`, `paymentStatus`, `shippingAddress` (Json), `subtotal`, `discountAmount`, `taxAmount`, `shippingCost`, `totalAmount` | Transactional procurement record |
| `OrderItem` | `id`, `orderId`, `productId`, `productName`, `productSku`, `unitPrice`, `quantity`, `totalPrice` | Immutable purchase snapshot |
| `ServiceInquiry` | `id`, `name`, `email`, `company`, `serviceType`, `budgetRange`, `timeline`, `message`, `status` | B2B advisory leads |
| `ContactMessage` | `id`, `name`, `email`, `company`, `subject`, `message`, `status` | General & sales desk messages |
| `NewsletterSubscriber` | `id`, `email` (unique), `createdAt` | Briefing subscribers |

## Transactional Integrity

1. **Order Placement (`POST /api/orders`)**: Executes inside `prisma.$transaction` with conditional atomic stock decrements (`where: { id, stock: { gte: quantity } }`), coupon `usedCount` increment, and server-side price/tax/shipping calculation.
2. **Review Aggregation (`POST /api/products/:id/reviews`)**: Upserts review, checks `OrderItem` for verified purchase badge, and recalculates `Product.rating` and `Product.reviewCount` atomically.
