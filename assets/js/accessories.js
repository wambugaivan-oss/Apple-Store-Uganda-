(function(){
'use strict';
var root=document.getElementById('accessoryResults');
var cfg=window.ASU_CONFIG||{};
var items=[];
var active='All';
var query='';
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function money(v){return typeof v==='number'&&isFinite(v)&&v>0?'UGX '+Math.round(v).toLocaleString('en-US'):'Price on request';}
function link(item,action){
 var msg=action==='buy'
  ?'Hello Apple Store Uganda, I would like to BUY '+item.name+'. Please confirm the exact model/compatibility, current price, availability and delivery or collection options.'
  :'Hello Apple Store Uganda, I have a question about '+item.name+'. Please confirm compatibility, original or third-party status, current price and availability.';
 return 'https://wa.me/'+(cfg.whatsapp||'256756922058')+'?text='+encodeURIComponent(msg);
}
function render(){
 var shown=items.filter(function(x){var hay=(x.name+' '+x.category+' '+x.detail).toLowerCase();return (active==='All'||x.category===active)&&hay.indexOf(query)>=0;});
 var count=document.getElementById('accessoryCount');
 if(count)count.textContent=shown.length+' matching accessories';
 root.innerHTML=shown.map(function(x){
  return '<article class="accessory-card">'+
   '<div class="accessory-card-top"><span class="accessory-category">'+esc(x.category)+'</span><span class="accessory-mark" aria-hidden="true">ACCESSORY</span></div>'+
   '<h2>'+esc(x.name)+'</h2><p>'+esc(x.detail)+'</p>'+
   (x.seoUrl?'<p><a class="accessory-detail-link" href="'+esc(x.seoUrl)+'">View product details</a></p>':'')+
   '<div class="accessory-card-price"><strong>'+money(x.price)+'</strong><small>Highest credible local listing found</small></div>'+
   '<div class="accessory-card-actions">'+
    '<a class="accessory-buy" href="'+esc(link(x,'buy'))+'" target="_blank" rel="noopener">Buy</a>'+
    '<a class="accessory-whatsapp" href="'+esc(link(x,'ask'))+'" target="_blank" rel="noopener">WhatsApp</a>'+
    '<a class="accessory-call" href="tel:+256756922058">Call</a>'+
   '</div>'+
   '<small class="accessory-reference">Uganda online listing reference · <a href="'+esc(x.source)+'" target="_blank" rel="noopener">View source</a></small>'+
  '</article>';
 }).join('')||'<p class="repair-no-results">No accessories match that search. Try another name or category.</p>';
}
function loadData(data){
 items=Array.isArray(data.items)?data.items:[];
 var cats=['All'].concat(Array.from(new Set(items.map(function(x){return x.category;}))).sort());
 var filters=document.getElementById('accessoryFilters');
 if(filters){
  filters.innerHTML=cats.map(function(c){return '<button type="button" data-category="'+esc(c)+'" class="'+(c==='All'?'active':'')+'">'+esc(c)+'</button>';}).join('');
  filters.addEventListener('click',function(e){var b=e.target.closest('button[data-category]');if(!b)return;active=b.dataset.category;filters.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});render();});
 }
 var search=document.getElementById('accessorySearch');
 if(search)search.addEventListener('input',function(){query=search.value.trim().toLowerCase();render();});
 var note=document.getElementById('priceBasis');if(note)note.textContent=(data.price_basis||'Prices are guide references from Uganda retail listings.')+' Checked '+(data.checked_on||'')+'.';
 render();
}
if(root){
 if(window.ASU_ACCESSORIES&&Array.isArray(window.ASU_ACCESSORIES.items)){
  loadData(window.ASU_ACCESSORIES);
 }else{
  fetch('/data/accessories.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('Accessory list unavailable');return r.json();}).then(loadData).catch(function(){
   root.innerHTML='<p class="repair-no-results">The accessory list could not be loaded. Please contact us on WhatsApp for availability and prices.</p>';
  });
 }
}
})();