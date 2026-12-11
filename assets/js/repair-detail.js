(function(){
'use strict';
var root=document.getElementById('repairDetail');
var cfg=window.ASU_CONFIG||{};
var q=new URLSearchParams(location.search);
var model=q.get('model')||(document.body&&document.body.getAttribute('data-repair-model'))||'';
var part=q.get('part')||(document.body&&document.body.getAttribute('data-repair-part'))||'';
var repairUrls=window.ASU_REPAIR_DETAIL_URLS||{};
var repairPath=repairUrls[model+'|'+part]||'';
if(repairPath&&location.pathname===repairPath&&location.search&&history&&history.replaceState)history.replaceState(null,'',location.pathname);
if(repairPath&&q.has('model')&&location.pathname!==repairPath){location.replace(repairPath);return;}
function setNoIndex(){var robots=document.querySelector('meta[name="robots"]');if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.appendChild(robots);}robots.content='noindex,follow';}
if(!repairPath)setNoIndex();
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function money(v){return typeof v==='number'&&v>0?'UGX '+Math.round(v).toLocaleString('en-US'):'Ask for a quote';}
function waLink(msg){return 'https://wa.me/'+(cfg.whatsapp||'256756922058')+'?text='+encodeURIComponent(msg);}
var services=[
['screen','Screen replacement','Cracked glass, lines, black screen or touch not working','30–45 mins'],
['battery','Battery replacement','Drains fast, shuts down, runs hot or is swollen','20–30 mins'],
['charging','Charging port repair','Not charging, loose cable or only charges at an angle','20–30 mins'],
['back','Back glass replacement','Cracked or shattered back','15–25 mins'],
['rearcam','Rear camera replacement','Blurry, black, shaking or not focusing','20–30 mins'],
['lens','Camera lens glass replacement','Cracked or scratched glass over the rear camera',''],
['frontcam','Front camera replacement','Selfie camera blurry or black','20–30 mins'],
['earpiece','Earpiece speaker replacement','Cannot hear callers, faint or crackling calls','15–25 mins'],
['speaker','Loudspeaker replacement','No ringtone, music or speakerphone sound','15–25 mins'],
['mic','Microphone repair','Callers or voice notes cannot hear you',''],
['faceid','Face ID repair','Face ID not available or not recognising you','15–20 mins'],
['home','Home button repair','Button stuck, dead or not clicking',''],
['power','Power button repair','Side or power button stuck or not responding','15–20 mins'],
['volume','Volume button repair','Volume buttons or silent switch problems','15–20 mins'],
['sim','SIM card tray','Lost, bent or stuck SIM tray','10–15 mins'],
['vibration','Vibration motor replacement','No vibration, weak or rattling','10–15 mins'],
['water','Water damage treatment','Dropped in water, rain or a spilled drink',''],
['software','Software repair','Boot loop, stuck on the Apple logo or update errors',''],
['data','Data recovery','Photos, contacts or files you cannot reach',''],
['board','Logic board (motherboard) repair','Will not turn on, no network, overheating','2–5 hours']
];
function render(data){
 var info=null,price=null,time='',detail='',kind='iPhone repair';
 var iphone=data.iphones.find(function(x){return x.name===model;});
 if(iphone){
   kind=model+' repair';
   var svc=services.find(function(x){return x[1].toLowerCase()===part.toLowerCase();});
   if(!svc&&part.toLowerCase()==='back housing replacement')svc=services.find(function(x){return x[0]==='back';});
   if(!svc&&part.toLowerCase()==='inner or outer screen replacement')svc=services.find(function(x){return x[0]==='screen';});
   if(svc){detail=svc[2];time=svc[3];price=iphone.prices[svc[0]]||null;if(!price&&data.general_from[svc[0]])price=data.general_from[svc[0]];}
   info={model:model,part:part,price:price};
 }else if(model==='iPhone'){
   kind='iPhone repair enquiry';
   var gen=services.find(function(x){return x[1].toLowerCase()===part.toLowerCase();});
   if(gen){detail=gen[2];time=gen[3];var vals=data.iphones.map(function(x){return x.prices[gen[0]];}).filter(function(x){return typeof x==='number'&&x>0;});price=vals.length?Math.min.apply(null,vals):data.general_from[gen[0]]||null;}
   info={model:model,part:part,price:price};
 }else{
   var group=data.other.find(function(x){return x.name===model;});
   if(group){kind=model+' repair';var row=group.parts.find(function(x){return x[0].toLowerCase()===part.toLowerCase();});if(row){price=row[1];time=row[2]||'';detail='Replacement or repair of the '+part.toLowerCase()+' for '+model+'. Confirm the exact compatible part after inspection.';info={model:model,part:part,price:price};}}
 }
 if(!info){var robots=document.querySelector('meta[name="robots"]');if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.appendChild(robots);}robots.content='noindex,follow';root.innerHTML='<h1>Repair details unavailable</h1><p>We could not match this repair item to the current price list. Contact us for a quote.</p><a href="/iphone-repair-kampala.html">Back to repair prices</a>';return;}
 var amount=money(price);
 var message='Hello Apple Store Uganda, I need a repair for '+model+': '+part+'. Listed guide price: '+amount+'. Please confirm the part, fitting/labour fee, final fitted price, availability and warranty.';
 var wa=waLink(message);
 var title=model+' '+part+' in Kampala';
 var repairHero=root.querySelector(".repair-hero-image");var repairHeroHtml=repairHero?repairHero.outerHTML:"";root.innerHTML='<div class="repair-layout">'+repairHeroHtml+'<div><p class="detail-kicker">Repair service · Kampala, Uganda</p><h1 class="detail-title">'+esc(title)+'</h1><p>'+(detail?esc(detail):'Inspection and replacement or repair of the selected component, subject to the device diagnosis and compatible part availability.')+'</p><div class="repair-price">'+esc(amount)+'</div><p class="repair-muted">Guide price only. Confirm the final fitted price before approving the repair.</p><div class="repair-actions"><a class="btn-dark" href="'+esc(wa)+'" target="_blank" rel="noopener">Ask on WhatsApp</a><a class="btn-ghost" href="tel:+256756922058">Call 0756 922 058</a>'+(cfg.email?'<a class="btn-ghost" href="mailto:'+esc(cfg.email)+'?subject='+encodeURIComponent(title)+'">Email</a>':'')+'</div><p class="repair-muted">Fitting time: '+esc(time||'To be confirmed after inspection')+'</p></div></div><section class="repair-grid"><div class="repair-panel"><h2>Part & installation</h2><p><strong>Part / repair guide price:</strong> '+esc(amount)+'</p><p><strong>Installation / labour fee:</strong> Not separately itemised in the current price list. Ask for an itemised quote showing the part and fitting charge before work begins.</p><p><strong>Estimated fitting time:</strong> '+esc(time||'Confirm after inspection')+'</p></div><div class="repair-panel"><h2>How the repair works</h2><p>Bring or describe the device and the fault. We inspect it, check part compatibility and availability, then confirm the final price and expected time.</p><p>No repair should begin until you have approved the final quote.</p></div><div class="repair-panel"><h2>Warranty & terms</h2><p>Repair warranty cover varies by part and type of work. Before approving the repair, ask how long the cover lasts, what it includes and excludes, and have the agreed terms recorded on your receipt.</p><p>Ask about any applicable return or replacement terms for a supplied part before work begins.</p></div><div class="repair-panel"><h2>Contact & location</h2><p>Apple Store Uganda, Kisa Maria, William Street, Kampala.</p><p><a href="tel:+256756922058">Call 0756 922 058</a></p><p><a href="'+esc(wa)+'" target="_blank" rel="noopener">WhatsApp about this repair</a></p><p><a href="/#book-repair">Open repair booking form</a></p></div></section>';
 document.title=title+' | Repair Price & Fitting | Apple Store Uganda';
 var meta=document.querySelector('meta[name="description"]');if(meta)meta.content=title+'. '+amount+' guide price. Confirm part availability, installation fee and warranty with Apple Store Uganda.';
 var can=document.querySelector('link[rel="canonical"]');if(!can){can=document.createElement('link');can.rel='canonical';document.head.appendChild(can);}can.href=repairPath?'https://appleuganda.store'+repairPath:'https://appleuganda.store/repair-detail.html?model='+encodeURIComponent(model)+'&part='+encodeURIComponent(part);
function setMeta(selector,attr,value){var el=document.querySelector(selector);if(!el){el=document.createElement('meta');var parts=selector.match(/\[(name|property)="([^"]+)"\]/);if(parts)el.setAttribute(parts[1],parts[2]);document.head.appendChild(el);}el.setAttribute(attr,value);}
var metaDescription=title+'. '+amount+' guide price. '+(detail||'Inspection and compatible-part repair subject to diagnosis.')+' Confirm part availability, fitting fee and warranty with Apple Store Uganda in Kampala.';
setMeta('meta[property="og:title"]','content',title+' | Apple Store Uganda');setMeta('meta[property="og:description"]','content',metaDescription);setMeta('meta[property="og:url"]','content',can.href);setMeta('meta[name="twitter:title"]','content',title+' | Apple Store Uganda');setMeta('meta[name="twitter:description"]','content',metaDescription);
var serviceSchema={'@context':'https://schema.org','@type':'Service','name':title,'serviceType':part,'description':metaDescription,'url':can.href,'provider':{'@type':'LocalBusiness','name':'Apple Store Uganda','telephone':'+256756922058','address':{'@type':'PostalAddress','streetAddress':'Kisa Maria, William Street','addressLocality':'Kampala','addressCountry':'UG'}},'areaServed':{'@type':'City','name':'Kampala'}};
// Displayed repair amounts are guide prices; fitting/labour is not itemised as a confirmed total, so omit Offer markup.
serviceSchema['@id']=can.href+'#service';serviceSchema.mainEntityOfPage=can.href;
var repairGraph=[{'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[
 {'@type':'ListItem','position':1,'name':'Home','item':'https://appleuganda.store/'},
 {'@type':'ListItem','position':2,'name':'Repairs','item':'https://appleuganda.store/repair-service.html'},
 {'@type':'ListItem','position':3,'name':title,'item':can.href}
]},serviceSchema];
var ld=document.getElementById('repair-detail-jsonld')||document.getElementById('repair-detail-bootstrap-jsonld')||document.querySelector('script[type="application/ld+json"]');if(!ld){ld=document.createElement('script');ld.type='application/ld+json';}ld.id='repair-detail-jsonld';
ld.textContent=JSON.stringify(repairGraph);document.head.appendChild(ld);
}
if(window.ASU_REPAIR_FULL){render(window.ASU_REPAIR_FULL);}else{root.innerHTML='<h1>Repair details unavailable</h1><p>Repair information could not be loaded. Please contact the store for the current part price.</p><a href="tel:+256756922058">Call 0756 922 058</a>';}
})();