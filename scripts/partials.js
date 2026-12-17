/* Shared page furniture used by every generated page. */
'use strict';
const C = require('../assets/js/catalog.js');
const esc = C.esc;

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z';

const PAGE_LINKS = [
  ['/apple-device-services-uganda.html', 'Find, buy, sell or repair Apple devices'],
  ['/iphones-uganda.html', 'iPhones for sale'],
  ['/apple-accessories-uganda.html', 'Original Apple accessories'],
  ['/uk-used-iphones-uganda.html', 'UK used iPhones'],
  ['/brand-new-iphones-uganda.html', 'Brand new iPhones'],
  ['/sell-apple-device-uganda.html', 'Sell your Apple device'],
  ['/macbooks-uganda.html', 'MacBooks'],
  ['/ipads-uganda.html', 'iPads'],
  ['/airpods-uganda.html', 'AirPods'],
  ['/apple-watch-uganda.html', 'Apple Watches'],
  ['/iphone-repair-kampala.html', 'iPhone repair prices by model'],
  ['/macbook-repair-uganda.html', 'MacBook repair'],
  ['/ipad-repair-uganda.html', 'iPad repair'],
  ['/apple-watch-repair-uganda.html', 'Apple Watch repair'],
  ['/delivery-and-e-repairs-uganda.html', 'Delivery & e-repairs'],
  ['/apple-products-uganda-blog.html', 'Apple products blog'],
  ['/terms.html', 'Terms & Conditions']
];

const waIcon = (size) => `<svg width="${size || 18}" height="${size || 18}" fill="currentColor" aria-hidden="true" focusable="false"><use href="#i-wa"></use></svg>`;

function jsonLd(graph) {
  return '<script type="application/ld+json">' +
    JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') +
    '</script>';
}

function head(site, page) {
  const url = site.url + page.path;
  /* Repair pages are shared with the light banner, everything else with the dark one. */
  const image = site.url + '/assets/img/brand/' + (page.repair ? 'share-light.jpg' : 'og-dark.jpg');
  const lines = [
    '<meta charset="UTF-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`
  ];
  if (page.noindex) lines.push('<meta name="robots" content="noindex,follow">');
  else {
    lines.push('<meta name="robots" content="index,follow,max-image-preview:large">');
    lines.push(`<link rel="canonical" href="${esc(url)}">`);
  }
  if (page.path === '/' && site.googleSiteVerification) {
    lines.push(`<meta name="google-site-verification" content="${esc(site.googleSiteVerification)}">`);
  }
  lines.push(
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${esc(site.name)}">`,
    '<meta property="og:locale" content="en_UG">',
    `<meta property="og:title" content="${esc(page.title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(image)}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(site.name)} logo with iPhones, a MacBook, AirPods and an Apple Watch">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(page.title)}">`,
    `<meta name="twitter:description" content="${esc(page.description)}">`,
    `<meta name="twitter:image" content="${esc(image)}">`,
    '<meta name="theme-color" content="#0868e8">',
    '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f0ede8">',
    '<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a">',
    '<meta name="theme-color" media="(prefers-color-scheme: no-preference)" content="#eaf2ff">',
    '<link rel="icon" href="/assets/img/brand/favicon.svg" type="image/svg+xml" sizes="any">',
    '<link rel="manifest" href="/site.webmanifest">',
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;700&amp;family=Unbounded:wght@200;400;700;900&amp;display=swap" rel="stylesheet">',
    '<link rel="stylesheet" href="/assets/css/styles.css">',
    '<script>document.documentElement.className="js";</script>',
    jsonLd(page.graph)
  );
  return lines.join('\n');
}

