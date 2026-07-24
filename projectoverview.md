# Store Inventory Management System — Project Overview

> **Instructions for AI agents (Claude Code, Cursor, etc.):**
> This document is the single source of truth for this project. Follow it strictly.
> - Do not add features, pages, libraries, or database fields that are not listed here without asking first.
> - Do not change the tech stack listed below.
> - Build in the phase order listed under "Build Order." Do not skip ahead to a later phase.
> - When a requirement is ambiguous, ask a clarifying question instead of guessing.
> - Keep changes scoped to one feature/phase per prompt/commit. Do not silently refactor unrelated files.

---

## 1. Project Summary

Act Full Stack Senior Developer to build A full-stack Store Inventory Management System for a single store with two user roles (Admin, Staff). It covers product/inventory management, stock movement tracking, point-of-sale style sales recording with barcode lookup, a dashboard, and sales reporting.

---

## 2. Tech Stack (fixed — do not substitute)

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| ORM | Prisma |
| Database | NeonDB (Postgres) |
| Auth | Auth.js (NextAuth), credentials-based, role field on User |
| Client state | Zustand (used for POS cart / transient UI state only — not for server data) |
| Forms | React Hook Form |
| Validation | Zod (shared schemas used by both RHF resolvers and server actions/API routes) |
| Hosting | Vercel |

**Server data fetching/mutation preference:** Use Next.js Server Actions for mutations where possible. Use Route Handlers only where a Server Action doesn't fit (e.g. webhooks, file/barcode lookups called from client-side JS outside a form).

---

## 3. User Roles & Permissions

| Action | Admin | Staff |
|---|---|---|
| Log in | ✅ | ✅ |
| View dashboard | ✅ (full) | ✅ (limited: no cost/margin data) |
| Manage Products (CRUD) | ✅ | ❌ (view only) |
| Manage Categories/Suppliers (CRUD) | ✅ | ❌ (view only) |
| Record stock in/out (adjustments) | ✅ | ✅ |
| Record a sale (POS) | ✅ | ✅ |
| View sales reports | ✅ (full, incl. profit) | ✅ (limited: totals/units only, no cost/profit) |
| Manage users | ✅ | ❌ |

Auth.js session must expose `role` on the session object. Protect routes/server actions by role at the server level — do not rely on hiding UI elements alone.

---

## 4. Data Model (Prisma schema — target shape)

```prisma
enum Role {
  ADMIN
  STAFF
}

enum StockMovementType {
  IN
  OUT
  ADJUSTMENT
}

model User {
  id            String   @id @default(cuid())
  name          String
  email         String   @unique
  passwordHash  String
  role          Role     @default(STAFF)
  createdAt     DateTime @default(now())
  stockMovements StockMovement[]
  sales         Sale[]
}

model Category {
  id       String    @id @default(cuid())
  name     String    @unique
  products Product[]
}

model Supplier {
  id       String    @id @default(cuid())
  name     String
  contact  String?
  email    String?
  products Product[]
}

model Product {
  id            String   @id @default(cuid())
  name          String
  sku           String   @unique
  barcode       String?  @unique
  categoryId    String
  category      Category @relation(fields: [categoryId], references: [id])
  supplierId    String?
  supplier      Supplier? @relation(fields: [supplierId], references: [id])
  costPrice     Decimal
  sellingPrice  Decimal
  quantity      Int      @default(0)
  reorderLevel  Int      @default(5)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  stockMovements StockMovement[]
  saleItems     SaleItem[]
}

model StockMovement {
  id         String            @id @default(cuid())
  productId  String
  product    Product           @relation(fields: [productId], references: [id])
  type       StockMovementType
  quantity   Int
  reason     String?
  userId     String
  user       User              @relation(fields: [userId], references: [id])
  createdAt  DateTime          @default(now())
}

model Sale {
  id         String     @id @default(cuid())
  userId     String
  user       User       @relation(fields: [userId], references: [id])
  total      Decimal
  createdAt  DateTime   @default(now())
  items      SaleItem[]
}

model SaleItem {
  id         String  @id @default(cuid())
  saleId     String
  sale       Sale    @relation(fields: [saleId], references: [id])
  productId  String
  product    Product @relation(fields: [productId], references: [id])
  quantity   Int
  unitPrice  Decimal
}
```

Notes:
- Recording a `Sale` must create `SaleItem`s and a corresponding `StockMovement` (type `OUT`) per product, and decrement `Product.quantity`, inside a single Prisma transaction.
- Manual stock adjustments must always go through `StockMovement`, never a direct `Product.quantity` update.

---

## 5. Core Features (v1 scope)

1. **Auth** — login/logout, role-based route protection, seeded admin user.
2. **Product management** — CRUD, SKU + barcode fields, category/supplier assignment, cost & selling price, reorder level.
3. **Category & Supplier management** — simple CRUD, admin only.
4. **Stock movements** — manual stock in/out/adjustment with reason, full history log per product.
5. **Point-of-sale (Sales) flow** — barcode/SKU lookup adds item to cart (Zustand), quantity adjustable, checkout creates a Sale + decrements stock.
6. **Barcode support** — text input that accepts scanner input (scanners act as keyboard input, so a focused text field + "on Enter, lookup" pattern is sufficient — no camera/hardware integration needed for v1).
7. **Dashboard** — total products, total stock value, low-stock items list, today's sales total, recent sales feed. Role-based data (Staff sees no cost/profit figures).
8. **Sales reports** — filter by date range; totals by day/product; Admin sees profit margin, Staff sees units/revenue only.

