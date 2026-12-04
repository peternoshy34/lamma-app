// اللمة - main shell: splash, hub, players setup, routing
var stage=document.getElementById('stage');
var CONTACT_MAIL='peternoshy34@gmail.com';
function sendMail(subject){
 var ok=false;
 try{if(window.AndroidShare&&AndroidShare.mail)ok=!!AndroidShare.mail(CONTACT_MAIL,subject)}catch(e){}
 if(ok)return;
 if(!(window.AndroidShare&&AndroidShare.mail)){location.href='mailto:'+CONTACT_MAIL+'?subject='+encodeURIComponent(subject);return}
 var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;background:rgba(29,35,64,.55);z-index:99;display:flex;align-items:center;justify-content:center;padding:24px';
 o.innerHTML='<div style="background:#ffffff;border:4px solid #0d2b2a;box-shadow:6px 6px 0 #0d2b2a;padding:18px;text-align:center;max-width:330px;width:100%;color:#0d2b2a"><div style="font-weight:800;font-size:17px;line-height:1.7">مفيش تطبيق إيميل على الموبايل</div><div style="font-size:14px;margin:8px 0;line-height:1.7">ابعتلنا على العنوان ده:</div><div dir="ltr" style="font-weight:800;font-size:15px;word-break:break-all;background:#f7f3ea;border:3px solid #0d2b2a;padding:8px">'+CONTACT_MAIL+'</div><div style="display:flex;gap:10px;margin-top:12px"><button class="btn y" id="mcp" style="flex:1;padding:10px;font-size:16px">انسخ العنوان</button><button class="btn ghost" id="mcl" style="flex:1;padding:10px;font-size:16px">قفل</button></div></div>';
 document.body.appendChild(o);
 o.querySelector('#mcp').onclick=function(){try{AndroidShare.copy(CONTACT_MAIL)}catch(e){}o.querySelector('#mcp').textContent='اتنسخ'};
 o.querySelector('#mcl').onclick=function(){o.remove()};
}
// --- scroll keeper: a tap that rebuilds a screen must not move the page ---
var __tapSel=null,__inTap=0;
function attrSel(t){
 if(!t||!t.dataset)return null;
 var d=t.dataset,k;
 for(k in d){if(k==='act'||k==='nav'||k==='go'||k==='suggest'||k==='soon')continue;
  var nm='data-'+k.replace(/[A-Z]/g,function(m){return '-'+m.toLowerCase()});
  var v=String(d[k]).replace(/["\\]/g,'\\$&');
  return '['+nm+'="'+v+'"]'}
 return null;
}
document.addEventListener('click',function(e){
 var t=e.target&&e.target.closest?e.target.closest('[data-k],[data-c],[data-s],[data-r],[data-m],[data-g],[data-n],[data-d],[data-p]'):null;
 __tapSel=t?attrSel(t):null;
 __inTap=1;
 setTimeout(function(){__inTap=0},60);
},true);
function scrKey(el){var b=el.querySelector('.bar');if(b)return 'b:'+b.textContent.replace(/\s+/g,' ').trim();
 var h=el.querySelector('h1');if(h)return 'h:'+h.textContent.replace(/\s+/g,' ').trim();return 'x'}
var __holdStop=0;
['touchstart','wheel','mousedown'].forEach(function(ev){document.addEventListener(ev,function(){__holdStop++},true)});
function keepScroll(ni,st){
 if(!ni||!st)return;
 var mine=++__holdStop,t0=Date.now();
 ni.scrollTop=st;
 if(ni.scrollTop!==st){void ni.offsetHeight;ni.scrollTop=st}
 (function f(){
  if(mine!==__holdStop)return;
  if(ni.scrollTop!==st)ni.scrollTop=st;
  if(Date.now()-t0<1200)requestAnimationFrame(f);
 })();
}
function pageY(){return window.pageYOffset||document.documentElement.scrollTop||document.body.scrollTop||0}
function setPageY(y){if(!y)return;window.scrollTo(0,y);if(pageY()!==y)document.documentElement.scrollTop=y}
function renderCore(el,force){
 var old=stage.querySelector('.scr'),st=0,key='',sel=__tapSel,py=pageY();
 if(old){var oi=old.querySelector('.in');if(oi)st=oi.scrollTop;key=scrKey(old)}
 var nk=scrKey(el);
 var keep=force||(sel&&key&&nk===key&&el.querySelector(sel));
 var still=force||__inTap;
 var sc=el.classList&&el.classList.contains('scr')?el:el.querySelector('.scr');
 if(still&&sc)sc.classList.add('noanim');
 __tapSel=null;
 stage.innerHTML='';stage.appendChild(el);
 var f=el.firstElementChild;
 if(f&&force)f.style.animation='none';
 var ni=el.querySelector?el.querySelector('.in'):null;
 if(keep&&st>0&&ni)keepScroll(ni,st);
 if(keep&&py>0){setPageY(py);requestAnimationFrame(function(){setPageY(py)});setTimeout(function(){setPageY(py)},140)}
 var hdr=el.querySelector('.bar')||(ni&&ni.firstElementChild);
 var hr=hdr?hdr.getBoundingClientRect():null;
 var e={k:key,st:st,sh:ni?ni.scrollHeight:0,ch:ni?ni.clientHeight:0,py:py,hdr:hr?Math.round(hr.top):-1,same:!!keep,still:!!still};
 window.__lastRender=e;
 window.__rlog=window.__rlog||[]; window.__rlog.push(e); if(window.__rlog.length>8)window.__rlog.shift();
 setTimeout(function(){var i2=document.querySelector('.in'),r2=hdr?hdr.getBoundingClientRect():null;
  e.st2=i2?i2.scrollTop:-1; e.sh2=i2?i2.scrollHeight:0; e.ch2=i2?i2.clientHeight:0; e.hdr2=r2?Math.round(r2.top):-1; e.py2=pageY()},450);
 requestAnimationFrame(function(){countUps(el)})
}
function render(el){renderCore(el,false)}
function renderKeep(el){renderCore(el,true)}
function countUps(el){if(document.body.classList.contains('rm'))return;el.querySelectorAll('.cu').forEach(function(n){var v=+n.dataset.v;if(!v||v<0)return;var t0=performance.now(),D=900;(function f(t){var p=Math.min(1,(t-t0)/D);p=1-Math.pow(1-p,3);n.textContent=Math.round(v*p);if(p<1)requestAnimationFrame(f)})(t0)})}
document.addEventListener('input',function(e){var t=e.target;if(t&&t.tagName==='INPUT'&&(t.id==='code'||t.id==='fin')){var s=t.selectionStart,v=t.value.toUpperCase();if(v!==t.value){t.value=v;try{t.setSelectionRange(s,s)}catch(x){}}}},true);
document.addEventListener('paste',function(e){var t=e.target;if(t&&t.tagName==='INPUT'&&(t.id==='code'||t.id==='fin')){setTimeout(function(){t.value=t.value.toUpperCase()},0)}},true);
function div(html){var d=document.createElement('div');d.innerHTML=html;return d.firstElementChild}
function go(hash){location.hash=hash}
var splashTimer=null;
function showSplash(){
 try{playIntro()}catch(e){}
 var d=document.createElement('div');d.className='scr';d.style.background='#1d2142';
 var c=document.createElement('canvas');c.style.cssText='width:100%;height:100%;display:block';d.appendChild(c);render(d);
 function size(){var r=d.getBoundingClientRect();c.width=r.width*2;c.height=r.height*2}
 size();
 var t0=performance.now(),skip=false;
 function frameNow(){var t=(performance.now()-t0)/1000;if(skip)t=99;splashFrame(c.getContext('2d'),c.width,c.height,Math.min(t,3.4));if(t<3.6&&!skip)requestAnimationFrame(frameNow)}
 requestAnimationFrame(frameNow);
 var done=function(){if(skip)return;skip=true;showHub()};
 d.addEventListener('click',done);
 splashTimer=setTimeout(done,3800);
}
function tileSoon(k,l,bg){return '<div class="t" style="background:'+bg+';padding:8px 6px;gap:4px" data-soon="1"><span class="soon">قريباً</span><div class="e" style="width:56px;height:56px">'+art(k,46)+'</div>'+l+'</div>'}
function showHub(){
 var best=[];try{best=JSON.parse(localStorage.getItem('lamma_best'))||[]}catch(e){}
 var top=best.reduce(function(m,r){return Math.max(m,r.score||0)},0),pr=pref('profile',null),nm=(pr&&pr.name)?pr.name:'';
 var GM=[['spy','مين الجاسوس؟','3 لـ 15 لاعب · أوفلاين وأونلاين','magnifier','#0f766e'],['auction','المزاد','زايد على عدد اللي تعرف تجاوب عليه','gavel','#f2b01e'],['td','قول أو اعمل','أسئلة وتحديات نضيفة','whistle','#e08a5d'],['hf','موبايلك فوق','الموبايل على جبهتك والباقي يشرح','phone','#5aa9e6'],['song','سمعني كدا تاني','خمّن الأغنية من أول ثواني','note','#8f7ff0'],['g5','اللعبة','تحديات وش لوش · لوحدك أو فريقين','trophy','#e5383b']];
 var cards=GM.map(function(g){return '<div class="gc" data-go="'+g[0]+'"><div class="gi" style="background:'+g[4]+'">'+PIX.svg(g[3],42)+'</div><div class="gt"><b>'+g[1]+'</b><small>'+g[2]+'</small></div><span class="ar"></span></div>'}).join('');
 var h='<div class="scr"><div class="in" style="padding:0 0 12px;gap:0">'
 +'<div class="htop"><div class="hrow"><div><div class="hi">أهلاً يا بطل'+(nm?' '+esc(nm):'')+'</div><h1 class="hbig">اللمة</h1><div class="hsub">تلعب إيه النهاردة؟</div></div><div class="mas">'+PIX.svg('mascot',64)+'</div></div>'
 +'<div class="stats"><div class="st"><small>أحسن نتيجة</small><b class="px">'+(top||'-')+'</b></div><div class="st"><small>نتايج متسجلة</small><b class="px">'+best.length+'</b></div></div></div>'
 +'<div class="sec">كل الألعاب</div><div class="glist">'+cards
 +'<div class="sug" data-suggest="1"><b>ألعاب جديدة جاية قريباً</b><span>تقدر تقترح علينا لعبة على الإيميل</span></div>'
 +'</div></div>'+nav(0)+'</div>';
 var el=div(h);render(el);
 el.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){vibrate(30);chooseMode(b.dataset.go)}});
 el.querySelectorAll('[data-suggest]').forEach(function(b){b.onclick=function(){vibrate(20);sendMail('اقتراح لعبة - اللمة')}});
 wireNav(el);
 try{checkUpdate()}catch(e){}
}
function wireNav(el){el.querySelectorAll('[data-nav]').forEach(function(b){b.onclick=function(){var i=+b.dataset.nav;vibrate(20);[showHub,showGames,showScores,showSettings][i]()}})}
function navScreen(i,title,body){var el=div('<div class="scr" style="background:#f7f3ea"><svg class="bg hdr" viewBox="0 0 400 190" preserveAspectRatio="none"><defs><clipPath id="hc"><path d="M0 0H400V122Q300 160 200 130T0 148Z"/></clipPath></defs><path d="M0 0H400V122Q300 160 200 130T0 148Z" fill="#ff6b6b"/><g clip-path="url(#hc)"><circle cx="350" cy="20" r="62" fill="#ff8a8a"/><circle cx="30" cy="110" r="40" fill="#ff8a8a"/></g></svg><div class="in" style="padding-bottom:14px"><div class="bar"><span class="pill on">'+title+'</span><span></span></div>'+body+'</div>'+nav(i)+'</div>');render(el);wireNav(el);return el}
function chooseMode(game){
 if(game==='hf'){HFGame.setup();return}
 if(game==='g5'){G5.setup();return}
 if(game==='auction'){bidEntry();return}
 var title=game==='spy'?'مين الجاسوس؟':(game==='song'?'سمعني كدا تاني':'قول أو اعمل');
 var el=div(frame(bar(title)+'<h1 style="font-size:26px;text-align:center;margin-top:6px">تلعبوا إزاي؟</h1>'+
  '<div style="display:flex;flex-direction:column;gap:16px;margin-top:10px;flex:1;justify-content:center">'+
  '<div class="card" id="mon" style="background:#e4eef2;cursor:pointer;padding:26px 18px;text-align:center"><b style="font-size:28px">أونلاين</b><div style="font-size:13px;opacity:.75;margin-top:6px">كل واحد على موبايله بكود أوضة</div></div>'+
  '<div class="card" id="mof" style="background:#fbeccc;cursor:pointer;padding:26px 18px;text-align:center"><b style="font-size:28px">أوفلاين</b><div style="font-size:13px;opacity:.75;margin-top:6px">موبايل واحد بيلف بينكم</div></div></div>'));
 render(el);el.querySelector('[data-act]').onclick=showHub;
 el.querySelector('#mon').onclick=function(){vibrate(30);Online.entry(game,function(){startOnlineGame(game)})};
 el.querySelector('#mof').onclick=function(){vibrate(30);game==='spy'?SpyGame.setup():(game==='song'?SongGame.setup():TDGame.setup())};
}
function GMALL(){return [["spy","مين الجاسوس؟","3 لـ 15 لاعب · أوفلاين وأونلاين","magnifier","#0f766e"],["auction","المزاد","زايد على عدد اللي تعرف تجاوب عليه","gavel","#f2b01e"],["td","قول أو اعمل","أسئلة وتحديات نضيفة","whistle","#e08a5d"],["hf","موبايلك فوق","الموبايل على جبهتك والباقي يشرح","phone","#5aa9e6"],["song","سمعني كدا تاني","خمّن الأغنية من أول ثواني","note","#8f7ff0"],["g5","اللعبة","تحديات وش لوش · لوحدك أو فريقين","trophy","#e5383b"]]}
function bidEntry(){
 var el=div(frame(bar('المزاد')+'<h1 style="font-size:26px;text-align:center;margin-top:6px">المزاد</h1>'
  +'<div style="display:flex;flex-direction:column;gap:16px;margin-top:10px;flex:1;justify-content:center">'
  +'<div class="card" id="mof" style="background:#fbeccc;cursor:pointer;padding:24px 18px;text-align:center"><b style="font-size:24px">مزايدة على الواقع</b><div style="font-size:13px;opacity:.75;margin-top:6px;line-height:1.7">موبايل واحد · بتزايدوا بالكلام وهو بيسجل الكسبان</div></div>'
  +'<div class="card" id="mon" style="background:#e4eef2;cursor:pointer;padding:24px 18px;text-align:center"><b style="font-size:24px">مزايدة أونلاين</b><div style="font-size:13px;opacity:.75;margin-top:6px;line-height:1.7">كل واحد على موبايله · الزيادة بتبان للكل في نفس اللحظة</div></div>'
  +'</div>'));
 render(el);el.querySelector('[data-act]').onclick=showHub;
 el.querySelector('#mof').onclick=function(){vibrate(30);BidGame.start('auction')};
 el.querySelector('#mon').onclick=function(){vibrate(30);Online.entry('auction',function(){BidOnline.start()})};
}
function showGames(){
 var G=GMALL();
 var rows=G.map(function(g){return '<div class="gc" data-g="'+g[0]+'"><div class="gi" style="background:'+g[4]+'">'+PIX.svg(g[3],42)+'</div><div class="gt"><b>'+g[1]+'</b><small>'+g[2]+'</small></div><span class="ar"></span></div>'}).join('');
 var el=navScreen(1,'كل الألعاب','<div style="display:flex;flex-direction:column;gap:11px;margin-top:6px">'+rows+'</div>');
 el.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){vibrate(30);chooseMode(b.dataset.g)}});
}
function showScores(){
 var best=[];try{best=JSON.parse(localStorage.getItem('lamma_best'))||[]}catch(e){}
 var rows=best.length?best.map(function(r,i){return '<div class="listcard"><b style="font-size:18px">'+r.score+'</b><div class="nm">'+esc(r.name)+' <span style="font-size:11px;opacity:.6">'+esc(r.game)+'</span></div><b>'+(i+1)+'</b></div>'}).join(''):'<div class="note" style="margin-top:20px">لسه مفيش نتايج. العبوا جولة وهتظهر هنا أحسن النتايج</div>';
 navScreen(2,'أحسن النتايج','<div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">'+rows+'</div>');
}
function recordBest(game,list){try{var b=JSON.parse(localStorage.getItem('lamma_best'))||[];list.forEach(function(p){if(p.score>0)b.push({name:p.name,score:p.score,game:game})});b.sort(function(x,y){return y.score-x.score});localStorage.setItem('lamma_best',JSON.stringify(b.slice(0,10)))}catch(e){}}
var CONTACT_URL='mailto:peternoshy34@gmail.com';
function pref(k,d){try{var v=localStorage.getItem('lamma_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}}
function applyRM(){document.body.classList.toggle('rm',!!pref('reduce',false))}
function setPref(k,v){try{localStorage.setItem('lamma_'+k,JSON.stringify(v))}catch(e){}}
function setPage(title,inner,wire){
 var el=div(frame(bar(title,'back')+'<div style="display:flex;flex-direction:column;gap:12px;margin-top:6px">'+inner+'</div>'));render(el);
 el.querySelector('[data-act]').onclick=showSettings;if(wire)wire(el);return el}
function sRow(l,r){return '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><b style="font-size:16px">'+l+'</b>'+r+'</div>'}
function sCard(b){return '<div class="card" style="display:flex;flex-direction:column;gap:14px;padding:14px 16px">'+b+'</div>'}
function sChips(id,list,cur){return '<div style="display:flex;gap:6px;flex-wrap:wrap" id="'+id+'">'+list.map(function(a){return '<button class="chip'+(a[1]===cur?' on':'')+'" data-v="'+a[1]+'">'+a[0]+'</button>'}).join('')+'</div>'}
function sBtn(id,t){return '<button class="btn ghost" id="'+id+'" style="width:auto;padding:7px 18px;font-size:15px">'+t+'</button>'}
function sWire(el,id,key,num){el.querySelectorAll('#'+id+' [data-v]').forEach(function(b){b.onclick=function(){var val=num?+b.dataset.v:b.dataset.v;setPref(key,val);el.querySelectorAll('#'+id+' [data-v]').forEach(function(x){x.classList.toggle('on',x===b)})}})}
function sHow(t,lines){return sCard('<h1 style="font-size:20px">'+t+'</h1>'+lines.map(function(l){return '<div style="font-size:14px;line-height:1.8">'+l+'</div>'}).join(''))}
function showSettings(){
 var T=[['friends','الأصحاب','user','#e3f1ec'],['profile','ملفي الأونلاين','user','#fff0d6'],['sound','الصوت','mic','#f9e3e0'],['defs','إعدادات الألعاب','dice','#e4eef2'],['players','اللاعبين','user','#e3f1ec'],['how','إزاي تلعب','ask','#fbeccc'],['about','عن اللمة وتواصل','globe','#f1e4ff'],['display','العرض والشاشة','grid','#e4eef2'],['privacy','الخصوصية','user','#eaf6e4'],['reset','مسح كل البيانات','ask','#ffe4e4'],['share','شارك التطبيق','grid','#ffe9d1'],['diag','تشخيص الشاشة','magnifier','#e4eef2']];
 var el=navScreen(3,'الإعدادات','<div class="g" style="margin-top:8px">'+T.map(function(t){return '<div class="t" data-s="'+t[0]+'" style="background:'+t[3]+';padding:20px 8px;gap:10px;border:3px solid #0d2b2a;cursor:pointer"><div style="width:52px;height:52px;border-radius:16px;background:#fff;border:3px solid #0d2b2a;display:flex;align-items:center;justify-content:center">'+ui(t[2],28,'#0d2b2a')+'</div>'+t[1]+'</div>'}).join('')+'</div>');
 var P={
  friends:function(){Friends.openPage()},
  profile:function(){function pv(){var p=pref('profile',null);return p?esc(p.name):'لسه متحددش'}setPage('ملفي الأونلاين',sCard('<div style="font-size:14px;line-height:1.8;margin-bottom:6px">اختار صورتك واسمك مرة واحدة، وهيتستخدموا لوحدهم لما تعمل أوضة أونلاين أو تدخل أوضة. تقدر تغيرهم أي وقت.</div>'+sRow('الاسم','<b id="pfn" style="font-size:17px"></b>')+sRow('الصورة','<span id="pfa"></span>')+sRow('تغيير',sBtn('pfe','تعديل'))+sRow('مسح الملف',sBtn('pfc','مسح'))),function(e){function r(){var p=pref('profile',null);e.querySelector('#pfn').textContent=p?p.name:'لسه متحددش';e.querySelector('#pfa').innerHTML=p?playerAv(p,44):'-';var pa=e.querySelector('#pfa');if(p&&typeof drawPixAvatars==='function')drawPixAvatars(pa)}r();e.querySelector('#pfe').onclick=function(){addPlayerModal(r,{profile:true})};e.querySelector('#pfc').onclick=function(){setPref('profile',null);r();toast('اتمسح')}})},
  sound:function(){setPage('الصوت',sCard(sRow('المؤثرات الصوتية','<button class="btn y" id="mute" style="width:auto;padding:7px 20px;font-size:15px"></button>')+sRow('الاهتزاز','<button class="btn y" id="hap" style="width:auto;padding:7px 20px;font-size:15px"></button>')+sRow('تقليل الحركة','<button class="btn y" id="rmo" style="width:auto;padding:7px 20px;font-size:15px"></button>')+sRow('مستوى الصوت','<input type="range" id="vol" min="10" max="100" step="10" style="width:150px">')),function(e){
   var m=e.querySelector('#mute');function ml(){m.textContent=SFX.muted()?'مقفول':'شغال'}ml();m.onclick=function(){SFX.setMuted(!SFX.muted());ml();sfx('tap')};
   var hp=e.querySelector('#hap');function hl(){hp.textContent=pref('haptics',true)!==false?'شغال':'مقفول'}hl();hp.onclick=function(){var on=pref('haptics',true)!==false;setPref('haptics',!on);hl();if(!on)navigator.vibrate&&navigator.vibrate(40);sfx('tap')};
   var ro=e.querySelector('#rmo');function rl(){ro.textContent=pref('reduce',false)?'شغال':'مقفول'}rl();ro.onclick=function(){setPref('reduce',!pref('reduce',false));applyRM();rl();sfx('tap')};
   var v=e.querySelector('#vol');v.value=Math.round(SFX.vol()*100);v.onchange=function(){SFX.setVol(v.value/100);sfx('tap')}})},
  defs:function(){setPage('إعدادات الألعاب',sCard('<b style="font-size:18px">مين الجاسوس؟</b>'+sRow('نظام الجولة',sChips('cm',[['تايمر','timer'],['أسئلة','q']],pref('mode','timer')))+sRow('مدة التايمر',sChips('cd',[['دقيقة',60],['دقيقتين',120],['3 دقايق',180],['5 دقايق',300]],pref('dur',120))))+sCard('<b style="font-size:18px">قول أو اعمل</b>'+sRow('الفئة',sChips('ca',[['تحت 18','u18'],['فوق 18','o18']],pref('age','u18')))),function(e){sWire(e,'cm','mode');sWire(e,'cd','dur',1);sWire(e,'ca','age')})},
  diag:function(){setPage('تشخيص الشاشة',sCard('<div id="dg" style="direction:ltr;text-align:left;font-size:12.5px;line-height:1.95;word-break:break-all"></div>')+sCard(sBtn('dgc','انسخ الأرقام')+'<div class="note">صوّر الشاشة دي لو فيه حاجة بتقفز</div>'),function(e){
   var box=e.querySelector('#dg');
   function tick(){ if(!document.body.contains(box)){clearInterval(iv);return}
    var i=document.querySelector('.in'),L=window.__lastRender||{};
    var vv=window.visualViewport||{};
    var rows=['win '+innerWidth+'x'+innerHeight+' dpr '+(window.devicePixelRatio||1),
     'vv '+(vv.width?Math.round(vv.width)+'x'+Math.round(vv.height)+' top'+Math.round(vv.offsetTop||0)+' sc'+(vv.scale||1):'-'),
     'doc h'+document.documentElement.scrollHeight+' y'+pageY(),
     'stage '+document.getElementById('stage').clientHeight,
     'in '+(i?(i.scrollTop+'/'+(i.scrollHeight-i.clientHeight)):'-'),
     'ua '+String(navigator.userAgent).replace(/^.*\(/,'').split(')')[0]];
    var log=(window.__rlog||[]).slice(-6);
    rows.push('--- rebuilds ---');
    log.forEach(function(x){rows.push('['+x.k+'] st'+x.st+'->'+x.st2+' sh'+x.sh+'->'+x.sh2+' ch'+x.ch+'->'+x.ch2+' hdr'+x.hdr+'->'+x.hdr2+(x.same?' keep':' free'))});
    box.innerHTML=rows.join('<br>')}
   var iv=setInterval(tick,400);tick();
   e.querySelector('#dgc').onclick=function(){try{AndroidShare.copy(box.textContent)}catch(x){};toast('اتنسخ')};
  })},
  players:function(){setPage('اللاعبين',sCard(sRow('اللاعبين المحفوظين','<b id="pn" style="font-size:18px"></b>')+sRow('ضيف لاعب',sBtn('addp2','ضيف'))+sRow('مسح كل اللاعبين',sBtn('clr','مسح'))+sRow('مسح أحسن النتايج',sBtn('clb','مسح'))),function(e){
   e.querySelector('#pn').textContent=S.players.length;e.querySelector('#addp2').onclick=function(){addPlayerModal(function(){savePlayers();e.querySelector('#pn').textContent=S.players.length})};
   e.querySelector('#clr').onclick=function(){S.players=[];savePlayers();e.querySelector('#pn').textContent=0;toast('اتمسحوا')};
   e.querySelector('#clb').onclick=function(){try{localStorage.removeItem('lamma_best')}catch(x){}toast('اتمسحت')}})},
  how:function(){setPage('إزاي تلعب',sHow('مين الجاسوس؟',['كل لاعب بيخربش الكارت بتاعه ويشوف دوره. الكل بيشوف نفس الكلمة إلا واحد جاسوس.','اتكلموا عن الكلمة من غير ما تقولوها. الجاسوس بيحاول يفهم الكلمة من كلامكم.','بعد الوقت بتصوتوا على الجاسوس. لو اتكشف بيخمّن الكلمة من 7 اختيارات.'])+sHow('قول أو اعمل',['اللعبة بتختار لاعب، وبعدين العملة بتقرر قول ولا اعمل.','بتسحب كارت فيه اختيارين، تختار واحد وتنفذه.','لو نفذت بتاخد نجوم x 100 نقطة، ولو عديت بتخسر نفس النقط.'])+sHow('موبايلك فوق',['حط الموبايل على جبهتك والشاشة ناحية الباقيين. هم بيشرحوا الكلمة من غير ما يقولوها.','ميّل راسك يمين لو عرفتها، وشمال لو هتعدّيها. الأزرار موجودة كبديل.','كل كلمة صح بـ 100 نقطة، واللعب بفرق أو كل واحد لوحده.'])+sHow('سمعني كدا تاني',['بيشتغل مقطع قصير من أغنية، وتخمّن مين بيغني.','تقدر تعيد المقطع مرتين أو تسمع أكتر بنص النقط.','أونلاين الكل بيسمع نفس المقطع والأسرع في الصح بياخد أكتر.']))},
  about:function(){setPage('عن اللمة وتواصل',sCard(sRow('النسخة','<b>5.0</b>')+sRow('الإيميل','<b style="font-size:13px">peternoshy34@gmail.com</b>')+sRow('تواصل معانا',sBtn('ctc','ابعتلنا'))+'<div class="note">اقترح علينا لعبة جديدة على الإيميل</div>'),function(e){e.querySelector('#ctc').onclick=function(){sendMail('تواصل مع اللمة')}})},
  display:function(){setPage('العرض والشاشة',sCard(sRow('حجم الخط',sChips('fs',[['عادي','n'],['كبير','l']],pref('fsize','n')))+sRow('الشاشة تفضل صاحية وقت اللعب',sChips('aw',[['أيوه',1],['لأ',0]],pref('awake',true)!==false?1:0))),function(e){
   e.querySelectorAll('#fs [data-v]').forEach(function(b){b.onclick=function(){setPref('fsize',b.dataset.v);applyPrefs();e.querySelectorAll('#fs [data-v]').forEach(function(x){x.classList.toggle('on',x===b)})}});
   e.querySelectorAll('#aw [data-v]').forEach(function(b){b.onclick=function(){setPref('awake',b.dataset.v==='1');applyPrefs();e.querySelectorAll('#aw [data-v]').forEach(function(x){x.classList.toggle('on',x===b)})}})})},
  privacy:function(){setPage('الخصوصية',sHow('اللمة بتحفظ إيه؟',['على جهازك بس: أسماء اللاعبين وصورهم، أحسن النتايج، والإعدادات.','مفيش حسابات ولا تسجيل دخول، ومفيش بيانات بتتباع أو بتتبعت لأي شركة.','اللعب الأونلاين بيشتغل على سيرفر MQTT عام ومجاني. بيتبعت بس الاسم الأول والشخصية وحالة اللعبة، وكود الأوضة بيتعمل عشوائي. السيرفر عام فمتكتبوش أي حاجة شخصية.','الشات والرسايل بتتمسح بمجرد ما تخرجوا من الأوضة.','ممكن تمسح كل حاجة من "مسح كل البيانات".']))},
  reset:function(){setPage('مسح كل البيانات',sCard('<div style="font-size:15px;line-height:1.8">ده هيمسح اللاعبين وأحسن النتايج وكل الإعدادات ويرجع التطبيق زي أول مرة.</div>'+sBtn('rs','امسح كل حاجة')),function(e){
   e.querySelector('#rs').onclick=function(){var bg=document.createElement('div');bg.className='modalbg';bg.innerHTML='<div class="modal" style="text-align:center"><h1 style="font-size:20px">متأكد؟</h1><div>مفيش رجوع بعد المسح.</div><button class="btn y" id="ry">أيوه امسح</button><button class="btn ghost" id="rn">لأ</button></div>';document.body.appendChild(bg);bg.querySelector('#rn').onclick=function(){bg.remove()};bg.querySelector('#ry').onclick=function(){try{Object.keys(localStorage).filter(function(k){return k.indexOf('lamma_')===0}).forEach(function(k){localStorage.removeItem(k)})}catch(x){}location.reload()}}})},
  share:function(){var t='جرب لعبة اللمة، ألعاب لقعدتكم';shareText(t)}
 };
 el.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){vibrate(20);P[b.dataset.s]()}});
}
function shareText(t){
 try{if(window.AndroidShare&&AndroidShare.share){AndroidShare.share(t);return}}catch(e){}
 if(navigator.share){navigator.share({text:t}).catch(function(){});return}
 copyText(t)}
function copyText(t){
 try{if(window.AndroidShare&&AndroidShare.copy){AndroidShare.copy(t);toast('اتنسخ');return}}catch(e){}
 try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t);toast('اتنسخ');return}}catch(e){}
 try{var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();var ok=document.execCommand('copy');a.remove();toast(ok?'اتنسخ':'مقدرتش أنسخ')}catch(e){toast('مقدرتش أنسخ')}}
