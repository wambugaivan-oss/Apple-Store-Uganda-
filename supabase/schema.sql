-- Apple Store Uganda product catalogue.
-- Run in the Supabase dashboard (SQL Editor), then run seed.sql.
-- Visitors can only READ published products. Manage products in the Table Editor,
-- which uses your dashboard login; no admin page is added to the website.

create table if not exists public.products (
  id              bigint generated always as identity primary key,
  product_key     text    not null check (product_key ~ '^[A-Za-z0-9-]+$'),
  name            text    not null check (length(trim(name)) > 0),
  brand           text    not null default 'Apple',
  model           text,
  category        text    not null check (category in ('iphone','mac','ipad','airpods','watch','accessory')),
  subcategory     text,
  storage         text,
  ram             text,
  condition       text    not null check (condition in ('new','uk-used')),
  specs           text,
  description     text,
  price_ugx       bigint  check (price_ugx is null or (price_ugx > 0 and price_ugx < 10000000000)),
  images          text[]  not null default '{}',
  stock_status    text    not null default 'unknown' check (stock_status in ('unknown','in_stock','out_of_stock','on_request')),
  stock_quantity  integer check (stock_quantity is null or stock_quantity >= 0),
  price_confirmed boolean not null default false,
  is_deal         boolean not null default false,
  featured_rank   integer,
  swap_option     boolean not null default false,
  tag             text,
  badge           text,
  sort_order      integer not null default 0,
  published       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create unique index if not exists products_listing_unique
  on public.products (product_key, condition, coalesce(storage, ''), coalesce(ram, ''));

create or replace function public.products_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
  for each row execute function public.products_touch_updated_at();

-- Row Level Security: public read of published rows only, no public writes.
alter table public.products enable row level security;

revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
  on public.products for select
  to anon, authenticated
  using (published);
