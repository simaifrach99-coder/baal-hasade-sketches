'use strict';
// shrd/appl/router.js: one layer of the public site (see code/readme.md)
var qi=$("#q"), qt;
$("#searchForm").onsubmit=function(e){e.preventDefault(); var v=qi.value.trim(); if(v){ location.hash="#/search/"+enc(v); qi.blur(); }};
qi.addEventListener("input",function(){ clearTimeout(qt); qt=setTimeout(function(){ var v=qi.value.trim(); if(v.length>=2){ history.replaceState(null,"","#/search/"+enc(v)); route(); } },400); });
/* ---------- router ---------- */
function route(){
  if(location.hash==="#main"&&main.firstChild) return;   // the skip link's address is not a page
  var raw=location.hash.replace(/^#\/?/,"").split("?")[0], h; try{ h=decodeURIComponent(raw); }catch(e){ h=raw; }
  var p=h.split("/"), sec=p[0]||"home";
  if(p[0]==="theme") themeView(p.slice(1).join("/"));
  else if(p[0]==="series") seriesView(p.slice(1).join("/"));
  else if(p[0]==="shiur") shiurView(p[1], p[2], p[3]!=null? +p[3] : null);
  else if(p[0]==="search"){ var q=p.slice(1).join("/"); var on=document.activeElement, typing=on===qi||on.id==="hq", txt=typing?on.value:q, at=typing?on.selectionStart:0;
    searchView(q); qi.value=q; if(typing){ var hq=$("#hq"); hq.value=txt; hq.focus({preventScroll:true}); hq.setSelectionRange(at,at); } }
  else if(p[0]==="shiurim") shiurimView();
  else if(p[0]==="books") booksView();
  else if(p[0]==="book") bookView(p.slice(1).join("/"));
  else if(p[0]==="buy") buyView();
  else if(p[0]==="events") eventsView();
  else if(p[0]==="join"){ sec="events"; eventsView(true); }
  else if(p[0]==="me") meView();
  else if(p[0]==="song") songView();
  else if(p[0]==="kabbalah") kabView(p[1]);
  else if(p[0]==="about") aboutView();
  else if(p[0]==="haskamot") hskList();
  else if(p[0]==="haskama") hskView(p[1]);
  else if(p[0]==="accessibility") lawView("accessibility");
  else if(p[0]==="privacy") lawView("privacy");
  else if(p[0]&&p[0]!=="home"&&/^#\//.test(location.hash)){ sec="miss"; missView("","העמוד לא נמצא","ייתכן שהקישור שגוי או שהעמוד הוסר.","#/","לדף הבית"); }
  else { sec="home"; home(); }
  if(p[0]!=="search" && document.activeElement!==qi) qi.value="";
  var navSec={theme:"shiurim",series:"shiurim",shiur:"shiurim",shiurim:"shiurim",kabbalah:"shiurim",books:"books",book:"books",buy:"books",events:"events",me:"me",about:"about",haskamot:"haskamot",haskama:"haskamot"}[sec]||"";
  document.body.classList.toggle("is-home",sec==="home"); document.body.dataset.sec=sec; shellRoute(sec);
  document.querySelectorAll("[data-nav]").forEach(function(a){ if(a.dataset.nav===navSec) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); });
  var titles={shiurim:"שיעורים",books:"ספרי הרב",buy:"היכן לרכוש את ספרי הרב",events:"שיעורים ואירועים קרובים",join:"הצטרפות ועדכונים",me:"האזור האישי",kabbalah:"שיעורי הקבלה",song:"השיר בעל השדה",search:"חיפוש",about:"אודות",haskamot:"הסכמות",accessibility:"נגישות",privacy:"פרטיות"};
  var t2=titles[sec]; if(sec==="shiur"&&byId[p[1]]) t2=byId[p[1]].title; else if(sec==="theme"||sec==="series"||sec==="book") t2=p.slice(1).join("/");
  if(sec==="haskama"){ var hk=HSK.filter(function(x){return x.id===p[1]})[0]; t2=hk? "הסכמת "+hk.n.replace(/"/g,"״") : ""; }
  var ms=main.querySelector(".miss h1"); if(ms) t2=ms.textContent;
  document.title=(t2? t2+" · " : "")+"הרב נתנאל כהן"+(sec==="home"?" · שיעורים, ספרים ועדכונים":"");
  meMarks();
  if(p[0]!=="search") window.scrollTo(0,0);
}
window.addEventListener("hashchange",route);
route();
meStart();
footStay();
