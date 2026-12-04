function mk(W,H,rects,holes){var R=[];for(var y=0;y<H;y++){R[y]=[];for(var x=0;x<W;x++)R[y][x]=0}
 rects.forEach(function(r){for(var y=r[1];y<=r[3];y++)for(var x=r[0];x<=r[2];x++)R[y][x]=1});
 holes.forEach(function(r){for(var y=r[1];y<=r[3];y++)for(var x=r[0];x<=r[2];x++)R[y][x]=0});return R}
var R0=mk(40,15,[[34,0,36,13],[28,0,30,13],[22,0,24,13],[8,11,30,13],[14,6,20,10],[1,6,8,10],[1,11,8,13],[1,0,2,1],[7,0,8,1]],[[16,7,17,8],[4,8,5,9]]);
var WM=[];for(var y=0;y<R0.length+2;y++){WM[y]=[];for(var x=0;x<R0[0].length+2;x++)WM[y][x]=(R0[y-1]&&R0[y-1][x-1])||0}
var PAL=['#1d2142','#ffd45a','#e0522d'];
function drawWM(X,R,ox,oy,s,pal){var H=R.length,W=R[0].length;function f(y,x){return R[y]&&R[y][x]?1:0}
 for(var y=0;y<H+2;y++)for(var x=0;x<W;x++){var near=0;for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++)if(f(y+dy,x+dx))near=1;
  if(near||f(y-2,x)||f(y-1,x-1)||f(y-1,x+1)){X.fillStyle=pal[0];X.fillRect(ox+x*s,oy+y*s,s,s)}}
 for(var y=0;y<H;y++)for(var x=0;x<W;x++)if(f(y,x)){var sh=(!f(y+1,x)||!f(y+2,x))?1:0;X.fillStyle=sh?pal[2]:pal[1];X.fillRect(ox+x*s,oy+y*s,s,s)}}
function wmURL(h){var s=Math.max(2,Math.round(h/(WM.length+2)));var c=document.createElement('canvas');c.width=WM[0].length*s;c.height=(WM.length+2)*s;drawWM(c.getContext('2d'),WM,0,0,s,PAL);return c.toDataURL()}
var SPYP=['....HHHHHH....','...HHHHHHHH...','...HHHHHHHH...','...RRRRRRRR...','HHHHHHHHHHHHHH','..SSSSSSSSSS..','..SGGGSSGGGS..','..SGWGGGGWGS..','..SSGGSSGGSS..','..SSSSSSSSSS..','...SSSMMSSS...','....SSSSSS....','..KKKWWWWKKK..','.KKKKKTTKKKKK.','KKKKKKTTKKKKKK','KKKKKKKKKKKKKK'];
var SC={H:'#3a2d5c',R:'#f2b01e',S:'#ffd9b0',G:'#1d2142',W:'#fff',K:'#1d2142',T:'#ff5d73',M:'#c0603a'};
function drawSpy(X,ox,oy,s){var H=SPYP.length,W=SPYP[0].length;function f(y,x){return SPYP[y]&&SPYP[y][x]&&SPYP[y][x]!='.'?1:0}
 for(var y=-1;y<=H;y++)for(var x=-1;x<=W;x++){var near=0;for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++)if(f(y+dy,x+dx))near=1;if(near&&!f(y,x)){X.fillStyle='#fff';X.fillRect(ox+(x+1)*s,oy+(y+1)*s,s,s)}}
 for(var y=0;y<H;y++)for(var x=0;x<W;x++)if(f(y,x)){X.fillStyle=SC[SPYP[y][x]];X.fillRect(ox+(x+1)*s,oy+(y+1)*s,s,s)}}
function spyURL(sz){var s=Math.floor(sz/18);var c=document.createElement('canvas');c.width=c.height=18*s;drawSpy(c.getContext('2d'),0,0,s);return c.toDataURL()}
function pimg(u,st){return '<img src="'+u+'" style="image-rendering:pixelated;'+(st||'')+'">'}
