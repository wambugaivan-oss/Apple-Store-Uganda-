(function(){
'use strict';
var products=window.ASU_PRODUCTS||[];
var repair=window.ASU_REPAIR_FULL||{};
var mode='buy',query='',category='all';
var input=document.getElementById('finderSearch'),results=document.getElementById('finderResults'),count=document.getElementById('finderCount');
var categories=[['all','All'],['iphone','iPhone'],['mac','Mac'],['ipad','iPad'],['watch','Apple Watch'],['airpods','AirPods'],['accessory','Accessories']];
var services=[['Screen replacement','screen'],['Battery replacement','battery'],['Charging port repair','charging'],['Back glass replacement','back'],['Rear camera replacement','camera'],['Water damage assessment','water'],['Software assessment','software'],['Data recovery assessment','data']];
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function money(v){return typeof v==='number'&&v>0?'UGX '+v.toLocaleString('en-US'):'Price on request';}
function wa(msg){return 'https://wa.me/256756922058?text='+encodeURIComponent(msg);}
function repairGroup(p){
 var n=(p.model||p.name||'').toLowerCase();
 if(p.category==='iphone'){if(/se\s*\(2nd gen\)/i.test(n))return 'iPhone SE 2020';if(/se\s*\(3rd gen\)/i.test(n))return 'iPhone SE 2022';return p.model||p.name;}
 if(p.category==='mac'){
  if(/macbook air/.test(n))return 'MacBook Air (M-series)';
  if(/macbook pro.*13/.test(n))return 'MacBook Pro 13"';
  if(/macbook pro/.test(n))return 'MacBook Pro 14"/16"';
  return '';
 }
 if(p.category==='ipad'){
  if(/ipad pro/.test(n))return 'iPad Pro';
  if(/ipad air/.test(n))return 'iPad Air';
  if(/ipad mini/.test(n))return '';
  return 'iPad (9th/10th Gen)';
 }
 if(p.category==='watch')return /ultra/.test(n)?'Apple Watch Ultra':/se/.test(n)?'Apple Watch SE':'Apple Watch Series (Standard)';
 if(p.category==='airpods'){
  if(/airpods max/.test(n))return '';
  return /pro/.test(n)?'AirPods Pro':'AirPods (2nd/3rd Gen)';
 }
 return '';
}
function serviceOptions(p){
 if(p.category==='airpods')return [['Charging case replacement','case'],['Single earbud replacement','earbud']];
 if(p.category==='watch')return [['Screen / display replacement','screen'],['Battery replacement','battery'],['Back housing / case','watchcase'],['Button / crown flex cable','watchbutton']];
 if(p.category==='mac'||p.category==='ipad')return [['Screen replacement','screen'],['Battery replacement','battery'],['Charging port repair','charging'],['Water damage assessment','water'],['Software assessment','software'],['Data recovery assessment','data']];
 return services;
}
function repairDetailUrl(model,part){
 var urls=window.ASU_REPAIR_DETAIL_URLS||{};
 return urls[model+'|'+part]||('/repair-detail.html?model='+encodeURIComponent(model)+'&part='+encodeURIComponent(part));
}
function repairHref(p,service){
 if(service==='water'||service==='software'||service==='data')return '/repair-service.html?service='+service;
 var group=repairGroup(p);
 var part='';
 if(service==='camera')part='Rear camera replacement';
 else if(service==='case')part='Charging Case';
 else if(service==='earbud')part='Single Earbud (Left or Right)';
 else if(service==='watchcase')part='Back Housing / Case';
 else if(service==='watchbutton')part='Button / Crown Flex Cable';
 else {var selected=services.find(function(x){return x[1]===service;});part=selected?selected[0]:'';}
 if(group && p.category==='iphone')return repairDetailUrl(group,part);
 if(group){
   var family=repair.other&&repair.other.find(function(x){return x.name===group;});
   if(family){
     var key=service==='watchcase'?'back':service==='watchbutton'?'button':service==='case'?'case':service==='earbud'?'earbud':service;
     var match=family.parts.find(function(x){var label=x[0].toLowerCase();return service==='screen'?label.indexOf('screen')===0:service==='battery'?label.indexOf('battery')===0:service==='charging'?label.indexOf('charging')===0:service==='watchcase'?label.indexOf('back housing')===0:service==='watchbutton'?label.indexOf('button')===0:service==='case'?label.indexOf('charging case')===0:service==='earbud'?label.indexOf('single earbud')===0:false;});
     if(match)return repairDetailUrl(group,match[0]);
   }
 }
 return '/repair-service.html?service='+service;
}
function priceSummary(p){
 var prices=(p.variants||[]).map(function(v){return v.price;}).filter(function(v){return typeof v==='number'&&v>0;});
 return prices.length?money(Math.min.apply(null,prices))+' listed':'Ask for price';
}
function filtered(){
 return products.filter(function(p){var hay=(p.name+' '+p.model+' '+(p.storage||'')+' '+(p.ram||'')).toLowerCase();return hay.indexOf(query)>=0&&(category==='all'||p.category===category);});
}
function render(){
 var found=filtered().slice(0,36);
 count.textContent=query?found.length+' matching catalogue entries'+(filtered().length>36?' · showing first 36':''):'Type a model or product name to search across the Apple catalogue.';
 if(!query){results.innerHTML='<div class="finder-empty"><h2>Search your Apple device</h2><p>Try “iPhone 18 Pro Max”, “MacBook Air M3”, “iPad Pro” or “AirPods Pro”.</p></div>';return;}
 if(!found.length){results.innerHTML='<div class="finder-empty"><h2>No exact match found</h2><p>Try a shorter model name, or contact us and we will help identify your device.</p><a class="btn-dark" href="'+wa('Hello Apple Store Uganda, please help me identify an Apple device. My search was: '+query)+'" target="_blank" rel="noopener">Ask on WhatsApp</a></div>';return;}
 results.innerHTML=found.map(function(p){
  var name=p.name+(p.storage?' · '+p.storage:'');
  if(mode==='buy')return '<article class="finder-card"><div><small>'+esc(p.category.toUpperCase())+'</small><h2>'+esc(name)+'</h2><p>'+esc(p.specs||'Apple device')+'</p><strong>'+esc(priceSummary(p))+'</strong></div><a class="finder-action" href="'+esc(p.seoUrl||('/item.html?id='+encodeURIComponent(p.id)))+'">View details →</a></article>';
  if(mode==='sell')return '<article class="finder-card"><div><small>SELL / TRADE IN</small><h2>'+esc(name)+'</h2><p>Request a valuation for your exact device. Final offer depends on condition, storage, battery health and inspection.</p></div><a class="finder-action" target="_blank" rel="noopener" href="'+wa('Hello Apple Store Uganda, I want to sell or trade in my '+name+'. Please tell me what photos and condition details you need for a valuation.')+'">Request valuation →</a></article>';
  var group=repairGroup(p);
  if(!group){
   var note=p.category==='accessory'?'Accessories are listed separately. Open the dedicated accessories directory for chargers, cables, cases and Apple-branded add-ons.':'A model-specific repair price table is not available for this device yet. Request an assessment and we will confirm compatibility and an estimate.';
   var target=p.category==='accessory'?'/apple-accessories-uganda.html':wa('Hello Apple Store Uganda, I need a repair estimate for '+name+'. Please advise on inspection, compatible parts and pricing.');
   var label=p.category==='accessory'?'Browse accessories →':'Request a repair estimate →';
   return '<article class="finder-card finder-repair"><div><small>REPAIR / SERVICE ENQUIRY</small><h2>'+esc(name)+'</h2><p>'+esc(note)+'</p></div><a class="finder-action" '+(p.category==='accessory'?'':'target="_blank" rel="noopener"')+' href="'+esc(target)+'">'+label+'</a></article>';
  }
  var links=serviceOptions(p).map(function(s){return '<a href="'+repairHref(p,s[1])+'">'+esc(s[0])+' <span>›</span></a>';}).join('');
  return '<article class="finder-card finder-repair"><div><small>REPAIR OPTIONS · '+esc(p.category.toUpperCase())+'</small><h2>'+esc(name)+'</h2><p>Choose the fault below. Listed prices are guide prices; diagnosis is required for uncertain faults.</p></div><div class="finder-repair-links">'+links+'</div></article>';
 }).join('');
}
document.getElementById('finderModes').addEventListener('click',function(e){var b=e.target.closest('button[data-mode]');if(!b)return;mode=b.dataset.mode;document.querySelectorAll('#finderModes button').forEach(function(x){x.classList.toggle('active',x===b);});document.getElementById('finderModeTitle').textContent=mode==='buy'?'Find a product to buy':mode==='sell'?'Find your device to sell':'Find a repair for your device';render();});
document.getElementById('finderCategories').addEventListener('click',function(e){var b=e.target.closest('button[data-cat]');if(!b)return;category=b.dataset.cat;document.querySelectorAll('#finderCategories button').forEach(function(x){x.classList.toggle('active',x===b);});render();});
input.addEventListener('input',function(){query=input.value.trim().toLowerCase();render();});
render();
})();