function top(site, isHome) {
  const h = isHome ? '' : '/';
  const wa = esc(C.waLink(site.whatsapp, 'Hello Apple Store Uganda, I want to buy an Apple product.'));
  const ticker = ['We Sell', 'We Fix', 'We Swap', 'We Buy', site.name, site.location, 'Call ' + site.phoneDisplay]
    .map((t) => `<span>${esc(t)}</span><span class="dot">·</span>`).join('');
  const open = (id) => (isHome ? ` data-open="${id}"` : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none"><symbol id="i-wa" viewBox="0 0 24 24"><path d="${WA_PATH}"/></symbol></svg>
<a class="skip-link" href="#main">Skip to content</a>
<div class="slogan-bar" aria-hidden="true"><div class="slogan-bar-inner">${ticker}${ticker}</div></div>
<header>
<nav id="mainNav" aria-label="Main">
  <a class="nav-mark" href="/" aria-label="Apple Store Uganda home"><img class="logo-light" src="/assets/img/brand/logo-horizontal.svg" alt="Apple Store Uganda" width="176" height="44"><img class="logo-dark" src="/assets/img/brand/logo-horizontal-white.svg" alt="" aria-hidden="true" width="176" height="44"></a>
  <div class="nav-right">
    <a href="/apple-device-services-uganda.html">Find device</a>
    <a href="/iphones-uganda.html"${open('page-iphone')}>iPhone</a>
    <a href="${h}#catalog">Catalog</a>
    <a href="/apple-accessories-uganda.html">Accessories</a>
    <a href="${h}#repairs">Repairs</a>
    <a href="${h}#sell">Sell</a>
    <a href="${h}#swaps">Swaps</a>
    <a href="${h}#contact">Contact</a>
    <a class="nav-admin" href="https://supabase.com/dashboard/project/pltwyknlzupxrkvftude/editor" target="_blank" rel="noopener">⚙ Admin</a>
    <button type="button" class="cart-icon-btn" data-cart-open>🛒 Cart <span class="cart-badge" style="display:none">0</span></button>
    <a href="${wa}" class="nav-wa" target="_blank" rel="noopener" data-wa="nav">WhatsApp →</a>
  </div>
  <div class="nav-mobile">
    <button type="button" class="cart-icon-btn" data-cart-open aria-label="Open cart">🛒 <span class="cart-badge" style="display:none">0</span></button>
    <button type="button" class="nav-ham" id="navHam" aria-label="Open menu" aria-expanded="false" aria-controls="mobileMenu"><span></span><span></span><span></span></button>
  </div>
</nav>
</header>
<div class="independent-notice" role="note" aria-label="Independent business notice"><p><strong>Independent Apple device retailer &amp; repair service.</strong> Apple Store Uganda is not affiliated with, authorised by, or endorsed by Apple Inc. Apple and related trademarks belong to Apple Inc.</p></div>
<div class="mobile-menu" id="mobileMenu" role="dialog" aria-modal="true" aria-label="Menu">
  <button type="button" class="mobile-close" aria-label="Close menu">✕</button>
  <a href="/apple-device-services-uganda.html">Find device</a>
  <a href="/iphones-uganda.html"${open('page-iphone')}>📱 iPhone</a>
  <a href="${h}#catalog">Catalog</a>
  <a href="/macbooks-uganda.html"${open('page-mac')}>💻 Mac</a>
  <a href="${h}#repairs">Repairs</a>
  <a href="${h}#sell">Sell</a>
  <a href="/apple-accessories-uganda.html">Accessories</a>
  <a href="/airpods-uganda.html"${open('page-accessories')}>AirPods</a>
  <a href="${h}#swaps">Swaps</a>
  <a href="${h}#contact">Contact</a>
    <a class="menu-admin" href="https://supabase.com/dashboard/project/pltwyknlzupxrkvftude/editor" target="_blank" rel="noopener">⚙ Inventory Admin</a>
<a href="${wa}" class="menu-wa" target="_blank" rel="noopener" data-wa="menu">WhatsApp →</a>
</div>`;
}

function shopOverlays(site) {
  return `<div class="cart-toast" id="cartToast" role="status" aria-live="polite"></div>
<div class="cart-overlay" id="cartOverlay">
  <div class="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cartTitle">
    <div class="cart-panel-header">
      <h2 class="cart-panel-title" id="cartTitle">🛒 Your Cart</h2>
      <button type="button" class="cart-close" data-cart-close data-autofocus aria-label="Close cart">✕</button>
    </div>
    <div class="cart-items" id="cartItems"><div class="cart-empty"><span>Your cart is empty</span></div></div>
    <div class="cart-footer" id="cartFooter" style="display:none">
      <div class="cart-subtotal"><span class="cart-subtotal-label">Total at listed prices</span><span class="cart-subtotal-amount" id="cartTotal">UGX 0</span></div>
      <p class="co-note">Availability, final price and any delivery fee are confirmed on WhatsApp.</p>
      <button type="button" class="cart-checkout-btn" id="checkoutButton">Proceed to Checkout →</button>
      <button type="button" class="cart-wa-btn" id="cartWaButton">${waIcon(16)} Ask on WhatsApp</button>
    </div>
  </div>
</div>
<div class="checkout-overlay" id="checkoutOverlay">
  <div class="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkoutTitle">
    <div class="checkout-header">
      <h2 class="checkout-title" id="checkoutTitle">Checkout</h2>
      <button type="button" class="cart-close" data-checkout-close aria-label="Close checkout">✕</button>
    </div>
    <div class="checkout-body" id="checkoutBody"></div>
  </div>
</div>`;
}

function bottom(site, opts) {
  opts = opts || {};
  const wa = esc(C.waLink(site.whatsapp, opts.waMessage || 'Hello Apple Store Uganda, I want to buy an Apple product.'));
  const pages = PAGE_LINKS.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('');
  const related = (site.relatedStores || []).map((s, i) =>
    `<a class="store-link store-link-${i}" href="${esc(s.url)}" target="_blank" rel="noopener">${i === 0 ? '📱 Visit ' : '🏠 '}${esc(s.label)} →</a>`).join('');
  const email = site.email ? `<br><a href="mailto:${esc(site.email)}">${esc(site.email)}</a>` : '';
  return `<footer>
  <nav class="footer-links" aria-label="Shop and repair pages"><ul>${pages}</ul></nav>
  <div class="footer-brand"><img src="/assets/img/brand/logo-primary-white.svg" alt="Apple Store Uganda. We Sell, We Fix, We Swap, We Buy" width="300" height="69" loading="lazy"><span>${esc(site.location)}</span></div>
  <address class="footer-contact">Call or WhatsApp <a href="tel:${esc(site.phoneE164)}">${esc(site.phoneDisplay).replace(/ /g, '&nbsp;')}</a>${email}</address>
  <div class="footer-slogan">WE SELL <strong>·</strong> WE FIX <strong>·</strong> WE SWAP <strong>·</strong> WE BUY</div>
  <div class="store-links">${related}</div>
  <p class="footer-legal">Apple Store Uganda is an independent business. It is not Apple Inc. or an official Apple retail store. Apple, iPhone, iPad, MacBook, AirPods and Apple Watch are trademarks of Apple Inc.</p>
  <div class="footer-copy">© ${site.lastUpdated.slice(0, 4)} ${esc(site.name)} · Brand new and UK used Apple products</div>
</footer>
<a href="${wa}" class="float-wa" target="_blank" rel="noopener" data-wa="floating" aria-label="Chat with us on WhatsApp"><svg aria-hidden="true" focusable="false"><use href="#i-wa"></use></svg></a>
<script src="/assets/js/config.js" defer></script>
<script src="/assets/js/catalog-data.js" defer></script>
<script src="/assets/js/catalog.js" defer></script>
<script src="/assets/js/app.js" defer></script>${opts.forms ? '\n<script src="/assets/js/repair-data.js" defer></script>\n<script src="/assets/js/forms.js" defer></script>\n<script src="/assets/js/hero-search.js" defer></script>' : ''}`;
}

module.exports = { head, top, bottom, shopOverlays, waIcon, PAGE_LINKS };