function showWordInfo(w){var d=(typeof WORDDESC!=='undefined')&&WORDDESC[w];if(!d)return;
 var bg=document.createElement('div');bg.className='modalbg';
 bg.innerHTML='<div class="modal" style="text-align:center"><div style="font-size:13px;opacity:.65">نبذة عن الكلمة</div><h1 style="font-size:24px;margin:4px 0 10px">'+esc(w)+'</h1><div style="font-size:16px;line-height:1.7">'+esc(d)+'</div><button class="btn y" id="wic" style="margin-top:14px">تمام</button></div>';
 document.body.appendChild(bg);sfx('tap');bg.querySelector('#wic').onclick=function(){bg.remove()};bg.onclick=function(e){if(e.target===bg)bg.remove()}}
function ringSet(el,left,total){var r=el.querySelector('#clk');if(!r)return;var p=Math.max(0,Math.min(1,left/total))*100,c=left<=20?'#ff5d73':'#f2b01e';
 r.style.border='8px solid transparent';r.style.background='linear-gradient(#fff,#fff) padding-box,conic-gradient('+c+' '+p+'%,#efe6c9 0) border-box'}
// guess countdown ring + timeout. onTimeout() called once when time is up.
function guessTimer(el,secs,onTimeout){var left=secs,iv=null;
 var box=el.querySelector('#gt');if(!box)return{stop:function(){}};
 var arc=el.querySelector('#garc'),C=2*Math.PI*38;
 function draw(){box.querySelector('b').textContent=left;
  if(arc){var f=Math.max(0,Math.min(1,left/secs));arc.setAttribute('stroke-dasharray',(C*f).toFixed(1)+' '+C.toFixed(1));arc.setAttribute('stroke',left<=5?'#ff5d73':'#f2b01e');arc.setAttribute('stroke-opacity',left<=0?0:1)}}
 draw();iv=setInterval(function(){left--;draw();if(left<=5)sfx('beep');if(left<=0){clearInterval(iv);onTimeout()}},1000);
 return{stop:function(){clearInterval(iv)}}}
