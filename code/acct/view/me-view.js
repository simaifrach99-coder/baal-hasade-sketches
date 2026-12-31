'use strict';
// acct/view/me-view.js: the personal area's page (#/me), and its marks on the shiurim everywhere in the site
var ME_V='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>', meMode="signup";
function meBarHtml(n,of,label){ return '<div class="me-bar" role="progressbar" aria-label="'+esc(label)+'" aria-valuemin="0" aria-valuemax="'+of+'" aria-valuenow="'+Math.round(n*10)/10+'"><i style="width:'+(of? n/of*100 : 0)+'%"></i></div>'; }
/* the mark of one shiur in a list */
function meMark(id){ var t=meResume(id); return meHeard(id)? '<span class="me-m ok">'+ME_V+'שמעתי</span>' : t? '<span class="me-m"><span>עצרתם ב-<b dir="ltr">'+fmt(t)+'</b></span></span>' : ''; }
function meMarks(){ meMarks0(); kabMarks(); playFace(); }
function meMarks0(){
  document.querySelectorAll("[data-me]").forEach(function(a){ a.hidden=!ME.on; });
  main.querySelectorAll(".me-m").forEach(function(e){ e.remove(); });
  if(ME.email) main.querySelectorAll("li [data-shiur]").forEach(function(b){ var m=meMark(b.dataset.shiur), w=b.closest("li").querySelector(".t,.ls>div"); if(m&&w) w.insertAdjacentHTML("beforeend",m); });
  var nw=main.querySelector(".me-now .ear"), nt=nw&&main.querySelector(".me-now b [dir]"); if(nt&&meResume(nw.dataset.shiur)) nt.textContent=fmt(meResume(nw.dataset.shiur));
  var x=$("#meBar"); if(!x) return; var id=x.dataset.sid, t=meResume(id), h=meHeard(id); x.hidden=!ME.email; if(!ME.email) return;
  var had=x.contains(document.activeElement)&&document.activeElement.id;
  x.innerHTML='<button type="button" class="btn ghost me-fin" id="meHd" aria-pressed="'+h+'"><i>'+ME_V+'</i>סיימתי את השיעור</button>';
  $("#meHd").onclick=function(){ meToggle(id); };
  if(had&&$("#"+had)) $("#"+had).focus(); }
/* after a change: the marks, and the page itself when it is the one open */
function meDraw(){
  if(document.body.dataset.sec==="me"){ var a=document.activeElement, b=main.contains(a)?a:null; if(b&&b.tagName==="INPUT"&&ME.email&&$("#meX")) return; // in the middle of typing
    var y=window.pageYOffset, id=b&&b.dataset.shiur, n; meView(); if(id&&(n=main.querySelector('[data-shiur="'+id+'"]'))) n.focus({preventScroll:true}); window.scrollTo({top:y,behavior:"instant"}); }
  meMarks(); }

function meForm(){ var up=meMode==="signup";
  return '<form class="card me-f" id="meF" novalidate><div class="me-sw" role="group" aria-label="הרשמה או כניסה"><button type="button" data-m="signup" aria-pressed="'+up+'">הרשמה</button><button type="button" data-m="login" aria-pressed="'+!up+'">כניסה</button></div>'+
    '<label for="meE">כתובת מייל</label><input id="meE" type="email" dir="ltr" autocomplete="'+(up?'email':'username')+'" inputmode="email" required>'+
    '<label for="meP">סיסמה</label><div class="me-p"><input id="meP" type="password" dir="ltr" autocomplete="'+(up?'new':'current')+'-password" required'+(up?' aria-describedby="mePh"':'')+'><button type="button" id="meS" aria-pressed="false">הצגה</button></div>'+
    (up?'<p class="me-h" id="mePh">8 תווים לפחות.</p>':'<p class="me-h"><span class="wait">שחזור סיסמה יתווסף לפני העלייה לאוויר</span></p>')+
    '<p class="me-e" id="meErr" role="alert"></p><button class="zb" type="submit">'+(up?'הרשמה':'כניסה')+'</button>'+
    '<p class="me-h">המייל והסיסמה משמשים לכניסה לאזור האישי. נשמר בו גם אילו שיעורים שמעתם ואיפה עצרתם. <a href="#/privacy">פרטיות</a></p></form>'; }
