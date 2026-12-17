# Apple Store Uganda SEO implementation handoff

This file records the remaining owner-authorised setup steps for the SEO work. It is not a claim that external Google accounts have already been changed.

## Implemented in source

- Uganda English document language (en-UG) on generated site pages.
- Explicit index/follow and large-image-preview directives on canonical indexable pages.
- Generic legacy query endpoints are marked noindex; existing permanent URL redirects remain in place.
- Static product pages retain their clean canonical URLs and are generated as HTML.
- Product detail pages receive a richer factual description built only from existing product name, storage, specifications and tag data.
- Product and repair detail structured data now includes consistent business, website and webpage entities.
- Product structured data no longer publishes exact stock counts from the catalogue's repeated default quantity. Availability still follows the existing stock-status field.
- Product pages have stronger unique search descriptions and contextual links to relevant buying guides.
- GA4 event hooks cover product views, add-to-cart, checkout initiation, WhatsApp enquiries and phone-link clicks. They remain inactive until a valid GA4 Measurement ID is configured.
- Build-time checks validate generated product pages, repair pages, canonical URLs and sitemap.

## Google Search Console — owner action

1. Open https://search.google.com/search-console/ and select the verified https://appleuganda.store/ URL-prefix property (or verified Domain property).
2. Open Sitemaps and submit https://appleuganda.store/sitemap.xml.
3. Check Page indexing for excluded URLs and crawl errors. Do not request indexing for every URL in bulk.
4. Use URL Inspection for the homepage, one iPhone category page, one product detail page, one repair landing page and one repair-detail page.
5. Confirm Google's selected canonical matches the page's declared canonical.
6. Review reports again after Google recrawls the updated pages.

The repository already contains the Google site-verification meta tag. Keep it unless Search Console explicitly asks for a different verification method or token.

## Google Analytics 4 — owner action

1. In Google Analytics, create or select the GA4 property for Apple Store Uganda.
2. Create a Web data stream for https://appleuganda.store.
3. Copy the Measurement ID in the form G-XXXXXXXXXX.
4. Add that exact ID to gaMeasurementId in data/site.json, then rebuild with node scripts/build.js.
5. Verify Realtime events after testing product view, add-to-cart, checkout initiation, WhatsApp and telephone links.

No Measurement ID is stored in the repository yet. Do not invent one. Analytics does not send customer names, phone numbers or WhatsApp message text.

## Google Business Profile — owner action

1. Claim or verify the actual Apple Store Uganda Business Profile at the real shop.
2. Use the business name consistently and select the most accurate primary category available in Google's interface.
3. Verify the customer-facing address and map pin at Shop B, Kisa Maria, William Street, Kampala, Uganda.
4. Confirm the business telephone number is +256 756 922 058.
5. Add only owner-confirmed opening hours, service areas and services.
6. Add original photos of the actual shop, products and repair work.
7. Ask genuine customers for honest reviews; do not buy reviews or offer rewards in exchange for positive reviews.
8. Keep the independent-retailer disclosure on the website. Do not describe the business as an Apple-authorised or official Apple store.

## Merchant Center — owner action

If Merchant Center is used, connect the verified website and submit an accurate product feed. Ensure each feed item matches the landing page's price, currency (UGX), condition, availability and image. Resolve mismatches in the product source first; do not force feed values that differ from the live page.

## Performance and final quality assurance

- Run mobile and desktop tests at https://pagespeed.web.dev/.
- Review LCP, INP and CLS using field data when available.
- Test the live preview on a real phone: navigation, product search, filters, product details, cart, WhatsApp checkout, repair forms and contact links.
- Test sitemap XML and robots.txt over HTTPS.
- Check important URLs in Google's Rich Results Test and Schema Markup Validator.
- Confirm all existing redirects still resolve to the intended canonical pages.
- Do not merge or deploy to production until the preview and external-account checks are complete.

## Data quality notes

- Product descriptions are generated from verified catalogue fields; no unverified technical specifications, warranties or stock counts should be added.
- Listed prices and availability must remain sourced from the existing owner-maintained catalogue.
- Business opening hours, exact map coordinates, GA4 ID and Google Business Profile access are not available in the source repository and require owner confirmation.