function guessTimerHTML(){return '<div class="center"><div id="clk" style="width:96px;height:96px;position:relative"><svg width="96" height="96" viewBox="0 0 96 96" style="position:absolute;left:0;top:0"><circle cx="48" cy="48" r="38" fill="#fff" stroke="#efe6c9" stroke-width="9"/><circle id="garc" cx="48" cy="48" r="38" fill="none" stroke="#f2b01e" stroke-width="9" stroke-linecap="round" stroke-dasharray="238.8 238.8" transform="rotate(-90 48 48)"/></svg><span id="gt" style="position:absolute;left:0;top:0;width:96px;height:96px;display:flex;align-items:center;justify-content:center"><b style="font-size:30px">--</b></span></div></div>'}
function drumCountdown(next){
 var el=div(frame('<div class="center" style="flex:1;gap:18px"><h1 style="font-size:26px">هنعرف مين الجاسوس…</h1><div id="n" class="pop" style="font-size:120px;font-weight:800;color:#ff5d73">3</div></div>','#f7f3ea'));render(el);
 sfx('drum');var n=3,t=el.querySelector('#n');
 var iv=setInterval(function(){n--;if(n<=0){clearInterval(iv);next();return}t.textContent=n;sfx('beep');vibrate(30)},900);
 sfx('beep');
}
// scratch-off role reveal (shared). roleHTML shown under a cover the player scratches away.
function scratchReveal(head,roleHTML,btnText,onNext){
 var h=frame('<div class="bar"><span></span><span class="pill on">'+head.pill+'</span></div>'+
  '<div class="center" style="flex:1;gap:12px">'+head.top+
  '<div id="sc" class="rolewrap" style="position:relative;width:min(300px,80vw);aspect-ratio:1;border-radius:50%;overflow:hidden;border:5px solid #0d2b2a;box-shadow:0 8px 0 rgba(43,33,64,.25);touch-action:none;background:#fff">'+roleHTML+'<canvas id="cv" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none"></canvas></div>'+
  '<div class="note" id="hint">خربش على الكارت عشان تشوف</div>'+
  '<button class="btn y" id="ok" style="max-width:280px;opacity:.4" disabled>'+btnText+'</button></div>','#f7f3ea');
 var el=div(h);render(el);
 var cv=el.querySelector('#cv'),box=el.querySelector('#sc'),done=false;
 var r=box.getBoundingClientRect(),W=Math.max(2,Math.round(r.width)),H=Math.max(2,Math.round(r.height));cv.width=W;cv.height=H;
 var x=cv.getContext('2d');
 var g=x.createRadialGradient(W*.35,H*.3,W*.05,W/2,H/2,W*.75);g.addColorStop(0,'#ffe9a8');g.addColorStop(.45,'#ffc2cc');g.addColorStop(1,'#9fdccb');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;for(var r0=W*.12;r0<W*.75;r0+=W*.06){x.beginPath();x.arc(W/2,H/2,r0,0,7);x.stroke()}
 x.fillStyle='rgba(43,33,64,.07)';for(var i=0;i<900;i++){x.fillRect(Math.random()*W,Math.random()*H,1.5,1.5)}
 x.fillStyle='rgba(43,33,64,.55)';x.font='800 24px "Noto Kufi Arabic",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('خربش هنا',W/2,H/2);
 x.globalCompositeOperation='destination-out';x.lineWidth=24;x.lineCap='round';x.lineJoin='round';
 var last=null,tick=0,touched=false;
 function arm(){if(touched)return;touched=true;var b=el.querySelector('#ok');b.disabled=false;b.style.opacity=1}
 function pos(e){var b=cv.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return{x:(t.clientX-b.left)*W/b.width,y:(t.clientY-b.top)*H/b.height}}
 function down(e){e.preventDefault();last=pos(e);dot(last)}
 function dot(p){x.beginPath();x.arc(p.x,p.y,12,0,7);x.fill()}
 function move(e){if(!last||done)return;e.preventDefault();var p=pos(e);x.beginPath();x.moveTo(last.x,last.y);x.lineTo(p.x,p.y);x.stroke();last=p;if(++tick==3)arm();if(tick%12==0)sfx('scratch');if(tick%10==0)check()}
 function up(){last=null;check()}
 function check(){if(done)return;var d=x.getImageData(0,0,W,H).data,c=0,n=0;for(var i=3;i<d.length;i+=64){n++;if(d[i]<40)c++}
  if(c/n>.6)finish()}
 function finish(){if(done)return;done=true;sfx('pop');cv.style.transition='opacity .4s';cv.style.opacity=0;setTimeout(function(){cv.style.display='none'},420);
  el.querySelector('#hint').textContent='';arm()}
 cv.addEventListener('touchstart',down,{passive:false});cv.addEventListener('touchmove',move,{passive:false});cv.addEventListener('touchend',up);
 cv.addEventListener('mousedown',down);cv.addEventListener('mousemove',move);window.addEventListener('mouseup',up);
 el.querySelector('#ok').onclick=function(){if(touched)onNext()};
 el._finish=finish;window.__scratchFinish=finish;
 return el;
}
function toast(msg){var t=document.createElement('div');t.style.cssText='position:absolute;bottom:90px;left:50%;transform:translateX(-50%);background:#0d2b2a;color:#fff;padding:10px 20px;border-radius:99px;font-weight:800;font-size:14px;z-index:9;box-shadow:0 6px 0 rgba(0,0,0,.3)';t.textContent=msg;stage.appendChild(t);setTimeout(function(){t.remove()},1800)}
// ---- players setup (shared) ----
function playersScreen(title,onDone,game,onlineStart){
 var MINP=game==='song'?1:((game==='td'||game==='hf'||game==='g5'||game==='bid')?2:3);
 var h=frame(
  bar(title)+
  '<h1 style="font-size:24px">اللاعبين <span style="font-size:14px;opacity:.6" id="pc"></span></h1>'+
  '<div id="plist" style="display:flex;flex-direction:column;gap:8px"></div>'+
  '<button class="btn ghost" id="addp" style="border-style:dashed;padding:12px;font-size:17px">+ ضيف لاعب جديد</button>'+
  '<div style="flex:1"></div>'+
  '<button class="btn y" id="start">يلا نبدأ</button>'+
  (false?'<button class="btn ghost" id="onl" style="margin-top:8px">أو العبوا أونلاين · كل واحد على موبايله</button>':''));
 var el=div(h);render(el);
 function refresh(){
  document.getElementById('pc').textContent=S.players.length+'/8';
  var pl=document.getElementById('plist');
  pl.innerHTML=S.players.map(function(p,i){return '<div class="listcard"><button class="xbtn" data-i="'+i+'"><svg viewBox="0 0 24 24" width="13" height="13" style="display:block"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg></button><div class="nm">'+esc(p.name)+'</div>'+avt(p.av,44)+'</div>'}).join('')||'<div class="note">ضيف على الأقل '+MINP+' لاعبين</div>';
  pl.querySelectorAll('.xbtn').forEach(function(b){b.onclick=function(){S.players.splice(+b.dataset.i,1);savePlayers();refresh()}});
  document.getElementById('start').disabled=S.players.length<MINP;
 }
 document.getElementById('addp').onclick=function(){addPlayerModal(refresh)};
 document.getElementById('start').onclick=function(){vibrate(40);onDone()};
 var onl=document.getElementById('onl');
 if(onl)onl.onclick=function(){vibrate(30);Online.entry(game,onlineStart)};
 el.querySelector('[data-act]').onclick=showHub;
 refresh();
}
function addPlayerModal(onAdd,opt){
 opt=opt||{};
 var bg=document.createElement('div');bg.className='modalbg';
 var prof=opt.profile?pref('profile',null):null,used=opt.profile?[]:S.players.map(function(p){return p.av}),sel=prof?prof.av:null,typed=prof?prof.name:'';
 for(var q=0;q<PHOTOS.length&&!sel;q++)if(used.indexOf(PHOTOS[q])<0)sel=PHOTOS[q];
 for(q=0;q<6&&!sel;q++)if(used.indexOf('px:'+q)<0)sel='px:'+q;
 bg.innerHTML='<div class="modal"><h1 style="font-size:19px;text-align:center">'+(opt.profile?'ملفك الشخصي للأونلاين':'اختار شخصيتك وسجل اسمك')+'</h1>'
 +'<div id="avrow" style="display:flex;gap:10px;overflow-x:auto;padding:6px 2px;scrollbar-width:none"></div>'
 +'<input class="txt" id="pname" maxlength="12" placeholder="اسم اللاعب" style="text-align:center">'
 +'<div class="note" id="cnt">0/12</div><div id="err" style="color:#d63a52;font-weight:800;font-size:13px;text-align:center;min-height:0"></div>'
 +'<button class="btn y" id="ok" disabled>'+(opt.profile?'حفظ':'إضافة')+'</button></div>';
 stage.appendChild(bg);
 var row=bg.querySelector('#avrow');
 row.innerHTML=PHOTOS.map(function(p,i){return used.indexOf(p)>=0?'':'<img data-i="'+i+'" src="'+p+'" style="width:58px;height:58px;object-fit:cover;object-position:center 20%;border-radius:50%;border:3px solid #0d2b2a;flex:none;cursor:pointer">'}).join('')
  +[0,1,2,3,4,5].map(function(i){return used.indexOf('px:'+i)>=0?'':'<span data-px="'+i+'" style="flex:none;cursor:pointer">'+pixavt(i,58)+'</span>'}).join('');
 drawPixAvatars(row);
 function mark(){row.querySelectorAll('img[data-i]').forEach(function(im){im.style.borderColor=PHOTOS[+im.dataset.i]==sel?'#f2b01e':'#0d2b2a';im.style.borderWidth=PHOTOS[+im.dataset.i]==sel?'4px':'3px'})}
 row.querySelectorAll('img[data-i]').forEach(function(im){im.onclick=function(){sel=PHOTOS[+im.dataset.i];mark()}});
 row.querySelectorAll('[data-px]').forEach(function(sp){sp.onclick=function(){sel='px:'+sp.dataset.px;row.querySelectorAll('img[data-i]').forEach(function(im){im.style.borderColor='#0d2b2a';im.style.borderWidth='3px'});sp.firstElementChild.style.borderColor='#f2b01e'}});
 var inp=bg.querySelector('#pname');
 if(prof){inp.value=prof.name;bg.querySelector('#cnt').textContent=typed.length+'/12';bg.querySelector('#ok').disabled=!typed;mark()}
 inp.oninput=function(){typed=inp.value.trim();bg.querySelector('#cnt').textContent=typed.length+'/12';bg.querySelector('#ok').disabled=!typed};
 bg.querySelector('#ok').onclick=function(){if(!typed)return;
  if(opt.profile){setPref('profile',{name:typed,av:sel});bg.remove();onAdd&&onAdd();vibrate(40);return}
  var low=typed.toLowerCase();if(S.players.some(function(p){return p.name.trim().toLowerCase()===low})){bg.querySelector('#err').textContent='اكتب اسم تاني، الاسم ده اتكتب قبل كده';sfx('wrong');return}
  if(used.indexOf(sel)>=0){bg.querySelector('#err').textContent='الصورة دي اتاخدت، اختار صورة تانية';return}
  S.players.push({name:typed,av:sel,score:0});savePlayers();bg.remove();onAdd&&onAdd();vibrate(40)};
 bg.onclick=function(e){if(e.target===bg)bg.remove()};
 setTimeout(function(){inp.focus()},100);
}
function playerAv(p,sz){
 if(p.av&&p.av.indexOf('px:')===0){return pixavt(+p.av.slice(3),sz)}
 return avt(p.av||PHOTOS[0],sz);
}
function applyPrefs(){try{document.body.style.zoom=pref('fsize','n')==='l'?1.15:1}catch(e){}
 try{if(window.AndroidShare&&AndroidShare.keepOn)AndroidShare.keepOn(pref('awake',true)!==false)}catch(e){}}
