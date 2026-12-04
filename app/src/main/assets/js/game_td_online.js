// قول أو اعمل أونلاين - host-authoritative over Online rooms
var TDOnline=(function(){
var O=null;
function room(){return Online.room()}
function isHost(){return room().isHost}
function allPlayers(){var r=room();return r.isHost?[r.me].concat(r.players):r.players}
function fp(pid){return allPlayers().find(function(p){return p.pid===pid})||Online.gone().find(function(p){return p.pid===pid})||{pid:pid,name:'لاعب',av:'px:0'}}
function deck(type){var k=O.age+'_'+type;if(!O.decks[k]||!O.decks[k].length)O.decks[k]=shuffle(TDCARDS[O.age][type]);return O.decks[k].pop()}
function leaveBtn(el){var b=el.querySelector('[data-act]');if(b)b.onclick=function(){Online.leave();showHub()}}
function start(){
 O={scores:{},turn:0,plays:0,decks:{},age:'u18',lastSel:null};
 allPlayers().forEach(function(p){O.scores[p.pid]=0});
 var r=room();
 handlers();
 if(r.isHost){r.client.subscribe('lmma/v1/'+r.code+'/p/HOST',function(){});O.order=shuffle(allPlayers().map(function(p){return p.pid}));O.total=allPlayers().length*3;agePick()}
 else waitScreen('الهوست بيختار الفئة...');
}
function waitScreen(msg){var el=div(frame(bar('قول أو اعمل · أونلاين')+'<div class="center" style="flex:1"><div class="note">'+msg+'</div></div>'));render(el);leaveBtn(el)}
function agePick(){
 var el=div(frame(bar('قول أو اعمل · أونلاين')+'<h1 style="font-size:24px">أسئلة أنهي فئة؟</h1>'+
  '<div class="card" data-a="u18" style="background:#e3f1ec;cursor:pointer"><b style="font-size:20px">تحت 18</b><div style="font-size:12px;opacity:.75">أسئلة وتحديات خفيفة</div></div>'+
  '<div class="card" data-a="o18" style="background:#f9e3e0;cursor:pointer"><b style="font-size:20px">فوق 18</b><div style="font-size:12px;opacity:.75">أسئلة عن العلاقات والمشاعر</div></div>'+
  '<div style="flex:1"></div>'));render(el);leaveBtn(el);
 el.querySelectorAll('.card').forEach(function(c){c.onclick=function(){O.age=c.dataset.a;Online.broadcast({t:'tdsetup',age:O.age,total:O.total});nextTurn()}});
}
function nextTurn(){
 if(O.plays>=O.total){Online.broadcast({t:'tdover',scores:O.scores});return overScreen()}
 var k=0;while(k<O.order.length&&!fp(O.order[O.turn%O.order.length])){O.turn++;k++}
 var pid=O.order[O.turn%O.order.length],type=Math.random()<.5?'t':'d',card=deck(type);
 var m={t:'tdturn',who:pid,type:type,card:card,age:O.age,plays:O.plays,total:O.total};
 O.flipped={};O.picked={};Online.broadcast(m);stageWheel(m);
}
function showTurn(m){
 O.cur=m;O.stage='reveal';var p=fp(m.who),me=room().pid===m.who,isT=m.type==='t',label=isT?'قول':'اعمل',pts=m.card.s*100;
 var bg=isT?'#a9d4ff':'#ff9fb0';
 var el=div(frame(bar('قول أو اعمل · أونلاين')+
  '<div class="row" style="gap:10px">'+playerAv(p,52,'border-color:#f2b01e;border-width:4px')+'<h1 style="font-size:22px">'+(me?'دورك يا '+esc(p.name):'الدور على '+esc(p.name))+'</h1><span class="pill" style="margin-inline-start:auto">'+(m.plays+1)+'/'+m.total+'</span></div>'+
  '<div class="pop" style="background:'+bg+';border:4px solid #0d2b2a;border-radius:30px;padding:14px 12px;box-shadow:0 9px 0 rgba(0,0,0,.28);display:flex;flex-direction:column;gap:9px">'+
  '<div style="display:flex;justify-content:space-between;align-items:center"><span class="tagpill">'+label+' × 2</span><span>'+starSvg(m.card.s,22)+'</span></div>'+
  [0,1].map(function(i){return '<button class="opt" data-i="'+i+'"'+(me?'':' disabled')+'><div class="rd"></div><div style="font-size:16px;font-weight:800;line-height:1.6">'+esc(m.card.o[i])+'</div></button>'}).join('')+
  '<div style="text-align:center;font-size:12px;font-weight:800;opacity:.75">'+pts+' نقطة</div></div>'+
  '<div style="flex:1"></div>'+
  (me?'<button class="btn y" id="done" disabled>'+(isT?'جاوبت':'عملتها')+' · +'+pts+'</button><button class="btn ghost" id="skip" style="color:#e5384f" disabled>عدي · -'+pts+'</button>':'<div class="note" style="text-align:center">مستنيين '+esc(p.name)+' يختار ويخلص...</div>')));
 render(el);leaveBtn(el);
 if(me){var sel=-1;
  el.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){sel=+b.dataset.i;el.querySelectorAll('.opt').forEach(function(x){x.classList.toggle('sel',+x.dataset.i===sel)});el.querySelector('#done').disabled=false;el.querySelector('#skip').disabled=false}});
  function out(done){var o={t:'tdout',done:done,pts:done?pts:-pts};if(!done)sfx('wrong');if(isHost())onOut(o);else{Online.send('p',o,'HOST');waitScreen('بنحسب النقط...')}}
  el.querySelector('#done').onclick=function(){out(true)};el.querySelector('#skip').onclick=function(){out(false)};
 }
}

