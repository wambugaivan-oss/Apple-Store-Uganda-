/*
 * Repair pages. Prices come from data/repairs.json; model facts and wording live here.
 * One page per iPhone model (not one per model and fault), so every page has real content.
 */
'use strict';
const C = require('../assets/js/catalog.js');
const esc = C.esc;

const HUB = '/iphone-repair-kampala.html';
const slug = (name) => name.toLowerCase().replace(/[()"]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pathFor = (name) => '/repairs/' + slug(name) + '-repair.html';
const ugx = (n) => C.formatUGX(n);

/* ───── Model facts: year, screen size, panel, then feature flags ───── */
const FACTS = {};
function facts(names, f) { names.split('|').forEach((n, i) => { FACTS[n] = Object.assign({}, f, f.each ? f.each[i] : {}); }); }
const sizes = (...s) => s.map((size) => ({ size }));

facts('iPhone 18 Pro Max|iPhone 18 Pro', { year: 2026, panel: 'OLED', port: 'USB-C', auth: 'face', water: 'IP68', promotion: true, magsafe: true, recent: true, family: '18', each: sizes('6.9', '6.3') });
facts('iPhone Duo', { year: 2026, panel: 'OLED', size: '7.6', port: 'USB-C', auth: 'side', water: 'IP68', recent: true, fold: true, family: '18' });
facts('iPhone 17 Pro Max|iPhone 17 Pro|iPhone Air|iPhone 17', { year: 2025, panel: 'OLED', port: 'USB-C', auth: 'face', water: 'IP68', promotion: true, magsafe: true, family: '17', each: sizes('6.9', '6.3', '6.5', '6.3') });
FACTS['iPhone Air'].esimOnly = true;
FACTS['iPhone Duo'].esimOnly = true;
facts('iPhone 17e', { year: 2026, panel: 'OLED', size: '6.1', port: 'USB-C', auth: 'face', water: 'IP68', magsafe: true, recent: true, family: '17' });
facts('iPhone 16 Pro Max|iPhone 16 Pro|iPhone 16 Plus|iPhone 16', { year: 2024, panel: 'OLED', port: 'USB-C', auth: 'face', water: 'IP68', magsafe: true, family: '16', each: [{ size: '6.9', promotion: true }, { size: '6.3', promotion: true }, { size: '6.7' }, { size: '6.1' }] });
facts('iPhone 16e', { year: 2025, panel: 'OLED', size: '6.1', port: 'USB-C', auth: 'face', water: 'IP68', family: '16' });
facts('iPhone 15 Pro Max|iPhone 15 Pro|iPhone 15 Plus|iPhone 15', { year: 2023, panel: 'OLED', port: 'USB-C', auth: 'face', water: 'IP68', magsafe: true, family: '15', each: [{ size: '6.7', promotion: true }, { size: '6.1', promotion: true }, { size: '6.7' }, { size: '6.1' }] });
facts('iPhone 14 Pro Max|iPhone 14 Pro|iPhone 14 Plus|iPhone 14', { year: 2022, panel: 'OLED', port: 'Lightning', auth: 'face', water: 'IP68', magsafe: true, family: '14', each: [{ size: '6.7', promotion: true }, { size: '6.1', promotion: true }, { size: '6.7' }, { size: '6.1' }] });
facts('iPhone 13 Pro Max|iPhone 13 Pro|iPhone 13|iPhone 13 mini', { year: 2021, panel: 'OLED', port: 'Lightning', auth: 'face', water: 'IP68', magsafe: true, family: '13', each: [{ size: '6.7', promotion: true }, { size: '6.1', promotion: true }, { size: '6.1' }, { size: '5.4' }] });
facts('iPhone 12 Pro Max|iPhone 12 Pro|iPhone 12|iPhone 12 mini', { year: 2020, panel: 'OLED', port: 'Lightning', auth: 'face', water: 'IP68', magsafe: true, family: '12', each: sizes('6.7', '6.1', '6.1', '5.4') });
facts('iPhone 11 Pro Max|iPhone 11 Pro|iPhone 11', { year: 2019, port: 'Lightning', auth: 'face', water: 'IP68', family: '11', each: [{ size: '6.5', panel: 'OLED' }, { size: '5.8', panel: 'OLED' }, { size: '6.1', panel: 'LCD' }] });
facts('iPhone XS Max|iPhone XS|iPhone XR|iPhone X', { port: 'Lightning', auth: 'face', family: 'x', each: [{ year: 2018, size: '6.5', panel: 'OLED', water: 'IP68', ios: 18 }, { year: 2018, size: '5.8', panel: 'OLED', water: 'IP68', ios: 18 }, { year: 2018, size: '6.1', panel: 'LCD', water: 'IP67', ios: 18 }, { year: 2017, size: '5.8', panel: 'OLED', water: 'IP67', ios: 16 }] });
facts('iPhone SE 2022|iPhone SE 2020', { panel: 'LCD', size: '4.7', port: 'Lightning', auth: 'touch', water: 'IP67', family: 'se', each: [{ year: 2022, also: 'iPhone SE (3rd generation)' }, { year: 2020, also: 'iPhone SE (2nd generation)' }] });
facts('iPhone SE (2016)', { year: 2016, panel: 'LCD', size: '4.0', port: 'Lightning', auth: 'touch', ios: 15, oldBack: true, family: 'se', also: 'iPhone SE (1st generation)' });
facts('iPhone 8 Plus|iPhone 8', { year: 2017, panel: 'LCD', port: 'Lightning', auth: 'touch', water: 'IP67', ios: 16, family: '8', each: sizes('5.5', '4.7') });
facts('iPhone 7 Plus|iPhone 7', { year: 2016, panel: 'LCD', port: 'Lightning', auth: 'touch', water: 'IP67', ios: 15, oldBack: true, family: '7', each: sizes('5.5', '4.7') });
facts('iPhone 6s Plus|iPhone 6s', { year: 2015, panel: 'LCD', port: 'Lightning', auth: 'touch', ios: 15, oldBack: true, family: '6', each: sizes('5.5', '4.7') });
facts('iPhone 6 Plus|iPhone 6', { year: 2014, panel: 'LCD', port: 'Lightning', auth: 'touch', ios: 12, oldBack: true, family: '6', each: sizes('5.5', '4.7') });
facts('iPhone 5s|iPhone 5c|iPhone 5', { panel: 'LCD', size: '4.0', port: 'Lightning', oldBack: true, family: '5', each: [{ year: 2013, auth: 'touch', ios: 12 }, { year: 2013, auth: 'button', ios: 10 }, { year: 2012, auth: 'button', ios: 10 }] });

/* Past Apple service programmes. They are time-limited, so the page says to check with Apple. */
const PROGRAMMES = {
  'iPhone 5': 'a Sleep/Wake button problem and for a battery problem',
  'iPhone 6 Plus': 'touch problems linked to the display and for a rear camera problem',
  'iPhone 6s': 'unexpected shutdowns and for phones that would not power on',
  'iPhone 6s Plus': 'phones that would not power on',
  'iPhone 7': 'a "No Service" fault',
  'iPhone 8': 'a logic board fault',
  'iPhone X': 'touch problems linked to the display module',
  'iPhone 11': 'touch problems linked to the display module',
  'iPhone 12': 'no sound from the receiver (earpiece)',
  'iPhone 12 Pro': 'no sound from the receiver (earpiece)',
  'iPhone 14 Plus': 'a rear camera problem'
};

/* The same model under another spelling in the product catalogue. */
const CATALOGUE_NAME = { 'iPhone SE 2022': 'iPhone SE (3rd Gen)', 'iPhone SE 2020': 'iPhone SE (2nd Gen)' };

const SERVICES = [
  ['screen', 'Screen replacement', 'Cracked glass, lines, black screen or touch not working', '30–45 mins'],
  ['battery', 'Battery replacement', 'Drains fast, shuts down, runs hot or is swollen', '20–30 mins'],
  ['charging', 'Charging port repair', 'Not charging, loose cable or only charges at an angle', '20–30 mins'],
  ['back', 'Back glass replacement', 'Cracked or shattered back', '15–25 mins'],
  ['rearcam', 'Rear camera replacement', 'Blurry, black, shaking or not focusing', '20–30 mins'],
  ['lens', 'Camera lens glass replacement', 'Cracked or scratched glass over the rear camera', ''],
  ['frontcam', 'Front camera replacement', 'Selfie camera blurry or black', '20–30 mins'],
  ['earpiece', 'Earpiece speaker replacement', 'Cannot hear callers, faint or crackling calls', '15–25 mins'],
  ['speaker', 'Loudspeaker replacement', 'No ringtone, music or speakerphone sound', '15–25 mins'],
  ['mic', 'Microphone repair', 'Callers or voice notes cannot hear you', ''],
  ['faceid', 'Face ID repair', 'Face ID not available or not recognising you', '15–20 mins'],
  ['home', 'Home button repair', 'Button stuck, dead or not clicking', ''],
  ['power', 'Power button repair', 'Side or power button stuck or not responding', '15–20 mins'],
  ['volume', 'Volume button repair', 'Volume buttons or silent switch problems', '15–20 mins'],
  ['sim', 'SIM card tray', 'Lost, bent or stuck SIM tray', '10–15 mins'],
  ['vibration', 'Vibration motor replacement', 'No vibration, weak or rattling', '10–15 mins'],
  ['water', 'Water damage treatment', 'Dropped in water, rain or a spilled drink', ''],
  ['software', 'Software repair', 'Boot loop, stuck on the Apple logo or update errors', ''],
  ['data', 'Data recovery', 'Photos, contacts or files you cannot reach', ''],
  ['board', 'Logic board (motherboard) repair', 'Will not turn on, no network, overheating', '2–5 hours']
];

function servicesFor(f) {
  return SERVICES.filter(([key]) => {
    if (key === 'faceid') return f.auth === 'face';
    if (key === 'home') return f.auth === 'touch' || f.auth === 'button';
    if (key === 'sim') return !f.esimOnly;
    return true;
  }).map(([key, label, detail, time]) => {
    if (key === 'back' && f.oldBack) return [key, 'Back housing replacement', 'Dented, bent or damaged rear case', ''];
    if (key === 'screen' && f.fold) return [key, 'Inner or outer screen replacement', 'Say which of the two displays is damaged', ''];
    if (key === 'home' && f.auth === 'touch') return [key, label, 'Button stuck or not responding', time];
    return [key, label, detail, time];
  });
}

function priceFor(data, model, key) {
  if (model.prices[key]) return { value: model.prices[key], text: ugx(model.prices[key]) };
  if (key === 'back' && FACTS[model.name] && FACTS[model.name].oldBack) return { value: null, text: 'Ask for a quote' };
  if (data.market_max && data.market_max[key]) return { value: null, text: 'Up to ' + ugx(data.market_max[key]) + ' · Uganda market ceiling; confirm model quote' };
  if (data.general_from[key]) return { value: null, text: 'From ' + ugx(data.general_from[key]) };
  return { value: null, text: 'Ask for a quote' };
}

function cheapest(products, name, condition) {
  const wanted = CATALOGUE_NAME[name] || name;
  const prices = [];
  products.filter((p) => p.name === wanted).forEach((p) => p.variants.forEach((v) => {
    if (v.condition === condition && C.validPrice(v.price)) prices.push(v.price);
  }));
  return prices.length ? Math.min(...prices) : null;
}

function title(name, prices) {
  const options = prices.screen
    ? [`${name} Screen Replacement Price in Uganda`, `${name} Screen Repair Price Uganda`]
    : prices.battery
      ? [`${name} Battery & Repair Prices in Uganda`, `${name} Repair Prices Uganda`]
      : [`${name} Screen Replacement & Repair in Uganda`, `${name} Repair in Uganda`];
  return options.find((t) => t.length <= 60) || options[options.length - 1];
}

function description(site, name, p) {
  const bits = [];
  if (p.screen) bits.push('screen ' + ugx(p.screen));
  if (p.battery) bits.push('battery ' + ugx(p.battery));
  if (p.charging) bits.push('charging port ' + ugx(p.charging));
  const tail = ` Kampala. WhatsApp ${site.phoneDisplay}.`;
  if (!bits.length) return `${name} screen, battery, charging, earpiece and water damage repair. Ask for a quote.${tail}`;
  let out;
  do {
    out = `${name} repair guide prices: ${bits.join(', ')}.${tail}`;
    bits.pop();
  } while (out.length > 160 && bits.length);
  const more = ' Charging, camera and water damage quotes.';
  if (out.length < 110) out = out.replace(tail, () => more + tail);
  return out;
}

function intro(name, p) {
  if (p.screen && p.battery) return `${name} screen replacement is listed at ${ugx(p.screen)} and battery replacement at ${ugx(p.battery)}. These are guide prices: we confirm the final price and the part with you before any work starts.`;
  if (p.screen) return `${name} screen replacement is listed at ${ugx(p.screen)}. Ask us for the battery price. We confirm the final price and the part with you before any work starts.`;
  if (p.battery) return `${name} battery replacement is listed at ${ugx(p.battery)}. Ask us for a screen quote. We confirm the final price and the part with you before any work starts.`;
  return `Need a screen, battery, charging or earpiece repair on an ${name}? Send us the fault on WhatsApp and we will tell you whether the part is available and what it costs before any work starts.`;
}

function body(site, data, products, model, f) {
  const n = model.name;
  const p = model.prices;
  const out = [];
  const h3 = (t, text) => out.push(`<h3>${t}</h3>\n<p>${text}</p>`);

  out.push(`<h2>About repairing the ${n}</h2>`);
  const list = [
    `Released in ${f.year}${f.also ? ', also called the ' + f.also : ''}.`,
    f.fold ? 'Two OLED displays: a 7.6-inch folding inner screen and a 5.4-inch outer screen.'
      : `${f.size}-inch ${f.panel} display${f.promotion ? ' with ProMotion (up to 120Hz)' : ''}.`,
    `Charges through a ${f.port} port${f.magsafe ? ' and supports MagSafe charging' : ''}.`,
    { face: 'Unlocks with Face ID.', side: 'Unlocks with Touch ID in the side button.', touch: 'Unlocks with Touch ID on the Home button.', button: 'Has a clicking Home button without a fingerprint sensor.' }[f.auth],
    f.water ? `Rated ${f.water} for water resistance when new. Age, drops and repairs weaken that protection.` : 'Has no official water resistance rating.'
  ];
  if (f.esimOnly) list.push('Uses eSIM, so there is no SIM tray to replace.');
  out.push('<ul>' + list.map((x) => `<li>${x}</li>`).join('') + '</ul>');

  if (f.recent) out.push(`<p><strong>Check your warranty first.</strong> The ${n} is a recent model. If yours is still covered by Apple's limited warranty or AppleCare, <a href="https://checkcoverage.apple.com/" target="_blank" rel="noopener">check your coverage</a> before anyone opens it, because outside repair can affect that cover. Parts for new models can also take longer to find.</p>`);

  out.push(`<h2>Common ${n} problems</h2>`);
  if (f.fold) h3(`${n} screen problems`, 'Note whether the damage is on the folding inner screen or the outer screen, and whether it started along the fold, after a drop or after pressure in a pocket or bag. Send a photo with both screens switched on if you can.');
  else if (f.panel === 'OLED') h3(`${n} cracked screen, green lines or black patches`, `The ${f.size}-inch OLED panel can show coloured lines, spreading black patches or no picture after a drop, even when the glass looks only slightly damaged.${f.promotion ? ' Ask whether the replacement screen keeps the 120Hz ProMotion refresh rate, because some aftermarket panels do not.' : ' Ask whether the replacement is original or aftermarket, because colour and brightness can differ.'}`);
  else h3(`${n} cracked screen, white spots or dead touch`, `A knock to the ${f.size}-inch LCD can crack the glass, leave bright spots or a dim backlight, or stop part of the touchscreen responding. Replacement screens vary in brightness and touch quality, so ask which grade will be fitted.`);

  h3(`${n} battery draining or switching off`, f.family === '5'
    ? `Short days, sudden shutdowns, heat or a screen lifting at the edge point to a worn battery. This model has no Battery Health screen, so judge by how it behaves. Stop charging a swollen battery.`
    : `Look under Settings, Battery for Battery Health. A low maximum capacity, sudden shutdowns, heat or a screen lifting at the edge point to a worn battery. Stop charging a swollen battery.`);
  h3(`${n} not charging`, `Lint packed into the ${f.port} port is a frequent cause, so try a known good cable and charger first. We check the port before replacing it.${['5', '6', '7'].includes(f.family) || n === 'iPhone SE (2016)' ? '' : ' If wireless charging works but a cable does not, tell us: it helps to narrow the fault to the port.'}`);
  h3('Low call volume: the earpiece', `If callers sound faint or crackly but speakerphone is clear, the earpiece mesh may be blocked or the earpiece speaker faulty. Check the call volume and remove any screen protector covering it before booking.`);
  h3('No ringtone, or people cannot hear you', 'No music or ringtone points to the loudspeaker, while silent voice notes point to a microphone. Test a voice memo, a video and a speakerphone call, then tell us which ones fail.');
  h3(`${n} camera faults`, `A cracked lens cover can cause haze and spots even when the camera itself works, and is a different repair from replacing the camera.${f.promotion || /Pro/.test(n) ? ' Say which of the lenses is affected: main, ultra wide or telephoto.' : ''}`);
  if (f.auth === 'face') h3('Face ID not available', 'This often follows a drop or liquid damage. Face ID parts are matched to your phone, so this is delicate work and Face ID cannot always be restored. Ask what result to expect before approving it.');
  else if (f.auth === 'touch') h3('Home button and Touch ID', 'The original Touch ID sensor is matched to the logic board. A replacement button can restore pressing, but fingerprint unlock will normally not work with it. Ask us to try to keep your original sensor.');
  else if (f.auth === 'button') h3('Home button not clicking', 'A stuck or soft Home button can come from wear, dirt or a damaged cable. Tell us whether it stopped suddenly or became unreliable over time.');
  else h3('Side button and Touch ID', 'If the side button or fingerprint unlock stops working, tell us whether it followed a drop or liquid contact.');
  h3('Water damage', `Switch the phone off, do not charge it, and bring it in quickly. Do not heat it or rely on rice. ${f.water ? `An ${f.water} rating does not guarantee protection, especially on a used or repaired phone.` : `The ${n} has no water resistance rating.`} Recovery is not guaranteed.`);
  h3('Will not turn on, no network or stuck on the logo', 'These can be software, battery or logic board faults. We diagnose first. If your files are not backed up, say so before anyone restores the phone, because a restore erases it.');

  if (PROGRAMMES[n]) out.push(`<h2>Past Apple service programmes</h2>\n<p>Apple has run service programmes covering some ${n} units for ${PROGRAMMES[n]}. These programmes are time-limited and may have ended. Check <a href="https://support.apple.com/" target="_blank" rel="noopener">Apple Support</a> for your serial number before paying for that fault.</p>`);

  const used = cheapest(products, n, 'uk-used');
  const fresh = cheapest(products, n, 'new');
  out.push(`<h2>Repair or replace your ${n}?</h2>`);
  const compare = [];
  if (used) compare.push(`a UK used ${n} from ${ugx(used)}`);
  if (fresh) compare.push(`a brand new one from ${ugx(fresh)}`);
  let verdict = compare.length
    ? `We list ${compare.join(' and ')}. If your repairs add up to a large share of that, compare before deciding.`
    : `Compare the quote with the price of a replacement before deciding.`;
  if (f.ios) verdict += ` The ${n} cannot update beyond iOS ${f.ios}, so some newer apps may not install or may stop working on it.`;
  out.push(`<p>${verdict} See <a href="/iphones-uganda.html">iPhones for sale</a> or ask about a <a href="/#swaps">swap with a top-up</a>.</p>`);

  out.push(`<h2>Before you bring it in</h2>
<ol class="check-list">
<li><strong>Back up</strong> your photos and chats if the phone still works.</li>
<li><strong>Keep your passcode private.</strong> Enter it yourself when testing; never send it in a chat.</li>
<li><strong>Ask about the part:</strong> original or aftermarket, its warranty, and any notice the iPhone may show afterwards.</li>
<li><strong>Approve the final price</strong> before work begins.</li>
</ol>`);
  return out.join('\n');
}

function faq(site, model, f) {
  const n = model.name;
  const p = model.prices;
  const ask = 'Send your model and the fault on WhatsApp and we will quote before any work starts.';
  const q = [
    [`How much is ${n} screen replacement in Uganda?`, p.screen ? `Our guide price is ${ugx(p.screen)}. The part type and any other damage can change it. ${ask}` : `We do not list a fixed price for this one yet. ${ask}`],
    [`How much is ${n} battery replacement in Kampala?`, p.battery ? `Our guide price is ${ugx(p.battery)}. ${ask}` : `We do not list a fixed price for this one yet. ${ask}`],
    [`How long does an ${n} repair take?`, p.screen || p.battery ? 'When the part is in stock, fitting a screen usually takes about 30 to 45 minutes and a battery about 20 to 30 minutes. Logic board and water damage work takes longer. Confirm the time when you book.' : 'It depends on the fault and on part availability. Ask for the expected time with your quote.']
  ];
  if (f.year >= 2018) q.push(['Will my iPhone show a message after a repair?', 'It can. Newer iPhones may show a notice about a replaced screen, battery or camera, depending on the part and how it was fitted. Ask us what to expect for the part you choose.']);
  q.push([`Where can I repair my ${n}?`, `Apple Store Uganda, ${esc(site.location)}${site.street ? ', ' + esc(site.street) : ''}. Call or WhatsApp ${esc(site.phoneDisplay)} before you come.`]);
  return q;
}

function priceNote(data) {
  return `<strong>Guide prices in Uganda shillings</strong> from our price list of ${formatDate(data.price_list_date)}. The final price depends on the part and what we find, so confirm it before the repair.`;
}
function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`;
}

function modelPage(site, data, products, model, index) {
  const f = FACTS[model.name];
  const n = model.name;
  const same = data.iphones.filter((m, i) => i !== index && FACTS[m.name].family === f.family);
  const near = [data.iphones[index - 1], data.iphones[index + 1], data.iphones[index + 2], data.iphones[index - 2]].filter(Boolean);
  const related = [...new Set([...same, ...near])].slice(0, 5);
  const rows = servicesFor(f).map(([key, label, detail, time]) => {
    const price = priceFor(data, model, key);
    return {
      name: label, detail: detail + (price.value && time ? ' · fitting about ' + time : ''), price: price.text, value: price.value,
      href: detailPath(n, label),
      wa: `Hello Apple Store Uganda, I need help with my ${n}: ${label}. Price shown: ${price.text}. Is the part available?`
    };
  });
  return {
    path: pathFor(n), crumb: n + ' Repair', parent: HUB, model: n,
    title: title(n, model.prices), description: description(site, n, model.prices),
    eyebrow: 'Repairs · Kampala', h1: `${n} screen replacement & repair in Kampala`, intro: intro(n, model.prices),
    image: ['/assets/img/phone-repair-illustration.svg', 'Illustration of a smartphone with repair tools'],
    wa: `Hello Apple Store Uganda, I need a repair for my ${n}. The problem is:`,
    repair: true, serviceType: n + ' repair', lists: [],
    tables: [{ id: 'estimates', heading: `${n} repair prices`, note: priceNote(data), columns: ['Repair', 'Price'], rows }],
    body: body(site, data, products, model, f),
    faq: faq(site, model, f),
    related: [...related.map((m) => pathFor(m.name)), HUB]
  };
}

function deviceTables(data, device) {
  return data.other.filter((o) => o.device === device).map((o) => ({
    id: 'prices-' + slug(o.name), heading: o.name + ' repair prices', note: priceNote(data), columns: ['Repair', 'Price'],
    rows: o.parts.map(([part, price, time]) => ({
      name: part, detail: 'Typical fitting time: ' + time, price: C.validPrice(price) ? ugx(price) : 'Ask for a quote', value: C.validPrice(price) ? price : null,
      href: detailPath(o.name, part),
      wa: `Hello Apple Store Uganda, I need a repair: ${o.name}, ${part}. Price shown: ${C.validPrice(price) ? ugx(price) : 'Ask for a quote'}. Is the part available?`
    }))
  }));
}

function minimum(data, keys) {
  return Math.min(...data.iphones.flatMap((m) => keys.map((k) => m.prices[k]).filter(Boolean)));
}

function hubTables(data) {
  const modelRows = data.iphones.map((m) => ({
    name: m.name, href: pathFor(m.name),
    cells: [m.prices.screen ? ugx(m.prices.screen) : 'Ask', m.prices.battery ? ugx(m.prices.battery) : 'Ask']
  }));
  const general = [
    ['Charging port repair', minimum(data, ['charging'])], ['Camera repair', minimum(data, ['frontcam', 'rearcam'])],
    ['Back glass replacement', minimum(data, ['back'])], ['Earpiece speaker', minimum(data, ['earpiece'])],
    ['Software repair', data.general_from.software], ['Water damage', data.general_from.water],
    ['Data recovery', data.general_from.data], ['Network unlock enquiry', data.general_from.unlock]
  ].map(([name, v]) => ({ name, price: 'From ' + ugx(v) }));
  return [
    { id: 'estimates', heading: 'iPhone screen & battery replacement prices', note: priceNote(data) + ' Tap your model for charging port, camera, earpiece and other repairs.', columns: ['iPhone model', 'Screen', 'Battery'], rows: modelRows, compact: true },
    { id: 'other-repairs', heading: 'Other iPhone repairs', note: 'Starting prices. The figure depends on your model.', columns: ['Repair', 'Price'], rows: general }
  ];
}

/* Adds price tables to the landing pages and returns one page per iPhone model. */
function build(site, data, products, pages) {
  for (const m of data.iphones) {
    if (!FACTS[m.name]) throw new Error('No model facts in scripts/repairs.js for ' + m.name);
    for (const [k, v] of Object.entries(m.prices)) {
      if (!SERVICES.some((s) => s[0] === k) || !C.validPrice(v)) throw new Error('Invalid repair price for ' + m.name + ': ' + k);
    }
  }
  const find = (p) => pages.find((x) => x.path === p);
  find(HUB).tables = hubTables(data);
  for (const [path, device] of [['/macbook-repair-uganda.html', 'macbook'], ['/ipad-repair-uganda.html', 'ipad'], ['/apple-watch-repair-uganda.html', 'watch'], ['/airpods-uganda.html', 'airpods']]) {
    const page = find(path);
    const tables = deviceTables(data, device);
    if (device === 'airpods') tables.forEach((t) => { t.id = 'repair-' + t.id; });
    else tables[0].id = 'estimates';
    page.tables = tables;
  }
  return data.iphones.map((m, i) => modelPage(site, data, products, m, i));
}

function detailPath(model, part) {
  return '/repair-details/' + slug(model) + '-' + slug(part) + '.html';
}
function detailPages(data) {
  const pages = [];
  data.iphones.forEach((model) => {
    servicesFor(FACTS[model.name]).forEach(([key, label, detail, time]) => {
      const price = priceFor(data, model, key);
      pages.push({ model: model.name, part: label, detail, time, price: price.value, priceText: price.text, path: detailPath(model.name, label) });
    });
  });
  data.other.forEach((group) => group.parts.forEach(([part, price, time]) => {
    pages.push({ model: group.name, part, detail: 'Replacement or repair of the ' + part.toLowerCase() + ' for ' + group.name + '. Confirm the exact compatible part after inspection.', time, price: C.validPrice(price) ? price : null, priceText: C.validPrice(price) ? ugx(price) : 'Ask for a quote', path: detailPath(group.name, part) });
  }));
  const paths = new Set();
  pages.forEach((page) => {
    if (paths.has(page.path)) throw new Error('Duplicate repair detail path: ' + page.path);
    paths.add(page.path);
  });
  return pages;
}

/* Homepage repair cards: "from" price for each card. */
function homeFrom(data) {
  return {
    screen: minimum(data, ['screen']), battery: minimum(data, ['battery']), software: data.general_from.software,
    unlock: data.general_from.unlock, charging: minimum(data, ['charging']), camera: minimum(data, ['frontcam', 'rearcam']),
    water: data.general_from.water, data: data.general_from.data, back: minimum(data, ['back']), macbook: data.general_from.macbook
  };
}

function homeLinks(data) {
  return '<h3 class="model-links-title">Repair prices by iPhone model</h3>\n<ul class="model-links">\n' +
    data.iphones.map((m) => `<li><a href="${pathFor(m.name)}">${esc(m.name)}</a></li>`).join('\n') + '\n</ul>';
}

/* Compact copy for the booking form: [name, screen, battery, charging, front camera, rear camera]. */
function clientData(data) {
  return {
    general: data.general_from,
    iphones: data.iphones.map((m) => [m.name, ...['screen', 'battery', 'charging', 'frontcam', 'rearcam'].map((k) => m.prices[k] || 0), pathFor(m.name)])
  };
}

module.exports = { build, homeFrom, homeLinks, clientData, pathFor, detailPath, detailPages };
