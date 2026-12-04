// اللمة - friends: device-local friend code, add by code, presence and invites over MQTT.
// No accounts. Only first name, avatar id and codes go through the public broker.
var Friends=(function(){
var BR=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
var AL='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
var client=null,online={},pending=[],lastReq={},lastInv={},banner=null,pageEl=null,started=false,bi=0;
function rid(n){var s='';for(var i=0;i<n;i++)s+=AL[Math.floor(Math.random()*AL.length)];return s}
function myCode(){var c=pref('fcode',null);if(!c||typeof c!=='string'||c.length!==12){c=rid(12);setPref('fcode',c)}return c}
function fmt(c){return c.slice(0,4)+'-'+c.slice(4,8)+'-'+c.slice(8)}
function list(){var l=pref('friends',[]);return Array.isArray(l)?l:[]}
function saveList(l){setPref('friends',l)}
function sent(){var l=pref('fsent',{});return l&&typeof l==='object'?l:{}}
function me(){var p=pref('profile',null);return (p&&p.name)?p:(S.players[0]||{name:'أنا',av:PHOTOS[0]})}
function okCode(c){return typeof c==='string'&&/^[A-Z0-9]{12}$/.test(c)}
function okAv(a){return typeof a==='string'&&/^(photos\/[\w.\-]+|px:[0-9])$/.test(a)}
function clean(m){return {code:m.from,name:String(m.name||'صاحب').slice(0,12),av:okAv(m.av)?m.av:'px:0'}}
function findF(c){return list().find(function(f){return f.code===c})}
function pub(to,msg){
 if(!client||!client.connected||!okCode(to))return;
 var p=me();msg.from=myCode();msg.name=p.name;msg.av=p.av;
 try{client.publish('lmma/v1/f/'+to,JSON.stringify(msg),{qos:0})}catch(e){}
}
function isOnline(c){return online[c]&&Date.now()-online[c]<50000}
function start(){
 if(started||!window.mqtt)return;started=true;
 var code=myCode();
 function attempt(){
  var c=mqtt.connect(BR[bi%BR.length],{connectTimeout:8000,reconnectPeriod:5000,protocolVersion:4});client=c;
  var fails=0;
  c.on('connect',function(){c.subscribe('lmma/v1/f/'+code,function(){});presAll()});
  c.on('error',function(){fails++;if(fails>=2&&bi<BR.length*2){bi++;try{c.end(true)}catch(e){}attempt()}});
  c.on('message',function(tp,pl){var m;try{m=JSON.parse(pl.toString())}catch(e){return}try{onMsg(m)}catch(e){}});
 }
 attempt();
 setInterval(presAll,20000);
 setInterval(function(){if(pageEl&&document.body.contains(pageEl))drawPage()},5000);
}
function presAll(){list().forEach(function(f){pub(f.code,{t:'pres'})})}
function onMsg(m){
 if(!m||!okCode(m.from)||m.from===myCode())return;
 var f=findF(m.from),now=Date.now();
 if(m.t==='req'){
  if(f){pub(m.from,{t:'acc'});return}
  if(now-(lastReq[m.from]||0)<30000)return;lastReq[m.from]=now;
  if(pending.length>=10||pending.some(function(p){return p.code===m.from}))return;
  pending.push(clean(m));showReqBanner(pending[pending.length-1]);drawPage();
 }else if(m.t==='acc'){
  var s=sent();if(!s[m.from])return;
  var l=list();if(!f){l.push(clean(m));saveList(l);delete s[m.from];setPref('fsent',s);toast('اتضاف صاحب جديد: '+clean(m).name);pub(m.from,{t:'pres'});drawPage()}
 }else if(m.t==='pres'&&f){
  var was=isOnline(m.from);online[m.from]=now;
  var l2=list(),i=l2.findIndex(function(x){return x.code===m.from});var c2=clean(m);if(i>=0&&(l2[i].name!==c2.name||l2[i].av!==c2.av)){l2[i].name=c2.name;l2[i].av=c2.av;saveList(l2)}
  if(!was){pub(m.from,{t:'pres'});drawPage()}
 }else if(m.t==='rm'&&f){
  saveList(list().filter(function(x){return x.code!==m.from}));delete online[m.from];drawPage();
 }else if(m.t==='inv'&&f){
  if(now-(lastInv[m.from]||0)<10000)return;lastInv[m.from]=now;
  if(Online.room())return;
  var room=String(m.room||'').toUpperCase(),game=(m.game==='spy'||m.game==='td'||m.game==='song')?m.game:null;
  if(!/^[A-Z0-9]{9}$/.test(room)||!game)return;
  showInvBanner(f,room,game);
 }
}
// ---- banners ----
function bn(html,ms){
 if(banner)banner.remove();
 banner=document.createElement('div');
 banner.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);width:min(92vw,420px);z-index:90;background:#fff;border:3px solid #0d2b2a;border-radius:20px;padding:10px 12px;box-shadow:0 6px 0 rgba(0,0,0,.25);display:flex;flex-direction:column;gap:8px;font-weight:800';
 banner.innerHTML=html;document.body.appendChild(banner);vibrate([40,40,40]);try{sfx('tap')}catch(e){}
 var b=banner;setTimeout(function(){if(b===banner){b.remove();banner=null}},ms||30000);return b;
}
function closeBn(){if(banner){banner.remove();banner=null}}
function showInvBanner(f,room,game){
 var b=bn('<div style="display:flex;align-items:center;gap:10px">'+playerAv(f,40)+'<div style="flex:1;font-size:15px">'+esc(f.name)+' بيدعيك تلعب '+gameName(game)+'</div></div><div style="display:flex;gap:8px"><button class="btn y" id="bj" style="flex:1;padding:8px">ادخل</button><button class="btn ghost" id="bi" style="flex:1;padding:8px">تجاهل</button></div>');
 drawPixAvatars(b);
 b.querySelector('#bi').onclick=closeBn;
 b.querySelector('#bj').onclick=function(){closeBn();if(Online.room())return;Online.joinRoom(game,room,function(){startOnlineGame(game)})};
}
function showReqBanner(p){
 var b=bn('<div style="display:flex;align-items:center;gap:10px">'+playerAv(p,40)+'<div style="flex:1;font-size:15px">'+esc(p.name)+' عايز يضيفك صاحب</div></div><div style="display:flex;gap:8px"><button class="btn y" id="ba" style="flex:1;padding:8px">قبول</button><button class="btn ghost" id="br" style="flex:1;padding:8px">رفض</button></div>',45000);
 drawPixAvatars(b);
 b.querySelector('#ba').onclick=function(){closeBn();accept(p.code)};
 b.querySelector('#br').onclick=function(){closeBn();refuse(p.code)};
}
function accept(c){
 var p=pending.find(function(x){return x.code===c});if(!p)return;
 pending=pending.filter(function(x){return x.code!==c});
 var l=list();if(!findF(c)){l.push(p);saveList(l)}
 pub(c,{t:'acc'});pub(c,{t:'pres'});drawPage();
}
function refuse(c){pending=pending.filter(function(x){return x.code!==c});drawPage()}
function addByCode(raw){
 var c=String(raw||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(c.length!==12){toast('الكود 12 حرف ورقم');return false}
 if(c===myCode()){toast('ده كودك انت');return false}
 if(findF(c)){toast('هو صاحبك بالفعل');return false}
 if(!client||!client.connected){toast('مفيش اتصال بالنت دلوقتي');return false}
 var s=sent();s[c]=Date.now();
 var ks=Object.keys(s);if(ks.length>20){delete s[ks[0]]}
 setPref('fsent',s);pub(c,{t:'req'});toast('اتبعت الطلب. لازم صاحبك يقبل وهو فاتح اللعبة');return true;
}
function removeF(c){saveList(list().filter(function(x){return x.code!==c}));pub(c,{t:'rm'});delete online[c];drawPage()}
function resetCode(){
 list().forEach(function(f){pub(f.code,{t:'rm'})});
 saveList([]);setPref('fsent',{});online={};pending=[];
 var old=myCode();setPref('fcode',rid(12));
 try{if(client){client.unsubscribe('lmma/v1/f/'+old);client.subscribe('lmma/v1/f/'+myCode(),function(){})}}catch(e){}
 drawPage();toast('اتغير الكود واتمسحت قايمة الأصحاب');
}
// ---- settings page ----
function pageHtml(){
 var code=myCode(),l=list();
 var h='<div class="card" style="text-align:center;background:#e4eef2;padding:14px"><div style="font-size:13px;opacity:.7">كود صاحبك بتاعك، ادّيه لأصحابك بس</div><div id="fc" style="font-size:26px;font-weight:800;letter-spacing:2px;margin:6px 0;direction:ltr">'+fmt(code)+'</div><div style="display:flex;gap:10px;justify-content:center"><button class="btn y" id="fsh" style="width:auto;padding:8px 18px;font-size:15px">شارك</button><button class="btn ghost" id="fcp" style="width:auto;padding:8px 18px;font-size:15px">انسخ</button></div></div>'
 +'<div class="card" style="padding:12px;display:flex;flex-direction:column;gap:8px"><b style="font-size:16px">ضيف صاحب</b><input class="txt" id="fin" maxlength="16" placeholder="اكتب كود صاحبك" style="text-align:center;letter-spacing:2px;text-transform:uppercase"><button class="btn y" id="fadd" style="padding:9px">ابعت طلب</button></div>';
 if(pending.length)h+='<b style="font-size:16px">طلبات الصداقة</b>'+pending.map(function(p){return '<div class="listcard"><button class="btn ghost" data-rf="'+p.code+'" style="width:auto;padding:5px 12px;font-size:13px">رفض</button><button class="btn y" data-ac="'+p.code+'" style="width:auto;padding:5px 12px;font-size:13px">قبول</button><div class="nm">'+esc(p.name)+'</div>'+playerAv(p,40)+'</div>'}).join('');
 h+='<b style="font-size:16px">أصحابي <span style="font-size:13px;opacity:.6">'+l.length+'</span></b>';
 h+=l.length?l.map(function(f){var on=isOnline(f.code);return '<div class="listcard"><button class="xbtn" data-rm="'+f.code+'"><svg viewBox="0 0 24 24" width="13" height="13" style="display:block"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg></button><span style="display:flex;align-items:center;gap:5px;font-size:12px;font-weight:800;opacity:.8"><i style="width:11px;height:11px;border-radius:50%;background:'+(on?'#3ddc97':'#c9c3b3')+';border:2px solid #0d2b2a;display:inline-block"></i>'+(on?'أونلاين':'مش أونلاين')+'</span><div class="nm">'+esc(f.name)+'</div>'+playerAv(f,40)+'</div>'}).join(''):'<div class="note">لسه مفيش أصحاب. ابعت كودك لصاحبك أو اكتب كوده.</div>';
 h+='<button class="btn ghost" id="frs" style="padding:9px">غيّر كودي (بيمسح الأصحاب)</button>'
 +'<div class="note">الأصحاب والدعوات بتشتغل بس لما اللعبة تكون فاتحة عند صاحبك. مفيش إشعارات. اللعبة بتبعت الاسم الأول والشخصية والكود بس على سيرفر عام، فمتدّيش كودك لحد متعرفوش.</div>';
 return h;
}
function drawPage(){
 if(!pageEl||!document.body.contains(pageEl))return;
 var host=pageEl.querySelector('#fbody');if(!host)return;
 var ae=document.activeElement,keep=ae&&ae.id==='fin'?ae.value:null;
 host.innerHTML=pageHtml();drawPixAvatars(host);
 var code=myCode();
 host.querySelector('#fcp').onclick=function(){copyText(fmt(code))};
 host.querySelector('#fsh').onclick=function(){shareText('أضفني صاحب في اللمة، كودي: '+fmt(code))};
 var inp=host.querySelector('#fin');if(keep!==null){inp.value=keep;inp.focus()}
 host.querySelector('#fadd').onclick=function(){if(addByCode(inp.value))inp.value=''};
 host.querySelectorAll('[data-ac]').forEach(function(b){b.onclick=function(){accept(b.dataset.ac)}});
 host.querySelectorAll('[data-rf]').forEach(function(b){b.onclick=function(){refuse(b.dataset.rf)}});
 host.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){removeF(b.dataset.rm)}});
 host.querySelector('#frs').onclick=function(){confirmReset()};
}
function confirmReset(){
 var bg=document.createElement('div');bg.className='modalbg';
 bg.innerHTML='<div class="modal" style="text-align:center"><h1 style="font-size:19px">تغيّر كودك؟</h1><div class="note">هيتمسح كل أصحابك وهيتبلغوا، ولازم تضيفوا بعض تاني بالكود الجديد.</div><button class="btn y" id="yes">آه، غيّره</button><button class="btn ghost" id="no">لأ</button></div>';
 stage.appendChild(bg);bg.querySelector('#no').onclick=function(){bg.remove()};bg.querySelector('#yes').onclick=function(){bg.remove();resetCode()};
}
function openPage(){
 setPref('fr_on',true);start();
 pageEl=setPage('الأصحاب','<div id="fbody" style="display:flex;flex-direction:column;gap:12px"></div>');
 drawPage();
}
// ---- invite from lobby ----
function inviteModal(room,game){
 var l=list(),bg=document.createElement('div');bg.className='modalbg';
 bg.innerHTML='<div class="modal"><h1 style="font-size:19px;text-align:center">ادعي صاحب</h1><div id="il" style="display:flex;flex-direction:column;gap:8px;max-height:50vh;overflow-y:auto"></div><button class="btn ghost" id="cl">قفل</button></div>';
 stage.appendChild(bg);
 var il=bg.querySelector('#il');
 function draw(){
  il.innerHTML=l.length?l.map(function(f){var on=isOnline(f.code);return '<div class="listcard" data-c="'+f.code+'" style="cursor:pointer;opacity:'+(on?1:.55)+'"><span style="font-size:12px;font-weight:800;display:flex;align-items:center;gap:5px"><i style="width:11px;height:11px;border-radius:50%;background:'+(on?'#3ddc97':'#c9c3b3')+';border:2px solid #0d2b2a;display:inline-block"></i>'+(on?'ادعيه':'مش أونلاين')+'</span><div class="nm">'+esc(f.name)+'</div>'+playerAv(f,40)+'</div>'}).join(''):'<div class="note">مفيش أصحاب لسه. ضيفهم من الإعدادات > الأصحاب.</div>';
  drawPixAvatars(il);
  il.querySelectorAll('[data-c]').forEach(function(r){r.onclick=function(){var c=r.dataset.c;if(!isOnline(c)){toast('صاحبك مش أونلاين دلوقتي');return}pub(c,{t:'inv',room:room,game:game});toast('اتبعتت الدعوة');vibrate(30)}});
 }
 draw();var t=setInterval(function(){if(!document.body.contains(bg)){clearInterval(t);return}draw()},3000);
 bg.querySelector('#cl').onclick=function(){bg.remove()};bg.onclick=function(e){if(e.target===bg)bg.remove()};
}
function init(){if(pref('fr_on',false)||list().length)start()}
return {init:init,openPage:openPage,inviteModal:inviteModal,start:start};
})();
