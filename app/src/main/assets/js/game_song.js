// سمعني كدا تاني - guess the singer from a short clip (Deezer previews, iTunes backup)
var SongGame=(function(){
var GEN=[{k:'all',l:'كله كله'},{k:'eo',l:'مصري قديم'},{k:'en',l:'مصري حديث'},{k:'mh',l:'مهرجانات'},{k:'rp',l:'راب مصري'},{k:'rf',l:'راب أجنبي'},{k:'ar',l:'عربي'},{k:'fo',l:'أجنبي'},{k:'kd',l:'أطفال'}];
var CFG=null,G=null,AU=null,jid=0,TM=null;
function cfgLoad(){CFG={gen:pref('sg_gen',['all']),secs:pref('sg_secs',5),n:pref('sg_n',10),mode:pref('sg_mode','choice')}}
function cfgSave(){try{['gen','secs','n','mode'].forEach(function(k){localStorage.setItem('lamma_sg_'+k,JSON.stringify(CFG[k]))})}catch(e){}}
function pool(gen){return SONGS.filter(function(s){return gen.indexOf('all')>=0||gen.indexOf(s[0])>=0})}
// ---- preview resolving (JSONP: no CORS needed) ----
function jsonp(url,cb,ms){
 var n='__sg'+(++jid),done=false,s=document.createElement('script');
 function fin(d){if(done)return;done=true;try{delete window[n]}catch(e){window[n]=null}s.remove();cb(d)}
 window[n]=function(d){fin(d)};
 s.onerror=function(){fin(null)};
 s.src=url+(url.indexOf('?')>=0?'&':'?')+(url.indexOf('itunes')>=0?'callback=':'output=jsonp&callback=')+n;
 document.body.appendChild(s);setTimeout(function(){fin(null)},ms||5000);
}
function resolve(item,cb){
 jsonp('https://api.deezer.com/track/'+item[4],function(d){
  if(d&&d.preview){return cb(d.preview)}
  jsonp('https://itunes.apple.com/search?limit=3&entity=song&term='+encodeURIComponent(item[2]+' '+item[3]),function(x){
   var r=x&&x.results&&x.results.filter(function(t){return t.previewUrl})[0];
   cb(r?r.previewUrl:null);
  });
 });
}
// try songs until one has a playable clip; calls cb(item,url) or cb(null)
function findClip(list,tries,cb,skip){
 if(tries<=0||!list.length)return cb(null);
 var it=list.shift();
 resolve(it,function(url){
  if(!url)return findClip(list,tries-1,cb);
  testAudio(url,function(ok){ok?cb(it,url):findClip(list,tries-1,cb)});
 });
}
function testAudio(url,cb){
 var a=new Audio(),done=false;a.preload='auto';
 function fin(ok){if(done)return;done=true;a.oncanplaythrough=a.onerror=a.onloadeddata=null;cb(ok,a)}
 a.onloadeddata=function(){fin(true)};a.oncanplaythrough=function(){fin(true)};a.onerror=function(){fin(false)};
 a.src=url;try{a.load()}catch(e){}
 setTimeout(function(){fin(false)},7000);
}
function stopAudio(){try{if(AU){AU.pause();AU.onended=null}}catch(e){}if(TM){clearTimeout(TM);TM=null}}
// play url from the start for `secs` seconds; calls onEnd
function playClip(url,secs,onEnd,onFail){
 stopAudio();
 if(!AU)AU=new Audio();
 AU.src=url;AU.currentTime=0;
 var p=null;try{p=AU.play()}catch(e){}
 if(p&&p.catch)p.catch(function(){onFail&&onFail()});
 TM=setTimeout(function(){try{AU.pause()}catch(e){}TM=null;onEnd&&onEnd()},secs*1000);
}
function who(it){return [it[1]].concat(it[5]||[])}
function whoText(it){return who(it).join(' و ')}
function isOk(c,it){return who(it).indexOf(c)>=0}
// ---- flow ----
function setup(){cfgLoad();playersScreen('سمعني كدا تاني',options,'song',function(){})}
function chips(items,sel,attr){return items.map(function(c){return '<button class="chip'+(sel(c)?' on':'')+'" '+attr+'="'+c.k+'">'+c.l+'</button>'}).join('')}
function options(){
 var h=frame(bar('سمعني كدا تاني')+'<h1 style="font-size:24px">إعدادات اللعبة</h1>'+
  '<div class="card" style="background:#fff"><b style="font-size:16px">نوع الأغاني</b><div id="gn" style="margin-top:6px"></div></div>'+
  '<div class="card" style="background:#fff"><div class="row"><b style="font-size:16px;flex:1">مدة المقطع</b><div id="sc"></div></div><div class="row" style="margin-top:8px"><b style="font-size:16px;flex:1">عدد الأغاني</b><div id="nc"></div></div><div class="row" style="margin-top:8px"><b style="font-size:16px;flex:1">الإجابة</b><div id="md"></div></div></div>'+
  '<div class="note">الأغاني بتتشغل من الإنترنت كمقاطع قصيرة · لازم النت شغال · 100 نقطة (50 لو سمعت زيادة)</div>'+
  '<div style="flex:1"></div><button class="btn y" id="go">يلا نبدأ</button>');
 var el=div(h);render(el);
 function draw(){
  el.querySelector('#gn').innerHTML=chips(GEN,function(c){return CFG.gen.indexOf(c.k)>=0},'data-g');
  el.querySelector('#sc').innerHTML=[3,5,8].map(function(n){return '<button class="chip'+(CFG.secs===n?' on':'')+'" data-s="'+n+'">'+n+' ث</button>'}).join('');
  el.querySelector('#nc').innerHTML=[5,10,15].map(function(n){return '<button class="chip'+(CFG.n===n?' on':'')+'" data-n="'+n+'">'+n+'</button>'}).join('');
  el.querySelector('#md').innerHTML=chips([{k:'choice',l:'اختيارات'},{k:'aloud',l:'بصوت عالي'}],function(c){return c.k===CFG.mode},'data-m');
  el.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){var k=b.dataset.g;if(k==='all')CFG.gen=['all'];else{CFG.gen=CFG.gen.filter(function(x){return x!=='all'});var i=CFG.gen.indexOf(k);if(i>=0)CFG.gen.splice(i,1);else CFG.gen.push(k);if(!CFG.gen.length)CFG.gen=['all']}vibrate(15);draw()}});
  el.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){CFG.secs=+b.dataset.s;vibrate(15);draw()}});
  el.querySelectorAll('[data-n]').forEach(function(b){b.onclick=function(){CFG.n=+b.dataset.n;vibrate(15);draw()}});
  el.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){CFG.mode=b.dataset.m;vibrate(15);draw()}});
 }
 draw();
 el.querySelector('[data-act]').onclick=setup;
 el.querySelector('#go').onclick=function(){cfgSave();start()};
}
function start(){
 S.players.forEach(function(p){p.score=0});
 G={list:shuffle(pool(CFG.gen)),q:0,order:shuffle(S.players.map(function(_,i){return i})),tm:null,hist:[]};
 // never fewer than 4 distinct artists for choices
 next();
}
function next(){
 if(G.q>=CFG.n)return result();
 var p=S.players[G.order[G.q%G.order.length]];
 var h=frame(bar('سمعني كدا تاني')+
  '<div class="center" style="flex:1;gap:12px"><span class="pill on">سؤال '+(G.q+1)+' من '+CFG.n+'</span><div class="pop">'+playerAv(p,96,'border-width:5px;border-color:#f2b01e')+'</div><h1 style="font-size:28px">'+esc(p.name)+'</h1><div class="note" style="font-size:14px;max-width:260px">الدور عليك. اسمع المقطع وخمّن مين بيغني</div></div>'+
  '<button class="btn y" id="go">اسمع</button>');
 var el=div(h);render(el);
 el.querySelector('#go').onclick=function(){vibrate(30);load(p)};
 el.querySelector('[data-act]').onclick=function(){stopAudio();showHub()};
}
function load(p){
 var h=frame(bar('سمعني كدا تاني')+'<div class="center" style="flex:1;gap:14px"><div id="vin" style="width:120px;height:120px">'+songIcon(120)+'</div><div class="note" style="font-size:14px">بجهّز المقطع...</div></div>');
 var el=div(h);render(el);
 findClip(G.list,6,function(it,url){
  if(!it){return fail()}
  G.cur=it;G.url=url;G.extra=0;G.replays=0;G.hist.push(it);
  question(p)
 });
}
function fail(){
 var h=frame(bar('سمعني كدا تاني')+'<div class="center" style="flex:1;gap:14px"><h1 style="font-size:22px">مش قادر أحمّل مقاطع</h1><div class="note" style="font-size:14px;max-width:260px">اتأكد إن النت شغال وجرب تاني</div><button class="btn y" id="r">جرب تاني</button></div>');
 var el=div(h);render(el);
 el.querySelector('#r').onclick=function(){G.list=shuffle(pool(CFG.gen));next()};
 el.querySelector('[data-act]').onclick=showHub;
}
function choices(it){
 var seen={},out=[it[1]];who(it).forEach(function(n){seen[n]=1});
 var same=shuffle(SONGS.filter(function(s){return s[0]===it[0]})),any=shuffle(SONGS);
 [same,any].forEach(function(l){l.forEach(function(s){if(out.length<4&&!seen[s[1]]){seen[s[1]]=1;out.push(s[1])}})});
 return shuffle(out);
}
function question(p){
 var it=G.cur,aloud=CFG.mode==='aloud',ch=aloud?null:choices(it),secs=CFG.secs,answered=false;
 var h=frame(bar('سمعني كدا تاني')+
  '<div class="row" style="gap:10px;justify-content:space-between"><span class="pill on">سؤال '+(G.q+1)+' من '+CFG.n+'</span><span class="pill">'+esc(p.name)+'</span></div>'+
  '<div class="center" style="gap:8px;margin:6px 0"><div id="vin" style="width:116px;height:116px">'+songIcon(116)+'</div><div id="st" class="note" style="font-size:14px">بيشتغل...</div></div>'+
  '<div style="display:flex;gap:8px"><button class="chip" id="rp" style="flex:1;margin:0;padding:10px">اسمع تاني</button><button class="chip" id="mr" style="flex:1;margin:0;padding:10px">اسمع أكتر +5 ث</button></div>'+
  '<div id="ans" style="display:flex;flex-direction:column;gap:9px;margin-top:6px;flex:1"></div>');
 var el=div(h);render(el);
 var vin=el.querySelector('#vin');
 function spin(on){vin.style.animation=on&&!document.body.classList.contains('rm')?'sgspin 1.6s linear infinite':'none'}
 var st=el.querySelector('#st');
 function pl(s){spin(true);st.textContent='بيشتغل...';playClip(G.url,s,function(){spin(false);st.textContent='خلص المقطع'},function(){st.textContent='دوس اسمع تاني'});}
 pl(secs);
 el.querySelector('#rp').onclick=function(){if(G.replays>=2){toast('خلصت الإعادات');return}G.replays++;el.querySelector('#rp').textContent='اسمع تاني ('+(2-G.replays)+')';pl(secs+G.extra)};
 el.querySelector('#mr').onclick=function(){if(G.extra>=10){toast('ده أقصى حد');return}G.extra+=5;pl(secs+G.extra);toast('نص النقط دلوقتي')};
 var ans=el.querySelector('#ans');
 function done(ok){
  if(answered)return;answered=true;stopAudio();spin(false);
  var pts=ok?(G.extra>0?50:100):0;p.score+=pts;savePlayers();
  try{sfx(ok?'win':'wrong')}catch(e){}
  reveal(p,ok,pts);
 }
 if(aloud){
  ans.innerHTML='<div class="note" style="font-size:14px">اللاعب يقول الإجابة بصوت عالي، وبعدين دوس اظهر</div><button class="btn y" id="sh" style="margin-top:auto">اظهر الإجابة</button>';
  ans.querySelector('#sh').onclick=function(){stopAudio();spin(false);ans.innerHTML='<div class="card pop" style="background:#fff;text-align:center"><div class="note">المغني</div><b style="font-size:26px">'+esc(whoText(it))+'</b><div dir="ltr" style="font-size:14px;opacity:.7;margin-top:4px">'+esc(it[3])+'</div></div><div style="flex:1"></div><button class="btn y" id="ok">جاوب صح</button><button class="btn ghost" id="no">غلط</button>';ans.querySelector('#ok').onclick=function(){done(true)};ans.querySelector('#no').onclick=function(){done(false)}};
 }else{
  ans.innerHTML=ch.map(function(c,i){return '<button class="opt" data-i="'+i+'" style="font-size:19px;font-weight:800;padding:15px">'+esc(c)+'</button>'}).join('');
  ans.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){vibrate(20);done(isOk(ch[+b.dataset.i],it))}});
 }
 el.querySelector('[data-act]').onclick=function(){stopAudio();showHub()};
}
function reveal(p,ok,pts){
 var it=G.cur;G.q++;
 var h=frame(bar('سمعني كدا تاني')+
  '<div class="center" style="flex:1;gap:10px"><div class="tagpill pop" style="font-size:22px;padding:10px 26px;background:'+(ok?'#7fd873':'#ff8fa3')+'">'+(ok?'صح! +'+pts:'غلط')+'</div>'+
  '<div class="note">كانت</div><h1 style="font-size:30px;text-align:center">'+esc(whoText(it))+'</h1><div dir="ltr" style="font-size:16px;font-weight:700;opacity:.75">'+esc(it[3])+'</div>'+
  '<button class="chip" id="rp" style="margin-top:6px;padding:9px 22px">اسمعها تاني</button></div>'+
  '<button class="btn y" id="nx">'+(G.q>=CFG.n?'النتيجة النهائية':'السؤال الجاي')+'</button>');
 var el=div(h);render(el);
 el.querySelector('#rp').onclick=function(){playClip(G.url,10,null,null)};
 el.querySelector('#nx').onclick=function(){stopAudio();next()};
 el.querySelector('[data-act]').onclick=function(){stopAudio();showHub()};
}
function result(){
 var items=S.players.map(function(p){return {p:p,delta:0,score:p.score}}).sort(function(a,b){return b.score-a.score});
 try{sfx('win')}catch(e){}recordBest('سمعني كدا تاني',S.players);
 var h=frame('<div class="bar"><span></span><span class="pill on">خلصت اللعبة!</span></div>'+
  '<div class="center" style="flex:1;gap:12px"><div class="note">الفايز</div><h1 style="font-size:32px">'+esc(items[0].p.name)+'</h1>'+rankHTML(items)+
  '<button class="btn y" id="again">العب تاني</button><button class="btn ghost" id="home">رجوع للألعاب</button></div>');
 var el=div(h);render(el);
 el.querySelector('#again').onclick=function(){S.players.forEach(function(p){p.score=0});setup()};
 el.querySelector('#home').onclick=showHub;
 S.players.forEach(function(p){p.score=0});savePlayers();
}
return {who:who,whoText:whoText,isOk:isOk,GEN:GEN,setup:setup,resolve:resolve,findClip:findClip,pool:pool,choices:choices,playClip:playClip,stopAudio:stopAudio,_g:function(){return G},_c:function(){return CFG}};
})();
