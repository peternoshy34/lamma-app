// موبايلك فوق - phone on forehead, one device, teams or solo
var HFGame=(function(){
var CATS=[
 {k:'anim',l:'حيوانات',src:['حيوانات']},
 {k:'food',l:'أكل وشرب',src:['أكل']},
 {k:'place',l:'أماكن',src:['أماكن']},
 {k:'film',l:'أفلام ومسلسلات',src:['أفلام عربي','أفلام أجنبي']},
 {k:'job',l:'مهن',src:['وظائف']},
 {k:'ball',l:'كرة القدم',src:['لاعبين','أندية كورة']}
];
var G=null,CFG=null;
function cfgLoad(){CFG={mode:pref('hf_mode','teams'),secs:pref('hf_secs',60),rounds:pref('hf_rounds',2),cats:pref('hf_cats',['anim','food','place','film','job','ball'])}}
function cfgSave(){try{['mode','secs','rounds','cats'].forEach(function(k){localStorage.setItem('lamma_hf_'+k,JSON.stringify(CFG[k]))})}catch(e){}}
function words(keys){var out=[];CATS.forEach(function(c){if(keys.indexOf(c.k)<0)return;c.src.forEach(function(s){(SPYWORDS[s]||[]).forEach(function(w){if(w.length<=22&&out.indexOf(w)<0)out.push(w)})})});return shuffle(out)}
function orient(land){try{if(window.AndroidShare&&AndroidShare.orient)AndroidShare.orient(!!land)}catch(e){}}
function setup(){orient(false);cfgLoad();playersScreen('موبايلك فوق',options,'hf')}
function chipRow(items,sel,attr){return items.map(function(c){return '<button class="chip'+(sel(c)?' on':'')+'" '+attr+'="'+c.k+'">'+c.l+'</button>'}).join('')}
function options(){
 var has=S.players.length;
 var h=frame(bar('موبايلك فوق')+
  '<h1 style="font-size:24px">إعدادات اللعبة</h1>'+
  '<div class="card" style="background:#fff"><b style="font-size:16px">اللعب</b><div id="mo" style="margin-top:6px"></div></div>'+
  '<div class="card" style="background:#fff"><b style="font-size:16px">التصنيفات</b><div id="ct" style="margin-top:6px"></div></div>'+
  '<div class="card" style="background:#fff"><div class="row"><b style="font-size:16px;flex:1">وقت الدور</b><div id="sc"></div></div><div class="row" style="margin-top:8px"><b style="font-size:16px;flex:1" id="rl"></b><div id="rc"></div></div></div>'+
  '<div class="note">100 نقطة على كل كلمة صح · العدّي مفيهوش خصم · الدور بيتلعب والموبايل على الجبهة</div>'+
  '<div style="flex:1"></div><button class="btn y" id="go">يلا نبدأ</button>');
 var el=div(h);render(el);
 function draw(){
  el.querySelector('#mo').innerHTML=chipRow([{k:'teams',l:'فرق (اتنين)'},{k:'solo',l:'كل واحد لوحده'}],function(c){return c.k===CFG.mode},'data-m');
  el.querySelector('#ct').innerHTML=chipRow(CATS,function(c){return CFG.cats.indexOf(c.k)>=0},'data-c');
  el.querySelector('#sc').innerHTML=[30,60,90].map(function(n){return '<button class="chip'+(CFG.secs===n?' on':'')+'" data-s="'+n+'">'+n+' ث</button>'}).join('');
  el.querySelector('#rl').textContent=CFG.mode==='teams'?'أدوار كل فريق':'أدوار كل لاعب';
  el.querySelector('#rc').innerHTML=[1,2,3].map(function(n){return '<button class="chip'+(CFG.rounds===n?' on':'')+'" data-r="'+n+'">'+n+'</button>'}).join('');
  el.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){CFG.mode=b.dataset.m;vibrate(15);draw()}});
  el.querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){var i=CFG.cats.indexOf(b.dataset.c);if(i>=0){if(CFG.cats.length>1)CFG.cats.splice(i,1)}else CFG.cats.push(b.dataset.c);vibrate(15);draw()}});
  el.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){CFG.secs=+b.dataset.s;vibrate(15);draw()}});
  el.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){CFG.rounds=+b.dataset.r;vibrate(15);draw()}});
 }
 draw();
 el.querySelector('[data-act]').onclick=setup;
 el.querySelector('#go').onclick=function(){cfgSave();start()};
}
function start(){
 S.players.forEach(function(p){p.score=0});
 G={deck:words(CFG.cats),di:0,turn:0,teams:null,order:[],hist:[]};
 if(CFG.mode==='teams'&&S.players.length>=2){split();teamsScreen()}
 else{CFG.mode='solo';G.order=shuffle(S.players.map(function(_,i){return i}));G.total=S.players.length*CFG.rounds;ready()}
}
var TN=[{n:'الفريق الأحمر',c:'#ff6b6b'},{n:'الفريق الأخضر',c:'#2f9e8f'}];
function split(){
 var idx=shuffle(S.players.map(function(_,i){return i}));
 G.teams=[{m:[],score:0,pi:0},{m:[],score:0,pi:0}];
 idx.forEach(function(i,k){G.teams[k%2].m.push(i)});
 G.total=2*CFG.rounds;
}
function teamsScreen(){
 var col=function(t,i){return '<div class="card" style="flex:1;background:'+TN[i].c+';color:#fff;padding:12px"><b style="font-size:18px">'+TN[i].n+'</b><div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">'+t.m.map(function(pi){return '<div style="display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.22);border-radius:18px;padding:5px 8px">'+playerAv(S.players[pi],32)+'<b style="font-size:15px">'+esc(S.players[pi].name)+'</b></div>'}).join('')+'</div></div>'};
 var h=frame(bar('موبايلك فوق')+'<h1 style="font-size:24px;text-align:center">الفرق</h1>'+
  '<div style="display:flex;gap:10px">'+col(G.teams[0],0)+col(G.teams[1],1)+'</div>'+
  '<button class="btn ghost" id="sh">اخلط الفرق تاني</button><div style="flex:1"></div><button class="btn y" id="go">ابدأ</button>');
 var el=div(h);render(el);
 el.querySelector('#sh').onclick=function(){vibrate(20);split();teamsScreen()};
 el.querySelector('#go').onclick=function(){ready()};
 el.querySelector('[data-act]').onclick=options;
}
function holder(){
 if(G.teams){var ti=G.turn%2,t=G.teams[ti];return {ti:ti,p:S.players[t.m[t.pi%t.m.length]],team:TN[ti]}}
 return {ti:-1,p:S.players[G.order[G.turn%G.order.length]]};
}
function ready(){
 if(G.turn>=G.total)return result();
 var H=holder();
 var cal=pref('hf_cal',false);
 var h=frame(bar('موبايلك فوق')+
  '<div class="center" style="flex:1;gap:12px">'+
  (H.team?'<span class="tagpill" style="background:'+H.team.c+';color:#fff;font-size:16px">'+H.team.n+'</span>':'')+
  '<div class="pop">'+playerAv(H.p,100,'border-width:5px;border-color:#f2b01e')+'</div>'+
  '<h1 style="font-size:28px">'+esc(H.p.name)+'</h1>'+
  '<div style="font-size:15px;font-weight:700;text-align:center;line-height:1.7;max-width:300px">حط الموبايل على جبهتك والشاشة ناحية الباقيين.<br>هم بيشرحوا الكلمة من غير ما يقولوها.<br>ميّل راسك <b>يمين</b> لو عرفتها، و<b>شمال</b> لو هتعدّيها.</div>'+
  (G.teams?'<div class="note">النتيجة: '+TN[0].n+' '+G.teams[0].score+' · '+TN[1].n+' '+G.teams[1].score+'</div>':'')+
  '</div>'+
  '<div class="row" style="gap:8px"><button class="btn ghost" id="cal" style="font-size:15px;padding:11px">'+(cal?'اعمل معايرة تاني':'معايرة الميل')+'</button><button class="btn ghost" id="swp" style="font-size:15px;padding:11px">اعكس اليمين والشمال</button></div>'+
  '<button class="btn y" id="go">جاهز · '+(G.turn+1)+' من '+G.total+'</button>');
 var el=div(h);render(el);
 el.querySelector('#swp').onclick=function(){var s=-pref('hf_sign',1);localStorage.setItem('lamma_hf_sign',JSON.stringify(s));toast('اتعكس الاتجاه');vibrate(20)};
 el.querySelector('#cal').onclick=function(){calibrate(function(){ready()})};
 el.querySelector('#go').onclick=function(){vibrate(40);if(!pref('hf_cal',false))calibrate(function(){play(H)});else play(H)};
 el.querySelector('[data-act]').onclick=options;
}
// ---------- sensor ----------
var Sensor=(function(){
 var on=false,gx=0,gy=0,gz=0,py=0,last=0,cbs=[],seen=false;
 function h(e){var a=e.accelerationIncludingGravity;if(!a||a.x==null)return;seen=true;last=Date.now();py=gy;gx=a.x;gy=a.y;gz=a.z;cbs.forEach(function(f){f()})}
 function angle(){return Math.atan2(gy,gx)*180/Math.PI}
 return {start:function(f){if(f)cbs.push(f);if(!on){window.addEventListener('devicemotion',h);on=true}},
  stop:function(){cbs=[];if(on){window.removeEventListener('devicemotion',h);on=false}},
  angle:angle,gx:function(){return gx},dy:function(){return gy-py},alive:function(){return seen}};
})();
function wrap(d){while(d>180)d-=360;while(d<-180)d+=360;return d}
var LAY=null;
function layer(bg){
 if(LAY)LAY.remove();
 LAY=document.createElement('div');LAY.id='hfl';LAY.style.cssText='position:fixed;inset:0;z-index:60;background:'+bg+';display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:inherit;direction:rtl;overflow:hidden';
 document.body.appendChild(LAY);return LAY;
}
function killLayer(){Sensor.stop();if(LAY){LAY.remove();LAY=null}}
// calibration: capture neutral, then ask for a tilt to the player's right
function calibrate(done){
 orient(true);
 var L=layer('#2f9e8f'),step=0,neutral=0,t0=0,got=false,tm=null;
 L.innerHTML='<div style="font-size:5.5vh;font-weight:800;text-align:center;padding:0 6vw" id="m"></div><div style="font-size:3.4vh;margin-top:2vh;opacity:.9;text-align:center;padding:0 6vw" id="s"></div><button id="x" style="position:absolute;top:2vh;right:3vw;background:rgba(255,255,255,.25);border:none;color:#fff;border-radius:99px;padding:1vh 4vh;font-size:3vh;font-family:inherit">إلغاء</button><button id="sk" style="position:absolute;bottom:3vh;background:#fff;border:none;color:#0d2b2a;border-radius:99px;padding:1.4vh 5vh;font-size:3.2vh;font-weight:800;font-family:inherit">تخطي · هستعمل الأزرار</button>';
 var m=L.querySelector('#m'),s=L.querySelector('#s');
 function finish(){clearTimeout(tm);killLayer();orient(false);setTimeout(done,250)}
 L.querySelector('#x').onclick=finish;
 L.querySelector('#sk').onclick=finish;
 m.textContent='حط الموبايل على جبهتك';s.textContent='ومتتحركش ثانيتين';
 Sensor.start(function(){
  var a=Sensor.angle();
  if(step===0){if(!t0)t0=Date.now();neutral=neutral*0.8+a*0.2;if(!neutral)neutral=a;if(Date.now()-t0>2200){step=1;neutral=a;m.textContent='دلوقتي ميّل راسك ناحية اليمين';s.textContent='ناحية إيدك اليمين، وارجع تاني'}}
  else if(step===1){var d=wrap(a-neutral);if(Math.abs(d)>25){var sg=d>0?1:-1;try{localStorage.setItem('lamma_hf_sign',JSON.stringify(sg));localStorage.setItem('lamma_hf_gs',JSON.stringify(Sensor.gx()>=0?1:-1));localStorage.setItem('lamma_hf_cal','true')}catch(e){}step=2;m.textContent='تمام!';s.textContent='اتسجل اتجاه اليمين';vibrate([40,40,40]);setTimeout(finish,1200)}}
 });
 tm=setTimeout(function(){if(!Sensor.alive()){m.textContent='الحساس مش شغال على الجهاز ده';s.textContent='هتلعب بالأزرار'}},2500);
}
// ---------- play ----------
function play(H){
 orient(true);
 var L=layer('#ff6b6b');
 L.innerHTML='<div id="cd" style="font-size:40vh;font-weight:800;line-height:1"></div><div style="font-size:4vh;font-weight:800;opacity:.9">جهّز نفسك</div><button id="x" style="position:absolute;top:2vh;right:3vw;background:rgba(255,255,255,.25);border:none;color:#fff;border-radius:99px;padding:1vh 4vh;font-size:3vh;font-family:inherit">إلغاء</button>';
 var cd=L.querySelector('#cd');
 var n=3;cd.textContent=n;vibrate(30);
 var ci=setInterval(function(){n--;if(n>0){cd.textContent=n;vibrate(30)}else{clearInterval(ci);real(H)}},1000);
 L.querySelector('#x').onclick=function(){clearInterval(ci);killLayer();orient(false);ready()};
}
function real(H){
 var L=layer('#2f9e8f');
 var secs=CFG.secs,left=secs,got=[],passed=[],word='',ended=false,lastHit=0,armed=false,neutral=null,cal=pref('hf_sign',1),gs=pref('hf_gs',1),nSamples=0,sum=0;
 L.innerHTML=
  '<div style="position:absolute;top:0;left:0;right:0;height:1.6vh;background:rgba(0,0,0,.18)"><div id="tb" style="height:100%;width:100%;background:#f2b01e;transition:width 1s linear"></div></div>'+
  '<div style="position:absolute;top:2.6vh;left:3vw;right:3vw;display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:4vh"><span id="sc">0</span><span id="tm">'+secs+'</span><button id="x" style="background:rgba(255,255,255,.25);border:none;color:#fff;border-radius:99px;padding:.8vh 3.5vh;font-size:3vh;font-family:inherit">وقّف</button></div>'+
  '<div id="w" style="font-weight:800;text-align:center;line-height:1.25;width:88vw;position:absolute;left:6vw;top:46%;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;height:50vh;overflow:hidden"><span id="wt" style="display:block;max-width:100%;overflow-wrap:break-word"></span></div>'+
  '<div style="position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 8vh);left:5vw;right:5vw;display:flex;flex-direction:row-reverse;justify-content:space-between;gap:3vw"><button id="bc" style="flex:1;background:#fff;color:#2f9e8f;border:none;border-radius:99px;padding:1.6vh;font-size:3.6vh;font-weight:800;font-family:inherit">صح</button><button id="bp" style="flex:1;background:#f2b01e;color:#0d2b2a;border:none;border-radius:99px;padding:1.6vh;font-size:3.6vh;font-weight:800;font-family:inherit">عدّي</button></div>'+
  '<div id="fl" style="position:absolute;top:9vh;left:50%;transform:translateX(-50%);font-size:4.6vh;font-weight:800;padding:.6vh 4vh;border-radius:99px;background:rgba(255,255,255,.9);color:#0d2b2a;opacity:0;pointer-events:none"></div>';
 var W=L.querySelector('#w');
 var WT=L.querySelector('#wt');
 function fit(){
  var box=W,maxH=box.clientHeight,maxW=box.clientWidth,fs=Math.min(window.innerHeight*0.42,360);
  WT.style.fontSize=fs+'px';
  var tries=0;while((WT.scrollWidth>maxW+1||WT.offsetHeight>maxH)&&fs>20&&tries<80){fs*=0.93;WT.style.fontSize=fs+'px';tries++}
 }
 function next(){word=G.deck[G.di%G.deck.length];G.di++;WT.textContent=word;fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!ended&&WT.textContent===word)fit()})}
 function flash(ok){var f=L.querySelector('#fl');L.style.transition='background .15s';L.style.background=ok?'#1f8f4e':'#e08a00';f.textContent=ok?'صح':'عدّي';f.style.opacity='1';vibrate(ok?[40]:[20]);
  setTimeout(function(){f.style.opacity='0';L.style.background='#2f9e8f'},380)}
 function hit(ok){
  if(ended||Date.now()-lastHit<650)return;lastHit=Date.now();
  if(ok){got.push(word);H.p&&0;L.querySelector('#sc').textContent=got.length*100;try{sfx('win')}catch(e){}}else{passed.push(word);try{sfx('wrong')}catch(e){}}
  WT.textContent='';flash(ok);
  setTimeout(function(){if(!ended)next()},380);
 }
 L.querySelector('#bc').onclick=function(){hit(true)};
 L.querySelector('#bp').onclick=function(){hit(false)};
 function end(quit){if(ended)return;ended=true;clearInterval(ti);killLayer();orient(false);try{sfx('coin')}catch(e){}setTimeout(function(){summary(H,got,passed)},300)}
 L.querySelector('#x').onclick=function(){end(true)};
 var ti=setInterval(function(){left--;L.querySelector('#tm').textContent=left;L.querySelector('#tb').style.width=(left/secs*100)+'%';if(left<=5&&left>0){vibrate(15)}if(left<=0)end(false)},1000);
 next();
 // sensor: neutral from first 1s of samples, then tilt/flick
 var t0=Date.now(),fl=0;
 Sensor.start(function(){
  if(ended)return;var a=Sensor.angle();
  var flip=(Sensor.gx()>=0?1:-1)===gs?1:-1; // phone flipped 180 since calibration
  if(neutral===null){nSamples++;sum+=a;if(Date.now()-t0>900&&nSamples>5){neutral=sum/nSamples;armed=true}return}
  var d=wrap(a-neutral)*cal*flip;
  if(armed){
   if(d>28){armed=false;hit(true)}
   else if(d<-28){armed=false;hit(false)}
   else{ // quick flick (shake) along the same axis
    var dy=Sensor.dy()*cal*flip;
    if(Math.abs(dy)>13){armed=false;hit(dy>0)}
   }
  }else if(Math.abs(d)<14)armed=true;
 });
}
function summary(H,got,passed){
 var pts=got.length*100;
 if(G.teams){G.teams[H.ti].score+=pts;G.teams[H.ti].pi++}
 else H.p.score+=pts;
 G.turn++;savePlayers();
 var h=frame(bar('موبايلك فوق')+
  '<div class="center" style="gap:8px"><div class="row" style="gap:10px">'+playerAv(H.p,54)+'<h1 style="font-size:22px">'+esc(H.p.name)+(H.team?' · '+H.team.n:'')+'</h1></div>'+
  '<div class="tagpill pop" style="font-size:24px;padding:10px 26px;background:#7fd873">+'+pts+' نقطة</div></div>'+
  '<div style="display:flex;gap:10px;flex:1;min-height:0;margin-top:6px">'+
  '<div class="card" style="flex:1;background:#e3f1ec;overflow:auto"><b style="font-size:15px">صح ('+got.length+')</b><div style="font-size:14px;font-weight:700;line-height:1.8;margin-top:4px">'+(got.map(esc).join('<br>')||'-')+'</div></div>'+
  '<div class="card" style="flex:1;background:#fff1d6;overflow:auto"><b style="font-size:15px">عدّيت ('+passed.length+')</b><div style="font-size:14px;font-weight:700;line-height:1.8;margin-top:4px">'+(passed.map(esc).join('<br>')||'-')+'</div></div></div>'+
  '<button class="btn y" id="nx" style="margin-top:8px">'+(G.turn>=G.total?'النتيجة النهائية':'الدور الجاي')+'</button>');
 var el=div(h);render(el);
 el.querySelector('#nx').onclick=function(){ready()};
 el.querySelector('[data-act]').onclick=function(){showHub()};
}
function result(){
 var items;
 if(G.teams){items=G.teams.map(function(t,i){return {p:{name:TN[i].n,av:S.players[t.m[0]].av},delta:0,score:t.score}})}
 else items=S.players.map(function(p){return {p:p,delta:0,score:p.score}});
 items.sort(function(a,b){return b.score-a.score});
 var tie=items.length>1&&items[0].score===items[1].score;
 try{sfx('win')}catch(e){}
 recordBest('موبايلك فوق',G.teams?G.teams.map(function(t,i){return {name:TN[i].n,score:t.score}}):S.players);
 var h=frame('<div class="bar"><span></span><span class="pill on">خلصت اللعبة!</span></div>'+
  '<div class="center" style="flex:1;gap:12px"><div class="note">'+(tie?'تعادل!':'الفايز')+'</div><h1 style="font-size:32px">'+esc(tie?items[0].p.name+' و '+items[1].p.name:items[0].p.name)+'</h1>'+rankHTML(items)+
  '<button class="btn y" id="again">العب تاني</button><button class="btn ghost" id="home">رجوع للألعاب</button></div>','#f7f3ea');
 var el=div(h);render(el);
 el.querySelector('#again').onclick=function(){S.players.forEach(function(p){p.score=0});setup()};
 el.querySelector('#home').onclick=showHub;
 S.players.forEach(function(p){p.score=0});savePlayers();
}
return {setup:setup,_s:Sensor};
})();
