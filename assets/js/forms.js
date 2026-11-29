/* Homepage forms: repair booking, sell your device and swap calculator. */
(function () {
  'use strict';

  var ASU = window.ASU;
  var C = window.ASUCatalog;
  if (!ASU || !C) return;

  var byId = function (id) { return document.getElementById(id); };

  function setError(id, message) {
    var out = byId(id + 'Error');
    var input = byId(id);
    if (out) out.textContent = message;
    if (input) {
      input.setAttribute('aria-invalid', String(!!message));
      if (message) input.setAttribute('aria-describedby', id + 'Error');
    }
    return !message;
  }

  /* ───────── Repair booking ───────── */
  var booking = byId('book-repair');
  if (booking) {
    var data = { device: '', brand: '', model: '', issue: '' };

    var causes = {
      'Screen Broken': 'Usually physical impact. The display panel or touch layer may be damaged even if the screen still partly works.',
      'Not Charging': 'Possible causes include debris in the charging port, a faulty cable or charger, a damaged charging circuit or a software fault.',
      'Battery Issues': 'Batteries wear out with use. Heat or age can reduce capacity. Stop using a swollen battery and do not charge it.',
      'No Display': 'Possible causes include a loose connector, a damaged display cable, a failed backlight or a software crash.',
      'Water Damage': 'Liquid can cause short circuits and corrosion. Switch the device off, do not charge it, and bring it in quickly.',
      'Software Error': 'A failed update or app can cause crashes or boot loops. Back up your data first if the device still allows it.',
      'Camera Fault': 'Possible causes include cracked camera glass, a loose camera cable or a failed camera module.',
      'Other': 'Describe the problem in your message. A technician needs to check the device to find the cause.'
    };

    var phoneEstimates = {
      'Screen Broken': 'UGX 120,000 – 280,000',
      'Not Charging': 'UGX 50,000 – 120,000',
      'Battery Issues': 'UGX 70,000 – 150,000',
      'No Display': 'UGX 80,000 – 200,000',
      'Water Damage': 'UGX 100,000 – 350,000',
      'Software Error': 'UGX 40,000 – 80,000',
      'Camera Fault': 'UGX 90,000 – 200,000',
      'Other': 'UGX 40,000 – 350,000'
    };

    /* The listed ranges are for phones. Everything else is quoted after inspection. */
    var estimate = function () {
      if (data.device === 'Phone' && phoneEstimates[data.issue]) return phoneEstimates[data.issue];
      if (data.device === 'Laptop') return 'Quoted after inspection (MacBook repairs listed from UGX 150,000)';
      return 'Quoted after inspection';
    };

    var show = function (step) {
      booking.querySelectorAll('.booking-panel').forEach(function (p) { p.classList.toggle('active', p.id === 'step' + step); });
      for (var i = 1; i <= 7; i++) {
        var marker = byId('bp' + i);
        marker.classList.toggle('active', i === step);
        marker.classList.toggle('done', i < step);
        if (i === step) marker.setAttribute('aria-current', 'step');
        else marker.removeAttribute('aria-current');
      }
      var heading = byId('step' + step).querySelector('h3');
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
      if (booking.getBoundingClientRect().top < 0) booking.scrollIntoView({ block: 'start' });
    };

    var validate = function (step) {
      if (step === 1) return setError('stepDevice', data.device ? '' : 'Please choose a device type.');
      if (step === 2) return setError('stepBrand', data.brand ? '' : 'Please choose a product.');
      if (step === 3) {
        data.model = byId('modelInput').value.trim();
        return setError('modelInput', data.model.length >= 2 ? '' : 'Enter your model, or type "not sure".');
      }
      if (step === 4) return setError('stepIssue', data.issue ? '' : 'Please select the issue.');
      return true;
    };

    var summary = function () {
      return 'Device: ' + data.device + '\nProduct: ' + data.brand + '\nModel: ' + data.model +
        '\nIssue: ' + data.issue + '\nEstimate: ' + estimate();
    };

    booking.addEventListener('click', function (e) {
      var choice = e.target.closest('.booking-option');
      if (choice) {
        data[choice.getAttribute('data-key')] = choice.getAttribute('data-value');
        choice.parentNode.querySelectorAll('.booking-option').forEach(function (o) {
          o.classList.toggle('selected', o === choice);
          o.setAttribute('aria-pressed', String(o === choice));
        });
        var error = choice.closest('.booking-panel').querySelector('.field-error');
        if (error) error.textContent = '';
        return;
      }
      var next = e.target.closest('[data-next]');
      if (next) {
        var current = +next.getAttribute('data-next');
        if (!validate(current)) return;
        if (current === 4) byId('causesText').textContent = causes[data.issue];
        if (current === 5) byId('costRange').textContent = estimate();
        if (current === 6) byId('summaryText').textContent = summary();
        show(current + 1);
        return;
      }
      var back = e.target.closest('[data-back]');
      if (back) { show(+back.getAttribute('data-back') - 1); return; }
      if (e.target.closest('#bookWaBtn')) {
        for (var s = 1; s <= 4; s++) if (!validate(s)) { show(s); validate(s); return; }
        var name = byId('repairName').value.trim();
        var notes = byId('repairNotes').value.trim();
        ASU.track('generate_lead', { lead_type: 'repair_enquiry', device: data.device, issue: data.issue });
        ASU.track('whatsapp_click', { context: 'repair_booking' });
        ASU.openWhatsApp('Hello Apple Store Uganda, I would like to book a repair.\n\n' + summary() +
          (name ? '\nName: ' + name : '') + (notes ? '\nDetails: ' + notes : '') +
          '\n\nI understand the price is an estimate until the device is inspected. Please confirm when I can bring it in.');
        byId('repairSent').textContent = 'WhatsApp has been opened. Press Send there to submit your request.';
      }
    });

    byId('modelInput').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (validate(3)) show(4);
    });
  }

  /* ───────── Sell your device ───────── */
  var sell = byId('sellForm');
  if (sell) {
    sell.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = function (id) { return byId(id).value.trim(); };
      var type = value('sellDeviceType');
      var model = value('sellModel');
      var condition = value('sellCondition');
      var price = value('sellPrice').replace(/^ugx/i, '').replace(/[\s,]/g, '');
      var description = value('sellDesc');
      var contact = value('sellContact');
      var checks = [
        ['sellDeviceType', type ? '' : 'Choose a device type.'],
        ['sellModel', model.length >= 2 ? '' : 'Enter the model.'],
        ['sellCondition', condition ? '' : 'Choose the condition.'],
        ['sellPrice', !price || (/^\d+$/.test(price) && +price >= 10000 && +price <= 100000000) ? '' : 'Use numbers only, for example 1500000, or leave blank.'],
        ['sellContact', ASU.validPhone(contact) ? '' : 'Enter a valid number, for example 0772 123 456.']
      ];
      var firstBad = null;
      checks.forEach(function (c) { if (!setError(c[0], c[1]) && !firstBad) firstBad = c[0]; });
      if (firstBad) { byId(firstBad).focus(); return; }
      ASU.track('generate_lead', { lead_type: 'sell_device', device: type });
      ASU.track('whatsapp_click', { context: 'sell' });
      ASU.openWhatsApp('Hello Apple Store Uganda, I want to sell my device.\n\nType: ' + type + '\nModel: ' + model +
        '\nCondition: ' + condition + '\nAsking price: ' + (price ? C.formatUGX(+price) : 'Open to offers') +
        (description ? '\nDescription: ' + description : '') + '\nMy number: ' + contact +
        '\n\nPlease tell me your offer.');
      byId('sellSent').textContent = 'WhatsApp has been opened. Press Send there to submit your details.';
    });
  }

  /* ───────── Swap calculator ───────── */
  var swapCondition = byId('swapMyCondition');
  var swapDesired = byId('swapDesired');
  if (swapCondition && swapDesired) {
    var calculate = function () {
      var mine = Number(swapCondition.value) || 0;
      var option = swapDesired.options[swapDesired.selectedIndex];
      var wanted = option ? Number(option.getAttribute('data-price')) || 0 : 0;
      byId('myDeviceVal').textContent = C.formatUGX(mine);
      byId('desiredVal').textContent = wanted ? C.formatUGX(wanted) : 'Ask on WhatsApp';
      byId('topUpAmount').textContent = wanted ? C.formatUGX(Math.max(0, wanted - mine)) : 'Ask on WhatsApp';
    };
    swapCondition.addEventListener('change', calculate);
    swapDesired.addEventListener('change', calculate);
    document.addEventListener('asu:catalog', calculate);
    byId('swapMyDevice').addEventListener('input', function () { setError('swapMyDevice', ''); });
    byId('swapWaBtn').addEventListener('click', function () {
      var device = byId('swapMyDevice').value.trim();
      if (!setError('swapMyDevice', device.length >= 2 ? '' : 'Tell us which device you are trading in.')) {
        byId('swapMyDevice').focus();
        return;
      }
      calculate();
      var option = swapDesired.options[swapDesired.selectedIndex];
      ASU.track('generate_lead', { lead_type: 'swap' });
      ASU.track('whatsapp_click', { context: 'swap' });
      ASU.openWhatsApp('Hello Apple Store Uganda, I would like to swap my device.\n\nMy device: ' + device +
        '\nCondition: ' + swapCondition.options[swapCondition.selectedIndex].text +
        '\nIllustrative trade-in value: ' + byId('myDeviceVal').textContent +
        '\nDevice I want: ' + (option ? option.text : 'Not selected') +
        '\nIllustrative top-up: ' + byId('topUpAmount').textContent +
        '\n\nI understand the final value depends on inspection. Please confirm your offer.');
    });
    calculate();
  }
})();
