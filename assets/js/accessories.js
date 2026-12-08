(function(){
'use strict';
var root=document.getElementById('accessoryResults');
var cfg=window.ASU_CONFIG||{};
var items=[];
var active='All';
var query='';
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function money(v){return 'UGX '+Number(v||0).toLocaleString('en-US');}
function wa(item){var msg='Hello Apple Store Uganda, I am interested in '+item.name+'. Please confirm that it is genuine/original Apple stock, the exact model/compatibility, current price and availability.';return 'https://wa.me/'+(cfg.whatsapp||'256756922058')+'?text='+encodeURIComponent(msg);}
function render(){
 var shown=items.filter(function(x){var hay=(x.name+' '+x.category+' '+x.detail).toLowerCase();return (active==='All'||x.category===active)&&hay.indexOf(query)>=0;});
 var count=document.getElementById('accessoryCount');
 if(count)count.textContent=shown.length+' matching accessories';
 root.innerHTML=shown.map(function(x){return '<article class="accessory-card"><div class="accessory-card-top"><span class="accessory-category">'+esc(x.category)+'</span><span class="accessory-mark" aria-hidden="true">APPLE</span></div><h2>'+esc(x.name)+'</h2><p>'+esc(x.detail)+'</p><div class="accessory-card-bottom"><strong>'+money(x.price)+'</strong><a href="'+esc(wa(x))+'" target="_blank" rel="noopener">Check availability <span aria-hidden="true">→</span></a></div><small class="accessory-reference">Uganda online listing reference · <a href="'+esc(x.source)+'" target="_blank" rel="noopener">Source listing</a></small></article>';}).join('')||'<p class="repair-no-results">No accessories match that search. Try another name or category.</p>';
}
fetch('/data/accessories.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('Accessory list unavailable');return r.json();}).then(function(data){
 items=data.items||[];
 var cats=['All'].concat(Array.from(new Set(items.map(function(x){return x.category;}))).sort());
 var filters=document.getElementById('accessoryFilters');
 filters.innerHTML=cats.map(function(c){return '<button type="button" data-category="'+esc(c)+'" class="'+(c==='All'?'active':'')+'">'+esc(c)+'</button>';}).join('');
 filters.addEventListener('click',function(e){var b=e.target.closest('button[data-category]');if(!b)return;active=b.dataset.category;filters.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});render();});
 var search=document.getElementById('accessorySearch');
 search.addEventListener('input',function(){query=search.value.trim().toLowerCase();render();});
 var note=document.getElementById('priceBasis');if(note)note.textContent=data.price_basis+' Checked '+data.checked_on+'.';
 render();
}).catch(function(){root.innerHTML='<p class="repair-no-results">The accessory list could not be loaded. Please contact us on WhatsApp for availability and prices.</p>';});
})();