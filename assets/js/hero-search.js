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
 {title:'Apple Watch Repairs',url:'/apple-watch-repair-uganda.html',terms:'apple watch repair screen battery'},
 {title:'Sell Your Apple Device',url:'/sell-apple-device-uganda.html',terms:'sell buy trade in device'},
 {title:'Repair Services',url:'/repair-service.html',terms:'repair service screen battery software'},
 {title:'Swaps and Top-Ups',url:'/#swaps',terms:'swap trade top up upgrade'},
 {title:'Contact and Visit Apple Store Uganda',url:'/#contact',terms:'contact location address kampala william street'}
];
var aliases={
 'iphne':'iphone','iphon':'iphone','iphnoe':'iphone','ipone':'iphone','ifone':'iphone',
 'aple':'apple','apl':'apple','samung':'samsung','samsng':'samsung','samsun':'samsung',
 'macbok':'macbook','mackbook':'macbook','macbookk':'macbook',
 'ipda':'ipad','airpod':'airpods','airpodz':'airpods',
 'prm':'pro','pr':'pro','maxx':'max','promax':'pro',
 'chargng':'charging','chargre':'charger','battr':'battery'
};
function norm(v){
 return String(v||'').toLowerCase().replace(/(\d+)\s+(gb|tb)\b/g,'$1$2')
  .replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean)
  .map(function(w){return aliases[w]||w;});
}
function distance(a,b){
 if(Math.abs(a.length-b.length)>2)return 99;
 var prev=[],next=[],i,j;
 for(j=0;j<=b.length;j++)prev[j]=j;
 for(i=1;i<=a.length;i++){
  next[0]=i;
  for(j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));
  var tmp=prev;prev=next;next=tmp;
 }
 return prev[b.length];
}
function tokenScore(q,words){
 var best=0;
 words.forEach(function(w){
  if(w===q)best=Math.max(best,12);
  else if(w.indexOf(q)===0)best=Math.max(best,8);
  else if(q.length>=4&&w.indexOf(q)>=0)best=Math.max(best,5);
  else if(q.length>=4){
   var d=distance(q,w),limit=q.length>=8?2:1;
   if(d<=limit)best=Math.max(best, d===1?4:2);
  }
 });
 return best;
}
function score(hay,q){
 var query=norm(q),words=norm(hay),total=0;
 if(!query.length)return 0;
 for(var i=0;i<query.length;i++){
  var s=tokenScore(query[i],words);
  if(!s)return 0;
  total+=s;
 }
 return total;
}
function esc(v){
 return String(v==null?'':v).replace(/[&<>"']/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
 });
}
function addResult(list,item,q){
 var n=score(item.search,q);
 if(n>0)list.push({score:n,title:item.title,desc:item.desc,url:item.url,type:item.type,id:item.id||''});
}
function collect(q){
 var found=[],seen=Object.create(null);
 products.forEach(function(p){
  var id=String(p.id||'');
  if(!id||seen['p:'+id])return;
  var title=(p.name||p.model||'Product')+(p.storage?' '+p.storage:'');
  addResult(found,{
   id:id,title:title,
   desc:[p.category,p.storage,p.tag,p.specs].filter(Boolean).join(' · '),
   url:p.seoUrl||('/item.html?id='+encodeURIComponent(id)),type:'Product',
   search:[p.name,p.model,p.brand,p.category,p.group,p.storage,p.ram,p.tag,p.specs,p.description].join(' ')
  },q);
  seen['p:'+id]=true;
 });
 accessories.forEach(function(a){
  var id=String(a.id||a.name||'');
  if(!id||seen['a:'+id])return;
  addResult(found,{
   id:id,title:a.name||'Apple accessory',
   desc:(a.category||'Accessory')+(a.price?' · UGX '+Number(a.price).toLocaleString('en-US'):''),
   url:'/apple-accessories-uganda.html',type:'Accessory',
   search:[a.name,a.category,a.detail,a.compatibility,a.brand].join(' ')
  },q);
  seen['a:'+id]=true;
 });
 pages.forEach(function(p){addResult(found,{title:p.title,desc:'Website page',url:p.url,type:'Page',search:p.title+' '+p.terms},q);});
 return found.sort(function(a,b){return b.score-a.score||a.title.localeCompare(b.title);});
}
function activate(){
 form.classList.add('is-active');
 var hero=form.closest('.hero-search-enabled');if(hero)hero.classList.add('search-active');
 document.body.classList.add('site-search-active');
}
function deactivate(){
 form.classList.remove('is-active');
 var hero=form.closest('.hero-search-enabled');if(hero)hero.classList.remove('search-active');
 document.body.classList.remove('site-search-active');
 panel.hidden=true;input.setAttribute('aria-expanded','false');
}
function show(){
 var q=input.value.trim();
 if(document.activeElement===input||q.length>=2)activate();
 if(q.length<2){
  if(document.activeElement===input){
   panel.hidden=false;input.setAttribute('aria-expanded','true');
   panel.innerHTML='<div class="hero-search-empty"><strong>Popular places to start</strong><div class="hero-search-quicklinks"><a href="/iphones-uganda.html">iPhones</a><a href="/macbooks-uganda.html">MacBooks</a><a href="/ipads-uganda.html">iPads</a><a href="/apple-accessories-uganda.html">Accessories</a><a href="/repair-service.html">Repairs</a><a href="/sell-apple-device-uganda.html">Sell your device</a></div></div>';
  }else{panel.hidden=true;input.setAttribute('aria-expanded','false');panel.innerHTML='';}
  return;
 }
 if(!ready){panel.hidden=false;input.setAttribute('aria-expanded','true');panel.innerHTML='<div class="hero-search-empty">Loading the store catalogue…</div>';return;}
 var results=collect(q);
 panel.hidden=false;input.setAttribute('aria-expanded','true');
 panel.innerHTML=results.length?results.map(function(r){
  return '<a class="hero-search-result" role="option" href="'+esc(r.url)+'"><strong>'+esc(r.title)+'</strong><small>'+esc(r.type+' · '+r.desc)+'</small></a>';
 }).join(''):'<div class="hero-search-empty">No matching product or page found. Try another spelling or a shorter model name.</div>';
}
function loadJson(url,fallback){
 return fetch(url,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error(url+' '+r.status);return r.json();}).catch(function(){return fallback;});
}
Promise.all([
 loadJson('/data/products.json',{products:window.ASU_PRODUCTS||[]}),
 loadJson('/data/accessories.json',{items:window.ASU_ACCESSORIES||[]})
]).then(function(data){
 products=Array.isArray(data[0].products)?data[0].products:(Array.isArray(data[0])?data[0]:[]);
 accessories=Array.isArray(data[1].items)?data[1].items:(Array.isArray(data[1])?data[1]:[]);
 ready=true;
 if(input.value.trim().length>=2)show();
});
input.addEventListener('input',show);
input.addEventListener('focus',function(){activate();show();});
form.addEventListener('submit',function(e){
 e.preventDefault();
 if(!input.value.trim()){input.focus();return;}
 if(!ready){show();return;}
 var results=collect(input.value);
 if(results.length===1){window.location.href=results[0].url;return;}
 show();
});
document.addEventListener('click',function(e){if(!form.contains(e.target))deactivate();});
input.addEventListener('keydown',function(e){if(e.key==='Escape'){deactivate();input.blur();}});
form.addEventListener('focusout',function(){window.setTimeout(function(){if(!form.contains(document.activeElement)&&!panel.contains(document.activeElement))deactivate();},0);});
})();