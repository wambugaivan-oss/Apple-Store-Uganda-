/* Content for the dedicated search landing pages. Edit text here, then run: node scripts/build.js */
'use strict';

const CHECK_LINK = '<a href="https://checkcoverage.apple.com/" target="_blank" rel="noopener">Apple\'s Check Coverage page</a>';

const list = (id, heading, attrs) => ({ id, heading, attrs });

module.exports = [
  {
    path: '/iphones-uganda.html',
    crumb: 'iPhones',
    title: 'iPhone Prices in Uganda | 18 Pro Max, 17, 16 & More',
    description: 'iPhone prices in UGX: iPhone 18 Pro Max, 18 Pro, Duo, 17, 16, 15 and UK used models back to the iPhone 6s. WhatsApp to confirm. Kisa Maria, Kampala.',
    eyebrow: 'Shop · Kampala',
    h1: 'iPhones for sale in Uganda',
    intro: 'Compare guide prices from the iPhone 6s and iPhone SE up to the iPhone 18 Pro Max and iPhone Duo, brand new and UK used where we have them. Tell us the model, storage and colour you want and we will confirm what is available.',
    image: ['/assets/img/smartphone-illustration.svg', 'Illustration of a smartphone'],
    wa: 'Hello Apple Store Uganda, I am looking for an iPhone. What is available?',
    lists: [list('models', 'iPhone models and listed prices', 'data-categories="iphone"')],
    schemaCategories: ['iphone'],
    body: `
<h2>How to choose an iPhone</h2>
<h3>Start with the charging port</h3>
<p>The iPhone 15 and every newer model, including the iPhone Duo, charge with USB-C. The iPhone 14 and earlier, including every iPhone SE, use Lightning. If you already own cables or a car charger, this affects what else you will need to buy.</p>
<h3>Pro or standard?</h3>
<p>Pro models add features such as a telephoto camera. The smoother ProMotion display came to Pro models with the iPhone 13 Pro, and to the iPhone 17 and iPhone Air in 2025. Standard models cover everyday calls, photos, social media and mobile money apps at a lower price.</p>
<h3>Storage cannot be added later</h3>
<p>iPhones have no memory card slot. If you record a lot of video or keep many WhatsApp files, ask for a larger storage option before you buy.</p>
<h3>Is there an iPhone 18?</h3>
<p>Apple announced the iPhone 18 Pro, iPhone 18 Pro Max and iPhone Duo in September 2026. A standard iPhone 18 had not been announced when this page was updated, so be careful with anyone offering one.</p>
<h3>New or UK used</h3>
<p>A brand new phone costs more and should arrive sealed. A <a href="/uk-used-iphones-uganda.html">UK used iPhone</a> can give you a higher model for the same money, but its condition and battery health vary from one handset to the next. See our <a href="/brand-new-iphones-uganda.html">brand new iPhone</a> page for what to check on a sealed box.</p>`,
    faq: [
      ['Are the listed prices final?', 'They are the listed prices. Stock, storage size and colour can change the figure, so we confirm the final price on WhatsApp before you pay.'],
      ['Can I swap my old iPhone?', 'Yes, we take swaps with a top-up. Use the <a href="/#swaps">swap calculator</a> for an illustration; the final value depends on inspecting your phone.'],
      ['Will an imported iPhone work on MTN and Airtel?', 'An unlocked iPhone should. Check by inserting your own SIM before paying, and look under Settings, General, About for the carrier lock status.']
    ],
    related: ['/uk-used-iphones-uganda.html', '/brand-new-iphones-uganda.html', '/iphone-repair-kampala.html', '/airpods-uganda.html']
  },
  {
    path: '/uk-used-iphones-uganda.html',
    crumb: 'UK Used iPhones',
    parent: '/iphones-uganda.html',
    title: 'UK Used iPhones in Uganda | Prices & Buyer Checks',
    description: 'UK used iPhone prices in UGX, plus the checks to make before you pay: iCloud lock, network lock, battery health and replaced parts. Kampala.',
    eyebrow: 'Pre-owned · Inspect before you pay',
    h1: 'UK used iPhones in Uganda',
    intro: 'A UK used iPhone is a previously owned phone, so two handsets of the same model can be in very different condition. Compare the listed prices below, then check the actual phone carefully before you pay.',
    image: ['/assets/img/phone-inspection-illustration.svg', 'Illustration of a smartphone being inspected with a magnifying glass'],
    wa: 'Hello Apple Store Uganda, I am looking for a UK used iPhone. What is available and in what condition?',
    lists: [list('used', 'UK used iPhone prices', 'data-categories="iphone" data-condition="uk-used"')],
    body: `
<h2>Checklist before buying a used iPhone</h2>
<ol class="check-list">
<li><strong>Activation Lock.</strong> The previous owner's Apple Account must be signed out and Find My switched off. Do not buy a phone that asks for someone else's login.</li>
<li><strong>Network lock.</strong> Open Settings, General, About and look for "No SIM restrictions". Then test your own MTN or Airtel SIM with a call and mobile data.</li>
<li><strong>Battery health.</strong> Open Settings, Battery, Battery Health. A lower maximum capacity means shorter days and a likely battery replacement sooner.</li>
<li><strong>Replaced parts.</strong> Under Settings, General, About, a "Parts and Service History" section (on supported models) shows whether parts such as the screen or battery have been changed.</li>
<li><strong>Serial and IMEI.</strong> Dial *#06# and compare the numbers with the phone's settings. You can look up the serial number on ${CHECK_LINK}.</li>
<li><strong>Management profile.</strong> If Settings says the phone is supervised or managed by an organisation, ask why before going further.</li>
<li><strong>Hardware.</strong> Test Face ID or Touch ID, every camera, both speakers, the microphone, buttons, charging port and the whole touchscreen.</li>
</ol>
<h2>Questions to ask us</h2>
<p>Ask for photos of the exact handset, its battery health, any replaced parts, what accessories are included and the warranty terms in writing. If a used model is close in price to a <a href="/brand-new-iphones-uganda.html">brand new one</a>, compare both before deciding. Already own an iPhone? See <a href="/#sell">selling your device</a>.</p>`,
    faq: [
      ['What does "UK used" mean?', 'It is the common Ugandan term for a previously owned device, often imported. It does not describe a grade of quality, so judge each phone on its own condition.'],
      ['Does a UK used iPhone come with a warranty?', 'Warranty terms depend on the device. Ask what is covered and for how long, and get it in writing before you pay.'],
      ['What if the used phone develops a fault?', 'Contact us with your proof of purchase. For faults outside the agreed warranty, see <a href="/iphone-repair-kampala.html">iPhone repair in Kampala</a>.']
    ],
    related: ['/iphones-uganda.html', '/brand-new-iphones-uganda.html', '/iphone-repair-kampala.html', '/ipads-uganda.html']
  },
  {
    path: '/brand-new-iphones-uganda.html',
    crumb: 'Brand New iPhones',
    parent: '/iphones-uganda.html',
    title: 'Brand New iPhones in Uganda | Listed UGX Prices',
    description: 'Listed prices for brand new iPhones in Uganda and what to check on a sealed box before you pay. Confirm storage and colour on WhatsApp. Kampala.',
    eyebrow: 'Sealed · Unused',
    h1: 'Brand new iPhones in Uganda',
    intro: 'These are the iPhone models we currently list with a brand new price. Ask us to confirm storage, colour and availability before you travel to the shop or arrange delivery.',
    image: ['/assets/img/boxed-phone-illustration.svg', 'Illustration of a new smartphone beside its box'],
    wa: 'Hello Apple Store Uganda, I am looking for a brand new iPhone. Which models, storage and colours are available?',
    lists: [list('new', 'Brand new iPhone prices', 'data-categories="iphone" data-condition="new"')],
    body: `
<h2>What to check on a new iPhone</h2>
<h3>Before you open it</h3>
<p>Check that the box seals are intact and that the model, storage and colour printed on the label are what you asked for.</p>
<h3>As soon as you open it</h3>
<ul>
<li>Match the serial number under Settings, General, About with the one on the box.</li>
<li>Look up that serial number on ${CHECK_LINK} and ask about anything unexpected, such as coverage that started long ago.</li>
<li>A new phone should start at the "Hello" setup screen and must not ask for another person's Apple Account.</li>
<li>Insert your SIM and test a call and mobile data.</li>
</ul>
<h3>What is in the box</h3>
<p>Recent iPhones ship with a charging cable but no power adapter. Budget for a USB-C charger if you do not own one. We list adapters and cables in our <a href="/#catalog">catalog</a>.</p>
<h2>Is new worth the extra cost?</h2>
<p>New suits buyers who want an unused battery and a clean history. If budget matters more, compare <a href="/uk-used-iphones-uganda.html">UK used iPhone prices</a>.</p>`,
    faq: [
      ['Which warranty applies to a new iPhone?', 'Ask us before buying: who provides the warranty, how long it lasts and what it excludes. Get the answer in writing with your receipt.'],
      ['Why is a model missing from this list?', 'This page shows only models with a listed brand new price. Message us if you want a different or newer model and we will tell you whether we can get it.']
    ],
    related: ['/iphones-uganda.html', '/uk-used-iphones-uganda.html', '/airpods-uganda.html', '/apple-watch-uganda.html']
  },
  {
    path: '/sell-apple-device-uganda.html',
    crumb: 'Sell Your Device',
    title: 'Sell Your iPhone or Apple Device in Kampala | Apple Store Uganda',
    description: 'Sell a used iPhone, MacBook, iPad, Apple Watch or AirPods in Kampala. Send the model and condition for an offer, confirmed after inspection.',
    eyebrow: 'Sell · Kampala, Uganda',
    h1: 'Sell your Apple device in Kampala',
    intro: 'We buy used iPhones, MacBooks, iPads and other Apple devices. Share the exact model and condition, and we will respond with an initial offer. The final value is agreed after we inspect the device.',
    image: ['/assets/img/phone-inspection-illustration.svg', 'Illustration of a smartphone being inspected'],
    wa: 'Hello Apple Store Uganda, I want to sell my Apple device. The model and condition are:',
    serviceType: 'Used Apple device buying',
    lists: [],
    body: `
<h2>Devices you can submit</h2>
<p>We currently invite enquiries for used iPhones, MacBooks, iPads, Apple Watches, AirPods, iMacs, Mac mini computers and other Apple devices. Include the exact model, storage where relevant, condition, faults and accessories so we can understand what you are offering.</p>
<h2>How the selling process works</h2>
<ol class="check-list">
<li><strong>Send the details.</strong> Use the <a href="/#sell">sell your device form</a> or message us on WhatsApp. Add clear photos if requested.</li>
<li><strong>Receive an initial offer.</strong> We review the model and information you provide. This is not the final value.</li>
<li><strong>Bring the device for inspection.</strong> The final offer is confirmed after the device is checked. Bring proof of ownership and your ID.</li>
<li><strong>Agree the sale.</strong> Confirm the final amount and payment arrangement before handing over the device.</li>
<li><strong>Prepare it safely.</strong> Back up your data first. Once the sale is agreed, sign out of your Apple Account, turn off Find My and erase your personal data before leaving the device with us.</li>
</ol>
<h2>What affects the offer?</h2>
<p>The exact model, storage, physical condition, battery health where applicable, functionality, repair history, included accessories and any faults can affect the amount offered. Be open about damage or problems when you first contact us so the inspection is straightforward.</p>
<h2>Before handing over your device</h2>
<ul>
<li>Back up photos, contacts and other files you want to keep.</li>
<li>Do not share your Apple Account password or device passcode in a chat.</li>
<li>Remove your SIM card and any memory card, where applicable.</li>
<li>For an Apple Watch, unpair it from your iPhone after the sale is agreed.</li>
<li>For AirPods, remove them from your Apple Account and Find My after the sale is agreed.</li>
<li>Bring proof of ownership and your ID for the inspection.</li>
</ul>
<p>Looking to upgrade instead of selling outright? Read about <a href="/iphones-uganda.html">iPhones for sale</a> and ask us about an <a href="/#swaps">Apple device swap with a top-up</a>.</p>`,
    faq: [
      ['Do you buy faulty Apple devices?', 'You can submit a faulty device through the form. Tell us exactly what is not working; any offer depends on inspection.'],
      ['Is the first offer final?', 'No. The initial offer is based on the details you send. The final value is confirmed after we inspect the device.'],
      ['What should I bring when selling?', 'Bring the device, proof of ownership and your ID. Include the charger or other accessories if they are part of the sale.'],
      ['Can I sell my device and buy another one?', 'Yes. Ask about swapping your current Apple device and paying the difference for another product.']
    ],
    related: ['/iphones-uganda.html', '/uk-used-iphones-uganda.html', '/macbooks-uganda.html', '/ipads-uganda.html', '/iphone-repair-kampala.html']
  },
  {
    path: '/macbooks-uganda.html',
    crumb: 'MacBooks',
    title: 'MacBook Prices in Uganda | Neo, Air & Pro, iMac',
    description: 'MacBook Neo, MacBook Air and MacBook Pro prices in UGX, plus iMac, Mac mini and Mac Studio. Enquire on WhatsApp. Kisa Maria, Kampala.',
    eyebrow: 'Mac · New & UK Used',
    h1: 'MacBooks for sale in Uganda',
    intro: 'Compare MacBook Neo, MacBook Air and MacBook Pro configurations by chip, memory and storage. Desktop Macs are listed further down. Message us to confirm the exact configuration and condition.',
    image: ['/assets/img/laptop-illustration.svg', 'Illustration of an open laptop'],
    wa: 'Hello Apple Store Uganda, I am looking for a MacBook. What is available?',
    lists: [
      list('macbooks', 'MacBook models and listed prices', 'data-categories="mac" data-groups="macbook-pro,macbook-air"'),
      list('desktops', 'iMac, Mac mini and Mac Studio', 'data-categories="mac" data-groups="imac"')
    ],
    schemaCategories: ['mac'],
    body: `
<h2>Choosing between MacBook Air and MacBook Pro</h2>
<p>A <strong>MacBook Air</strong> suits study, office work, browsing and light editing, and is the lighter machine. A <strong>MacBook Pro</strong> is aimed at longer heavy workloads such as video editing, 3D work or large software projects.</p>
<h3>Pick memory and storage carefully</h3>
<p>On Apple silicon MacBooks, memory and internal storage cannot be upgraded after purchase. Choose for the work you expect to do in a few years, not only today.</p>
<h2>Checks for a used MacBook</h2>
<ul>
<li>Apple menu, About This Mac: confirm the chip, memory and serial number match what was advertised.</li>
<li>Check battery health in System Settings under Battery, and the cycle count in System Information under Power.</li>
<li>The previous owner must be signed out with Find My switched off.</li>
<li>If setup shows a "Remote Management" screen, an organisation still controls the Mac. Do not accept it.</li>
<li>Test every key, the trackpad, ports, speakers, camera and Wi-Fi, and inspect the screen on a plain white and plain black background.</li>
</ul>
<p>Already have a MacBook that needs attention? Read about <a href="/macbook-repair-uganda.html">MacBook repair</a> or <a href="/#sell">sell it to us</a>.</p>`,
    faq: [
      ['Can I upgrade the memory later?', 'Not on Apple silicon MacBooks (M1 and later). Buy the memory size you need at the start.'],
      ['Does a used MacBook come with its charger?', 'It varies. Ask what is included for the exact unit before paying.']
    ],
    related: ['/macbook-repair-uganda.html', '/ipads-uganda.html', '/iphones-uganda.html']
  },
  {
    path: '/ipads-uganda.html',
    crumb: 'iPads',
    title: 'iPads in Uganda | iPad Pro, Air & mini Prices',
    description: 'iPad, iPad Air, iPad mini and iPad Pro models with listed UGX prices. Check Wi-Fi or cellular and storage options on WhatsApp. Kampala.',
    eyebrow: 'Tablets · New & UK Used',
    h1: 'iPads for sale in Uganda',
    intro: 'From the standard iPad to the iPad Pro, compare listed prices here. Tell us whether you need cellular data and how much storage, and we will confirm what is available.',
    image: ['/assets/img/tablet-illustration.svg', 'Illustration of a tablet with a stylus'],
    wa: 'Hello Apple Store Uganda, I am looking for an iPad. What is available?',
    lists: [list('models', 'iPad models and listed prices', 'data-categories="ipad"')],
    schemaCategories: ['ipad'],
    body: `
<h2>Four things to decide</h2>
<h3>Wi-Fi only or Wi-Fi + Cellular</h3>
<p>A Wi-Fi iPad needs a network or phone hotspot. A cellular model can use mobile data on its own. A SIM slot or eSIM support cannot be added later, so confirm which version you are buying.</p>
<h3>Size</h3>
<p>The iPad mini is easy to carry and read with. Around 11 inches works well for school and travel. The 13-inch models give more room for drawing, spreadsheets and side-by-side apps.</p>
<h3>Apple Pencil and keyboard</h3>
<p>Pencils and keyboards only work with particular iPad generations. Tell us the exact iPad model before buying an accessory.</p>
<h3>Connector</h3>
<p>The iPad 9th generation uses Lightning. The 10th generation, the A16 iPad and the newer Air, mini and Pro models listed here use USB-C.</p>
<h2>Buying a used iPad</h2>
<p>Confirm there is no Activation Lock or management profile, test the touchscreen edge to edge, check both cameras and speakers, and look for bending or screen marks.</p>`,
    faq: [
      ['Which iPad is suitable for a student?', 'The standard iPad covers notes, reading and video. Choose an Air or Pro if you draw often, edit video or want to keep it for many years.'],
      ['Can I add storage later?', 'No. iPads have fixed internal storage, although iCloud can hold copies of files.']
    ],
    related: ['/ipad-repair-uganda.html', '/macbooks-uganda.html', '/iphones-uganda.html', '/airpods-uganda.html']
  },
  {
    path: '/airpods-uganda.html',
    crumb: 'AirPods',
    title: 'AirPods in Uganda | Listed Prices & Checks',
    description: 'AirPods, AirPods Pro and AirPods Max listed with UGX prices, and how to check a pair before paying. Ask about availability on WhatsApp. Kampala.',
    eyebrow: 'Audio · Check before you pay',
    h1: 'AirPods for sale in Uganda',
    intro: 'Compare AirPods models and listed prices. Copies of AirPods are widely sold, so check the serial number and features of any pair, wherever you buy it.',
    image: ['/assets/img/earbuds-illustration.svg', 'Illustration of wireless earbuds with a charging case'],
    wa: 'Hello Apple Store Uganda, I am looking for AirPods. What is available?',
    lists: [list('models', 'AirPods models and listed prices', 'data-categories="airpods"')],
    schemaCategories: ['airpods'],
    body: `
<h2>Which AirPods?</h2>
<ul>
<li><strong>AirPods</strong> have an open fit without silicone tips.</li>
<li><strong>AirPods 4 with Active Noise Cancellation</strong> keep the open fit and add noise cancelling.</li>
<li><strong>AirPods Pro</strong> use silicone tips, which seal the ear for stronger noise cancelling.</li>
<li><strong>AirPods Max</strong> are over-ear headphones.</li>
</ul>
<h2>How to check a pair</h2>
<ul>
<li>Pair them, open Settings, Bluetooth, tap the information button beside the AirPods and note the serial number.</li>
<li>Look the serial number up on ${CHECK_LINK} and compare it with the box and case.</li>
<li>A familiar pop-up animation alone does not prove a pair is original.</li>
<li>For used AirPods, make sure the previous owner has removed them from Find My, then test each side, the microphones, charging case and noise cancelling.</li>
</ul>`,
    faq: [
      ['Do AirPods work with Android phones?', 'They connect as ordinary Bluetooth earphones. Several features need an Apple device.'],
      ['Can one lost earbud be replaced?', 'Message us with the exact model and which side you need. A replacement must match your model.']
    ],
    related: ['/iphones-uganda.html', '/apple-watch-uganda.html', '/ipads-uganda.html', '/iphone-repair-kampala.html']
  },
  {
    path: '/apple-watch-uganda.html',
    crumb: 'Apple Watch',
    title: 'Apple Watches in Uganda | Models & UGX Prices',
    description: 'Apple Watch SE, Series and Ultra models with listed UGX prices, sizes and buying checks. Confirm availability on WhatsApp. Kampala, Uganda.',
    eyebrow: 'Wearables · New & UK Used',
    h1: 'Apple Watches in Uganda',
    intro: 'Compare Apple Watch models and listed prices. You will need a compatible iPhone to set one up, so tell us which iPhone you use when you ask.',
    image: ['/assets/img/smartwatch-illustration.svg', 'Illustration of a round smartwatch'],
    wa: 'Hello Apple Store Uganda, I am looking for an Apple Watch. What is available?',
    lists: [list('models', 'Apple Watch models and listed prices', 'data-categories="watch"')],
    schemaCategories: ['watch'],
    body: `
<h2>Before you choose an Apple Watch</h2>
<h3>Check iPhone compatibility first</h3>
<p>Apple Watch pairs with an iPhone, not an Android phone. Compatibility depends on the watch generation and the iOS version on your iPhone. Before choosing a watch, tell us your exact iPhone model so we can help check whether the two can work together. Also check that your iPhone has enough free storage and can install the required iOS update.</p>
<h3>Choose the right model and case size</h3>
<p>Apple Watch SE is the entry-level option for everyday notifications, workouts and safety features. The standard Series range adds features and sensors that vary by generation. Apple Watch Ultra is designed for outdoor use, with a larger, tougher case and longer advertised battery life than the standard models. Case sizes and band fittings vary, so check the exact generation and try the watch on your wrist where possible.</p>
<h3>GPS or GPS + Cellular?</h3>
<p>A GPS model uses your nearby iPhone or a Wi-Fi connection for many connected features. A GPS + Cellular model can connect independently when it has an eligible mobile plan. Cellular support depends on the carrier, country and plan; do not pay extra for this feature until your network confirms Apple Watch support in Uganda.</p>
<h3>Battery life and charging</h3>
<p>Battery life changes with age, usage, screen brightness, workouts and cellular use. On a used watch, check Battery Health in Settings and look for unexpected drops in charge. Confirm whether the correct charging cable or puck is included, because accessories can differ between sellers and generations.</p>
<h2>Buying a used Apple Watch safely</h2>
<ul>
<li>Ask the seller to unpair the watch from their iPhone and remove it from their Apple Account before you pay. Activation Lock can prevent setup if this is not done.</li>
<li>Pair the watch with your own compatible iPhone during the inspection. Do not rely only on the seller showing you its home screen.</li>
<li>Test the touchscreen, Digital Crown, side button, speaker, microphone, charging and available sensors.</li>
<li>Inspect the glass, case edges and back for cracks, dents or signs of opening. Check for moisture or corrosion around the case.</li>
<li>Confirm the exact model, case size, GPS or Cellular version, included band and charger, and any warranty that applies to that particular unit.</li>
</ul>
<p>Water resistance is not permanent and can weaken through age, impact or repair. Do not assume a second-hand watch is safe for swimming just because its model was originally water resistant. If you are comparing other Apple devices, see our <a href="/iphones-uganda.html">iPhone prices in Uganda</a> and <a href="/airpods-uganda.html">AirPods range</a>. If your current watch has a fault, visit our <a href="/apple-watch-repair-uganda.html">Apple Watch repair page</a>. You can also <a href="/sell-apple-device-uganda.html">ask us about selling your old Apple device</a> when upgrading.</p>`,
    faq: [
      ['Is the charger included with a used watch?', 'It depends on the unit. Ask what is in the package.'],
      ['Can I swim with it?', 'Water resistance differs by model and can weaken with age, damage or repair. Do not assume a used watch is still sealed.']
    ],
    related: ['/apple-watch-repair-uganda.html', '/iphones-uganda.html', '/airpods-uganda.html', '/uk-used-iphones-uganda.html']
  },
  {
    path: '/iphone-repair-kampala.html',
    crumb: 'iPhone Repair',
    title: 'iPhone Screen & Battery Repair Prices, Kampala',
    description: 'iPhone screen replacement and battery prices for iPhone 5 to 18 Pro Max, plus charging port, camera and water damage repair in Kampala. 0756 922 058.',
    eyebrow: 'Repairs · Kisa Maria, Kampala',
    h1: 'iPhone repair in Kampala',
    intro: 'Cracked screen, weak battery, quiet earpiece, charging trouble or water damage? Find your iPhone below, from the iPhone 5 to the iPhone 18 Pro Max. Prices are guides; the final quote follows an inspection of your phone.',
    image: ['/assets/img/phone-repair-illustration.svg', 'Illustration of a smartphone with repair tools'],
    wa: 'Hello Apple Store Uganda, I need an iPhone repair. My model and problem are:',
    repair: true,
    serviceType: 'iPhone repair',
    lists: [],
    body: `
<h2>Before you bring your iPhone</h2>
<ol class="check-list">
<li><strong>Back up</strong> to iCloud or a computer if the phone still works. No repair can promise your data is safe.</li>
<li><strong>Know your passcode.</strong> It may be needed to test the phone after repair. Never send it in a chat message.</li>
<li><strong>Ask about Find My.</strong> Some service work requires it to be switched off by you.</li>
<li><strong>Ask about the part.</strong> Find out whether it is original or aftermarket, what warranty it carries and whether the iPhone will show a parts notice afterwards.</li>
</ol>
<h2>Common iPhone faults we can quote for</h2>
<ul>
<li>Cracked screen, green lines, black display or touch not working</li>
<li>Battery draining, swollen battery or sudden shutdowns</li>
<li>Not charging, or a loose Lightning or USB-C port</li>
<li>Low call volume (earpiece), no ringtone (loudspeaker) or a microphone fault</li>
<li>Rear camera, front camera or cracked camera lens glass</li>
<li>Face ID, Home button, power button, volume buttons, vibration and SIM tray</li>
<li>Water damage, boot loops, data recovery and logic board faults</li>
</ul>
<h2>Water or liquid damage</h2>
<p>Switch the phone off and do not charge it. Do not heat it or rely on rice, which does not remove residue inside. Bring it in as soon as you can. Recovery is not guaranteed, because corrosion may already have started.</p>
<h2>How a repair request works</h2>
<p>Use the <a href="/#book-repair">repair booking form</a> or message us. We confirm when to bring the phone, inspect it, and tell you the price and expected time. Approve the quote before work begins.</p>`,
    faq: [
      ['Why can the final price differ from the estimate?', 'The model, part type and any hidden damage affect the cost. We can only confirm it after inspecting the phone.'],
      ['How long does a repair take?', 'It depends on the fault and whether the part is available. Ask for the expected time when you receive the quote.'],
      ['Can every network lock be removed?', 'No. Send the model and network it is locked to, and ask whether an unlock is possible before paying anything.']
    ],
    related: ['/ipad-repair-uganda.html', '/apple-watch-repair-uganda.html', '/macbook-repair-uganda.html', '/uk-used-iphones-uganda.html', '/iphones-uganda.html']
  },
  {
    path: '/macbook-repair-uganda.html',
    crumb: 'MacBook Repair',
    title: 'MacBook Repair Prices in Uganda | Screen & Battery',
    description: 'MacBook screen, battery, keyboard, trackpad and logic board repair prices in UGX. Kisa Maria, Kampala. Quotes confirmed after inspection.',
    eyebrow: 'Repairs · MacBook',
    h1: 'MacBook repair in Uganda',
    intro: 'Tell us your MacBook model and what it is doing. Diagnosis and repair start from UGX 150,000, the table below gives guide prices for common parts, and the final cost is quoted after the machine has been inspected.',
    image: ['/assets/img/laptop-repair-illustration.svg', 'Illustration of a laptop with repair tools'],
    wa: 'Hello Apple Store Uganda, I need a MacBook repair. My model and problem are:',
    repair: true,
    serviceType: 'MacBook repair',
    lists: [],
    body: `
<h2>Faults you can report</h2>
<ul>
<li>Will not power on, or shuts down unexpectedly</li>
<li>Cracked screen, lines or no picture</li>
<li>Battery draining quickly, swollen or not charging</li>
<li>Keys or trackpad not responding</li>
<li>Liquid spills</li>
<li>macOS errors, very slow performance or startup loops</li>
</ul>
<h2>If you spill liquid on your MacBook</h2>
<p>Unplug it, shut it down by holding the power button, and leave it off. Do not use a hair dryer or keep testing whether it works. Bring it in quickly and say what was spilt, because sugary drinks and water cause different damage.</p>
<h2>Before you bring it in</h2>
<p>Back up with Time Machine or copy your important files if the Mac still starts. Note when the problem began and any recent drops, spills or updates. Bring the charger. Do not send your password by message.</p>
<h2>Quote first</h2>
<p>Ask for the diagnosis fee, if any, the repair price, part type, warranty terms and expected time. Approve them before work starts. You can <a href="/#book-repair">start a repair booking</a> on our homepage.</p>`,
    faq: [
      ['Can you recover files from a dead MacBook?', 'Sometimes, but not always. On newer Macs the storage is built into the main board, so a recent backup is the safest protection.'],
      ['Is it worth repairing an older MacBook?', 'Compare the quote with the price of a replacement. See <a href="/macbooks-uganda.html">MacBooks for sale</a> or ask about a swap.']
    ],
    related: ['/iphone-repair-kampala.html', '/ipad-repair-uganda.html', '/macbooks-uganda.html']
  },
  {
    path: '/ipad-repair-uganda.html',
    crumb: 'iPad Repair',
    title: 'iPad Repair Prices in Uganda | Screen & Battery',
    description: 'iPad, iPad Air and iPad Pro screen, battery, charging port and speaker repair prices in UGX. Kisa Maria, Kampala. WhatsApp 0756 922 058.',
    eyebrow: 'Repairs · iPad',
    h1: 'iPad repair in Kampala',
    intro: 'Cracked iPad screen, weak battery or charging trouble? Check the guide prices below, then send us your exact model so we can confirm the part and the price.',
    image: ['/assets/img/tablet-illustration.svg', 'Illustration of a tablet with a stylus'],
    wa: 'Hello Apple Store Uganda, I need an iPad repair. My model and problem are:',
    repair: true,
    serviceType: 'iPad repair',
    lists: [],
    body: `
<h2>Find your exact model first</h2>
<p>Parts differ between iPad generations and sizes. Open Settings, General, About and send us the model name, or the model number printed on the back of the iPad. The price table groups models by family, so some generations and sizes will need their own quote.</p>
<h2>Common iPad faults</h2>
<ul>
<li>Cracked glass, touch not responding or lines on the display</li>
<li>Battery draining quickly, swelling or shutting down</li>
<li>Not charging, or a loose Lightning or USB-C port</li>
<li>Quiet or distorted speakers</li>
<li>Bent frame, damaged back or liquid spills</li>
</ul>
<h2>Before you bring it in</h2>
<p>Back up to iCloud or a computer if the iPad still works, and keep your passcode private. A swollen battery should not be charged. Ask which part will be fitted and approve the price before work starts.</p>`,
    faq: [
      ['Is it only the glass that gets replaced?', 'It depends on the model. On some iPads the glass and the display are separate parts, on others they are bonded together. We tell you which applies in your quote.'],
      ['Can you repair an iPad mini?', 'Send us the model and fault on WhatsApp and we will tell you whether the part is available and what it costs.']
    ],
    related: ['/ipads-uganda.html', '/iphone-repair-kampala.html', '/macbook-repair-uganda.html', '/apple-watch-repair-uganda.html']
  },
  {
    path: '/apple-watch-repair-uganda.html',
    crumb: 'Apple Watch Repair',
    title: 'Apple Watch Repair Prices in Uganda | Kampala',
    description: 'Apple Watch screen, battery, button, crown and back repair prices in UGX for SE, Series and Ultra. Kampala. WhatsApp 0756 922 058.',
    eyebrow: 'Repairs · Apple Watch',
    h1: 'Apple Watch repair in Kampala',
    intro: 'Cracked watch screen, short battery life or a stuck crown? Compare the guide prices below and send us your model and size for a quote.',
    image: ['/assets/img/smartwatch-illustration.svg', 'Illustration of a round smartwatch'],
    wa: 'Hello Apple Store Uganda, I need an Apple Watch repair. My model, size and problem are:',
    repair: true,
    serviceType: 'Apple Watch repair',
    lists: [],
    body: `
<h2>Tell us the model and size</h2>
<p>Open the Watch app on your iPhone, then General, About, or check the engraving on the back. Series number and case size both affect which part fits.</p>
<h2>Water resistance after repair</h2>
<p>Opening a watch can weaken its seal. Do not assume a repaired watch is safe for swimming, and ask what the repair covers before you approve it.</p>
<h2>Before you bring it in</h2>
<p>Unpair the watch from your iPhone if it still works, which creates a backup. Bring the charger, and stop using a watch whose screen is lifting, because the battery may be swollen.</p>`,
    faq: [
      ['Can a cracked Apple Watch screen be replaced?', 'Ask us with your model and size. The price table shows a guide price by watch family.'],
      ['How long does it take?', 'It depends on the part and whether it is in stock. Ask for the expected time with your quote.']
    ],
    related: ['/apple-watch-uganda.html', '/iphone-repair-kampala.html', '/ipad-repair-uganda.html']
  }
];