function meOut(){
  main.innerHTML=phead("")+crumbs("האזור האישי")+'<h1>האזור האישי</h1><p class="lead">רוצים ללמוד לפי הסדר? התחברו לאזור האישי.</p></div>'+
    '<div class="me-in"><div class="me-door"><div class="me-box"><div class="me-w"><h2>מה יש באזור האישי</h2><ul><li>'+hzIcon("listen")+'<span>סימון של השיעורים שכבר שמעתם</span></li><li>'+hzIcon("clock")+'<span>המשך מהמקום שבו עצרתם, גם במכשיר אחר</span></li><li>'+hzIcon("shiurim")+'<span>השיעור הבא בכל סדרה</span></li></ul><p class="me-fr">שיעורי הקבלה פתוחים לנרשמים בלבד. את שאר השיעורים אפשר לשמוע גם בלי להתחבר.</p></div><div id="meFw"></div></div></div></div>';
  meBind("",""); }
function meBind(e,p){ $("#meFw").innerHTML=meForm(); var f=$("#meF"), E=$("#meE"), P=$("#meP"), S=$("#meS"), er=$("#meErr"), bt=f.querySelector("[type=submit]"); E.value=e; P.value=p;
  f.querySelectorAll("[data-m]").forEach(function(b){ b.onclick=function(){ meMode=b.dataset.m; meBind(E.value,P.value); $('#meF [data-m="'+meMode+'"]').focus(); }; });
  S.onclick=function(){ var on=P.type==="password"; P.type=on?"text":"password"; S.textContent=on?"הסתרה":"הצגה"; S.setAttribute("aria-pressed",on); };
  f.onsubmit=function(ev){ ev.preventDefault(); if(bt.disabled) return; er.textContent=""; meBad(null); bt.disabled=true;
    meCall("/"+meMode,{email:E.value,password:P.value}).catch(function(){ return ME_NET; }).then(function(a){
      if(a.ok){ if(document.body.dataset.sec==="kabbalah"){ document.activeElement.blur(); var up=meMode==="signup"; meSigned(a); if(!ME.kab){ kabView(); if(up) kabSend(); } window.scrollTo(0,0); return; } meSigned(a); window.scrollTo(0,0); main.focus({preventScroll:true}); return; }
      bt.disabled=false; er.textContent=a.message||ME_NET.message; if(a.status===409){ meMode="login"; meBind(E.value,P.value); $("#meErr").textContent=a.message; $("#meP").focus(); return; }
      // 400: something in the form is not right (the address first, as the server checks it); 401: the two do not match, and mostly it is the password
      if(a.status===400||a.status===401) meBad(a.status===400&&!/^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/.test(E.value.trim())?E:P); else bt.focus(); }); }; }
/* the field to correct: a red frame, the message tied to it, and the cursor in it, until something is typed */
function meBad(x){ ["#meE","#meP"].forEach(function(i){ var f=$(i), d=f.dataset.d; if(d==null) d=f.dataset.d=f.getAttribute("aria-describedby")||""; f.removeAttribute("aria-invalid"); if(d) f.setAttribute("aria-describedby",d); else f.removeAttribute("aria-describedby"); });
  if(!x) return; x.setAttribute("aria-invalid","true"); x.setAttribute("aria-describedby",("meErr "+x.dataset.d).trim()); x.focus(); x.oninput=function(){ x.oninput=null; meBad(null); }; }

