-- Device QR Code Scanner schema
-- Customers and scan lists are scoped per-user via auth.uid(), matching the
-- app's Supabase auth flow (login/sign-up + session middleware).
--
-- This drops and recreates both tables. Run this in the Supabase SQL editor.
-- WARNING: this deletes all existing customers/scan_lists data.

drop table if exists public.scan_lists cascade;
drop table if exists public.customers cascade;

-- Customers table
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

-- Scan lists table (one row = one saved batch of scans for a customer)
create table public.scan_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  items text[] not null default '{}',
  item_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- Helpful indexes for filtering by user, customer, and date
create index customers_user_id_idx on public.customers (user_id);
create index scan_lists_user_id_idx on public.scan_lists (user_id);
create index scan_lists_customer_id_idx on public.scan_lists (customer_id);
create index scan_lists_created_at_idx on public.scan_lists (created_at desc);

-- Enable Row Level Security
alter table public.customers enable row level security;
alter table public.scan_lists enable row level security;

-- Policies: the app now uses Supabase auth, so scope every row to its
-- owning user instead of granting anon full access.
create policy "Users can view their own customers"
  on public.customers for select
  to authenticated
  using (user_id = auth.uid());

create policy "Users can insert their own customers"
  on public.customers for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Users can update their own customers"
  on public.customers for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Users can delete their own customers"
  on public.customers for delete
  to authenticated
  using (user_id = auth.uid());

create policy "Users can view their own scan lists"
  on public.scan_lists for select
  to authenticated
  using (user_id = auth.uid());

create policy "Users can insert their own scan lists"
  on public.scan_lists for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Users can update their own scan lists"
  on public.scan_lists for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Users can delete their own scan lists"
  on public.scan_lists for delete
  to authenticated
  using (user_id = auth.uid());
