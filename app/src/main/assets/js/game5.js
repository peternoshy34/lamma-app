// اللعبة - offline duels game (solo or two teams up to 5)
var G5=(function(){
var G=null;
var PINK='#e5383b',PINK2='#e5383b',GOLD='#f2b01e',CYAN='#0f766e',DARK='#0d2b2a',INK='#0d2b2a',PAPER='#ffffff';
var TYPES=[['phys','بدني','#f2b01e','bolt'],['info','معلومات','#b06bff','bulb'],['speed','سرعة','#ff5c8a','watch'],['draw','رسم','#37d3c8','pencil'],['focus','تركيز','#5cc8ff','target'],['laugh','ضحك','#ff9a3d','laugh']];
var TN=[{n:'الفريق الأحمر',c:PINK},{n:'الفريق السماوي',c:CYAN},{n:'الفريق الدهبي',c:GOLD},{n:'الفريق البنفسجي',c:'#b06bff'},{n:'الفريق الأخضر',c:'#3ddc84'},{n:'الفريق البرتقالي',c:'#ff9a3d'}];
function tname(ti){return (G&&G.teams&&G.teams[ti]&&G.teams[ti].n)||TN[ti].n}
function tic(kind,c,sz){sz=sz||44;var D='#150822',inner='',W='#f7f3ea';
 if(kind==='bolt')inner='<g stroke="'+D+'" stroke-width="3" stroke-linejoin="round"><rect x="16" y="28" width="32" height="7" rx="3.5" fill="'+c+'"/><rect x="8" y="20" width="10" height="23" rx="4" fill="'+c+'"/><rect x="46" y="20" width="10" height="23" rx="4" fill="'+c+'"/><rect x="13" y="25" width="7" height="13" rx="3.5" fill="'+W+'"/><rect x="44" y="25" width="7" height="13" rx="3.5" fill="'+W+'"/></g>';
 else if(kind==='bulb')inner='<path d="M32 8a14 14 0 00-8 25.5c1.8 1.4 2.6 2.9 2.6 4.9h10.8c0-2 .8-3.5 2.6-4.9A14 14 0 0032 8z" fill="'+c+'" stroke="'+D+'" stroke-width="3" stroke-linejoin="round"/><path d="M32 17a6 6 0 00-2.6 11.4c1 .6 1.6 1.3 1.6 2.3h2c0-1 .6-1.7 1.6-2.3A6 6 0 0032 17z" fill="'+W+'"/><path d="M26 42.5h12M27.5 47h9" stroke="'+c+'" stroke-width="4" stroke-linecap="round"/><path d="M26 42.5h12M27.5 47h9" stroke="'+D+'" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>';
 else if(kind==='watch')inner='<rect x="27" y="4" width="10" height="7" rx="3" fill="'+c+'" stroke="'+D+'" stroke-width="2.6"/><rect x="30.4" y="9.5" width="3.2" height="5" fill="'+D+'"/><circle cx="32" cy="34" r="17.5" fill="'+c+'" stroke="'+D+'" stroke-width="3"/><circle cx="32" cy="34" r="11.5" fill="'+W+'" stroke="'+D+'" stroke-width="2.2"/><path d="M32 34V26M32 34l5 3.4" stroke="'+D+'" stroke-width="2.8" stroke-linecap="round"/><circle cx="32" cy="34" r="2.4" fill="'+c+'" stroke="'+D+'" stroke-width="1.6"/><path d="M32 24.5v2.4M32 41v2.5M22.5 34H25M39 34h2.5" stroke="'+D+'" stroke-width="2.2" stroke-linecap="round"/>';
 else if(kind==='pencil')inner='<g transform="rotate(38 30 28)" stroke-linejoin="round"><rect x="23" y="8" width="14" height="26" rx="3" fill="'+c+'" stroke="'+D+'" stroke-width="3"/><rect x="23" y="8" width="14" height="6.5" rx="3" fill="'+D+'" stroke="'+D+'" stroke-width="2.4"/><rect x="26.5" y="14.5" width="3" height="19.5" fill="'+W+'" opacity=".55"/><path d="M23 34h14l-7 13z" fill="'+W+'" stroke="'+D+'" stroke-width="2.8"/><path d="M27.8 41.5L30 47l2.2-5.5z" fill="'+D+'"/></g><path d="M10 50q8 5 16 3t14-8" fill="none" stroke="'+c+'" stroke-width="3.2" stroke-linecap="round"/>';
 else if(kind==='target')inner='<circle cx="32" cy="32" r="20" fill="'+c+'" stroke="'+D+'" stroke-width="3"/><circle cx="32" cy="32" r="13" fill="'+W+'" stroke="'+D+'" stroke-width="2.4"/><circle cx="32" cy="32" r="6.5" fill="'+c+'" stroke="'+D+'" stroke-width="2.4"/><circle cx="32" cy="32" r="2" fill="'+D+'"/>';
 else inner='<path d="M14 22q0-9 8-11.5T32 8t10 2.5T50 22q0 14-5.5 23.5T32 56t-12.5-9.5T14 22z" fill="'+c+'" stroke="'+D+'" stroke-width="3" stroke-linejoin="round"/><path d="M14 22q3-2 6-1M50 22q-3-2-6-1" fill="none" stroke="'+D+'" stroke-width="2.4" stroke-linecap="round"/><path d="M22 24q3-3.4 6.8-1.6M35.2 24q3-3.4 6.8-1.6" fill="none" stroke="'+D+'" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="25" cy="30" rx="3.4" ry="4" fill="'+D+'"/><ellipse cx="39" cy="30" rx="3.4" ry="4" fill="'+D+'"/><path d="M22 39q10 8.5 20 0l-2.6 7a4.6 4.6 0 01-4.3 3h-6.2a4.6 4.6 0 01-4.3-3z" fill="'+W+'" stroke="'+D+'" stroke-width="2.4" stroke-linejoin="round"/><path d="M26.5 42.5h11M29 42.5v4.6M35 42.5v4.6" stroke="'+D+'" stroke-width="1.8" stroke-linecap="round"/>';
 return '<svg viewBox="0 0 64 64" width="'+sz+'" height="'+sz+'" style="filter:drop-shadow(0 0 5px '+c+'66)">'+inner+'</svg>'}
function coinSVG(sz){return '<svg viewBox="0 0 40 40" width="'+sz+'" height="'+sz+'"><circle cx="20" cy="20" r="18" fill="#f2b01e" stroke="#0d2b2a" stroke-width="3"/><circle cx="20" cy="20" r="12" fill="none" stroke="#fff3b0" stroke-width="2.5"/><path d="M17 14h6M20 14v12" stroke="#d99a12" stroke-width="3" stroke-linecap="round"/></svg>'}
function trophySVG(sz){var id='g'+(++trophySVG.n);return '<svg viewBox="0 0 120 138" width="'+sz+'" height="'+Math.round(sz*1.15)+'"><defs>'
 +'<linearGradient id="au'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#f2b01e"/><stop offset=".7" stop-color="#e0a800"/><stop offset="1" stop-color="#8a6a00"/></linearGradient>'
 +'<linearGradient id="au2'+id+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a00"/><stop offset=".5" stop-color="#ffe98a"/><stop offset="1" stop-color="#d99a12"/></linearGradient>'
 +'<linearGradient id="bs'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a6e"/><stop offset="1" stop-color="#1a0a2c"/></linearGradient>'
 +'<clipPath id="cp'+id+'"><path d="M28 14h64v34a32 32 0 01-64 0z"/></clipPath>'
 +'<ellipse cx="60" cy="130" rx="36" ry="6" fill="#000" opacity=".4"/></defs>'
 +'<ellipse cx="60" cy="130" rx="36" ry="6" fill="#000" opacity=".4"/>'
 +'<rect x="30" y="112" width="60" height="16" rx="5" fill="url(#bs'+id+')" stroke="#0f0820" stroke-width="3"/><rect x="38" y="102" width="44" height="12" rx="4" fill="url(#bs'+id+')" stroke="#0f0820" stroke-width="2.6"/><rect x="38" y="100" width="44" height="4" rx="2" fill="url(#au2'+id+')"/>'
 +'<path d="M52 74h16v28H52z" fill="url(#au2'+id+')" stroke="#0f0820" stroke-width="3"/><ellipse cx="60" cy="74" rx="9" ry="3.5" fill="#fff3b0" stroke="#0f0820" stroke-width="2"/>'
 +'<path d="M28 14h64v34a32 32 0 01-64 0z" fill="url(#au'+id+')" stroke="#0f0820" stroke-width="3.4" stroke-linejoin="round"/>'
 +'<g clip-path="url(#cp'+id+')"><rect x="-30" y="10" width="22" height="48" fill="#fff" opacity=".5" transform="skewX(-24)" style="animation:g5shine 2.6s ease-in-out infinite"/></g>'
 +'<ellipse cx="60" cy="14" rx="32" ry="6" fill="url(#au2'+id+')" stroke="#0f0820" stroke-width="2.6"/><ellipse cx="60" cy="14" rx="24" ry="4" fill="#8a6a00"/>'
 +'<path d="M28 24H10q0 26 22 32" fill="none" stroke="url(#au2'+id+')" stroke-width="7" stroke-linecap="round"/><path d="M92 24h18q0 26-22 32" fill="none" stroke="url(#au2'+id+')" stroke-width="7" stroke-linecap="round"/>'
 +'<path d="M28 24H10q0 26 22 32" fill="none" stroke="#0f0820" stroke-width="2.4" stroke-linecap="round" opacity=".5"/><path d="M92 24h18q0 26-22 32" fill="none" stroke="#0f0820" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>'
 +'<path d="M60 26l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" fill="#f7f3ea" stroke="#0f0820" stroke-width="2.6" stroke-linejoin="round"/></svg>'}
trophySVG.n=0;
function nscr(inner){return '<div class="scr g5scr" style="background:#f7f3ea"><div class="in" style="position:relative;padding:16px;gap:12px">'+inner+'</div></div>'}
function nTitle(sz){return '<div style="text-align:center"><span style="font-size:'+(sz||42)+'px;font-weight:800;color:var(--deep)">اللعبة</span></div>'}
function nPill(t,c){return '<span class="px" style="display:inline-block;background:'+PAPER+';border:3px solid '+INK+';box-shadow:3px 3px 0 '+INK+';color:'+INK+';padding:3px 12px;font-size:14px"><i style="display:inline-block;width:9px;height:9px;background:'+(c||GOLD)+';border:2px solid '+INK+';margin-inline-end:7px"></i>'+t+'</span>'}
function nCard(inner,border,glow){return '<div style="background:'+PAPER+';border:4px solid '+INK+';box-shadow:5px 5px 0 '+INK+';padding:14px;border-top:10px solid '+(border||PINK)+'">'+inner+'</div>'}
function nBtn(t,id,ghost,style){return '<button class="btn px" id="'+id+'" style="'+(ghost?'background:'+PAPER+';color:'+INK:'background:'+GOLD+';color:'+INK)+';border:4px solid '+INK+';box-shadow:5px 5px 0 '+INK+';border-radius:0;padding:12px;font-size:20px;width:100%;'+(style||'')+'">'+t+'</button>'}
function nBar(t){return '<div style="display:flex;align-items:center;justify-content:space-between"><button class="ic" data-act="back" style="background:'+PAPER+'">'+ui('back',22,INK)+'</button>'+nPill(t,PINK)+'</div>'}
function xmark(sz,anim){var d1=anim?'stroke-dasharray="90" stroke-dashoffset="90" class="g5x1"':'',d2=anim?'stroke-dasharray="90" stroke-dashoffset="90" class="g5x2"':'';
 return '<svg viewBox="0 0 100 100" width="'+sz+'" height="'+sz+'" style="filter:drop-shadow(0 0 10px '+PINK+')"><path d="M18 18 L82 82" stroke="'+PINK+'" stroke-width="13" stroke-linecap="round" '+d1+'/><path d="M82 18 L18 82" stroke="'+PINK2+'" stroke-width="13" stroke-linecap="round" '+d2+'/></svg>'}
function pav(p,sz,teamIdx,marked,anim){
 var c=(teamIdx>=0&&TN[teamIdx])?TN[teamIdx].c:GOLD;
 var ring=(teamIdx===0?'border-radius:18%;':'border-radius:50%;')+'border:3.5px solid '+c+';box-shadow:0 0 14px '+c+'99';
 return '<div style="position:relative;display:inline-block">'+(marked?'<div style="position:absolute;inset:-9px;z-index:2">'+xmark(sz+18,anim)+'</div>':'')+'<div style="display:inline-block;'+(marked?'opacity:.5;':'')+'">'+playerAv(p,sz,ring)+'</div></div>'}
function later(ms,f){return setTimeout(f,ms)}
function clrTimers(){(G&&G.timers||[]).forEach(clearTimeout);if(G)G.timers=[];if(G&&G.gl){G.gl.dead=true;cancelAnimationFrame(G.gl.raf);G.gl=null}}
function after(ms,f){if(!G)return;var t=later(ms,f);G.timers.push(t)}
function deck(t){if(!G.decks[t]||!G.decks[t].length)G.decks[t]=shuffle(G5CARDS[t]);return G.decks[t].pop()}
function playVoice(delay){after(delay,function(){if(SFX.muted())return;try{var a=new Audio('audio/winner.mp3');a.volume=SFX.vol();var p=a.play();if(p&&p.catch)p.catch(function(){try{speechSynthesis.speak(new SpeechSynthesisUtterance('Ladies and gentlemen, we have a winner!'))}catch(e){}})}catch(e){try{speechSynthesis.speak(new SpeechSynthesisUtterance('Ladies and gentlemen, we have a winner!'))}catch(x){}}})}
// ---------- setup ----------
function setup(){
 var h=nscr(nBar('اللعبة')+'<div style="text-align:center;margin-top:4px">'+nTitle(46)+'<div style="color:#5b7673;font-size:14px;font-weight:700;margin-top:4px">تحديات وش لوش · اللي يعملها صح ياخد النقط</div></div>'
 +'<div style="display:flex;flex-direction:column;gap:12px;margin-top:8px">'
 +'<div id="msolo">'+nCard('<div style="display:flex;align-items:center;gap:12px;cursor:pointer"><div style="flex:1"><b style="font-size:23px;color:#0d2b2a">لوحدك</b><div style="font-size:13px;color:#5b7673;margin-top:3px">كل لاعب لنفسه · من 2 لـ 5 لاعبين · تحدي لاتنين كل جولة</div></div>'+pav({av:PHOTOS[0]},52,-1)+'</div>')+'</div>'
 +'<div id="mteam">'+nCard('<div style="display:flex;align-items:center;gap:12px;cursor:pointer"><div style="flex:1"><b style="font-size:23px;color:#0d2b2a">فريق</b><div style="font-size:13px;color:#5b7673;margin-top:3px">فريقين ضد بعض · لحد 5 في كل فريق</div></div><div style="display:flex">'+[1,2,3].map(function(i){return '<span style="margin-inline-start:-10px">'+pav({av:PHOTOS[i]},34,1)+'</span>'}).join('')+'</div></div>',CYAN,'rgba(55,211,200,.3)')+'</div></div>'
 +'<div style="text-align:center;margin-top:2px">'+nPill('أوفلاين · موبايل واحد بيلف بينكم',GOLD)+'</div><div style="flex:1"></div>');
 var el=div(h);render(el);
 el.querySelector('#msolo').onclick=function(){vibrate(30);G={mode:'solo'};playersScreen('اللعبة · لوحدك',options,'g5');G={mode:'solo',decks:{},timers:[]}};
 el.querySelector('#mteam').onclick=function(){vibrate(30);G={mode:'teams'};playersScreen('اللعبة · فرق',options,'g5');G={mode:'teams',decks:{},timers:[]}};
 el.querySelector('[data-act]').onclick=showHub;
}
function options(){
 G.types=[];G.judge='vote';G.ref=null;G.rounds=6;G.r=0;G.x={};G.teamCount=Math.min(G.teamCount||2,6);
 var h=nscr(nBar('اللعبة · الإعداد')+'<h1 style="font-size:22px;color:#0d2b2a;text-align:center">إعدادات اللعبة</h1>'
 +nCard('<b style="font-size:16px;color:#0d2b2a">أنواع التحديات</b><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px" id="tps">'+TYPES.map(function(t){return '<div class="g5t" data-t="'+t[0]+'" style="background:#ffffff;border:2.5px solid '+t[2]+';box-shadow:0 0 14px '+t[2]+'66,inset 0 0 14px rgba(0,0,0,.45);border-radius:18px;padding:10px 4px;text-align:center;font-size:14px;font-weight:800;color:#0d2b2a;text-shadow:0 0 8px '+t[2]+';display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer">'+tic(t[3],t[2],52)+t[1]+'</div>'}).join('')+'</div>')
 +nCard('<b style="font-size:16px;color:#0d2b2a">مين يحكم؟</b><div style="display:flex;gap:8px;margin-top:10px" id="jg"><button class="chip on" data-j="vote" style="flex:1">الطرف التاني يصوّت</button><button class="chip" data-j="ref" style="flex:1">حكم ثابت</button></div><div id="refrow" style="margin-top:10px"></div>')
 +(G.mode==='teams'?nCard('<b style="font-size:16px;color:#0d2b2a">عدد الفرق</b><div style="display:flex;gap:8px;margin-top:10px" id="tc">'+[2,3,4,5,6].map(function(n){return '<button class="chip'+(G.teamCount===n?' on':'')+'" data-n="'+n+'" style="flex:1">'+n+'</button>'}).join('')+'</div>'):'')
 +nCard('<div style="display:flex;align-items:center;gap:10px"><b style="font-size:16px;color:#0d2b2a;flex:1">عدد الجولات</b><button class="chip" id="rm" style="font-size:20px;width:38px">-</button><b id="rn" style="font-size:22px;min-width:30px;text-align:center;color:#0d2b2a">6</b><button class="chip" id="rp" style="font-size:20px;width:38px">+</button></div>')
 +'<div style="text-align:center;font-size:12px;color:#5b7673">100 نقطة للفايز في كل تحدي · تعادل = 50 لكل واحد</div>'
 +'<div style="flex:1"></div>'+nBtn('يلا نبدأ','go'));
 var el=div(h);render(el);
 function refRow(){
  var rr=el.querySelector('#refrow');
  if(G.judge!=='ref'){rr.innerHTML='';return}
  var cands=S.players;
  rr.innerHTML='<div style="font-size:13px;color:#5b7673;margin-bottom:6px">مين الحكم؟ (بيحكم بس، مش بيلعب)</div><div style="display:flex;gap:8px;flex-wrap:wrap">'+cands.map(function(p,i){return '<button class="chip'+(G.ref===i?' on':'')+'" data-r="'+i+'">'+esc(p.name)+'</button>'}).join('')+'</div>';
  if(G.ref===null&&cands.length)G.ref=null;
  rr.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){G.ref=+b.dataset.r;vibrate(15);refRow()}});
 }
 el.querySelectorAll('#tps .g5t').forEach(function(b){b.onclick=function(){var t=b.dataset.t,i=G.types.indexOf(t);if(i>=0){G.types.splice(i,1);b.classList.remove('on')}else{G.types.push(t);b.classList.add('on')}vibrate(15)}});
 el.querySelectorAll('#jg [data-j]').forEach(function(b){b.onclick=function(){G.judge=b.dataset.j;el.querySelectorAll('#jg [data-j]').forEach(function(x){x.classList.toggle('on',x===b)});vibrate(15);refRow()}});
 el.querySelectorAll('#tc [data-n]').forEach(function(b){b.onclick=function(){G.teamCount=+b.dataset.n;el.querySelectorAll('#tc [data-n]').forEach(function(x){x.classList.toggle('on',x===b)});vibrate(15)}});
 el.querySelector('#rm').onclick=function(){G.rounds=Math.max(2,G.rounds-1);el.querySelector('#rn').textContent=G.rounds;vibrate(15)};
 el.querySelector('#rp').onclick=function(){G.rounds=Math.min(10,G.rounds+1);el.querySelector('#rn').textContent=G.rounds;vibrate(15)};
 el.querySelector('[data-act]').onclick=function(){setup()};
 el.querySelector('#go').onclick=function(){
  var duelists=G.judge==='ref'?S.players.length-1:S.players.length;
  if(!G.types.length){toast('اختار نوع تحدي واحد على الأقل');return}
  if(G.judge==='ref'&&G.ref===null){toast('اختار الحكم الأول');return}
  if(G.mode==='teams'){if(duelists<G.teamCount){toast('محتاجين على الأقل '+G.teamCount+' لاعبين غير الحكم');return}teamInit();teamsScreen()}
  else{if(duelists<2){toast('محتاجين لاعبين على الأقل غير الحكم');return}startRounds()}
 };
}
function teamInit(){
 var pool=S.players.map(function(_,i){return i});
 if(G.judge==='ref')pool=pool.filter(function(i){return i!==G.ref});
 var n=Math.max(2,Math.min(G.teamCount||2,pool.length,6));
 G.teams=[];for(var t=0;t<n;t++)G.teams.push({m:[],score:0,n:''});
 G.aT=0;
}
function split(){
 var pool=S.players.map(function(_,i){return i});
 if(G.judge==='ref')pool=pool.filter(function(i){return i!==G.ref});
 pool=shuffle(pool);
 G.teams.forEach(function(t){t.m=[]});
 pool.forEach(function(i,k){G.teams[k%G.teams.length].m.push(i)});
}
function teamsScreen(){
 var inTeam={};G.teams.forEach(function(t,ti){t.m.forEach(function(pi){inTeam[pi]=ti})});
 var pool=S.players.map(function(_,i){return i}).filter(function(i){return inTeam[i]===undefined&&(G.judge!=='ref'||i!==G.ref)});
 var chip=function(pi,ti){return '<button data-p="'+pi+'" style="display:flex;align-items:center;gap:7px;background:rgba(255,255,255,.1);border:2px solid '+(ti>=0?TN[ti].c:'#6b5a8f')+';border-radius:16px;padding:4px 8px;cursor:pointer;font-family:inherit;min-width:0;max-width:100%">'+pav(S.players[pi],26,ti)+'<b style="font-size:12.5px;color:#0d2b2a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(S.players[pi].name)+'</b></button>'};
 var col=function(t,i){var act=i===(G.aT||0);
  return '<div data-t="'+i+'" style="background:#ffffff;border:'+(act?'3px':'2.5px')+' solid '+TN[i].c+';border-radius:24px;padding:11px;box-shadow:0 0 '+(act?'22px ':'10px ')+TN[i].c+(act?'aa':'44')+';cursor:pointer;min-width:0;overflow:hidden">'
  +'<div style="display:flex;align-items:center;gap:7px"><span style="width:12px;height:12px;border-radius:50%;background:'+TN[i].c+';box-shadow:0 0 8px '+TN[i].c+';flex:none"></span><input data-nm="'+i+'" value="'+esc(t.n||'')+'" placeholder="'+TN[i].n+'" style="flex:1;min-width:0;background:rgba(255,255,255,.14);border:2px solid '+TN[i].c+';border-radius:12px;padding:6px 9px;color:#0d2b2a;font-family:inherit;font-weight:800;font-size:14px;text-align:center">'
  +'</div><div style="font-size:11px;color:#5b7673;margin-top:5px;text-align:center">'+t.m.length+' لاعبين'+(act?' · مختار':'')+'</div>'
  +'<div style="display:flex;flex-direction:column;gap:6px;margin-top:7px;min-height:34px">'+t.m.map(function(pi){return chip(pi,i)}).join('')+'</div></div>'};
 var h=nscr(nBar('اللعبة · فرق')+'<h1 style="font-size:22px;color:#0d2b2a;text-align:center">وزّع الفرق</h1>'
 +'<div style="text-align:center;font-size:12.5px;color:#5b7673">اضغط على فريق عشان تختاره، وبعدين اضغط على أي لاعب ينضم ليه · اضغط على اللاعب تاني يشيله · عدّل اسم أي فريق</div>'
 +'<div style="display:flex;flex-wrap:wrap;gap:7px;justify-content:center;min-height:40px">'+pool.map(function(pi){return chip(pi,-1)}).join('')+'</div>'
 +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+G.teams.map(function(t,i){return col(t,i)}).join('')+'</div>'
 +(G.judge==='ref'?'<div style="text-align:center">'+nPill('الحكم: '+esc(S.players[G.ref].name)+' (مش بيلعب)',GOLD)+'</div>':'')
 +nBtn('اخلطهم عشوائي','sh',1)+'<div style="flex:1"></div>'+nBtn('يلا نبدأ','go'));
 var el=div(h);render(el);
 G.teams.forEach(function(t,i){var inp=el.querySelector('[data-nm="'+i+'"]');inp.addEventListener('input',function(){t.n=inp.value});inp.addEventListener('click',function(ev){ev.stopPropagation()})});
 el.querySelectorAll('[data-p]').forEach(function(b){b.onclick=function(ev){ev.stopPropagation();var pi=+b.dataset.p,at=G.aT||0;
  var cur=-1;G.teams.forEach(function(t,ti){var ix=t.m.indexOf(pi);if(ix>=0){cur=ti;t.m.splice(ix,1)}});
  if(cur!==at)G.teams[at].m.push(pi);
  vibrate(15);teamsScreen()}});
 el.querySelectorAll('[data-t]').forEach(function(c){c.onclick=function(){G.aT=+c.dataset.t;vibrate(10);teamsScreen()}});
 el.querySelector('#sh').onclick=function(){vibrate(20);split();teamsScreen()};
 el.querySelector('#go').onclick=function(){
  var bad=G.teams.some(function(t){return t.m.length===0});
  var unassigned=S.players.some(function(_,i){return (G.judge!=='ref'||i!==G.ref)&&!G.teams.some(function(t){return t.m.indexOf(i)>=0})});
  if(bad||unassigned){toast('وزّع كل اللاعبين على الفرق الأول');return}
  startRounds()};
 el.querySelector('[data-act]').onclick=function(){options()};
}
function startRounds(){
 S.players.forEach(function(p){p.score=0});
 if(G.teams)G.teams.forEach(function(t){t.score=0});
 G.r=0;G.decks={};G.lastBye=-1;G.decDone=false;G.tiePool=null;
 var pool=S.players.map(function(_,i){return i});
 if(G.judge==='ref')pool=pool.filter(function(i){return i!==G.ref});
 G.order=shuffle(pool);
 roundIntro();
}
// bracket pairing (solo): round 0 random, later rounds winners vs winners / losers vs losers (score-sorted), bye for odd counts
function makePairs(){
 var pool;
 if(G.tiePool)pool=shuffle(G.tiePool.slice());
 else if(G.r===0)pool=shuffle(G.order.slice());
 else pool=G.order.slice().sort(function(x,y){return S.players[y].score-S.players[x].score||G.order.indexOf(x)-G.order.indexOf(y)});
 G.byeIdx=-1;
 if(pool.length%2===1){
  var pick=-1;
  for(var i=pool.length-1;i>=0;i--){if(pool[i]!==G.lastBye){pick=i;break}}
  if(pick<0)pick=pool.length-1;
  G.byeIdx=pool.splice(pick,1)[0];G.lastBye=G.byeIdx;
  S.players[G.byeIdx].score+=50;
 }
 G.prs=[];for(var i=0;i<pool.length;i+=2)G.prs.push([pool[i],pool[i+1]]);
 G.di=0;
}
// ---------- round flow ----------
function pair(){
 if(G.teams){var n=G.teams.length,tA=G.r%n,tB=(G.r+1)%n;G.curTeams=[tA,tB];
  return [G.teams[tA].m[Math.floor(G.r/n)%G.teams[tA].m.length],G.teams[tB].m[Math.floor(G.r/n)%G.teams[tB].m.length]]}
 G.curTeams=[-1,-1];
 return G.prs[G.di];
}
function roundIntro(){
 clrTimers();
 var dec=!!G.tiePool;
 if(!G.teams)makePairs();
 if(!G.teams){
  var rows=G.prs.map(function(pr,k){var a=S.players[pr[0]],b=S.players[pr[1]];
   return '<div style="display:flex;align-items:center;justify-content:space-between;background:#ffffff;border:2px solid '+PINK+';border-radius:20px;padding:9px 12px;animation:g5flyL .5s '+(k*0.12)+'s cubic-bezier(.2,.9,.3,1) both">'
   +'<div style="display:flex;align-items:center;gap:8px;flex:1;min-width:0">'+pav(a,42,-1)+'<b style="color:#0d2b2a;font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(a.name)+'</b></div>'
   +'<div style="width:34px;height:34px;background:#f2b01e;border:3px solid #0d2b2a;color:#0d2b2a;font-family:Unixel;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex:none;margin:0 6px;text-shadow:0 0 8px '+GOLD+'">VS</div>'
   +'<div style="display:flex;align-items:center;gap:8px;flex:1;min-width:0;flex-direction:row-reverse;text-align:left">'+pav(b,42,-1)+'<b style="color:#0d2b2a;font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(b.name)+'</b></div></div>'}).join('');
  if(G.byeIdx>=0)rows+='<div style="text-align:center;animation:g5flyR .5s '+(G.prs.length*0.12)+'s cubic-bezier(.2,.9,.3,1) both">'+nPill(esc(S.players[G.byeIdx].name)+' بيستريح الجولة دي · +50',CYAN)+'</div>';
  var h=nscr(nBar(dec?'اللعبة · جولة حاسمة':'اللعبة · جولة '+(G.r+1)+' من '+G.rounds)
  +'<div style="text-align:center;margin-top:2px">'+(dec?nPill('جولة حاسمة!',PINK):nPill('جولة '+(G.r+1)+' من '+G.rounds,GOLD))+'</div>'
  +'<h1 style="font-size:23px;color:#0d2b2a;text-align:center;font-style:italic;text-shadow:0 0 12px '+PINK+',0 0 30px '+PINK+'">المواجهات</h1>'
  +'<div style="display:flex;flex-direction:column;gap:9px">'+rows+'</div>'
  +'<div style="flex:1"></div>'+nBtn('يلا','go'));
  var el=div(h);render(el);sfx('reveal');
  el.querySelector('#go').onclick=function(){clrTimers();duelScreen()};
  el.querySelector('[data-act]').onclick=function(){options2()};
  after(3200,function(){duelScreen()});
  return;
 }
 var h=nscr('<div style="position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);width:280px;height:280px;border-radius:50%;border:3px solid rgba(255,45,85,.7);box-shadow:0 0 30px rgba(255,45,85,.5);animation:g5ring 1s ease-out infinite"></div>'
 +'<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px">'
 +'<div style="font-size:60px;font-weight:800;font-style:italic;color:#0d2b2a;text-shadow:0 0 10px #fff,0 0 30px '+PINK+';animation:g5slam .55s cubic-bezier(.2,.9,.3,1) both">جولة '+(G.r+1)+'</div>'
 +nPill('من '+G.rounds,GOLD)+'</div>');
 var el=div(h);render(el);sfx('start');
 el.onclick=function(){clrTimers();duelScreen()};
 after(1600,function(){duelScreen()});
}
function duelScreen(){
 clrTimers();
 var pr=pair(),a=S.players[pr[0]],b=S.players[pr[1]];
 var tA=G.curTeams[0],tB=G.curTeams[1];
 var pl=function(p,ti,side){return '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;animation:'+(side==='l'?'g5flyL':'g5flyR')+' .55s cubic-bezier(.2,.9,.3,1) both">'+pav(p,78,ti)+'<b style="color:#0d2b2a;font-size:17px">'+esc(p.name)+'</b>'+(G.teams?'<span style="color:'+(ti===0?PINK2:CYAN)+';font-weight:800;font-size:12px">'+tname(ti)+'</span>':'<span style="color:'+GOLD+';font-weight:800;font-size:13px">'+p.score+' نقطة</span>')+'</div>'};
 var h=nscr(nBar('اللعبة · جولة '+(G.r+1)+' من '+G.rounds)
 +'<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:20px">'
 +'<div style="display:flex;align-items:center;justify-content:space-between;padding:0 6px">'+pl(a,tA,'l')
 +'<div style="width:62px;height:62px;background:#f2b01e;border:4px solid #0d2b2a;box-shadow:4px 4px 0 #0d2b2a;display:flex;align-items:center;justify-content:center;font-family:Unixel;font-size:23px;color:#0d2b2a;animation:g5slam .5s .3s cubic-bezier(.2,1.5,.3,1) both">VS</div>'
 +pl(b,tB,'r')+'</div>'
 +(G.teams?'<div style="text-align:center">'+nPill(G.teams.map(function(t,ti){return tname(ti)+' '+t.score}).join(' · '),GOLD)+'</div>':'')
 +'</div>'+nBtn('يلا','go'));
 var el=div(h);render(el);sfx('reveal');
 el.querySelector('#go').onclick=function(){clrTimers();revealScreen()};
 el.querySelector('[data-act]').onclick=function(){clrTimers();options2()};
 after(2600,function(){revealScreen()});
}
function options2(){options()}
function revealScreen(){
 clrTimers();
 var type=G.types[Math.floor(Math.random()*G.types.length)];
 var card=deck(type);
 G.cur={type:type,card:card};
 var tn=TYPES.filter(function(t){return t[0]===type})[0];
 var pr=pair(),a=S.players[pr[0]],b=S.players[pr[1]];
 var h=nscr(nBar('اللعبة · جولة '+(G.r+1)+' من '+G.rounds)
 +'<div style="text-align:center;margin-top:2px">'+nPill('التحدي الجاي',GOLD)+'</div>'
 +'<div style="animation:g5flip .55s cubic-bezier(.2,.9,.3,1) both">'+nCard('<div style="text-align:center"><span class="tagpill" style="background:rgba(10,6,20,.85);color:'+tn[2]+';border:2px solid '+tn[2]+';box-shadow:0 0 12px '+tn[2]+'66;display:inline-flex;align-items:center;gap:6px">'+tic(tn[3],tn[2],22)+' '+tn[1]+'</span><div style="font-size:24px;font-weight:800;color:#0d2b2a;line-height:1.6;margin:14px 0">'+esc(card.q)+'</div>'+(card.secs?'<div style="font-size:12.5px;color:#5b7673">الوقت: '+card.secs+' ثانية · التايمر بيشتغل قدامكم</div>':'<div style="font-size:12.5px;color:#5b7673">نفذوا التحدي وقولوا خلصنا</div>')+'</div>')+'</div>'
 +'<div style="text-align:center;font-size:13px;color:#5b7673">'+esc(a.name)+' ضد '+esc(b.name)+' · 100 نقطة للفايز</div>'
 +'<div style="flex:1"></div>'+nBtn(card.secs?'ابدأوا العدّ':'خلصتوا؟ يلا للحكم','go'));
 var el=div(h);render(el);sfx('pop');
 el.querySelector('#go').onclick=function(){if(card.secs){countScreen()}else{judgeScreen()}};
 el.querySelector('[data-act]').onclick=function(){options2()};
}
function countScreen(){
 clrTimers();
 var n=3;
 var h=nscr('<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">'
 +'<div style="position:relative;width:200px;height:200px;display:flex;align-items:center;justify-content:center">'
 +'<div id="rng" style="position:absolute;inset:0;border-radius:50%;border:4px solid rgba(255,200,61,.8);box-shadow:0 0 30px rgba(255,200,61,.5)"></div>'
 +'<div id="num" style="font-size:110px;font-weight:800;color:#0d2b2a;text-shadow:0 0 16px '+GOLD+',0 0 50px '+GOLD+';direction:ltr">3</div></div>'
 +'<div style="font-size:16px;color:#5b7673">استعدوا…</div></div>');
 var el=div(h);render(el);
 function tick(){
  el.querySelector('#num').textContent=n;
  el.querySelector('#num').style.animation='none';void el.querySelector('#num').offsetWidth;el.querySelector('#num').style.animation='g5slam .5s cubic-bezier(.2,1.5,.3,1) both';
  el.querySelector('#rng').style.animation='none';void el.querySelector('#rng').offsetWidth;el.querySelector('#rng').style.animation='g5ring .9s ease-out';
  sfx('beep');vibrate(25);
  if(n<=1){after(950,function(){timerScreen()});return}
  n--;after(900,tick);
 }
 tick();
}
function timerScreen(){
 clrTimers();
 var secs=G.cur.card.secs,left=secs;
 var h=nscr(nBar('اللعبة · التحدي شغال')
 +'<div style="text-align:center;margin-top:2px">'+nPill(esc(G.cur.card.q).length>60?'التحدي':'التحدي',PINK2)+'</div>'
 +'<div style="text-align:center;font-size:17px;font-weight:800;color:#0d2b2a;line-height:1.6">'+esc(G.cur.card.q)+'</div>'
 +'<div style="flex:1;display:flex;align-items:center;justify-content:center"><div id="tnum" style="font-size:86px;font-weight:800;color:#0d2b2a;text-shadow:0 0 16px '+PINK+';direction:ltr">'+left+'</div></div>'
 +nBtn('خلصوا بدري؟ للحكم','go'));
 var el=div(h);render(el);sfx('start');
 var tn=el.querySelector('#tnum');
 function step(){
  tn.textContent=left;
  if(left<=5){sfx('beep');vibrate(20)}
  if(left<=0){judgeScreen();return}
  left--;after(1000,step);
 }
 after(1000,step);
 el.querySelector('#go').onclick=function(){clrTimers();judgeScreen()};
 el.querySelector('[data-act]').onclick=function(){clrTimers();judgeScreen()};
}
function judgeScreen(){
 clrTimers();
 var pr=pair(),a=S.players[pr[0]],b=S.players[pr[1]];
 var c=G.cur.card,who=G.judge==='ref'?'يا '+esc(S.players[G.ref].name)+'، مين كسب؟':'صوّتوا: مين عملها صح؟';
 var pl=function(p,ti){return '<div style="display:flex;flex-direction:column;align-items:center;gap:6px">'+pav(p,66,ti)+'<b style="color:#0d2b2a;font-size:16px">'+esc(p.name)+'</b></div>'};
 var tA=G.curTeams[0],tB=G.curTeams[1];
 var h=nscr(nBar('اللعبة · الحكم')
 +'<h1 style="font-size:21px;color:#0d2b2a;text-align:center">'+who+'</h1>'
 +nCard('<div style="text-align:center;font-size:14.5px;font-weight:700;color:#0d2b2a;line-height:1.6">التحدي: '+esc(c.q)+'</div>'+(c.a?'<div style="text-align:center;margin-top:8px"><button class="chip" id="showa">أظهر الإجابة</button><div id="ans" style="display:none;font-size:17px;font-weight:800;color:'+GOLD+';margin-top:6px">'+esc(c.a)+'</div></div>':''))
 +'<div style="display:flex;gap:12px"><button id="wa" style="flex:1;background:none;border:none;padding:0;cursor:pointer">'+nCard(pl(a,tA)+'<div style="text-align:center;margin-top:8px;color:#0d2b2a;font-weight:800;font-size:15px">'+esc(a.name)+' كسب</div>',tA>=0?TN[tA].c:GOLD)+'</button><button id="wb" style="flex:1;background:none;border:none;padding:0;cursor:pointer">'+nCard(pl(b,tB)+'<div style="text-align:center;margin-top:8px;color:#0d2b2a;font-weight:800;font-size:15px">'+esc(b.name)+' كسب</div>',tB>=0?TN[tB].c:GOLD)+'</button></div>'
 +nBtn('تعادل · 50 لكل واحد','tie',1)
 +'<div style="flex:1"></div>');
 var el=div(h);render(el);
 var sa=el.querySelector('#showa');if(sa)sa.onclick=function(){sa.style.display='none';el.querySelector('#ans').style.display='block'};
 el.querySelector('#wa').onclick=function(){vibrate(40);finishRound(pr[0])};
 el.querySelector('#wb').onclick=function(){vibrate(40);finishRound(pr[1])};
 el.querySelector('#tie').onclick=function(){vibrate(20);finishRound(-1)};
 el.querySelector('[data-act]').onclick=function(){revealScreen()};
}
function finishRound(wi){
 clrTimers();
 var pr=pair(),a=pr[0],b=pr[1];
 if(wi===-1){S.players[a].score+=50;S.players[b].score+=50;if(G.teams){G.teams[G.curTeams[0]].score+=50;G.teams[G.curTeams[1]].score+=50}}
 else{var loser=wi===a?b:a;S.players[wi].score+=100;if(G.teams)G.x[loser]=1;
  if(G.teams){var ti=G.curTeams[0];if(G.teams[ti].m.indexOf(wi)<0)ti=G.curTeams[1];G.teams[ti].score+=100}
  sfx('right')}
 savePlayers();
 scoreScreen(wi);
}
function scoreScreen(wi){
 clrTimers();
 var pr=pair();
 var rows;
 if(G.teams){
  rows='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+G.teams.map(function(t,ti){return '<div style="background:#ffffff;border:2px solid '+TN[ti].c+';border-radius:20px;padding:9px 10px;box-shadow:0 0 '+(wi>=0&&G.teams[ti].m.indexOf(wi)>=0?'16px '+TN[ti].c:'0 transparent')+'"><div style="display:flex;align-items:center;gap:8px"><b style="color:#0d2b2a;font-size:14px;flex:1">'+tname(ti)+'</b><span class="cu" data-v="'+t.score+'" style="color:#0d2b2a;font-weight:800;font-size:19px">'+t.score+'</span></div>'
  +t.m.map(function(pi){return '<div style="display:flex;align-items:center;gap:6px;margin-top:6px;opacity:'+(G.x[pi]?.6:1)+'">'+pav(S.players[pi],26,ti,G.x[pi],pi===pr[0]||pi===pr[1])+'<b style="color:#5b7673;font-size:12px">'+esc(S.players[pi].name)+'</b></div>'}).join('')+'</div>'}).join('')+'</div>';
 }else{
  var rank=G.order.slice().sort(function(x,y){return S.players[y].score-S.players[x].score||G.order.indexOf(x)-G.order.indexOf(y)});
  rows=rank.map(function(pi){var p=S.players[pi];var won=pi===wi;
   return '<div style="display:flex;align-items:center;gap:10px;background:#ffffff;border:2px solid '+(won?GOLD:PINK)+';border-radius:20px;padding:9px 12px;box-shadow:0 0 '+(won?'16px rgba(255,200,61,.5)':'0 transparent')+'">'+pav(p,42,-1,0,pi===pr[0]||pi===pr[1])+'<b style="color:#0d2b2a;font-size:16px;flex:1">'+esc(p.name)+'</b>'+(won?'<span style="color:'+GOLD+';font-weight:800;font-size:16px;animation:g5up .5s both">+100</span>':'')+'<span class="cu" data-v="'+p.score+'" style="color:#0d2b2a;font-weight:800;font-size:19px">'+p.score+'</span></div>'}).join('');
 }
 var moreDuels=!G.teams&&G.di+1<G.prs.length;
 var h=nscr(nBar('نتيجة جولة '+(G.r+1))
 +'<div style="text-align:center">'+(wi===-1?nPill('تعادل · 50 لكل واحد',GOLD):nPill(esc(S.players[wi].name)+' +100',GOLD))+'</div>'
 +'<div style="display:flex;flex-direction:column;gap:8px">'+rows+'</div>'
 +'<div style="flex:1"></div>'+nBtn(moreDuels?'المواجهة الجاية':(G.r+1>=G.rounds?'النتيجة النهائية':'الجولة الجاية'),'go'));
 var el=div(h);render(el);
 el.querySelector('#go').onclick=function(){
  if(moreDuels){G.di++;duelScreen();return}
  G.r++;
  if(G.r>=G.rounds){
   if(!G.teams&&!G.decDone){
    var rank2=G.order.slice().sort(function(x,y){return S.players[y].score-S.players[x].score});
    var top=S.players[rank2[0]].score;
    var tied=rank2.filter(function(pi){return S.players[pi].score===top});
    if(tied.length>1){deciderScreen(tied);return}
   }
   elimScreen(function(){winnerScreen()});
  }else roundIntro();
 };
 el.querySelector('[data-act]').onclick=function(){options2()};
}
function deciderScreen(tied){
 clrTimers();
 var h=nscr(nBar('اللعبة')
 +'<div style="text-align:center;margin-top:2px">'+nPill('تعادل!',PINK)+'</div>'
 +'<h1 style="font-size:24px;color:#0d2b2a;text-align:center;font-style:italic;text-shadow:0 0 12px '+PINK+',0 0 30px '+PINK+'">مين يكسب اللقب؟</h1>'
 +'<div style="text-align:center;font-size:13.5px;color:#5b7673">في تعادل على المركز الأول · تحبوا جولة حاسمة بينهم ولا تسيبوها تعادل؟</div>'
 +'<div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap">'+tied.map(function(pi){return '<div style="display:flex;flex-direction:column;align-items:center;gap:6px">'+pav(S.players[pi],64,-1)+'<b style="color:#0d2b2a;font-size:15px">'+esc(S.players[pi].name)+'</b><span style="color:'+GOLD+';font-weight:800;font-size:13px">'+S.players[pi].score+' نقطة</span></div>'}).join('')+'</div>'
 +'<div style="flex:1"></div>'+nBtn('جولة حاسمة','dec')+nBtn('خلاص، تعادل','end',1));
 var el=div(h);render(el);sfx('reveal');
 el.querySelector('#dec').onclick=function(){G.decDone=true;G.tiePool=tied;G.rounds=G.r+1;roundIntro()};
 el.querySelector('#end').onclick=function(){elimScreen(function(){winnerScreen()})};
 el.querySelector('[data-act]').onclick=function(){options2()};
}
// ---------- winner ----------
function initTrophyGL(cv){
 // pre-rendered 30-frame spinning trophy (6x5 sprite sheet, 256px cells), canvas player, no WebGL
 if(!cv)return;
 var COLS=6,ROWS=7,N=40,CELL=256,FPS=20;
 var dpr=Math.min(2,window.devicePixelRatio||1);
 var W2=200,H2=236;
 cv.width=W2*dpr;cv.height=H2*dpr;cv.style.width=W2+'px';cv.style.height=H2+'px';
 var g=cv.getContext('2d');
 var img=new Image();
 var dead=false;
 G.gl={raf:0,get dead(){return dead},set dead(v){dead=v}};
 img.onload=function(){
  var t0=performance.now();
  (function loop(){
   if(dead||!cv.isConnected)return;
   G.gl.raf=requestAnimationFrame(loop);
   var t=(performance.now()-t0)/1000;
   var f=Math.floor(t*FPS)%N;
   var sx=(f%COLS)*CELL,sy=Math.floor(f/COLS)*CELL;
   g.clearRect(0,0,cv.width,cv.height);
   var dw=cv.width,dh=cv.width;
   var yoff=cv.height-dh;
   var rg=g.createRadialGradient(cv.width/2,cv.height-16*dpr,4,cv.width/2,cv.height-16*dpr,cv.width*0.44);
   rg.addColorStop(0,'rgba(0,0,0,'+(0.42+Math.sin(t*2)*0.05)+')');rg.addColorStop(1,'rgba(0,0,0,0)');
   g.save();g.translate(0,cv.height-32*dpr);g.scale(1,0.16);g.fillStyle=rg;g.fillRect(0,0,cv.width,cv.width);g.restore();
   g.drawImage(img,sx,sy,CELL,CELL,0,yoff,dw,dh);
  })();
 };
 img.onerror=function(){
  var s2=document.createElement('div');s2.innerHTML=trophySVG(150);s2.style.animation='g5spinY 2.8s ease-in-out infinite';
  if(cv.parentNode)cv.parentNode.replaceChild(s2,cv);
 };
 img.src='img/trophy_sheet.webp';
}
function computeFinal(){
 var win,tie=false,tied=[],losers=[];
 if(G.teams){
  var ti=0;for(var i=1;i<G.teams.length;i++)if(G.teams[i].score>G.teams[ti].score)ti=i;
  tied=G.teams.map(function(t,x){return t.score===G.teams[ti].score?x:-1}).filter(function(x){return x>=0});
  tie=tied.length>1;
  var best=G.teams[ti].m[0];G.teams[ti].m.forEach(function(pi){if(S.players[pi].score>S.players[best].score)best=pi});
  win={p:S.players[best],label:tname(ti),score:G.teams[ti].score,team:ti,tied:tied.map(function(x){return tname(x)})};
  G.teams.forEach(function(t,x){if(tied.indexOf(x)<0)t.m.forEach(function(pi){losers.push(pi)})});
  win.list=[];tied.forEach(function(x){G.teams[x].m.forEach(function(pi){win.list.push(S.players[pi])})});
 }else{
  var rank=G.order.slice().sort(function(x,y){return S.players[y].score-S.players[x].score});
  var top=S.players[rank[0]].score;
  tied=rank.filter(function(pi){return S.players[pi].score===top});
  tie=tied.length>1;
  win={p:S.players[rank[0]],label:S.players[rank[0]].name,score:top,team:-1,tied:tied.map(function(pi){return S.players[pi].name})};
  losers=rank.filter(function(pi){return S.players[pi].score!==top});
  win.list=rank.map(function(pi){return S.players[pi]});
 }
 return {win:win,tie:tie,losers:losers};
}
function fcard(p,color,sz){
 return '<div style="width:'+sz+'px;height:'+Math.round(sz*1.22)+'px;border-radius:14%;overflow:hidden;position:relative;border:3.5px solid '+color+';box-shadow:0 0 16px '+color+'66,0 6px 14px rgba(0,0,0,.5);background:#ffffff"><img src="'+(p.av||PHOTOS[0])+'" style="width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block"><div style="position:absolute;left:0;right:0;bottom:0;background:#0d2b2a;text-align:center;font-size:11px;font-weight:800;color:#ffffff;padding:3px 2px">'+esc(p.name)+'</div></div>'}
function xbig(){
 return '<svg viewBox="0 0 100 100" style="position:absolute;inset:-4%;width:108%;height:108%;overflow:visible;pointer-events:none"><g style="filter:drop-shadow(0 0 6px '+PINK+') drop-shadow(0 0 14px '+PINK2+')"><path class="g5xa" d="M14 14 L86 86" stroke="'+PINK+'" stroke-width="15" stroke-linecap="round" fill="none"/><path class="g5xa" d="M86 14 L14 86" stroke="'+PINK2+'" stroke-width="15" stroke-linecap="round" fill="none" style="animation-delay:.15s"/></g><g><path class="g5xa" d="M14 14 L86 86" stroke="#fff" stroke-width="5.5" stroke-linecap="round" fill="none"/><path class="g5xa" d="M86 14 L14 86" stroke="#fff" stroke-width="5.5" stroke-linecap="round" fill="none" style="animation-delay:.15s"/></g></svg>'}
function elimScreen(cb){
 clrTimers();sfx('reveal');
 var fin=computeFinal();G.final=fin;
 var rows;
 if(G.teams){rows=G.teams.map(function(t,ti){return {label:tname(ti),color:TN[ti].c,members:t.m.slice(),win:ti===fin.win.team}})}
 else{rows=[{label:'اللاعبين',color:GOLD,members:G.order.slice(),win:-1}]}
 var RM=pref('reduce',false);
 var side=0,ci=0;
 var rowsHtml=rows.map(function(rw,ri){
  return '<div style="margin-top:'+(ri?12:0)+'px"><div style="text-align:center;font-size:13px;font-weight:800;color:'+rw.color+';text-shadow:0 0 10px '+rw.color+';margin-bottom:6px">'+rw.label+'</div><div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">'
  +rw.members.map(function(pi){var l=(side++)%2===0;return '<div class="ecard" data-pi="'+pi+'" style="position:relative;animation:g5cin'+(l?'L':'R')+' .5s '+((ci++)*0.09)+'s cubic-bezier(.2,.9,.3,1) both">'+fcard(S.players[pi],rw.color,64)+'<div class="xov" data-x="'+pi+'" style="position:absolute;inset:0;opacity:0">'+xbig()+'</div><div class="wglow" style="position:absolute;inset:-3.5px;border-radius:14%;pointer-events:none"></div></div>'}).join('')+'</div></div>'});
 var h=nscr(nBar('اللعبة')+'<div style="text-align:center;margin-top:2px">'+nPill('النتيجة النهائية',GOLD)+'</div><h1 style="font-size:24px;color:#0d2b2a;text-align:center;font-style:italic;text-shadow:0 0 12px '+PINK+',0 0 30px '+PINK+'">مين خسر؟</h1>'+rowsHtml.join('')+'<div style="flex:1"></div>');
 var el=div(h);render(el);
 function markX(pi){var ov=el.querySelector('[data-x="'+pi+'"]');if(!ov)return;ov.style.opacity=1;ov.querySelectorAll('.g5xa').forEach(function(p){p.style.animation='none';void p.getBoundingClientRect();p.style.animation=''})}
 function shake(){var r=el.classList&&el.classList.contains('g5scr')?el:el.querySelector('.g5scr');if(!r)return;r.style.animation='none';void r.offsetWidth;r.style.animation='g5shake .4s'}
 var t0=Math.min(1700,550+ci*90+250);
 if(RM){
  fin.losers.forEach(function(pi){var ov=el.querySelector('[data-x="'+pi+'"]');if(ov){ov.style.opacity=1;ov.querySelectorAll('.g5xa').forEach(function(p){p.style.animation='none';p.style.strokeDashoffset=0})}});
  after(1400,function(){cb()});return;
 }
 fin.losers.forEach(function(pi,k){after(t0+k*480,function(){markX(pi);shake();sfx('drum');vibrate(35)})});
 var wt=t0+fin.losers.length*480+650;
 after(wt,function(){
  var wm=G.teams?G.teams[fin.win.team].m:[fin.win.list.length?G.order.filter(function(pi){return S.players[pi]===fin.win.p})[0]:0];
  wm.forEach(function(pi){var c=el.querySelector('.ecard[data-pi="'+pi+'"] .wglow');if(c)c.style.animation='g5winp 1s ease-in-out 2'});
  sfx('win')});
 after(wt+1700,function(){cb()});
 el.onclick=function(){clrTimers();cb()};
}
function winnerScreen(){
 clrTimers();sfx('win');
 var fin=G.final||computeFinal();
 var win=fin.win,tie=fin.tie;
 recordBest('اللعبة',win.list);
 var RM=pref('reduce',false);
 var rays='';
 [[-14,340,'rgba(255,45,85,.34)'],[-2,240,'rgba(255,200,61,.22)'],[10,280,'rgba(55,211,200,.2)']].forEach(function(r){
  rays+='<div class="g5rayi" style="position:absolute;left:50%;top:-6%;width:'+r[1]+'px;height:58%;transform:translateX(-50%) rotate('+r[0]+'deg);background:linear-gradient(180deg,'+r[2]+',transparent 82%);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);opacity:0;transition:opacity .9s"></div>'});
 var spd='';
 for(var k=0;k<9;k++){var ang=(-60+k*15);spd+='<div class="g5spd" style="position:absolute;left:50%;top:28%;width:3px;height:110px;background:linear-gradient(180deg,rgba(255,255,255,.9),transparent);transform-origin:top center;transform:rotate('+ang+'deg) scaleY(0);opacity:0"></div>'}
 var prt='';
 for(var m=0;m<14;m++){var a2=m/14*6.283;var dx=Math.round(Math.cos(a2)*(80+(m%3)*46));var dy=Math.round(Math.sin(a2)*(80+(m%3)*46));
  prt+='<div class="g5prt" style="position:absolute;left:50%;top:30%;width:'+(5+(m%3)*3)+'px;height:'+(5+(m%3)*3)+'px;border-radius:50%;background:'+(m%2?'#fff':'#f2b01e')+';box-shadow:0 0 10px '+(m%2?'#fff':'#f2b01e')+';--dx:'+dx+'px;--dy:'+dy+'px;opacity:0"></div>'}
 var letters='WINNER'.split('').map(function(ch){return '<span class="g5let" style="display:inline-block;opacity:0">'+ch+'</span>'}).join('');
 var coins='';
 [[10,4,30,-20],[26,2,24,14],[64,3,26,-12],[84,6,30,18],[44,1,22,0],[92,20,24,-16],[4,18,26,10]].forEach(function(c){coins+='<div class="g5coin" data-y="'+c[1]+'" data-r="'+c[3]+'" style="position:absolute;left:'+c[0]+'%;top:-12%;opacity:0;transition:top 1.1s cubic-bezier(.3,.6,.5,1),opacity .3s,transform 1.1s;z-index:3">'+coinSVG(c[2])+'</div>'});
 var label=tie?'تعادل!':win.label;
 var sub=tie?win.tied.join(' · '):(G.teams&&win.p?'النجم: '+win.p.name:'');
 var h='<div class="scr g5scr"><div id="wroot" style="position:absolute;inset:0;overflow:hidden;background:#f7f3ea">'
 +rays
 +'<div id="wflash" style="position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:6"></div>'
 +spd+prt+coins
 +'<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:14px 20px 16px;z-index:4">'
 +'<div id="wbig" style="direction:ltr;font-size:38px;font-weight:800;letter-spacing:1px;color:#0d2b2a;text-shadow:0 0 10px #fff,0 0 26px '+PINK+',0 0 64px '+PINK+',5px 5px 0 #7a1230;opacity:0;transform:rotate(-4deg);line-height:1.1">'+letters+'</div>'
 +'<div id="wpanel" style="opacity:0;margin-top:12px"><div id="wframe" style="position:relative;width:min(50vw,27vh);aspect-ratio:1/1;border-radius:24px;border:4.5px solid '+GOLD+';box-shadow:0 0 24px rgba(255,200,61,.55),0 0 64px rgba(255,45,85,.32),inset 0 0 22px rgba(0,0,0,.45);overflow:hidden;transform:rotate(-2deg)"><img src="'+win.p.av+'" style="width:100%;height:100%;object-fit:cover;object-position:center 18%;display:block"><div id="wsweep2" style="position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.75) 50%,transparent 60%);transform:translateX(-110%)"></div></div></div>'
 +'<div style="display:flex;align-items:center;gap:8px;width:100%;margin-top:8px;flex:1">'
 +'<div id="wtr" style="flex:none;width:158px"><div id="wtrin" style="transform:translateY(130%) scale(.8);opacity:0;transition:transform .85s cubic-bezier(.2,.9,.3,1),opacity .4s"><canvas id="wgl" width="200" height="236" style="width:158px;height:187px;display:block"></canvas></div></div>'
 +'<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0">'
 +'<div id="wnm" style="max-width:100%;text-align:center;direction:rtl;font-size:30px;font-weight:800;font-style:italic;color:#0d2b2a;text-shadow:0 0 12px '+PINK2+',0 0 30px '+PINK2+';opacity:0;transform:scale(.5);transition:all .45s cubic-bezier(.2,1.6,.4,1)">'+esc(label)+'</div>'
 +(sub?'<div id="wsub" style="margin-top:3px;max-width:100%;text-align:center;direction:rtl;font-size:15px;font-weight:800;color:#5b7673;opacity:0;transition:opacity .4s">'+esc(sub)+'</div>':'')
 +'<div id="wpts" style="margin-top:2px;text-align:center;direction:rtl;font-size:26px;font-weight:800;color:'+GOLD+';text-shadow:0 0 12px '+GOLD+';opacity:0;transition:opacity .4s"><span id="wptn">0</span> نقطة</div>'
 +'</div></div>'
 +'<div id="wbtns" style="width:100%;display:flex;flex-direction:column;gap:9px;opacity:0;transform:translateY(40px);transition:all .5s cubic-bezier(.2,.9,.3,1)">'+nBtn('العب تاني','again')+nBtn('رجوع للألعاب','home',1)+'</div>'
 +'</div></div></div>';
 var el=div(h);render(el);
 function q(s){return el.querySelector(s)}
 function shake(){var r=q('#wroot');r.style.animation='none';void r.offsetWidth;r.style.animation='g5shake .45s'}
 function burst(){el.querySelectorAll('.g5prt').forEach(function(p){p.style.animation='none';void p.offsetWidth;p.style.opacity=1;p.style.animation='g5burst .8s ease-out forwards'})}
 function speedlines(){el.querySelectorAll('.g5spd').forEach(function(s2,i){s2.style.animation='none';void s2.offsetWidth;s2.style.animation='g5speed .55s '+(i*0.02)+'s ease-out forwards'})}
 if(RM){
  q('#wbig').style.opacity=1;
  el.querySelectorAll('.g5let').forEach(function(l){l.style.opacity=1});
  q('#wpanel').style.opacity=1;
  q('#wnm').style.opacity=1;q('#wnm').style.transform='scale(1)';
  if(q('#wsub'))q('#wsub').style.opacity=1;
  q('#wpts').style.opacity=1;q('#wptn').textContent=win.score;
  q('#wtrin').style.transform='none';q('#wtrin').style.opacity=1;
  initTrophyGL(q('#wgl'));
  q('#wbtns').style.opacity=1;q('#wbtns').style.transform='translateY(0)';
  el.querySelectorAll('.g5coin').forEach(function(c){c.style.opacity=1;c.style.top=c.dataset.y+'%';c.style.transform='rotate('+c.dataset.r+'deg)'});
  el.querySelectorAll('.g5rayi').forEach(function(r){r.style.opacity=.5});
  playVoice(300);
 }else{
  after(100,function(){el.querySelectorAll('.g5rayi').forEach(function(r){r.style.opacity=.5});sfx('drum')});
  after(1050,function(){
   q('#wbig').style.opacity=1;
   el.querySelectorAll('.g5let').forEach(function(l,i){l.style.animation='g5kinet .5s '+(i*0.07)+'s cubic-bezier(.2,1.5,.3,1) both'});
   q('#wflash').style.transition='opacity .12s';q('#wflash').style.opacity=.85;
   shake();speedlines();burst();
   after(150,function(){q('#wflash').style.transition='opacity .45s';q('#wflash').style.opacity=0});
  });
  after(2050,function(){
   q('#wpanel').style.opacity=1;q('#wframe').style.animation='g5photoIn .7s cubic-bezier(.2,1.4,.3,1) both';
   q('#wsweep2').style.transition='transform .7s ease-out,opacity .15s';q('#wsweep2').style.opacity=1;q('#wsweep2').style.transform='translateX(110%)';
   after(750,function(){q('#wsweep2').style.opacity=0});
   after(900,function(){var f=q('#wframe');if(f)f.style.animation='g5float 4.6s ease-in-out infinite'});
  });
  after(2850,function(){
   q('#wtrin').style.opacity=1;q('#wtrin').style.transform='none';
   after(650,function(){shake();burst()});
   initTrophyGL(q('#wgl'));
   el.querySelectorAll('.g5coin').forEach(function(c,i){after((i%5)*130,function(){c.style.opacity=1;c.style.top=c.dataset.y+'%';c.style.transform='rotate('+c.dataset.r+'deg)'})});
   playVoice(150);
  });
  after(3450,function(){
   q('#wnm').style.opacity=1;q('#wnm').style.transform='scale(1)';
   if(q('#wsub'))q('#wsub').style.opacity=1;
   q('#wpts').style.opacity=1;
   var t0=performance.now(),D=900;(function f(t){var p=Math.min(1,(t-t0)/D);p=1-Math.pow(1-p,3);var n=q('#wptn');if(n)n.textContent=Math.round(win.score*p);if(p<1)requestAnimationFrame(f)})(t0);
   q('#wbig').style.animation='g5glowP 2.2s ease-in-out 1s infinite';
  });
  after(4250,function(){q('#wbtns').style.opacity=1;q('#wbtns').style.transform='translateY(0)'});
 }
 el.querySelector('#again').onclick=function(){S.players.forEach(function(p){p.score=0});savePlayers();setup()};
 el.querySelector('#home').onclick=function(){S.players.forEach(function(p){p.score=0});savePlayers();showHub()};
}
return {setup:setup,demoPairs:function(){
 G={mode:'solo',rounds:6,r:0,judge:'vote',ref:null,teams:null,x:{},decks:{},timers:[],lastBye:-1,decDone:false,tiePool:null};
 S.players=[{name:'مريم',av:PHOTOS[1],score:0},{name:'بيتر',av:PHOTOS[2],score:0},{name:'كيرلس',av:PHOTOS[3],score:0},{name:'سارة',av:PHOTOS[4],score:0},{name:'عمر',av:PHOTOS[5]||PHOTOS[0],score:0}];
 startRounds();
},demoDecider:function(){
 G={mode:'solo',rounds:6,r:6,judge:'vote',ref:null,teams:null,x:{},decks:{},timers:[],lastBye:-1,decDone:false,tiePool:null};
 S.players=[{name:'مريم',av:PHOTOS[1],score:400},{name:'بيتر',av:PHOTOS[2],score:400},{name:'كيرلس',av:PHOTOS[3],score:250}];
 G.order=[0,1,2];
 deciderScreen([0,1]);
},demoWinner:function(){
 G={mode:'solo',rounds:1,r:0,judge:'vote',order:[0,1],teams:null,x:{},decks:{},timers:[]};
 S.players=[{name:'مريم',av:PHOTOS[1],score:300},{name:'عمر',av:PHOTOS[2],score:200}];
 winnerScreen();
},demoLose:function(){
 G={mode:'teams',teamCount:3,rounds:1,r:0,judge:'vote',order:[0,1,2,3,4,5],decks:{},timers:[],x:{}};
 S.players=[{name:'مريم',av:PHOTOS[1],score:0},{name:'عمر',av:PHOTOS[2],score:0},{name:'سارة',av:PHOTOS[3],score:0},{name:'كريم',av:PHOTOS[4],score:0},{name:'ليلى',av:PHOTOS[5],score:0},{name:'زياد',av:PHOTOS[6],score:0}];
 G.teams=[{m:[0,1],score:300},{m:[2,3],score:100},{m:[4,5],score:200}];
 elimScreen(function(){winnerScreen()});
}};
})();