// ---- staged turn: wheel -> coin -> card fan -> card (same as offline) ----
function stageWheel(m){
 O.cur=m;O.stage='wheel';var tok=m.plays;
 var ps=allPlayers(),n=ps.length,pick=Math.max(0,ps.findIndex(function(p){return p.pid===m.who}));
 var el=div(frame(bar('قول أو اعمل · أونلاين')+
  '<h1 style="text-align:center;font-size:24px;margin-top:2px">مين الدور عليه؟</h1><div class="wheelwrap" id="ww"></div><div class="spinmsg" id="msg">الدولاب بيلف...</div><div style="flex:1"></div>'));
 render(el);leaveBtn(el);
 var ww=el.querySelector('#ww');
 ww.innerHTML='<svg viewBox="0 0 280 280" width="280" height="280" style="position:absolute;inset:0"><circle cx="140" cy="140" r="136" fill="#fff" stroke="#0d2b2a" stroke-width="6"/><circle cx="140" cy="140" r="112" fill="none" stroke="#eadcb8" stroke-width="3" stroke-dasharray="6 10"/><path d="M140 4 L153 32 L127 32Z" fill="#ff5d73" stroke="#0d2b2a" stroke-width="4" stroke-linejoin="round"/></svg>';
 var items=[];
 for(var i=0;i<n;i++){(function(i){var a=(-90+i*360/n)*Math.PI/180,x=140+Math.cos(a)*100,y=140+Math.sin(a)*100;
  var wrap=document.createElement('div');wrap.style.cssText='position:absolute;left:'+(x-26)+'px;top:'+(y-26)+'px;transition:transform .2s,opacity .2s';
  wrap.innerHTML=playerAv(ps[i],52);ww.appendChild(wrap);items.push(wrap)})(i)}
 var center=document.createElement('div');center.style.cssText='position:absolute;left:92px;top:92px;width:96px;height:96px;border-radius:50%;background:#0d2b2a;border:4px solid #f2b01e;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff';
 center.innerHTML='<b id="cn" style="font-size:17px"></b><span style="font-size:10px;opacity:.7">الدور عليه</span>';ww.appendChild(center);
 var seq=[],idx=0;for(var k=0;k<n*3;k++){seq.push(idx%n);idx++}
 while(seq[seq.length-1]!==pick)seq.push((seq[seq.length-1]+1)%n);
 var t=0;
 function stepFn(){
  if(O.stage!=='wheel'||!O.cur||O.cur.plays!==tok)return;
  var c2=seq[t];
  items.forEach(function(w,i){w.style.transform=i===c2?'scale(1.22)':'scale(1)';w.style.opacity=i===c2?'1':'.55';w.style.zIndex=i===c2?2:1});
  center.querySelector('#cn').textContent=ps[c2].name;vibrate(10);t++;
  if(t<seq.length)setTimeout(stepFn,60+Math.pow(t/seq.length,2)*320);
  else{el.querySelector('#msg').textContent='الدولاب وقف على '+ps[pick].name;vibrate([60,50,60]);setTimeout(function(){if(O.stage==='wheel'&&O.cur&&O.cur.plays===tok)stageCoin(m)},1300)}
 }
 setTimeout(stepFn,400);
}
function stageCoin(m){
 O.cur=m;O.stage='coin';var tok=m.plays;
 var p=fp(m.who),me=room().pid===m.who,type=m.type,color=type==='t'?'#5a9df0':'#ff5d73',label=type==='t'?'قول':'اعمل';
 var el=div(frame(bar('قول أو اعمل · أونلاين')+
  '<div class="row" style="gap:12px">'+playerAv(p,56,'border-color:#f2b01e;border-width:4px')+'<h1 style="font-size:23px">'+(me?esc(p.name)+'، اقلب العملة':esc(p.name)+' بيقلب العملة')+'</h1></div>'+
  '<div class="center" style="flex:1;gap:12px"><div id="coinw"'+(me?' style="cursor:pointer"':'')+'></div><div class="spinmsg" id="msg">'+(me?'دوس على العملة':'مستنيين...')+'</div></div>'+
  '<div class="note">وش قول · ضهر اعمل · العملة هي اللي بتختار</div>'));
 render(el);leaveBtn(el);
 var cw=el.querySelector('#coinw'),flipping=false,CF=TDGame.coinFace,CS=TDGame.coinSvg;
 cw.innerHTML=CF('t');
 function run(){
  if(flipping||O.stage!=='coin'||!O.cur||O.cur.plays!==tok)return;flipping=true;vibrate(30);sfx('coin');
  el.querySelector('#msg').textContent='بتلف...';
  var frames=[['t',0.1],['t',0.55],['d',0.12],['d',0.6],['t',0.1],['t',0.7],['d',0.15],['d',0.8],[type,0.2],[type,1]];var i=0;
  function f(){cw.innerHTML=CS(frames[i][0],frames[i][1]);vibrate(8);i++;
   if(i<frames.length)setTimeout(f,90+i*22);
   else{cw.innerHTML=CF(type);el.querySelector('#msg').innerHTML='<span class="tagpill pop" style="background:'+color+';font-size:18px;padding:8px 22px">العملة قالت: '+label+'</span>';vibrate([50,60,50]);
    setTimeout(function(){if(O.stage==='coin'&&O.cur&&O.cur.plays===tok)stageFan(m)},1300)}}
  setTimeout(f,120);
 }
 O.runFlip=run;
 if(me)cw.onclick=function(){if(flipping)return;Online.broadcast({t:'tdflip',plays:tok});run()};
 if(O.flipped&&O.flipped[tok])run();
}
function stageFan(m){
 O.cur=m;O.stage='fan';var tok=m.plays;
 var p=fp(m.who),me=room().pid===m.who,type=m.type,color=type==='t'?'#a9d4ff':'#ff7d95',label=type==='t'?'قول':'اعمل';
 var el=div(frame(bar('قول أو اعمل · أونلاين')+
  '<div class="row" style="gap:12px">'+playerAv(p,52,'border-color:#f2b01e;border-width:4px')+'<h1 style="font-size:22px">'+(me?esc(p.name)+'، اسحب كارت':esc(p.name)+' بيسحب كارت')+'</h1></div>'+
  '<div class="deckfan" style="margin-top:26px" id="fan"></div>'+
  '<div class="note" style="margin-top:16px">كل كارت عليه من نجمة لـ 3 نجوم حسب الصعوبة · نجمة = 100 نقطة</div><div style="flex:1"></div><div class="note">كروت '+label+' · بتتخلط ومتترجعش</div>',type==='t'?'#e4eef2':'#fff0e9'));
 render(el);leaveBtn(el);
 var fan=el.querySelector('#fan'),picked=false;
 fan.innerHTML=[-8,0,8].map(function(r,i){return '<div class="cardback pop" data-i="'+i+'" style="background:'+color+';transform:rotate('+r+'deg) translateY('+(i==1?-8:8)+'px)'+(me?';cursor:pointer':'')+'">'+starOutline(26)+starOutline(26)+starOutline(26)+'</div>'}).join('');
 function pick(i){
  if(picked||O.stage!=='fan'||!O.cur||O.cur.plays!==tok)return;picked=true;vibrate(40);
  fan.querySelectorAll('.cardback').forEach(function(x){if(+x.dataset.i!==i)x.style.opacity='.35'});
  setTimeout(function(){if(O.stage==='fan'&&O.cur&&O.cur.plays===tok)showTurn(m)},450);
 }
 O.runPick=pick;
 if(me)fan.querySelectorAll('.cardback').forEach(function(b){b.onclick=function(){if(picked)return;var i=+b.dataset.i;Online.broadcast({t:'tdpick',plays:tok,i:i});pick(i)}});
 if(O.picked&&O.picked[tok]!==undefined)pick(O.picked[tok]);
}
function onOut(o){
 if(!isHost()||!O.cur||O.cur.done)return;O.cur.done=1;
 var pid=O.cur.who;O.scores[pid]=(O.scores[pid]||0)+o.pts;O.plays++;O.turn++;
 var m={t:'tdscore',who:pid,pts:o.pts,done:o.done,scores:O.scores,last:O.plays>=O.total};
 Online.broadcast(m);showScore(m);
}
function showScore(m){
 O.scores=m.scores;var p=fp(m.who);
 var el=div(frame(bar('قول أو اعمل · أونلاين')+'<div class="center" style="flex:1;gap:12px">'+
  '<div class="tagpill pop" style="font-size:22px;padding:12px 26px;background:'+(m.done?'#7fd873':'#ff8fa3')+'">'+(m.pts>0?'+':'')+m.pts+' نقطة</div>'+
  '<div class="pop">'+playerAv(p,80,'border-width:5px;border-color:#f2b01e')+'</div><h1 style="font-size:26px">'+esc(p.name)+'</h1>'+
  (isHost()?'<button class="btn y" id="nx" style="max-width:280px">'+(m.last?'النتيجة النهائية':'الدور الجاي')+'</button>':'<div class="note">مستنيين صاحب الأوضة...</div>')+'</div>'));
 render(el);leaveBtn(el);var nx=el.querySelector('#nx');if(nx)nx.onclick=nextTurn;
}
function overScreen(){
 var ps=allPlayers().map(function(p){return{name:p.name,av:p.av,score:O.scores[p.pid]||0}}).sort(function(a,b){return b.score-a.score}),w=ps[0];ps=ps.concat(Online.gone().map(function(p){return{name:p.name+' (خرج)',av:p.av,score:O.scores[p.pid]||0}}));
 sfx('win');
 var el=div(frame('<div class="bar"><span></span><span class="pill on">خلصت اللعبة!</span></div><div class="center" style="flex:1;gap:12px"><div class="pop">'+playerAv(w,100,'border-width:5px;border-color:#f2b01e')+'</div><h1 style="font-size:30px">'+esc(w.name)+'</h1><b style="font-size:20px;color:#d99a12">'+w.score+' نقطة</b>'+
  '<div style="display:flex;flex-direction:column;gap:8px;width:100%">'+ps.map(function(p,i){return '<div class="listcard"><b>'+p.score+'</b><div class="nm">'+esc(p.name)+'</div><b>'+(i+1)+'</b></div>'}).join('')+'</div>'+
  '<button class="btn y" id="home">رجوع للألعاب</button></div>','#fff3f5'));
 render(el);el.querySelector('#home').onclick=function(){Online.leave();showHub()};
}
var wired=false;
function handlers(){
 Online.on('tdsetup',function(m){if(isHost())return;O.age=m.age;O.total=m.total});
 Online.on('tdturn',function(m){if(isHost())return;O.flipped={};O.picked={};stageWheel(m)});
 Online.on('tdflip',function(m){O.flipped=O.flipped||{};O.flipped[m.plays]=1;if(O.stage==='coin'&&O.cur&&O.cur.plays===m.plays&&O.runFlip)O.runFlip()});
 Online.on('tdpick',function(m){O.picked=O.picked||{};O.picked[m.plays]=m.i;if(O.stage==='fan'&&O.cur&&O.cur.plays===m.plays&&O.runPick)O.runPick(m.i)});
 Online.on('leave',function(m){if(!isHost()||!O)return;
  if(allPlayers().length<2){Online.broadcast({t:'tdover',scores:O.scores});toast('اللاعبين بقوا أقل من 2، اللعبة خلصت');return overScreen()}
  if(O.cur&&O.cur.who===m.pid&&!O.cur.done){O.cur.done=1;O.turn++;toast('الدور اتخطى لأن اللاعب خرج');nextTurn()}});
 Online.on('tdout',function(m){if(isHost())onOut(m)});
 Online.on('tdscore',function(m){if(isHost())return;showScore(m)});
 Online.on('tdover',function(m){if(isHost())return;O.scores=m.scores;overScreen()});
}
return {start:start};
})();