window.addEventListener('load',function(){loadPlayers();applyPrefs();applyRM();showSplash()});
// back buttons: any screen whose back button has no handler goes home; Android system back clicks the visible back button
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act]');if(b&&!b.onclick){try{Online.leave()}catch(x){}showHub()}});
window.__androidBack=function(){
 var hl=document.getElementById('hfl');if(hl){var xb=hl.querySelector('#x');if(xb){xb.click();return true}}
 var m=document.querySelector('.modalbg');if(m){m.remove();return true}
 var b=document.querySelector('[data-act]');if(b){b.click();return true}
 if(document.querySelector('[data-go="spy"]')||document.querySelector('.splashc,canvas#sp'))return false;
 var bg=document.createElement('div');bg.className='modalbg';
 bg.innerHTML='<div class="modal" style="text-align:center"><h1 style="font-size:20px">تخرج من اللعبة؟</h1><button class="btn y" id="yes">آه، اخرج</button><button class="btn ghost" id="no">لأ، كمّل</button></div>';
 stage.appendChild(bg);bg.querySelector('#no').onclick=function(){bg.remove()};
 bg.querySelector('#yes').onclick=function(){bg.remove();try{Online.leave()}catch(x){}showHub()};
 return true};
try{Voice.init()}catch(e){}
try{Friends.init()}catch(e){}
