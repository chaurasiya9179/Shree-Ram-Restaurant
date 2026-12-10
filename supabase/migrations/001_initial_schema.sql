-- Shree Ram Restaurant (Pure Vegetarian, Sector 38, Gurugram)
-- Initial Production Schema & Secure Row Level Security (RLS) Policies
-- Zero mock business data: unverified contact details, exact address, menu items, prices, and hours remain unset until owner verification.

create extension if not exists "pgcrypto";

-- 1. Updated-at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Admin access table & RLS helper
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'owner' check (role in ('owner', 'manager')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

create policy "Admins can view own admin record"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

-- 3. Restaurant settings (singleton row)
create table if not exists public.restaurant_settings (
  id uuid primary key default gen_random_uuid(),
  singleton_key text not null unique default 'primary',
  business_name text not null default 'Shree Ram Restaurant',
  cuisine_type text not null default 'Pure Vegetarian',
  city_area text not null default 'Sector 38, Gurugram, Haryana, India',
  exact_address text,
  landmark text,
  phone text,
  whatsapp text,
  email text,
  opening_hours jsonb,
  hours_note text,
  currency text not null default 'INR' check (currency = 'INR'),
  dine_in_enabled boolean not null default true,
  takeaway_enabled boolean not null default true,
  delivery_enabled boolean not null default true,
  delivery_fee_inr numeric(10, 2) check (delivery_fee_inr is null or delivery_fee_inr >= 0),
  min_order_inr numeric(10, 2) check (min_order_inr is null or min_order_inr >= 0),
  delivery_radius_km numeric(6, 2) check (delivery_radius_km is null or delivery_radius_km >= 0),
  delivery_notes text,
  accepting_orders boolean not null default true,
  accepting_reservations boolean not null default true,
  online_payment_enabled boolean not null default false,
  gst_percentage numeric(5, 2) not null default 0 check (gst_percentage >= 0 and gst_percentage <= 28),
  updated_at timestamptz not null default now()
);

create trigger trg_restaurant_settings_updated_at
  before update on public.restaurant_settings
  for each row execute function public.set_updated_at();

alter table public.restaurant_settings enable row level security;

create policy "Public can read restaurant settings"
  on public.restaurant_settings
  for select
  to anon, authenticated
  using (true);

create policy "Admins can update restaurant settings"
  on public.restaurant_settings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can insert restaurant settings"
  on public.restaurant_settings
  for insert
  to authenticated
  with check (public.is_admin());

-- Insert confirmed business configuration only; unverified details stay NULL
insert into public.restaurant_settings (
  singleton_key,
  business_name,
  cuisine_type,
  city_area,
  exact_address,
  phone,
  whatsapp,
  opening_hours,
  currency,
  dine_in_enabled,
  takeaway_enabled,
  delivery_enabled,
  online_payment_enabled
)
values (
  'primary',
  'Shree Ram Restaurant',
  'Pure Vegetarian',
  'Sector 38, Gurugram, Haryana, India',
  null,
  null,
  null,
  null,
  'INR',
  true,
  true,
  true,
  false
)
on conflict (singleton_key) do nothing;

-- 4. Menu categories (populated by restaurant owner in Admin Dashboard)
create table if not exists public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.menu_categories enable row level security;

create policy "Public can read active menu categories"
  on public.menu_categories
  for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

create policy "Admins can manage menu categories"
  on public.menu_categories
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Menu items (populated by restaurant owner once dishes & INR prices are verified)
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.menu_categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text,
  price_inr numeric(10, 2) not null check (price_inr > 0),
  image_url text,
  is_illustrative_image boolean not null default true,
  spice_level text not null default 'medium' check (spice_level in ('mild', 'medium', 'royal_spicy')),
  is_jain_friendly boolean not null default false,
  is_vegan boolean not null default false,
  is_gluten_free boolean not null default false,
  is_signature boolean not null default false,
  is_available boolean not null default true,
  prep_time_mins integer check (prep_time_mins is null or prep_time_mins > 0),
  serving_size text,
  allergens text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_menu_items_category on public.menu_items(category_id);
create index if not exists idx_menu_items_available on public.menu_items(is_available);

create trigger trg_menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.set_updated_at();

alter table public.menu_items enable row level security;

create policy "Public can read available menu items"
  on public.menu_items
  for select
  to anon, authenticated
  using (is_available = true or public.is_admin());

create policy "Admins can manage menu items"
  on public.menu_items
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6. Orders & Order Items (strictly private; created via server route, viewed/managed by admins)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  service_mode text not null check (service_mode in ('dine_in', 'takeaway', 'delivery')),
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled')
  ),
  payment_method text not null check (payment_method in ('pay_at_venue', 'cash_on_delivery', 'razorpay')),
  payment_status text not null default 'pending_offline' check (
    payment_status in ('pending_offline', 'awaiting_gateway', 'paid', 'failed', 'refunded')
  ),
  gateway_order_id text,
  gateway_payment_id text,
  gateway_signature text,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  table_number text,
  guest_count integer check (guest_count is null or guest_count > 0),
  pickup_time_preference text,
  delivery_address text,
  delivery_landmark text,
  delivery_sector text,
  notes text,
  subtotal_inr numeric(10, 2) not null check (subtotal_inr >= 0),
  delivery_fee_inr numeric(10, 2) not null default 0 check (delivery_fee_inr >= 0),
  tax_inr numeric(10, 2) not null default 0 check (tax_inr >= 0),
  total_inr numeric(10, 2) not null check (total_inr >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_orders_lookup on public.orders(order_number, customer_phone);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

alter table public.orders enable row level security;

create policy "Admins can view and manage all orders"
  on public.orders
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  item_name text not null,
  unit_price_inr numeric(10, 2) not null check (unit_price_inr >= 0),
  quantity integer not null check (quantity > 0),
  line_total_inr numeric(10, 2) not null check (line_total_inr >= 0),
  special_instructions text
);

create index if not exists idx_order_items_order on public.order_items(order_id);

alter table public.order_items enable row level security;

create policy "Admins can view and manage all order items"
  on public.order_items
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 7. Table Reservations (Dine-in bookings)
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  reservation_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  party_size integer not null check (party_size > 0 and party_size <= 50),
  reservation_date date not null,
  reservation_time text not null,
  seating_preference text,
  special_requests text,
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'seated', 'completed', 'cancelled')
  ),
  assigned_table text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reservations_date on public.reservations(reservation_date, status);
create index if not exists idx_reservations_code on public.reservations(reservation_code, customer_phone);

create trigger trg_reservations_updated_at
  before update on public.reservations
  for each row execute function public.set_updated_at();

alter table public.reservations enable row level security;

create policy "Admins can view and manage all reservations"
  on public.reservations
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
