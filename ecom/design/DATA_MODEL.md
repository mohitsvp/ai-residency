# Everloom Data Model and ERD (TODO 0.9)

Source: PRD s10, extended for decisions in `DECISIONS.md`, `ARCHITECTURE.md` and the wireframes. Database: PostgreSQL on Render, accessed only by `apps/api` through Prisma. This is the design; item 1.5 turns it into `schema.prisma` and the first migration.

## 1. Rules (PRD s10, made precise)
1. **Money** is an integer in paise (`Int`, INR). No floats, no decimals. Formatting happens in web only. Currency column kept on orders for future-proofing, always `INR` in MVP.
2. **Stock lives on the variant** as two counters: `stock` (units on hand) and `reserved` (units held by unpaid orders). Available = `stock - reserved`.
3. **Order items are snapshots.** They store product name, variant description, SKU, image URL and unit price at purchase time. They reference the live variant only for reporting and stock restore, with `ON DELETE RESTRICT`.
4. **Archive, never hard delete** anything referenced by orders. Products use `status = ARCHIVED`; variants use `active = false`. Hard delete is allowed only for products with zero orders.
5. **Prices are validated server-side** from the variant at order creation; the client never sends prices.
6. **IDs:** `cuid` strings for all tables; human-facing order numbers (`EV-100234`) come from a database sequence.
7. **Timestamps:** `createdAt` and `updatedAt` (UTC) on every table; `updatedAt` doubles as the optimistic-concurrency version for admin edits.

## 2. Entity relationship diagram
```mermaid
erDiagram
  User ||--o{ Session : has
  User ||--o{ OAuthAccount : links
  User ||--o{ PasswordResetToken : requests
  User ||--o{ Address : saves
  User ||--o{ Cart : owns
  User ||--o{ Order : places
  User ||--o{ Review : writes

  Category ||--o{ Category : parent_of
  Category ||--o{ Product : contains
  Collection }o--o{ Product : features
  Product ||--o{ ProductVariant : has
  Product ||--o{ ProductImage : has
  Product ||--o{ Review : receives
  Product ||--o{ SlugRedirect : keeps

  Cart ||--o{ CartItem : holds
  ProductVariant ||--o{ CartItem : referenced_by

  Order ||--|{ OrderItem : contains
  ProductVariant ||--o{ OrderItem : sold_as
  Order ||--o{ Payment : paid_by
  Order ||--o{ OrderStatusEvent : logs
  OrderItem ||--o| Review : verifies

  StripeEvent }o--o| Payment : processed_for
  User ||--o{ AdminAuditLog : performs
```

## 3. Tables

### Identity
| Table | Key columns | Notes |
|---|---|---|
| **User** | `id`, `email` (unique, lowercased), `name`, `passwordHash` (nullable for Google-only), `role` (`CUSTOMER`/`ADMIN`), `marketingOptIn` | argon2id hash. Email stored lowercase, unique index on it |
| **OAuthAccount** | `userId`, `provider`, `providerAccountId` (unique together) | Google sign-in |
| **Session** | `id`, `userId`, `tokenHash` (unique), `expiresAt`, `userAgent`, `ip` | Only the hash of the cookie token is stored; revoke all on password change |
| **PasswordResetToken** | `userId`, `tokenHash` (unique), `expiresAt` (60 min), `usedAt` | Single use |
| **Address** | `userId`, `fullName`, `phone`, `line1`, `line2`, `city`, `state`, `pinCode`, `isDefault` | Saved addresses only; orders copy values (rule 3) |

