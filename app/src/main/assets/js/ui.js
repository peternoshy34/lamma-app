// shared UI helpers
var PHOTOS=[];for(var i=0;i<12;i++)PHOTOS.push('photos/p'+i+'.jpg');
var NAMES_S=['يوسف','أحمد','سارة','مريم','عمر','ليلى','كريم','نور'];
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function avt(src,sz,b){return '<img class="avt" src="'+src+'" width="'+sz+'" height="'+sz+'" style="width:'+sz+'px;height:'+sz+'px;'+(b||'')+'">'}
function pixavt(i,sz){return '<canvas class="avt px" data-i="'+i+'" width="'+sz+'" height="'+sz+'" style="width:'+sz+'px;height:'+sz+'px;background:'+['#ffd9b0','#c8f0e4','#a9d4ff','#ffd9a8','#f3c2f0','#d9c2ff'][i%6]+'"></canvas>'}
function drawPixAvatars(root){(root||document).querySelectorAll('canvas.avt.px').forEach(function(c){var x=c.getContext('2d'),s=c.width/16;x.fillStyle=c.style.background;x.fillRect(0,0,c.width,c.width);drawSpy(x,0,0,s)})}
function frame(inner,bg){return '<div class="scr" style="background:'+(bg||'#f7f3ea')+'"><svg class="bg hdr" viewBox="0 0 400 190" preserveAspectRatio="none"><defs><clipPath id="hc"><path d="M0 0H400V122Q300 160 200 130T0 148Z"/></clipPath></defs><path d="M0 0H400V122Q300 160 200 130T0 148Z" fill="#ff6b6b"/><g clip-path="url(#hc)"><circle cx="350" cy="20" r="62" fill="#ff8a8a"/><circle cx="30" cy="110" r="40" fill="#ff8a8a"/></g></svg><div class="in">'+inner+'</div></div>'}
function bar(t,back){return '<div class="bar"><button class="ic" data-act="'+(back||'back')+'">'+ui('back',22)+'</button><span class="pill on">'+t+'</span></div>'}
function nav(a){var k=['home','grid','trophy','gear'];return '<div class="nav">'+k.map(function(x,i){return '<i class="'+(i==a?'a':'')+'" data-nav="'+i+'">'+ui(x,24,i==a?'#0d2b2a':'#fff')+'</i>'}).join('')+'</div>'}
function tdIcon(sz){return '<svg viewBox="0 0 100 100" width="'+(sz||62)+'" height="'+(sz||62)+'"><rect x="14" y="16" width="52" height="40" rx="14" fill="#fff" stroke="#0d2b2a" stroke-width="5"/><path d="M30 56 L26 70 L42 56Z" fill="#fff" stroke="#0d2b2a" stroke-width="5" stroke-linejoin="round"/><text x="40" y="48" font-size="34" font-weight="800" text-anchor="middle" fill="#0d2b2a" font-family="Noto Kufi Arabic">؟</text><circle cx="72" cy="62" r="22" fill="#ff5d73" stroke="#0d2b2a" stroke-width="5"/><text x="72" y="73" font-size="30" font-weight="800" text-anchor="middle" fill="#fff" font-family="Noto Kufi Arabic">!</text></svg>'}
function starSvg(n,sz){var s='';for(var i=0;i<3;i++)s+='<svg viewBox="0 0 24 24" width="'+(sz||26)+'" height="'+(sz||26)+'"><path d="M12 2 L14.5 8.5 L21 9 L16 13.5 L17.5 20 L12 16.5 L6.5 20 L8 13.5 L3 9 L9.5 8.5Z" fill="'+(i<n?'#f2b01e':'none')+'" stroke="#0d2b2a" stroke-width="1.8" stroke-linejoin="round"/></svg>';return '<span style="display:inline-flex;gap:2px">'+s+'</span>'}
function starOutline(sz){return '<svg viewBox="0 0 24 24" width="'+(sz||26)+'" height="'+(sz||26)+'"><path d="M12 2 L14.5 8.5 L21 9 L16 13.5 L17.5 20 L12 16.5 L6.5 20 L8 13.5 L3 9 L9.5 8.5Z" fill="none" stroke="#f2b01e" stroke-width="1.8" stroke-linejoin="round"/></svg>'}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function vibrate(ms){try{if(JSON.parse(localStorage.getItem('lamma_haptics'))===false)return;navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
// scoring values (easy to change)
var SCORE={voteRight:100,spyGuess:100,spyPerWrongVote:50,topVotedPenalty:50};
// rounds stepper (1-12)
function roundsCard(v){return '<div class="card" style="background:#e9eefc"><div class="row"><div style="flex:1"><b style="font-size:19px">عدد الجولات</b><div style="font-size:12px;opacity:.75">كل جولة جاسوس وكلمة جديدة</div></div><button class="chip" id="rm" style="font-size:22px;width:42px">-</button><b id="rn" style="font-size:24px;min-width:34px;text-align:center">'+v+'</b><button class="chip" id="rp" style="font-size:22px;width:42px">+</button></div></div>'}
function bindRounds(el,v,cb){var n=v;function set(x){n=Math.max(1,Math.min(12,x));el.querySelector('#rn').textContent=n;cb(n);vibrate(15)}
 el.querySelector('#rm').onclick=function(e){e.stopPropagation();set(n-1)};el.querySelector('#rp').onclick=function(e){e.stopPropagation();set(n+1)}}
// ranking list: items {p:player(name,av), delta:number, score:number}
function rankHTML(items){
 items=items.slice().sort(function(a,b){return b.score-a.score});
 return '<div style="display:flex;flex-direction:column;gap:7px;width:100%">'+items.map(function(it,i){
  var d=it.delta||0,dc=d>0?'#1c9b6c':(d<0?'#d63a52':'#8a84a0');
  return '<div class="listcard" style="'+(i==0?'background:#fbeccc;':'')+'"><span style="width:24px;height:24px;border-radius:50%;background:'+(['#ff6b6b','#fff','#f2b01e'][i]||'#fff')+';border:2px solid #0d2b2a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex:none">'+(i+1)+'</span>'+playerAv(it.p,38)+'<div class="nm" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(it.p.name)+'</div><b dir="ltr" style="font-size:14px;color:'+dc+';flex:none">'+(d>0?'+':'')+d+'</b><b class="cu" data-v="'+it.score+'" style="font-size:19px;min-width:44px;text-align:center;flex:none">'+it.score+'</b></div>'}).join('')+'</div>'}
// app state
var S={players:[],screen:'splash',spy:null,td:null};
function savePlayers(){try{localStorage.setItem('lamma_players',JSON.stringify(S.players))}catch(e){}}
function loadPlayers(){try{S.players=JSON.parse(localStorage.getItem('lamma_players'))||[]}catch(e){S.players=[]}}

function hfIcon(sz){return '<svg viewBox="0 0 100 100" width="'+(sz||62)+'" height="'+(sz||62)+'"><g transform="rotate(-12 50 50)"><rect x="20" y="8" width="60" height="84" rx="12" fill="#fff" stroke="#0d2b2a" stroke-width="5"/><rect x="27" y="18" width="46" height="56" rx="6" fill="#f2b01e" stroke="#0d2b2a" stroke-width="3"/><text x="50" y="55" font-size="26" font-weight="800" text-anchor="middle" fill="#0d2b2a" font-family="Noto Kufi Arabic">؟؟</text><circle cx="50" cy="83" r="4" fill="#0d2b2a"/></g></svg>'}
function songIcon(sz){return '<svg viewBox="0 0 100 100" width="'+(sz||62)+'" height="'+(sz||62)+'"><circle cx="50" cy="50" r="38" fill="#7c6cf0" stroke="#0d2b2a" stroke-width="5"/><circle cx="50" cy="50" r="24" fill="none" stroke="#fff" stroke-width="2.5" opacity=".6"/><circle cx="50" cy="50" r="10" fill="#f2b01e" stroke="#0d2b2a" stroke-width="4"/><path d="M78 14 L78 40 Q78 48 70 48 Q62 48 62 42 Q62 36 70 36 L72 36 L72 20 L88 16 L88 12Z" fill="#ff6b6b" stroke="#0d2b2a" stroke-width="3" stroke-linejoin="round" transform="translate(-8 -4) scale(.9)"/></svg>'}
function gameName(g){return g==='spy'?'مين الجاسوس؟':(g==='song'?'سمعني كدا تاني':(g==='hf'?'موبايلك فوق':(g==='g5'?'اللعبة':(g==='auction'?'المزاد':'قول أو اعمل'))))}
function startOnlineGame(g){g==='spy'?SpyOnline.start():(g==='song'?SongOnline.start():(g==='auction'?BidOnline.start():TDOnline.start()))}

function g5Icon(sz){return '<svg viewBox="0 0 100 100" width="'+(sz||62)+'" height="'+(sz||62)+'"><rect x="8" y="8" width="84" height="84" rx="24" fill="#1a0a2c" stroke="#ff2d55" stroke-width="5"/><path d="M54 16 L30 56 h18 l-6 28 28-44 H60 z" fill="#ff2d55" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>'}