var meAll={hd:false};
function meMore(k,n,all){ return '<div class="me-mr"><button type="button" class="zb o" data-more="'+k+'" aria-expanded="'+meAll[k]+'">'+(meAll[k]?'הצגת פחות':all+' ('+n+')')+'</button></div>'; }
function mePage(){
  var all=C.shiurim, sum=function(L){ return L.reduce(function(a,s){return a+mePart(s.id)},0); }, heard=all.filter(function(s){return meHeard(s.id)}), byU=function(a,b){return ME.items[b.id].u-ME.items[a.id].u}, mid=all.filter(function(s){return meResume(s.id)}).sort(byU).slice(0,5), now=mid[0];
  var h=phead("lessons")+crumbs("האזור האישי")+'<h1>האזור האישי</h1><p class="lead me-ml" dir="ltr">'+esc(ME.email)+'</p>'+
    '<p class="me-lk">'+(heard.length?'<button type="button" data-jump="meS3">מה כבר שמעתי</button>':'')+'<button type="button" data-jump="meS4">החשבון שלי</button></p>'+shiurimStats()+'</div>';
  // the first row: go on with one tap, and how far you are
  h+='<div class="me-top"><section class="me-now lea0"><h2>'+(now?'להמשיך מהמקום שעצרתם':'השיעורים שתשמעו יסומנו כאן מעצמם.')+'</h2>'+
    (now?'<p class="me-nt"><a href="#/shiur/'+now.id+'">'+esc(now.title)+'</a></p>'+hzWave(now.title)+'<div class="serc-b"><button type="button" class="ear" data-shiur="'+now.id+'" aria-label="להמשיך את '+esc(now.title)+'">'+HZ_PLAY+'</button><span><b>עצרתם ב-<span dir="ltr">'+fmt(meResume(now.id))+'</span></b> '+shiurIn(now)+'\u00a0· '+mins(now.dur)+'</span><button type="button" class="btn me-fin" data-fin="'+now.id+'"><i>'+ME_V+'</i>סיימתי את השיעור</button></div>'
      :hzWave("בעל השדה")+'<a class="zb o" href="#/shiurim">לשיעורים</a>')+'</section>'+
    '<section class="card me-sum"><p><b>'+heard.length+'</b> מתוך '+all.length+' שיעורים שמעתם עד היום</p>'+meBarHtml(sum(all),all.length,"השיעורים ששמעתם")+'</section></div>';
  if(mid.length>1) h+='<ul class="lcs me-md">'+mid.slice(1).map(function(s){return shiurCard(s)}).join("")+'</ul>';
  h+=shiurimBody(true); // the same series, newest, phone line and topics as the lessons page
  if(heard.length){ heard.sort(byU); h+='<h2 class="sec" id="meS3" tabindex="-1">מה כבר שמעתי</h2><ul class="slist">'+heard.slice(0,meAll.hd?heard.length:4).map(function(s){return shiurRow(s,{short:1})}).join("")+'</ul>'+(heard.length>4?meMore("hd",heard.length,"לכל מה ששמעתי"):''); }
  h+='<section class="me-ac"><h2 class="sec" id="meS4" tabindex="-1">החשבון שלי</h2><div class="me-xs"><button type="button" class="btn ghost" id="meX">יציאה מהחשבון</button><button type="button" class="btn ghost" id="meXa">יציאה מכל המכשירים</button></div><p class="me-e" id="meXe" role="alert"></p><details><summary>מחיקת החשבון</summary><form id="meD"><p>המייל, הסיסמה והסימונים יימחקו לתמיד.</p><label for="meDp">הסיסמה שלכם, לאישור</label><input id="meDp" type="password" dir="ltr" autocomplete="current-password" required><p class="me-e" id="meDe" role="alert"></p><button class="btn ghost" type="submit">מחיקה לתמיד</button></form></details></section>';
  WASH.cards(); WASH.covers(); main.innerHTML=h; shiurimBind(); prayStart();
  main.querySelectorAll("[data-fin]").forEach(function(b){ b.onclick=function(){ meToggle(b.dataset.fin); }; });
  main.querySelectorAll("[data-more]").forEach(function(b){ b.onclick=function(){ var k=b.dataset.more, y=window.pageYOffset; meAll[k]=!meAll[k]; mePage(); meMarks(); window.scrollTo(0,y); var n=$('[data-more="'+k+'"]'); if(!meAll[k]) jumpTo("meS3"); else if(n) n.focus({preventScroll:true}); }; });
  // what was heard is sent first: after the sign-out the server takes nothing more from this device
  [["#meX","/logout"],["#meXa","/logout-all"]].forEach(function(x){ $(x[0]).onclick=function(){ var e=$("#meXe"); e.textContent=""; meSend().then(function(){ return ME.email? meCall(x[1],{}) : {ok:true}; }).catch(function(){ return ME_NET; }).then(function(a){ if(a.ok||a.status===401){ meMode="login"; meSigned({}); window.scrollTo(0,0); } else e.textContent=a.message||ME_NET.message; }); }; });
  $("#meD").onsubmit=function(e){ e.preventDefault(); meCall("/delete",{password:$("#meDp").value}).catch(function(){ return ME_NET; }).then(function(a){ if(a.ok){ meMode="signup"; meSigned({}); window.scrollTo(0,0); } else $("#meDe").textContent=a.message||ME_NET.message; }); }; }
function meView(){ if(!ME.on){ main.innerHTML=phead("")+crumbs("האזור האישי")+'<h1>האזור האישי</h1></div>'; return; } if(ME.email) mePage(); else meOut(); }
