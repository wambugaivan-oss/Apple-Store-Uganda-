(function(){
'use strict';
var form=document.getElementById('heroSiteSearch');
var input=document.getElementById('heroSearchInput');
var panel=document.getElementById('heroSearchResults');
if(!form||!input||!panel)return;
var products=[],accessories=[],ready=false;
var pages=[
 {title:'iPhones in Uganda',url:'/iphones-uganda.html',terms:'iphone brand new uk used phones'},
 {title:'Brand New iPhones',url:'/brand-new-iphones-uganda.html',terms:'new iphone sealed'},
 {title:'UK Used iPhones',url:'/uk-used-iphones-uganda.html',terms:'uk used second hand preowned iphone'},
 {title:'MacBooks in Uganda',url:'/macbooks-uganda.html',terms:'macbook air pro laptop mac'},
 {title:'iPads in Uganda',url:'/ipads-uganda.html',terms:'ipad pro air mini tablet'},
 {title:'AirPods and Accessories',url:'/airpods-uganda.html',terms:'airpods headphones earbuds'},
 {title:'Apple Watch',url:'/apple-watch-uganda.html',terms:'watch ultra series smartwatch'},
 {title:'All Apple Accessories',url:'/apple-accessories-uganda.html',terms:'accessories charger cable case adapter'},
 {title:'iPhone Repairs in Kampala',url:'/iphone-repair-kampala.html',terms:'iphone repair screen battery camera charging'},
 {title:'MacBook Repairs in Uganda',url:'/macbook-repair-uganda.html',terms:'macbook repair screen battery keyboard'},
 {title:'iPad Repairs in Uganda',url:'/ipad-repair-uganda.html',terms:'ipad repair screen battery'},
 {title:'Sell Your Apple Device',url:'/sell-apple-device-uganda.html',terms:'sell buy trade in device'},
 {title:'Repair Services',url:'/repair-service.html',terms:'repair service screen battery software'},
 {title:'Swaps and Top-Ups',url:'/#swaps',terms:'swap trade top up upgrade'}
];
function norm(v){return String(v||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
function score(hay,q){var words=norm(q).split(' ').filter(Boolean),n=0;words.forEach(function(w){if(hay.indexOf(w)>=0)n+=hay.startsWith(w)?4:2;});return n;}
function esc(v){return String(v||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function addResult(list,item,q){var n=score(norm(item.search),q);if(n>0)list.push({score:n,title:item.title,desc:item.desc,url:item.url,type:item.type});}
function collect(q){
 var found=[];
 products.forEach(function(p){addResult(found,{title:p.name||p.model,desc:[p.category,p.storage,p.tag,p.specs].filter(Boolean).join(' · '),url:'/item.html?id='+encodeURIComponent(p.id),type:'Product',search:[p.name,p.model,p.brand,p.category,p.group,p.storage,p.ram,p.tag,p.specs,p.description].join(' ')},q);});
 accessories.forEach(function(a){addResult(found,{title:a.name,desc:(a.category||'Accessory')+' · UGX '+(Number(a.price)||0).toLocaleString('en-US'),url:'/apple-accessories-uganda.html',type:'Accessory',search:[a.name,a.category,a.detail].join(' ')},q);});
 pages.forEach(function(p){addResult(found,{title:p.title,desc:'Website page',url:p.url,type:'Page',search:p.title+' '+p.terms},q);});
 return found.sort(function(a,b){return b.score-a.score;}).slice(0,8);
}
function show(){
 var q=input.value.trim();
 if(q.length<2){panel.hidden=true;panel.innerHTML='';return;}
 if(!ready){panel.hidden=false;panel.innerHTML='<div class="hero-search-empty">Loading the store catalogue…</div>';return;}
 var results=collect(q);
 panel.hidden=false;
 panel.innerHTML=results.length?results.map(function(r){return '<a class="hero-search-result" role="option" href="'+esc(r.url)+'"><strong>'+esc(r.title)+'</strong><small>'+esc(r.type+' · '+r.desc)+'</small></a>';}).join(''):'<div class="hero-search-empty">No matches yet. Try a product name, model, accessory or repair.</div>';
}
Promise.all([
 fetch('/data/products.json').then(function(r){if(!r.ok)throw new Error('products');return r.json();}).catch(function(){return {products:[]};}),
 fetch('/data/accessories.json').then(function(r){if(!r.ok)throw new Error('accessories');return r.json();}).catch(function(){return {items:[]};})
]).then(function(data){products=Array.isArray(data[0].products)?data[0].products:[];accessories=Array.isArray(data[1].items)?data[1].items:[];ready=true;});
input.addEventListener('input',show);
input.addEventListener('focus',show);
form.addEventListener('submit',function(e){
 e.preventDefault();
 if(!input.value.trim()){input.focus();return;}
 if(!ready){show();return;}
 var results=collect(input.value);
 if(results.length===1){window.location.href=results[0].url;return;}
 show();
});
document.addEventListener('click',function(e){if(!form.contains(e.target))panel.hidden=true;});
input.addEventListener('keydown',function(e){if(e.key==='Escape'){panel.hidden=true;input.blur();}});
})();
