// فحص التحديث: بيقرا ملف صغير على النت ويقارن رقم النسخة. لو مفيش نت أو الملف مش متاح، مفيش أي حاجة بتحصل.
var UPDATE_URL='https://raw.githubusercontent.com/peternoshy34/lamma-app/main/version.json';
var __updChecked=false;
function checkUpdate(){
 if(__updChecked)return; __updChecked=true;
 try{
  if(!window.AndroidShare||!AndroidShare.versionCode)return;
  var cur=AndroidShare.versionCode(); if(!cur)return;
  // the page runs from file:// so the browser blocks cross-origin fetches; the native side does the request
  if(!AndroidShare.checkUpdate)return;
  AndroidShare.checkUpdate(UPDATE_URL);
  var tries=0, iv=setInterval(function(){
   tries++;
   var st=0; try{st=AndroidShare.updateJsonState()}catch(e){st=3}
   if(st===2){clearInterval(iv); var d=null; try{d=JSON.parse(AndroidShare.updateJson())}catch(e){return}
    if(!d||!d.versionCode||+d.versionCode<=+cur||!d.url)return; showUpdate(d);}
   else if(st===3||tries>24){clearInterval(iv)}
  },500);
 }catch(e){}
}
function showUpdate(d){
 if(document.getElementById('updbox'))return;
 var notes=(d.notes||[]).filter(function(s){return s}).slice(0,5).map(function(s){
  return '<div style="display:flex;gap:9px;align-items:flex-start;font-size:13.5px;line-height:1.75;color:#16302e"><span style="width:8px;height:8px;background:#f2b01e;flex:none;margin-top:9px"></span><span>'+esc(String(s))+'</span></div>'}).join('');
 var o=document.createElement('div');o.id='updbox';o.className='modalbg';
 o.innerHTML='<div class="modal" style="max-width:345px">'
  +'<div style="text-align:center"><div style="font-size:20px;font-weight:800;color:#0d2b2a">فيه حاجة جديدة في اللمة</div><div style="font-size:13.5px;color:#5b7673;line-height:1.9;margin-top:8px">حدّث التطبيق وكل الجديد يبقى معاك</div></div>'
  +(notes?'<div style="display:flex;flex-direction:column;gap:6px;background:#f7f3ea;padding:12px 14px">'+notes+'</div>':'')
  +'<div id="updmsg" style="font-size:12.5px;color:#5b7673;text-align:center;line-height:1.7;min-height:14px"></div>'
  +'<button class="btn y" id="updgo">حدّث دلوقتي</button>'
  +'<button class="btn ghost" id="updlater">بعدين</button></div>';
 document.body.appendChild(o);
 var msg=o.querySelector('#updmsg'),go=o.querySelector('#updgo');
 o.querySelector('#updlater').onclick=function(){o.remove()};
 var can=true; try{can=AndroidShare.canInstall()}catch(e){}
 if(!can){
  msg.textContent='محتاج تسمح للتطبيق إنه يثبّت التحديث، من الإعدادات';
  go.textContent='افتح الإعدادات';
  go.onclick=function(){try{AndroidShare.installSettings()}catch(e){}
   msg.textContent='بعد ما تسمح، ارجع واضغط تحديث تاني';
   go.textContent='حدّث دلوقتي'; go.onclick=startDl;};
  return;
 }
 function startDl(){
  go.disabled=true; go.textContent='بنزّل…'; msg.textContent='بنزّل التحديث… 0%';
  var ok=false; try{ok=AndroidShare.downloadUpdate(d.url)}catch(e){}
  if(!ok){go.disabled=false;go.textContent='حدّث دلوقتي';msg.textContent='مش قادر أنزّل دلوقتي، جرّب بعدين';return}
  var iv=setInterval(function(){
   var st=0,pct=0; try{st=AndroidShare.updateState();pct=AndroidShare.updatePct()}catch(e){}
   if(st===1){msg.textContent='بنزّل التحديث… '+pct+'%';go.textContent='بنزّل '+pct+'%'}
   else if(st===2){clearInterval(iv);msg.textContent='خلص التنزيل · كمّل التثبيت من الشاشة اللي هتفتح';go.textContent='تمام';go.disabled=false;go.onclick=function(){o.remove()}}
   else if(st===3){clearInterval(iv);go.disabled=false;go.textContent='جرّب تاني';msg.textContent='التنزيل فشل · التطبيق زي ما هو، جرّب بعدين';go.onclick=startDl}
  },400);
 }
 go.onclick=startDl;
}
