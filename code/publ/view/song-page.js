'use strict';
// publ/view/song-page.js: the song's page (#/song): the client's words as sent (song/words.json) and a player.
// The recording is one for the whole site (SONG.au, publ/view/song.js), so the home page and this page never play together.
// While it plays, the line being sung runs under the player, and its word is marked in the full text as well (song/times.json).
function songAu(){ if(!SONG.au){ SONG.au=new Audio("song/baal-hasade.mp3"); audio.addEventListener("play",function(){ SONG.au.pause(); }); } return SONG.au; }
function songView(){
  main.innerHTML=phead("")+crumbs("השיר")+'<h1>בעל השדה</h1><p class="lead" id="spL"></p></div>'+
    '<div class="sp-p card" role="group" aria-label="נגן השיר"><button type="button" class="zb" id="spB" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pl" d="M7 4.500v15l12.500-7.500z"/><path class="ps" d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z"/></svg><span>להאזנה לשיר</span></button>'+
    '<div class="sg-m"><span id="spN">0:00</span><input type="range" id="spS" min="0" max="1000" value="0" aria-label="מיקום בשיר"><span id="spD"></span></div><div class="kr" id="spR" aria-hidden="true"></div></div><div class="sp-f"><canvas id="spK" class="sg-sky" aria-hidden="true"></canvas><canvas id="spC" aria-hidden="true"></canvas></div><p class="me-e" id="spE" role="alert"></p><div class="sp-w" id="spW"></div>';
  var A=songAu(), b=$("#spB"), s=$("#spS"), drag=false, run=songField($("#spC"),$("#spK"));
  function face(){ if(!b.isConnected){ A.pause(); return; } var go=!A.paused, d=A.duration;
    b.setAttribute("aria-pressed",go); b.classList.toggle("on",go); b.querySelector("span").textContent=go?"עצירה":"להאזנה לשיר";
    if(!isFinite(d)||!d) return; var at=SONG.want!=null?SONG.want:A.currentTime; $("#spD").textContent=fmt(d); if(drag) return;
    s.value=at/d*1000; s.style.setProperty("--p",s.value/10+"%"); s.setAttribute("aria-valuetext",fmt(at)+" מתוך "+fmt(d)); $("#spN").textContent=fmt(at); }
  /* the words in time with the song: under the player, and in the full text */
  var LN=[], at=-1, line=songRun($("#spR"));
  function mark(){ line(); var t=songNow(), i=-1, k; for(k=0;k<LN.length&&LN[k].t[0]<=t;k++) i=k;
    $("#spW").classList.toggle("run",i>=0);
    if(i!==at){ if(LN[at]){ LN[at].el.classList.remove("now"); LN[at].w.forEach(function(x){ x.className=""; }); } at=i; if(i>=0) LN[i].el.classList.add("now"); }
    if(i>=0) songLit(LN[i].w,LN[i].t,t); }
  function tick(){ if(!b.isConnected||A.paused) return; mark(); requestAnimationFrame(tick); }
  A.onplay=A.onpause=A.onended=A.ontimeupdate=A.onloadedmetadata=function(e){ face(); if(b.isConnected&&LN.length){ mark(); if(e.type==="play") tick(); } };
  b.onclick=function(){ $("#spE").textContent=""; if(!A.paused) return A.pause(); audio.pause(); songSound(); if(SONG.cx) SONG.cx.resume(); run();
    var p=A.play(); if(p&&p.catch) p.catch(function(e){ if(e.name!=="AbortError"&&b.isConnected) $("#spE").textContent="ההקלטה לא נטענה. נסו שוב."; }); };
  s.oninput=function(){ if(!A.duration) return; drag=true; s.style.setProperty("--p",s.value/10+"%"); $("#spN").textContent=fmt(s.value/1000*A.duration); };
  s.onchange=function(){ drag=false; if(isFinite(A.duration)) SONG.to(s.value/1000*A.duration); face(); if(LN.length) mark(); };
  face(); if(!A.paused) run();
  var show=function(){ var w=$("#spW"); if(!w||!SONG_W) return; $("#spL").textContent=SONG_W.head[1];
    w.innerHTML='<p class="sp-d">'+esc(SONG_W.head[0])+'</p>'+SONG_W.verses.map(function(v){ return '<p'+(songChorus(v)?' class="ch"':'')+'>'+v.map(function(l){ return '<span class="ln">'+l.split(" ").map(function(x){ return '<i>'+esc(x)+'</i>'; }).join(" ")+'</span>'; }).join("<br>")+'</p>'; }).join("");
    /* only lines whose times fit the words: a line changed later simply stays unmarked */
    var P=w.querySelectorAll("p:not(.sp-d)"); LN=[]; at=-1; (SONG_T||[]).forEach(function(v,a){ (v||[]).forEach(function(t,c){ var el=P[a]&&P[a].querySelectorAll(".ln")[c], q=el?[].slice.call(el.children):[]; if(!t||!q.length||q.length!==t.length-1) return;
      LN.push({t:t,el:el,w:q}); el.classList.add("go"); el.tabIndex=0; el.setAttribute("role","button"); el.onkeydown=function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); el.click(); } }; el.onclick=function(){ if(String(getSelection())) return; SONG.to(t[0]); if(A.paused) b.click(); else mark(); }; }); });
    if(LN.length&&A.currentTime>0) mark(); if(!A.paused) tick(); };
  if(SONG_W) show(); else songWords().then(function(){ show(); },function(){ var w=$("#spW"); if(w) w.innerHTML='<div class="empty">המילים לא נטענו. נסו לרענן את העמוד.</div>'; });
}
/* leaving the page stops the song at once */
window.addEventListener("hashchange",function(){ if(SONG.au&&!/^#\/?song/.test(location.hash)) SONG.au.pause(); });
