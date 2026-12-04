// المزاد + تحدي الـ30: shared bidding engine. One device, players take turns.
var BidGame=(function(){
var PINK='#e5383b',GOLD='#f2b01e',GREEN='#0f766e',INK='#0d2b2a',PAPER='#ffffff';
var CATS=[
 {k:'ball',l:'كورة',sp:'ball',bg:'#4caf50'},
 {k:'song',l:'أغاني',sp:'note',bg:'#c9b8ff'},
 {k:'film',l:'أفلام ومسلسلات',sp:'clap',bg:'#f7c6a8'},
 {k:'gen',l:'معلومات عامة',sp:'magnifier',bg:'#0f766e'},
 {k:'geo',l:'تاريخ وجغرافيا',sp:'trophy',bg:'#f2b01e'},
 {k:'star',l:'مشاهير',sp:'mascot',bg:'#e5383b'}
];
// prompt wording only. No answer lists are shipped; the other players judge each name.
var BANK={
 ball:['لاعبين لعبوا في ريال مدريد','لاعبين لعبوا في برشلونة','لاعبين لعبوا في ليفربول','لاعبين لعبوا في الأهلي','لاعبين لعبوا في الزمالك','لاعبين مصريين لعبوا في أوروبا','لاعبين مصريين لعبوا في الدوري الإنجليزي','لاعبين فازوا بكأس العالم','مدربين كورة','ملاعب كورة','أندية إنجليزية','أندية إسبانية','منتخبات أفريقية في كأس العالم','لاعبين بيلبسوا رقم 10'],
 song:['مطربين مصريين','مطربات مصريات','مطربين خليجيين','أغاني عمرو دياب','أغاني تامر حسني','مطربين لبنانيين','مطربين أجانب','فرق غنائية'],
 film:['أفلام أحمد حلمي','أفلام عادل إمام','أفلام محمد هنيدي','أفلام محمد سعد','أفلام أحمد السقا','مسلسلات رمضان','ممثلين مصريين','ممثلات مصريات','أفلام كرتون','أفلام مارفل','مسلسلات كرتون','ممثلين أجانب'],
 gen:['حيوانات','فواكه وخضار','أكلات مصرية','حاجات في المطبخ','مهن','ألوان','ماركات موبايلات','ماركات عربيات','تطبيقات على الموبايل','أسماء بنات','أسماء ولاد','ألعاب فيديو'],
 geo:['دول عربية','دول أفريقية','عواصم في العالم','محافظات مصر','دول في أوروبا','أنهار','مدن مصرية','دول بتبدأ بحرف الميم'],
 star:['يوتيوبرز عرب','مشاهير رياضة مش كورة','مذيعين وإعلاميين','ممثلين مشهورين','مطربين مشهورين','لاعبين مشهورين']
};
var FOOT=BANK.ball;
var C=null,G=null;
function card(inner,c){return '<div style="background:'+PAPER+';border:4px solid '+INK+';border-top:10px solid '+(c||GOLD)+';box-shadow:5px 5px 0 '+INK+';padding:14px;color:'+INK+'">'+inner+'</div>'}
function pill(t,c){return '<span class="px" style="background:'+c+';color:'+INK+';border:3px solid '+INK+';box-shadow:3px 3px 0 '+INK+';font-size:14px;padding:3px 12px">'+t+'</span>'}
function title(){return C.mode==='td30'?'تحدي الـ30':'المزاد'}
function scr(inner){return div(frame(bar(title(),'back')+inner))}
function btn(t,id,c,tc){return '<button id="'+id+'" class="btn y" style="background:'+(c||GOLD)+';color:'+(tc||INK)+'">'+t+'</button>'}
function chip(t,on,attr){return '<div '+attr+' style="cursor:pointer;min-width:74px;padding:8px 14px;text-align:center;font-weight:800;font-size:17px;border:4px solid '+INK+';box-shadow:4px 4px 0 '+INK+';background:'+(on?GOLD:PAPER)+'">'+t+'</div>'}
function pn(i){return esc(S.players[i].name)}
function ans(n){return n===1?'إجابة':(n===2?'إجابتين':(n<=10?n+' إجابات':n+' إجابة'))}
function exit(){clearInterval(G&&G.iv);G=null;showHub()}
// entry points
function start(mode){
 var d=mode==='td30'?30:45;
 C={mode:mode,secs:pref('bid_secs_'+mode,d),rounds:pref('bid_rounds',5),cats:pref('bid_cats',['ball','gen'])};
 if(mode==='td30')playersScreen('تحدي الـ30',setup,'bid');else playersScreen('المزاد',setup,'bid');
}
function setup(){
 var el;
 function draw(){
  var catsHtml='';
  if(C.mode==='auction'){
   catsHtml='<div style="text-align:center;font-size:13px;color:#5b7673;margin:2px 0 8px">اختاروا المواضيع اللي هتتزايدوا عليها</div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'+CATS.map(function(c){var on=C.cats.indexOf(c.k)>=0;return '<div data-c="'+c.k+'" style="cursor:pointer;background:'+(on?GOLD:PAPER)+';border:4px solid '+INK+';box-shadow:4px 4px 0 '+INK+';padding:6px;text-align:center"><div style="width:44px;height:44px;margin:0 auto 4px;background:'+c.bg+';border:3px solid '+INK+';display:flex;align-items:center;justify-content:center">'+PIX.svg(c.sp,36)+'</div><div style="font-size:13px;font-weight:800;line-height:1.4">'+c.l+'</div></div>'}).join('')+'</div>';
  }else catsHtml='<div style="text-align:center;font-size:14px;color:#5b7673;margin:2px 0 4px;line-height:1.7">كل التحديات عن الكورة</div>';
  var h='<h1 class="px" style="text-align:center;font-size:24px;margin:4px 0">'+title()+'</h1><div style="text-align:center;font-size:12.5px;color:#5b7673;line-height:1.6">الباقيين بيحكموا على كل إجابة · الإجابة الغلط مبتتحسبش</div>'+catsHtml
   +'<div style="text-align:center;font-weight:800;font-size:15px;margin-top:10px">وقت الإجابة</div><div style="display:flex;gap:10px;justify-content:center;margin-top:8px">'+[30,45,60].map(function(s){return chip(s+' ث',C.secs===s,'data-s="'+s+'"')}).join('')+'</div>'
   +'<div style="text-align:center;font-weight:800;font-size:15px;margin-top:10px">عدد الجولات</div><div style="display:flex;gap:10px;justify-content:center;margin-top:8px">'+[3,5,8].map(function(s){return chip(s,C.rounds===s,'data-r="'+s+'"')}).join('')+'</div>'
   +'<div style="flex:1;min-height:6px"></div>'+btn('يلا نزايد','go');
  el=scr(h);renderKeep(el);
  el.querySelector('[data-act]').onclick=function(){start(C.mode)};
  el.querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){var i=C.cats.indexOf(b.dataset.c);if(i>=0){if(C.cats.length>1)C.cats.splice(i,1)}else C.cats.push(b.dataset.c);vibrate(15);draw()}});
  el.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){C.secs=+b.dataset.s;vibrate(15);draw()}});
  el.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){C.rounds=+b.dataset.r;vibrate(15);draw()}});
  el.querySelector('#go').onclick=function(){
   setPref('bid_secs_'+C.mode,C.secs);setPref('bid_rounds',C.rounds);setPref('bid_cats',C.cats);
   begin();
  };
 }
 draw();
}
function begin(){
 var pool=[];
 if(C.mode==='td30')pool=FOOT.slice();else C.cats.forEach(function(k){BANK[k].forEach(function(q){pool.push(q)})});
 S.players.forEach(function(p){p.score=0});
 G={deck:shuffle(pool),di:0,round:0,first:Math.floor(Math.random()*S.players.length),iv:null};
 nextRound();
}
function nextRound(){
 clearInterval(G.iv);
 if(G.round>=C.rounds){return finish()}
 G.round++;
 if(G.di>=G.deck.length){G.deck=shuffle(G.deck);G.di=0}
 G.q=G.deck[G.di++];
 G.bid=0;G.top=-1;G.sel=-1;G.val=1;G.bids=S.players.map(function(){return 0});
 bidScreen();
}
function bidScreen(){
 var n=S.players.length;
 var el=null,first=true;
 function draw(){
  var rows=S.players.map(function(p,k){
   var has=G.bids[k]>0,top=k===G.top;
   return '<div data-p="'+k+'" style="background:'+(top?'#ffe9a8':PAPER)+';border:4px solid '+INK+';box-shadow:4px 4px 0 '+INK+';padding:8px 10px">'
    +'<div style="display:flex;align-items:center;gap:10px">'+avt(p.av,40,'border-radius:0')+'<b style="flex:1;font-size:17px">'+esc(p.name)+'</b>'+(top?pill('المتصدر',GOLD):'')
    +'<div class="px" style="font-size:26px;min-width:36px;text-align:center;color:'+(has?INK:'#8a8fa8')+'">'+(has?G.bids[k]:'?')+'</div></div>'
    +'<div style="display:flex;gap:8px;align-items:center;margin-top:8px">'
    +'<button class="chip" data-mi="'+k+'" style="font-size:22px;width:48px;padding:2px">-</button>'
    +'<button class="chip" data-pl="'+k+'" style="font-size:22px;width:48px;padding:2px">+</button>'
    +'<button class="btn y" data-ok="'+k+'" style="flex:1;margin:0;padding:8px;font-size:15px">خدها</button>'
    +'</div></div>'}).join('');
  var any=G.top>=0;
  var msg=any?'المتصدر: '+pn(G.top)+' بـ '+ans(G.bid):'لسه محدش اتحدد';
  var h='<div style="text-align:center;margin-top:4px">'+pill('جولة '+G.round+' من '+C.rounds,GOLD)+'</div>'
   +('<div class="pc"><div style="font-size:13px;color:var(--onTeal)">التحدي</div><div style="font-size:25px;font-weight:800;line-height:1.7;margin-top:6px">اذكروا '+G.q+'</div><div style="font-size:12.5px;color:var(--onTeal);margin-top:8px;line-height:1.7">كل واحد يقول هو يقدر يجيب كام إجابة · اللي يقول أكتر بياخد الدور</div></div>')
   +'<div style="text-align:center;font-weight:800;font-size:16px;line-height:1.7">'+msg+'</div>'
   +'<div style="font-size:13px;color:#5b7673;text-align:center">دوس + عند أي لاعب يزود على المتصدر على طول · وبعدين خدها</div>'
   +'<div style="display:flex;flex-direction:column;gap:8px">'+rows+'</div>'
   +'<div style="flex:1;min-height:6px"></div>'
   +(any?btn('ابدأ الإجابات: '+pn(G.top)+' بـ '+ans(G.bid),'go'):btn('محدش عايز التحدي · غيّروه','go',PAPER));
  el=scr(h);
  if(first){first=false;render(el)}else renderKeep(el);
  el.querySelector('[data-act]').onclick=exit;
  el.querySelectorAll('[data-pl]').forEach(function(b){b.onclick=function(e){e.stopPropagation();
   var k=+b.dataset.pl,base=G.bid||0;
   G.bids[k]=G.bids[k]>base?G.bids[k]+1:base+1;
   if(G.bids[k]>60)G.bids[k]=60;
   vibrate(15);draw()}});
  el.querySelectorAll('[data-mi]').forEach(function(b){b.onclick=function(e){e.stopPropagation();
   var k=+b.dataset.mi,floor=(G.bid||0)+1;
   if(G.bids[k]>floor){G.bids[k]--;vibrate(10);draw()}}});
  el.querySelectorAll('[data-ok]').forEach(function(b){b.onclick=function(e){e.stopPropagation();
   var k=+b.dataset.ok;
   if(G.bids[k]<=G.bid){toast('لازم تكون أعلى من '+(G.bid||0));return}
   G.bid=G.bids[k];G.top=k;vibrate(30);draw()}});
  el.querySelector('#go').onclick=function(){if(G.top>=0)naming();else skipRound()};
 }
 draw();
}
function skipRound(){
 var el=scr(card('<div style="text-align:center;font-size:22px;font-weight:800;line-height:1.8">محدش زايد على التحدي ده</div><div style="text-align:center;font-size:14px;color:#5b7673">هنجيب تحدي تاني</div>',GOLD)+'<div style="flex:1"></div>'+btn('تحدي تاني','nx'));
 render(el);el.querySelector('[data-act]').onclick=exit;
 G.round--;
 el.querySelector('#nx').onclick=nextRound;
}
function naming(){
 var w=G.top,need=G.bid,got=0,left=C.secs,done=false,K='font-family:inherit;';
 function boxes(){var s='';for(var i=0;i<need;i++){var f=i<got;s+='<div data-bx="'+i+'" style="flex:1 1 34px;min-width:34px;max-width:62px;height:44px;border:4px solid '+INK+';background:'+(f?GREEN:PAPER)+';display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;color:'+(f?PAPER:'#5b7673')+';cursor:pointer">'+(f?'&#10003;':(i+1))+'</div>'}return s}
 var el=scr('<div style="display:flex;gap:6px;justify-content:center;align-items:center;font-weight:800;font-size:13px;color:#5b7673"><span style="opacity:.55">1 المزايدة (خلصت)</span><span>&#9664;</span><span style="background:'+INK+';color:'+PAPER+';padding:4px 10px">2 دور الإجابة</span></div>'
  +('<div class="pc"><div style="font-size:14px;color:var(--onTeal)">كسب المزايدة</div><div style="font-size:30px;font-weight:800;line-height:1.5;margin-top:2px">'+pn(w)+'</div><div style="font-size:18px;font-weight:800;line-height:1.7;margin-top:6px">لازم تقول '+ans(need)+': '+G.q+'</div></div>')
  +'<div style="display:flex;align-items:center;justify-content:center;gap:14px"><div id="tm" class="px tmr" style="font-size:54px;padding:8px 20px">'+left+'</div><div style="font-weight:800;font-size:16px;line-height:1.6">ثانية<br>الوقت اللي فاضل</div></div>'
  +'<div id="pg" style="text-align:center;font-weight:800;font-size:17px"></div><div id="bx" style="display:flex;flex-wrap:wrap;gap:8px"></div>'
  +'<div style="text-align:center;font-size:13.5px;color:#5b7673;line-height:1.7">'+pn(w)+' بيجاوب والباقيين يحكموا: الإجابة دي صح ولا غلط؟</div>'
  +'<div style="flex:1"></div><div style="display:flex;gap:10px"><button id="ok" class="btn y" style="background:'+GREEN+';color:'+PAPER+';flex:1">الإجابة صح</button><button id="no" class="btn y" style="background:'+PINK+';color:'+PAPER+';flex:1">الإجابة غلط</button></div>');
 render(el);
 function accept(){if(done)return;got++;vibrate(25);draw();if(got>=need){done=true;clearInterval(G.iv);result(true,got)}}
 function draw(){el.querySelector('#pg').textContent='اتقبل '+got+' من '+need+' · فاضل '+(need-got);el.querySelector('#bx').innerHTML=boxes();
  el.querySelectorAll('[data-bx]').forEach(function(b){b.onclick=function(){if(+b.dataset.bx===got)accept()}})}
 draw();
 el.querySelector('[data-act]').onclick=exit;
 el.querySelector('#ok').onclick=accept;
 el.querySelector('#no').onclick=function(){if(done)return;vibrate(40);var b=el.querySelector('#no');b.style.transform='translate(2px,2px)';setTimeout(function(){b.style.transform=''},120)};
 clearInterval(G.iv);
 G.iv=setInterval(function(){left--;var t=el.querySelector('#tm');if(t)t.textContent=left;if(left<=5&&left>0)vibrate(15);if(left<=0&&!done){done=true;clearInterval(G.iv);vibrate(200);result(false,got)}},1000);
}
function result(ok,got){
 var w=G.top,need=G.bid,pts=ok?need*10:0;
 S.players[w].score+=pts;
 var el=scr(card('<div style="text-align:center;font-size:15px;color:#5b7673">'+pn(w)+(ok?' عملتها':' ملحقتش')+'</div><div style="text-align:center;font-size:30px;font-weight:800;line-height:1.6;color:'+(ok?'#0f766e':'#c0272a')+'">'+(ok?'جاوبت '+ans(need):'جاوبت '+got+' من '+need)+'</div><div style="text-align:center;font-size:20px;font-weight:800;margin-top:4px">'+(ok?'+'+pts+' نقطة':'مفيش نقط الجولة دي')+'</div>',ok?GREEN:PINK)
  +'<div style="font-weight:800;margin-top:6px">النقط دلوقتي</div>'+rankHTML(S.players.map(function(p,i){return {p:p,delta:i===w?pts:0,score:p.score}}))
  +'<div style="flex:1"></div>'+btn(G.round>=C.rounds?'النتيجة':'الجولة الجاية','nx'));
 render(el);el.querySelector('[data-act]').onclick=exit;
 el.querySelector('#nx').onclick=nextRound;
}
function finish(){
 var order=S.players.map(function(p,i){return i}).sort(function(a,b){return S.players[b].score-S.players[a].score});
 var top=S.players[order[0]];
 var tie=S.players.length>1&&S.players[order[1]].score===top.score;
 var el=scr(card('<div style="text-align:center;font-size:15px;color:#5b7673">'+(tie?'تعادل في الصدارة':'الفايز')+'</div><div style="display:flex;justify-content:center;margin:8px 0">'+avt(top.av,96,'border-radius:0;border:4px solid '+INK)+'</div><div class="px" style="text-align:center;font-size:30px">'+esc(top.name)+'</div><div style="text-align:center;font-size:20px;font-weight:800;margin-top:4px">'+top.score+' نقطة</div>',GOLD)
  +rankHTML(S.players.map(function(p){return {p:p,delta:0,score:p.score}}))
  +'<div style="flex:1"></div>'+btn('العب تاني','ag')+'<button class="btn ghost" id="hm" style="font-size:16px;padding:10px">الرئيسية</button>');
 render(el);
 el.querySelector('[data-act]').onclick=exit;
 el.querySelector('#ag').onclick=begin;
 el.querySelector('#hm').onclick=exit;
}
return {start:start,BANK:BANK,CATS:CATS};
})();
