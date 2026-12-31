'use strict';
// lesn/infr/player.js: one layer of the public site (see code/readme.md)
var audio=$("#audio"), player=$("#player"), seek=$("#pSeek"), segbar=$("#pSegbar");
/* at: the second to go to once the recording answers. clip: a clip opened outside its shiur's own page, it says nothing about the shiur */
var cur={sid:null, seg:null, queue:null, qi:0, at:null, clip:false};
var ICON_PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
var speeds=[1,1.25,1.5,2], spi=0;
try{ spi=Math.max(0,speeds.indexOf(+localStorage.getItem("rate")||1)); }catch(e){}
$("#pSpeed").textContent=speeds[spi]+"×";
function load(sid, t, autoplay){
  var s=byId[sid]; if(!s) return;
  if(kabShut(s)) return kabGo(sid);
  player.hidden=false;
  if(cur.sid!==sid||audio.error){ if(cur.sid!==sid) meKeep(); cur.sid=sid; audio.src=s.src; }
  audio.defaultPlaybackRate=audio.playbackRate=speeds[spi]; cur.at=t||0; cur.re=1;
  if(audio.readyState>=1){ audio.currentTime=cur.at; cur.at=null; }
  // play() is called inside the tap itself: a phone refuses one that comes later, when the recording has answered
  if(autoplay!==false) playNow();
  updInfo();
}
/* again: the one retry the player makes by itself (see the error listener) */
function playNow(again){
  if(!again) cur.re=0;
  if(audio.error&&cur.sid){ var t=cur.at!=null?cur.at:audio.currentTime; audio.src=byId[cur.sid].src; cur.at=t; }
  playSay(audio.readyState<3?"טוען…":""); var p=audio.play(); if(p&&p.catch) p.catch(function(){ playFace(); }); }
audio.addEventListener("loadedmetadata",function(){ if(cur.at!=null) audio.currentTime=cur.at; });
audio.addEventListener("canplay",function(){ if(cur.at!=null){ if(Math.abs(audio.currentTime-cur.at)>3) audio.currentTime=cur.at; cur.at=null; } playSay(""); });
audio.addEventListener("waiting",function(){ playSay("טוען…"); });
audio.addEventListener("playing",function(){ playSay(""); });
/* a recording sometimes fails on the first try, mostly right after the page was reloaded: one more try, then the listener is told */
audio.addEventListener("error",function(){
  if(!cur.re&&cur.sid){ var sid=cur.sid; cur.re=1; playSay("טוען…"); setTimeout(function(){ if(cur.sid===sid&&audio.error) playNow(true); },500); return; }
  playSay("ההקלטה לא נטענה. נסו שוב."); player.classList.remove("is-playing"); playFace(); });
/* the line under the title: what the player is waiting for, otherwise the shiur's series */
function playSay(m){ if(cur.say===m) return; cur.say=m; updInfo();
  clearTimeout(playSay.t); if(m) playSay.t=setTimeout(function(){ say(m); },m==="טוען…"?1500:0); }   // said aloud too; a short wait is not worth a word
/* the shiur that is followed from start to end is the one in the player */
function isWhole(sid){ return cur.sid===sid&&!cur.queue&&!cur.clip; }
/* one button plays and pauses. from: where to start when this shiur is not in the player yet */
function tapShiur(sid,from){
  if(!isWhole(sid)||audio.error||audio.ended) return playShiur(sid,audio.ended?0:from);
  if(!audio.paused) return audio.pause();
  var r=meResume(sid); if(r&&cur.at==null&&Math.abs(r-audio.currentTime)>20) return playShiur(sid,r); // went on elsewhere meanwhile
  playNow(); }
function tapSeg(sid,idx,queue){ if(cur.seg&&cur.sid===sid&&cur.seg.idx===idx&&!audio.error&&!cur.queue===!queue&&cur.clip===(document.body.dataset.sec!=="shiur")){ if(audio.paused) playNow(); else audio.pause(); } else playSeg(sid,idx,queue); }
/* the one button of a shiur's page: listen, continue from where one stopped, or pause */
function fullHtml(sid,on){ if(on) return ICON_PAUSE+" <span>עצירה</span>"; var t=isWhole(sid)&&cur.at==null&&!audio.ended? audio.currentTime : meResume(sid);
  return ICON_PLAY+(t>=20? ' <span>להמשיך מ-<span dir="ltr">'+fmt(t)+'</span></span>' : ' <span>האזנה לשיעור המלא · '+mins(byId[sid].dur)+'</span>'); }
