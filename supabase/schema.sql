-- =============================================================================
-- BioPay KE — Multi-Tenant Database Schema & Row Level Security
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. SHOPS
-- -----------------------------------------------------------------------------
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$'),
  name text not null,
  tagline text not null default '',
  category text not null default 'General',
  instagram_handle text,
  tiktok_handle text,
  whatsapp_number text not null check (whatsapp_number ~ '^254[17][0-9]{8}$'),
  mpesa_shortcode text not null,
  mpesa_type text not null default 'till' check (mpesa_type in ('till', 'paybill')),
  logo_url text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_shops_slug on public.shops (slug);
create index if not exists idx_shops_owner_id on public.shops (owner_id);

-- -----------------------------------------------------------------------------
-- 2. PRODUCTS
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null,
  description text not null default '',
  price_kes integer not null check (price_kes > 0),
  category text not null default 'General',
  image_url text not null,
  stock_count integer not null default 10 check (stock_count >= 0),
  in_stock boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_shop_id on public.products (shop_id);
create index if not exists idx_products_shop_category on public.products (shop_id, category);

-- -----------------------------------------------------------------------------
-- 3. ORDERS
-- -----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  shop_id uuid not null references public.shops(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  customer_name text not null,
  customer_phone text not null check (customer_phone ~ '^254[17][0-9]{8}$'),
  delivery_zone text not null,
  delivery_notes text,
  amount_kes integer not null check (amount_kes > 0),
  checkout_request_id text unique,
  mpesa_receipt text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_shop_id on public.orders (shop_id);
create index if not exists idx_orders_checkout_request_id on public.orders (checkout_request_id);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

-- -----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------
alter table public.shops enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- SHOPS Policies
drop policy if exists "Public can view shops" on public.shops;
create policy "Public can view shops"
  on public.shops for select
  using (true);

drop policy if exists "Authenticated users can create their own shop" on public.shops;
create policy "Authenticated users can create their own shop"
  on public.shops for insert
  to authenticated
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can update their own shop" on public.shops;
create policy "Owners can update their own shop"
  on public.shops for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can delete their own shop" on public.shops;
create policy "Owners can delete their own shop"
  on public.shops for delete
  to authenticated
  using (auth.uid() = owner_id);

-- PRODUCTS Policies
drop policy if exists "Public can view products" on public.products;
create policy "Public can view products"
  on public.products for select
  using (true);

drop policy if exists "Shop owners can insert products" on public.products;
create policy "Shop owners can insert products"
  on public.products for insert
  to authenticated
  with check (
    exists (
      select 1 from public.shops s
      where s.id = products.shop_id and s.owner_id = auth.uid()
    )
  );

drop policy if exists "Shop owners can update products" on public.products;
create policy "Shop owners can update products"
  on public.products for update
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = products.shop_id and s.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.shops s
      where s.id = products.shop_id and s.owner_id = auth.uid()
    )
  );

drop policy if exists "Shop owners can delete products" on public.products;
create policy "Shop owners can delete products"
  on public.products for delete
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = products.shop_id and s.owner_id = auth.uid()
    )
  );

-- ORDERS Policies
-- Note: Buyers create and poll orders through server-side API routes using the service role key.
-- Shop owners can read and manage orders belonging to their shop.
drop policy if exists "Shop owners can view their shop orders" on public.orders;
create policy "Shop owners can view their shop orders"
  on public.orders for select
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = orders.shop_id and s.owner_id = auth.uid()
    )
  );

drop policy if exists "Shop owners can update their shop orders" on public.orders;
create policy "Shop owners can update their shop orders"
  on public.orders for update
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = orders.shop_id and s.owner_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- 5. ATOMIC STOCK DECREMENT HELPER
-- -----------------------------------------------------------------------------
create or replace function public.decrement_product_stock(
  p_product_id uuid,
  p_qty integer
)
returns void
language plpgsql
security definer
as $$
begin
  update public.products
  set
    stock_count = greatest(0, stock_count - p_qty),
    in_stock = case
      when greatest(0, stock_count - p_qty) = 0 then false
      else in_stock
    end
  where id = p_product_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- 6. STORAGE BUCKET FOR PRODUCT IMAGES
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can read product images" on storage.objects;
create policy "Public can read product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Authenticated sellers can upload product images" on storage.objects;
create policy "Authenticated sellers can upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');
