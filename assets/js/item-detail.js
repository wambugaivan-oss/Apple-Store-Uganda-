(function(){
'use strict';
var root=document.getElementById('itemDetail');
var cfg=window.ASU_CONFIG||{};
var products=window.ASU_PRODUCTS||[];
var params=new URLSearchParams(window.location.search);
var id=params.get('id')||(document.body&&document.body.getAttribute('data-product-id'));
if(id&&document.body&&document.body.getAttribute('data-product-id')&&location.search&&history&&history.replaceState){params.delete('id');var retainedParams=params.toString();history.replaceState(null,'',location.pathname+(retainedParams?'?'+retainedParams:'')+location.hash);}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function money(v){return typeof v==='number'&&isFinite(v)&&v>0?'UGX '+Math.round(v).toLocaleString('en-US'):'Price on request';}
function stock(v){return ({in_stock:'In stock',out_of_stock:'Currently out of stock',on_request:'Available on request',unknown:'Please confirm availability'})[v]||'Please confirm availability';}
function label(v){return v==='new'?'Brand New':v==='uk-used'?'UK Used':v;}
function category(v){return ({iphone:'iPhone',mac:'Mac',ipad:'iPad',airpods:'AirPods',watch:'Apple Watch',accessory:'Accessory'})[v]||v;}
function imageUrls(images){return (Array.isArray(images)?images:[]).filter(function(u){return typeof u==='string'&&u.trim();}).map(function(u){return u.charAt(0)==='/'?'https://appleuganda.store'+u:u;});}
function setMeta(selector,attr,value){
 var el=document.querySelector(selector);
 if(!el){el=document.createElement('meta');var parts=selector.match(/\[(name|property)="([^"]+)"\]/);if(parts)el.setAttribute(parts[1],parts[2]);document.head.appendChild(el);}
 el.setAttribute(attr,value);
}
function productUrl(product){return 'https://appleuganda.store'+(product&&product.seoUrl?product.seoUrl:'/item.html?id='+encodeURIComponent(product&&product.id||''));}
function setCanonical(url){
 var el=document.querySelector('link[rel="canonical"]');
 if(!el){el=document.createElement('link');el.rel='canonical';document.head.appendChild(el);}
 el.href=url;
 return url;
}
function fallbackArtwork(cat,name){
 var art={
  mac:'<rect x="72" y="46" width="176" height="116" rx="10" fill="#202630"/><rect x="80" y="54" width="160" height="100" rx="5" fill="#8da6c1"/><path d="M45 174h230l-18 17H63z" fill="#b6bec8"/><path d="M116 174h88l-6 8h-76z" fill="#7d8794"/>',
  ipad:'<rect x="96" y="28" width="128" height="184" rx="17" fill="#252b35"/><rect x="103" y="38" width="114" height="164" rx="11" fill="#a9bdcf"/><circle cx="160" cy="207" r="3" fill="#d9dde2"/>',
  watch:'<path d="M132 18h56l10 58h-76zM122 158h76l-10 60h-56z" fill="#aeb7c1"/><rect x="105" y="66" width="110" height="100" rx="26" fill="#252b35"/><rect x="114" y="75" width="92" height="82" rx="20" fill="#91abc3"/>',
  airpods:'<rect x="83" y="112" width="154" height="88" rx="28" fill="#f8f8f6" stroke="#aab1b9" stroke-width="4"/><path d="M111 42v54q0 16 13 16t13-16V42M184 42v54q0 16 13 16t13-16V42" fill="#f8f8f6" stroke="#aab1b9" stroke-width="5"/>',
  accessory:'<rect x="94" y="55" width="132" height="148" rx="20" fill="#f7f7f5" stroke="#aab1b9" stroke-width="4"/><path d="M132 88h56M132 108h56M132 128h40" stroke="#8493a3" stroke-width="7" stroke-linecap="round"/>'
 };
 var shape=art[cat]||art.accessory;
 return '<div class="detail-art-fallback" role="img" aria-label="Illustrative '+esc(category(cat))+' artwork for '+esc(name)+'"><svg viewBox="0 0 320 240" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><ellipse cx="160" cy="215" rx="112" ry="12" fill="#000" opacity=".08"/>'+shape+'</svg><span>Illustrative product artwork</span></div>';
}
function waLink(message){return 'https://wa.me/'+(cfg.whatsapp||'256756922058')+'?text='+encodeURIComponent(message);}
function loadAccessoryOptions(targetId,deviceCategory,onChange){
 var target=document.getElementById(targetId);
 if(!target)return;
 var groups={
  iphone:['Power adapters','Cables','Wireless charging','Audio','Tracking','iPhone cases','Screen protectors','Third-party charging'],
  mac:['Power adapters','Cables','Mac accessories','Third-party charging'],
  ipad:['Power adapters','Cables','iPad accessories','Wireless charging','Audio'],
  watch:['Watch accessories','Wireless charging','Power adapters'],
  airpods:['Audio','Cables','Wireless charging'],
  accessory:['Power adapters','Cables','Wireless charging','Audio','Tracking','iPhone cases','Screen protectors','iPad accessories','Mac accessories','Watch accessories','Third-party charging','Home accessories']
 };
 fetch('/data/accessories.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('Accessories unavailable');return r.json();}).then(function(data){
  var allowed=groups[deviceCategory]||groups.accessory;
  var items=(data.items||[]).filter(function(x){return allowed.indexOf(x.category)>=0;});
  if(deviceCategory==='accessory')items=items.slice(0,18);
  target.innerHTML=items.map(function(x){
   var price=money(x.price);
   return '<label class="iphone-addon"><input type="checkbox" value="'+esc(x.name+' ('+price+')')+'"><span><strong>'+esc(x.name)+'</strong><small>'+esc(price)+' · '+esc(x.detail||'Check compatibility')+'</small></span></label>';
  }).join('')||'<p>No matching accessories are listed yet. <a href="/apple-accessories-uganda.html">Browse all accessories</a>.</p>';
  target.querySelectorAll('input[type="checkbox"]').forEach(function(input){input.addEventListener('change',function(){if(onChange)onChange();});});
  if(onChange)onChange();
 }).catch(function(){
  target.innerHTML='<p>Accessory prices are being updated. <a href="/apple-accessories-uganda.html">Browse all accessories</a>.</p>';
 });
}
function selectedAccessoryText(rootNode){
 return [].slice.call(rootNode.querySelectorAll('.iphone-addon input:checked')).map(function(el){return el.value;});
}
var p=products.find(function(x){return x.id===id;});
if(!p){root.innerHTML='<div class="detail-error"><h1>Product not found</h1><p>The item may have been updated or removed from the catalogue.</p><a class="btn-dark" href="/#catalog">Back to catalogue</a></div>';return;}

var IPHONE_ART_FILES=["iphone-11-pro-max.svg","iphone-11-pro.svg","iphone-11.svg","iphone-12-mini.svg","iphone-12-pro-max.svg","iphone-12-pro.svg","iphone-12.svg","iphone-13-mini.svg","iphone-13-pro-max.svg","iphone-13-pro.svg","iphone-13.svg","iphone-14-plus.svg","iphone-14-pro-max.svg","iphone-14-pro.svg","iphone-14.svg","iphone-15-plus.svg","iphone-15-pro-max.svg","iphone-15-pro.svg","iphone-15.svg","iphone-16-plus.svg","iphone-16-pro-max.svg","iphone-16-pro.svg","iphone-16.svg","iphone-16e.svg","iphone-17-pro-max.svg","iphone-17-pro.svg","iphone-17.svg","iphone-17e.svg","iphone-18-pro-max.svg","iphone-18-pro.svg"];
function iphoneArtPath(model){var slug=String(model||'').toLowerCase().replace(/^iphone\s*/,'iphone-').replace(/[^a-z0-9]+/g,'-').replace(/-+/g,'-').replace(/-$/,'');var file=slug+'.svg';return IPHONE_ART_FILES.indexOf(file)!==-1?'/assets/img/iphones/'+file:'/assets/img/smartphone-illustration.svg';}
function renderIphone(current){
 var model=current.model||current.name;
 var group=products.filter(function(x){return x.category==='iphone'&&(x.model||x.name)===model;});
 if(!group.length)group=[current];
 var primary=group.find(function(x){return (x.variants||[]).some(function(v){return v.condition==='new';});})||group[0];
 var storageMap={
  'iPhone Duo':['256GB','512GB','1TB'],
  'iPhone 18 Pro Max':['256GB','512GB','1TB','2TB'],
  'iPhone 18 Pro':['256GB','512GB','1TB','2TB'],
  'iPhone 17 Pro Max':['256GB','512GB','1TB','2TB'],
  'iPhone 17 Pro':['256GB','512GB','1TB'],
  'iPhone Air':['256GB','512GB','1TB'],
  'iPhone 17':['256GB','512GB','1TB'],
  'iPhone 17e':['256GB','512GB','1TB'],
  'iPhone 16 Pro Max':['256GB','512GB','1TB','2TB'],
  'iPhone 16 Pro':['128GB','256GB','512GB','1TB'],
  'iPhone 16 Plus':['128GB','256GB','512GB'],
  'iPhone 16':['128GB','256GB','512GB'],
  'iPhone 16e':['128GB','256GB','512GB'],
  'iPhone 15 Pro Max':['256GB','512GB','1TB'],
  'iPhone 15 Pro':['128GB','256GB','512GB','1TB'],
  'iPhone 15 Plus':['128GB','256GB','512GB'],
  'iPhone 15':['128GB','256GB','512GB'],
  'iPhone 14 Pro Max':['128GB','256GB','512GB','1TB'],
  'iPhone 14 Pro':['128GB','256GB','512GB','1TB'],
  'iPhone 14 Plus':['128GB','256GB','512GB'],
  'iPhone 14':['128GB','256GB','512GB'],
  'iPhone 13 Pro Max':['128GB','256GB','512GB','1TB'],
  'iPhone 13 Pro':['128GB','256GB','512GB','1TB'],
  'iPhone 13':['128GB','256GB','512GB'],
  'iPhone 13 mini':['128GB','256GB','512GB'],
  'iPhone 12 Pro Max':['128GB','256GB','512GB'],
  'iPhone 12 Pro':['128GB','256GB','512GB'],
  'iPhone 12':['64GB','128GB','256GB'],
  'iPhone 12 mini':['64GB','128GB','256GB'],
  'iPhone 11 Pro Max':['64GB','256GB','512GB'],
  'iPhone 11 Pro':['64GB','256GB','512GB'],
  'iPhone 11':['64GB','128GB','256GB'],
  'iPhone XS Max':['64GB','256GB','512GB'],
  'iPhone XS':['64GB','256GB','512GB'],
  'iPhone XR':['64GB','128GB','256GB'],
  'iPhone X':['64GB','256GB'],
  'iPhone 8 Plus':['64GB','128GB','256GB'],
  'iPhone 8':['64GB','128GB','256GB'],
  'iPhone 7 Plus':['32GB','128GB','256GB'],
  'iPhone 7':['32GB','128GB','256GB'],
  'iPhone SE (3rd Gen)':['64GB','128GB','256GB'],
  'iPhone SE (2nd Gen)':['64GB','128GB','256GB']
 };
 var colourMap={
  'iPhone Duo':['Star White','Night Sky'],
  'iPhone 18 Pro Max':['Burgundy','Glacier','Silver','Black'],
  'iPhone 18 Pro':['Burgundy','Glacier','Silver','Black'],
  'iPhone 17 Pro Max':['Cosmic Orange','Deep Blue','Silver'],
  'iPhone 17 Pro':['Cosmic Orange','Deep Blue','Silver'],
  'iPhone Air':['Sky Blue','Light Gold','Cloud White','Space Black'],
  'iPhone 17':['Lavender','Sage','Mist Blue','White','Black'],
  'iPhone 17e':['Soft Pink','White','Black'],
  'iPhone 16 Pro Max':['Desert Titanium','Natural Titanium','White Titanium','Black Titanium'],
  'iPhone 16 Pro':['Desert Titanium','Natural Titanium','White Titanium','Black Titanium'],
  'iPhone 16 Plus':['Ultramarine','Teal','Pink','White','Black'],
  'iPhone 16':['Ultramarine','Teal','Pink','White','Black'],
  'iPhone 16e':['White','Black'],
  'iPhone 15 Pro Max':['Blue Titanium','Natural Titanium','White Titanium','Black Titanium'],
  'iPhone 15 Pro':['Blue Titanium','Natural Titanium','White Titanium','Black Titanium'],
  'iPhone 15 Plus':['Pink','Yellow','Green','Blue','Black'],
  'iPhone 15':['Pink','Yellow','Green','Blue','Black'],
  'iPhone 14 Pro Max':['Deep Purple','Gold','Silver','Space Black'],
  'iPhone 14 Pro':['Deep Purple','Gold','Silver','Space Black'],
  'iPhone 14 Plus':['Blue','Purple','Yellow','Midnight','Starlight','Product Red'],
  'iPhone 14':['Blue','Purple','Yellow','Midnight','Starlight','Product Red'],
  'iPhone 13 Pro Max':['Alpine Green','Silver','Gold','Graphite','Sierra Blue'],
  'iPhone 13 Pro':['Alpine Green','Silver','Gold','Graphite','Sierra Blue'],
  'iPhone 13 mini':['Green','Pink','Blue','Midnight','Starlight','Product Red'],
  'iPhone 13':['Green','Pink','Blue','Midnight','Starlight','Product Red'],
  'iPhone 12 Pro Max':['Pacific Blue','Gold','Graphite','Silver'],
  'iPhone 12 Pro':['Pacific Blue','Gold','Graphite','Silver'],
  'iPhone 12 mini':['Purple','Blue','Green','Product Red','White','Black'],
  'iPhone 12':['Purple','Blue','Green','Product Red','White','Black'],
  'iPhone 11 Pro Max':['Midnight Green','Silver','Space Gray','Gold'],
  'iPhone 11 Pro':['Midnight Green','Silver','Space Gray','Gold'],
  'iPhone 11':['Purple','Yellow','Green','Black','White','Product Red'],
  'iPhone XS Max':['Silver','Space Gray','Gold'],
  'iPhone XS':['Silver','Space Gray','Gold'],
  'iPhone XR':['Blue','White','Black','Yellow','Coral','Product Red'],
  'iPhone X':['Silver','Space Gray'],
  'iPhone 8 Plus':['Silver','Space Gray','Gold','Product Red'],
  'iPhone 8':['Silver','Space Gray','Gold','Product Red'],
  'iPhone 7 Plus':['Black','Jet Black','Silver','Gold','Rose Gold','Product Red'],
  'iPhone 7':['Black','Jet Black','Silver','Gold','Rose Gold','Product Red'],
  'iPhone SE (3rd Gen)':['Midnight','Starlight','Product Red'],
  'iPhone SE (2nd Gen)':['Black','White','Product Red']
 };
 var colourHex={'Black':'#202124','Space Black':'#202124','Jet Black':'#171717','Midnight':'#252a34','Night Sky':'#252a34','Space Gray':'#85878b','Silver':'#d9dce0','White':'#f4f4f1','Star White':'#f2eee4','Starlight':'#e8dfce','Cloud White':'#f3f1ed','Glacier':'#cbd6df','Burgundy':'#702e43','Cosmic Orange':'#d66a36','Deep Blue':'#263b65','Sky Blue':'#8ab7d8','Light Gold':'#d7c5a1','Lavender':'#b6a4ce','Sage':'#9aa68d','Mist Blue':'#9eb8ce','Soft Pink':'#e8b8c4','Desert Titanium':'#b7a18d','Natural Titanium':'#aaa49a','White Titanium':'#e2e1dc','Black Titanium':'#4c4b49','Ultramarine':'#3855a2','Teal':'#5e9994','Pink':'#e8a7b7','Blue Titanium':'#6f8296','Yellow':'#e7d16c','Green':'#7b9a75','Blue':'#6596c7','Deep Purple':'#57416f','Gold':'#c6a56e','Purple':'#9a88c2','Alpine Green':'#6f806d','Graphite':'#5d6063','Sierra Blue':'#9aafc3','Pacific Blue':'#53728b','Midnight Green':'#53645b','Coral':'#e88f79','Rose Gold':'#cfa6a3','Product Red':'#c52c3c'};
 var storageOptions=(storageMap[model]||[]).slice();
 group.forEach(function(x){if(x.storage&&storageOptions.indexOf(x.storage)===-1)storageOptions.push(x.storage);});
 var hasUnknownStorage=group.some(function(x){return !x.storage;});
 if(hasUnknownStorage)storageOptions.push('Confirm storage');
 if(!storageOptions.length)storageOptions=['Confirm storage'];
 var requestedStorage=params.get('storage');
 var selectedStorage=requestedStorage&&storageOptions.indexOf(requestedStorage)!==-1?requestedStorage:(current.storage|| (hasUnknownStorage?'Confirm storage':storageOptions[0]));
 if(storageOptions.indexOf(selectedStorage)===-1)selectedStorage=storageOptions[0];
 var selectedProducts=group.filter(function(x){return selectedStorage==='Confirm storage'?!x.storage:x.storage===selectedStorage;});
 var availableConditions=selectedProducts.reduce(function(all,x){(x.variants||[]).forEach(function(v){if(all.indexOf(v.condition)===-1)all.push(v.condition);});return all;},[]);
 var requestedCondition=params.get('condition');
 var selectedCondition=requestedCondition&&availableConditions.indexOf(requestedCondition)!==-1?requestedCondition:(availableConditions.indexOf('new')!==-1?'new':(availableConditions[0]||'uk-used'));
 var colours=colourMap[model]||['Black','White','Silver'];
 var selectedColour=colours[0];
 var specs=current.specs||group.map(function(x){return x.specs;}).filter(Boolean)[0]||'Apple iPhone';
 var description=current.description||('Explore '+model+' in Uganda. Choose Brand New or UK Used condition, storage capacity and colour. Confirm the exact handset, price and availability with Apple Store Uganda in Kampala before payment.');
 function findSelection(){
  var product=group.find(function(x){
   var storageMatches=selectedStorage==='Confirm storage'?!x.storage:x.storage===selectedStorage;
   return storageMatches&&(x.variants||[]).some(function(v){return v.condition===selectedCondition;});
  });
  var variant=product&&(product.variants||[]).find(function(v){return v.condition===selectedCondition;});
  return {product:product||null,variant:variant||null};
 }
 function message(action){
  var selection=findSelection();
  var accessories=[].slice.call(root.querySelectorAll('.iphone-addon input:checked')).map(function(el){return el.value;});
  return 'Hello Apple Store Uganda, I would like to '+action+' '+model+'.\nCondition: '+label(selectedCondition)+'.\nStorage: '+selectedStorage+'.\nColour: '+selectedColour+'.\nOptional accessories: '+(accessories.length?accessories.join(', '):'None selected')+'.\nGuide price: '+(selection.variant?money(selection.variant.price):'Price on request')+'.\nPlease confirm the exact unit, final selling price, stock and delivery/collection options before payment.';
 }
 var canonical=productUrl(primary);
 var detailImage=group.reduce(function(found,p){return found||(p.images&&p.images[0]);},null)||iphoneArtPath(model);
  var groupImages=[];group.forEach(function(product){imageUrls(product.images).forEach(function(u){if(groupImages.indexOf(u)===-1)groupImages.push(u);});});
 root.innerHTML=
 '<div class="detail-layout">'+
  '<div class="detail-image"><img class="detail-product-photo" src="'+esc(detailImage)+'" alt="'+esc(model)+' product illustration" width="800" height="800" decoding="async"></div>'+
  '<div><p class="detail-kicker">Apple iPhone · Apple Store Uganda · Kampala, Uganda</p>'+
   '<h1 class="detail-title">Buy '+esc(model)+' in Uganda</h1>'+
   '<p class="detail-muted">'+esc(description)+'</p>'+
   '<div class="iphone-config" aria-label="Choose your iPhone configuration">'+
    '<h2>Choose your configuration</h2>'+
    '<div class="iphone-config-grid">'+
     '<label class="iphone-field"><span>Condition</span><select id="iphoneCondition" class="iphone-select"><option value="new">Brand New</option><option value="uk-used">UK Used</option></select></label>'+
     '<label class="iphone-field"><span>Storage</span><select id="iphoneStorage" class="iphone-select">'+storageOptions.map(function(s){return '<option value="'+esc(s)+'">'+esc(s)+'</option>';}).join('')+'</select></label>'+
    '</div>'+
    '<div class="iphone-field"><span>Colour</span><div class="iphone-colours">'+colours.map(function(c){return '<button type="button" class="iphone-colour-choice" data-colour="'+esc(c)+'" aria-pressed="'+(c===selectedColour?'true':'false')+'"><span class="iphone-swatch" style="--swatch:'+(colourHex[c]||'#b9bdc3')+'"></span><span>'+esc(c)+'</span></button>';}).join('')+'</div></div>'+
    '<div class="iphone-selected-price" id="iphoneSelectedPrice" aria-live="polite"></div>'+
    '<p class="iphone-guide-note">Indicative Uganda market-guide price only. Exact stock, storage, colour and Apple Store Uganda selling price are confirmed with the store before payment.</p>'+
   '</div>'+
   '<div class="detail-actions">'+
    '<a class="btn-dark" id="iphoneBuyNow" href="#" target="_blank" rel="noopener" data-wa="product" data-product="'+esc(primary.id)+'">Buy</a>'+
    '<a class="btn-ghost" id="iphoneWhatsApp" href="#" target="_blank" rel="noopener" data-wa="product" data-product="'+esc(primary.id)+'">WhatsApp</a>'+
    '<a class="btn-ghost" href="tel:+256756922058">Call</a>'+
   '</div>'+
   '<div class="detail-contact"><a href="tel:+256756922058">0756 922 058</a><span>Nationwide Uganda enquiries · Kampala collection</span></div>'+
  '</div>'+
 '</div>'+
 '<section class="detail-sections">'+
  '<div class="detail-panel iphone-accessory-panel"><h2>Optional accessories</h2><p>Choose useful extras to include in your enquiry. Accessory price and compatibility are confirmed with the store.</p>'+
   '<div class="iphone-addons" id="iphoneAccessoryOptions"><p>Loading compatible accessories and Uganda guide prices…</p></div>'+
   '<p class="iphone-guide-note">Prices are Uganda market references, not confirmed store quotes. Compatibility and availability are checked before ordering. <a href="/apple-accessories-uganda.html">Browse all accessories</a>.</p>'+
  '</div>'+
  '<div class="detail-panel"><h2>'+esc(model)+' specifications</h2><p>'+esc(specs)+'</p><p>Available configurations vary by generation. The storage choices above are model-supported options; a displayed guide price appears only where a matching catalogue listing exists.</p><p><a href="/iphones-uganda.html">Browse all iPhones in Uganda</a> · <a href="/brand-new-iphones-uganda.html">Brand new iPhones</a> · <a href="/uk-used-iphones-uganda.html">UK used iPhones</a></p></div>'+
  '<div class="detail-panel"><h2>Buying '+esc(model)+' in Kampala and Uganda</h2><p>Ask Apple Store Uganda to confirm the exact storage, colour, condition, stock and final price. Nationwide delivery and Kampala collection options are confirmed before an order is accepted.</p><p>For UK-used iPhones, ask to check battery health, Activation Lock, network lock, screen, cameras, buttons, charging and any replaced parts on the actual handset.</p></div>'+
  '<div class="detail-panel"><h2>Frequently asked questions</h2><h3>Can I choose Brand New or UK Used?</h3><p>Yes. Select the condition above. If a specific condition is not listed at a confirmed price, ask the store for availability.</p><h3>Can I choose storage and colour?</h3><p>Yes. Select your preferred storage and colour. The store will confirm the exact available unit before payment.</p><h3>Can I add accessories?</h3><p>Yes. Select optional accessories above and they will be included in your WhatsApp order enquiry.</p></div>'+
 '</section>';
 var conditionSelect=document.getElementById('iphoneCondition');
 var storageSelect=document.getElementById('iphoneStorage');
 conditionSelect.value=selectedCondition;
 storageSelect.value=selectedStorage;
 function syncVariantUrl(){
  var nextParams=new URLSearchParams(window.location.search);
  nextParams.delete('id');
  if(selectedStorage!=='Confirm storage')nextParams.set('storage',selectedStorage);else nextParams.delete('storage');
  nextParams.set('condition',selectedCondition);
  var nextUrl=location.pathname+'?'+nextParams.toString()+location.hash;
  if(location.pathname+location.search+location.hash!==nextUrl&&history&&history.replaceState)history.replaceState(null,'',nextUrl);
 }
 function update(){
  syncVariantUrl();
  var selection=findSelection();
  var price=selection.variant&&typeof selection.variant.price==='number'&&selection.variant.price>0?money(selection.variant.price):'Price on request';
  var status=selection.variant?stock(selection.variant.stock):'Confirm this configuration with the store';
  document.getElementById('iphoneSelectedPrice').innerHTML='<strong>'+esc(label(selectedCondition))+' · '+esc(selectedStorage)+'</strong><span>'+esc(price)+'</span><small>'+esc(status)+'</small>';
  var buy=document.getElementById('iphoneBuyNow');
  var ask=document.getElementById('iphoneWhatsApp');
  buy.href=waLink(message('place an order for'));
  ask.href=waLink(message('ask about'));
  buy.setAttribute('aria-label','Place an order enquiry for '+model+' '+selectedStorage+' '+label(selectedCondition));
 }
 conditionSelect.addEventListener('change',function(){selectedCondition=conditionSelect.value;update();});
 storageSelect.addEventListener('change',function(){selectedStorage=storageSelect.value;var available=group.filter(function(x){return selectedStorage==='Confirm storage'?!x.storage:x.storage===selectedStorage;}).reduce(function(all,x){(x.variants||[]).forEach(function(v){if(all.indexOf(v.condition)===-1)all.push(v.condition);});return all;},[]);if(available.indexOf(selectedCondition)===-1)selectedCondition=available.indexOf('new')!==-1?'new':(available[0]||'uk-used');conditionSelect.value=selectedCondition;update();});
 root.querySelectorAll('.iphone-colour-choice').forEach(function(btn){btn.addEventListener('click',function(){selectedColour=btn.getAttribute('data-colour');root.querySelectorAll('.iphone-colour-choice').forEach(function(other){other.setAttribute('aria-pressed',other===btn?'true':'false');});update();});});
 loadAccessoryOptions('iphoneAccessoryOptions','iphone',update);
 update();
 document.title=model+' Price in Uganda | Brand New & UK Used | Apple Store Uganda';
 var desc=model+' price in Uganda. Compare Brand New and UK Used condition, storage and colours. Add optional accessories and order from Apple Store Uganda in Kampala. Confirm current price and availability on WhatsApp or call 0756 922 058.';
 var meta=document.querySelector('meta[name="description"]');if(meta)meta.content=desc;
 setCanonical(canonical);
 setMeta('meta[property="og:title"]','content',document.title);
 setMeta('meta[property="og:description"]','content',desc);
 setMeta('meta[property="og:url"]','content',canonical);
 setMeta('meta[name="twitter:title"]','content',document.title);
 setMeta('meta[name="twitter:description"]','content',desc);
 var variants=[];
 group.forEach(function(product){
  (product.variants||[]).forEach(function(v){
   var hasOffer=v.price_confirmed===true&&typeof v.price==='number'&&isFinite(v.price)&&v.price>0;
   if(!hasOffer)return;
   var variantImages=imageUrls(product.images);
   var variant={'@type':'Product','name':product.name+(product.storage?' '+product.storage:''),'sku':product.id+'-'+v.condition,'brand':{'@type':'Brand','name':'Apple'},'description':product.description||product.specs||description};
   if(variantImages.length)variant.image=variantImages;
   if(product.storage)variant.size=product.storage;
   variant.additionalProperty=[{'@type':'PropertyValue','name':'Condition','value':label(v.condition)}];
   variant.offers={'@type':'Offer','price':v.price,'priceCurrency':'UGX','url':canonical,'itemCondition':'https://schema.org/'+(v.condition==='new'?'NewCondition':'UsedCondition'),'seller':{'@type':'Organization','name':'Apple Store Uganda'},'hasMerchantReturnPolicy':{'@type':'MerchantReturnPolicy','applicableCountry':'UG','merchantReturnLink':'https://appleuganda.store/terms.html'}};
   variants.push(variant);
  });
 });
 // Keep breadcrumbs for every page. Emit ProductGroup only when at least one
 // variant has a genuine, owner-confirmed selling price.
 var graph=[
  {'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Home','item':'https://appleuganda.store/'},{'@type':'ListItem','position':2,'name':'iPhones in Uganda','item':'https://appleuganda.store/iphones-uganda.html'},{'@type':'ListItem','position':3,'name':model+' price in Uganda','item':canonical}]}
 ];
 if(variants.length){
  // Declare only dimensions that are actually present on every variant.
  // Older models such as iPhone 13 have no catalogue storage-size field.
  var variesBy=['https://schema.org/itemCondition'];
  if(variants.length&&variants.every(function(variant){return typeof variant.size==='string'&&variant.size.trim();}))variesBy.unshift('https://schema.org/size');
  var productGroup={'@context':'https://schema.org','@type':'ProductGroup','@id':canonical+'#product-group','url':canonical,'name':model,'description':desc,'productGroupID':model.toLowerCase().replace(/[^a-z0-9]+/g,'-'),'brand':{'@type':'Brand','name':'Apple'},'variesBy':variesBy,'hasVariant':variants};
  if(groupImages.length)productGroup.image=groupImages;
  graph.unshift(productGroup);
 }
 var script=document.getElementById('product-detail-jsonld')||document.getElementById('product-detail-bootstrap-jsonld')||document.querySelector('script[type="application/ld+json"]');if(!script){script=document.createElement('script');script.type='application/ld+json';}script.id='product-detail-jsonld';script.textContent=JSON.stringify(graph);document.head.appendChild(script);
}
if(p.category==='iphone'){renderIphone(p);return;}
var name=p.name+(p.storage&&p.name.indexOf(p.storage)===-1?' '+p.storage:'');
var variants=Array.isArray(p.variants)?p.variants:[];
var conditions=variants.map(function(v){return label(v.condition);}).join(' / ');
var description=p.description||('This listing is for '+name+'. The specifications below are taken from the current Apple Store Uganda catalogue record. Exact stock, colour, condition and included accessories are confirmed with the store before payment.');
var waText='Hello Apple Store Uganda, I would like details about '+name+'. Please confirm availability, colour, condition, warranty and final price.';
var wa=waLink(waText);
var email=cfg.email||'';
var specs=[['Brand',p.brand||'Apple'],['Model',p.model||p.name],['Category',category(p.category)],['Storage',p.storage||'Not specified in this listing'],['RAM',p.ram||'Not specified in this listing'],['Condition options',conditions||'Confirm with the store'],['Product ID / SKU',p.id],['Swap option',p.swap_option?'Enquiries accepted; value after inspection':'Confirm with the store']];
var otherOptions=products.filter(function(x){return x.id!==p.id&&x.category===p.category&&x.model===p.model;});
var optionsHtml=otherOptions.length?'<div class="detail-panel"><h2>Other configurations & conditions</h2><div class="detail-contact">'+otherOptions.map(function(x){var text=(x.storage||'Other configuration')+(x.ram?' · '+x.ram:'');return '<a href="'+esc(x.seoUrl||('/item.html?id='+encodeURIComponent(x.id)))+'">'+esc(text)+'</a>';}).join(' · ')+'</div></div>':'';
if(p.tag)specs.push(['Model / range',p.tag]);
var priceHtml=variants.map(function(v){return '<div class="detail-price"><span><strong>'+esc(label(v.condition))+'</strong><br><small class="detail-muted">'+esc(stock(v.stock))+'</small></span><strong>'+esc(money(v.price))+'</strong></div>';}).join('');
var productImages=imageUrls(p.images);var detailPhoto=productImages[0]||'';
 root.innerHTML='<div class="detail-layout"><div class="detail-image">'+(detailPhoto?'<img class="detail-product-photo" src="'+esc(detailPhoto)+'" alt="'+esc(name)+' product photo" width="800" height="800" decoding="async">':fallbackArtwork(p.category,name))+'</div><div><p class="detail-kicker">'+esc(category(p.category))+' · Apple Store Uganda</p><h1 class="detail-title">'+esc(name)+'</h1><p class="detail-muted">'+esc(p.tag||'Product details')+'</p><p>'+esc(description)+'</p><div class="detail-price-list">'+(priceHtml||'<p>Ask us for the current price.</p>')+'</div><div class="detail-actions"><a class="btn-dark" id="genericBuy" href="'+esc(waLink('Hello Apple Store Uganda, I would like to BUY '+name+'. Please confirm the final price and availability.'))+'" target="_blank" rel="noopener" data-wa="product" data-product="'+esc(p.id)+'">Buy</a><a class="btn-ghost" id="genericWhatsApp" href="'+esc(wa)+'" target="_blank" rel="noopener" data-wa="product" data-product="'+esc(p.id)+'">WhatsApp</a><a class="btn-ghost" href="tel:+256756922058">Call</a></div><div class="detail-contact"><a href="tel:+256756922058">0756 922 058</a><span>Nationwide enquiries · Kampala collection</span></div></div></div><section class="detail-sections"><div class="detail-panel"><h2>Accessories for '+esc(name)+'</h2><p>Select compatible extras to include in your enquiry. Listed prices are Uganda market references.</p><div id="genericAccessoryOptions" class="iphone-addons"><p>Loading compatible accessories…</p></div><p><a href="/apple-accessories-uganda.html">Browse the full accessories catalogue</a></p></div><div class="detail-panel"><h2>Specifications & metadata</h2><div class="detail-specs">'+specs.map(function(s){return '<div class="detail-spec"><small>'+esc(s[0])+'</small><strong>'+esc(s[1])+'</strong></div>';}).join('')+'</div>'+(p.specs?'<h3>Key specifications</h3><p>'+esc(p.specs)+'</p>':'')+'</div><div class="detail-panel"><h2>Before you buy</h2><p>Confirm the exact model, storage, colour, condition, stock status and what is included with this particular unit before paying.</p><p>Warranty cover differs between products, conditions and repairs. Ask how long it lasts, what it covers and excludes, and have the agreed terms recorded with your receipt.</p></div><div class="detail-panel"><h2>Delivery & payment</h2><p>Delivery availability, fee and timing depend on your location and are confirmed before you agree. Shop collection is also available in Kampala.</p><p>This website does not take payments. Do not send money until the store has confirmed availability, the final price and the payment arrangement.</p></div></section>';
