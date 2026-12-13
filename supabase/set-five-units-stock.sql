-- Run this once in the Apple Store Uganda Supabase project's SQL Editor.
-- Sets the stock baseline requested for every catalogue row.
update public.products
set stock_status = 'in_stock',
    stock_quantity = 5,
    updated_at = now();
