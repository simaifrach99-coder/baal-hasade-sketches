'use strict';
// shrd/view/shell.js: the frame around every page: header (shrinks on scroll, search row, phone menu), stop-motion button
var topEl=$("#top"), menuD=$("#menu"), searchBtn=$("#searchBtn");
function searchOpen(on,focus){ topEl.classList.toggle("find",on); searchBtn.setAttribute("aria-expanded",on?"true":"false"); if(on&&focus) $("#q").focus(); }
/* a page with its own search field gets the focus there, instead of a second field under the menu */
searchBtn.onclick=function(){ var hq=$("#hq"); if(hq){ hq.scrollIntoView({block:"center"}); hq.focus({preventScroll:true}); return; } searchOpen(!topEl.classList.contains("find"),true); };
$("#menuBtn").onclick=function(){ menuD.showModal(); };
$("#menuX").onclick=function(){ menuD.close(); };
menuD.addEventListener("click",function(e){ if(e.target.closest("a")) menuD.close(); });
/* the skip link moves to the content of this page; the address stays, or the router would take #main for a page */
$(".skip").onclick=function(e){ e.preventDefault(); main.focus(); main.scrollIntoView(); };
/* called by the router on every page change */
function shellRoute(sec){ searchOpen(false,false); }
function onScroll(){ topEl.classList.toggle("small",window.scrollY>40); }
window.addEventListener("scroll",onScroll,{passive:true}); onScroll();
/* the donation address is edited in the admin (links.donation); turned off there, its buttons disappear */
loadData(function(){ var d=donation(); document.querySelectorAll("[data-donate]").forEach(function(a){ if(d) a.href=d.url; else a.hidden=true; }); });
/* on a computer without a mail program a mailto: link does nothing, so there it opens a ready message in Gmail, in a new tab.
   A phone has a mail app, and keeps the plain link */
function gmailHref(m){ var i=m.indexOf("?"), q=new URLSearchParams(i<0?"":m.slice(i+1).replace(/\+/g,"%2B")), to=decodeURIComponent(m.slice(7,i<0?undefined:i));
  return "https://mail.google.com/mail/?view=cm&fs=1&to="+encodeURIComponent(to)+(q.get("subject")?"&su="+encodeURIComponent(q.get("subject")):"")+(q.get("body")?"&body="+encodeURIComponent(q.get("body")):""); }
document.addEventListener("click",function(e){ var a=e.target.closest&&e.target.closest('a[href^="mailto:"]');
  if(!a||!matchMedia("(hover:hover) and (pointer:fine)").matches) return; e.preventDefault(); window.open(gmailHref(a.getAttribute("href")),"_blank","noopener"); });
/* a short line that a screen reader says aloud, and nobody sees */
var sayBox=document.createElement("p"), sayT; sayBox.className="sr"; sayBox.setAttribute("role","status"); document.body.appendChild(sayBox);
function say(m){ clearTimeout(sayT); sayBox.textContent=""; sayT=setTimeout(function(){ sayBox.textContent=m; },60); }
/* an address that leads nowhere: what was not found, and one way on */
function missView(kind,t,why,href,go){ main.innerHTML=phead(kind)+'<div class="miss"><h1>'+esc(t)+'</h1><p class="lead">'+esc(why)+'</p><a class="zb" href="'+href+'">'+esc(go)+'</a></div></div>'; document.title=t+" · הרב נתנאל כהן"; }
/* one button stops every slow motion on the site, and the choice is remembered */
var stillBtn=$("#stillBtn");
function setStill(on){ document.documentElement.classList.toggle("still",on); var t=on?"הפעלת התנועה":"עצירת התנועה"; stillBtn.setAttribute("aria-label",t); stillBtn.title=t; try{ localStorage.setItem("still",on?"1":""); }catch(e){} }
stillBtn.onclick=function(){ setStill(!document.documentElement.classList.contains("still")); };
try{ if(localStorage.getItem("still")) setStill(true); }catch(e){}
/* the hero's layers follow the mouse a little */
(function(){
  if(matchMedia("(prefers-reduced-motion:reduce)").matches||!matchMedia("(hover:hover)").matches) return;
  var H=document.documentElement, x=0, a=0, on=false;
  function f(){ a+=(x-a)*.05; H.style.setProperty("--mx",a.toFixed(4)); if(Math.abs(x-a)>.002) requestAnimationFrame(f); else on=false; }
  window.addEventListener("pointermove",function(e){ if(!document.body.classList.contains("is-home")||H.classList.contains("still")) return; x=e.clientX/innerWidth*2-1; if(!on){ on=true; requestAnimationFrame(f); } },{passive:true});
})();
