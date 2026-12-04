// اللمة - optional voice chat for online rooms. WebRTC mesh, STUN only (no relay),
// signaling over the existing MQTT room. Mic is requested only when the player taps join.
var Voice=(function(){
var STUN=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'}];
var spk=false,permSt='؟',needTap=false,ac=null,lv={},on=false,muted=false,stream=null,pcs={},auds={},failed={},box=null,msgT=0,busy=false;
function room(){return Online.room()}
function others(){var r=room();if(!r)return [];var all=r.isHost?[r.me].concat(r.players):r.players;return all.filter(function(p){return p.pid!==r.pid})}
function nameOf(pid){var p=others().find(function(q){return q.pid===pid});return p?p.name:'لاعب'}
function sig(to,k,d){Online.send('p',{t:'vsig',to:to,k:k,d:d},to)}
function status(txt,bad){var e=box&&box.querySelector('#vmsg');if(!e)return;e.textContent=txt||'';e.style.color=bad?'#d63a52':'#0d2b2a';e.style.display=txt?'block':'none';clearTimeout(msgT);if(txt&&!bad)msgT=setTimeout(function(){status('')},4000)}
function mkPc(pid){
 if(pcs[pid])return pcs[pid];
 var pc=new RTCPeerConnection({iceServers:STUN});pcs[pid]={pc:pc,q:[],rd:false,t:null};
 stream.getTracks().forEach(function(t){pc.addTrack(t,stream)});
 pc.onicecandidate=function(e){if(e.candidate)sig(pid,'ice',e.candidate.toJSON?e.candidate.toJSON():e.candidate)};
 pc.ontrack=function(e){var a=auds[pid];if(!a){a=document.createElement('audio');a.autoplay=true;a.setAttribute('playsinline','');document.body.appendChild(a);auds[pid]=a}a.muted=deaf;a.srcObject=e.streams[0];var pr=a.play();if(pr&&pr.catch)pr.catch(function(){needTap=true;status('الصوت وصل بس الجهاز وقفه. دوس على زر الميك مرة عشان يشتغل.',true);render()});meter(pid,e.streams[0]);};
 pc.onconnectionstatechange=function(){
  var s=pc.connectionState;if(window.__dbg)window.__dbg('VOICE '+pid+' '+s);
  if(s==='connected'){clearTimeout(pcs[pid]&&pcs[pid].t);delete failed[pid];render()}
  else if(s==='failed'){fail(pid)}
 };
 pcs[pid].t=setTimeout(function(){if(pcs[pid]&&pcs[pid].pc.connectionState!=='connected')fail(pid)},15000);
 return pcs[pid];
}
function ctx(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ac&&ac.state==='suspended')ac.resume();return ac}
function meter(id,st){
 var c=ctx();if(!c||!st)return;
 try{var src=c.createMediaStreamSource(st),an=c.createAnalyser();an.fftSize=256;src.connect(an);var buf=new Uint8Array(an.fftSize);
  lv[id]={an:an,buf:buf,v:0,src:src}}catch(e){}
}
function st2(pid){var o=st[pid];return o?('بعت '+(o.upg?'نعم':'لا')+' / استلم '+(o.downg?'نعم':'لا')):''}
function sampleLevels(){
 Object.keys(lv).forEach(function(k){var o=lv[k];try{o.an.getByteTimeDomainData(o.buf);var m=0;for(var i=0;i<o.buf.length;i++){var d=Math.abs(o.buf[i]-128);if(d>m)m=d}o.v=m}catch(e){}});
 var e=box&&box.querySelector('#vlv');if(!e||!on)return;
 var tr=stream&&stream.getAudioTracks()[0];var dg=(tr?('ترك:'+(tr.enabled?'شغال':'مقفول')+'/'+(tr.muted?'صامت':'حي')+'/'+tr.readyState):'ترك:-')+' إذن:'+permSt+' سماعة:'+(Object.keys(auds).length?(Object.keys(auds).every(function(k){return !auds[k].paused})?'شغالة':'موقوفة'):'-');
 var me=lv.me?lv.me.v:0,h='<span>ميكي '+bars(me)+'</span>';
 Object.keys(pcs).forEach(function(pid){var st=pcs[pid].pc.connectionState;h+='<span>'+esc(nameOf(pid))+' '+(st==='connected'?bars(lv[pid]?lv[pid].v:0)+' '+(st2(pid)):(st==='failed'?'فشل':'بيتوصل'))+'</span>'});
 e.innerHTML=h+'<span style="opacity:.7">'+dg+'</span>';
}
var st={};
function pollStats(){
 Object.keys(pcs).forEach(function(pid){var pc=pcs[pid].pc;if(pc.connectionState!=='connected')return;
  pc.getStats().then(function(rep){var o={up:0,down:0};rep.forEach(function(r){if(r.type==='outbound-rtp'&&r.kind==='audio')o.up=r.bytesSent||0;if(r.type==='inbound-rtp'&&r.kind==='audio')o.down=r.bytesReceived||0});var p=st[pid]||{};o.upg=o.up>(p.up||0);o.downg=o.down>(p.down||0);st[pid]=o}).catch(function(){})});
}
function bars(v){var n=Math.min(4,Math.round(v/8));var s='';for(var i=0;i<4;i++)s+='<i style="display:inline-block;width:4px;height:'+(5+i*3)+'px;margin:0 1px;background:'+(i<n?'#3ddc97':'#d8d2c0')+';border-radius:2px"></i>';return s}
function fail(pid){
 if(!pcs[pid]||failed[pid])return;failed[pid]=1;
 status('مقدرناش نوصل صوت بـ '+nameOf(pid)+' (الشبكة بتمنع الاتصال)',true);render();
}
function drop(pid){var p=pcs[pid];if(p){clearTimeout(p.t);try{p.pc.close()}catch(e){}delete pcs[pid]}var a=auds[pid];if(a){a.srcObject=null;a.remove();delete auds[pid]}if(lv[pid]){try{lv[pid].src.disconnect()}catch(e){}delete lv[pid]}delete failed[pid]}
function offerTo(pid){
 var p=mkPc(pid);
 p.pc.createOffer().then(function(o){return p.pc.setLocalDescription(o)}).then(function(){sig(pid,'offer',{type:p.pc.localDescription.type,sdp:p.pc.localDescription.sdp})}).catch(function(){fail(pid)});
}
function onSig(m){
 if(!on||m.to!==room().pid)return;var pid=m.pid;
 if(m.k==='offer'){
  drop(pid);var p=mkPc(pid);
  p.pc.setRemoteDescription(m.d).then(function(){p.rd=true;p.q.forEach(function(c){p.pc.addIceCandidate(c).catch(function(){})});p.q=[];return p.pc.createAnswer()}).then(function(a){return p.pc.setLocalDescription(a)}).then(function(){sig(pid,'answer',{type:p.pc.localDescription.type,sdp:p.pc.localDescription.sdp})}).catch(function(){fail(pid)});
 }else if(m.k==='answer'){
  var q=pcs[pid];if(!q)return;q.pc.setRemoteDescription(m.d).then(function(){q.rd=true;q.q.forEach(function(c){q.pc.addIceCandidate(c).catch(function(){})});q.q=[]}).catch(function(){fail(pid)});
 }else if(m.k==='ice'){
  var z=pcs[pid];if(!z)return;if(z.rd)z.pc.addIceCandidate(m.d).catch(function(){});else z.q.push(m.d);
 }
}
function join(){
 if(on||busy)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof RTCPeerConnection==='undefined'){status('الجهاز ده مش بيدعم الصوت في اللعبة ['+(navigator.mediaDevices?'no-rtc':'no-mediadevices')+']',true);return}
 busy=true;lastSig='';render();try{navigator.permissions.query({name:'microphone'}).then(function(p){permSt=p.state;p.onchange=function(){permSt=p.state}}).catch(function(){})}catch(e){}
 navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1},video:false}).then(function(s){
  busy=false;if(!room()){s.getTracks().forEach(function(t){t.stop()});return}
  permSt=permSt==='؟'?'ok':permSt;stream=s;on=true;muted=false;lastSig='';needTap=false;meter('me',s);try{AndroidShare.speaker(false)}catch(e){}s.getAudioTracks().forEach(function(t){t.onmute=function(){status('الميكروفون مش بيطلع صوت (النظام كاتمه)',true)}});hook();Online.send('b',{t:'vhi'});[2500,6000,11000].forEach(function(ms){setTimeout(function(){if(on&&room()){var need=others().some(function(p){return !pcs[p.pid]||pcs[p.pid].pc.connectionState!=='connected'});if(need)Online.send('b',{t:'vhi'})}},ms)});status('الميك شغال');render();
 }).catch(function(er){busy=false;render();var n=(er&&er.name)||'خطأ';
  var msg=n==='NotAllowedError'||n==='SecurityError'?'الميكروفون مش مسموح. افتح إعدادات الجهاز > التطبيقات > اللمة > الأذونات وفعّل الميكروفون، وبعدين جرب تاني.':n==='NotFoundError'||n==='OverconstrainedError'?'مش لاقيين ميكروفون على الجهاز ده.':n==='NotReadableError'||n==='AbortError'?'الميكروفون مشغول بتطبيق تاني (مكالمة أو تسجيل). اقفله وجرب تاني.':'مقدرناش نفتح الميكروفون.';
  status(msg+' ['+n+']',true)});
}
function leave(){
 if(!on)return;try{if(room())Online.send('b',{t:'vbye'})}catch(e){}
 Object.keys(pcs).forEach(drop);Object.keys(lv).forEach(function(k){try{lv[k].src.disconnect()}catch(e){}});lv={};try{AndroidShare.speakerOff()}catch(e){}if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}
 on=false;muted=false;lastSig='';render();
}
function setMute(m){muted=m;if(stream)stream.getAudioTracks().forEach(function(t){t.enabled=!m});lastSig='';render()}
function hook(){
 var r=room();if(!r)return;
 r.handlers.vsig=onSig;
 r.handlers.vhi=function(m){if(!on)return;var q=pcs[m.pid];if(q&&q.pc.connectionState==='connected')return;drop(m.pid);offerTo(m.pid)};
 r.handlers.vbye=function(m){drop(m.pid);render()};
}
var deaf=false,diag=false,lastSig='';
function applyDeaf(){Object.keys(auds).forEach(function(k){auds[k].muted=deaf})}
function render(){
 if(!box)return;var r=room();
 box.style.display=r?'flex':'none';document.body.classList.toggle('vo',!!r);if(!r)return;
 box.querySelector('#vlv').style.display=(on&&diag)?'flex':'none';
 var sig=[on,muted,busy,deaf].join('|');var b=box.querySelector('#vrow');
 if(sig===lastSig&&b.firstChild)return;lastSig=sig;
 var micIcon=ui(on&&!muted?'mic':(on?'micoff':'mic'),26,'#0d2b2a');
 b.innerHTML='<button class="btn '+(on&&!muted?'y':'ghost')+'" id="vmic" aria-label="ميك" style="width:auto;padding:8px 14px;display:flex;align-items:center;touch-action:none;user-select:none"'+(busy?' disabled':'')+'>'+micIcon+'</button>'
  +'<button class="btn '+(deaf?'ghost':'y')+'" id="vhp" aria-label="سماعة" style="width:auto;padding:8px 14px;display:flex;align-items:center">'+ui(deaf?'hpoff':'hp',26,'#0d2b2a')+'</button>'
  +(on?'<button class="btn ghost" id="vexit" aria-label="خروج" style="width:auto;padding:8px 12px;font-size:15px;line-height:1"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#0d2b2a" stroke-width="3" stroke-linecap="round"><path d="M6 6L18 18M18 6L6 18"/></svg></button>':'');
 var mb=b.querySelector('#vmic'),lp=null,long=false;
 mb.onpointerdown=function(){long=false;lp=setTimeout(function(){long=true;diag=!diag;render();status(diag?'التشخيص شغال':'التشخيص اتقفل')},700)};
 mb.onpointerup=mb.onpointercancel=mb.onpointerleave=function(){clearTimeout(lp)};
 mb.onclick=function(){if(long){long=false;return}ctx();
  if(!on){join();return}
  Object.keys(auds).forEach(function(k){var p=auds[k].play();if(p&&p.catch)p.catch(function(){})});setMute(!muted)};
 b.querySelector('#vhp').onclick=function(){deaf=!deaf;applyDeaf();lastSig='';render();ctx()};
 var ex=b.querySelector('#vexit');if(ex)ex.onclick=leave;
}
function init(){
 box=document.createElement('div');box.id='vbox';
 box.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:8px;z-index:60;display:none;flex-direction:column;align-items:center;gap:4px;max-width:92vw;pointer-events:none';
 box.innerHTML='<div id="vmsg" style="display:none;background:#fff;border:3px solid #0d2b2a;border-radius:14px;padding:6px 12px;font-size:12px;font-weight:800;text-align:center;pointer-events:auto"></div><div id="vlv" style="display:none;background:#fff;border:2px solid #0d2b2a;border-radius:12px;padding:3px 10px;font-size:11px;font-weight:800;gap:10px;pointer-events:auto;flex-wrap:wrap;justify-content:center;max-width:92vw"></div><div id="vrow" style="display:flex;align-items:center;gap:8px;background:#fff8e6;border:3px solid #0d2b2a;border-radius:99px;padding:5px 8px;pointer-events:auto"></div>';
 document.body.appendChild(box);render();
 var lastCode=null;
 setInterval(sampleLevels,250);setInterval(pollStats,1500);
 setInterval(function(){var r=room();
  if(!r){if(on)leave();if(lastCode){lastCode=null}render();return}
  if(r.code!==lastCode){lastCode=r.code;if(on)hook()}
  if(on){hook();var ids=others().map(function(p){return p.pid});Object.keys(pcs).forEach(function(k){if(ids.indexOf(k)<0)drop(k)})}
  render();
 },1500);
}
return {init:init,join:join,leave:leave,state:function(){return {on:on,muted:muted,peers:Object.keys(pcs).map(function(k){return pcs[k].pc.connectionState})}}};
})();
