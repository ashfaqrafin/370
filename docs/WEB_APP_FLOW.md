# UrbanLogix Web App Flow (Full Explanation)

This document explains every major part of the app: how the frontend and backend connect, how database (SQL) works via Prisma, and how each feature flows from button click to database change.

## 1) Big picture: how the app works

- The UI is built with Next.js App Router in the `app/` folder.
- API endpoints live in `app/api/*` and are called from the UI using `fetch`.
- Auth is handled by NextAuth (credentials login).
- Database access is handled by Prisma, which generates SQL for PostgreSQL.

Basic request flow:

1. User clicks a button on a page.
2. The page runs `fetch('/api/...')` with JSON data.
3. The API route checks auth/role and calls Prisma.
4. Prisma generates SQL and reads/writes PostgreSQL.
5. API returns JSON; UI updates state.

## 2) Project structure summary

Top-level folders and what they do:

- `app/`: All pages (frontend) and route handlers (backend).
- `components/`: Shared UI building blocks.
- `lib/`: Shared backend helpers (auth, prisma, utilities).
- `prisma/`: Database schema and seed script.
- `public/`: Static assets served by Next.js.
- `types/`: TypeScript module augmentation (NextAuth).
- `Images/`: Additional assets (not referenced directly by code in this doc).

## 3) Runtime architecture

- **Frontend**: React components under `app/` (client or server components).
- **Backend**: Next.js route handlers in `app/api`.
- **Auth**: NextAuth credentials provider with JWT session.
- **Database**: PostgreSQL accessed via Prisma Client.
- **Role protection**: Middleware and per-route checks.

## 4) Configuration and tooling

### package.json
- Scripts: `dev`, `build`, `start`, `lint`, and Prisma commands.
- Dependencies: Next.js 16, React 19, NextAuth, Prisma, pg.

### next.config.ts
- Default config object (no custom behavior yet).

### tsconfig.json
- Strict TypeScript mode, path alias `@/*` -> project root.

### eslint.config.mjs
- Next.js core web vitals rules + TypeScript rules.
- Ignores `.next/`, `build/`, etc.

### postcss.config.mjs
- Uses `@tailwindcss/postcss` to enable Tailwind CSS.

### prisma.config.ts
- Prisma config uses `DATABASE_URL` from env.

### next-env.d.ts
- Generated Next.js type declarations; should not be edited.

### types/next-auth.d.ts
- Extends `Session`, `User`, and `JWT` types with `activeRole`, `senderID`, `courierID`.

## 5) Styling system

### app/globals.css
- Sets base styles for HTML and body.
- Defines component classes like `.btn-primary`, `.card`, `.input`, `.badge`, `.stat-card`.
- Tailwind CSS is used alongside these custom classes.

## 6) Shared layout and providers

### app/layout.tsx
- Wraps the entire app.
- Uses `Providers` to inject the NextAuth `SessionProvider`.

### app/providers.tsx
- `SessionProvider` makes session data available on client pages.

### components/layout/DashboardLayout.tsx
- Shared dashboard shell for sender/courier/admin pages.
- Handles sidebar navigation and top bar.
- Shows role-specific nav links.
- Provides `signOut()` action.

## 7) Auth and session flow

### lib/auth.ts
- Uses NextAuth credentials provider.
- On login:
  - Finds the user by email.
  - Uses `bcrypt.compare()` to verify password hash.
  - Returns user info with role and IDs.
- JWT callback stores `activeRole`, `senderID`, `courierID`.
- Session callback exposes these values to the UI.

### app/api/auth/[...nextauth]/route.ts
- Wires NextAuth into API routes.

### app/login/page.tsx
- Uses `signIn('credentials')`.
- On success, redirects to `/dashboard`.

### app/register/page.tsx
- Calls `POST /api/register`.
- Redirects to `/login?registered=true`.

### middleware.ts
- Checks logged-in user role and redirects if unauthorized.
- Protects `/dashboard`, `/sender`, `/courier`, `/admin` routes.

## 8) Database schema (SQL via Prisma)

### prisma/schema.prisma

Core models:

