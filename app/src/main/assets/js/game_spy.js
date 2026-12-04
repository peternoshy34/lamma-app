// مين الجاسوس؟ - offline flow
var SpyGame=(function(){
var G=null;
var SCATS=CATS.map(function(c){return {k:c[0],n:c[0],bg:c[2],icon:'<svg viewBox="0 0 100 100" width="58" height="58">'+SC[c[1]]+'</svg>'}});
function bags(){if(!G.bags)G.bags={};return G.bags}
function drawWord(cat){var b=bags();if(!b[cat]||!b[cat].length)b[cat]=shuffle(SPYWORDS[cat]);return b[cat].pop()}
function setup(){playersScreen('مين الجاسوس؟',function(){categories()},'spy',function(){SpyOnline.start()})}
function categories(){
 G={cats:[],mode:pref('mode','timer'),dur:pref('dur',120),bags:{},round:0,rounds:Math.max(1,Math.min(12,pref('rounds',S.players.length))),spyOrder:shuffle(S.players.map(function(_,i){return i}))};
 var h=frame(bar('مين الجاسوس؟')+
  '<h1 style="font-size:26px">اختار الأقسام</h1>'+
  '<div style="margin-top:-4px"><span class="pill on" data-all="1">الكل</span><span class="pill" id="cntpill">0 مختارين</span></div>'+
  '<div class="g" id="cg" style="overflow-y:auto;flex:1;min-height:0"></div>'+
  '<button class="btn y" id="go" disabled>يلا نبدأ</button>','#e3f1ec');
 var el=div(h);render(el);
 var cg=el.querySelector('#cg');
 cg.innerHTML=SCATS.map(function(c){return '<div class="t" data-k="'+c.k+'" style="background:'+c.bg+'"><div class="e">'+c.icon+'</div>'+c.n+'</div>'}).join('');
 var sel={};
 function ref(){var n=Object.keys(sel).length;el.querySelector('#cntpill').textContent=n+' مختارين';el.querySelector('#go').disabled=!n;
  cg.querySelectorAll('.t').forEach(function(t){t.classList.toggle('on',!!sel[t.dataset.k])});
  el.querySelector('[data-all]').className='pill'+(n===SCATS.length?' on':'')}
 cg.querySelectorAll('.t').forEach(function(t){t.onclick=function(){var k=t.dataset.k;sel[k]?delete sel[k]:sel[k]=1;vibrate(20);ref()}});
 el.querySelector('[data-all]').onclick=function(){var all=Object.keys(sel).length===SCATS.length;sel={};if(!all)SCATS.forEach(function(c){sel[c.k]=1});ref()};
 el.querySelector('#go').onclick=function(){G.cats=Object.keys(sel);modePicker()};
 el.querySelector('[data-act]').onclick=function(){setup()};
}
function modePicker(){
 function chip(t,v){return '<button class="chip'+(G.dur===v?' on':'')+'" data-d="'+v+'">'+t+'</button>'}
 var h=frame(bar('مين الجاسوس؟')+
  '<h1 style="font-size:24px">نظام الجولة</h1>'+
  '<div class="card" id="mt" style="background:#fbeccc"><div class="row"><div class="ic" style="transform:rotate(-4deg)"><b>1:00</b></div><div style="flex:1"><b style="font-size:19px">بالتايمر</b><div style="font-size:12px;opacity:.75">وقت محدد للكلام وبعدين تصويت</div></div><div class="rdot" data-r="timer"></div></div><div style="margin-top:8px">'+chip('دقيقة',60)+chip('دقيقتين',120)+chip('3 دقايق',180)+chip('5 دقايق',300)+'</div></div>'+
  '<div class="card" id="mq" style="background:#e4f9f4"><div class="row"><div class="ic">'+ui('ask',26)+'</div><div style="flex:1"><b style="font-size:19px">أسئلة</b><div style="font-size:12px;opacity:.75">كل واحد يسأل بالدور من غير وقت - ولما تجهزوا صوّتوا</div></div><div class="rdot" data-r="q"></div></div></div>'+
  roundsCard(G.rounds)+
  '<div class="note">أوفلاين: بتختاروا قبل كل لعبة · أونلاين: صاحب الأوضة بيختار</div>'+
  '<div style="flex:1"></div><button class="btn y" id="go">ابدأ اللعبة</button>');
 var el=div(h);render(el);
 function dots(){el.querySelectorAll('.rdot').forEach(function(r){var on=r.dataset.r===(G.mode=='timer'?'timer':'q');r.style.cssText='width:26px;height:26px;border-radius:50%;background:'+(on?'#f2b01e':'#fff')+';border:3px solid #0d2b2a;flex:none';r.innerHTML=on?'<div style="width:11px;height:11px;border-radius:50%;background:#0d2b2a;margin:auto"></div>':'';r.style.display='flex';r.style.alignItems='center';r.style.justifyContent='center'})}
 el.querySelector('#mt').onclick=function(){G.mode='timer';dots()};
 el.querySelector('#mq').onclick=function(){G.mode='q';dots()};
 el.querySelectorAll('[data-d]').forEach(function(c){c.onclick=function(e){e.stopPropagation();G.mode='timer';G.dur=+c.dataset.d;el.querySelectorAll('[data-d]').forEach(function(x){x.classList.toggle('on',+x.dataset.d===G.dur)});dots()}});
 var rc=bindRounds(el,G.rounds,function(v){G.rounds=v;setPref('rounds',v)});
 el.querySelector('#go').onclick=function(){startRound()};
 el.querySelector('[data-act]').onclick=function(){categories()};
 dots();
}
function startRound(){
 G.round++;
 G.spyIdx=G.spyOrder[(G.round-1)%G.spyOrder.length];
 G.cat=G.cats[Math.floor(Math.random()*G.cats.length)];
 G.word=drawWord(G.cat);
 G.guessOpts=shuffle([G.word].concat(shuffle(SPYWORDS[G.cat].filter(function(w){return w!==G.word})).slice(0,6)));
 G.votes={};G.turn=0;G.reveal=0;
 revealPhase();
}
// pass-the-phone role reveal (scratch card)
function roleCard(isSpy,word,cat){
 if(isSpy)return '<div class="card" style="background:#0d2b2a;color:#fff;text-align:center;padding:24px 16px"><div style="width:110px;margin:0 auto">'+SPY+'</div><h1 style="color:#f2b01e;font-size:28px;margin:8px 0 4px">انت الجاسوس!</h1><div style="font-size:14px;opacity:.85">محدش يعرف إنك الجاسوس · اسمع كلامهم وخمّن الكلمة</div><div style="margin-top:10px;display:inline-block;background:rgba(255,255,255,.12);border-radius:99px;padding:5px 14px;font-size:13px">القسم: '+esc(cat)+'</div></div>';
 var info=(typeof WORDDESC!=='undefined'&&WORDDESC[word])?'<button class="winfo" data-w="'+esc(word)+'" onclick="showWordInfo(this.dataset.w)" style="margin:2px auto 8px;display:flex;align-items:center;gap:6px;background:#fff;border:2px solid #0d2b2a;border-radius:99px;padding:5px 14px;font:800 14px inherit;font-family:inherit;color:#0d2b2a;box-shadow:0 3px 0 rgba(43,33,64,.25)"><span style="width:20px;height:20px;border-radius:50%;background:#f2b01e;border:2px solid #0d2b2a;display:inline-flex;align-items:center;justify-content:center;font-size:13px">i</span>مين دي؟ / إيه دي؟</button>':'';
 return '<div class="card" style="background:#e3f1ec;text-align:center;padding:24px 16px"><div style="font-size:14px;opacity:.7">الكلمة هي</div><div style="font-size:42px;font-weight:800;margin:4px 0">'+esc(word)+'</div>'+info+'<div style="display:inline-block;font-size:13px;font-weight:700;background:#fff;border:2px solid #0d2b2a;border-radius:99px;padding:4px 12px">واحد فيكم جاسوس مش شايف الكلمة دي</div></div>';
}
function revealPhase(){
 var p=S.players[G.reveal],isSpy=G.reveal===G.spyIdx;
 var last=G.reveal+1>=S.players.length;
 if(G.reveal===0)sfx('start');
 scratchReveal({pill:'الجولة '+G.round+' من '+G.rounds,top:'<div class="note">الموبايل دلوقتي مع</div><div class="pop">'+playerAv(p,80,'border-width:5px;border-color:#f2b01e')+'</div><h1 style="font-size:30px">'+esc(p.name)+'</h1>'},
  roleCard(isSpy,G.word,G.cat),'فهمت · خبّي وعدّي',function(){G.reveal++;G.reveal<S.players.length?revealPhase():roundScreen()});
}
function roundScreen(){
 if(G.mode==='timer'){timerScreen()}else{qScreen()}
}
function timerScreen(){
 var left=G.dur,timerInt=null,total=G.dur;
 var h=frame(bar('الجولة '+G.round+' · تايمر')+
  '<h1 style="text-align:center;font-size:22px;margin-top:2px">اتكلموا من غير ما حد يقول الكلمة</h1>'+
  '<div class="card" style="text-align:center;background:#e3f1ec;padding:12px"><div style="font-size:13px;opacity:.7">القسم</div><div style="font-size:26px;font-weight:800">'+esc(G.cat)+'</div><div style="font-size:12px;font-weight:700;opacity:.65">الكلمة مع كل حد غير الجاسوس</div></div>'+
  '<div class="center" style="margin:8px 0"><div id="clk" style="width:150px;height:150px;border-radius:50%;background:#fff;border:7px solid #f2b01e;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 7px 0 rgba(0,0,0,.15)"><b id="t" style="font-size:40px">--</b><span style="font-size:12px;font-weight:700;opacity:.6">فاضل</span></div></div>'+
  '<div class="note">لما الوقت يخلص التصويت بيفتح لوحده</div>'+
  '<div style="flex:1"></div><button class="btn y" id="early">خلصنا بدري · صوّت</button>');
 var el=div(h);render(el);
 function fmt(s){return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}
 var tEl=el.querySelector('#t');tEl.textContent=fmt(left);ringSet(el,left,total);
 timerInt=setInterval(function(){left--;tEl.textContent=fmt(Math.max(0,left));ringSet(el,left,total);
  if(left<=10)vibrate(30);
  if(left<=0){clearInterval(timerInt);vibrate([100,80,100]);votePhase()}},1000);
 el.querySelector('#early').onclick=function(){clearInterval(timerInt);votePhase()};
}
function qScreen(){
 var order=shuffle(S.players.map(function(_,i){return i}));
 var cur=0;
 function h(){var p=S.players[order[cur]];
  return frame(bar('الجولة '+G.round+' · أسئلة')+
  '<h1 style="text-align:center;font-size:22px;margin-top:2px">اسألوا بعض بالدور</h1>'+
  '<div class="card" style="text-align:center;background:#e3f1ec;padding:10px"><div style="font-size:13px;opacity:.7">القسم: '+esc(G.cat)+' · الكلمة مع كل حد غير الجاسوس</div></div>'+
  '<div class="card" style="background:#fbeccc;text-align:center;padding:13px"><div style="font-size:13px;font-weight:700;opacity:.6">الدور على</div><b style="font-size:24px">'+esc(p.name)+'</b><div style="font-size:13px;margin-top:3px">اسأل حد سؤال عن الكلمة من غير ما تقولها</div></div>'+
  '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">'+order.map(function(pi,i){var pl=S.players[pi];return '<div style="display:flex;flex-direction:column;align-items:center;gap:3px;opacity:'+(i==cur?1:.4)+'">'+playerAv(pl,42,i==cur?'border-color:#f2b01e;border-width:4px':'')+'<span style="font-size:10px;font-weight:800">'+esc(pl.name)+'</span></div>'}).join('')+'</div>'+
  '<div style="flex:1"></div><button class="btn y" id="next">عدي الدور</button><button class="btn ghost" id="vote">جاهزين · صوّتوا</button>')}
 function show(){var el=div(h());render(el);
  el.querySelector('#next').onclick=function(){cur=(cur+1)%order.length;vibrate(20);show()};
  el.querySelector('#vote').onclick=function(){votePhase()}}
 show();
}
// sequential secret voting on one phone
function votePhase(){
 var voters=S.players.map(function(_,i){return i}).filter(function(i){return true});
 var vi=0;
 function voteScreen(){
  var voter=S.players[voters[vi]];
  var h=frame(bar('التصويت')+
   '<div class="row" style="gap:12px">'+playerAv(voter,56,'border-color:#f2b01e;border-width:4px')+'<h1 style="font-size:22px">'+esc(voter.name)+'، مين الجاسوس؟</h1></div>'+
   '<div class="note" style="text-align:right">اختار واحد · صوتك سرّي</div>'+
   '<div style="display:flex;flex-direction:column;gap:8px" id="opts">'+S.players.map(function(p,i){return '<button class="opt" data-i="'+i+'"><div class="rd"></div><div style="flex:1;font-weight:800;font-size:16px">'+esc(p.name)+'</div>'+playerAv(p,40)+'</button>'}).join('')+'</div>'+
   '<div style="flex:1"></div><button class="btn y" id="cf" disabled>أكد صوتك</button>'+
   '<div class="note" id="cnt"></div>');
  var el=div(h);render(el);var pick=-1;
  el.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){pick=+b.dataset.i;el.querySelectorAll('.opt').forEach(function(x){x.classList.toggle('sel',+x.dataset.i===pick)});el.querySelector('#cf').disabled=false}});
  el.querySelector('#cnt').textContent='صوّت '+vi+' من '+voters.length;
  el.querySelector('#cf').onclick=function(){G.votes[voters[vi]]=pick;vi++;vi<voters.length?voteScreen():drumCountdown(voteResult)};
 }
 voteScreen();
}
function voteResult(){
 var tally={};Object.values(G.votes).forEach(function(v){tally[v]=(tally[v]||0)+1});
 var maxV=-1,accused=-1;Object.keys(tally).forEach(function(k){if(tally[k]>maxV){maxV=tally[k];accused=+k}});
 G.tops=Object.keys(tally).filter(function(k){return tally[k]===maxV}).map(Number);
 G.accused=accused;G.caught=accused===G.spyIdx;sfx('reveal');
 var spy=S.players[G.spyIdx];
 var h=frame('<div class="bar"><span></span><span class="pill on">نتيجة التصويت</span></div>'+
  '<div class="center" style="flex:1;gap:14px">'+
  '<div class="note" style="font-size:17px;font-weight:800">الجاسوس هو</div>'+
  '<div class="pop">'+playerAv(spy,110,'border-width:6px;border-color:#f2b01e')+'</div>'+
  '<h1 style="font-size:32px">'+esc(spy.name)+'</h1>'+
  '<div class="card" style="text-align:center;padding:10px 18px"><div style="font-size:13px;opacity:.7">الأصوات الأكتر كانت على</div><b style="font-size:18px">'+G.tops.map(function(k){return esc(S.players[k].name)}).join(' · ')+'</b></div>'+
  '<button class="btn y" id="nx" style="max-width:280px">'+'فرصة الجاسوس يخمّن'+'</button></div>');
 var el=div(h);render(el);
 el.querySelector('#nx').onclick=function(){guessScreen()};
}
function guessScreen(){
 var h=frame(bar('الجاسوس بيخمّن')+
  '<h1 style="font-size:22px;margin-top:2px">الناس دول بيقولوا في إيه؟</h1>'+
  '<div class="note">اختار الكلمة · عندك فرصة واحدة · قسم: '+esc(G.cat)+'</div>'+guessTimerHTML()+
  '<div style="display:flex;flex-direction:column;gap:8px" id="opts">'+G.guessOpts.map(function(w,i){return '<button class="opt" data-i="'+i+'"><div class="rd"></div><div style="flex:1;font-weight:800;font-size:16px">'+esc(w)+'</div></button>'}).join('')+'</div>'+
  '<div style="flex:1"></div><button class="btn y" id="cf" disabled>تأكيد</button>');
 var el=div(h);render(el);var pick=-1,locked=false;
 function lock(){if(locked)return;locked=true;tm.stop();
  var right=pick>=0&&G.guessOpts[pick]===G.word;
  el.querySelectorAll('.opt').forEach(function(x,k){x.disabled=true;if(G.guessOpts[k]===G.word)x.style.cssText+=';background:#bff0c0;border-color:#2e9e4a';else if(k===pick)x.style.cssText+=';background:#ffc2c9;border-color:#d63a52'});
  sfx(right?'right':'wrong');
  G.spyGuess=pick>=0?G.guessOpts[pick]:null;G.spyGuessed=right;
  var cf=el.querySelector('#cf');cf.disabled=false;cf.textContent='كمّل';cf.onclick=function(){scoreRound()}}
 var tm=guessTimer(el,25,lock);
 el.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){if(locked)return;pick=+b.dataset.i;el.querySelectorAll('.opt').forEach(function(x){x.classList.toggle('sel',+x.dataset.i===pick)});el.querySelector('#cf').disabled=false}});
 el.querySelector('#cf').onclick=lock;
}
function scoreRound(){sfx('end');
 var spy=S.players[G.spyIdx],lines=[],before=S.players.map(function(p){return p.score});
 var correctVoters=Object.keys(G.votes).filter(function(k){return G.votes[k]===G.spyIdx});
 var wrong=Object.keys(G.votes).filter(function(k){return +k!==G.spyIdx&&G.votes[k]!==G.spyIdx}).length;
 correctVoters.forEach(function(k){S.players[k].score+=SCORE.voteRight});if(correctVoters.length)lines.push([null,'+'+SCORE.voteRight,'لكل واحد صوّت على الجاسوس']);
 G.tops.forEach(function(k){if(k!==G.spyIdx){var p=S.players[k];p.score=Math.max(0,p.score-SCORE.topVotedPenalty);lines.push([p,'-'+SCORE.topVotedPenalty,'أكتر واحد جاله أصوات وهو مش الجاسوس'])}});
 if(wrong){spy.score+=wrong*SCORE.spyPerWrongVote;lines.push([spy,'+'+wrong*SCORE.spyPerWrongVote,'عن '+wrong+' صوّتوا على حد تاني'])}
 if(G.spyGuessed){spy.score+=SCORE.spyGuess;lines.push([spy,'+'+SCORE.spyGuess,'خمّن الكلمة صح'])}
 var rows=lines.map(function(l){return '<div class="listcard">'+(l[0]?playerAv(l[0],40):'')+'<div class="nm" style="font-size:14px">'+(l[0]?esc(l[0].name)+' · ':'')+esc(l[2])+'</div><span class="tagpill" style="background:#f2b01e;color:#0d2b2a">'+l[1]+'</span></div>'}).join('');
 var rank=rankHTML(S.players.map(function(p,i){return {p:p,delta:p.score-before[i],score:p.score}}));
 var h=frame(bar('نتيجة الجولة')+
  '<h1 style="font-size:24px">'+(G.caught?'الجاسوس اتكشف!':'الجاسوس نجا!')+'</h1>'+
  '<div class="card" style="background:#fbeccc"><div class="row">'+playerAv(spy,48)+'<div style="flex:1"><div style="font-size:13px;opacity:.7">الجاسوس كان</div><b style="font-size:19px">'+esc(spy.name)+'</b></div><div style="text-align:left"><div style="font-size:13px;opacity:.7">الكلمة</div><b>'+esc(G.word)+'</b></div></div></div>'+
  '<div class="card" style="text-align:center;background:'+(G.spyGuessed?'#e3f1ec':'#f9e3e0')+';padding:10px"><b>'+(G.spyGuessed?'الجاسوس خمّن صح! +'+SCORE.spyGuess:'الجاسوس خمّن غلط · 0')+'</b></div>'+
  rank+
  '<div style="flex:1"></div>'+
  '<button class="btn y" id="nx">'+(G.round<G.rounds?'الجولة الجاية':'النتيجة النهائية')+'</button>');
 var el=div(h);render(el);
 el.querySelector('#nx').onclick=function(){G.round<G.rounds?startRound():gameOver()};
}
function leaderboard(final){
 var rank=S.players.slice().sort(function(a,b){return b.score-a.score});
 var h=frame(bar('ترتيب اللعبة')+
  '<h1 style="font-size:24px">الترتيب'+(final?' النهائي':'')+'</h1>'+
  '<div style="display:flex;flex-direction:column;gap:8px">'+rank.map(function(p,i){return '<div class="listcard" style="'+(i==0?'background:#fbeccc;':'')+'"><span style="width:26px;height:26px;border-radius:50%;background:'+['#f2b01e','#e8e8f0','#ffd9a8'][i]||'#fff'+';border:2px solid #0d2b2a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;flex:none">'+(i+1)+'</span><div class="nm">'+esc(p.name)+'</div><b style="font-size:19px">'+p.score+'</b></div>'}).join('')+'</div>'+
  '<div style="flex:1"></div>'+
  '<button class="btn y" id="nx">'+(final?'العب تاني':'كمل')+'</button>');
 var el=div(h);render(el);
 el.querySelector('#nx').onclick=function(){final?showHub():(G.round<G.rounds?startRound():gameOver())};
}
function gameOver(){
 var rank=S.players.slice().sort(function(a,b){return b.score-a.score});
 var w=rank[0];sfx('win');recordBest('مين الجاسوس؟',S.players);
 var h=frame('<div class="bar"><span></span><span class="pill on">خلصت اللعبة!</span></div>'+
  '<div class="center" style="flex:1;gap:12px">'+
  '<div class="note">الفائز بعد '+G.rounds+' جولات</div>'+
  '<div class="pop">'+playerAv(w,110,'border-width:5px;border-color:#f2b01e')+'</div>'+
  '<h1 style="font-size:32px">'+esc(w.name)+'</h1>'+
  '<b style="font-size:20px;color:#d99a12">'+w.score+' نقطة</b>'+
  '<div class="row" style="width:100%">'+rank.slice(1,3).map(function(p,i){return '<div class="scorebox"><b>'+(i+2)+'</b><span>'+esc(p.name)+' · '+p.score+'</span></div>'}).join('')+'</div>'+
  (rank.length>3?'<div style="display:flex;flex-direction:column;gap:7px;width:100%">'+rank.slice(3).map(function(p,i){return '<div class="listcard"><span style="width:24px;height:24px;border-radius:50%;background:#fff;border:2px solid #0d2b2a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex:none">'+(i+4)+'</span><div class="nm">'+esc(p.name)+'</div><b style="font-size:17px">'+p.score+'</b></div>'}).join('')+'</div>':'')+
  '<button class="btn y" id="again">العب تاني</button><button class="btn ghost" id="home">رجوع للألعاب</button></div>','#fff3f5');
 var el=div(h);render(el);
 el.querySelector('#again').onclick=function(){S.players.forEach(function(p){p.score=0});setup()};
 el.querySelector('#home').onclick=showHub;
 S.players.forEach(function(p){p.score=0});savePlayers();
}
return {setup:setup,roleCard:roleCard,SCATS:SCATS};
})();
