// self-generated sound effects (WebAudio, no files)
var SFX=(function(){
 var ctx=null,muted=false,vol=1,master=null;try{var vv=parseFloat(localStorage.getItem('lamma_vol'));if(vv>0)vol=vv}catch(e){}
 try{muted=localStorage.getItem('lamma_mute')==='1'}catch(e){}
 function ac(){if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ctx&&ctx.state==='suspended')try{ctx.resume()}catch(e){}return ctx}
 function out(){var c=ac();if(!master){master=c.createGain();master.connect(c.destination)}master.gain.value=vol;return master}
 function tone(f,t0,d,type,vol,f2){var c=ac();if(!c)return;var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+t0;
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.15,t+.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  o.connect(g);g.connect(out());o.start(t);o.stop(t+d+.02)}
 function noise(t0,d,vol){var c=ac();if(!c)return;var n=c.sampleRate*d,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(var i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
  var s=c.createBufferSource(),g=c.createGain(),fl=c.createBiquadFilter();fl.type='highpass';fl.frequency.value=2500;g.gain.value=vol||.08;s.buffer=b;s.connect(fl);fl.connect(g);g.connect(out());s.start(c.currentTime+t0)}
 function soft(t0,d,vol){var c=ac();if(!c)return;var n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(var i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);
  var s=c.createBufferSource(),g=c.createGain(),lp=c.createBiquadFilter(),hp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.Q.value=.3;hp.type='highpass';hp.frequency.value=120;g.gain.value=vol;s.buffer=b;s.connect(hp);hp.connect(lp);lp.connect(g);g.connect(out());s.start(c.currentTime+t0)}
 function pluck(f,t0,d,vol){tone(f,t0,d,'triangle',vol||.14);tone(f*2,t0,d*.5,'sine',(vol||.14)*.35)}
 function snare(t0,v){noise(t0,.06,v);tone(180,t0,.05,'triangle',v*1.4,120)}
 var K={
  // playful bubble pop
  tap:function(){tone(420,0,.09,'sine',.14,900)},
  // paper scratch
  scratch:function(){soft(0,.07,.03)},
  pop:function(){tone(330,0,.12,'sine',.1,200)},
  intro:function(){[262,330,392].forEach(function(f,i){pluck(f,i*.1,.18,.1)});[330,311,294].forEach(function(f,i){pluck(f,.42+i*.09,.14,.09)});pluck(523,.75,.3,.12);pluck(659,.75,.3,.08)},
  // sneaky spy stinger: creeping chromatic pizzicato then a sting
  reveal:function(){[330,311,294,277].forEach(function(f,i){pluck(f,i*.11,.16,.13)});tone(392,.5,.3,'sawtooth',.07,415);pluck(659,.5,.25,.12)},
  // spy caught: cheeky ta-da
  right:function(){[523,659,784].forEach(function(f,i){pluck(f,i*.08,.2,.15)});tone(1046,.26,.35,'triangle',.15)},
  // buzzer + sad slide
  wrong:function(){tone(140,0,.28,'sawtooth',.11,110);tone(147,0,.28,'square',.05,105);tone(330,.3,.3,'triangle',.1,160)},
  // coin: clink flurry then ding
  coin:function(){for(var i=0;i<7;i++)tone(1400+(i%3)*180,i*.09,.06,'triangle',.07);tone(2093,.7,.3,'sine',.13);tone(1568,.7,.3,'sine',.08)},
  // round start: whistle-like bouncy riff
  start:function(){[392,494,587,784].forEach(function(f,i){pluck(f,i*.09,.14,.13)})},
  // round end: descending playful
  end:function(){[784,659,523,392].forEach(function(f,i){pluck(f,i*.1,.16,.12)})},
  // drumroll: accelerating snare roll ending in a hit
  drum:function(){var t=0;for(var i=0;i<22;i++){snare(t,.05+i*.005);t+=Math.max(.045,.13-i*.005)}tone(70,t,.3,'sine',.25);noise(t,.3,.12)},
  beep:function(){tone(300,0,.12,'sine',.2,150);noise(0,.04,.06)},
  // party win jingle
  win:function(){[523,523,659,784,659,784,1046].forEach(function(f,i){pluck(f,i*.11,.2,.15)});[1046,1318,1568].forEach(function(f,i){tone(f,.85+i*.02,.5,'triangle',.08)})}
 };
 return {
  play:function(n){if(muted)return;try{K[n]&&K[n]()}catch(e){}},
  muted:function(){return muted},
  state:function(){return ctx?ctx.state:'none'},
  vol:function(){return vol},
  setVol:function(v){vol=v;try{localStorage.setItem('lamma_vol',String(v))}catch(e){}if(master)master.gain.value=v},
  setMuted:function(m){muted=!!m;try{localStorage.setItem('lamma_mute',m?'1':'0')}catch(e){}}
 };
})();
function sfx(n){SFX.play(n)}
var __introPending=false;
function playIntro(){SFX.play('intro');setTimeout(function(){try{if(SFX.state&&SFX.state()!=='running')__introPending=true}catch(e){}},400)}
document.addEventListener('pointerdown',function(){if(__introPending){__introPending=false;SFX.play('intro')}},true);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,.card[data-a],[data-go],[data-nav],.t,.ic');if(b)sfx('tap')},true);
