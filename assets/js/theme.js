/* Apple Store Uganda appearance preferences: original medium look by default. */
(function () {
  'use strict';
  var root = document.documentElement;
  var storageKey = 'asu-appearance-v2';
  var preference = 'medium';
  try {
    var saved = window.localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'medium' || saved === 'dark') preference = saved;
    else if (saved === 'system') {
      /* Previous versions followed the device theme. Preserve the old default instead. */
      preference = 'medium';
      window.localStorage.setItem(storageKey, 'medium');
    }
  } catch (e) { /* Storage may be unavailable; use the original appearance. */ }

  function applyTheme() {
    root.setAttribute('data-theme', preference);
    root.setAttribute('data-theme-preference', preference);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', preference === 'dark' ? '#15171b' : preference === 'light' ? '#ffffff' : '#f0ede8');
    Array.prototype.forEach.call(document.querySelectorAll('[data-appearance-select]'), function (select) {
      select.value = preference;
    });
  }

  function makeControl(className) {
    var label = document.createElement('label');
    label.className = 'theme-control ' + (className || '');
    var icon = document.createElement('span');
    icon.className = 'theme-control-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '◐';
    var caption = document.createElement('span');
    caption.className = 'theme-control-label';
    caption.textContent = 'Appearance';
    var select = document.createElement('select');
    select.setAttribute('aria-label', 'Website appearance');
    select.setAttribute('data-appearance-select', '');
    [
      ['medium', 'Default'],
      ['light', 'Light'],
      ['dark', 'Dark']
    ].forEach(function (option) {
      var item = document.createElement('option');
      item.value = option[0];
      item.textContent = option[1];
      select.appendChild(item);
    });
    select.value = preference;
    select.addEventListener('change', function () {
      preference = select.value;
      try { window.localStorage.setItem(storageKey, preference); } catch (e) { /* Keep the current-page choice. */ }
      applyTheme();
    });
    label.appendChild(icon);
    label.appendChild(caption);
    label.appendChild(select);
    return label;
  }

  applyTheme();

  var navRight = document.querySelector('#mainNav .nav-right');
  if (navRight) {
    var desktopControl = makeControl('theme-control-desktop');
    var whatsapp = navRight.querySelector('.nav-wa');
    navRight.insertBefore(desktopControl, whatsapp || null);
  }

  var mobileMenu = document.querySelector('.mobile-menu');
  if (mobileMenu) {
    var mobileControl = makeControl('theme-control-mobile');
    var menuWa = mobileMenu.querySelector('.menu-wa');
    mobileMenu.insertBefore(mobileControl, menuWa || null);
  }

  /* Keep the appearance switcher directly reachable on phones without opening the menu. */
  if (navRight) {
    var mobileQuickControl = makeControl('theme-control-mobile-floating');
    mobileQuickControl.setAttribute('aria-label', 'Quick appearance setting');
    document.body.appendChild(mobileQuickControl);
  }

  if (!navRight && !mobileMenu) {
    var simpleNav = document.querySelector('.simple-repair-nav');
    var fallback = makeControl('theme-control-floating');
    if (simpleNav) simpleNav.appendChild(fallback);
    else document.body.appendChild(fallback);
  }
})();
