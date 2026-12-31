'use strict';
// acct/infr/me.js: the personal area's state: who is signed in, and what each listener has heard (host/acct/me.mjs).
// Listening does not need it, except for the kabbalah lessons (acct/view/kab-view.js). Signed out, nothing is kept. Where the server has no /api/me, the area stays hidden.
var ME={on:false,email:null,items:{},kab:false,kabPage:null}, meDirty={}, meLast=0, meTimer=0, meOff=0, meAt=null, meP=0;
function meCall(path,body,keep){
  return fetch("api/me"+path, body? {method:"POST",headers:{"content-type":"application/json","x-bh-me":"1"},body:JSON.stringify(body),keepalive:!!keep} : {cache:"no-store"})
    .then(function(r){ return r.json().then(function(j){ j.status=r.status; if(j.now) meOff=j.now-Date.now(); return j; }); }); }
var ME_NET={ok:false,message:"אין תקשורת כרגע. נסו שוב."};
/* from an answer of the server; what was not sent yet stays as it is here */
function meItems(items){ var o=items||{}; Object.keys(meDirty).forEach(function(k){ o[k]=ME.items[k]; }); ME.items=o; }
function meSigned(a){ var k=ME.kab; meDirty={}; ME.on=true; ME.email=a.email||null; ME.items=a.items||{}; ME.kab=!!a.kab; ME.kabPage=a.kabPage||null; if(ME.kab) kabFill(); else kabEmpty(); if(k&&!ME.kab&&isKab(byId[cur.sid])) audio.pause(); meDraw(); if(k!==ME.kab||document.body.dataset.sec==="kabbalah"&&!main.contains(document.activeElement)) kabTurn(); }
function meIt(id){ return ME.email&&Object.prototype.hasOwnProperty.call(ME.items,id)? ME.items[id] : null; }
function meHeard(id){ var i=meIt(id); return !!(i&&i.h); }
/* how much of a shiur is behind the listener, 0 to 1 */
function mePart(id){ var d=(byId[id]||{}).dur||0; return meHeard(id)?1:d?Math.min(.99,meResume(id)/d):0; }
/* where to go on from: only in the middle of a shiur that was not heard to its end */
function meResume(id){ var i=meIt(id); return i&&!i.h&&i.t>=20? i.t : 0; }
/* u is the server's time, so a device whose clock is wrong does not lose to another. p: how many seconds were really listened to */
function meSet(id,t,h,p){ if(!ME.email) return; ME.items[id]={t:Math.floor(t),h:h?1:0,p:Math.floor(p||0),u:Date.now()+meOff}; meDirty[id]=1; }
/* answers when it is done, so signing out can wait for it */
function meSend(keep){ clearTimeout(meTimer); meTimer=0;
  var ids=Object.keys(meDirty).slice(0,200), o={}; if(!ME.email||!ids.length) return Promise.resolve();
  ids.forEach(function(k){ o[k]=ME.items[k]; delete meDirty[k]; });
  var back=function(){ ids.forEach(function(k){ meDirty[k]=1; }); if(!meTimer) meTimer=setTimeout(meSend,30000); };
  return meCall("/progress",{items:o},keep).then(function(a){ if(a.ok) meItems(a.items); else if(a.status===401) meSigned({}); else back(); },back); }
/* the button: heard / not heard */
function meToggle(id){ var i=meIt(id), h=!(i&&i.h), d=(byId[id]||{}).dur||0, end=!h&&i&&d&&i.t>=Math.max(d*.95,d-60); meSet(id,i&&!end?i.t:0,h,i&&!end?i.p:0); meSend(); meDraw(); }
/* a whole shiur is followed; a clip opened from a subject or a search is not, it says nothing about the shiur.
   Heard = its end was reached and at least half of it was listened to: a jump to the end does not count */
function meTick(now,quiet){
  if(!ME.email||!cur.sid||!isWhole(cur.sid)||cur.at!=null||!byId[cur.sid]) return;
  var id=cur.sid, i=meIt(id), t=audio.currentTime, d=audio.duration||byId[id].dur||0, was=meHeard(id); if(!(t>=20)) return;
  var p=Math.min(86400,(i&&i.p||0)+meP), h=was||(d>0&&t>=Math.max(d*.95,d-60)&&p>=d*.5), n=Date.now();
  if(!now&&h===was&&n-meLast<15000) return;
  if(now&&i&&h===was&&Math.floor(t)===i.t) return;
  meLast=n; meP=0; meSet(id,t,h,p); meSend(document.hidden); if(!quiet){ if(h!==was||now) meDraw(); else meMarks(); } }
/* before another shiur takes its place in the player */
function meKeep(){ meTick(true,true); meP=0; meAt=null; }
audio.addEventListener("timeupdate",function(){ var t=audio.currentTime, x=t-meAt; if(meAt!=null&&x>0&&x<6) meP+=x; meAt=t; });
audio.addEventListener("timeupdate",function(){ meTick(false); });
audio.addEventListener("pause",function(){ meTick(true); });
/* leaving the page sends what is left; coming back brings what was heard on another device meanwhile */
document.addEventListener("visibilitychange",function(){ if(document.hidden){ meTick(true,true); return meSend(true); } if(ME.email) mePull(); });
function mePull(){ meCall("").then(function(a){ if(!a.ok) return; if(a.email!==ME.email||!!a.kab!==ME.kab) return meSigned(a); var was=JSON.stringify(ME.items); meItems(a.items); if(JSON.stringify(ME.items)!==was) meDraw(); },function(){}); }
window.addEventListener("hashchange",function(){ if(ME.email&&/^#\/(me|kabbalah(\?|$))/.test(location.hash)) mePull(); });
function meStart(){ meCall("").then(function(a){ if(a.ok) meSigned(a); },function(){}); }
