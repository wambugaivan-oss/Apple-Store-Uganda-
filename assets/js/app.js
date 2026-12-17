/*
 * Apple Store Uganda - shared site behaviour:
 * analytics, navigation, catalogue (local data + optional Supabase), search,
 * category views, cart and WhatsApp checkout.
 */
(function () {
  'use strict';

  /* Load the shared appearance selector before the optional shop behaviour. */
  var appearanceScript = document.createElement('script');
  appearanceScript.src = '/assets/js/theme.js';
  appearanceScript.defer = true;
  document.head.appendChild(appearanceScript);

  var C = window.ASUCatalog;
  var cfg = window.ASU_CONFIG || {};
  if (!C || !cfg.whatsapp) return;

  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var products = (window.ASU_PRODUCTS || []).slice();

  function findProduct(id) {
    for (var i = 0; i < products.length; i++) if (products[i].id === id) return products[i];
    return null;
  }

  /* ───────── Analytics (only active when a GA4 ID is configured) ───────── */
  var gaId = /^G-[A-Z0-9]{4,}$/.test(cfg.gaMeasurementId || '') ? cfg.gaMeasurementId : null;
  if (gaId) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', gaId);
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId);
    document.head.appendChild(tag);
  }

  /* Never pass names, phone numbers or message text to analytics. */
  function track(name, params) {
    if (gaId && window.gtag) window.gtag('event', name, params || {});
  }

  /* Product detail views are measured only when GA4 is configured and a known product ID is present. */
  var detailProductId = document.body.getAttribute('data-product-id');
  if (detailProductId) {
    var detailProduct = findProduct(detailProductId);
    if (detailProduct) {
      track('view_item', { currency: 'UGX', items: [{ item_id: detailProduct.id, item_name: detailProduct.name, item_category: detailProduct.category }] });
    }
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="https://wa.me/"]') : null;
    if (!link) return;
    var context = link.getAttribute('data-wa') || 'general';
    track('whatsapp_click', { context: context, item_id: link.getAttribute('data-product') || undefined });
    track('generate_lead', { lead_type: context });
  });

  document.addEventListener('click', function (e) {
    var phoneLink = e.target.closest ? e.target.closest('a[href^="tel:"]') : null;
    if (phoneLink) track('phone_click', { context: phoneLink.getAttribute('data-phone-context') || 'general' });
  });

  function openWhatsApp(message) {
    var url = C.waLink(cfg.whatsapp, message);
    var win = window.open(url, '_blank');
    if (win) { try { win.opener = null; } catch (err) { /* cross-origin */ } }
    else window.location.href = url;
  }

  /* ───────── Dialog helpers (focus handling for overlays) ───────── */
  var dialogStack = [];

  function showDialog(el, onClose) {
    if (!el || el.classList.contains('open')) return;
    var returnTo = document.activeElement;
    el.classList.add('open');
    el.removeAttribute('inert');
    var toast = $('#cartToast');
    if (toast) toast.classList.remove('show'); // an old notice must not cover the dialog's buttons
    document.body.classList.add('no-scroll');
    dialogStack.push({ el: el, returnTo: returnTo, onClose: onClose });
    var focusTarget = $('[data-autofocus]', el) || $('button', el);
    if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 30);
  }

  function hideDialog(el) {
    for (var i = dialogStack.length - 1; i >= 0; i--) {
      if (dialogStack[i].el !== el) continue;
      var entry = dialogStack.splice(i, 1)[0];
      el.classList.remove('open');
      el.setAttribute('inert', '');
      if (!dialogStack.length) document.body.classList.remove('no-scroll');
      if (entry.returnTo && entry.returnTo.focus) entry.returnTo.focus();
      if (entry.onClose) entry.onClose();
      return;
    }
  }

  document.addEventListener('keydown', function (e) {
    var top = dialogStack[dialogStack.length - 1];
    if (!top) return;
    if (e.key === 'Escape') { hideDialog(top.el); return; }
    if (e.key !== 'Tab') return;
    var items = $$('a[href], button:not([disabled]), input, select, textarea', top.el)
      .filter(function (n) { return n.offsetParent !== null; });
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (!top.el.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ───────── Navigation, reveal, cursor ───────── */
  var nav = $('#mainNav');
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
    document.body.classList.toggle('past-top', window.scrollY > 160);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var menu = $('#mobileMenu');
  var menuButton = $('#navHam');
  function closeMenu() {
    if (!menu) return;
    hideDialog(menu);
  }
  if (menu && menuButton) {
    menuButton.addEventListener('click', function () {
      menuButton.setAttribute('aria-expanded', 'true');
      showDialog(menu, function () { menuButton.setAttribute('aria-expanded', 'false'); });
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a, .mobile-close')) closeMenu();
    });
  }

  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visible'); revealObserver.unobserve(en.target); }
      });
    }, { threshold: 0 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  var cursor = $('#cursor');
  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('mousemove', function (e) {
      cursor.style.display = 'block';
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
      cursor.classList.toggle('is-hovering', !!(e.target.closest && e.target.closest('a, button')));
    }, { passive: true });
  }

  /* ───────── Product views ───────── */
  var seen = Object.create(null);
  var viewObserver = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var id = en.target.getAttribute('data-view');
      if (!en.isIntersecting || seen[id]) return;
      seen[id] = true;
      var p = findProduct(id);
      if (p) track('view_item', { items: [{ item_id: p.id, item_name: p.name, item_category: p.category }] });
    });
  }, { threshold: 0.6 }) : null;

  function observeViews(scope) {
    if (!gaId || !viewObserver) return;
    $$('[data-view]', scope).forEach(function (el) { viewObserver.observe(el); });
  }

  /* ───────── Homepage product filters ───────── */
  function applyHomeFilter(section) {
    var active = $('.prod-filter .filter-btn.active', section);
    var filter = active ? active.getAttribute('data-filter') : 'all';
    $$('.prod-item', section).forEach(function (item) {
      item.classList.toggle('hidden', filter !== 'all' && item.getAttribute('data-cat') !== filter);
    });
  }

  $$('.prod-filter').forEach(function (bar) {
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn) return;
      $$('[data-filter]', bar).forEach(function (b) {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      applyHomeFilter(bar.parentNode);
    });
  });

  /* ───────── Catalogue tabs ───────── */
  var catalogRoot = $('[data-render="catalogue"]');

  function applyConditionFilter(panel) {
    var active = $('.sub-tab.active', panel);
    var filter = active ? active.getAttribute('data-cond-filter') : 'all';
    var shown = 0;
    $$('.catalog-item', panel).forEach(function (item) {
      var match = filter === 'all' || item.getAttribute('data-cond').split(' ').indexOf(filter) !== -1;
      item.classList.toggle('hidden', !match);
      if (match) shown++;
    });
    var empty = $('[data-empty]', panel);
    if (empty) empty.hidden = shown > 0;
  }

  function selectTab(tab) {
    $$('.catalog-tab', catalogRoot).forEach(function (b) {
      var on = b === tab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    $$('.catalog-panel', catalogRoot).forEach(function (p) {
      p.classList.toggle('active', p.id === tab.getAttribute('data-tab'));
    });
  }

  if (catalogRoot) {
    catalogRoot.addEventListener('click', function (e) {
      var tab = e.target.closest('.catalog-tab');
      if (tab) { selectTab(tab); return; }
      var sub = e.target.closest('.sub-tab');
      if (!sub) return;
      var panel = sub.closest('.catalog-panel');
      $$('.sub-tab', panel).forEach(function (b) {
        b.classList.toggle('active', b === sub);
        b.setAttribute('aria-pressed', String(b === sub));
      });
      applyConditionFilter(panel);
    });
  }

  /* ───────── Catalogue search ───────── */
  var searchInput = $('#catalogSearch');
  var searchCategory = $('#searchCategory');
  var searchCondition = $('#searchCondition');
  var searchResults = $('#searchResults');
  var searchStatus = $('#searchStatus');
  var searchTimer;

  function safeSearchTerm(q) {
    return q.replace(/\S+@\S+/g, '').replace(/\+?\d[\d\s-]{6,}\d/g, '').trim().slice(0, 60);
  }

  function runSearch() {
    if (!searchInput || !searchResults) return;
    var q = searchInput.value.trim();
    var category = searchCategory.value;
    var condition = searchCondition.value;
    var activeSearch = !!(q || category || condition);
    catalogRoot.hidden = activeSearch;
    searchResults.hidden = !activeSearch;
    if (!activeSearch) { searchResults.innerHTML = ''; searchStatus.textContent = ''; return; }

    var parsed = C.parseQuery(q);
    var wantCondition = condition || parsed.condition;
    var found = products.filter(function (p) {
      if (category && p.category !== category) return false;
      if (condition && !C.variantsFor(p, condition).length) return false;
      return C.matches(p, parsed);
    });

    if (found.length) {
      searchResults.innerHTML = found.map(function (p, i) {
        return C.catalogRow(p, i + 1, cfg, { condition: wantCondition });
      }).join('');
      searchStatus.textContent = found.length + (found.length === 1 ? ' product found' : ' products found');
      observeViews(searchResults);
    } else {
      var ask = C.waLink(cfg.whatsapp, 'Hello Apple Store Uganda, I am looking for: ' + (q || 'a product that is not listed') + '. Can you help?');
      searchResults.innerHTML = '<div class="empty-state"><p><strong>No listed product matches your search.</strong></p>' +
        '<p>Try a shorter search such as "iPhone 13", "MacBook 512GB" or "used iPad", or clear the filters.</p>' +
        '<p><button type="button" class="filter-btn" data-clear-search>Clear search</button> ' +
        '<a class="btn-enquire" href="' + C.esc(ask) + '" target="_blank" rel="noopener" data-wa="search">Ask on WhatsApp</a></p></div>';
      searchStatus.textContent = 'No products found';
    }
  }

  if (searchInput && catalogRoot) {
    var onSearch = function () {
      runSearch();
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        var term = safeSearchTerm(searchInput.value);
        if (term.length > 1) track('search', { search_term: term });
      }, 900);
    };
    searchInput.addEventListener('input', onSearch);
    searchCategory.addEventListener('change', runSearch);
    searchCondition.addEventListener('change', runSearch);
    searchResults.addEventListener('click', function (e) {
      if (!e.target.closest('[data-clear-search]')) return;
      searchInput.value = '';
      searchCategory.value = '';
      searchCondition.value = '';
      runSearch();
      searchInput.focus();
    });
    $('#catalogSearchForm').addEventListener('submit', function (e) { e.preventDefault(); runSearch(); searchInput.blur(); });
    runSearch(); /* restores state if the browser kept the field value */
  }

  /* ───────── Full-screen category views (homepage) ───────── */
  var VIEWS = {
    'page-iphone': ['iphone'],
    'page-mac': ['mac'],
    'page-ipad': ['ipad'],
    'page-accessories': ['airpods', 'watch', 'accessory']
  };
  var GROUP_FILTERS = {
    older: ['iphone-14', 'iphone-13', 'iphone-12-older', 'iphone-se'],
    audio: ['audio'], wearables: ['wearables'], charging: ['charging'], protection: ['protection']
  };

  function renderView(overlay) {
    var grid = $('.cat-prod-grid', overlay);
    var active = $('.cat-page-filters .filter-btn.active', overlay);
    var filter = active ? active.getAttribute('data-group') : 'all';
    var query = ($('.prod-search', overlay) || {}).value || '';
    var parsed = C.parseQuery(query);
    var list = products.filter(function (p) {
      if (VIEWS[overlay.id].indexOf(p.category) === -1) return false;
      if (filter !== 'all' && (GROUP_FILTERS[filter] || [filter]).indexOf(p.group) === -1) return false;
      return C.matches(p, parsed);
    });
    grid.innerHTML = list.length
      ? list.map(function (p) { return C.card(p, cfg); }).join('')
      : '<div class="empty-state"><p><strong>No matching products.</strong></p><p>Clear the search, choose "All", or ask us on WhatsApp.</p></div>';
    observeViews(grid);
  }

  var openViewId = null;

  function openCatPage(id) {
    var overlay = document.getElementById(id);
    if (!overlay) return false;
    renderView(overlay);
    openViewId = id;
    showDialog(overlay, function () {
      openViewId = null;
      if (history.state && history.state.view === id) history.back();
    });
    history.pushState({ view: id }, '');
    return true;
  }

  window.addEventListener('popstate', function () {
    if (!openViewId) return;
    var overlay = document.getElementById(openViewId);
    closeCart();
    hideDialog($('#checkoutOverlay'));
    hideDialog(overlay);
  });

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open]');
    if (!opener || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (openCatPage(opener.getAttribute('data-open'))) e.preventDefault();
  });

  $$('.cat-page-overlay').forEach(function (overlay) {
    overlay.addEventListener('click', function (e) {
      if (e.target.closest('.cat-page-back')) { hideDialog(overlay); return; }
      var btn = e.target.closest('.cat-page-filters [data-group]');
      if (!btn) return;
      $$('.cat-page-filters [data-group]', overlay).forEach(function (b) {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      renderView(overlay);
    });
    var input = $('.prod-search', overlay);
    if (input) input.addEventListener('input', function () { renderView(overlay); });
  });

  /* ───────── Cart ───────── */
  var CART_KEY = 'asu_cart_v1';
  var MAX_QTY = 20;
  var cart = loadCart();

  function loadCart() {
    try {
      var data = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      if (!Array.isArray(data)) return [];
      return data.filter(function (l) {
        return l && typeof l.id === 'string' && C.CONDITION_LABEL[l.condition] &&
          Number.isInteger(l.qty) && l.qty >= 1 && l.qty <= MAX_QTY;
      });
    } catch (err) { return []; }
  }

  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (err) { /* private mode */ }
  }

  /* Prices always come from the current catalogue, never from storage. */
  function resolveLine(line) {
    var p = findProduct(line.id);
    var v = p && p.variants.filter(function (x) { return x.condition === line.condition; })[0];
    var ok = !!(v && C.validPrice(v.price) && v.stock !== 'out_of_stock');
    return {
      id: line.id, condition: line.condition, qty: line.qty, available: ok,
      name: p ? C.title(p) : line.id,
      emoji: p ? p.emoji : '❔',
      price: ok ? v.price : 0
    };
  }

  function cartLines() { return cart.map(resolveLine); }
  function orderable() { return cartLines().filter(function (l) { return l.available; }); }
  function cartTotal(lines) { return lines.reduce(function (s, l) { return s + l.price * l.qty; }, 0); }

  function showToast(msg) {
    var t = $('#cartToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () { t.classList.remove('show'); }, 2500);
  }

  function updateCartUI() {
    var box = $('#cartItems');
    if (!box) return;
    var lines = cartLines();
    var good = lines.filter(function (l) { return l.available; });
    box.innerHTML = lines.length ? lines.map(function (l, i) {
      var label = C.esc(l.name) + ' (' + C.CONDITION_LABEL[l.condition] + ')';
      return '<div class="cart-item-card' + (l.available ? '' : ' unavailable') + '">' +
        '<div class="cart-item-emoji" aria-hidden="true">' + C.esc(l.emoji) + '</div>' +
        '<div class="cart-item-body">' +
        '<div class="cart-item-name">' + C.esc(l.name) + '</div>' +
        '<div class="cart-item-variant">' + C.CONDITION_LABEL[l.condition] + '</div>' +
        (l.available
          ? '<div class="cart-item-price">' + C.formatUGX(l.price) + ' each · ' + C.formatUGX(l.price * l.qty) + '</div>' +
            '<div class="cart-qty">' +
            '<button type="button" class="cart-qty-btn" data-step="-1" data-line="' + i + '" aria-label="Decrease quantity of ' + label + '">−</button>' +
            '<input class="cart-qty-num" type="number" inputmode="numeric" min="1" max="' + MAX_QTY + '" value="' + l.qty + '" data-line="' + i + '" aria-label="Quantity of ' + label + '">' +
            '<button type="button" class="cart-qty-btn" data-step="1" data-line="' + i + '" aria-label="Increase quantity of ' + label + '">+</button>' +
            '</div>'
          : '<div class="cart-item-price">No longer available at a listed price. Not included in the total.</div>') +
        '</div>' +
        '<button type="button" class="cart-remove" data-remove="' + i + '" aria-label="Remove ' + label + '">✕</button>' +
        '</div>';
    }).join('') : '<div class="cart-empty"><span style="font-size:2rem" aria-hidden="true">🛒</span><span>Your cart is empty</span></div>';

    $('#cartFooter').style.display = good.length ? 'block' : 'none';
    $('#cartTotal').textContent = C.formatUGX(cartTotal(good));

    var count = good.reduce(function (s, l) { return s + l.qty; }, 0);
    $$('.cart-badge').forEach(function (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    });
    $$('.cart-icon-btn').forEach(function (b) { b.setAttribute('aria-label', 'Open cart, ' + count + ' items'); });
  }

  function addToCart(id, condition) {
    var probe = resolveLine({ id: id, condition: condition, qty: 1 });
    if (!probe.available) { showToast('This item cannot be added. Please ask on WhatsApp.'); return; }
    var line = cart.filter(function (l) { return l.id === id && l.condition === condition; })[0];
    if (line && line.qty >= MAX_QTY) { showToast('For more than ' + MAX_QTY + ', please ask on WhatsApp.'); return; }
    if (line) line.qty++;
    else cart.push({ id: id, condition: condition, qty: 1 });
    saveCart();
    updateCartUI();
    showToast('✓ ' + probe.name + ' added to cart');
    track('add_to_cart', {
      currency: 'UGX', value: probe.price,
      items: [{ item_id: id, item_name: probe.name, item_variant: C.CONDITION_LABEL[condition], price: probe.price, quantity: 1 }]
    });
  }

  function setQty(index, qty) {
    if (!cart[index]) return;
    if (qty <= 0) cart.splice(index, 1);
    else cart[index].qty = Math.min(qty, MAX_QTY);
    saveCart();
    updateCartUI();
  }

  var cartOverlay = $('#cartOverlay');
  function openCart() { updateCartUI(); showDialog(cartOverlay); }
  function closeCart() { hideDialog(cartOverlay); }

  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) { addToCart(add.getAttribute('data-add'), add.getAttribute('data-condition')); return; }
    if (e.target.closest('[data-cart-open]')) openCart();
  });

  if (cartOverlay) {
    cartOverlay.addEventListener('click', function (e) {
      if (e.target === cartOverlay || e.target.closest('[data-cart-close]')) { closeCart(); return; }
      var step = e.target.closest('[data-step]');
      if (step) {
        var i = +step.getAttribute('data-line');
        setQty(i, cart[i].qty + Number(step.getAttribute('data-step')));
        var again = $('[data-step="' + step.getAttribute('data-step') + '"][data-line="' + i + '"]', cartOverlay) || $('[data-cart-close]', cartOverlay);
        again.focus();
        return;
      }
      var rm = e.target.closest('[data-remove]');
      if (rm) { setQty(+rm.getAttribute('data-remove'), 0); $('[data-cart-close]', cartOverlay).focus(); return; }
      if (e.target.closest('#checkoutButton')) openCheckout();
      if (e.target.closest('#cartWaButton')) cartOrderViaWA();
    });
    cartOverlay.addEventListener('change', function (e) {
      if (!e.target.matches('.cart-qty-num')) return;
      var i = +e.target.getAttribute('data-line');
      var value = Number(e.target.value);
      if (!Number.isInteger(value) || value < 1) {
        showToast('Enter a whole number from 1 to ' + MAX_QTY + '.');
        e.target.value = cart[i].qty;
        return;
      }
      if (value > MAX_QTY) showToast('Maximum ' + MAX_QTY + ' here. Ask on WhatsApp for more.');
      setQty(i, value);
    });
  }

  window.addEventListener('storage', function (e) {
    if (e.key === CART_KEY) { cart = loadCart(); updateCartUI(); }
  });

  /* ───────── Checkout (WhatsApp) ───────── */
  var checkoutOverlay = $('#checkoutOverlay');
  var checkoutBody = $('#checkoutBody');
  var details = { name: '', phone: '', method: 'pickup', area: '', payment: 'discuss', notes: '' };
  var PAYMENT = { discuss: 'To be agreed on WhatsApp', cash: 'Cash', momo: 'Mobile Money' };

  function validPhone(value) {
    var v = value.replace(/[\s()-]/g, '');
    return /^(?:\+?256|0)7\d{8}$/.test(v) || /^\+(?!256)\d{8,15}$/.test(v);
  }

  function orderLinesText(lines) {
    return lines.map(function (l, i) {
      return (i + 1) + '. ' + l.name + ' (' + C.CONDITION_LABEL[l.condition] + ') x ' + l.qty +
        ' @ ' + C.formatUGX(l.price) + ' = ' + C.formatUGX(l.price * l.qty);
    }).join('\n');
  }

  function orderMessage(lines, d) {
    var msg = 'Hello Apple Store Uganda, I would like to order:\n\n' + orderLinesText(lines) +
      '\n\nTotal at listed prices: ' + C.formatUGX(cartTotal(lines));
    if (d) {
      msg += '\n\nName: ' + d.name + '\nPhone: ' + d.phone +
        '\nCollection: ' + (d.method === 'delivery' ? 'Delivery to ' + d.area : 'Pick up at the shop') +
        '\nPreferred payment: ' + PAYMENT[d.payment] +
        (d.notes ? '\nNotes: ' + d.notes : '');
    }
    return msg + '\n\nPlease confirm availability, condition, final price and any delivery fee before I pay.';
  }

  function cartOrderViaWA() {
    var lines = orderable();
    if (!lines.length) { showToast('Your cart is empty.'); return; }
    track('begin_checkout', { currency: 'UGX', value: cartTotal(lines), method: 'whatsapp_quick' });
    track('whatsapp_click', { context: 'cart' });
    openWhatsApp(orderMessage(lines));
  }

  function summaryHtml(lines) {
    return '<div class="co-order-summary">' + lines.map(function (l) {
      return '<div class="co-order-item"><span>' + C.esc(l.name) + ' (' + C.CONDITION_LABEL[l.condition] + ') × ' + l.qty +
        '</span><span>' + C.formatUGX(l.price * l.qty) + '</span></div>';
    }).join('') + '<div class="co-total"><span>Total at listed prices</span><span>' + C.formatUGX(cartTotal(lines)) + '</span></div></div>';
  }

  function field(id, label, html) {
    return '<label class="co-label" for="' + id + '">' + label + '</label>' + html +
      '<p class="field-error" id="' + id + '-error" role="alert"></p>';
  }

  function option(value, label, selected) {
    return '<option value="' + value + '"' + (value === selected ? ' selected' : '') + '>' + label + '</option>';
  }

  function renderCheckoutForm() {
    var lines = orderable();
    checkoutBody.innerHTML =
      '<div class="co-section-title">Order Summary</div>' + summaryHtml(lines) +
      '<p class="co-note">No payment is taken on this website. We confirm availability, the final price and any delivery fee on WhatsApp. Please do not send money before that.</p>' +
      '<form id="checkoutForm" novalidate>' +
      '<div class="co-section-title">Your Details</div>' +
      field('co-name', 'Full name *', '<input class="co-input" id="co-name" name="name" autocomplete="name" maxlength="60" value="' + C.esc(details.name) + '" required>') +
      field('co-phone', 'WhatsApp number *', '<input class="co-input" id="co-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="20" placeholder="07XX XXX XXX" value="' + C.esc(details.phone) + '" required>') +
      field('co-method', 'Collection', '<select class="co-input" id="co-method" name="method">' +
        option('pickup', 'Pick up at the shop', details.method) + option('delivery', 'Delivery (fee to be confirmed)', details.method) + '</select>') +
      '<div id="co-area-wrap"' + (details.method === 'delivery' ? '' : ' hidden') + '>' +
      field('co-area', 'Delivery area / address *', '<input class="co-input" id="co-area" name="area" autocomplete="street-address" maxlength="120" value="' + C.esc(details.area) + '">') + '</div>' +
      field('co-payment', 'Preferred payment', '<select class="co-input" id="co-payment" name="payment">' +
        option('discuss', PAYMENT.discuss, details.payment) + option('cash', PAYMENT.cash, details.payment) + option('momo', PAYMENT.momo, details.payment) + '</select>') +
      field('co-notes', 'Notes (colour, storage, questions)', '<textarea class="co-input" id="co-notes" name="notes" rows="3" maxlength="400">' + C.esc(details.notes) + '</textarea>') +
      '<button type="submit" class="co-submit-btn">Review Order →</button></form>';
  }

  function readForm() {
    ['name', 'phone', 'method', 'area', 'payment', 'notes'].forEach(function (key) {
      var el = $('#co-' + key);
      if (el) details[key] = el.value.trim();
    });
  }

  function setError(id, message) {
    var input = document.getElementById(id);
    var out = document.getElementById(id + '-error');
    if (out) out.textContent = message;
    if (input) {
      input.setAttribute('aria-invalid', String(!!message));
      if (message) input.setAttribute('aria-describedby', id + '-error');
    }
    return !message;
  }

  function validateDetails() {
    var results = [
      ['co-name', details.name.length >= 2 ? '' : 'Please enter your name.'],
      ['co-phone', validPhone(details.phone) ? '' : 'Enter a valid number, for example 0772 123 456 or +44 7700 900123.'],
      ['co-area', details.method !== 'delivery' || details.area.length >= 3 ? '' : 'Tell us where to deliver.']
    ];
    var firstBad = null;
    results.forEach(function (r) { if (!setError(r[0], r[1]) && !firstBad) firstBad = r[0]; });
    if (firstBad) document.getElementById(firstBad).focus();
    return !firstBad;
  }

  function renderReview() {
    var lines = orderable();
    checkoutBody.innerHTML =
      '<div class="order-success">' +
      '<h3 tabindex="-1" id="reviewHeading">Your order is not sent yet</h3>' +
      '<p>Check it below. Then open WhatsApp and press <strong>Send</strong> there to submit it to us.</p></div>' +
      '<pre class="co-message">' + C.esc(orderMessage(lines, details)) + '</pre>' +
      '<button type="button" class="co-submit-btn" id="sendOrder">Open WhatsApp to Send Order</button>' +
      '<div class="co-secondary"><button type="button" class="filter-btn" id="editOrder">← Edit details</button>' +
      '<button type="button" class="filter-btn" id="copyOrder">Copy message</button></div>' +
      '<p class="co-note">WhatsApp not opening? Copy the message and send it to ' + C.esc(cfg.phoneDisplay) + '.</p>' +
      '<div id="afterSend" class="co-after" hidden>' +
      '<p><strong>Did you press Send in WhatsApp?</strong> Your cart is kept until you tell us.</p>' +
      '<div class="co-secondary"><button type="button" class="filter-btn" id="confirmSent">Yes, I sent it - clear my cart</button>' +
      '<button type="button" class="filter-btn" id="notSent">Not yet - keep my cart</button></div></div>';
    $('#reviewHeading').focus();
  }

  function openCheckout() {
    var lines = orderable();
    if (!lines.length) { showToast('Your cart is empty.'); return; }
    closeCart();
    renderCheckoutForm();
    showDialog(checkoutOverlay);
    track('begin_checkout', {
      currency: 'UGX', value: cartTotal(lines),
      items: lines.map(function (l) { return { item_id: l.id, item_name: l.name, price: l.price, quantity: l.qty }; })
    });
  }

  if (checkoutOverlay) {
    checkoutOverlay.addEventListener('change', function (e) {
      if (e.target.id === 'co-method') $('#co-area-wrap').hidden = e.target.value !== 'delivery';
    });
    checkoutOverlay.addEventListener('submit', function (e) {
      e.preventDefault();
      readForm();
      if (!orderable().length) { showToast('Your cart is empty.'); hideDialog(checkoutOverlay); return; }
      if (validateDetails()) renderReview();
    });
    checkoutOverlay.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      if (t.hasAttribute('data-checkout-close')) { if ($('#checkoutForm')) readForm(); hideDialog(checkoutOverlay); }
      else if (t.id === 'sendOrder') {
        var lines = orderable();
        if (!lines.length) { hideDialog(checkoutOverlay); showToast('Your cart is empty.'); return; }
        track('whatsapp_click', { context: 'checkout' });
        openWhatsApp(orderMessage(lines, details));
        $('#afterSend').hidden = false;
      } else if (t.id === 'editOrder') { renderCheckoutForm(); $('#co-name').focus(); }
      else if (t.id === 'copyOrder') {
        var text = $('.co-message').textContent;
        var done = function () { showToast('Order message copied'); $('#afterSend').hidden = false; };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { showToast('Could not copy. Select the text and copy it.'); });
        else showToast('Select the text above and copy it.');
      } else if (t.id === 'confirmSent') {
        cart = [];
        saveCart();
        updateCartUI();
        checkoutBody.innerHTML = '<div class="order-success"><h3 tabindex="-1" id="doneHeading">Thank you</h3>' +
          '<p>Your cart has been cleared. Your order is confirmed only after we reply to you on WhatsApp.</p></div>';
        $('#doneHeading').focus();
      } else if (t.id === 'notSent') { hideDialog(checkoutOverlay); showToast('Your cart has been kept.'); }
    });
  }

  /* ───────── Rendering and optional live catalogue ───────── */
  var RENDERERS = {
    'home-phones': function () { return C.homePhones(products, cfg); },
    'home-macipad': function () { return C.homeMacIpad(products, cfg); },
    'catalogue': function (el) {
      var active = $('.catalog-tab.active', el);
      return C.catalogue(products, cfg, active && active.getAttribute('data-tab'));
    },
    'swap-options': function () { return C.swapOptions(products); },
    'deals': function () { return C.deals(products, cfg); },
    'list': function (el) {
      var split = function (name) { var v = el.getAttribute(name); return v ? v.split(',') : null; };
      return C.list(products, cfg, {
        categories: split('data-categories'), groups: split('data-groups'),
        condition: el.getAttribute('data-condition') || null
      });
    }
  };

  function renderAll() {
    $$('[data-render]').forEach(function (el) {
      var render = RENDERERS[el.getAttribute('data-render')];
      if (!render) return;
      var previous = el.value;
      el.innerHTML = render(el);
      if (el.tagName === 'SELECT' && previous) {
        el.value = previous;
        if (el.value !== previous) el.selectedIndex = 0;
      }
    });
    $$('.prod-filter').forEach(function (bar) { applyHomeFilter(bar.parentNode); });
    $$('[data-count]').forEach(function (el) {
      var cats = el.getAttribute('data-count').split(',');
      var n = products.filter(function (p) { return cats.indexOf(p.category) !== -1; }).length;
      el.textContent = n + ' listed';
    });
    if (openViewId) renderView(document.getElementById(openViewId));
    runSearch();
    updateCartUI();
    observeViews(document);
    document.dispatchEvent(new CustomEvent('asu:catalog'));
  }

  /* A secret key must never be used in a browser. */
  function isSecretKey(key) {
    if (/^sb_secret_/.test(key)) return true;
    try {
      var part = key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(part)).role === 'service_role';
    } catch (err) { return false; }
  }

  function loadRemoteCatalogue() {
    var url = (cfg.supabaseUrl || '').replace(/\/+$/, '');
    var key = cfg.supabaseAnonKey || '';
    if (!url || !key || !window.fetch) return;
    if (!/^https:\/\//.test(url) || isSecretKey(key)) {
      console.warn('Supabase settings rejected: use the project https URL and the public anon/publishable key only.');
      return;
    }
    var controller = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, 5000);
    fetch(url + '/rest/v1/products?select=*&published=eq.true&order=sort_order.asc,name.asc', {
      headers: { apikey: key, Accept: 'application/json' },
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (rows) {
      var next = C.fromRows(rows);
      if (!next.length) return; /* keep the built-in catalogue */
      products = next;
      renderAll();
    }).catch(function () {
      console.warn('Live catalogue unavailable; showing the built-in catalogue.');
    }).then(function () { clearTimeout(timer); });
  }

  /* Product cards and names open a dedicated item detail view. Cart and enquiry controls keep their own actions. */
  document.addEventListener('click', function (e) {
    var name = e.target.closest ? e.target.closest('.item-link[data-product]') : null;
    if (name) {
      e.preventDefault();
      var product = findProduct(name.getAttribute('data-product'));
      window.location.href = product && product.seoUrl ? product.seoUrl : '/item.html?id=' + encodeURIComponent(name.getAttribute('data-product'));
      return;
    }
    var card = e.target.closest ? e.target.closest('.prod-item[data-view], .catalog-item[data-view], .cat-prod-card[data-view]') : null;
    if (!card || (e.target.closest && e.target.closest('a,button,input,select,textarea,label'))) return;
    var id = card.getAttribute('data-view');
    if (id) { var product = findProduct(id); window.location.href = product && product.seoUrl ? product.seoUrl : '/item.html?id=' + encodeURIComponent(id); }
  });

  /* A repair price row opens the exact model/part detail; WhatsApp links remain direct enquiries. */
  document.addEventListener('click', function (e) {
    var row = e.target.closest ? e.target.closest('.price-table tbody tr') : null;
    if (!row || (e.target.closest && e.target.closest('a,button'))) return;
    var section = row.closest('section.catalog');
    if (!section) return;
    var heading = section.querySelector('h2');
    var th = row.querySelector('th[scope="row"]');
    if (!heading || !th || th.querySelector('a')) return;
    var model = heading.textContent.trim().replace(/\s+repair prices$/i, '');
    if (/^iPhone screen & battery replacement$/i.test(model) || /^Other iPhone repairs$/i.test(model)) model = 'iPhone';
    var clone = th.cloneNode(true);
    var detail = clone.querySelector('.price-detail');
    if (detail) detail.remove();
    var part = clone.textContent.trim();
    if (!model || !part) return;
    var repairUrls = window.ASU_REPAIR_DETAIL_URLS || {};
    var repairUrl = repairUrls[model + '|' + part];
    if (repairUrl) window.location.href = repairUrl;
  });

  document.querySelectorAll('.price-table tbody tr').forEach(function (row) {
    var heading = row.querySelector('th[scope="row"]');
    if (heading && !heading.querySelector('a')) row.style.cursor = 'pointer';
  });

  window.ASU = { track: track, openWhatsApp: openWhatsApp, validPhone: validPhone, getProducts: function () { return products; } };

  $$('.cat-page-overlay, .cart-overlay, .checkout-overlay, .mobile-menu').forEach(function (el) { el.setAttribute('inert', ''); });
  $$('.prod-filter').forEach(function (bar) { applyHomeFilter(bar.parentNode); });
  updateCartUI();
  observeViews(document);
  loadRemoteCatalogue();
})();
