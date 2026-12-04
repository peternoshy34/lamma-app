// سمعني كدا تاني أونلاين - host picks and resolves each clip, everyone answers on their own phone
var SongOnline=(function(){
var O=null;
function room(){return Online.room()}
function isHost(){return room().isHost}
function allPlayers(){var r=room();return r.isHost?[r.me].concat(r.players):r.players}
function fp(pid){return allPlayers().find(function(p){return p.pid===pid})||Online.gone().find(function(p){return p.pid===pid})||{pid:pid,name:'لاعب',av:'px:0'}}
function leaveBtn(el){var b=el.querySelector('[data-act]');if(b)b.onclick=function(){SongGame.stopAudio();Online.leave();showHub()}}
var T='سمعني كدا تاني · أونلاين';
function wait(msg){var el=div(frame(bar(T)+'<div class="center" style="flex:1"><div class="note" style="font-size:15px">'+msg+'</div></div>'));render(el);leaveBtn(el)}
function start(){
 O={scores:{},q:0,gen:['all'],secs:5,n:10,cur:null,ans:{}};
 allPlayers().forEach(function(p){O.scores[p.pid]=0});
 handlers();
 var r=room();
 if(r.isHost){r.client.subscribe('lmma/v1/'+r.code+'/p/HOST',function(){});setupScreen()}
 else wait('صاحب الأوضة بيجهز اللعبة...');
}
function setupScreen(){
 var el=div(frame(bar(T)+'<h1 style="font-size:24px">إعدادات اللعبة</h1><div class="card" style="background:#fff"><b style="font-size:16px">نوع الأغاني</b><div id="gn" style="margin-top:6px"></div></div>'+
  '<div class="card" style="background:#fff"><div class="row"><b style="font-size:16px;flex:1">مدة المقطع</b><div id="sc"></div></div><div class="row" style="margin-top:8px"><b style="font-size:16px;flex:1">عدد الأغاني</b><div id="nc"></div></div></div>'+
  '<div class="note">الكل بيسمع نفس المقطع على موبايله · الأسرع في الإجابة الصح بياخد 100 · الباقي 75</div><div style="flex:1"></div><button class="btn y" id="go">ابدأ</button>'));
 render(el);leaveBtn(el);
 function draw(){
  el.querySelector('#gn').innerHTML=SongGame.GEN.map(function(c){return '<button class="chip'+(O.gen.indexOf(c.k)>=0?' on':'')+'" data-g="'+c.k+'">'+c.l+'</button>'}).join('');
  el.querySelector('#sc').innerHTML=[3,5,8].map(function(n){return '<button class="chip'+(O.secs===n?' on':'')+'" data-s="'+n+'">'+n+' ث</button>'}).join('');
  el.querySelector('#nc').innerHTML=[5,10,15].map(function(n){return '<button class="chip'+(O.n===n?' on':'')+'" data-n="'+n+'">'+n+'</button>'}).join('');
  el.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){var k=b.dataset.g;if(k==='all')O.gen=['all'];else{O.gen=O.gen.filter(function(x){return x!=='all'});var i=O.gen.indexOf(k);if(i>=0)O.gen.splice(i,1);else O.gen.push(k);if(!O.gen.length)O.gen=['all']}draw()}});
  el.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){O.secs=+b.dataset.s;draw()}});
  el.querySelectorAll('[data-n]').forEach(function(b){b.onclick=function(){O.n=+b.dataset.n;draw()}});
 }
 draw();
 el.querySelector('#go').onclick=function(){O.list=shuffle(SongGame.pool(O.gen));Online.broadcast({t:'sgsetup',n:O.n,secs:O.secs});nextQ()};
}
function nextQ(){
 if(O.q>=O.n)return over(true);
 wait('بجهّز المقطع...');Online.broadcast({t:'sgload',q:O.q+1,n:O.n});
 SongGame.findClip(O.list,8,function(it,url){
  if(!it){Online.broadcast({t:'sgfail'});toast('مش قادر أحمّل مقاطع');return over(true)}
  var m={t:'sgq',q:O.q,n:O.n,secs:O.secs,url:url,ch:SongGame.choices(it),ans:null};
  O.cur={m:m,it:it,got:{},done:false,t0:Date.now()};
  O.ans={};
  Online.broadcast({t:'sgq',q:m.q,n:m.n,secs:m.secs,url:url,ch:m.ch});
  showQ(m);
  O.cur.to=setTimeout(function(){finish()},m.secs*1000+22000);
 });
}
function showQ(m){
 O.stage='q';O.my=null;
 var answered=false;
 var el=div(frame(bar(T)+
  '<div class="row" style="justify-content:space-between"><span class="pill on">سؤال '+(m.q+1)+' من '+m.n+'</span><span class="pill" id="cnt"></span></div>'+
  '<div class="center" style="gap:8px;margin:6px 0"><div id="vin" style="width:116px;height:116px;animation:sgspin 1.6s linear infinite">'+songIcon(116)+'</div><div id="st" class="note" style="font-size:14px">بيشتغل...</div></div>'+
  '<button class="chip" id="rp" style="margin:0;padding:10px">اسمع تاني</button>'+
  '<div id="ans" style="display:flex;flex-direction:column;gap:9px;margin-top:6px;flex:1">'+m.ch.map(function(c,i){return '<button class="opt" data-i="'+i+'" style="font-size:19px;font-weight:800;padding:15px">'+esc(c)+'</button>'}).join('')+'</div>'));
 render(el);leaveBtn(el);
 var st=el.querySelector('#st'),vin=el.querySelector('#vin');
 function pl(){vin.style.animation='sgspin 1.6s linear infinite';st.textContent='بيشتغل...';SongGame.playClip(m.url,m.secs,function(){vin.style.animation='none';st.textContent='خلص المقطع'},function(){st.textContent='دوس اسمع تاني'})}
 pl();el.querySelector('#rp').onclick=pl;
 el.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){
  if(answered)return;answered=true;vibrate(25);var i=+b.dataset.i;
  el.querySelectorAll('.opt').forEach(function(x){x.disabled=true;x.classList.toggle('sel',x===b)});
  el.querySelector('#st').textContent='اتسجلت إجابتك · مستنيين الباقي';SongGame.stopAudio();vin.style.animation='none';
  var a={t:'sgans',q:m.q,c:m.ch[i]};
  if(isHost())onAns(a,room().me.pid||'HOSTME');else Online.send('p',a,'HOST');
 }});
}
function myPid(){var r=room();return r.pid}
function onAns(a,pid){
 if(!isHost()||!O.cur||O.cur.done||a.q!==O.cur.m.q)return;
 pid=pid==='HOSTME'?myPid():pid;
 if(O.ans[pid])return;O.ans[pid]={c:a.c,at:Date.now()};
 var need=allPlayers().length;if(Object.keys(O.ans).length>=need)finish();
}
function finish(){
 if(!O.cur||O.cur.done)return;O.cur.done=true;clearTimeout(O.cur.to);
 var it=O.cur.it,res={},order=Object.keys(O.ans).filter(function(p){return SongGame.isOk(O.ans[p].c,it)}).sort(function(a,b){return O.ans[a].at-O.ans[b].at});
 allPlayers().forEach(function(p){var a=O.ans[p.pid],ok=!!a&&SongGame.isOk(a.c,it),pts=0;if(ok)pts=order[0]===p.pid?100:75;O.scores[p.pid]=(O.scores[p.pid]||0)+pts;res[p.pid]={ok:ok,pts:pts,c:a?a.c:null}});
 O.q++;
 var m={t:'sgres',who:SongGame.whoText(it),title:it[3],res:res,scores:O.scores,last:O.q>=O.n};
 Online.broadcast(m);showRes(m);
}
function showRes(m){
 SongGame.stopAudio();O.scores=m.scores;O.stage='res';
 var me=res(m),ps=allPlayers();
 var rows=ps.map(function(p){var r=m.res[p.pid]||{ok:false,pts:0};return {p:p,r:r}}).sort(function(a,b){return b.r.pts-a.r.pts});
 var el=div(frame(bar(T)+
  '<div class="center" style="gap:6px"><div class="tagpill pop" style="font-size:20px;padding:9px 24px;background:'+(me.ok?'#7fd873':'#ff8fa3')+'">'+(me.ok?'صح! +'+me.pts:'غلط')+'</div><div class="note">كانت</div><h1 style="font-size:28px;text-align:center">'+esc(m.who)+'</h1><div dir="ltr" style="font-size:15px;font-weight:700;opacity:.7">'+esc(m.title)+'</div></div>'+
  '<div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;overflow:auto;flex:1">'+rows.map(function(x){return '<div class="listcard" style="padding:5px 10px">'+playerAv(x.p,32)+'<div class="nm" style="font-size:15px">'+esc(x.p.name)+'</div><b style="color:'+(x.r.ok?'#1c9b6c':'#8a84a0')+'">'+(x.r.ok?'+'+x.r.pts:'0')+'</b><b style="min-width:46px;text-align:left">'+(m.scores[x.p.pid]||0)+'</b></div>'}).join('')+'</div>'+
  (isHost()?'<button class="btn y" id="nx" style="margin-top:8px">'+(m.last?'النتيجة النهائية':'السؤال الجاي')+'</button>':'<div class="note" style="margin-top:8px">مستنيين صاحب الأوضة...</div>')));
 render(el);leaveBtn(el);
 var nx=el.querySelector('#nx');if(nx)nx.onclick=nextQ;
}
function res(m){return m.res[myPid()]||{ok:false,pts:0}}
function over(send){
 SongGame.stopAudio();
 var ps=allPlayers().map(function(p){return {p:p,delta:0,score:O.scores[p.pid]||0}});
 Online.gone().forEach(function(p){ps.push({p:{name:p.name+' (خرج)',av:p.av},delta:0,score:O.scores[p.pid]||0})});
 if(send&&isHost())Online.broadcast({t:'sgover',scores:O.scores});
 ps.sort(function(a,b){return b.score-a.score});try{sfx('win')}catch(e){}
 var el=div(frame('<div class="bar"><span></span><span class="pill on">خلصت اللعبة!</span></div><div class="center" style="flex:1;gap:12px"><div class="note">الفايز</div><h1 style="font-size:30px">'+esc(ps[0].p.name)+'</h1>'+rankHTML(ps)+'<button class="btn y" id="home">رجوع للألعاب</button></div>'));
 render(el);el.querySelector('#home').onclick=function(){Online.leave();showHub()};
}
function handlers(){
 Online.on('sgsetup',function(m){if(isHost())return;O.n=m.n;O.secs=m.secs});
 Online.on('sgload',function(m){if(isHost())return;wait('بجهّز المقطع... '+m.q+' من '+m.n)});
 Online.on('sgq',function(m){if(isHost())return;O.cur={m:m};showQ(m)});
 Online.on('sgans',function(m){if(isHost())onAns(m,m.pid)});
 Online.on('sgres',function(m){if(isHost())return;showRes(m)});
 Online.on('sgfail',function(){if(!isHost())toast('مش قادرين نحمّل مقاطع')});
 Online.on('sgover',function(m){if(isHost())return;O.scores=m.scores;over(false)});
 Online.on('leave',function(m){if(!isHost()||!O)return;
  if(allPlayers().length<2){toast('اللاعبين بقوا أقل من 2، اللعبة خلصت');return over(true)}
  if(O.cur&&!O.cur.done){var need=allPlayers().length;if(Object.keys(O.ans).filter(function(p){return fp(p)}).length>=need)finish()}});
}
return {start:start};
})();
