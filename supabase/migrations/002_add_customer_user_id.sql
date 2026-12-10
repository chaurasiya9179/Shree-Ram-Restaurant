-- Shree Ram Restaurant - Add customer_user_id to orders and reservations
-- This enables linking orders/reservations to authenticated users for profile history

-- 1. Add customer_user_id to orders table
alter table if exists public.orders
add column if not exists customer_user_id uuid references auth.users(id) on delete set null;

-- Create index for faster lookups by user_id
create index if not exists idx_orders_customer_user_id on public.orders(customer_user_id);

-- 2. Add customer_user_id to reservations table
alter table if exists public.reservations
add column if not exists customer_user_id uuid references auth.users(id) on delete set null;

-- Create index for faster lookups by user_id
create index if not exists idx_reservations_customer_user_id on public.reservations(customer_user_id);

-- 3. Update RLS policies to allow users to see their own orders
-- (Currently only admins can see orders. We need to add a policy for customers)
-- FIXED: Use auth.jwt()->>'email' instead of querying auth.users table

-- Enable RLS on orders (already enabled, just ensuring)
alter table public.orders enable row level security;

-- Policy: Users can view their own orders (by user_id OR email from JWT)
drop policy if exists "Customers can view their own orders" on public.orders;
create policy "Customers can view their own orders"
  on public.orders
  for select
  to authenticated
  using (
    customer_user_id = auth.uid()
    or customer_email = auth.jwt()->>'email'
  );

-- Enable RLS on order_items (already enabled)
alter table public.order_items enable row level security;

-- Policy: Users can view their own order items (through orders)
drop policy if exists "Customers can view their own order items" on public.order_items;
create policy "Customers can view their own order items"
  on public.order_items
  for select
  to authenticated
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
      and (
        orders.customer_user_id = auth.uid()
        or orders.customer_email = auth.jwt()->>'email'
      )
    )
  );

-- Enable RLS on reservations (already enabled)
alter table public.reservations enable row level security;

-- Policy: Users can view their own reservations (by user_id OR email from JWT)
drop policy if exists "Customers can view their own reservations" on public.reservations;
create policy "Customers can view their own reservations"
  on public.reservations
  for select
  to authenticated
  using (
    customer_user_id = auth.uid()
    or customer_email = auth.jwt()->>'email'
  );