(function(){
'use strict';
var data=window.ASU_REPAIR_FULL||{};
var params=new URLSearchParams(location.search);
var key=params.get('service')||'screen';
var configs={
 screen:{title:'Screen replacement prices',crumb:'Screen replacement',intro:'Compare screen replacement prices across iPhone, iPad, MacBook and Apple Watch models. Search for your exact model, then open its repair detail page.',kind:'prices',match:['screen','display','digitizer','full assembly']},
 battery:{title:'Battery replacement prices',crumb:'Battery replacement',intro:'Find battery replacement prices by Apple device and model. Choose your model to see the repair details and contact us to book.',kind:'prices',match:['battery']},
 charging:{title:'Charging port repair prices',crumb:'Charging port repair',intro:'Search charging-port and charging-board repair prices by model. Confirm the exact port type and part availability before booking.',kind:'prices',match:['charging port','charging port board','usb-c','lightning']},
 camera:{title:'Camera repair prices',crumb:'Camera repair',intro:'Search front and rear camera repair prices by iPhone model. Select your model and the camera component you need checked.',kind:'prices',match:['camera','lens']},
 back:{title:'Back glass and housing prices',crumb:'Back glass replacement',intro:'Search back glass or rear housing repair prices by model. Some older models use a complete rear housing replacement.',kind:'prices',match:['back glass','back cover','back housing','rear case']},
 macbook:{title:'MacBook repair prices',crumb:'MacBook repair',intro:'Browse listed MacBook repair parts and prices. Search by MacBook family or component.',kind:'prices',match:[''],devices:['macbook']},
 software:{title:'Software repair assessment',crumb:'Software repair',intro:'Software faults can have different causes. Tell us your model, what appears on screen and how long the problem has been happening.',kind:'diagnostic'},
 unlock:{title:'Network and SIM unlock assessment',crumb:'Network and SIM unlock',intro:'Not every carrier-locked iPhone can be unlocked. Tell us the model, network shown in Settings and the country or carrier if known.',kind:'diagnostic'},
 water:{title:'Water damage assessment',crumb:'Water damage',intro:'Liquid damage can affect several components, and the full cost cannot be known from the model alone. Tell us what happened and when so we can advise on an inspection.',kind:'diagnostic'},
 data:{title:'Data recovery assessment',crumb:'Data recovery',intro:'Recovery depends on the device condition, storage and fault. Tell us which device, what data you need and what happened before access was lost.',kind:'diagnostic'}
};
var cfg=configs[key]||configs.screen;
function el(id){return document.getElementById(id);}
el('repairTitle').textContent=cfg.title;el('repairCrumb').textContent=cfg.crumb;el('repairIntro').textContent=cfg.intro;document.title=cfg.title+' | Apple Store Uganda';
if(cfg.kind==='diagnostic'){
 el('repairPricePanel').hidden=true;el('diagnosticPanel').hidden=false;el('diagnosticIntro').textContent=cfg.intro;
 el('diagnosticForm').addEventListener('submit',function(e){e.preventDefault();var f=new FormData(e.target);var msg='Hello Apple Store Uganda, I would like a '+cfg.crumb.toLowerCase()+' assessment. Device: '+f.get('model')+'. What happened: '+f.get('story')+'. When/how long: '+f.get('when')+'. Still powers on: '+f.get('power')+'. Please advise on inspection and an estimate.';location.href='https://wa.me/256756922058?text='+encodeURIComponent(msg);});
}else{
 var rows=[];
 function add(model,device,part,price,time,link){rows.push({model:model,device:device,part:part,price:price,time:time,link:link});}
 (data.iphones||[]).forEach(function(m){Object.keys(m.prices||{}).forEach(function(k){var labels={screen:'Screen replacement',battery:'Battery replacement',charging:'Charging port repair',back:'Back glass / housing',rearcam:'Rear camera',frontcam:'Front camera',earpiece:'Earpiece speaker',speaker:'Loudspeaker',faceid:'Face ID repair',power:'Power button',volume:'Volume button',sim:'SIM tray',vibration:'Vibration motor',board:'Logic board repair'};var label=labels[k]||k;var matches=cfg.match.some(function(x){return (label+' '+k).toLowerCase().indexOf(x)>=0;});if(cfg.devices&&cfg.devices.indexOf('iphone')<0)return;if(!matches)return;add(m.name,'iphone',label,m.prices[k],'', '/repair-detail.html?model='+encodeURIComponent(m.name)+'&part='+encodeURIComponent(label));});});
 (data.other||[]).forEach(function(o){(o.parts||[]).forEach(function(p){var label=p[0],matches=cfg.match.some(function(x){return label.toLowerCase().indexOf(x)>=0;});if(!matches)return;if(cfg.devices&&cfg.devices.indexOf(o.device)<0)return;add(o.name,o.device,label,p[1],p[2],'/repair-detail.html?model='+encodeURIComponent(o.name)+'&part='+encodeURIComponent(label));});});
 var active='all',search='';
 function render(){var shown=rows.filter(function(r){var q=(r.model+' '+r.part+' '+r.device).toLowerCase();return (active==='all'||r.device===active)&&q.indexOf(search)>=0;});el('repairCount').textContent=shown.length+' matching repair options';el('repairResults').innerHTML=shown.map(function(r){return '<a class="repair-price-result" href="'+r.link+'"><span><strong>'+r.model+'</strong><small>'+r.part+(r.time?' · '+r.time:'')+'</small></span><span class="repair-result-price">UGX '+Number(r.price).toLocaleString('en-US')+' <b>›</b></span></a>';}).join('')||'<p class="repair-no-results">No listed price matches that search. Try another model or contact us for a quote.</p>';}
 el('repairSearch').addEventListener('input',function(e){search=e.target.value.trim().toLowerCase();render();});
 el('repairFilters').addEventListener('click',function(e){var b=e.target.closest('button[data-filter]');if(!b)return;active=b.dataset.filter;el('repairFilters').querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});render();});
 render();
}
})();