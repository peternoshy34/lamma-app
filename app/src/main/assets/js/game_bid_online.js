// المزاد أونلاين - مزايدة حية بين اللاعبين على أوضة أونلاين. الهوست هو الحكم وبيتحكم في الجولة والوقت.
var BidOnline=(function(){
var GOLD='#f2b01e',INK='#0d2b2a',PAPER='#ffffff',GREEN='#0f766e',PINK='#e5383b';
var O=null;
function room(){return Online.room()}
function isHost(){return room().isHost}
function all(){var r=room();return r.isHost?[r.me].concat(r.players):r.players}
function byPid(pid){var a=all().filter(function(p){return p.pid===pid})[0];if(a)return a;var g=Online.gone().filter(function(p){return p.pid===pid})[0];return g||{pid:pid,name:'لاعب',av:'px:0'}}
function mePid(){return room().pid}
function ans(n){return n===1?'إجابة':(n===2?'إجابتين':(n<=10?n+' إجابات':n+' إجابة'))}
function head(){return bar('المزاد · أونلاين')}
function leaveBtn(el){var b=el.querySelector('[data-act]');if(b)b.onclick=function(){Online.leave();showHub()}}
function waitScreen(msg){var el=div(frame(head()+'<div class="center" style="flex:1"><div class="note" style="font-size:15px;line-height:1.9">'+msg+'</div></div>'));render(el);leaveBtn(el)}
function sendHost(m){Online.send('p',m,'HOST')}
function pill(t){return '<span class="px" style="display:inline-block;background:'+GOLD+';color:'+INK+';padding:4px 12px;font-size:13px">'+t+'</span>'}

function start(){
 var r=room();
 O={cats:['ball','gen'],rounds:5,secs:45,round:0,q:'',top:null,amt:0,need:0,got:0,slot:0,
    scores:{},pool:[],di:0,left:0,iv:null,votes:{},stage:'wait',lastOk:null};
 all().forEach(function(p){O.scores[p.pid]=0});
 handlers();
 if(r.isHost){try{r.client.subscribe('lmma/v1/'+r.code+'/p/HOST',function(){})}catch(e){};hostSetup()}
 else waitScreen('الهوست بيختار المواضيع وعدد الجولات...');
}
function hostSetup(){
 function draw(){
  var cats='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'+BidGame.CATS.map(function(c){
   var on=O.cats.indexOf(c.k)>=0;
   return '<div data-c="'+c.k+'" style="cursor:pointer;background:'+(on?GOLD:PAPER)+';padding:8px 4px;text-align:center;clip-path:var(--ns);filter:var(--sh)"><div style="width:42px;height:42px;margin:0 auto 5px;background:'+c.bg+';display:flex;align-items:center;justify-content:center;clip-path:var(--ns)">'+PIX.svg(c.sp,34)+'</div><div style="font-size:12.5px;font-weight:800;line-height:1.4">'+c.l+'</div></div>'}).join('')+'</div>';
  var h=head()+'<h1 style="font-size:23px;text-align:center;margin:2px 0">إعداد المزايدة</h1>'
   +'<div class="note" style="font-size:12.5px">الباقيين بيحكموا على كل إجابة · الإجابة الغلط مبتتحسبش</div>'
   +'<div style="font-weight:800;font-size:14px;margin-top:8px">المواضيع</div>'+cats
   +'<div style="font-weight:800;font-size:14px;margin-top:10px">وقت الإجابة</div><div style="display:flex;gap:10px;justify-content:center">'+[30,45,60].map(function(s){return '<div class="chip'+(O.secs===s?' on':'')+'" data-s="'+s+'" style="flex:1;text-align:center">'+s+' ث</div>'}).join('')+'</div>'
   +'<div style="font-weight:800;font-size:14px;margin-top:10px">عدد الجولات</div><div style="display:flex;gap:10px;justify-content:center">'+[3,5,8].map(function(s){return '<div class="chip'+(O.rounds===s?' on':'')+'" data-r="'+s+'" style="flex:1;text-align:center">'+s+'</div>'}).join('')+'</div>'
   +'<div style="flex:1;min-height:8px"></div>'+'<button class="btn y" id="go">يلا نزايد</button>';
  var el=div(frame(h));render(el);leaveBtn(el);
  el.querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){var k=b.dataset.c,i=O.cats.indexOf(k);if(i>=0){if(O.cats.length>1)O.cats.splice(i,1)}else O.cats.push(k);vibrate(12);draw()}});
  el.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){O.secs=+b.dataset.s;draw()}});
  el.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){O.rounds=+b.dataset.r;draw()}});
  el.querySelector('#go').onclick=function(){
   O.pool=[];O.cats.forEach(function(k){BidGame.BANK[k].forEach(function(q){O.pool.push(q)})});
   O.pool=shuffle(O.pool);
   Online.broadcast({t:'bstart',cats:O.cats,rounds:O.rounds,secs:O.secs});
   startRound(1);
  };
 }
 draw();
}
function startRound(n){
 if(!isHost())return;
 if(n>O.rounds){return over()}
 O.round=n;
 if(O.di>=O.pool.length){O.pool=shuffle(O.pool);O.di=0}
 O.q=O.pool[O.di++];
 O.top=null;O.amt=0;O.need=0;O.got=0;O.slot=0;O.votes={};O.stage='bid';O.lastOk=null;
 __bidFirst=true;__ansFirst=true;
 clearInterval(O.iv);
 Online.broadcast({t:'bround',round:n,rounds:O.rounds,q:O.q,secs:O.secs});
 bidView();
}
function canRaise(pid){return O.top!==pid}
var __bidFirst=true,__ansFirst=true;
function bidView(){
 var me=mePid();
 var rows=all().map(function(p){
  var isTop=p.pid===O.top,val=isTop?O.amt:null;
  return '<div class="gc" style="'+(isTop?'background:'+GOLD:'')+'"><div class="gi" style="background:'+(isTop?INK:'#e4eef2')+'">'+playerAv(p,44)+'</div><div class="gt"><b>'+esc(p.name)+(p.pid===me?' (انت)':'')+'</b><small>'+(isTop?'المتصدر دلوقتي':'لسه ما زادش')+'</small></div><span class="px" style="font-size:24px;color:'+(isTop?INK:'#a9b8b4')+'">'+(isTop?val:'-')+'</span></div>'
 }).join('');
 var h=head()+'<div style="text-align:center">'+pill('جولة '+O.round+' من '+O.rounds)+'</div>'
  +'<div class="pc"><div style="font-size:13px;color:var(--onTeal)">التحدي</div><div style="font-size:24px;font-weight:800;line-height:1.7;margin-top:6px">اذكروا '+esc(O.q)+'</div></div>'
  +'<div style="text-align:center;font-weight:800;font-size:15px;line-height:1.8">'+(O.top?('المتصدر: '+esc(byPid(O.top).name)+' بـ '+ans(O.amt)):'لسه محدش زاد')+'</div>'
  +'<div class="note" style="font-size:12.5px;line-height:1.7">كل واحد يزود من موبايله · الزيادة لازم تكون أعلى من اللي قبلها</div>'
  +'<div style="display:flex;flex-direction:column;gap:9px">'+rows+'</div><div style="flex:1;min-height:6px"></div>';
 var act='';
 if(O.top!==me){
  act='<div style="display:flex;gap:10px;align-items:center;justify-content:center;margin-bottom:8px"><button class="chip" id="mi" style="width:46px;font-size:20px">-</button><b id="vl" class="px" style="font-size:28px;min-width:56px;text-align:center">'+(O.amt+1)+'</b><button class="chip" id="pl" style="width:46px;font-size:20px">+</button><button class="btn y" id="rz" style="flex:1;margin:0">زايد بـ <span id="rzv">'+(O.amt+1)+'</span></button></div>';
 }
 if(isHost()){act+='<button class="btn" id="cl" '+(O.top?'':'disabled')+'>'+(O.top?'اقفل المزايدة · ابدأ الإجابات':'مستني حد يزود')+'</button>'}
 else{act+='<div class="note">'+(O.top?'مستنيين الهوست يبدأ الإجابات':'زايد من موبايلك عشان تاخد الدور')+'</div>'}
 var el=div(frame(h+act));
 if(__bidFirst){__bidFirst=false;render(el)}else renderKeep(el);
 leaveBtn(el);
 var v=O.amt+1;
 var vl=el.querySelector('#vl'),rzv=el.querySelector('#rzv');
 function paint(){if(vl)vl.textContent=v;if(rzv)rzv.textContent=v}
 var mi=el.querySelector('#mi'),pl=el.querySelector('#pl'),rz=el.querySelector('#rz');
 if(mi)mi.onclick=function(){if(v>O.amt+1){v--;paint()}};
 if(pl)pl.onclick=function(){if(v<60){v++;paint()}};
 if(rz)rz.onclick=function(){
  if(v<=O.amt){toast('الزيادة لازم تكون أعلى من '+O.amt);return}
  vibrate(25);
  if(isHost())hostRaise(mePid(),v);else sendHost({t:'braise',amt:v});
  rz.disabled=true;rz.textContent='اترسلت · مستني التأكيد';
 };
 var cl=el.querySelector('#cl');
 if(cl)cl.onclick=function(){vibrate(30);hostClose()};
}
function hostRaise(pid,amt){
 if(!isHost())return;
 amt=+amt||0;
 if(amt<=O.amt){
  if(pid!==mePid())Online.send('p',{t:'berr',msg:'الزيادة لازم تكون أعلى من '+O.amt},pid);
  else toast('الزيادة لازم تكون أعلى من '+O.amt);
  return;
 }
 O.amt=amt;O.top=pid;
 Online.broadcast({t:'bstate',amt:O.amt,top:O.top});
 bidView();
}
function hostClose(){
 if(!isHost())return;
 if(!O.top){toast('محدش زاد · الجولة دي هتتخطى');Online.broadcast({t:'bskip'});O.round--;return startRound(O.round+1)}
 O.need=O.amt;O.got=0;O.slot=0;O.votes={};O.stage='answer';O.left=O.secs;O.lastOk=null;__ansFirst=true;
 clearInterval(O.iv);
 Online.broadcast({t:'bans',who:O.top,need:O.need,secs:O.secs,left:O.left,slot:0,got:0});
 answerView();
 O.iv=setInterval(function(){
  O.left--;
  Online.broadcast({t:'btick',left:O.left});
  answerView();
  if(O.left<=0){clearInterval(O.iv);endRound(false)}
 },1000);
}
function voters(){return all().filter(function(p){return p.pid!==O.top})}
function answerView(){
 var me=mePid(),isWinner=me===O.top,w=byPid(O.top);
 var boxes='';for(var i=0;i<O.need;i++){var done=i<O.got;boxes+='<div style="flex:1 1 30px;min-width:30px;max-width:56px;height:38px;background:'+(done?GREEN:'#ffffff')+';clip-path:var(--ns);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;color:'+(done?'#fffaf0':'#a9b8b4')+'">'+(done?'✓':(i+1))+'</div>'}
 var myVote=O.votes[me];
 var vs='';
 if(isWinner){
  vs='<div class="note" style="font-size:13px;line-height:1.8">قول إجاباتك بصوت عالي · الباقيين بيحكموا على كل إجابة</div>';
 }else{
  vs='<div style="display:flex;gap:10px">'
   +'<button class="btn" id="vy" style="flex:1;margin:0;background:'+GREEN+';color:#fffaf0">الإجابة صح</button>'
   +'<button class="btn" id="vn" style="flex:1;margin:0;background:'+PINK+';color:#fffaf0">الإجابة غلط</button></div>'
   +'<div class="note" style="font-size:12.5px">'+(myVote?(myVote==='y'?'صوتت: صح · مستني الباقي':'صوتت: غلط · مستني الباقي'):'صوّت على الإجابة '+(O.slot+1)+' من '+O.need)+'</div>';
 }
 var tally='';
 if(!isWinner){
  var y=0,n=0;Object.keys(O.votes).forEach(function(k){if(O.votes[k]==='y')y++;else if(O.votes[k]==='n')n++});
  tally='<div class="note" style="font-size:12.5px">صوتوا: '+(y+n)+' من '+voters().length+' · صح '+y+' · غلط '+n+'</div>';
 }
 var h=head()+'<div style="text-align:center">'+pill('جولة '+O.round+' من '+O.rounds)+'</div>'
  +'<div class="pc"><div style="font-size:13px;color:var(--onTeal)">كسب المزايدة</div><div style="font-size:28px;font-weight:800;line-height:1.5;margin-top:2px">'+esc(w.name)+(isWinner?' (انت)':'')+'</div><div style="font-size:17px;font-weight:800;line-height:1.7;margin-top:6px">لازم يقول '+ans(O.need)+': '+esc(O.q)+'</div></div>'
  +'<div style="display:flex;align-items:center;justify-content:center;gap:14px"><div class="px tmr" style="font-size:50px;padding:6px 18px">'+Math.max(0,O.left)+'</div><div style="font-weight:800;font-size:15px;line-height:1.6">ثانية<br>الوقت اللي فاضل</div></div>'
  +'<div style="text-align:center;font-weight:800;font-size:16px">اتقبل '+O.got+' من '+O.need+'</div>'
  +'<div style="display:flex;flex-wrap:wrap;gap:8px">'+boxes+'</div>'+vs+tally+'<div style="flex:1;min-height:6px"></div>';
 var el=div(frame(h));
 if(__ansFirst){__ansFirst=false;render(el)}else renderKeep(el);
 leaveBtn(el);
 var vy=el.querySelector('#vy'),vn=el.querySelector('#vn');
 if(vy)vy.onclick=function(){if(O.votes[me])return;vibrate(20);if(isHost())hostVote(me,'y');else sendHost({t:'bvote',v:'y'})};
 if(vn)vn.onclick=function(){if(O.votes[me])return;vibrate(35);if(isHost())hostVote(me,'n');else sendHost({t:'bvote',v:'n'})};
}
function hostVote(pid,v){
 if(!isHost()||O.stage!=='answer')return;
 if(pid===O.top)return;
 if(O.votes[pid])return;
 O.votes[pid]=v;
 Online.broadcast({t:'bvotes',votes:O.votes,slot:O.slot});
 answerView();
 var vs=voters().filter(function(p){return O.votes[p.pid]});
 if(vs.length>=voters().length)resolveSlot();
}
function resolveSlot(){
 var y=0,n=0;Object.keys(O.votes).forEach(function(k){if(O.votes[k]==='y')y++;else if(O.votes[k]==='n')n++});
 var ok=y>n;
 O.lastOk=ok;
 if(ok)O.got++;
 Online.broadcast({t:'bslot',slot:O.slot,ok:ok,got:O.got,need:O.need});
 if(O.got>=O.need){clearInterval(O.iv);return endRound(true)}
 O.slot++;O.votes={};
 Online.broadcast({t:'bnext',slot:O.slot,got:O.got,votes:{}});
 answerView();
}
function endRound(ok){
 if(!isHost())return;
 clearInterval(O.iv);O.stage='end';
 var pts=ok?O.need*10:0;
 O.scores[O.top]=(O.scores[O.top]||0)+pts;
 Online.broadcast({t:'bend',ok:ok,pts:pts,who:O.top,got:O.got,need:O.need,scores:O.scores});
 resultView({ok:ok,pts:pts,who:O.top,got:O.got,need:O.need,scores:O.scores});
}
function resultView(m){
 var w=byPid(m.who);
 var rows=all().map(function(p){return '<div class="listcard"><b class="px" style="font-size:20px">'+(m.scores[p.pid]||0)+'</b><div class="nm">'+esc(p.name)+'</div>'+playerAv(p,36)+'</div>'}).join('');
 var h=head()+'<div class="pc"><div style="font-size:14px;color:var(--onTeal)">'+esc(w.name)+(m.ok?' عملتها':' ملحقتش')+'</div><div style="font-size:26px;font-weight:800;line-height:1.6;margin-top:4px">'+(m.ok?'جاوب '+ans(m.need):'جاوب '+m.got+' من '+m.need)+'</div><div style="font-size:18px;font-weight:800;margin-top:6px">'+(m.ok?'+'+m.pts+' نقطة':'مفيش نقط الجولة دي')+'</div></div>'
  +'<div style="font-weight:800">النقط دلوقتي</div><div style="display:flex;flex-direction:column;gap:8px">'+rows+'</div><div style="flex:1"></div>';
 var nx=isHost()?'<button class="btn y" id="nx">'+(O.round>=O.rounds?'النتيجة':'الجولة الجاية')+'</button>':'<div class="note">مستنيين الهوست</div>';
 var el=div(frame(h+nx));render(el);leaveBtn(el);
 var b=el.querySelector('#nx');if(b)b.onclick=function(){startRound(O.round+1)};
}
function over(){
 if(!isHost())return;
 Online.broadcast({t:'bover',scores:O.scores});
 finalView(O.scores);
}
function finalView(scores){
 var order=all().slice().sort(function(a,b){return (scores[b.pid]||0)-(scores[a.pid]||0)});
 var top=order[0],tie=order.length>1&&(scores[order[1].pid]||0)===(scores[top.pid]||0);
 var rows=order.map(function(p,i){return '<div class="listcard"><b class="px" style="font-size:20px">'+(i+1)+'</b><div class="nm">'+esc(p.name)+'</div><b class="px" style="font-size:20px">'+(scores[p.pid]||0)+'</b></div>'}).join('');
 var h=head()+'<div class="pc"><div style="font-size:15px;color:var(--onTeal)">'+(tie?'تعادل في الصدارة':'الفايز')+'</div><div style="font-size:30px;font-weight:800;margin-top:4px">'+esc(top.name)+'</div><div style="font-size:19px;font-weight:800;margin-top:4px">'+(scores[top.pid]||0)+' نقطة</div></div>'
  +'<div style="display:flex;flex-direction:column;gap:8px">'+rows+'</div><div style="flex:1"></div>'
  +'<button class="btn y" id="hm">الرئيسية</button>';
 var el=div(frame(h));render(el);
 try{recordBest('المزاد',order.map(function(p){return {name:p.name,score:scores[p.pid]||0}}))}catch(e){}
 el.querySelector('[data-act]').onclick=function(){Online.leave();showHub()};
 el.querySelector('#hm').onclick=function(){Online.leave();showHub()};
}
function handlers(){
 Online.on('bstart',function(m){if(isHost())return;O.cats=m.cats;O.rounds=m.rounds;O.secs=m.secs;O.pool=[];m.cats.forEach(function(k){BidGame.BANK[k].forEach(function(q){O.pool.push(q)})});waitScreen('بدأنا · جولة 1 من '+m.rounds)});
 Online.on('bround',function(m){if(isHost())return;O.round=m.round;O.rounds=m.rounds;O.q=m.q;O.top=null;O.amt=0;O.need=0;O.got=0;O.slot=0;O.votes={};O.stage='bid';bidView()});
 Online.on('bstate',function(m){if(isHost())return;O.amt=m.amt;O.top=m.top;bidView()});
 Online.on('berr',function(m){if(isHost())return;toast(m.msg||'الزيادة لازم تكون أعلى')});
 Online.on('braise',function(m){if(!isHost())return;hostRaise(m.pid,m.amt)});
 Online.on('bans',function(m){if(isHost())return;__ansFirst=true;O.top=m.who;O.need=m.need;O.secs=m.secs;O.left=m.left;O.slot=0;O.got=0;O.votes={};O.stage='answer';answerView()});
 Online.on('btick',function(m){if(isHost())return;O.left=m.left;var t=document.querySelector('.tmr');if(t)t.textContent=Math.max(0,m.left)});
 Online.on('bvote',function(m){if(!isHost())return;hostVote(m.pid,m.v)});
 Online.on('bvotes',function(m){if(isHost())return;if(m.slot!==undefined&&m.slot!==O.slot)return;O.votes=m.votes;answerView()});
 Online.on('bslot',function(m){if(isHost())return;O.got=m.got;O.lastOk=m.ok});
 Online.on('bnext',function(m){if(isHost())return;O.slot=m.slot;O.got=m.got;O.votes=(m.votes||{});answerView()});
 Online.on('bend',function(m){if(isHost())return;O.scores=m.scores;resultView(m)});
 Online.on('bskip',function(m){if(isHost())return;toast('الجولة اتخطت · محدش زاد')});
 Online.on('bover',function(m){if(isHost())return;finalView(m.scores)});
 Online.on('leave',function(m){
  if(!O)return;
  if(!isHost()){if(O.top===m.pid||O.stage==='bid')bidView();return}
  if(all().length<2){Online.broadcast({t:'bover',scores:O.scores});toast('اللاعبين بقوا أقل من 2، اللعبة خلصت');return finalView(O.scores)}
  if(O.stage==='answer'){
   if(O.top===m.pid){clearInterval(O.iv);Online.broadcast({t:'bend',ok:false,pts:0,who:O.top,got:O.got,need:O.need,scores:O.scores});return resultView({ok:false,pts:0,who:O.top,got:O.got,need:O.need,scores:O.scores})}
   var vs=voters().filter(function(p){return O.votes[p.pid]});
   if(vs.length>=voters().length&&voters().length>0)resolveSlot();
  }else if(O.top===m.pid){O.top=null;O.amt=0;Online.broadcast({t:'bstate',amt:0,top:null});bidView()}
 });
}
return {start:start};
})();