### Catalog
| Table | Key columns | Notes |
|---|---|---|
| **Category** | `name`, `slug` (unique), `parentId` (nullable, one level), `description`, `sortOrder`, `active` | A product has exactly one |
| **Collection** | `name`, `slug` (unique), `description`, `heroImageUrl`, `heroImageAlt`, `sortOrder`, `active` | Product to Collection is many to many via implicit join `_CollectionToProduct` (add `sortOrder` later if needed) |
| **Product** | `name`, `slug` (unique), `description`, `categoryId`, `fabric`, `fit`, `care`, `status` (`DRAFT`/`ACTIVE`/`ARCHIVED`), `featured`, `ratingAvg` (Decimal 3,2), `ratingCount`, `seoTitle`, `seoDescription`, `searchVector` | Rating fields are the cache for REV-7. `searchVector` is a generated `tsvector` (name, description, fabric, category name, variant colors), see section 6 |
| **ProductVariant** | `productId`, `sku` (unique), `size`, `colorName`, `colorHex`, `price`, `compareAtPrice` (nullable), `stock`, `reserved`, `active` | Unique `(productId, size, colorName)`. Checks in section 5 |
| **ProductImage** | `productId`, `url`, `alt`, `credit`, `creditUrl`, `colorName` (nullable), `sortOrder`, `isPrimary` | Exactly one primary per product (partial unique index). `colorName` ties an image to a variant color for the gallery |
| **SlugRedirect** | `entityType`, `oldSlug`, `productId`/`categoryId`/`collectionId`, unique `(entityType, oldSlug)` | Serves 308s from `SITEMAP_URLS.md` |

### Reviews
| Table | Key columns | Notes |
|---|---|---|
| **Review** | `productId`, `userId`, `rating` (1 to 5), `title`, `body` (max 2000), `status` (`VISIBLE`/`HIDDEN`), `orderItemId` (nullable, set for Verified buyer), `hiddenBy`, `hiddenAt` | Unique `(userId, productId)` for one review per product |

### Cart
| Table | Key columns | Notes |
|---|---|---|
| **Cart** | `userId` (nullable, unique when set), `guestTokenHash` (nullable, unique), `expiresAt` | Server-side carts so stock checks stay authoritative. Guests get an HttpOnly cookie token; on login the guest cart merges into the user cart (CRT-2) and is deleted. Guest carts expire after 30 days |
| **CartItem** | `cartId`, `variantId`, `quantity` | Unique `(cartId, variantId)`; quantity 1 to 10 and capped at available stock at read time |

### Orders and payments
| Table | Key columns | Notes |
|---|---|---|
| **Order** | `number` (unique, from sequence), `userId` (nullable), `guestEmail` (nullable), `contactEmail`, `status` (`PENDING`/`PAID`/`PACKED`/`SHIPPED`/`DELIVERED`/`CANCELLED`), `subtotal`, `shippingTotal`, `taxIncluded`, `total`, `currency`, `shippingAddress` (JSON snapshot), `shippingMethod`, `carrier`, `trackingNumber`, `trackingUrl`, `reservedUntil`, `gaClientId`, `gaSessionId` (nullable, stored only with analytics consent, for the GA4 Measurement Protocol), `purchaseEventSentAt`, `paidAt`, `shippedAt`, `deliveredAt`, `cancelledAt`, `cancelReason` | Exactly one of `userId` or `guestEmail` identifies the buyer (check constraint). `total = subtotal + shippingTotal` because GST is inclusive; `taxIncluded` is informational |
| **OrderItem** | `orderId`, `variantId` (RESTRICT), `productId`, `productName`, `variantLabel` (e.g. "Sage / M"), `sku`, `imageUrl`, `unitPrice`, `quantity`, `lineTotal` | All snapshot fields are write-once |
| **OrderStatusEvent** | `orderId`, `fromStatus`, `toStatus`, `actorType` (`SYSTEM`/`ADMIN`/`CUSTOMER`), `actorId`, `note`, `createdAt` | Append-only history log shown in admin (ADM-O2) |
| **Payment** | `orderId`, `provider` (`STRIPE`), `providerRef` (PaymentIntent id, unique), `status` (`REQUIRES_PAYMENT`/`PROCESSING`/`SUCCEEDED`/`FAILED`/`REFUNDED`/`PARTIALLY_REFUNDED`), `amount`, `currency`, `failureCode`, `refundedAmount`, `cardBrand`, `cardLast4` | Only non-sensitive display fields from Stripe. An order can have several Payment rows (retries after failure) |
| **StripeEvent** | `eventId` (unique), `type`, `processedAt`, `payloadHash` | Webhook idempotency (PAY-2): insert first, process only if the insert succeeded; replays are no-ops |

