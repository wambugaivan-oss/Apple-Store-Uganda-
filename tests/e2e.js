/*
 * Browser tests. Needs Playwright with Chromium.
 *   node scripts/build.js && node tests/e2e.js
 * Starts its own static server; external hosts are stubbed.
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/products.json'))).products;
const site = JSON.parse(fs.readFileSync(path.join(root, 'data/site.json')));
const repairs = JSON.parse(fs.readFileSync(path.join(root, 'data/repairs.json')));
const homePhoneCount = new Set(data.filter((p) => p.category === 'iphone' && p.model !== 'iPhone 6s').map((p) => p.model)).size;
const initialHomePhoneCount = Math.min(homePhoneCount, 40);
const homeMoreCount = data.filter((p) => (p.category === 'mac' || p.category === 'ipad') && p.featured).length;
const priceOf = (id, condition) => data.find((p) => p.id === id).variants.find((v) => v.condition === condition).price;
const ugx = (n) => 'UGX ' + n.toLocaleString('en-US');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.join(root, p);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

let passed = 0;
const failures = [];
function ok(cond, name, extra) {
  if (cond) passed++;
  else failures.push(name + (extra !== undefined ? ' -> ' + JSON.stringify(extra) : ''));
}

(async () => {
  await new Promise((r) => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port;
  const browser = await chromium.launch();

  async function open(url, opts = {}) {
    const context = await browser.newContext({ viewport: opts.viewport || { width: 375, height: 740 }, javaScriptEnabled: opts.js !== false });
    await context.route(/^https:\/\/(fonts\.(googleapis|gstatic)\.com)/, (r) => r.fulfill({ contentType: 'text/css', body: '' }));
    await context.addInitScript(() => {
      window.__opened = [];
      window.open = (u) => { window.__opened.push(u); return {}; };
    });
    if (opts.setup) await opts.setup(context);
    const page = await context.newPage();
    page.__errors = [];
    page.on('pageerror', (e) => page.__errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') page.__errors.push(m.text()); });
    await page.goto(base + url, { waitUntil: 'load' });
    return page;
  }
  const lastMessage = async (page) => decodeURIComponent((await page.evaluate(() => window.__opened.slice(-1)[0] || '')).split('?text=')[1] || '');
  const visibleCount = (page, sel) => page.locator(sel).filter({ visible: true }).count();

  /* ── Every page: errors, layout, metadata, links, accessibility basics ── */
  const sitemapXml = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  const decodeXml = (value) => value.replace(/&apos;/g, "'").replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
  const urls = [...sitemapXml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map((m) => decodeXml(m[1]).replace(site.url, ''));
  ok(urls.length >= 12 + repairs.iphones.length, 'sitemap lists all public pages and detail URLs', urls.length);
  ok(new Set(urls).size === urls.length, 'sitemap URLs are unique', urls.length);
  const titles = new Set();
  const descriptions = new Set();
  const links = new Set();
  for (const url of [...urls, '/404.html']) {
    const page = await open(url);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const o = await page.evaluate(() => {
        const w = document.documentElement.clientWidth;
        const clipped = [...document.querySelectorAll('main h1, main h2, main h3, .ci-right, .prod-item-right, .item-actions > *, input, select, textarea, .price-table')]
          .filter((e) => e.offsetParent && !e.closest('.cat-page-overlay, .cart-overlay'))
          .filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > w + 1 || r.left < -1); })
          .map((e) => e.className + ':' + e.textContent.trim().slice(0, 30));
        return { scroll: document.documentElement.scrollWidth - w, clipped: clipped.slice(0, 5) };
      });
      ok(o.scroll <= 0 && !o.clipped.length, `${url} fits at ${width}px`, o);
    }
    const info = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
      const heads = [...document.querySelectorAll('main h1, main h2, main h3, main h4')].filter((h) => !h.closest('[hidden]')).map((h) => +h.tagName[1]);
      let skip = false;
      heads.forEach((h, i) => { if (i && h - heads[i - 1] > 1) skip = i; });
      const named = (e) => (e.getAttribute('aria-label') || e.textContent.trim() || e.querySelector('img[alt]')?.alt || '').trim();
      return {
        title: document.title,
        desc: document.querySelector('meta[name=description]')?.content,
        canonical: document.querySelector('link[rel=canonical]')?.href,
        og: ['og:title', 'og:description', 'og:url', 'og:image'].every((p) => document.querySelector(`meta[property="${p}"]`)),
        headMeta: !!document.querySelector('head meta[name=description]') && !document.querySelector('body meta, body title'),
        h1: document.querySelectorAll('h1').length,
        skip,
        dup: ids.filter((id, i) => ids.indexOf(id) !== i),
        noAlt: [...document.images].filter((i) => !i.hasAttribute('alt') || !i.getAttribute('width')).length,
        broken: [...document.images].filter((i) => i.loading !== 'lazy' && (!i.complete || !i.naturalWidth)).length,
        unnamed: [...document.querySelectorAll('button, a[href]')].filter((e) => !named(e)).map((e) => e.outerHTML.slice(0, 80)),
        unlabelled: [...document.querySelectorAll('input, select, textarea')].filter((e) => !e.labels.length && !e.getAttribute('aria-label')).map((e) => e.id),
        unsafe: [...document.querySelectorAll('a[target=_blank]')].filter((a) => !/noopener/.test(a.rel)).length,
        ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
        links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'))
      };
    });
    const is404 = url === '/404.html';
    ok(info.h1 === 1, url + ' has one h1', info.h1);
    ok(info.skip === false, url + ' heading levels do not skip', info.skip);
    ok(!info.dup.length, url + ' unique ids', info.dup);
    ok(info.noAlt === 0 && info.broken === 0, url + ' images ok', info);
    ok(!info.unnamed.length, url + ' controls named', info.unnamed);
    ok(!info.unlabelled.length, url + ' fields labelled', info.unlabelled);
    ok(info.unsafe === 0, url + ' external links use noopener');
    ok(info.headMeta, url + ' metadata is inside <head>');
    if (!is404) {
      ok(info.title.length >= 30 && info.title.length <= 65, url + ' title length', info.title);
      ok(info.desc.length >= 90 && info.desc.length <= 165, url + ' description length', info.desc.length);
      ok(info.canonical === site.url + url, url + ' canonical', info.canonical);
      ok(info.og, url + ' open graph');
      titles.add(info.title);
      descriptions.add(info.desc);
    }
    try {
      const graph = info.ld.flatMap((t) => JSON.parse(t)['@graph']);
      const text = JSON.stringify(graph);
      ok(graph.length > 0, url + ' structured data parses');
      ok(!/aggregateRating|"review"|InStock/.test(text), url + ' no ratings or stock claims');
      ok(!/"Offer"/.test(text), url + ' no price markup before prices are confirmed');
      if (!is404 && url !== '/') ok(graph.some((n) => n['@type'] === 'BreadcrumbList'), url + ' breadcrumb data');
    } catch (e) { ok(false, url + ' structured data parses', e.message); }
    info.links.forEach((l) => links.add(l.startsWith('#') ? url + l : l));
    ok(!page.__errors.length, url + ' no console errors', page.__errors);
    const text = await page.evaluate(() => document.body.textContent);
    ok(!/Kyaparamara|12-Month|Free Delivery|100% Genuine|Brian K|0701234567|0789876543|samsungstoreug|24\/7|Order Placed/i.test(text), url + ' no removed claims');
    await page.context().close();
  }
  ok(titles.size === urls.length && descriptions.size === urls.length, 'titles and descriptions unique', [titles.size, descriptions.size, urls.length]);

  const idCache = {};
  const htmlIds = (file) => (idCache[file] = idCache[file] || new Set([...fs.readFileSync(path.join(root, file), 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  for (const link of links) {
    if (/^(tel:|mailto:)/.test(link)) continue;
    if (/^https?:/.test(link)) {
      if (link.includes('wa.me')) ok(link.startsWith('https://wa.me/' + site.whatsapp + '?text='), 'WhatsApp link uses business number', link.slice(0, 60));
      else ok(link.startsWith('https://'), 'external link is https', link);
      continue;
    }
    const [p, hash] = link.split('#');
    const file = (p === '/' || p === '' ? '/index.html' : p).slice(1);
    ok(fs.existsSync(path.join(root, file)), 'internal link exists: ' + link);
    if (hash && fs.existsSync(path.join(root, file))) ok(htmlIds(file).has(hash), 'anchor exists: ' + link);
  }

  /* ── Without JavaScript ── */
  let page = await open('/', { js: false });
  ok(await visibleCount(page, '.prod-item-price') === initialHomePhoneCount + homeMoreCount, 'no-JS: homepage shows 4 columns by 10 rows', await visibleCount(page, '.prod-item-price'));
  ok(await page.locator('#phones').isVisible() && (await page.locator('.about').evaluate((e) => getComputedStyle(e).opacity)) === '1', 'no-JS: sections visible');
  await page.context().close();

  /* ── Mobile prices and filters ── */
  page = await open('/');
  ok(await visibleCount(page, '#phonesGrid .prod-item') === initialHomePhoneCount, 'mobile: initial iPhone grid shows 40 models');
  ok(await page.locator('#phonesGrid .iphone-model-grid').evaluate((e) => getComputedStyle(e).gridTemplateColumns.trim().split(/\\s+/).length === 1), 'mobile: iPhone cards use a single readable column');
  ok(await page.locator('#phonesGrid .iphone-card-photo').first().evaluate((e) => e.complete && e.naturalWidth > 0), 'mobile: model-specific phone artwork loads');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'mobile: homepage has no horizontal overflow');
  if (await page.locator('#phonesGrid details.iphone-model-more summary').count()) await page.click('#phonesGrid details.iphone-model-more summary');
  ok(await visibleCount(page, '#phonesGrid .prod-item') === homePhoneCount, 'mobile: show all iPhone models');
  ok(await visibleCount(page, '.prod-item-price') === homePhoneCount + homeMoreCount, 'mobile: homepage prices visible');
  ok(await visibleCount(page, '#iphone18 .ci-price-new') === data.filter((p) => p.group === 'iphone-18').length, 'mobile: catalogue prices visible');
  ok(await page.locator('#iphone18 .ci-spec').first().isVisible(), 'mobile: specs visible');
  for (const f of ['flagship', 'midrange', 'older', 'all']) {
    await page.click(`#phones [data-filter="${f}"]`);
    const n = await visibleCount(page, '#phonesGrid .prod-item');
    ok(f === 'all' ? n === homePhoneCount : n > 0 && n < homePhoneCount, 'iPhone filter ' + f, n);
  }
  for (const f of ['laptop', 'imac', 'tablet', 'all']) {
    await page.click(`#laptops [data-filter="${f}"]`);
    const n = await visibleCount(page, '#laptopGrid .prod-item');
    ok(f === 'all' ? n === homeMoreCount : n > 0, 'Mac/iPad filter ' + f, n);
  }
  const tabs = await page.locator('.catalog-tab').evaluateAll((l) => l.map((b) => b.dataset.tab));
  ok(tabs.join() === 'iphone18,iphone17,iphone16,iphone15,iphone14,mac-cat,ipads,airpods-cat,accessories-cat', 'catalogue tabs', tabs);
  let listed = 0;
  for (const id of tabs) {
    await page.click(`[data-tab="${id}"]`);
    ok(await page.locator('#' + id).isVisible(), 'tab opens ' + id);
    const all = await visibleCount(page, `#${id} .catalog-item`);
    listed += all;
    for (const cond of ['new', 'uk-used']) {
      await page.click(`#${id} [data-cond-filter="${cond}"]`);
      const shown = await page.locator(`#${id} .catalog-item`).filter({ visible: true }).evaluateAll((l) => l.map((e) => e.dataset.cond));
      ok(shown.every((c) => c.split(' ').includes(cond)), `${id} ${cond} filter`, shown);
      ok(shown.length > 0 || await page.locator(`#${id} [data-empty]`).isVisible(), `${id} ${cond} empty message`);
    }
    await page.click(`#${id} [data-cond-filter="all"]`);
    ok(await visibleCount(page, `#${id} .catalog-item`) === all, id + ' All restores');
  }
  ok(listed === data.length, 'tabs show every product', [listed, data.length]);

  /* ── iPhone model detail options ── */
  page = await open('/item.html?id=ip18pm-256gb');
  await page.waitForSelector('#iphoneCondition');
  ok((await page.locator('h1').innerText()).includes('iPhone 18 Pro Max'), 'iPhone detail has model-specific H1');
  ok((await page.title()).includes('Price in Uganda'), 'iPhone detail has Uganda price title');
  ok(await page.locator('#iphoneStorage option').count() >= 4, 'iPhone detail offers storage choices');
  ok(await page.locator('#iphoneCondition option').count() === 2, 'iPhone detail offers both conditions');
  ok(await page.locator('.iphone-colour-choice').count() >= 3, 'iPhone detail offers colour choices');
  await page.waitForFunction(() => document.querySelectorAll('#iphoneAccessoryOptions .iphone-addon').length >= 4);
  ok(await page.locator('.iphone-addon').count() >= 4, 'iPhone detail offers priced optional accessories');
  ok((await page.locator('#iphoneBuyNow').getAttribute('href')).startsWith('https://wa.me/' ), 'Buy starts an order enquiry');
  ok((await page.locator('#iphoneBuyNow').innerText()) === 'Buy', 'primary product action is labelled Buy');
  ok(await page.locator('.detail-actions a[href^="tel:"]').count() === 1, 'product detail includes the Call action');
  ok((await page.locator('#iphoneWhatsApp').getAttribute('href')).startsWith('https://wa.me/' ), 'WhatsApp action opens a prefilled enquiry');
  await page.selectOption('#iphoneStorage', '512GB');
  ok((await page.locator('#iphoneSelectedPrice').innerText()).includes('UGX 8,900,000'), 'storage selection updates the matching Uganda guide price');
  await page.locator('.iphone-colour-choice').nth(1).click();
  ok(await page.locator('.iphone-colour-choice[aria-pressed="true"]').count() === 1, 'colour selection stays exclusive');
  await page.locator('#iphoneAccessoryOptions .iphone-addon input[value*="iPhone 18 Pro Max Silicone Case"]').check();
  ok(decodeURIComponent(await page.locator('#iphoneBuyNow').getAttribute('href')).includes('iPhone 18 Pro Max Silicone Case with MagSafe'), 'selected priced accessory is included in the order message');
  const groupSchema = await page.locator('script[type="application/ld+json"]').last().textContent();
  ok(groupSchema.includes('ProductGroup') && groupSchema.includes('hasVariant'), 'iPhone detail exposes ProductGroup structured data');
  ok((await page.locator('link[rel="canonical"]').getAttribute('href')).includes('item.html?id=ip18pm-256gb'), 'storage variants share the model canonical');
  await page.context().close();

  /* ── Search ── */
  const results = async (q, cat = '', cond = '') => {
    await page.selectOption('#searchCategory', cat);
    await page.selectOption('#searchCondition', cond);
    await page.fill('#catalogSearch', q);
    return page.locator('#searchResults .catalog-item').evaluateAll((l) => l.map((e) => e.dataset.view));
  };
  let r = await results('iPhone 16 Pro Max');
  ok(r.includes('ip16pm') && r.includes('ip16pm-512gb') && r.every((i) => i.includes('ip16pm')), 'search by name', r);
  r = await results('iPhone 18 Pro Max');
  ok(r.length === 4 && r.every((i) => i.startsWith('ip18pm')), 'search newest model', r);
  r = await results('512GB');
  ok(r.length > 10 && r.every((i) => /512/.test(JSON.stringify(data.find((p) => p.id === i)))), 'search by storage', r);
  ok((await results('512 gb')).length === r.length, 'search storage with space');
  r = await results('M3 macbook');
  ok(r.includes('mba15m3'), 'search by model', r);
  r = await results('tablet');
  ok(r.length && r.every((i) => i.startsWith('ipad')), 'search by category word', r);
  r = await results('laptop');
  ok(r.length > 0 && r.every((i) => i.startsWith('mb')), 'laptop search excludes desktops', r);
  r = await results('macbook');
  ok(r.length > 0 && r.every((i) => i.startsWith('mb')), 'macbook search excludes desktops', r);
  r = await results('charger');
  ok(r.length > 0 && !r.some((i) => i.startsWith('case') || i.startsWith('pencil')), 'charger search excludes cases', r);
  ok((await results('iphone13')).includes('ip13'), 'search without a space');
  r = await results('uk iphone 12');
  ok(r.includes('ip12') && r.every((i) => i.startsWith('ip12')), 'search "uk" means UK used', r);
  r = await results('used iphone 13');
  ok(r.includes('ip13') && r.every((i) => i.startsWith('ip13')), 'search by condition', r);
  ok(await page.locator('#searchResults').innerText().then((t) => !/brand new:/i.test(t)), 'used search shows only used prices');
  r = await results('new iphone 13');
  ok(r.length === 0, 'no brand new iPhone 13 is listed', r);
  ok(await page.locator('#searchResults .empty-state').isVisible(), 'empty result message');
  r = await results('', 'watch', 'new');
  ok(r.length === data.filter((p) => p.category === 'watch' && p.variants.some((v) => v.condition === 'new')).length, 'category and condition selects', r);
  await results('<img src=x onerror="window.__xss=1">');
  ok(!(await page.evaluate(() => window.__xss)) && await page.locator('#searchResults img').count() === 0, 'search is XSS safe');
  await results('zzzz');
  await page.click('[data-clear-search]');
  ok(await page.locator('[data-render="catalogue"]').isVisible() && await page.locator('#searchResults').isHidden(), 'clear search restores catalogue');
  await page.fill('#catalogSearch', '   ');
  ok(await page.locator('[data-render="catalogue"]').isVisible(), 'blank search keeps catalogue');

  /* ── Menu and category views ── */
  for (const id of ['page-iphone', 'page-mac', 'page-ipad', 'page-accessories']) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click(`.cat-card[data-open="${id}"]`);
    ok(await page.locator('#' + id).isVisible(), 'view opens ' + id);
    const groups = await page.locator(`#${id} [data-group]`).evaluateAll((l) => l.map((b) => b.dataset.group));
    for (const g of groups) {
      await page.click(`#${id} [data-group="${g}"]`);
      ok(await page.locator(`#${id} .cat-prod-card`).count() > 0, `${id} filter ${g} has products`);
    }
    await page.click(`#${id} [data-group="all"]`);
    await page.fill(`#${id} .cat-search`, 'zzzz');
    ok(await page.locator(`#${id} .empty-state`).isVisible(), id + ' search empty message');
    await page.fill(`#${id} .cat-search`, '');
    await page.click(`#${id} .cat-page-back`);
    ok(await page.locator('#' + id).isHidden(), 'back button closes ' + id);
  }
  await page.click('.cat-card[data-open="page-iphone"]');
  await page.goBack();
  ok(await page.locator('#page-iphone').isHidden() && page.url() === base + '/', 'browser Back closes the view', page.url());
  await page.click('#navHam');
  ok(await page.locator('#mobileMenu').isVisible(), 'mobile menu opens');
  await page.click('#mobileMenu [data-open="page-mac"]');
  ok(await page.locator('#page-mac').isVisible() && await page.locator('#mobileMenu').isHidden(), 'menu opens Mac view');
  await page.keyboard.press('Escape');
  ok(await page.locator('#page-mac').isHidden(), 'Escape closes view');
  await page.click('#navHam');
  await page.click('#mobileMenu a[href="#repairs"]');
  ok(page.url().endsWith('#repairs') && await page.locator('#mobileMenu').isHidden(), 'menu link navigates');
  ok(!(await page.evaluate(() => document.body.classList.contains('no-scroll'))), 'scroll restored');

  /* ── Cart ── */
  const total = () => page.locator('#cartTotal').innerText();
  await page.click('.nav-mobile [data-cart-open]');
  ok(await page.locator('.cart-empty').isVisible() && await page.locator('#checkoutButton').isHidden(), 'empty cart has no checkout');
  await page.click('[data-cart-close]');
  const A = priceOf('ip16pm-256gb', 'new');
  const B = priceOf('ip13', 'uk-used');
  const T = ugx(2 * A + B);
  await page.click('#phonesGrid [data-add="ip16pm-256gb"][data-condition="new"]');
  await page.click('#phonesGrid [data-add="ip16pm-256gb"][data-condition="new"]');
  await page.click('#phonesGrid [data-add="ip13"][data-condition="uk-used"]');
  await page.click('.nav-mobile [data-cart-open]');
  ok(await total() === T, 'cart total', await total());
  ok(await page.locator('.cart-item-card').count() === 2, 'different items are separate lines');
  ok((await page.locator('.nav-mobile .cart-badge').innerText()) === '3', 'badge count');
  await page.click('[data-step="1"][data-line="1"]');
  ok(await total() === ugx(2 * A + 2 * B), 'plus', await total());
  await page.click('[data-step="-1"][data-line="1"]');
  const qty = page.locator('input.cart-qty-num').first();
  for (const bad of ['0', '-3', '2.5', '']) {
    await qty.fill(bad);
    await qty.dispatchEvent('change');
    ok(await qty.inputValue() === '2' && await total() === T, 'invalid quantity rejected: "' + bad + '"', await qty.inputValue());
  }
  await qty.fill('999');
  await qty.dispatchEvent('change');
  ok(await page.locator('input.cart-qty-num').first().inputValue() === '20', 'quantity capped');
  await page.locator('input.cart-qty-num').first().fill('2');
  await page.locator('input.cart-qty-num').first().dispatchEvent('change');
  await page.reload();
  await page.click('.nav-mobile [data-cart-open]');
  ok(await total() === T, 'cart survives reload');
  await page.click('#cartWaButton');
  let msg = await lastMessage(page);
  ok(msg.includes(`iPhone 16 Pro Max 256GB (Brand New) x 2 @ ${ugx(A)} = ${ugx(2 * A)}`) && msg.includes(`iPhone 13 (UK Used) x 1 @ ${ugx(B)}`) && msg.includes('Total at listed prices: ' + T), 'quick WhatsApp summary', msg);
  ok(await total() === T, 'quick WhatsApp keeps cart');

  /* ── Checkout ── */
  await page.click('#checkoutButton');
  await page.click('#checkoutForm [type=submit]');
  ok((await page.locator('#co-name-error').innerText()).length > 0 && (await page.locator('#co-phone-error').innerText()).length > 0, 'checkout validation');
  await page.fill('#co-name', '<img src=x onerror="window.__xss=2"> Jane & Co');
  await page.fill('#co-phone', '123');
  await page.click('#checkoutForm [type=submit]');
  ok((await page.locator('#co-phone-error').innerText()).length > 0, 'bad phone rejected');
  await page.fill('#co-phone', '0772 123 456');
  await page.selectOption('#co-method', 'delivery');
  await page.click('#checkoutForm [type=submit]');
  ok((await page.locator('#co-area-error').innerText()).length > 0, 'delivery needs area');
  await page.fill('#co-area', 'Ntinda');
  await page.fill('#co-notes', 'Black & 128GB?');
  await page.click('#checkoutForm [type=submit]');
  const review = await page.locator('#checkoutBody').innerText();
  ok(/not sent yet/i.test(review) && !/order placed/i.test(review), 'review says not sent', review.slice(0, 80));
  ok(!(await page.evaluate(() => window.__xss)), 'checkout is XSS safe');
  ok((await page.evaluate(() => JSON.parse(localStorage.asu_cart_v1).length)) === 2, 'review keeps cart');
  await page.click('#editOrder');
  ok(await page.inputValue('#co-area') === 'Ntinda' && await page.inputValue('#co-phone') === '0772 123 456', 'details retained');
  await page.click('#checkoutForm [type=submit]');
  await page.click('#sendOrder');
  msg = await lastMessage(page);
  ok(/Delivery to Ntinda/.test(msg) && /Phone: 0772 123 456/.test(msg) && /Black & 128GB\?/.test(msg) && msg.includes(T), 'order message', msg);
  ok((await page.evaluate(() => JSON.parse(localStorage.asu_cart_v1).length)) === 2, 'opening WhatsApp keeps cart');
  await page.click('#notSent');
  ok((await page.evaluate(() => JSON.parse(localStorage.asu_cart_v1).length)) === 2, '"not yet" keeps cart');
  await page.click('.nav-mobile [data-cart-open]');
  await page.click('#checkoutButton');
  await page.click('#checkoutForm [type=submit]');
  await page.click('#sendOrder');
  await page.click('#confirmSent');
  ok((await page.evaluate(() => JSON.parse(localStorage.asu_cart_v1).length)) === 0, 'cart cleared only after confirmation');
  await page.click('[data-checkout-close]');
  await page.evaluate(() => { localStorage.asu_cart_v1 = '{bad json'; });
  await page.reload();
  ok(!page.__errors.length, 'corrupt cart storage handled', page.__errors);
  await page.evaluate(() => { localStorage.asu_cart_v1 = JSON.stringify([{ id: 'gone', condition: 'new', qty: 1 }, { id: 'ip13', condition: 'uk-used', qty: -5 }]); });
  await page.reload();
  await page.click('.nav-mobile [data-cart-open]');
  ok(await page.locator('.cart-item-card.unavailable').count() === 1 && await page.locator('#checkoutButton').isHidden(), 'unavailable item cannot be ordered');
  await page.click('[data-remove="0"]');
  ok(await page.locator('.cart-empty').isVisible(), 'remove item');
  await page.click('[data-cart-close]');

  /* ── Repair booking ── */
  const step = (n) => page.locator('#step' + n).isVisible();
  await page.click('#step1 [data-next]');
  ok(await step(1) && (await page.locator('#stepDeviceError').innerText()).length > 0, 'device required');
  await page.click('#step1 [data-value="Phone"]');
  await page.click('#step1 [data-next]');
  await page.click('#step2 [data-next]');
  ok(await step(2), 'product required');
  await page.click('#step2 [data-value="iPhone"]');
  await page.click('#step2 [data-next]');
  await page.click('#step3 [data-next]');
  ok(await step(3), 'model required');
  await page.fill('#modelInput', 'iPhone 13 & <b>');
  await page.press('#modelInput', 'Enter');
  await page.click('#step4 [data-next]');
  ok(await step(4), 'issue required');
  await page.click('#step4 [data-value="Battery Issues"]');
  await page.click('#step4 [data-next]');
  ok(/wear/.test(await page.locator('#causesText').innerText()), 'causes shown');
  await page.click('#step5 [data-next]');
  const battery = repairs.iphones.map((m) => m.prices.battery).filter(Boolean);
  ok((await page.locator('#costRange').innerText()).includes(`${ugx(Math.min(...battery))} to ${ugx(Math.max(...battery))}`), 'unknown model shows a range');
  ok(/estimate subject to inspection/i.test(await page.locator('#step6').innerText()), 'estimate disclaimer');
  for (const n of [6, 5, 4, 3, 2]) await page.click(`#step${n} [data-back]`);
  ok(await page.locator('#step1 [data-value="Phone"].selected').count() === 1, 'device retained');
  await page.click('#step1 [data-next]');
  await page.click('#step2 [data-next]');
  ok(await page.inputValue('#modelInput') === 'iPhone 13 & <b>', 'model retained');
  await page.click('#step3 [data-next]');
  ok(await page.locator('#step4 [data-value="Battery Issues"].selected').count() === 1, 'issue retained');
  for (const n of [4, 5, 6]) await page.click(`#step${n} [data-next]`);
  await page.fill('#repairName', 'Sam');
  await page.click('#bookWaBtn');
  msg = await lastMessage(page);
  ok(/Device: Phone/.test(msg) && /Model: iPhone 13 & <b>/.test(msg) && /Issue: Battery Issues/.test(msg) && /Name: Sam/.test(msg) && /estimate/i.test(msg), 'repair message', msg);
  for (const n of [7, 6, 5, 4, 3, 2]) await page.click(`#step${n} [data-back]`);
  await page.click('#step1 [data-value="Laptop"]');
  for (const n of [1, 2, 3, 4, 5]) await page.click(`#step${n} [data-next]`);
  ok(/after inspection/.test(await page.locator('#costRange').innerText()), 'non-iPhone quoted after inspection');
  const quote = async (model, issue) => {
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.click('#step1 [data-value="Phone"]');
    await page.click('#step1 [data-next]');
    await page.click('#step2 [data-value="iPhone"]');
    await page.click('#step2 [data-next]');
    await page.fill('#modelInput', model);
    await page.click('#step3 [data-next]');
    await page.click(`#step4 [data-value="${issue}"]`);
    await page.click('#step4 [data-next]');
    await page.click('#step5 [data-next]');
    return page.locator('#costRange').innerText();
  };
  const price = (name, key) => ugx(repairs.iphones.find((m) => m.name === name).prices[key]);
  for (const [typed, name, issue, key] of [['iphone 13 pro max', 'iPhone 13 Pro Max', 'Screen Broken', 'screen'], ['13PROMAX', 'iPhone 13 Pro Max', 'Battery Issues', 'battery'], ['iPhone SE 3', 'iPhone SE 2022', 'Battery Issues', 'battery'], ['iphone xr', 'iPhone XR', 'Not Charging', 'charging']]) {
    const shown = await quote(typed, issue);
    ok(shown.includes(price(name, key)) && shown.includes(name), `booking estimate for "${typed}"`, shown);
  }
  ok(/after inspection/.test(await quote('iPhone Air', 'Screen Broken')), 'no invented price for a model without one');

  /* ── Sell form ── */
  let before = await page.evaluate(() => window.__opened.length);
  await page.click('#sellForm [type=submit]');
  ok(await page.evaluate(() => window.__opened.length) === before && (await page.locator('#sellModelError').innerText()).length > 0, 'sell validation');
  await page.selectOption('#sellDeviceType', 'iPhone');
  await page.fill('#sellModel', 'iPhone 12');
  await page.selectOption('#sellCondition', { index: 2 });
  await page.fill('#sellPrice', 'abc');
  await page.fill('#sellContact', '0772123456');
  await page.click('#sellForm [type=submit]');
  ok(await page.evaluate(() => window.__opened.length) === before, 'bad price rejected');
  await page.fill('#sellPrice', '1,500,000');
  await page.click('#sellForm [type=submit]');
  msg = await lastMessage(page);
  ok(/Model: iPhone 12/.test(msg) && /UGX 1,500,000/.test(msg) && /0772123456/.test(msg), 'sell message', msg);

  /* ── Swap calculator ── */
  const options = await page.locator('#swapDesired option').evaluateAll((l) => l.map((o) => [o.value, +o.dataset.price]));
  ok(options.length === data.filter((p) => p.swap_option).length, 'swap options', options.length);
  for (const [id, price] of options) {
    const listedNew = data.find((p) => p.id === id).variants.find((v) => v.condition === 'new').price;
    await page.selectOption('#swapDesired', id);
    await page.selectOption('#swapMyCondition', '700000');
    const shown = await page.locator('#topUpAmount').innerText();
    ok(price === listedNew && shown === 'UGX ' + (price - 700000).toLocaleString('en-US'), 'swap math ' + id, shown);
  }
  before = await page.evaluate(() => window.__opened.length);
  await page.click('#swapWaBtn');
  ok(await page.evaluate(() => window.__opened.length) === before, 'swap needs device');
  await page.fill('#swapMyDevice', 'iPhone 11');
  await page.click('#swapWaBtn');
  msg = await lastMessage(page);
  ok(/My device: iPhone 11/.test(msg) && /Condition: Good/.test(msg) && /Illustrative top-up/.test(msg), 'swap message', msg);
  ok(!page.__errors.length, 'homepage flows: no console errors', page.__errors);
  await page.context().close();

  /* ── Repair pages carry the right prices ── */
  for (const m of repairs.iphones) {
    const slug = m.name.toLowerCase().replace(/[()"]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const html = fs.readFileSync(path.join(root, 'repairs', slug + '-repair.html'), 'utf8');
    const table = html.slice(html.indexOf('id="estimates"'), html.indexOf('</table>'));
    const shown = [...table.matchAll(/<span class="price-value">UGX ([\d,]+)<\/span>/g)].map((x) => +x[1].replace(/,/g, '')).sort((a, b) => a - b);
    const listed = Object.values(m.prices).sort((a, b) => a - b);
    ok(JSON.stringify(shown) === JSON.stringify(listed), m.name + ' page shows exactly the listed prices', { shown, listed });
    ok(html.includes(`<title>${m.name.replace(/&/g, '&amp;')} `) && html.includes(`href="${site.url}/repairs/${slug}-repair.html"`), m.name + ' title and canonical');
  }
  page = await open('/');
  ok(await page.locator('.model-links a').count() === repairs.iphones.length, 'homepage links every repair page');
  await page.context().close();

  /* ── Branding: logos, icons and sharing images load ── */
  for (const url of ['/', '/iphones-uganda.html', '/repairs/iphone-13-pro-max-repair.html', '/404.html']) {
    for (const width of [320, 1280]) {
      page = await open(url);
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate(() => Promise.all([...document.querySelectorAll('img[src*="/brand/"]')].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
      const state = await page.evaluate(async () => {
        const logos = [...document.querySelectorAll('img[src*="/brand/"]')];
        const links = [...document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')].map((l) => l.href);
        const share = new URL(document.querySelector('meta[property="og:image"]').content).pathname;
        const icons = (await (await fetch('/site.webmanifest')).json()).icons.map((i) => i.src);
        const nav = document.querySelector('.nav-mark img').getBoundingClientRect();
        const cart = [...document.querySelectorAll('#mainNav .cart-icon-btn')].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
        return { logos: logos.length, broken: logos.filter((i) => !i.naturalWidth).map((i) => i.src), files: [...links, share, ...icons], share, clear: cart.every((r) => r.left >= nav.right), ratio: nav.width / nav.height };
      });
      /* Requested outside the page: Chromium refuses an in-page fetch of /favicon.ico while routes are intercepted. */
      state.bad = [];
      for (const file of state.files) {
        const response = await page.context().request.get(new URL(file, page.url()).href);
        if (!response.ok() || !(await response.body()).length) state.bad.push(file);
      }
      ok(state.files.length >= 8 && state.logos >= 2 && !state.broken.length && !state.bad.length, `${url} ${width}px brand files load`, state);
      ok(state.clear && Math.abs(state.ratio - 797 / 181) < 0.1, `${url} ${width}px header logo undistorted and clear of the cart`, state);
      ok(state.share.endsWith(url.includes('repair') ? 'share-light.jpg' : 'og-dark.jpg'), `${url} sharing image`, state.share);
      await page.context().close();
    }
  }

  /* ── Landing page cart ── */
  page = await open('/macbooks-uganda.html');
  await page.click('[data-add="mba15m3"][data-condition="new"]');
  await page.click('.nav-mobile [data-cart-open]');
  ok(await page.locator('#cartTotal').innerText() === ugx(priceOf('mba15m3', 'new')), 'landing page cart');
  await page.context().close();

  /* ── Supabase (stubbed) ── */
  const KEY = 'sb_publishable_test';
  const remote = (key, handler, seen) => ({
    setup: async (context) => {
      await context.route('**/assets/js/config.js', (route) => route.fulfill({ contentType: 'text/javascript', body: `window.ASU_CONFIG=${JSON.stringify({ whatsapp: site.whatsapp, phoneDisplay: site.phoneDisplay, gaMeasurementId: '', supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: key })};` }));
      await context.route('https://demo.supabase.co/**', (route) => { seen.push(route.request().headers()); return handler(route); });
    }
  });
  const rows = [
    { product_key: 'ip17', name: '<img src=x onerror="window.__xss=3">Test Phone', category: 'iphone', subcategory: 'iphone-17', condition: 'new', price_ugx: 1000000, stock_status: 'in_stock', featured_rank: 1, swap_option: true, storage: '256GB', specs: '<script>window.__xss=4</script>', images: ['javascript:alert(1)'] },
    { product_key: 'ip17', name: 'x', category: 'iphone', subcategory: 'iphone-17', condition: 'uk-used', price_ugx: null, stock_status: 'unknown', storage: '256GB' },
    { product_key: 'sold', name: 'Sold Out Mac', category: 'mac', subcategory: 'macbook-air', condition: 'new', price_ugx: 2000000, stock_status: 'out_of_stock', featured_rank: 1, is_deal: false },
    { product_key: 'deal', name: 'Deal Watch', category: 'watch', subcategory: 'wearables', condition: 'uk-used', price_ugx: 500000, is_deal: true },
    { name: 'Bad category', category: 'tv', condition: 'new' }
  ];
  let seen = [];
  page = await open('/', remote(KEY, (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(rows), headers: { 'access-control-allow-origin': '*' } }), seen));
  await page.waitForFunction(() => document.querySelectorAll('#phonesGrid .prod-item').length === 1);
  ok(seen.length && seen[seen.length - 1].apikey === KEY, 'Supabase request uses public key');
  ok(!(await page.evaluate(() => window.__xss)) && await page.locator('img[src^="javascript"]').count() === 0, 'database text is XSS safe');
  ok(await page.locator('[data-tab="iphone17"]').count() === 1, 'new iPhone generation gets a tab');
  ok(await page.locator('#phonesGrid [data-add]').count() === 1, 'price on request cannot be added');
  ok(/Price on request/.test(await page.locator('#phonesGrid').innerText()), 'price on request shown');
  ok(await page.locator('#laptopGrid [data-add]').count() === 0 && /Out of stock/.test(await page.locator('#laptopGrid').innerText()), 'out of stock cannot be added');
  ok(await page.locator('.selloff-card').count() === 1, 'database deal shown');
  await page.context().close();
  for (const [label, handler] of [
    ['server error', (route) => route.fulfill({ status: 500, body: 'no', headers: { 'access-control-allow-origin': '*' } })],
    ['network failure', (route) => route.abort()],
    ['empty table', (route) => route.fulfill({ contentType: 'application/json', body: '[]', headers: { 'access-control-allow-origin': '*' } })],
    ['bad json', (route) => route.fulfill({ contentType: 'application/json', body: '{oops', headers: { 'access-control-allow-origin': '*' } })],
    ['timeout', () => new Promise(() => {})]
  ]) {
    seen = [];
    page = await open('/', remote(KEY, handler, seen));
    await page.waitForTimeout(label === 'timeout' ? 5600 : 600);
    ok(await page.locator('#phonesGrid .prod-item').count() === homePhoneCount, 'Supabase ' + label + ' keeps built-in catalogue');
    await page.click('#phonesGrid [data-add="ip16pm-256gb"][data-condition="new"]');
    ok((await page.locator('.nav-mobile .cart-badge').innerText()) === '1', 'cart works after ' + label);
    await page.context().close();
  }
  for (const secret of ['sb_secret_abc', 'x.' + Buffer.from('{"role":"service_role"}').toString('base64') + '.y']) {
    seen = [];
    page = await open('/', remote(secret, (route) => route.abort(), seen));
    await page.waitForTimeout(500);
    ok(seen.length === 0, 'secret key is refused');
    await page.context().close();
  }

  const mixed = [{ product_key: 'ipadminiA17', name: 'iPad mini (A17 Pro)', category: 'ipad', subcategory: 'ipad-mini', condition: 'new', price_ugx: 3200000 }];
  seen = [];
  page = await open('/ipads-uganda.html', remote(KEY, (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(mixed), headers: { 'access-control-allow-origin': '*' } }), seen));
  await page.waitForFunction(() => document.querySelectorAll('[data-render="list"] .catalog-item').length === 1);
  ok(await page.locator('#p-ipadminiA17').count() === 1, 'database keeps product ids, so saved carts still match');
  await page.context().close();

  /* ── Analytics (stubbed GA) ── */
  page = await open('/', {
    setup: async (context) => {
      await context.route('**/assets/js/config.js', (route) => route.fulfill({ contentType: 'text/javascript', body: `window.ASU_CONFIG=${JSON.stringify({ whatsapp: site.whatsapp, phoneDisplay: site.phoneDisplay, gaMeasurementId: 'G-TEST12345' })};` }));
      await context.route('https://www.googletagmanager.com/**', (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));
      await context.route('https://wa.me/**', (route) => route.fulfill({ body: 'ok' }));
    }
  });
  await page.locator('#phonesGrid .prod-item').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.fill('#catalogSearch', 'iphone 0772123456');
  await page.waitForTimeout(1200);
  await page.fill('#catalogSearch', '');
  await page.click('#phonesGrid [data-add="ip16pm-256gb"][data-condition="new"]');
  await page.click('.nav-mobile [data-cart-open]');
  await page.click('#checkoutButton');
  await page.fill('#co-name', 'Private Person');
  await page.fill('#co-phone', '0772999888');
  await page.click('#checkoutForm [type=submit]');
  await page.click('#sendOrder');
  await page.click('[data-checkout-close]');
  await page.evaluate(() => document.addEventListener('click', (e) => { if (e.target.closest('a[href^="https://wa.me"]')) e.preventDefault(); }));
  await page.click('.repair-card');
  const events = await page.evaluate(() => window.dataLayer.map((a) => Array.from(a)).filter((a) => a[0] === 'event'));
  const names = new Set(events.map((e) => e[1]));
  for (const n of ['view_item', 'search', 'add_to_cart', 'begin_checkout', 'whatsapp_click', 'generate_lead']) ok(names.has(n), 'analytics event ' + n, [...names]);
  ok(!/Private Person|0772999888|0772123456/.test(JSON.stringify(events)), 'no personal data in analytics');
  await page.context().close();

  page = await open('/');
  ok(await page.evaluate(() => !window.dataLayer && !document.querySelector('script[src*="googletagmanager"]')), 'no tracking without an ID');
  await page.context().close();

  await browser.close();
  server.close();
  console.log(`${passed} passed, ${failures.length} failed`);
  failures.forEach((f) => console.log('FAIL ' + f));
  process.exit(failures.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