### Explicitly out of scope for v1 (do not build unless asked)
- Multi-store/branch support
- Multi-currency
- Offline mode / PWA
- Camera-based barcode scanning (hardware scanner input only)
- Customer/CRM records
- Purchase orders to suppliers
- Email/SMS notifications

---

## 6. Page/Route Map - Make Sure to Create Proper Folder Structure for Public Assets like Images, Icons, CSS, etc..

```
/login
/dashboard                → role-aware dashboard
/products                 → list + search/filter
/products/new              → admin only
/products/[id]/edit        → admin only
/categories                → admin only
/suppliers                 → admin only
/stock                     → stock movement history + "adjust stock" form
/sales                     → POS screen (barcode/SKU entry + cart + checkout)
/sales/history              → past sales list
/reports                    → sales reports w/ date range filter
/users                       → admin only, user management
```

---

## 7. Build Order (follow in sequence — do not skip ahead)

**Phase 1 — Foundation**
- Next.js + TypeScript + Tailwind + shadcn/ui project setup
- Prisma schema (section 4) + NeonDB connection + initial migration
- Auth.js setup with credentials provider, role on session, seed one admin user

- Use this for database connection
  DATABASE_URL="postgresql://neondb_owner:npg_50cqeGanQwrj@ep-square-cake-azkeyflg-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

**Phase 2 — Core CRUD**
- Category CRUD
- Supplier CRUD
- Product CRUD (including barcode/SKU fields), with role protection

**Phase 3 — Stock Movements**
- Stock adjustment form (in/out/adjustment + reason)
- Stock movement history view per product and globally

**Phase 4 — Sales / POS**
- Barcode/SKU lookup input
- Cart state in Zustand
- Checkout server action: create Sale + SaleItems, decrement stock, log StockMovement, all in one transaction

**Phase 5 — Dashboard & Reports**
- Dashboard metrics (role-aware)
- Sales reports with date filters (role-aware fields)

**Phase 6 — Polish & Deploy**
- Form validation pass (Zod schemas on every mutation)
- Empty/error/loading states on all pages
- Deploy to Vercel, connect NeonDB production branch

Do not start a phase until the previous one is functional and reviewed.

---

## 8. Conventions

- All Zod schemas live in `/lib/validations/` and are imported by both the client form (via `zodResolver`) and the server action — never duplicate validation logic.
- All database access goes through Prisma Client in server-only files (`/lib/prisma.ts`); never import Prisma Client into a Client Component.
- Zustand stores are for client-only/transient state (e.g. POS cart) — never used to cache server data.
- Money values: use `Decimal` in Prisma/DB; convert to `number` only at the render boundary; never do currency math in floating point in the UI layer.
- Every mutation (create/update/delete) must be wrapped in role-based authorization checks server-side.
- Commit after each completed feature, not after each file edit.

---

## 9. Environment Variables (expected)

```
DATABASE_URL=
AUTH_SECRET=
AUTH_URL=
```

(Add to `.env.local`, never commit actual values.)

10. UI/UX Design


Color palette (fixed — do not substitute or invent alternate accent colors)

Token	Value	Usage
Primary	
#1F50FF	Primary buttons, active nav state, links, focus rings, key data highlights
Background	
#FFFFFF	Page and surface background (no off-white/cream)
Text primary	Black (
#000000)	Headings, primary body text
Text muted	Gray, two shades (e.g. 
#4B5563 / 
#9CA3AF)	Labels, captions, table headers, placeholders/helper text
Border/divider	Light gray (
#E5E7EB)	Table row dividers, card borders, input borders

Semantic stock-status colors, kept separate from the primary palette so status meaning stays unambiguous and doesn't visually compete with actionable elements:

Status	Color
In stock	Green (e.g. 
#1E9E5A)
Low stock	Amber (e.g. 
#C77C1E)
Out of stock	Red (e.g. 
#C24444)

Always pair status with a label/dot, never color alone.

Application notes

Cards and page background are not visually distinct via color — separate surfaces with the hairline border above, not a shadow or different fill.
Reserve 
#1F50FF for interactive/primary elements only (primary buttons, active states, links, key data highlights) — never as a large background fill or decoration.
Black for primary content/headings, gray hierarchy for secondary/meta text (timestamps, labels, helper text).
Confirm white text on the 
#1F50FF button background meets WCAG AA contrast before finalizing.

Typography

UI/body: a clean functional grotesk (Inter or IBM Plex Sans)
Data (SKU, barcode, quantity, price — everywhere these appear): monospace (IBM Plex Mono or JetBrains Mono), never used for regular UI text

Layout

Persistent collapsible sidebar + top bar
Data-dense tables as the default list pattern: sticky header, hairline row dividers, right-aligned numeric columns
Cards reserved for dashboard metrics and the POS cart, not general content

Signature element

A thin "barcode stripe" motif (uneven vertical bars) used sparingly in loading skeletons, empty states, and as a header divider on Products/Sales — max one appearance per page

Interaction

Fast, functional transitions only (150–200ms); no decorative page-load animation
Visible keyboard focus everywhere — functionally required since barcode scanners act as keyboard input
The /sales barcode input must reliably auto-refocus after every scan/action

Components

Base: shadcn/ui, restyled with the tokens above (not the default zinc theme)
Forms: label above field, inline Zod validation errors, 
#1F50FF primary actions, red destructive actions

Non-negotiables carried into every phase

Role-based field visibility (e.g. Staff never seeing cost/profit) must be enforced server-side, not hidden with CSS
Every table/list needs a real empty state, error state, and loading skeleton — not blank placeholders or generic spinners