### Operations
| Table | Key columns | Notes |
|---|---|---|
| **AdminAuditLog** | `actorId`, `action`, `entityType`, `entityId`, `summary` (JSON before/after), `createdAt` | Written in the same transaction as the change |

Explicitly **not** stored: raw card data, full card numbers, CVC, unhashed passwords or tokens.

## 4. Stock lifecycle (satisfies PAY-3, CHK-5, CRT-3)
| Event | Effect | Mechanism |
|---|---|---|
| Order created (Pending) | `reserved += qty`, `Order.reservedUntil = now + 30 min` | One transaction: `UPDATE variant SET reserved = reserved + $q WHERE id = $id AND stock - reserved >= $q`; zero rows updated means insufficient stock, the whole transaction rolls back. This is what prevents overselling under concurrent checkouts |
| Webhook: payment succeeded | `stock -= qty`, `reserved -= qty`, order Paid | Single transaction with the `StripeEvent` insert |
| Payment failed (retry allowed) | No change; reservation continues | |
| Hold expired (cron every 5 min) | `reserved -= qty`, order Cancelled (system) | Only for orders still Pending past `reservedUntil` |
| Admin cancels paid or packed order | `stock += qty`, refund requested | Optional per dialog checkbox (ADM-O5) |
| Admin edits stock | Sets `stock` only; `reserved` is read-only | Rejects values below `reserved` |

Late webhook after expiry: if payment succeeds for an order already auto-cancelled, the api tries to re-reserve; if stock is gone it refunds automatically and emails the customer. This case needs a test (item 5.14).

## 5. Constraints and indexes
**Check constraints:** `price > 0`; `compareAtPrice IS NULL OR compareAtPrice > price`; `stock >= 0`; `reserved >= 0 AND reserved <= stock`; `rating BETWEEN 1 AND 5`; `quantity > 0`; order buyer identity (one of `userId`, `guestEmail`); `total = subtotal + shippingTotal`.
**Unique:** `User.email`, `ProductVariant.sku`, `(productId, size, colorName)`, `Product.slug`, `Category.slug`, `Collection.slug`, `Order.number`, `Payment.providerRef`, `StripeEvent.eventId`, `Session.tokenHash`, `Review(userId, productId)`, `CartItem(cartId, variantId)`.
**Partial unique:** one primary image per product (`WHERE isPrimary`); one open reset token not required (older tokens just expire).
**Indexes for the main queries:**
| Query | Index |
|---|---|
| PLP by collection or category, newest | `Product(status, createdAt DESC)`; `Product(categoryId, status)`; join index on collection link |
| Filters (size, color, price) | `ProductVariant(productId)`; `ProductVariant(size)`; `ProductVariant(colorName)`; `ProductVariant(price)` |
| Search | GIN on `Product.searchVector`; `pg_trgm` GIN on `Product.name` for the ILIKE fallback |
| Order history | `Order(userId, createdAt DESC)`; `Order(guestEmail)` |
| Admin orders | `Order(status, createdAt)`; `Order(contactEmail)`; unique `number` |
| Expiry cron | `Order(status, reservedUntil)` partial on `status = 'PENDING'` |
| Reviews | `Review(productId, status, createdAt DESC)` |
| Sessions cleanup | `Session(expiresAt)` |

## 6. Search design (SRC-2, SRC-6)
`Product.searchVector` is maintained by a database trigger (Prisma cannot declare generated tsvector, so this is a raw SQL migration) combining weighted fields: name (A), category and fabric (B), description and variant color names (C). Queries use `websearch_to_tsquery('english', q)` ranked by `ts_rank`, with a `name ILIKE '%q%'` (trigram indexed) fallback when full-text returns nothing. Active products only. Refresh the vector when a product, category name or variant color changes.

