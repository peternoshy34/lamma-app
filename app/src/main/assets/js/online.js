// اللمة أونلاين - rooms over public MQTT (WSS). No accounts, no personal data:
// only first name, avatar id and game state ever leave the device.
var Online=(function(){
var BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
var AL='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function rid(n){var s='';for(var i=0;i<n;i++)s+=AL[Math.floor(Math.random()*AL.length)];return s}
var R=null; // {client, code, isHost, pid, players:[], game, onLobby, handlers:{}}
function topic(code,ch){return 'lmma/v1/'+code+'/'+ch}
function connect(cb,code){
 var url=BROKERS[0], tried=0, pre=rid(8);
 function attempt(){
  var c=mqtt.connect(url,{connectTimeout:8000,reconnectPeriod:3000,protocolVersion:4,will:{topic:topic(code,'b'),payload:JSON.stringify({t:'leave',pid:pre,x:1}),qos:0,retain:false}});
  var done=false;
  c.on('connect',function(){if(!done){done=true;cb(null,c,pre)}});
  c.on('error',function(){if(!done){done=true;c.end(true);tried++;if(tried<BROKERS.length){url=BROKERS[tried];attempt()}else cb(new Error('no broker'))}});
  setTimeout(function(){if(!done){done=true;try{c.end(true)}catch(e){}tried++;if(tried<BROKERS.length){url=BROKERS[tried];attempt()}else cb(new Error('timeout'))}},9000);
 }
 attempt();
}
function send(ch,msg,to){if(!R)return;msg.pid=R.pid;R.client.publish(topic(R.code,ch)+(to?'/'+to:''),JSON.stringify(msg),{qos:0})}
function broadcast(msg){send('b',msg)}
function leave(){
 if(!R)return;
 try{broadcast({t:'leave',pid:R.pid});R.client.end(true)}catch(e){}
 R=null;
}
function setupClient(c,code,isHost,game,me,pid){
 R={client:c,code:code,isHost:isHost,pid:pid||rid(8),players:[],game:game,me:me,handlers:{},gone:{}};
 c.subscribe(topic(code,'b'),function(){});
 if(isHost)c.subscribe(topic(code,'p')+'/HOST',function(){});
 c.subscribe(topic(code,'p')+'/'+R.pid,function(){});
 c.on('message',function(tp,payload){
  var m;try{m=JSON.parse(payload.toString())}catch(e){return}
  if(m.pid===R.pid)return; // own echo
  try{route(m,tp)}catch(e){if(window.onerror)window.onerror('ROUTE '+e.message+' '+(e.stack||'').split('\n')[1],'',0);else throw e}
 });
}
function route(m,tp){
 if(!R)return;
 if(m.t==='join'&&R.isHost&&R.started){broadcast({t:'kick',pid:m.pid,late:1});return}
 if(m.t==='join'&&R.isHost){
  if(!R.players.some(function(p){return p.pid===m.pid})){
   R.players.push({pid:m.pid,name:String(m.name||'لاعب').slice(0,12),av:m.av,rd:0});
   broadcast({t:'lobby',players:R.players.concat([R.me]).map(function(p){return{pid:p.pid,name:p.name,av:p.av,rd:p.rd?1:0,h:p===R.me?1:0}})});
  }
 }else if(m.t==='lobby'&&!R.isHost){
  R.players=m.players||[];
 }else if(m.t==='rdy'&&R.isHost){
  var pp=R.players.find(function(p){return p.pid===m.pid});
  if(pp){pp.rd=m.on?1:0;broadcast({t:'lobby',players:R.players.concat([R.me]).map(function(p){return{pid:p.pid,name:p.name,av:p.av,rd:p.rd?1:0,h:p===R.me?1:0}})})}
 }else if(m.t==='leave'){
  var lp=R.players.find(function(p){return p.pid===m.pid});
  if(lp){R.gone[lp.pid]={pid:lp.pid,name:lp.name,av:lp.av};try{toast(lp.name+' خرج')}catch(e){}
   if(lp.h&&!R.isHost){setTimeout(function(){leave();try{toast('الهوست خرج، الأوضة اتقفلت')}catch(e){}showHub()},900);return}}
  R.players=R.players.filter(function(p){return p.pid!==m.pid});
  if(R.isHost)broadcast({t:'lobby',players:R.players.concat([R.me]).map(function(p){return{pid:p.pid,name:p.name,av:p.av,rd:p.rd?1:0,h:p===R.me?1:0}})});
 }
 if(R.handlers[m.t])R.handlers[m.t](m,tp);
 if(R.onLobby&&(m.t==='join'||m.t==='lobby'||m.t==='leave'||m.t==='rdy'))R.onLobby();
}
function on(t,fn){if(R)R.handlers[t]=fn}
// ---- lobby UI ----
function lobby(isHost,code,game,me,onStart){
 var CK='<svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="11" fill="#3ddc97" stroke="#0d2b2a" stroke-width="2"/><path d="M6.5 12.5l3.8 3.8 7.2-7.6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 if(isHost)R.me.rd=1;
 var h=frame(bar('أونلاين · '+gameName(game))+
  '<div class="card" style="text-align:center;background:#e4eef2;padding:16px">'+
  '<div style="font-size:13px;opacity:.7">كود الأوضة - ابعته لصحابك</div>'+
  '<div style="font-size:40px;font-weight:800;letter-spacing:3px;margin:6px 0" id="code">'+code.slice(0,4)+'-'+code.slice(4)+'</div>'+
  '<div style="display:flex;gap:10px;justify-content:center"><button class="btn y" id="shr" style="padding:8px 20px;font-size:15px;width:auto">شارك الكود</button><button class="btn ghost" id="copy" style="padding:8px 18px;font-size:15px;width:auto">انسخ الكود</button></div>'+(isHost?'<button class="btn ghost" id="invf" style="padding:8px 18px;font-size:15px;width:auto;margin-top:8px">ادعي صاحب</button>':'')+'</div>'+
  '<h1 style="font-size:19px">اللي في الأوضة <span id="cnt" style="font-size:13px;opacity:.6"></span></h1>'+
  '<div id="plist" style="display:flex;flex-direction:column;gap:8px"></div>'+
  '<div class="card" style="padding:10px;gap:8px;display:flex;flex-direction:column"><b style="font-size:15px">شات الأوضة</b><div id="chl" style="height:120px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;font-size:14px"></div><div style="display:flex;gap:6px"><input id="chi" maxlength="80" placeholder="اكتب رسالة..." style="flex:1;min-width:0;border:3px solid #0d2b2a;border-radius:99px;padding:8px 14px;font-family:inherit;font-size:15px"><button class="btn y" id="chs" style="width:auto;padding:8px 18px;font-size:15px">ابعت</button></div></div>'+
  '<div class="note">اللعب أونلاين بيشتغل عن طريق سيرفر عام مجاني - مفيش حسابات ولا بيانات شخصية بتتبعت غير الاسم الأول والشخصية</div>'+
  '<div style="flex:1"></div>'+
  (isHost?'<button class="btn y" id="start" disabled>ابدأ اللعبة (لازم '+(game==='spy'?3:2)+'+)</button>':'<div class="note" style="text-align:center" id="waitmsg">مستنيين صاحب الأوضة يبدأ...</div>'));
 var el=div(h);render(el);
 function refresh(){
  var all=R.isHost?[R.me].concat(R.players):R.players;
  el.querySelector('#cnt').textContent=all.length+'/8';
  el.querySelector('#plist').innerHTML=all.map(function(p){var isH=(R.isHost&&p.pid===R.pid)||p.h,rd=isH||p.rd,mine=p.pid===R.pid;
   var st2=mine&&!isH?'<button class="btn '+(p.rd?'y':'ghost')+'" id="rdyb" aria-label="استعداد" style="width:auto;padding:5px 12px;font-size:13px;min-width:78px;display:flex;align-items:center;justify-content:center">'+(p.rd?CK:'استعداد')+'</button>':(rd?CK:'<span style="font-size:11px;opacity:.55;font-weight:800">مش جاهز</span>');
   return '<div class="listcard">'+(R.isHost&&p.pid!==R.pid?'<button class="xbtn" data-k="'+p.pid+'"><svg viewBox="0 0 24 24" width="13" height="13" style="display:block"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg></button>':'<span style="width:34px"></span>')+st2+'<div class="nm">'+esc(p.name)+(p.pid===R.pid?' (انت)':'')+(isH?' <span class="tagpill" style="font-size:11px;padding:2px 8px;background:#f2b01e">الهوست</span>':'')+'</div>'+playerAv(p,44)+'</div>'}).join('');
  var rb=el.querySelector('#rdyb');if(rb)rb.onclick=function(){var me2=R.players.find(function(q){return q.pid===R.pid});var on=!(me2&&me2.rd);if(me2)me2.rd=on?1:0;send('p',{t:'rdy',on:on?1:0},'HOST');refresh();vibrate(20)};
  el.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){broadcast({t:'kick',pid:b.dataset.k});R.players=R.players.filter(function(p){return p.pid!==b.dataset.k});sendLobby()}});
  if(isHost){var n=1+R.players.length;var st=el.querySelector('#start');var mn=(game==='spy'?3:2);var allr=R.players.every(function(q){return q.rd});st.disabled=n<mn||!allr;st.textContent=n<mn?'ابدأ اللعبة (لازم '+mn+'+)':(!allr?'منتظرين الكل يجهز':'ابدأ اللعبة ('+n+' لاعبين)')}
 }
 function sendLobby(){broadcast({t:'lobby',players:[R.me].concat(R.players).map(function(p){return{pid:p.pid,name:p.name,av:p.av,rd:p.rd?1:0,h:p===R.me?1:0}})})}
 R.onLobby=refresh;refresh();
 var chl=el.querySelector('#chl'),lastSend=0,lastIn={};
 function addMsg(p,t,mine){var d=document.createElement('div');d.style.cssText='display:flex;align-items:center;gap:6px;background:'+(mine?'#fbeccc':'#fff')+';border:2px solid #0d2b2a;border-radius:14px;padding:4px 8px';d.innerHTML=avt(p.av,22)+'<b style="flex:none">'+esc(p.name||'')+':</b><span style="word-break:break-word">'+esc(t)+'</span>';chl.appendChild(d);while(chl.children.length>40)chl.removeChild(chl.firstChild);chl.scrollTop=chl.scrollHeight}
 function sendChat(){var i=el.querySelector('#chi'),t=i.value.trim().slice(0,80);if(!t)return;var now=Date.now();if(now-lastSend<1500){toast('براحة شوية');return}lastSend=now;i.value='';broadcast({t:'chat',text:t,name:R.me.name,av:R.me.av});addMsg(R.me,t,true)}
 el.querySelector('#chs').onclick=sendChat;el.querySelector('#chi').onkeydown=function(e){if(e.key==='Enter')sendChat()};
 on('chat',function(m){var now=Date.now();if(now-(lastIn[m.pid]||0)<700)return;lastIn[m.pid]=now;var all=R.isHost?[R.me].concat(R.players):R.players;var p=all.find(function(q){return q.pid===m.pid})||{name:m.name,av:m.av};addMsg({name:String(p.name||m.name||'').slice(0,12),av:p.av},String(m.text||'').slice(0,80),false)});
 var iv=el.querySelector('#invf');if(iv)iv.onclick=function(){Friends.inviteModal(code,game)};
 el.querySelector('#copy').onclick=function(){copyText(code.slice(0,4)+'-'+code.slice(4))};
 el.querySelector('#shr').onclick=function(){shareText('تعالى العب معايا في اللمة، كود الأوضة: '+code.slice(0,4)+'-'+code.slice(4))};
 if(isHost)el.querySelector('#start').onclick=function(){R.started=true;broadcast({t:'start'});onStart()};
 else on('start',function(){onStart()});
 on('kick',function(m){if(m.pid===R.pid){leave();toast(m.late?'اللعبة بدأت بالفعل، مينفعش تدخل دلوقتي':'اتشلت من الأوضة');showHub()}});
 el.querySelector('[data-act]').onclick=function(){leave();showHub()};
}
function myProfile(){var p=pref('profile',null);return (p&&p.name)?p:(S.players[0]||{name:'أنا',av:PHOTOS[0]})}
function hostRoom(game,onStart,forceCode){
 var me=myProfile();
 toast('بيتم إنشاء الأوضة...');
 var code=forceCode||rid(9);
 connect(function(err,c,pre){
  if(err){toast('مفيش نت أو السيرفر مش متاح - جرب تاني');return}
  setupClient(c,code,true,game,{pid:null,name:me.name,av:me.av,score:0},pre);
  R.me.pid=R.pid;
  lobby(true,code,game,R.me,onStart);
 },code);
}
function joinRoom(game,code,onStart){
 code=(code||'').replace(/[^A-Z0-9]/gi,'').toUpperCase();
 if(code.length!==9){toast('الكود 9 حروف وأرقام');return}
 var me=myProfile();
 toast('بدخول الأوضة...');
 connect(function(err,c,pre){
  if(err){toast('مفيش نت أو السيرفر مش متاح - جرب تاني');return}
  setupClient(c,code,false,game,{pid:null,name:me.name,av:me.av,score:0},pre);
  R.me.pid=R.pid;
  lobby(false,code,game,R.me,onStart);
  broadcast({t:'join',pid:R.pid,name:me.name,av:me.av});
 },code);
}
// entry: host or join picker
function entry(game,onStart){
 var h=frame(bar('لعب أونلاين')+
  '<h1 style="font-size:24px">عايز تعمل إيه؟</h1>'+
  '<div class="card" id="mk" style="background:#e3f1ec;cursor:pointer"><div class="row"><div class="ic">'+ui('globe',26)+'</div><div style="flex:1"><b style="font-size:20px">اعمل أوضة جديدة</b><div style="font-size:12px;opacity:.75">هتاخد كود تبعته لصحابك يدخلوا بيه</div></div></div></div>'+
  '<div class="card" id="jn" style="background:#e4eef2;cursor:pointer"><div class="row"><div class="ic">'+ui('user',26)+'</div><div style="flex:1"><b style="font-size:20px">ادخل أوضة بكود</b><div style="font-size:12px;opacity:.75">صاحبك عمل أوضة وادّاك الكود</div></div></div></div>'+
  '<input class="txt" id="code" maxlength="11" placeholder="اكتب الكود هنا" style="text-align:center;display:none;font-size:22px;letter-spacing:2px;text-transform:uppercase">'+
  '<div style="flex:1"></div>');
 var el=div(h);render(el);
 el.querySelector('#mk').onclick=function(){hostRoom(game,onStart)};
 el.querySelector('#jn').onclick=function(){var i=el.querySelector('#code');i.style.display='block';i.focus();i.onkeydown=function(e){if(e.key==='Enter')joinRoom(game,i.value,onStart)};if(el.querySelector('#gobtn'))return;
  var b=document.createElement('button');b.className='btn y';b.id='gobtn';b.textContent='ادخل';b.style.marginTop='10px';b.onclick=function(){joinRoom(game,i.value,onStart)};el.appendChild(b)};
 el.querySelector('[data-act]').onclick=showHub;
}
function gone(){return R?Object.keys(R.gone||{}).map(function(k){return R.gone[k]}):[]}
return {gone:gone,entry:entry,hostRoom:hostRoom,joinRoom:joinRoom,leave:leave,on:on,broadcast:broadcast,send:send,room:function(){return R}};
})();
