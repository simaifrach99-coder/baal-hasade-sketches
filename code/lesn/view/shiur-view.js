'use strict';
// lesn/view/shiur-view.js: one layer of the public site (see code/readme.md)
function shiurView(sid, tab, t0){
  var s=byId[sid]; if(!s) return missView("study","השיעור לא נמצא","ייתכן שהקישור שגוי או שהשיעור הוסר.","#/shiurim","לכל השיעורים");
  if(kabShut(s)){ kabFrom=sid; kabBack=location.hash; main.innerHTML=""; return location.replace("#/kabbalah"); }
  if(kabWait(s)) return;
  var p=shiurPos(s), nb=function(x,t,c){ return x?'<a class="'+c+'" href="#/shiur/'+x.id+'"><small>'+t+'</small><span>'+esc(x.title)+'</span></a>':''; };
  var h=phead("study")+'<div class="crumbs"><a href="#/">ראשי</a> / <a href="#/series/'+enc(s.series)+'">'+esc(s.seriesLabel)+'</a></div>'+(p?'<p class="sh-no">שיעור '+p.n+' מתוך '+p.of+' בסדרה</p>':'')+'<h1>'+esc(s.title)+'</h1><div class="actions"><button class="btn" id="playFull" data-sid="'+s.id+'"></button><div id="meBar" data-sid="'+s.id+'" hidden></div></div><p class="lead sh-sum">'+esc(s.summary)+'</p></div><div class="sh-ab"><div>'+
   (s.sources&&s.sources.length? '<p class="muted" style="margin:8px 0 0;font-size:var(--f5)">מקורות בשיעור: '+s.sources.map(esc).join(" · ")+'</p>':'')+
   '</div><div><p class="sh-dl"><a href="'+dlh(s)+'">'+ICON_DL.replace('<svg','<svg style="fill:none;stroke:currentColor;stroke-width:2"')+' הורדת השיעור (MP3, '+Math.round(s.bytes/1e6)+' MB)</a></p>'+
   '<div class="muted" style="font-size:var(--f5)">שם הקובץ המקורי: '+esc(s.name)+'</div></div></div>'+
   (p?'<nav class="sh-nb" aria-label="השיעורים הסמוכים בסדרה">'+nb(p.prev,'השיעור הקודם · '+(p.n-1),'pv')+nb(p.next,'השיעור הבא · '+(p.n+1),'nx')+'</nav>':'')+
   '<div class="tabs" role="tablist"><button class="tab" role="tab" id="tabSegs" aria-controls="tabBody" data-tab="segs"'+(s.segments.length?'':' hidden')+'>קטעים ('+s.segments.length+')</button><button class="tab" role="tab" id="tabTx" aria-controls="tabBody" data-tab="tx">תמלול מלא</button></div><div id="tabBody" role="tabpanel"></div>';
  main.innerHTML=h;
  $("#playFull").onclick=function(){ tapShiur(sid); };
  function show(which){
    main.querySelectorAll(".tab").forEach(function(b){b.setAttribute("aria-selected", b.dataset.tab===which?"true":"false")});
    var body=$("#tabBody"); body.setAttribute("aria-labelledby",which==="segs"?"tabSegs":"tabTx");
    if(which==="segs"){ body.innerHTML='<ol class="segs">'+s.segments.map(function(g,i){return segCard(g,i+1,{hideFrom:true})}).join("")+'</ol>'; bindPlay(null); }
    else { body.innerHTML='<div class="empty">טוען תמלול…</div>'; loadTx(sid,function(lines,failed){
      if(failed){ var tb=main.querySelector('.tab[data-tab="tx"]'); if(!body.isConnected||tb.getAttribute("aria-selected")!=="true") return;
        body.innerHTML='<div class="empty" role="alert"><p>התמלול לא נטען.</p><button type="button" class="btn" id="txAgain">נסו שוב</button></div>';
        $("#txAgain").onclick=function(){ tb.focus(); show("tx"); }; return; }
      var hh='<div class="tx" data-sid="'+sid+'">', si=0;
      lines.forEach(function(l){ while(si<s.segments.length && s.segments[si].start<=l[0]+0.5){ hh+='<h4>'+esc(s.segments[si].title)+'</h4>'; si++; } hh+='<div class="ln" data-t="'+l[0]+'"><button type="button" class="ts" aria-label="ניגון מ-'+fmt(l[0])+'">'+fmt(l[0])+'</button><span class="tt">'+esc(l[1])+'</span></div>'; });
      body.innerHTML=hh+'</div>'; if(body.isConnected) say("התמלול נטען.");
      body.querySelectorAll(".ln").forEach(function(el){ el.onclick=function(){ cur.seg=null; cur.queue=null; cur.clip=false; $("#pNext").hidden=true; load(sid,+el.dataset.t,true); }; });
      if(cur.sid===sid) hiliteTx(audio.currentTime);
      if(t0!=null){ var target=null; body.querySelectorAll(".ln").forEach(function(el){ if(+el.dataset.t<=t0) target=el; }); if(target){ target.classList.add("now"); target.scrollIntoView({block:"center"}); } }
    }); }
  }
  main.querySelectorAll(".tab").forEach(function(b){ b.onclick=function(){ show(b.dataset.tab); } });
  show(s.segments.length?tab||"segs":"tx");
}
/* ---------- search (Hebrew-aware, client-side) ---------- */
