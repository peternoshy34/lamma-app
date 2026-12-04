// draws splash frame at time t (seconds) on ctx of size W x H
function splashFrame(X,W,H,t){
 X.fillStyle='#1d2142';X.fillRect(0,0,W,H);
 // pixel starfield
 for(var i=0;i<40;i++){var px=(i*97%W),py=(i*211%H),tw=Math.floor((t*3+i)%4)<1;X.fillStyle=tw?'#ffd45a':'#3a3f72';var q=Math.max(2,Math.round(W/120));X.fillRect(px-px%q,py-py%q,q,q)}
 var R=WM,cols=R[0].length,rows=R.length,s=Math.floor((W*0.86)/cols),ox=Math.floor((W-cols*s)/2),oy=Math.floor(H*0.42-rows*s/2);
 var T0=0.3,DUR=1.3,total=cols; // reveal right to left (Arabic), column by column with a small per-row stagger
 var c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d');
 // build full logo on offscreen, then mask cells by time
 var full=document.createElement('canvas');full.width=W;full.height=H;drawWM(full.getContext('2d'),R,ox,oy,s,PAL);
 for(var x=0;x<cols;x++){for(var y=0;y<rows+2;y++){var order=(cols-1-x)/cols;var tc=T0+order*DUR+((y*7+x*3)%5)*0.03;var k=(t-tc)/0.12;if(k<=0)continue;
   var sc=k>=1?1:0.4+0.6*k;var px=ox+x*s,py=oy+y*s;var cw=s*sc,off=(s-cw)/2;X.drawImage(full,px,py,s,s,px+off,py+off,cw,cw)}}
 var done=T0+DUR+0.4;
 if(t>done&&t<done+0.12){X.fillStyle='rgba(255,255,255,'+(0.7*(1-(t-done)/0.12))+')';X.fillRect(0,0,W,H)}
 if(t>done+0.1){var a=Math.min(1,(t-done-0.1)/0.4);X.globalAlpha=a;X.fillStyle='#ffd45a';X.font='bold '+Math.round(W*0.042)+'px "Noto Kufi Arabic"';X.textAlign='center';X.direction='rtl';X.fillText('اللمة أحسن اختيار لأي قعدة',W/2,oy+(rows+5)*s);X.globalAlpha=1}
 if(t>done+0.6&&Math.floor(t*2)%2==0){X.fillStyle='#8a90c8';X.font=Math.round(W*0.035)+'px "Noto Kufi Arabic"';X.textAlign='center';X.fillText('اضغط للتخطي',W/2,H*0.9)}
}
function chime(){try{var A=new (window.AudioContext||window.webkitAudioContext)(),t0=A.currentTime+0.05;
 [[523,0],[659,0.12],[784,0.24],[1047,0.36],[784,0.52],[1047,0.64]].forEach(function(n){var o=A.createOscillator(),g=A.createGain();o.type='square';o.frequency.value=n[0];g.gain.setValueAtTime(0.0001,t0+n[1]);g.gain.exponentialRampToValueAtTime(0.12,t0+n[1]+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t0+n[1]+0.14);o.connect(g);g.connect(A.destination);o.start(t0+n[1]);o.stop(t0+n[1]+0.16)})}catch(e){}}