document.title=name+' | Specifications & Price | Apple Store Uganda';
var desc=document.querySelector('meta[name="description"]');if(desc)desc.content=name+' details, specifications, condition and listed prices in Kampala, Uganda. Confirm availability with Apple Store Uganda.';
var canonical=setCanonical(productUrl(p));
setMeta('meta[property="og:title"]','content',name+' | Apple Store Uganda');setMeta('meta[property="og:description"]','content',name+' specifications, condition and price details in Kampala. Confirm availability with Apple Store Uganda.');setMeta('meta[property="og:url"]','content',canonical);
setMeta('meta[name="twitter:title"]','content',name+' | Apple Store Uganda');setMeta('meta[name="twitter:description"]','content',name+' specifications, condition and price details in Kampala.');
var footerEmail=document.getElementById('footerEmail');if(footerEmail&&email)footerEmail.innerHTML=' · <a href="mailto:'+esc(email)+'">'+esc(email)+'</a>';
var confirmed=variants.filter(function(v){return v.price_confirmed===true&&typeof v.price==='number'&&isFinite(v.price)&&v.price>0;});
var graph=[{'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Home','item':'https://appleuganda.store/'},{'@type':'ListItem','position':2,'name':'Products','item':'https://appleuganda.store/#catalog'},{'@type':'ListItem','position':3,'name':name,'item':canonical}]}];
// Do not emit Product markup until a genuine, owner-confirmed offer exists.
if(confirmed.length){
 var schema={'@context':'https://schema.org','@type':'Product','@id':canonical+'#product','url':canonical,'name':name,'brand':{'@type':'Brand','name':p.brand||'Apple'},'description':description,'sku':p.id,'category':category(p.category)};
 schema.offers=confirmed.map(function(v){var offer={'@type':'Offer','url':canonical,'price':v.price,'priceCurrency':'UGX','itemCondition':'https://schema.org/'+(v.condition==='new'?'NewCondition':'UsedCondition'),'seller':{'@type':'Organization','name':'Apple Store Uganda'},'hasMerchantReturnPolicy':{'@type':'MerchantReturnPolicy','applicableCountry':'UG','merchantReturnLink':'https://appleuganda.store/terms.html'}};var av={in_stock:'InStock',out_of_stock:'OutOfStock',on_request:'BackOrder'}[v.stock];if(av)offer.availability='https://schema.org/'+av;return offer;});
 if(productImages.length)schema.image=productImages;
 graph.unshift(schema);
}
var genericBuy=document.getElementById('genericBuy');
var genericWhatsApp=document.getElementById('genericWhatsApp');
function updateGenericAccessoryLinks(){
 var chosen=selectedAccessoryText(root);
 var suffix=chosen.length?'\nOptional accessories: '+chosen.join(', '):'';
 genericBuy.href=waLink('Hello Apple Store Uganda, I would like to BUY '+name+'.'+suffix+' Please confirm the final price, compatibility and availability.');
 genericWhatsApp.href=waLink(waText+suffix);
}
loadAccessoryOptions('genericAccessoryOptions',p.category,updateGenericAccessoryLinks);
var script=document.getElementById('product-detail-jsonld')||document.getElementById('product-detail-bootstrap-jsonld');if(!script){script=document.createElement('script');script.type='application/ld+json';}script.id='product-detail-jsonld';script.textContent=JSON.stringify(graph);document.head.appendChild(script);
})();