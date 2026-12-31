'use strict';
// acct/infr/me-demo.js: a demonstration of the personal area for a copy of the site that has no server (the client's preview link).
// NOT part of the real site: index.html does not load it. In the copy it goes right after me-view.js.
// No sign-in, no account, nothing is sent: the progress is kept in this browser only, and it starts with an example.
// It opens on the sign-up form, as the site will, with a button that skips it.
var MD_KEY="bh-me-demo2", MD_MAIL="demo", mdMem=null;
function mdSample(){ var o={}, n=Date.now(), S=C.series.map(function(x){ return C.shiurim.filter(function(s){return s.series===x.name}).sort(function(a,b){return a.order-b.order}); }).filter(function(L){return L.length>2});
  var put=function(s,part,h,ago){ if(s) o[s.id]={t:h?0:Math.floor(s.dur*part),h:h,p:Math.floor(s.dur*(h?1:part)),u:n-ago*3600000}; };
  if(S[0]){ put(S[0][0],1,1,72); put(S[0][1],1,1,48); put(S[0][2],.35,0,2); }
  if(S[1]){ put(S[1][0],1,1,96); put(S[1][1],.6,0,24); }
  return {on:false,items:o,kab:false}; }
function mdGet(){ if(mdMem) return mdMem; try{ mdMem=JSON.parse(localStorage.getItem(MD_KEY)); }catch(e){} if(!mdMem||!mdMem.items) mdMem=mdSample(); return mdMem; }
function mdPut(){ try{ localStorage.setItem(MD_KEY,JSON.stringify(mdMem)); }catch(e){} }
meCall=function(path,body){ var d=mdGet();
  if(path==="/progress") Object.keys(body.items).forEach(function(k){ d.items[k]=body.items[k]; });
  if(path==="/logout"||path==="/logout-all") d.on=false; if(path==="/login") d.on=true; if(path==="/reset"){ mdMem=d=mdSample(); d.on=true; }
  // the kabbalah lessons: the mail and its link are only shown here, nothing is sent
  if(path==="/kab/look") return Promise.resolve({ok:true,status:200,email:"הדגמה"});
  if(path==="/kab/confirm"){ d.kab=true; d.on=true; }
  if(path) mdPut();
  if(path==="/kab/send") return Promise.resolve({ok:true,status:200,sent:true});
  return Promise.resolve({ok:true,status:200,now:Date.now(),email:d.on?MD_MAIL:null,kab:!!(d.on&&d.kab),kabPage:null,items:d.on?JSON.parse(JSON.stringify(d.items)):{}}); };
var mdPage=mePage;
mePage=function(){ mdPage();
  var l=main.querySelector(".me-ml"); if(l){ l.removeAttribute("dir"); l.className="me-demo"; l.innerHTML='<b>הדגמה.</b> כך ייראה האזור האישי אחרי התחברות. ההתקדמות כאן היא לדוגמה, ונשמרת רק בדפדפן הזה.'; }
  var a=main.querySelector(".me-ac"); if(a){ a.querySelector("details").remove(); a.querySelector("h2").textContent="ההדגמה"; $("#meX").insertAdjacentHTML("afterend",' <button type="button" class="btn ghost" id="mdR">להתחיל את ההדגמה מחדש</button>');
    $("#mdR").onclick=function(){ audio.pause(); meCall("/reset").then(function(r){ meSigned(r); window.scrollTo(0,0); }); }; }
  var j=main.querySelector('[data-jump="meS4"]'); if(j) j.textContent="ההדגמה"; };
/* signed out: the real form, locked, so nobody types a password here, and a button that skips it */
meBind=function(){ $("#meFw").innerHTML=meForm(); var f=$("#meF"), b=f.querySelector("[type=submit]"), h=f.querySelector(".me-h:last-child");
  f.querySelectorAll("input,#meS").forEach(function(x){ x.disabled=true; }); f.onsubmit=function(e){ e.preventDefault(); };
  f.querySelectorAll("[data-m]").forEach(function(x){ x.onclick=function(){ meMode=x.dataset.m; meBind(); $('#meF [data-m="'+meMode+'"]').focus(); }; });
  b.type="button"; b.id="mdIn"; b.textContent=meMode==="signup"?"דילוג על ההרשמה":"דילוג על הכניסה"; h.innerHTML="<b>הדגמה.</b> אין צורך למלא פרטים, אפשר לדלג ולהיכנס.";
  b.onclick=function(){ meCall("/login",{}).then(function(r){ if(document.body.dataset.sec==="kabbalah"){ document.activeElement.blur(); meSigned(r); if(!ME.kab){ kabView(); kabSend(); } window.scrollTo(0,0); return; } meSigned(r); window.scrollTo(0,0); main.focus({preventScroll:true}); }); }; };
/* the entrance to the kabbalah lessons, step by step: the link of the mail is a button here, and it can be started over */
var mdKab=kabView;
kabView=function(tok){ mdKab(tok); if(tok) return; var e=main.querySelector(".kb-e"), s=$("#kbSend");
  if(e&&s){ e.removeAttribute("dir"); e.innerHTML='<b>הדגמה.</b> לא נשלח מייל. באתר עצמו הקישור יגיע לתיבת המייל.'; var a=document.createElement("a"); a.className="zb"; a.href="#/kabbalah/demo"; a.textContent="המשך לקישור שבמייל"; s.replaceWith(a); }
  if(ME.kab){ var g=main.querySelector(".kb-ok"); if(g){ g.insertAdjacentHTML("beforeend",'<p class="me-h"><b>הדגמה.</b> הקלטות שיעורי הקבלה לא הועלו לקישור הזה. באתר עצמו אפשר לשמוע אותן.</p><button type="button" class="zb o" id="mdK">לנעול ולהתחיל מחדש</button>');
    $("#mdK").onclick=function(){ audio.pause(); mdGet().kab=false; mdMem.on=false; mdPut(); kabMsg=""; meCall("").then(function(r){ meSigned(r); kabView(); window.scrollTo(0,0); }); }; } } };
/* the kabbalah series are only a list here: the recordings and the transcripts are not in this copy (tool/pub-copy.mjs) */
function mdNo(s){ return !!s&&!s.src; }
C.shiurim.forEach(function(s){ if(mdNo(s)) window.TX[s.id]=[]; });
var mdMarks=kabMarks; kabMarks=function(){ mdMarks(); main.querySelectorAll('a[href^="?dl="]').forEach(function(a){ a.hidden=true; a.classList.add("lk-off"); }); };
var mdPlay=playShiur; playShiur=function(sid,t){ if(mdNo(byId[sid])&&!kabShut(byId[sid])){ location.hash="#/shiur/"+sid; return; } mdPlay(sid,t); };
var mdShiur=shiurView; shiurView=function(sid,tab,t0){ mdShiur(sid,tab,t0); if(!mdNo(byId[sid])||kabShut(byId[sid])) return;
  main.querySelectorAll(".actions,.sh-dl,.sh-dl+div,.tabs").forEach(function(e){ e.remove(); }); $("#tabBody").innerHTML='<div class="empty"><b>הדגמה.</b> ההקלטה והתמלול של השיעור הזה לא הועלו לקישור. באתר עצמו הם נמצאים כאן.</div>'; };
