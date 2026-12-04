// مين الجاسوس؟ أونلاين - host-authoritative sync over Online rooms
var SpyOnline=(function(){
var O=null; // online game state
function me(){return Online.room().me}
function isHost(){return Online.room().isHost}
function allPlayers(){var r=Online.room();return r.isHost?[r.me].concat(r.players):r.players}
function findPlayer(pid){return allPlayers().find(function(p){return p.pid===pid})||Online.gone().find(function(p){return p.pid===pid})||{pid:pid,name:'لاعب',av:'px:0'}}
// host starts after lobby
function hostStart(){
 O={cats:[],mode:'timer',dur:120,bags:{},round:0,rounds:Math.max(1,Math.min(12,pref('rounds',allPlayers().length))),scores:{}};
 allPlayers().forEach(function(p){O.scores[p.pid]=0});
 categoriesHost();
}
function drawWord(cat){if(!O.bags[cat]||!O.bags[cat].length)O.bags[cat]=shuffle(SPYWORDS[cat]);return O.bags[cat].pop()}
// ---- HOST: pick categories + mode (same UI as offline, then broadcast) ----
function categoriesHost(){
 var h=frame(bar('أونلاين · الأقسام')+
  '<h1 style="font-size:24px">اختار الأقسام</h1><div class="note">كل الموبايلات هتشوف اختيارك</div>'+
  '<div class="g" id="cg" style="overflow-y:auto;flex:1;min-height:0"></div>'+
  '<button class="btn y" id="go" disabled>يلا نبدأ</button>','#e3f1ec');
 var el=div(h);render(el);
 var cg=el.querySelector('#cg');
 cg.innerHTML=SpyGame.SCATS.map(function(c){return '<div class="t" data-k="'+c.k+'" style="background:'+c.bg+'"><div class="e">'+c.icon+'</div>'+c.n+'</div>'}).join('');
 var sel={};
 function ref(){var n=Object.keys(sel).length;el.querySelector('#go').disabled=!n;cg.querySelectorAll('.t').forEach(function(t){t.classList.toggle('on',!!sel[t.dataset.k])})}
 cg.querySelectorAll('.t').forEach(function(t){t.onclick=function(){var k=t.dataset.k;sel[k]?delete sel[k]:sel[k]=1;ref()}});
 el.querySelector('#go').onclick=function(){O.cats=Object.keys(sel);modeHost()};
 el.querySelector('[data-act]').onclick=function(){Online.leave();showHub()};
}
function modeHost(){
 var h=frame(bar('أونلاين · النظام')+
  '<h1 style="font-size:24px">نظام الجولة</h1>'+
  '<div class="card" style="background:#fbeccc"><b style="font-size:19px">بالتايمر</b><div style="margin-top:8px">'+[60,120,180,300].map(function(v){return '<button class="chip'+(O.dur===v?' on':'')+'" data-d="'+v+'">'+(v/60)+' د</button>'}).join(' ')+'</div></div>'+
  roundsCard(O.rounds)+
  '<div style="flex:1"></div><button class="btn y" id="go">ابدأ أول جولة</button>');
 var el=div(h);render(el);bindRounds(el,O.rounds,function(v){O.rounds=v;setPref('rounds',v)});
 el.querySelectorAll('[data-d]').forEach(function(c){c.onclick=function(){O.dur=+c.dataset.d;el.querySelectorAll('[data-d]').forEach(function(x){x.classList.toggle('on',x===c)})}});
 el.querySelector('#go').onclick=function(){Online.broadcast({t:'setup',cats:O.cats,mode:O.mode,dur:O.dur,rounds:O.rounds});startRound()};
 el.querySelector('[data-act]').onclick=function(){Online.leave();showHub()};
}
// ---- HOST: round setup - pick spy+word, deliver roles privately ----
function startRound(){
 O.round++;O.phase='talk';
 var ps=allPlayers();
 O.spyPid=ps[Math.floor(Math.random()*ps.length)].pid;
 O.cat=O.cats[Math.floor(Math.random()*O.cats.length)];
 O.word=drawWord(O.cat);
 O.votes={};
 ps.forEach(function(p){
  var msg={t:'role',round:O.round,cat:O.cat,word:p.pid===O.spyPid?null:O.word};
  if(p.pid===Online.room().pid){O.myRole=msg}else{Online.send('p',msg,p.pid)}
 });
 myReveal(true);
}
function myReveal(host){
 var r=O.myRole,isSpy=!(r&&r.word);
 scratchReveal({pill:'الجولة '+O.round+' · أونلاين',top:'<div class="note">ده كارتك انت بس</div>'},SpyGame.roleCard(isSpy,r&&r.word,O.cat),'فهمت · كمّل',function(){talkScreen(host)});
}
// ---- EVERYONE: talk screen (timer or questions) ----
function talkScreen(host){
 var myrole=O.myRole;
 var h=frame(bar('الجولة '+O.round+' · أونلاين')+
  '<h1 style="text-align:center;font-size:22px;margin-top:2px">اتكلموا من غير ما حد يقول الكلمة</h1>'+
  '<div class="card" style="text-align:center;background:#e3f1ec;padding:12px"><div style="font-size:13px;opacity:.7">القسم</div><div style="font-size:26px;font-weight:800">'+esc(O.cat)+'</div><div style="font-size:12px;font-weight:700;opacity:.65">'+(myrole&&myrole.word?'الكلمة عندك في الكارت تحت':'انت الجاسوس - خمّن من كلامهم')+'</div></div>'+
  (myrole&&myrole.word?'<div class="card pop" style="text-align:center;background:#fff;padding:10px"><div style="font-size:13px;opacity:.7">كلمتك</div><div style="font-size:30px;font-weight:800">'+esc(myrole.word)+'</div></div>':'')+
  '<div class="center" style="margin:8px 0"><div id="clk" style="width:130px;height:130px;border-radius:50%;background:#fff;border:7px solid #f2b01e;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 7px 0 rgba(0,0,0,.15)"><b id="t" style="font-size:36px">--</b><span style="font-size:12px;font-weight:700;opacity:.6">فاضل</span></div></div>'+
  '<div style="flex:1"></div>'+
  (host?'<button class="btn y" id="early">خلصنا بدري · صوّت</button>':'<div class="note" style="text-align:center">التصويت بيفتح من صاحب الأوضة</div>'));
 var el=div(h);render(el);
 if(host){
  var left=O.dur,te=el.querySelector('#t');
  function tick(){te.textContent=Math.floor(left/60)+':'+('0'+left%60).slice(-2);if(left<=0){openVote()}left--}
  tick();ringSet(el,left,O.dur);O.timer=setInterval(function(){tick();ringSet(el,left,O.dur)},1000);
  el.querySelector('#early').onclick=openVote;
 }
 el.querySelector('[data-act]').onclick=function(){Online.leave();showHub()};
}
// ---- HOST opens vote: tell everyone ----
function openVote(){
 O.phase='vote';
 if(O.timer){clearInterval(O.timer);O.timer=null}
 Online.broadcast({t:'voteopen'});
 voteScreen();
}
// ---- EVERYONE: vote screen ----
function voteScreen(){
 var ps=allPlayers().filter(function(p){return p.pid!==Online.room().pid});
 var h=frame(bar('التصويت')+
  '<h1 style="font-size:22px">مين الجاسوس؟</h1><div class="note">صوتك سرّي - بيروح لصاحب الأوضة بس</div>'+
  '<div style="display:flex;flex-direction:column;gap:8px" id="opts">'+ps.map(function(p){return '<button class="opt" data-i="'+p.pid+'"><div class="rd"></div><div style="flex:1;font-weight:800;font-size:16px">'+esc(p.name)+'</div>'+playerAv(p,40)+'</button>'}).join('')+'</div>'+
  '<div style="flex:1"></div><button class="btn y" id="cf" disabled>أكد صوتك</button>'+
  '<div class="note" id="cnt"></div>');
 var el=div(h);render(el);var sel=null;
 el.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){sel=b.dataset.i;el.querySelectorAll('.opt').forEach(function(x){x.classList.toggle('sel',x===b)});el.querySelector('#cf').disabled=false}});
 el.querySelector('#cf').onclick=function(){
  if(isHost()){onVote({voter:Online.room().pid,target:sel})}else{Online.send('p',{t:'vote',voter:Online.room().pid,target:sel},'HOST')}
  el.querySelector('#opts').innerHTML='';el.querySelector('#cf').disabled=true;
  el.querySelector('#cnt').textContent='صوتك اتسجل · مستنيين الباقي...';
 };
 el.querySelector('[data-act]').onclick=function(){Online.leave();showHub()};
}
// host receives votes on its private topic
function onVote(m){
 if(!isHost())return;
 O.votes[m.voter]=m.target;
 checkVotes();
}
function checkVotes(){
 if(O.phase!=='vote')return;
 var present=allPlayers().map(function(p){return p.pid});
 var n=Object.keys(O.votes).filter(function(v){return present.indexOf(v)>=0}).length;
 if(n>=present.length)tally();
}
function onGone(pid){
 if(!O||!O.phase||O.phase==='over')return;
 var ps=allPlayers();
 if(ps.length<3){Online.broadcast({t:'note',text:'اللاعبين بقوا أقل من 3، اللعبة خلصت'});toast('اللاعبين بقوا أقل من 3، اللعبة خلصت');return gameOverHost()}
 if(pid===O.spyPid){
  if(O.phase==='talk'||O.phase==='vote'){
   if(O.timer){clearInterval(O.timer);O.timer=null}
   Online.broadcast({t:'note',text:'الجاسوس خرج، الجولة اتلغت'});toast('الجاسوس خرج، الجولة اتلغت');
   O.phase='board';finishRound();
  }else if(O.phase==='result'){onGuessed({word:''})}
 }else if(O.phase==='vote'){checkVotes()}
}
function tally(){
 O.phase='result';
 var counts={};Object.keys(O.votes).forEach(function(v){var t=O.votes[v];counts[t]=(counts[t]||0)+1});
 var accused=null,mx=0;Object.keys(counts).forEach(function(pid){if(counts[pid]>mx){mx=counts[pid];accused=pid}});
 O.tops=Object.keys(counts).filter(function(p){return counts[p]===mx});
 O.accused=accused;O.caught=accused===O.spyPid;
 // scoring
 O.before={};Object.keys(O.scores).forEach(function(k){O.before[k]=O.scores[k]});
 Object.keys(O.votes).forEach(function(v){if(O.votes[v]===O.spyPid)O.scores[v]+=SCORE.voteRight});
 O.tops.forEach(function(p){if(p!==O.spyPid)O.scores[p]=Math.max(0,(O.scores[p]||0)-SCORE.topVotedPenalty)});
 var msg;
 var wrongN=Object.keys(O.votes).filter(function(v){return v!==O.spyPid&&O.votes[v]!==O.spyPid}).length;
 O.scores[O.spyPid]+=wrongN*SCORE.spyPerWrongVote;
 var opts=shuffle([O.word].concat(shuffle(SPYWORDS[O.cat].filter(function(w){return w!==O.word})).slice(0,6)));
 O.guessOpts=opts;
 Online.send('p',{t:'guess',opts:opts,cat:O.cat},O.spyPid);
 msg={t:'result',tops:O.tops,accused:O.accused,caught:O.caught,spy:O.spyPid,cat:O.cat,waitingGuess:true};
 Online.broadcast(msg);
 showResult(msg);
}
function showResult(m){
 O.lastResult=m;
 drumCountdown(function(){
  if(m.waitingGuess&&m.spy===Online.room().pid)guessScreen({opts:O.guessOpts,cat:m.cat});
  else resultScreen(m);
 });
}
function onGuessed(m){
 if(!isHost())return;
 if(O.phase==='board')return;O.phase='board';
 var right=m.word===O.word;
 if(right)O.scores[O.spyPid]+=SCORE.spyGuess;
 var deltas={};Object.keys(O.scores).forEach(function(k){deltas[k]=O.scores[k]-(O.before[k]||0)});
 var fin={t:'guessed',word:O.word,guess:m.word,right:right,scores:O.scores,deltas:deltas};
 Online.broadcast(fin);
 showGuessed(fin);
}
function showGuessed(m){
 var r=O.lastResult||{};
 var gs=window.__gs;
 if(gs&&document.body.contains(gs)&&gs.querySelector('#cf')){
  window.__gs=null;
  gs.querySelectorAll('.opt').forEach(function(x){x.disabled=true;if(x.dataset.w===m.word)x.style.cssText+=';background:#bff0c0;border-color:#2e9e4a';else if(x.dataset.w===m.guess)x.style.cssText+=';background:#ffc2c9;border-color:#d63a52'});
  sfx(m.right?'right':'wrong');
  var cf=gs.querySelector('#cf');cf.disabled=false;cf.textContent='كمّل';
  var go=function(){showGuessedFinal(m,r)};cf.onclick=go;return;
 }
 showGuessedFinal(m,r);
}
function showGuessedFinal(m,r){
 if(m.scores)O.scores=m.scores;
 resultScreen({t:'result',scores:m.scores,deltas:m.deltas,tops:r.tops,accused:r.accused,caught:r.caught,spy:r.spy,cat:r.cat,word:m.word,guessText:m.right?'الجاسوس خمّن "'+m.guess+'" وطلعت صح! +'+SCORE.spyGuess:'الجاسوس خمّن "'+m.guess+'" وغلط'});
}
function finishRound(){
 if(O.round>=O.rounds)gameOverHost();else startRound();
}
// ---- EVERYONE: result screen ----
function resultScreen(m){
 if(O.timer){clearInterval(O.timer);O.timer=null}
 var spyP=findPlayer(m.spy),accP=findPlayer(m.accused);sfx('reveal');
 var h=frame(bar('النتيجة')+
  '<div class="center" style="flex:1;gap:12px">'+
  '<div class="note" style="font-size:17px;font-weight:800">الجاسوس هو</div>'+
  '<div class="pop">'+playerAv(spyP,110,'border-width:6px;border-color:#f2b01e')+'</div>'+
  '<h1 style="font-size:32px">'+esc(spyP.name)+'</h1>'+
  (m.tops&&m.tops.length?'<div class="card" style="text-align:center;padding:10px 18px"><div style="font-size:13px;opacity:.7">الأصوات الأكتر كانت على</div><b style="font-size:18px">'+m.tops.map(function(p){var q=findPlayer(p);return esc(q?q.name:'')}).join(' · ')+'</b></div>':'')+
  (m.scores?rankHTML(allPlayers().map(function(p){return {p:p,delta:(m.deltas||{})[p.pid]||0,score:m.scores[p.pid]||0}}).concat(Online.gone().map(function(p){return {p:{name:p.name+' (خرج)',av:p.av},delta:0,score:m.scores[p.pid]||0}}))):'')+
  (m.word?'<div class="note">الكلمة كانت: <b>'+esc(m.word)+'</b></div>':'')+
  (m.waitingGuess?'<div class="note" id="gmsg">الجاسوس بيخمّن الكلمة...</div>':'')+(m.guessText?'<div class="note" style="font-weight:800">'+esc(m.guessText)+'</div>':'')+
  (isHost()?(m.waitingGuess?'':'<button class="btn y" id="nx" style="max-width:280px">'+(O.round>=O.rounds?'النتيجة النهائية':'الجولة الجاية')+'</button>'):'<div class="note">مستنيين صاحب الأوضة...</div>')+
  '</div>');
 var el=div(h);render(el);
 var nx=el.querySelector('#nx');if(nx)nx.onclick=finishRound;
 el.querySelector('[data-act]').onclick=function(){Online.leave();showHub()};
}
// spy guesses on their phone
function guessScreen(m){
 var h=frame(bar('خمّن الكلمة')+
  '<h1 style="font-size:22px">خمّن الكلمة عشان تاخد '+SCORE.spyGuess+' نقطة</h1>'+
  '<div class="note">القسم: '+esc(m.cat)+'</div>'+guessTimerHTML()+
  '<div style="display:flex;flex-direction:column;gap:8px" id="opts">'+m.opts.map(function(w){return '<button class="opt" data-w="'+esc(w)+'"><div class="rd"></div><div style="flex:1;font-weight:800;font-size:16px">'+esc(w)+'</div></button>'}).join('')+'</div>'+
  '<div style="flex:1"></div><button class="btn y" id="cf" disabled>تأكيد</button>');
 var el=div(h);render(el);var sel=null,sent=false;
 function send(){if(sent)return;sent=true;tm.stop();el.querySelector('#cf').disabled=true;toast('اتبعت تخمينك');if(isHost()){onGuessed({word:sel||''})}else{Online.send('p',{t:'guessed',word:sel||''},'HOST')}}
 window.__gs=el;var tm=guessTimer(el,25,send);
 el.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){sel=b.dataset.w;el.querySelectorAll('.opt').forEach(function(x){x.classList.toggle('sel',x===b)});el.querySelector('#cf').disabled=false}});
 el.querySelector('#cf').onclick=send;
 el.querySelector('[data-act]').onclick=function(){Online.leave();showHub()};
}
// ---- EVERYONE: scoreboard ----
function scoreboard(){
 var r=Online.room();
 var ps=allPlayers().map(function(p){return{pid:p.pid,name:p.name,av:p.av,score:O.scores[p.pid]||0}}).sort(function(a,b){return b.score-a.score}).concat(Online.gone().map(function(p){return{pid:p.pid,name:p.name+' (خرج)',av:p.av,score:O.scores[p.pid]||0}}));
 var last=O.round>=O.rounds;
 var h=frame(bar('النقاط')+
  '<h1 style="font-size:22px">الترتيب بعد جولة '+O.round+'</h1>'+
  '<div style="display:flex;flex-direction:column;gap:8px">'+ps.map(function(p,i){return '<div class="listcard" style="'+(i==0?'background:#fbeccc;':'')+'"><span style="width:26px;height:26px;border-radius:50%;background:'+(['#f2b01e','#e8e8f0','#ffd9a8'][i]||'#fff')+';border:2px solid #0d2b2a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;flex:none">'+(i+1)+'</span><div class="nm">'+esc(p.name)+'</div>'+playerAv(p,38)+'<b style="font-size:19px">'+p.score+'</b></div>'}).join('')+'</div>'+
  '<div style="flex:1"></div>'+
  (isHost()?'<button class="btn y" id="nx">'+(last?'النتيجة النهائية':'الجولة الجاية')+'</button>':'<div class="note" style="text-align:center">مستنيين صاحب الأوضة...</div>'));
 var el=div(h);render(el);
 var nx=el.querySelector('#nx');
 if(nx)nx.onclick=function(){last?gameOverHost():startRound()};
 el.querySelector('[data-act]').onclick=function(){Online.leave();showHub()};
}
function gameOverHost(){O.phase='over';Online.broadcast({t:'over',scores:O.scores});overScreen()}
function overScreen(){
 var ps=allPlayers().map(function(p){return{pid:p.pid,name:p.name,av:p.av,score:O.scores[p.pid]||0}}).sort(function(a,b){return b.score-a.score}).concat(Online.gone().map(function(p){return{pid:p.pid,name:p.name+' (خرج)',av:p.av,score:O.scores[p.pid]||0}}));
 var w=ps[0];sfx('win');
 var h=frame('<div class="bar"><span></span><span class="pill on">خلصت اللعبة!</span></div>'+
  '<div class="center" style="flex:1;gap:12px"><div class="note">الفائز بعد '+O.rounds+' جولات</div>'+
  '<div class="pop">'+playerAv(w,110,'border-width:5px;border-color:#f2b01e')+'</div>'+
  '<h1 style="font-size:32px">'+esc(w.name)+'</h1><b style="font-size:20px;color:#d99a12">'+w.score+' نقطة</b>'+
  '<button class="btn y" id="home">رجوع للألعاب</button></div>','#fff3f5');
 var el=div(h);render(el);
 el.querySelector('#home').onclick=function(){Online.leave();showHub()};
}
// client message routing
function clientHandlers(){
 Online.on('setup',function(m){if(isHost())return;O={cats:m.cats,mode:m.mode,dur:m.dur,rounds:m.rounds,round:0,scores:{}}});
 Online.on('role',function(m){if(isHost())return;O.myRole=m;O.round=m.round;O.cat=m.cat;myReveal(false)});
 Online.on('voteopen',function(){if(O.timer){clearInterval(O.timer);O.timer=null}voteScreen()});
 Online.on('result',function(m){showResult(m)});
 Online.on('guess',function(m){O.guessOpts=m.opts});
  Online.on('guessed',function(m){if(isHost()){if(m.right===undefined)onGuessed(m);return}showGuessed(m)});
 Online.on('scores',function(m){if(isHost())return;O.scores=m.scores;O.round=m.round;scoreboard()});
 Online.on('over',function(m){if(isHost())return;O.scores=m.scores;overScreen()});
 Online.on('vote',onVote);
 Online.on('leave',function(m){if(isHost())onGone(m.pid)});
 Online.on('note',function(m){if(!isHost())toast(String(m.text||'').slice(0,60))});
}
function start(){
 // called by both host (from lobby start broadcast path) and clients (on 'start')
 O={scores:{}};
 allPlayers().forEach(function(p){O.scores[p.pid]=0});
 Online.room().hostPid='HOST';
 // host private topic alias: clients send to p/HOST; host subscribes it
 var r=Online.room();
 if(r.isHost){r.client.subscribe('lmma/v1/'+r.code+'/p/HOST',function(){});hostStart()}
 clientHandlers();
}
return {start:start};
})();