- **User**: Login identity, email, password hash, activeRole.
- **Sender**: Sender profile linked 1:1 to User.
- **FreelanceCourier**: Courier profile linked 1:1 to User.
- **DeliveryOrder**: Main order record. Links to sender, courier, parcel, hubs.
- **Parcel**: Weight, item type, handling flags.
- **TrackingMilestone**: Status history for orders.
- **Transaction**: Escrow record for payment.
- **CourierLedger**: Wallet ledger entries.
- **Rating**: Sender/recipient ratings of couriers.
- **UrbanHub**: Hubs with capacity and zone.
- **Zone**: Zone grouping for hubs and couriers.
- **IncentiveMultiplier**: Pricing multipliers for zones.

### How SQL is generated
- Prisma turns queries like `prisma.deliveryOrder.findMany(...)` into SQL `SELECT` with joins.
- Prisma turns `create()` into SQL `INSERT`.
- Prisma turns `update()` into SQL `UPDATE`.
- `prisma.$transaction(...)` wraps multiple SQL statements in a single transaction so they either all succeed or all fail together.

## 9) Seed data

### prisma/seed.ts
- Clears tables in correct dependency order.
- Creates zones, hubs, multipliers.
- Creates demo users (admin, sender, courier).
- Creates demo orders and milestones.
- Sets escrow transaction and courier ledger entry for delivered order.

## 10) Backend API routes (all endpoints)

### Auth and account

- `POST /api/register` (app/api/register/route.ts)
  - Creates User and Sender/Courier profile.

- `GET /api/profile` (app/api/profile/route.ts)
  - Returns User + sender/courier details.

- `PATCH /api/profile`
  - Updates phone, pickup address, vehicle, availability.

### Orders

- `GET /api/orders` (app/api/orders/route.ts)
  - Returns orders for current user (sender or courier).
  - Supports optional `?status=` filter.

- `POST /api/orders`
  - Creates Parcel + DeliveryOrder + TrackingMilestone + Transaction.
  - Calculates distance and dynamic price.

- `GET /api/orders/:id` (app/api/orders/[id]/route.ts)
  - Returns full order details with relations.

- `POST /api/orders/:id/accept` (app/api/orders/[id]/accept/route.ts)
  - Courier accepts a pending order.
  - Sets courierID and status ASSIGNED.

- `PATCH /api/orders/:id/status` (app/api/orders/[id]/status/route.ts)
  - Moves order status forward.
  - On DELIVERED: releases escrow, credits wallet, writes ledger.

### Courier

- `GET /api/courier/available` (app/api/courier/available/route.ts)
  - Returns PENDING orders available for courier.
  - Filters out certified-only orders if courier is not certified.

- `GET /api/courier/earnings` (app/api/courier/earnings/route.ts)
  - Returns courier wallet, ledger, and summary.

### Admin

- `GET /api/admin/analytics` (app/api/admin/analytics/route.ts)
  - Returns aggregated stats: totals, counts, groupBy, hub stats, zone stats.

- `GET /api/admin/all-orders` (app/api/admin/all-orders/route.ts)
  - Returns all orders with full relations.

### Hubs and zones

- `GET /api/hubs` (app/api/hubs/route.ts)
  - Returns all hubs with their zones.

- `GET /api/zones` (app/api/zones/route.ts)
  - Returns zones and active multipliers.

### Public tracking

- `GET /api/track/:id` (app/api/track/[id]/route.ts)
  - Public order tracking view (no auth).

### Ratings

- `POST /api/ratings` (app/api/ratings/route.ts)
  - Saves rating and recalculates courier trust index.

### Not implemented placeholders

- `app/api/profile/role/` exists in the tree but has no route handler.
- `app/api/hubs/nearest/` exists in the tree but has no route handler.

## 11) Frontend pages and their API usage

### Public landing
- `app/page.tsx` shows the marketing landing page. No API calls.

### Login and register
- `app/login/page.tsx` -> uses NextAuth signIn.
- `app/register/page.tsx` -> `POST /api/register`.

### Dashboard redirect
- `app/dashboard/page.tsx` -> redirects by role (ADMIN/COURIER/SENDER).

### Sender pages
- `app/sender/page.tsx` -> `GET /api/orders`.
- `app/sender/orders/page.tsx` -> `GET /api/orders`.
- `app/sender/orders/new/page.tsx` -> `GET /api/hubs` and `POST /api/orders`.
- `app/sender/orders/[id]/page.tsx` -> `GET /api/orders/:id`, `POST /api/ratings`.

