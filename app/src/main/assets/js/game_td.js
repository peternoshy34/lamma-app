// قول أو اعمل - offline flow
var TDGame=(function(){
var G=null;
function setup(){playersScreen('قول أو اعمل',function(){agePicker()},'td',function(){TDOnline.start()})}
function agePicker(){
 G={age:pref('age','u18'),turn:0,order:shuffle(S.players.map(function(_,i){return i})),decks:{},turnsPer:3,plays:0};
 var h=frame(bar('قول أو اعمل')+
  '<h1 style="font-size:24px">أسئلة أنهي فئة؟</h1>'+
  '<div class="card" data-a="u18" style="background:#e3f1ec;cursor:pointer"><div class="row"><div class="ic" style="font-weight:800;transform:rotate(-4deg)">-18</div><div style="flex:1"><b style="font-size:20px">تحت 18</b><div style="font-size:12px;opacity:.75">أسئلة وتحديات خفيفة وظريفة تنفع لأي قعدة</div></div><div class="rdot"></div></div></div>'+
  '<div class="card" data-a="o18" style="background:#f9e3e0;cursor:pointer"><div class="row"><div class="ic" style="font-weight:800;transform:rotate(4deg)">+18</div><div style="flex:1"><b style="font-size:20px">فوق 18</b><div style="font-size:12px;opacity:.75">أسئلة عن العلاقات والإعجاب والمشاعر - محترمة برضه</div></div><div class="rdot"></div></div></div>'+
  '<div style="background:#fbeccc;border:2px dashed #b9a45a;border-radius:18px;padding:11px 13px;font-size:12px;font-weight:700;color:#6b5b23">الاتنين نضيفين: مفيش أسئلة جريئة ولا تحديات محرجة أو خطرة · بتختاروا الفئة قبل كل لعبة</div>'+
  '<div style="flex:1"></div><button class="btn y" id="go">يلا نبدأ</button>');
 var el=div(h);render(el);
 function dots(){el.querySelectorAll('.card').forEach(function(c){var on=c.dataset.a===G.age;var r=c.querySelector('.rdot');r.style.cssText='width:26px;height:26px;border-radius:50%;background:'+(on?'#f2b01e':'#fff')+';border:3px solid #0d2b2a;flex:none;display:flex;align-items:center;justify-content:center';r.innerHTML=on?'<div style="width:11px;height:11px;border-radius:50%;background:#0d2b2a"></div>':''})}
 el.querySelectorAll('.card').forEach(function(c){c.onclick=function(){G.age=c.dataset.a;vibrate(20);dots()}});
 el.querySelector('#go').onclick=function(){turn()};
 el.querySelector('[data-act]').onclick=function(){setup()};
 dots();
}
function deck(type){
 var key=G.age+'_'+type;
 if(!G.decks[key]||!G.decks[key].length)G.decks[key]=shuffle(TDCARDS[G.age][type]);
 return G.decks[key].pop();
}
function cur(){return S.players[G.order[G.turn%G.order.length]]}
function totalTurns(){return S.players.length*G.turnsPer}
// 1. spinner: picks the player
function turn(){
 if(G.plays>=totalTurns()){return gameOver()}
 var pick=G.order[G.turn%G.order.length];
 var n=S.players.length;
 var h=frame(bar('قول أو اعمل')+
  '<h1 style="text-align:center;font-size:24px;margin-top:2px">مين الدور عليه؟</h1>'+
  '<div class="wheelwrap" id="ww"></div>'+
  '<div class="spinmsg" id="msg">الدولاب بيلف...</div>'+
  '<div style="flex:1"></div><button class="btn y" id="go" disabled>يلا</button>');
 var el=div(h);render(el);
 var ww=el.querySelector('#ww');
 ww.innerHTML='<svg viewBox="0 0 280 280" width="280" height="280" style="position:absolute;inset:0"><circle cx="140" cy="140" r="136" fill="#fff" stroke="#0d2b2a" stroke-width="6"/><circle cx="140" cy="140" r="112" fill="none" stroke="#eadcb8" stroke-width="3" stroke-dasharray="6 10"/><path d="M140 4 L153 32 L127 32Z" fill="#ff5d73" stroke="#0d2b2a" stroke-width="4" stroke-linejoin="round"/></svg>';
 var items=[];
 for(var i=0;i<n;i++){(function(i){
  var a=(-90+i*360/n)*Math.PI/180,x=140+Math.cos(a)*100,y=140+Math.sin(a)*100;
  var wrap=document.createElement('div');wrap.style.cssText='position:absolute;left:'+(x-26)+'px;top:'+(y-26)+'px;transition:transform .2s,opacity .2s';
  wrap.innerHTML=playerAv(S.players[i],52);ww.appendChild(wrap);items.push(wrap);
 })(i)}
 var center=document.createElement('div');center.style.cssText='position:absolute;left:92px;top:92px;width:96px;height:96px;border-radius:50%;background:#0d2b2a;border:4px solid #f2b01e;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff';
 center.innerHTML='<b id="cn" style="font-size:17px"></b><span style="font-size:10px;opacity:.7">الدور عليه</span>';ww.appendChild(center);
 // animate: sweep highlight around, slowing, landing on pick
 var steps=n*3+((pick-(n-1)+n)%n)+ (n-1) - (n-1); // simpler: fixed sequence
 var seq=[];var idx=0;for(var k=0;k<n*3;k++){seq.push(idx%n);idx++}
 while(seq[seq.length-1]!==pick)seq.push(seq[seq.length-1]%n===pick?pick:(seq[seq.length-1]+1)%n);
 if(seq[seq.length-1]!==pick)seq.push(pick);
 var t=0;
 function stepFn(){
  var cur2=seq[t];
  items.forEach(function(w,i){w.style.transform=i===cur2?'scale(1.22)':'scale(1)';w.style.opacity=i===cur2?'1':'.55';w.style.zIndex=i===cur2?2:1});
  center.querySelector('#cn').textContent=S.players[cur2].name;
  vibrate(10);
  t++;
  if(t<seq.length){var delay=60+Math.pow(t/seq.length,2)*320;setTimeout(stepFn,delay)}
  else{el.querySelector('#msg').textContent='الدولاب وقف على '+S.players[pick].name;el.querySelector('#go').disabled=false;el.querySelector('#go').textContent='يلا يا '+S.players[pick].name;vibrate([60,50,60])}
 }
 setTimeout(stepFn,400);
 el.querySelector('#go').onclick=function(){coin(pick)};
 el.querySelector('[data-act]').onclick=function(){agePicker()};
}
function coinSvg(face,sx){return '<div style="transform:scaleX('+sx+');transition:transform .09s linear">'+coinFace(face)+'</div>'}
function coinFace(face){
 var ac=face==='t'?'#5a9df0':'#ff5d73';
 var ic=face==='t'
  ?'<svg x="68" y="48" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#3a7fd9" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+UI.mic+'</svg><text x="100" y="146" font-size="26" font-weight="800" text-anchor="middle" fill="#0d2b2a" font-family="Noto Kufi Arabic">قول</text>'
  :'<path d="M100 50 L109 80 L140 81 L115 101 L124 132 L100 113 L76 132 L85 101 L60 81 L91 80Z" fill="'+ac+'" stroke="#0d2b2a" stroke-width="4" stroke-linejoin="round"/><text x="100" y="158" font-size="26" font-weight="800" text-anchor="middle" fill="#0d2b2a" font-family="Noto Kufi Arabic">اعمل</text>';
 return '<svg viewBox="0 0 200 200" width="220" height="220"><circle cx="100" cy="100" r="94" fill="#dfe3ee" stroke="#0d2b2a" stroke-width="6"/><circle cx="100" cy="100" r="80" fill="none" stroke="#0d2b2a" stroke-width="2.5" stroke-dasharray="4 7" opacity=".55"/><circle cx="100" cy="100" r="64" fill="#ffd76a" stroke="#0d2b2a" stroke-width="4"/><circle cx="100" cy="100" r="54" fill="none" stroke="'+ac+'" stroke-width="4" opacity=".85"/>'+ic+'</svg>';
}

// 2. coin flip
function coin(pick){
 var p=S.players[pick];
 var type=Math.random()<0.5?'t':'d'; // t=قول d=اعمل
 var color=type==='t'?'#5a9df0':'#ff5d73';
 var label=type==='t'?'قول':'اعمل';
 var h=frame(bar('قول أو اعمل')+
  '<div class="row" style="gap:12px">'+playerAv(p,56,'border-color:#f2b01e;border-width:4px')+'<h1 style="font-size:23px">'+esc(p.name)+'، اقلب العملة</h1></div>'+
  '<div class="center" style="flex:1;gap:12px"><div id="coinw" style="cursor:pointer"></div>'+
  '<div class="spinmsg" id="msg">دوس على العملة</div></div>'+
  '<div class="note">وش قول · ضهر اعمل · العملة هي اللي بتختار</div>'+
  '<button class="btn y" id="go" disabled>اسحب كارت</button>');
 var el=div(h);render(el);
 var cw=el.querySelector('#coinw');
 cw.innerHTML=coinFace('t');
 var flipping=false;
 cw.onclick=function(){
  if(flipping)return;flipping=true;vibrate(30);sfx('coin');
  el.querySelector('#msg').textContent='بتلف...';
  var frames=[['t',0.1],['t',0.55],['d',0.12],['d',0.6],['t',0.1],['t',0.7],['d',0.15],['d',0.8],[type,0.2],[type,1]];
  var i=0;
  function f(){cw.innerHTML=coinSvg(frames[i][0],frames[i][1]);vibrate(8);i++;
   if(i<frames.length)setTimeout(f,90+i*22);
   else{cw.innerHTML=coinFace(type);
    el.querySelector('#msg').innerHTML='<span class="tagpill pop" style="background:'+color+';font-size:18px;padding:8px 22px">العملة قالت: '+label+'</span>';
    var go=el.querySelector('#go');go.disabled=false;go.textContent='اسحب كارت '+label;go.style.background='linear-gradient(#f2b01e,#f2b01e)';vibrate([50,60,50])}}
  setTimeout(f,120);
 };
 el.querySelector('#go').onclick=function(){draw(pick,type)};
}
// 3. draw a card of that type
function draw(pick,type){
 var p=S.players[pick],color=type==='t'?'#a9d4ff':'#ff7d95',label=type==='t'?'قول':'اعمل';
 var card=deck(type);
 var h=frame(bar('قول أو اعمل')+
  '<div class="row" style="gap:12px">'+playerAv(p,52,'border-color:#f2b01e;border-width:4px')+'<h1 style="font-size:22px">'+esc(p.name)+'، اسحب كارت</h1></div>'+
  '<div class="deckfan" style="margin-top:26px" id="fan"></div>'+
  '<div class="note" style="margin-top:16px">كل كارت عليه من نجمة لـ 3 نجوم حسب الصعوبة · نجمة = 100 نقطة</div>'+
  '<div style="flex:1"></div><div class="note">كروت '+label+' · بتتخلط ومتترجعش</div>',type==='t'?'#e4eef2':'#fff0e9');
 var el=div(h);render(el);
 var fan=el.querySelector('#fan');
 fan.innerHTML=[-8,0,8].map(function(r,i){return '<div class="cardback pop" data-i="'+i+'" style="background:'+color+';transform:rotate('+r+'deg) translateY('+(i==1?-8:8)+'px)">'+starOutline(26)+starOutline(26)+starOutline(26)+'</div>'}).join('');
 var picked=false;
 fan.querySelectorAll('.cardback').forEach(function(b){b.onclick=function(){
  if(picked)return;picked=true;vibrate(40);
  fan.querySelectorAll('.cardback').forEach(function(x){if(x!==b)x.style.opacity='.35'});
  setTimeout(function(){reveal(pick,type,card)},350);
 }});
 el.querySelector('[data-act]').onclick=function(){agePicker()};
}
// 4. card reveal with 2 options
function reveal(pick,type,card){
 var p=S.players[pick],isT=type==='t',label=isT?'قول':'اعمل';
 var bg=isT?'#a9d4ff':'#ff9fb0',pts=card.s*100;
 var h=frame(bar('قول أو اعمل')+
  '<div class="row" style="gap:10px">'+playerAv(p,52,'border-color:#f2b01e;border-width:4px')+'<h1 style="font-size:22px">كارت '+esc(p.name)+'</h1><span class="pill" style="margin-inline-start:auto">'+(G.age==='u18'?'تحت 18':'فوق 18')+'</span></div>'+
  '<div class="pop" style="background:'+bg+';border:4px solid #0d2b2a;border-radius:30px;padding:14px 12px;box-shadow:0 9px 0 rgba(0,0,0,.28);display:flex;flex-direction:column;gap:9px;position:relative;overflow:hidden">'+
  '<div style="position:absolute;width:110px;height:110px;border-radius:50%;background:rgba(255,255,255,.35);top:-42px;left:-36px"></div>'+
  '<div style="display:flex;justify-content:space-between;align-items:center;position:relative"><span class="tagpill">'+(isT?ui('mic',16):'<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 2 L14.5 8.5 L21 9 L16 13.5 L17.5 20 L12 16.5 L6.5 20 L8 13.5 L3 9 L9.5 8.5Z" fill="#ff5d73"/></svg>')+' '+label+' × 2</span>'+starSvg(card.s)+'</div>'+
  '<button class="opt" data-i="0" style="position:relative"><div class="rd"></div><div style="font-size:16px;font-weight:800;line-height:1.6">'+esc(card.o[0])+'</div></button>'+
  '<button class="opt" data-i="1" style="position:relative"><div class="rd"></div><div style="font-size:16px;font-weight:800;line-height:1.6">'+esc(card.o[1])+'</div></button>'+
  '<div style="text-align:center;font-size:12px;font-weight:800;opacity:.75">اختار واحدة منهم · صعوبة '+['','سهلة','متوسطة','صعبة'][card.s]+' = '+pts+' نقطة</div></div>'+
  '<div style="flex:1"></div>'+
  '<button class="btn y" id="done" disabled>'+(isT?'جاوبت':'عملتها')+' · +'+pts+'</button>'+
  '<button class="btn ghost" id="skip" style="color:#e5384f" disabled>عدي · -'+pts+'</button>');
 var el=div(h);render(el);var sel=-1;
 el.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){sel=+b.dataset.i;el.querySelectorAll('.opt').forEach(function(x){x.classList.toggle('sel',+x.dataset.i===sel)});el.querySelector('#done').disabled=false;el.querySelector('#skip').disabled=false;vibrate(20)}});
 el.querySelector('#done').onclick=function(){p.score+=pts;after(card.o[sel],pts,true)};
 el.querySelector('#skip').onclick=function(){sfx('wrong');p.score-=pts;after(card.o[sel],-pts,false)};
}
function after(text,delta,done){
 G.plays++;G.turn++;
 savePlayers();
 var p=cur();
 var h=frame(bar('قول أو اعمل')+
  '<div class="center" style="flex:1;gap:14px">'+
  '<div class="tagpill pop" style="font-size:22px;padding:12px 26px;background:'+(done?'#7fd873':'#ff8fa3')+'">'+(delta>0?'+':delta)+' نقطة</div>'+
  '<div class="note">الدور الجاي على</div>'+
  '<div class="pop">'+playerAv(p,90,'border-width:5px;border-color:#f2b01e')+'</div>'+
  '<h1 style="font-size:28px">'+esc(p.name)+'</h1>'+
  '<button class="btn y" id="nx" style="max-width:280px">'+(G.plays>=totalTurns()?'النتيجة النهائية':'الدور الجاي')+'</button></div>');
 var el=div(h);render(el);
 el.querySelector('#nx').onclick=function(){turn()};
}
function gameOver(){
 var rank=S.players.slice().sort(function(a,b){return b.score-a.score});
 var w=rank[0];sfx('win');recordBest('قول أو اعمل',S.players);
 var h=frame('<div class="bar"><span></span><span class="pill on">خلصت اللعبة!</span></div>'+
  '<div class="center" style="flex:1;gap:12px">'+
  '<div class="note">أكتر واحد جمع نجوم</div>'+
  '<div class="pop">'+playerAv(w,110,'border-width:5px;border-color:#f2b01e')+'</div>'+
  '<h1 style="font-size:32px">'+esc(w.name)+'</h1>'+
  '<b style="font-size:20px;color:#d99a12">'+w.score+' نقطة</b>'+
  '<div style="display:flex;flex-direction:column;gap:8px;width:100%">'+rank.map(function(p,i){return '<div class="listcard" style="'+(i==0?'background:#fbeccc;':'')+'"><span style="width:26px;height:26px;border-radius:50%;background:'+(['#f2b01e','#e8e8f0','#ffd9a8'][i]||'#fff')+';border:2px solid #0d2b2a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;flex:none">'+(i+1)+'</span><div class="nm">'+esc(p.name)+'</div><b style="font-size:19px">'+p.score+'</b></div>'}).join('')+'</div>'+
  '<button class="btn y" id="again">العب تاني</button><button class="btn ghost" id="home">رجوع للألعاب</button></div>','#fff3f5');
 var el=div(h);render(el);
 el.querySelector('#again').onclick=function(){S.players.forEach(function(p){p.score=0});setup()};
 el.querySelector('#home').onclick=showHub;
 S.players.forEach(function(p){p.score=0});savePlayers();
}
return {setup:setup,coinFace:coinFace,coinSvg:coinSvg};
})();
