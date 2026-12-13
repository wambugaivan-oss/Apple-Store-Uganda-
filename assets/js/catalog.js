/*
 * Shared catalogue logic: validation, search and HTML rendering.
 * Used by the browser (window.ASUCatalog) and by scripts/build.js (require),
 * so the pre-rendered HTML and the live page can never drift apart.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ASUCatalog = factory();
})(this, function () {
  'use strict';

  var CATEGORIES = ['iphone', 'mac', 'ipad', 'airpods', 'watch', 'accessory'];
  var CATEGORY_WORDS = {
    iphone: 'iphone iphones phone phones smartphone',
    mac: 'mac macs computer computers',
    ipad: 'ipad ipads tablet tablets',
    airpods: 'airpods airpod earbuds earphones headphones audio',
    watch: 'watch watches smartwatch wearable',
    accessory: 'accessory accessories'
  };
  var GROUP_WORDS = {
    'macbook-pro': 'laptop laptops macbooks', 'macbook-air': 'laptop laptops macbooks', imac: 'desktop desktops',
    charging: 'charger charging', protection: 'protection'
  };
  var CONDITION_LABEL = { 'new': 'Brand New', 'uk-used': 'UK Used' };
  var STOCK_LABEL = {
    unknown: 'Confirm availability on WhatsApp',
    in_stock: 'In stock',
    out_of_stock: 'Out of stock',
    on_request: 'Available on request'
  };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function formatUGX(n) {
    return 'UGX ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function validPrice(n) {
    return typeof n === 'number' && isFinite(n) && n > 0 && n < 1e10;
  }

  function priceText(variant) {
    return validPrice(variant.price) ? formatUGX(variant.price) : 'Price on request';
  }

  /* Display name including the storage size, for listings that are priced per size. */
  function title(p) {
    return p.storage && p.name.indexOf(p.storage) === -1 ? p.name + ' ' + p.storage : p.name;
  }

  function safeImage(url) {
    if (typeof url !== 'string') return null;
    return /^(https:\/\/|\/(?!\/))[^\s"'<>]+$/.test(url) ? url : null;
  }

  var IPHONE_ART_FILES = ["iphone-11-pro-max.svg","iphone-11-pro.svg","iphone-11.svg","iphone-12-mini.svg","iphone-12-pro-max.svg","iphone-12-pro.svg","iphone-12.svg","iphone-13-mini.svg","iphone-13-pro-max.svg","iphone-13-pro.svg","iphone-13.svg","iphone-14-plus.svg","iphone-14-pro-max.svg","iphone-14-pro.svg","iphone-14.svg","iphone-15-plus.svg","iphone-15-pro-max.svg","iphone-15-pro.svg","iphone-15.svg","iphone-16-plus.svg","iphone-16-pro-max.svg","iphone-16-pro.svg","iphone-16.svg","iphone-16e.svg","iphone-17-pro-max.svg","iphone-17-pro.svg","iphone-17.svg","iphone-17e.svg","iphone-18-pro-max.svg","iphone-18-pro.svg"];
  function iphoneArtPath(model) {
    return '/assets/img/iphones/iphone-catalog-sprite.webp';
  }

  function iphoneArtPosition(model) {
    var key = String(model || '').toLowerCase();
    var n = /iphone\s*(\d+)/i.exec(key);
    var index = n ? (parseInt(n[1], 10) - 6) : 0;
    if (/pro max/.test(key)) index += 3;
    else if (/pro/.test(key)) index += 2;
    else if (/plus|air|duo/.test(key)) index += 1;
    else if (/mini|se|e$/.test(key)) index += 4;
    index = ((index % 16) + 16) % 16;
    return { x: (index % 4) * 100 / 3, y: Math.floor(index / 4) * 100 / 3 };
  }

  function waLink(number, message) {
    return 'https://wa.me/' + number + '?text=' + encodeURIComponent(message);
  }

  function enquiryMessage(product, variant) {
    var name = product.name + (product.storage ? ' (' + product.storage + ')' : '');
    var msg = 'Hello Apple Store Uganda, I would like to ask about: ' + name;
    if (variant) {
      msg += ' - ' + CONDITION_LABEL[variant.condition];
      if (validPrice(variant.price)) msg += ' - listed at ' + formatUGX(variant.price);
    }
    return msg + '. Is it available?';
  }

  /* Convert rows from the Supabase "products" table into the local product shape. */
  function fromRows(rows) {
    if (!Array.isArray(rows)) return [];
    var byKey = Object.create(null);
    var out = [];
    rows.forEach(function (r) {
      if (!r || typeof r.name !== 'string' || !r.name.trim()) return;
      if (CATEGORIES.indexOf(r.category) === -1) return;
      if (!CONDITION_LABEL[r.condition]) return;
      /* Keep product_key exactly (saved carts and page anchors depend on it). */
      var base = r.product_key ? String(r.product_key).replace(/[^A-Za-z0-9-]+/g, '-') : r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      var key = [base, r.storage || '', r.ram || ''].join('|');
      var p = byKey[key];
      if (!p) {
        var id = base;
        var extra = [r.storage, r.ram].filter(Boolean).join('-').toLowerCase().replace(/[^a-z0-9-]+/g, '');
        if (out.some(function (o) { return o.id === id; })) id = base + '-' + (extra || out.length);
        p = byKey[key] = {
          id: id,
          name: r.name.trim(),
          brand: r.brand || 'Apple',
          model: r.model || r.name.trim(),
          category: r.category,
          group: r.subcategory || r.category,
          storage: r.storage || null,
          ram: r.ram || null,
          tag: r.tag || '',
          badge: r.badge || null,
          specs: r.specs || '',
          description: r.description || null,
          emoji: { iphone: '📱', mac: '💻', ipad: '📱', airpods: '🎧', watch: '⌚', accessory: '🔌' }[r.category],
          images: [],
          featured: r.featured_rank || null,
          swap_option: !!r.swap_option,
          variants: []
        };
        out.push(p);
      }
      (Array.isArray(r.images) ? r.images : []).forEach(function (u) {
        var s = safeImage(u);
        if (s && p.images.indexOf(s) === -1) p.images.push(s);
      });
      if (p.variants.some(function (v) { return v.condition === r.condition; })) return;
      var price = r.price_ugx == null ? null : Number(r.price_ugx);
      var stock = STOCK_LABEL[r.stock_status] ? r.stock_status : 'unknown';
      var quantity = r.stock_quantity === null || r.stock_quantity === undefined ? null : Number(r.stock_quantity);
      if (Number.isFinite(quantity) && quantity > 0) stock = 'in_stock';
      else if (quantity === 0) stock = 'out_of_stock';
      p.variants.push({
        condition: r.condition,
        price: validPrice(price) ? price : null,
        stock: stock,
        stock_quantity: Number.isFinite(quantity) ? quantity : null,
        price_confirmed: r.price_confirmed === true,
        deal: r.is_deal === true
      });
    });
    out.forEach(function (p) {
      p.variants.sort(function (a, b) { return a.condition === 'new' ? -1 : b.condition === 'new' ? 1 : 0; });
    });
    return out;
  }

  function normalise(text) {
    return String(text || '').toLowerCase()
      .replace(/(\d+)\s+(gb|tb)\b/g, '$1$2')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  /* Pull condition words out of a query so "used iphone 13" filters by condition. */
  function parseQuery(query) {
    var q = ' ' + normalise(query).replace(/\b(iphone|ipad)(\d)/g, '$1 $2') + ' ';
    var condition = null;
    if (/ (uk used|ukused|used|second hand|secondhand|pre owned|uk) /.test(q)) {
      condition = 'uk-used';
      q = q.replace(/ (uk used|ukused|used|second hand|secondhand|pre owned|uk) /g, ' ');
    }
    if (/ (brand new|new|sealed) /.test(q)) {
      condition = condition ? null : 'new';
      q = q.replace(/ (brand new|new|sealed) /g, ' ');
    }
    return { condition: condition, tokens: q.trim() ? q.trim().split(/\s+/) : [] };
  }

  function haystack(p) {
    return ' ' + normalise([p.name, p.model, p.brand, p.storage, p.ram, CATEGORY_WORDS[p.category], GROUP_WORDS[p.group], p.tag].join(' '));
  }

  function matches(product, query) {
    var parsed = typeof query === 'string' ? parseQuery(query) : query;
    if (parsed.condition && !product.variants.some(function (v) { return v.condition === parsed.condition; })) return false;
    var hay = haystack(product);
    return parsed.tokens.every(function (t) { return hay.indexOf(' ' + t) !== -1; });
  }

  function search(products, query) {
    var parsed = parseQuery(query);
    return products.filter(function (p) { return matches(p, parsed); });
  }

  function variantsFor(p, condition) {
    return condition ? p.variants.filter(function (v) { return v.condition === condition; }) : p.variants;
  }

  function stockHtml(variants) {
    return variants.map(function (v) {
      var label = STOCK_LABEL[v.stock] || STOCK_LABEL.unknown;
      if (v.stock === 'in_stock' && Number.isInteger(v.stock_quantity) && v.stock_quantity > 0) label += ' · ' + v.stock_quantity + ' pieces';
      if (variants.length > 1 && v.stock !== 'unknown') label = CONDITION_LABEL[v.condition] + ': ' + label;
      return { label: label, stock: v.stock };
    }).filter(function (item, i, all) {
      return all.findIndex(function (o) { return o.label === item.label; }) === i;
    }).map(function (item) {
      return '<span class="stock stock-' + esc(item.stock) + '">' + esc(item.label) + '</span>';
    }).join('');
  }

  function priceHtml(variants, mainClass, subClass) {
    return variants.map(function (v, i) {
      return '<span class="' + (i === 0 ? mainClass : subClass) + '"><span class="price-cond">' +
        CONDITION_LABEL[v.condition] + ':</span> ' + priceText(v) + '</span>';
    }).join('');
  }

  function actionsHtml(p, variants, cfg) {
    var eligible = (variants || []).filter(function (v) { return v.stock !== 'out_of_stock'; });
    var chosen = eligible.find(function (v) { return v.condition === 'new' && validPrice(v.price); }) ||
      eligible.find(function (v) { return validPrice(v.price); }) || eligible[0] || null;
    var buy = chosen && validPrice(chosen.price)
      ? '<button type="button" class="prod-item-addcart' + (chosen.condition === 'uk-used' ? ' is-used' : '') +
        '" data-add="' + esc(p.id) + '" data-condition="' + esc(chosen.condition) +
        '" aria-label="Buy ' + esc(title(p)) + ' (' + esc(CONDITION_LABEL[chosen.condition] || chosen.condition) + ')">Buy</button>'
      : '<a class="prod-item-addcart" href="' + esc(p.seoUrl || ('/item.html?id=' + encodeURIComponent(p.id))) +
        '" aria-label="View buying options for ' + esc(title(p)) + '">Buy</a>';
    var wa = waLink(cfg.whatsapp, enquiryMessage(p, chosen));
    return '<span class="item-actions">' + buy +
      '<a class="btn-enquire" href="' + esc(wa) + '" target="_blank" rel="noopener" data-wa="product" data-product="' + esc(p.id) +
      '" aria-label="Ask about ' + esc(title(p)) + ' on WhatsApp">WhatsApp</a>' +
      '<a class="btn-call" href="tel:+256756922058" aria-label="Call Apple Store Uganda about ' + esc(title(p)) + '">Call</a></span>';
  }

  function imageHtml(p) {
    var src = p.images && safeImage(p.images[0]);
    if (!src) return '';
    return '<img class="prod-photo" src="' + esc(src) + '" alt="' + esc(p.brand + ' ' + title(p)) +
      '" width="320" height="320" loading="lazy" decoding="async">';
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function nameLink(p, variants, cfg) {
    return '<a class="item-link" href="' + esc(p.seoUrl || ('/item.html?id=' + encodeURIComponent(p.id))) + '" data-product="' + esc(p.id) + '">' + esc(title(p)) + '</a>';
  }

  /* Large homepage row (iPhone lineup, Mac & iPad). */
  function homeRow(p, index, cat, cfg) {
    return '<article class="prod-item" data-cat="' + esc(cat) + '" data-view="' + esc(p.id) + '">' +
      '<div class="prod-item-idx">' + pad(index) + '</div>' +
      '<div class="prod-item-body">' +
      '<div class="prod-item-tag">' + esc(p.tag) + (p.badge ? ' <span class="badge badge-new">' + esc(p.badge) + '</span>' : '') + '</div>' +
      imageHtml(p) +
      '<h3 class="prod-item-name">' + nameLink(p, p.variants, cfg) + '</h3>' +
      '<div class="prod-item-desc">' + esc(p.specs) + '</div>' +
      stockHtml(p.variants) +
      '</div>' +
      '<div class="prod-item-right">' + priceHtml(p.variants, 'prod-item-price', 'prod-item-price-used') + actionsHtml(p, p.variants, cfg) + '</div>' +
      '</article>';
  }

  /* Compact catalogue row (homepage catalogue, search results, landing pages). */
  function catalogRow(p, index, cfg, opts) {
    opts = opts || {};
    var variants = variantsFor(p, opts.condition);
    if (!variants.length) return '';
    var conditions = variants.map(function (v) { return v.condition; }).join(' ');
    var heading = opts.heading || 'h3';
    return '<article class="catalog-item" data-cond="' + conditions + '" data-view="' + esc(p.id) + '"' + (opts.anchor ? ' id="p-' + esc(p.id) + '"' : '') + '>' +
      '<div class="ci-idx">' + pad(index) + '</div>' +
      '<div class="ci-body">' + imageHtml(p) +
      '<' + heading + ' class="ci-name">' + nameLink(p, variants, cfg) + (p.badge ? ' <span class="ci-tag premium">' + esc(p.badge) + '</span>' : '') + '</' + heading + '>' +
      '<div class="ci-spec">' + esc(p.specs) + '</div>' +
      (p.description ? '<div class="ci-spec">' + esc(p.description) + '</div>' : '') +
      stockHtml(variants) + '</div>' +
      '<div class="ci-right">' + priceHtml(variants, 'ci-price-new', 'ci-price-used') + actionsHtml(p, variants, cfg) + '</div>' +
      '</article>';
  }

  /* Card used inside the full-screen category views. */
  function card(p, cfg) {
    return '<article class="cat-prod-card" data-pid="' + esc(p.id) + '" data-view="' + esc(p.id) + '">' +
      (p.badge ? '<div class="cat-prod-card-badge badge badge-new">' + esc(p.badge) + '</div>' : '') +
      (imageHtml(p) || '<span class="cat-prod-emoji" aria-hidden="true">' + esc(p.emoji) + '</span>') +
      '<div class="cat-prod-tag">' + esc(p.tag) + '</div>' +
      '<h3 class="cat-prod-name">' + nameLink(p, p.variants, cfg) + '</h3>' +
      '<div class="cat-prod-spec">' + esc(p.specs) + '</div>' +
      stockHtml(p.variants) +
      priceHtml(p.variants, 'cat-prod-price-new', 'cat-prod-price-used') +
      actionsHtml(p, p.variants, cfg) +
      '</article>';
  }

  /* ---- Homepage groupings ---- */
  var HOME_MORE = function (p) { return (p.category === 'mac' || p.category === 'ipad') && p.featured; };

  function byFeatured(a, b) { return (a.featured || 9999) - (b.featured || 9999); }

  /* Group every iPhone SKU into one model card. Storage and condition choices live on its detail page. */
  function iphoneModels(products) {
    var byModel = Object.create(null);
    var out = [];
    products.forEach(function (p) {
      if (p.category !== 'iphone' || p.model === 'iPhone 6s') return;
      var key = p.model || p.name;
      if (!byModel[key]) {
        byModel[key] = { model: key, products: [], primary: p };
        out.push(byModel[key]);
      }
      var group = byModel[key];
      group.products.push(p);
      var hasNew = p.variants.some(function (v) { return v.condition === 'new'; });
      var primaryHasNew = group.primary.variants.some(function (v) { return v.condition === 'new'; });
      if (hasNew && !primaryHasNew) group.primary = p;
    });
    return out;
  }

  function phoneFilter(group) {
    if (/Pro|Duo/.test(group.model)) return 'flagship';
    var m = /iPhone\s+(\d+)/.exec(group.model);
    return m && +m[1] >= 15 ? 'midrange' : 'older';
  }

  function iphoneCard(group, index, cfg) {
    var allVariants = [];
    group.products.forEach(function (p) {
      (p.variants || []).forEach(function (v) { allVariants.push(v); });
    });
    var prices = allVariants.filter(function (v) { return validPrice(v.price); }).map(function (v) { return v.price; });
    var highest = prices.length ? Math.max.apply(Math, prices) : null;
    var conditions = [];
    if (allVariants.some(function (v) { return v.condition === 'new'; })) conditions.push('Brand New');
    if (allVariants.some(function (v) { return v.condition === 'uk-used'; })) conditions.push('UK Used');
    var sample = group.products.filter(function (p) { return p.specs; })[0] || group.primary;
    var photo = group.products.reduce(function (found, p) { return found || (p.images && safeImage(p.images[0])); }, null);
    var pos = iphoneArtPosition(group.model);
    var art = photo
      ? '<img class="iphone-card-photo" src="' + esc(photo) + '" alt="Apple ' + esc(group.model) + ' product image" width="320" height="320" loading="lazy" decoding="async" onerror="this.onerror=null;var d=document.createElement(\'div\');d.className=\'iphone-card-photo iphone-card-sprite\';d.setAttribute(\'role\',\'img\');d.setAttribute(\'aria-label\',this.alt);d.style.backgroundImage=\'url(/assets/img/iphones/iphone-catalog-sprite.webp)\';d.style.backgroundPosition=\'' + pos.x + '% ' + pos.y + '%\';this.replaceWith(d)">'
      : '<div class="iphone-card-photo iphone-card-sprite" role="img" aria-label="Apple ' + esc(group.model) + ' product image" style="background-image:url(' + esc(iphoneArtPath(group.model)) + ');background-position:' + pos.x + '% ' + pos.y + '%"></div>';
    var guide = highest ? 'Market guide up to ' + formatUGX(highest) : 'Price on request';
    var href = group.primary.seoUrl || ('/item.html?id=' + encodeURIComponent(group.primary.id));
    return '<article class="prod-item iphone-model-card" data-cat="' + phoneFilter(group) + '" data-view="' + esc(group.primary.id) + '">' +
      '<a class="item-link iphone-model-card-link" href="' + esc(href) + '" data-product="' + esc(group.primary.id) + '">' +
      '<div class="iphone-card-art">' + art + '</div>' +
      '<div class="iphone-card-kicker">APPLE IPHONE · ' + String(index).padStart(2, '0') + '</div>' +
      '<h3 class="iphone-card-name">' + esc(group.model) + '</h3>' +
      '<p class="iphone-card-spec">' + esc(sample.specs || 'Choose storage, colour and condition') + '</p>' +
      '<div class="iphone-card-conditions">' + conditions.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>' +
      '<span class="prod-item-price">' + esc(guide) + '</span>' +
      '<span class="iphone-card-cta">Choose options <span aria-hidden="true">→</span></span>' +
      '</a></article>';
  }

  function homePhones(products, cfg) {
    var models = iphoneModels(products);
    var firstForty = models.slice(0, 40).map(function (group, i) { return iphoneCard(group, i + 1, cfg); }).join('\n');
    var remaining = models.slice(40).map(function (group, i) { return iphoneCard(group, i + 41, cfg); }).join('\n');
    return '<div class="iphone-model-grid">' + firstForty + '</div>' +
      (remaining ? '<details class="iphone-model-more"><summary>Show ' + (models.length - 40) + ' more iPhone models</summary><div class="iphone-model-grid">' + remaining + '</div></details>' : '');
  }

  function homeMacIpad(products, cfg) {
    var rank = { mac: 0, ipad: 1 };
    return products.filter(HOME_MORE).sort(function (a, b) {
      return rank[a.category] - rank[b.category] || byFeatured(a, b);
    }).map(function (p, i) {
      var cat = p.category === 'ipad' ? 'tablet' : (p.group === 'imac' ? 'imac' : 'laptop');
      return homeRow(p, i + 1, cat, cfg);
    }).join('\n');
  }

  var TABS = [
    { id: 'iphone16', label: 'iPhone 16', conditions: true, test: function (p) { return p.group === 'iphone-16'; } },
    { id: 'iphone15', label: 'iPhone 15', conditions: true, test: function (p) { return p.group === 'iphone-15'; } },
    { id: 'iphone14', label: 'iPhone 14 & older', conditions: true, test: function (p) { return p.category === 'iphone' && p.group !== 'iphone-16' && p.group !== 'iphone-15'; } },
    { id: 'mac-cat', label: 'Mac', conditions: true, test: function (p) { return p.category === 'mac'; } },
    { id: 'ipads', label: 'iPad', conditions: true, test: function (p) { return p.category === 'ipad'; } },
    { id: 'airpods-cat', label: 'AirPods & Watch', conditions: true, test: function (p) { return p.category === 'airpods' || p.category === 'watch'; } },
    { id: 'accessories-cat', label: 'Accessories', conditions: true, test: function (p) { return p.category === 'accessory'; } }
  ];

  /* Newer iPhone groups added through the database get their own tab automatically. */
  function tabsFor(products) {
    var extra = [];
    products.forEach(function (p) {
      var m = p.category === 'iphone' && /^iphone-(\d+)$/.exec(p.group || '');
      if (m && +m[1] > 16 && extra.indexOf(+m[1]) === -1) extra.push(+m[1]);
    });
    var newer = extra.sort(function (a, b) { return b - a; }).map(function (n) {
      return { id: 'iphone' + n, label: 'iPhone ' + n, conditions: true, test: function (p) { return p.group === 'iphone-' + n; } };
    });
    return newer.concat(TABS).map(function (t) {
      if (t.id !== 'iphone14' || !newer.length) return t;
      return {
        id: t.id, label: t.label, conditions: true,
        test: function (p) { return t.test(p) && !newer.some(function (n) { return n.test(p); }); }
      };
    });
  }

  function catalogue(products, cfg, activeId) {
    var tabs = tabsFor(products).filter(function (t) { return products.some(t.test); });
    if (!tabs.length) return '<p class="empty-state">No products are listed right now. Please ask us on WhatsApp.</p>';
    if (!tabs.some(function (t) { return t.id === activeId; })) activeId = tabs[0].id;
    var head = '<div class="catalog-tabs" role="tablist" aria-label="Product categories">' + tabs.map(function (t) {
      var on = t.id === activeId;
      return '<button type="button" role="tab" id="tab-' + t.id + '" aria-controls="' + t.id + '" aria-selected="' + on +
        '" class="catalog-tab' + (on ? ' active' : '') + '" data-tab="' + t.id + '">' + esc(t.label) + '</button>';
    }).join('') + '</div>';
    var panels = tabs.map(function (t) {
      var list = products.filter(t.test);
      var subs = [['all', 'All'], ['new', 'Brand New'], ['uk-used', 'UK Used']].map(function (s, i) {
        return '<button type="button" class="sub-tab' + (i === 0 ? ' active' : '') + '" aria-pressed="' + (i === 0) + '" data-cond-filter="' + s[0] + '">' + s[1] + '</button>';
      }).join('');
      return '<div class="catalog-panel' + (t.id === activeId ? ' active' : '') + '" id="' + t.id + '" role="tabpanel" aria-labelledby="tab-' + t.id + '">' +
        '<div class="catalog-sub-tabs" role="group" aria-label="Condition">' + subs + '</div>' +
        '<div class="catalog-products">' + list.map(function (p, i) { return catalogRow(p, i + 1, cfg); }).join('\n') + '</div>' +
        '<p class="empty-state" data-empty hidden>Nothing listed in this condition here. Ask us on WhatsApp.</p></div>';
    }).join('\n');
    return head + panels;
  }

  function swapOptions(products) {
    var list = products.filter(function (p) { return p.swap_option; });
    if (!list.length) list = products.filter(function (p) { return p.category !== 'accessory'; });
    return list.map(function (p) {
      var v = p.variants.filter(function (x) { return x.condition === 'new' && validPrice(x.price) && x.stock !== 'out_of_stock'; })[0];
      if (!v) return '';
      return '<option value="' + esc(p.id) + '" data-price="' + v.price + '">' + esc(title(p)) + ' - Brand New (' + formatUGX(v.price) + ')</option>';
    }).join('');
  }

  function deals(products, cfg) {
    var cards = [];
    products.forEach(function (p) {
      p.variants.forEach(function (v) {
        if (!v.deal || v.stock === 'out_of_stock') return;
        var wa = waLink(cfg.whatsapp, enquiryMessage(p, v));
        cards.push('<article class="selloff-card"><h3 class="selloff-name">' + esc(title(p)) + '</h3>' +
          '<div class="selloff-cond">' + CONDITION_LABEL[v.condition] + '</div>' +
          '<div class="selloff-price">' + priceText(v) + '</div>' +
          '<div class="selloff-actions"><a class="btn-wa-sm" href="' + esc(wa) + '" target="_blank" rel="noopener" data-wa="deal" data-product="' + esc(p.id) + '">💬 Ask About This Deal</a></div></article>');
      });
    });
    if (cards.length) return cards.join('\n');
    var ask = waLink(cfg.whatsapp, 'Hello Apple Store Uganda, do you have any sell-off or clearance deals at the moment?');
    return '<div class="selloff-empty"><p>No sell-off deals are listed right now.</p>' +
      '<a class="btn-wa-sm" href="' + esc(ask) + '" target="_blank" rel="noopener" data-wa="deal">💬 Ask About Current Deals</a></div>';
  }

  /* Product list on a landing page. opts: categories[], groups[], condition */
  function list(products, cfg, opts) {
    var found = products.filter(function (p) {
      if (opts.categories && opts.categories.indexOf(p.category) === -1) return false;
      if (opts.groups && opts.groups.indexOf(p.group) === -1) return false;
      return variantsFor(p, opts.condition).length > 0;
    });
    if (!found.length) return '<p class="empty-state">Nothing is listed here right now. Ask us on WhatsApp what is available.</p>';
    return found.map(function (p, i) {
      return catalogRow(p, i + 1, cfg, { condition: opts.condition, anchor: true });
    }).join('\n');
  }

  return {
    list: list,
    CATEGORIES: CATEGORIES,
    CONDITION_LABEL: CONDITION_LABEL,
    STOCK_LABEL: STOCK_LABEL,
    esc: esc,
    formatUGX: formatUGX,
    title: title,
    validPrice: validPrice,
    priceText: priceText,
    waLink: waLink,
    enquiryMessage: enquiryMessage,
    fromRows: fromRows,
    parseQuery: parseQuery,
    matches: matches,
    search: search,
    variantsFor: variantsFor,
    catalogRow: catalogRow,
    card: card,
    homePhones: homePhones,
    iphoneModels: iphoneModels,
    homeMacIpad: homeMacIpad,
    catalogue: catalogue,
    swapOptions: swapOptions,
    deals: deals
  };
});
