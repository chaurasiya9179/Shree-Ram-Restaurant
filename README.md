# Shree Ram Restaurant — Pure Vegetarian Royal Indian Luxury Platform

Production Next.js (App Router), TypeScript, Tailwind CSS, Three.js, and Supabase platform for **Shree Ram Restaurant** (Pure Vegetarian · Sector 38, Gurugram, Haryana, India · INR).

## Confirmed Business Baseline & Zero-Mock Policy

- **Business**: Shree Ram Restaurant (`Pure Vegetarian`)
- **Location**: Sector 38, Gurugram, Haryana, India (exact street address unset until verified by owner)
- **Services**: Dine-in, Takeaway, Home Delivery
- **Currency**: INR (`₹`)
- **Unverified fields**: Phone, WhatsApp, exact street address, opening hours, menu items, and INR prices remain unset in the database until published via the authenticated Owner Dashboard (`/admin`).
- **Online Payments**: Razorpay checkout remains disabled until `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `NEXT_PUBLIC_RAZORPAY_KEY_ID` are configured and enabled in Admin Settings.

## Project Structure

- `src/app/page.tsx` — Cinematic 3D Royal Thali homepage (`RoyalThaliScene`), service modes, live verified dishes, and labeled illustrative culinary preview
- `src/app/menu/page.tsx` & `src/app/menu/[slug]/page.tsx` — Live menu explorer, category/spice/dietary filters, search, and dish details
- `src/app/checkout/page.tsx` — Dine-in, Takeaway, and Home Delivery checkout with server-side INR calculation
- `src/app/reservations/page.tsx` — Dine-in table reservation booking
- `src/app/orders/track/page.tsx` — Order tracking verified by order number + customer phone
- `src/app/admin/(dashboard)/*` — Authenticated Owner Portal (Overview, Orders, Reservations, Menu & Categories, Restaurant Settings)
- `supabase/migrations/001_initial_schema.sql` — PostgreSQL schema, triggers, and strict Row Level Security (RLS) policies

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase keys:

```bash
cp .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only)
- `NEXT_PUBLIC_APP_URL`

Optional payment gateway variables (leave empty until Razorpay account is active):
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `NEXT_PUBLIC_RAZORPAY_KEY_ID`

### 3. Run Supabase Migration & Provision Owner Account

1. Open your Supabase SQL Editor and execute [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
2. Create an owner user in **Supabase Authentication → Users**.
3. Grant admin access to that user in SQL Editor:

```sql
insert into public.admin_users (user_id, email, role)
values ('<AUTH_USER_UUID>', 'owner@yourdomain.com', 'owner');
```

### 4. Local Development & Verification

```bash
npm run typecheck
npm run lint
npm run build
npm run dev
```

Open `http://localhost:3000`, sign in at `/admin/login`, verify restaurant settings in `/admin/settings`, and publish menu categories and dishes in `/admin/menu`.

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel (`vercel.json` is pre-configured for Next.js and Mumbai region `bom1`).
3. Add all environment variables from `.env.example` in Vercel Project Settings (mark `SUPABASE_SERVICE_ROLE_KEY` and `RAZORPAY_KEY_SECRET` as server secrets).
4. Deploy and verify `/`, `/menu`, `/reservations`, `/checkout`, `/orders/track`, and `/admin`.
"# Shree-Ram-Restaurant" 