### Courier pages
- `app/courier/page.tsx` -> `GET /api/profile`, `GET /api/orders`, `GET /api/courier/available`.
- `app/courier/available/page.tsx` -> `GET /api/courier/available`, `POST /api/orders/:id/accept`.
- `app/courier/my-orders/page.tsx` -> `GET /api/orders`.
- `app/courier/my-orders/[id]/page.tsx` -> `GET /api/orders/:id`, `PATCH /api/orders/:id/status`.
- `app/courier/earnings/page.tsx` -> `GET /api/courier/earnings`.

### Admin pages
- `app/admin/page.tsx` -> `GET /api/admin/analytics`.
- `app/admin/orders/page.tsx` -> `GET /api/admin/all-orders`.
- `app/admin/hubs/page.tsx` -> `GET /api/hubs`.

### Public tracking
- `app/track/[id]/page.tsx` -> server-side `GET /api/track/:id`.

## 12) Feature flows (step-by-step)

### A) Register
1. User fills email/password/role.
2. `POST /api/register` creates User + Sender/Courier profile.
3. UI redirects to login.

### B) Login
1. User submits email + password.
2. NextAuth verifies password hash.
3. Session JWT includes role and IDs.
4. User goes to `/dashboard` and is redirected by role.

### C) Create new delivery (sender)
1. Sender opens New Delivery page.
2. Page loads hubs via `GET /api/hubs`.
3. Sender fills parcel details and submits.
4. `POST /api/orders`:
   - Calculates distance.
   - Applies urgency and zone multiplier.
   - Creates Parcel, DeliveryOrder, TrackingMilestone, Transaction.
5. UI navigates to order detail page.

### D) Accept order (courier)
1. Courier opens Available Orders.
2. Page loads `GET /api/courier/available`.
3. Courier clicks Accept.
4. `POST /api/orders/:id/accept`:
   - Checks order is PENDING.
   - Ensures certification if required.
   - Updates order to ASSIGNED and creates milestone.

### E) Update delivery status (courier)
1. Courier opens order detail.
2. Clicks next status button.
3. `PATCH /api/orders/:id/status`:
   - Checks role and ownership.
   - Enforces forward-only progression.
   - Creates milestone.
   - If DELIVERED:
     - Releases escrow transaction.
     - Updates payment status.
     - Credits courier ledger and wallet.

### F) Rating (sender)
1. Sender opens order detail.
2. Selects rating and clicks submit.
3. `POST /api/ratings` saves rating.
4. Backend recalculates courier trust index.

### G) Earnings (courier)
1. Courier opens earnings page.
2. `GET /api/courier/earnings` returns ledger.
3. UI shows wallet balance and charts.

### H) Admin analytics
1. Admin opens dashboard.
2. `GET /api/admin/analytics` returns totals and stats.
3. Admin can open full order list or hub list.

### I) Public tracking
1. Anyone visits `/track/:id`.
2. Page fetches `GET /api/track/:id` server-side.
3. UI displays status timeline.

## 13) Button click to backend (generic pattern)

Example: "Accept Order" button

1. Button on `app/courier/available/page.tsx` calls `acceptOrder(orderID)`.
2. That runs `fetch('/api/orders/:id/accept', { method: 'POST' })`.
3. `app/api/orders/[id]/accept/route.ts` executes.
4. Prisma updates the order and creates a tracking milestone.
5. API returns JSON; page shows success and refreshes list.

The same pattern is used for:
- Register
- Login
- Update profile
- Create new order
- Submit rating
- Update delivery status

## 14) How to trace a feature quickly

If you want to trace any feature:

1. Find the button or form in `app/.../page.tsx`.
2. Search for `fetch('/api/...')`.
3. Open the matching route handler in `app/api/.../route.ts`.
4. Follow the Prisma calls to see exact SQL operations.
5. Cross-check the relevant model in `prisma/schema.prisma`.

If you want, tell me one specific feature (example: "New Delivery" or "Accept Order") and I will expand it into a full request/response walkthrough with sample JSON payloads and responses.