## 7. Prisma schema outline
```prisma
enum Role            { CUSTOMER ADMIN }
enum ProductStatus   { DRAFT ACTIVE ARCHIVED }
enum ReviewStatus    { VISIBLE HIDDEN }
enum OrderStatus     { PENDING PAID PACKED SHIPPED DELIVERED CANCELLED }
enum PaymentStatus   { REQUIRES_PAYMENT PROCESSING SUCCEEDED FAILED REFUNDED PARTIALLY_REFUNDED }
enum ActorType       { SYSTEM ADMIN CUSTOMER }

model User {
  id             String   @id @default(cuid())
  email          String   @unique
  name           String
  passwordHash   String?
  role           Role     @default(CUSTOMER)
  marketingOptIn Boolean  @default(false)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  sessions  Session[]  oauth OAuthAccount[]  resets PasswordResetToken[]
  addresses Address[]   carts Cart[]  orders Order[]  reviews Review[]
}

model Category {
  id String @id @default(cuid())
  name String
  slug String @unique
  parentId String?
  parent   Category?  @relation("CategoryTree", fields: [parentId], references: [id])
  children Category[] @relation("CategoryTree")
  description String?
  sortOrder Int @default(0)
  active Boolean @default(true)
  products Product[]
}

model Collection {
  id String @id @default(cuid())
  name String
  slug String @unique
  description String?
  heroImageUrl String?
  heroImageAlt String?
  sortOrder Int @default(0)
  active Boolean @default(true)
  products Product[]
}

model Product {
  id String @id @default(cuid())
  name String
  slug String @unique
  description String
  categoryId String
  category Category @relation(fields: [categoryId], references: [id])
  collections Collection[]
  fabric String?
  fit String?
  care String?
  status ProductStatus @default(DRAFT)
  featured Boolean @default(false)
  ratingAvg Decimal @default(0) @db.Decimal(3, 2)
  ratingCount Int @default(0)
  seoTitle String?
  seoDescription String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  variants ProductVariant[]
  images ProductImage[]
  reviews Review[]
  @@index([status, createdAt(sort: Desc)])
  @@index([categoryId, status])
}

model ProductVariant {
  id String @id @default(cuid())
  productId String
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  sku String @unique
  size String
  colorName String
  colorHex String
  price Int
  compareAtPrice Int?
  stock Int @default(0)
  reserved Int @default(0)
  active Boolean @default(true)
  cartItems CartItem[]
  orderItems OrderItem[]
  @@unique([productId, size, colorName])
  @@index([price])
}

model ProductImage {
  id String @id @default(cuid())
  productId String
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  url String
  alt String
  credit String?
  creditUrl String?
  colorName String?
  sortOrder Int @default(0)
  isPrimary Boolean @default(false)
}

model Review {
  id String @id @default(cuid())
  productId String
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  userId String
  user User @relation(fields: [userId], references: [id])
  orderItemId String? @unique
  orderItem OrderItem? @relation(fields: [orderItemId], references: [id])
  rating Int
  title String?
  body String?
  status ReviewStatus @default(VISIBLE)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  @@unique([userId, productId])
  @@index([productId, status, createdAt(sort: Desc)])
}

model Cart {
  id String @id @default(cuid())
  userId String? @unique
  user User? @relation(fields: [userId], references: [id])
  guestTokenHash String? @unique
  expiresAt DateTime?
  items CartItem[]
  updatedAt DateTime @updatedAt
}

model CartItem {
  id String @id @default(cuid())
  cartId String
  cart Cart @relation(fields: [cartId], references: [id], onDelete: Cascade)
  variantId String
  variant ProductVariant @relation(fields: [variantId], references: [id])
  quantity Int
  @@unique([cartId, variantId])
}

model Order {
  id String @id @default(cuid())
  number String @unique          // EV-100234, generated from a DB sequence
  userId String?
  user User? @relation(fields: [userId], references: [id])
  guestEmail String?
  contactEmail String
  status OrderStatus @default(PENDING)
  subtotal Int
  shippingTotal Int
  taxIncluded Int
  total Int
  currency String @default("INR")
  shippingAddress Json
  shippingMethod String
  carrier String?
  trackingNumber String?
  trackingUrl String?
  reservedUntil DateTime?
  gaClientId String?
  gaSessionId String?
  purchaseEventSentAt DateTime?
  paidAt DateTime?  shippedAt DateTime?  deliveredAt DateTime?  cancelledAt DateTime?
  cancelReason String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  items OrderItem[]  payments Payment[]  events OrderStatusEvent[]
  @@index([userId, createdAt(sort: Desc)])
  @@index([status, createdAt])
  @@index([contactEmail])
}

model OrderItem {
  id String @id @default(cuid())
  orderId String
  order Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
  variantId String
  variant ProductVariant @relation(fields: [variantId], references: [id], onDelete: Restrict)
  productId String
  productName String
  variantLabel String
  sku String
  imageUrl String?
  unitPrice Int
  quantity Int
  lineTotal Int
  review Review?
}

model Payment {
  id String @id @default(cuid())
  orderId String
  order Order @relation(fields: [orderId], references: [id])
  provider String @default("STRIPE")
  providerRef String @unique
  status PaymentStatus
  amount Int
  currency String @default("INR")
  failureCode String?
  refundedAmount Int @default(0)
  cardBrand String?
  cardLast4 String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model OrderStatusEvent {
  id String @id @default(cuid())
  orderId String
  order Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
  fromStatus OrderStatus?
  toStatus OrderStatus
  actorType ActorType
  actorId String?
  note String?
  createdAt DateTime @default(now())
}

model StripeEvent { eventId String @id  type String  processedAt DateTime @default(now()) }
model Address { id String @id @default(cuid())  userId String  user User @relation(fields: [userId], references: [id], onDelete: Cascade)  fullName String  phone String  line1 String  line2 String?  city String  state String  pinCode String  isDefault Boolean @default(false) }
model Session { id String @id @default(cuid())  userId String  user User @relation(fields: [userId], references: [id], onDelete: Cascade)  tokenHash String @unique  expiresAt DateTime  @@index([expiresAt]) }
model OAuthAccount { id String @id @default(cuid())  userId String  user User @relation(fields: [userId], references: [id], onDelete: Cascade)  provider String  providerAccountId String  @@unique([provider, providerAccountId]) }
model PasswordResetToken { id String @id @default(cuid())  userId String  user User @relation(fields: [userId], references: [id], onDelete: Cascade)  tokenHash String @unique  expiresAt DateTime  usedAt DateTime? }
model SlugRedirect { id String @id @default(cuid())  entityType String  oldSlug String  targetId String  @@unique([entityType, oldSlug]) }
model AdminAuditLog { id String @id @default(cuid())  actorId String  action String  entityType String  entityId String  summary Json?  createdAt DateTime @default(now()) }
```
Compact one-line models above are shorthand; expand them when writing the real schema. Raw SQL migrations are needed for check constraints, partial indexes, the tsvector trigger, the order-number sequence and `pg_trgm`.

## 8. Seed data requirements (feeds item 1.6)
About 20 Active products across 3 to 4 categories and the 3 named collections; 3 to 6 variants each (sizes XS to XL, 2 to 3 colors, a few at stock 0 and a few at 1 to 3 for low-stock testing); 3 to 5 Unsplash images each with alt and credit; 40+ sample reviews across products so averages vary; 1 admin and 2 customer users; a few orders in each status for admin and account screens.

## 9. Open points
- **GST rates and invoice fields** (GSTIN, HSN codes) are not modeled; confirm with the business whether invoices are required at launch.
- **Reserved timeout (30 min)** and **cart expiry (30 days)** are my defaults.
- **Variant model** is size x color only; fabrics and fits are product-level. Revisit if the catalog needs more option types.
- **Rating average** cached as decimal; recompute from visible reviews inside the same transaction that changes a review.
