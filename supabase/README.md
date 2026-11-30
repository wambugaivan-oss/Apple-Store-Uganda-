# Connecting the catalogue to Supabase

The website works without Supabase, using `data/products.json`. To manage products in Supabase:

1. In your Supabase project open **SQL Editor**, run `schema.sql`, then run `seed.sql`.
2. Open **Project Settings > API keys** and copy the project URL and the **anon** (or **publishable**) key.
   Never use the `service_role` or `sb_secret_` key. The build script and the website both reject it.
3. Put them in `data/site.json` as `supabaseUrl` and `supabaseAnonKey`.
4. Run `node scripts/build.js`, commit and push.

## Editing products (Table Editor > products)

| Column | Meaning |
|---|---|
| `product_key` | Same value for the new and used rows of one product, e.g. `ip16` |
| `condition` | `new` or `uk-used` |
| `price_ugx` | Whole shillings. Leave empty to show "Price on request" |
| `stock_status` | `unknown`, `in_stock`, `out_of_stock`, `on_request` |
| `stock_quantity` | Optional. `0` shows "Out of stock" |
| `storage`, `ram` | Only enter values you know |
| `images` | List of `https://` image addresses of your own product photos |
| `category` / `subcategory` | `iphone`, `mac`, ... / filter group such as `iphone-16`, `macbook-air` |
| `featured_rank` | A number puts an iPhone, Mac or iPad on the homepage |
| `is_deal` | Shows the listing under Sell-Off Deals |
| `published` | Untick to hide |

For photos, create a **public** Storage bucket, upload compressed images (about 800 px square,
under 150 KB) and paste each public URL into `images`. Do not add public upload policies.

## How the website uses it

* The live catalogue replaces the built-in one when Supabase returns at least one product, so
  load the whole catalogue (that is what `seed.sql` does) rather than a few rows.
* If the request fails, times out (5 seconds) or returns nothing, the built-in catalogue stays.
* The pre-rendered HTML that search engines read first, and the structured data, come from
  `data/products.json`. After large price changes, update that file too and rebuild.