/* every play button in the page shows what a tap on it will do */
function playFace(){ var go=!audio.paused&&!audio.error;
  var f=$("#playFull"), fh=f&&fullHtml(f.dataset.sid,go&&isWhole(f.dataset.sid)); if(f&&f.pHtml!==fh) f.innerHTML=f.pHtml=fh;
  main.querySelectorAll("[data-shiur],[data-play]").forEach(function(b){
    var d=b.dataset, p=d.play&&d.play.split(":"), on=go&&(p? !!cur.seg&&cur.sid===p[0]&&cur.seg.idx===+p[1] : isWhole(d.shiur)); if(on===!!b.pOn) return;
    if(b.classList.contains("lk")) return; b.pOn=on; if(b.pHtml==null){ b.pHtml=b.innerHTML; b.pLab=b.getAttribute("aria-label"); } b.classList.toggle("on",on);
    if(!on){ b.innerHTML=b.pHtml; if(b.pLab) b.setAttribute("aria-label",b.pLab); return; }
    b.innerHTML=p? ICON_PAUSE+" "+fmt(cur.seg.start) : ICON_PAUSE; if(b.pLab) b.setAttribute("aria-label","עצירה: "+byId[cur.sid].title); }); }
function playSeg(sid, idx, queue){
  if(kabShut(byId[sid])) return kabGo(sid);
  var s=byId[sid], g=s.segments[idx];
  cur.seg=g; cur.queue=queue||null; cur.clip=document.body.dataset.sec!=="shiur";
  if(queue){ cur.qi=queue.findIndex(function(q){return q.sid===sid&&q.idx===idx}); }
  $("#pNext").hidden=!queue;
  load(sid, g.start, true); updInfo(); markPlaying();
}
/* without t: from where a signed-in listener stopped (acct/infr/me.js), otherwise from the start */
function playShiur(sid,t){ if(kabShut(byId[sid])) return kabGo(sid); if(t==null) t=meResume(sid); meKeep(); cur.seg=null; cur.queue=null; cur.clip=false; $("#pNext").hidden=true; load(sid,t||0,true); markPlaying(); }
function updInfo(){
  var s=byId[cur.sid]; if(!s) return;
  $("#pTitle").textContent = cur.seg? cur.seg.title : s.title;
  $("#pSub").textContent = cur.say? cur.say : cur.seg? (s.title+" · "+s.seriesLabel) : s.seriesLabel;
  drawZone();
}
function drawZone(){
  var s=byId[cur.sid]; segbar.innerHTML='<div class="fill" id="pFill"></div>';
  if(cur.seg && s && s.dur){ var z=document.createElement("div"); z.className="seg-zone"; z.style.insetInlineStart=(cur.seg.start/s.dur*100)+"%"; z.style.width=((cur.seg.end-cur.seg.start)/s.dur*100)+"%"; segbar.appendChild(z); }
}
function nextInQueue(){
  if(!cur.queue) return false;
  var n=cur.queue[cur.qi+1]; if(!n) return false;
  playSeg(n.sid,n.idx,cur.queue); return true;
}
audio.addEventListener("timeupdate",function(){
  var d=audio.duration||(byId[cur.sid]||{}).dur||0, t=audio.currentTime;
  if(cur.at!=null) return;
  if(d){ seek.value=Math.round(t/d*1000); var f=$("#pFill"); if(f) f.style.width=(t/d*100)+"%"; }
  $("#pTime").textContent=fmt(t)+" / "+fmt(d);
  if(cur.queue && cur.seg && t>=cur.seg.end-0.3){ if(!nextInQueue()){ audio.pause(); cur.queue=null; } }
  else if(cur.seg && !cur.queue && t>cur.seg.end+1){ cur.seg=null; updInfo(); markPlaying(); }
  hiliteTx(t);
});
audio.addEventListener("play",function(){player.classList.add("is-playing");$("#pPlay").setAttribute("aria-label","השהה");playFace()});
audio.addEventListener("pause",function(){player.classList.remove("is-playing");$("#pPlay").setAttribute("aria-label","נגן");playFace()});
seek.addEventListener("input",function(){var d=audio.duration||0; if(d) audio.currentTime=seek.value/1000*d;});
$("#pPlay").onclick=function(){ audio.paused||audio.error? playNow() : audio.pause(); };
$("#pBack").onclick=function(){ audio.currentTime=Math.max(0,audio.currentTime-15); };
$("#pFwd").onclick=function(){ audio.currentTime=Math.min(audio.duration||1e9,audio.currentTime+15); };
$("#pNext").onclick=function(){ nextInQueue(); };
$("#pSpeed").onclick=function(){ spi=(spi+1)%speeds.length; audio.playbackRate=speeds[spi]; this.textContent=speeds[spi]+"×"; try{localStorage.setItem("rate",speeds[spi])}catch(e){} };
document.addEventListener("keydown",function(e){ if(player.hidden||e.target.closest("input,textarea,select,button,a,summary")) return; if(e.code==="Space"){e.preventDefault(); audio.paused||audio.error?playNow():audio.pause();} });
function markPlaying(){ playFace(); document.querySelectorAll(".seg.playing").forEach(function(e){e.classList.remove("playing")}); if(cur.seg){ var el=document.querySelector('.seg[data-sid="'+cur.sid+'"][data-idx="'+cur.seg.idx+'"]'); if(el) el.classList.add("playing"); } }
