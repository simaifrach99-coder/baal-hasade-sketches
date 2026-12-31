'use strict';
// clip/view/search-view.js: one layer of the public site (see code/readme.md)
function searchMeta(Q){
  var I=buildIdx(), res=Q.res;
  // the order: what has the words as they were typed, then how well those fit, then the other spelling (lo)
  var all=function(o){ return [o.title,o.name,o.sum,o.src,o.th,o.segT,o.segS].join(" "); }, best=function(a,b){return (b.ty-a.ty)||(b.sc-a.sc)||(b.lo-a.lo)};
  var sh=I.sh.filter(function(o){ return allMatch(all(o),res); })
    .map(function(o){return {s:o.s, ty:allMatch(all(o),Q.typed)?1:0, lo:scoreFields(o,res,SW_SH), sc:scoreFields(o,Q.typed,SW_SH)+(Q.phr?(Q.phr.test(o.title)?40:0)+(Q.phr.test(o.sum)?15:0)+(Q.phr.test(o.segT)?8:0)+(Q.phr.test(o.th)?10:0):0)}}).sort(best);
  var sg=I.sg.filter(function(o){ return allMatch(o.title+" "+o.th+" "+o.body,res); })
    .map(function(o){return {g:o.g, ty:allMatch(o.title+" "+o.th+" "+o.body,Q.typed)?1:0, lo:scoreFields(o,res,SW_SG), sc:scoreFields(o,Q.typed,SW_SG)+(Q.phr?(Q.phr.test(o.title)?20:0)+(Q.phr.test(o.body)?8:0):0)}}).sort(best);
  var th=I.th.filter(function(o){ return allMatch(norm(o.t.name),res); }).map(function(o){return o.t});
  return {sh:sh, sg:sg, th:th};
}
var txSearchId=0;
function searchView(q){
  var Q=parseQuery(q);
  if(!Q.res.length){ main.innerHTML=phead("study")+crumbs("חיפוש")+'<h1>חיפוש בשיעורים</h1><p class="lead">הקלידו לפחות שתי אותיות: שם שיעור, נושא, מקור או מילה מתוך דברי הרב.</p>'+searchForm()+'</div>'+suggest(); bindSearch(q); return; }
  /* the transcripts of the kabbalah lessons are shut for one who was not let in: they are not asked for, and a line says so */
  var R=searchMeta(Q), myId=++txSearchId, TS=C.shiurim.filter(function(s){ return !kabShut(s); });
  var h=phead("study")+crumbs("חיפוש")+'<h1 class="sh1">תוצאות עבור ״'+esc(q)+'״</h1><p class="lead" id="sumLine"></p>'+searchForm()+
    '<div class="rtabs" role="tablist" aria-label="סוג תוצאה"><button role="tab" data-f="all" aria-selected="true">הכל</button><button role="tab" data-f="sh">שיעורים <span>'+R.sh.length+'</span></button><button role="tab" data-f="sg">קטעים <span>'+R.sg.length+'</span></button><button role="tab" data-f="tx">בתמלולים <span id="txCount">…</span></button></div></div><div class="results">';
  if(R.th.length) h+='<section data-g="sh"><div class="qchips start">'+R.th.map(function(t){return '<a class="qchip" href="#/theme/'+enc(t.name)+'">שיעורון: '+esc(t.name)+' <small>'+t.count+'</small></a>'}).join("")+'</div></section>';
  if(R.sh.length) h+='<section data-g="sh"><h3 class="grp">שיעורים ('+R.sh.length+')</h3><ul class="slist">'+R.sh.slice(0,30).map(function(x){var s=x.s;
      return '<li class="sitem"><button class="icon-btn solid" data-shiur="'+s.id+'" aria-label="נגן את '+esc(s.title)+'">'+ICON_PLAY+'</button><div class="t"><a class="name" href="#/shiur/'+s.id+'">'+hl(s.title,Q.hl)+'</a><div class="d">'+hl(s.summary,Q.hl)+'</div><div class="dur">'+esc(s.seriesLabel)+' · '+mins(s.dur)+'</div></div><a class="icon-btn dl" href="'+dlh(s)+'" aria-label="הורדה: '+esc(s.title)+'">'+ICON_DL+'<b>הורדה</b></a></li>';}).join("")+'</ul></section>';
  if(R.sg.length) h+='<section data-g="sg"><h3 class="grp">קטעים ('+R.sg.length+')</h3><ol class="segs" id="sgList">'+R.sg.slice(0,25).map(function(x,i){return segCardHL(x.g,i+1,Q.hl)}).join("")+'</ol>'+(R.sg.length>25?'<button class="btn ghost more-btn" id="sgMore">עוד '+(R.sg.length-25)+' קטעים</button>':'')+'</section>';
  h+='<section data-g="tx"><h3 class="grp">בתמלולים</h3>'+(TS.length<C.shiurim.length?'<p class="note tx-no">החיפוש לא כולל את תמלולי שיעורי הקבלה, כי הם נעולים. <a href="#/kabbalah">לפתיחת השיעורים</a></p>':'')+'<div id="txHits"><div class="loading"><span class="spin" aria-hidden="true"></span> מחפש בתמלולי השיעורים… <span id="txProg">0/'+TS.length+'</span></div></div></section></div>';
  main.innerHTML=h; bindShiur(); bindPlay(null); bindSearch(q);
  var sm=$("#sgMore"); if(sm) sm.onclick=function(){ $("#sgList").innerHTML=R.sg.slice(0,200).map(function(x,i){return segCardHL(x.g,i+1,Q.hl)}).join(""); sm.remove(); bindPlay(null); };
  main.querySelectorAll(".rtabs button").forEach(function(b){ b.onclick=function(){
    main.querySelectorAll(".rtabs button").forEach(function(x){x.setAttribute("aria-selected",x===b?"true":"false")});
    var f=b.dataset.f; main.querySelectorAll(".results > section").forEach(function(sec){ sec.hidden=!(f==="all"||sec.dataset.g===f); });
  }; });
  setSum(R,null);
  // transcripts: lazy-load per shiur (cached by the browser), group hits by shiur
  var pending=TS.length, groups={}, done=0;
  TS.forEach(function(s){ loadTx(s.id,function(lines){
    if(myId!==txSearchId) return;
    for(var i=0;i<lines.length;i++){ var n=norm(lines[i][1]), ok=allMatch(n,Q.res);
      if(!ok && Q.res.length>1 && i+1<lines.length){ ok=allMatch(n+" "+norm(lines[i+1][1]),Q.res) && countMatch(n,Q.res)>0; }
      if(ok){ (groups[s.id]=groups[s.id]||[]).push(lines[i]); } }
    done++; var pr=$("#txProg"); if(pr) pr.textContent=done+"/"+TS.length;
    if(--pending===0) renderTx(groups,Q,R);
  }); });
}
function setSum(R,txN){
  var el=$("#sumLine"); if(!el) return;
  var parts=[]; if(R.sh.length) parts.push(R.sh.length+" שיעורים"); if(R.sg.length) parts.push(R.sg.length+" קטעים");
  if(txN!=null&&txN.hits) parts.push(txN.hits+" מופעים בתמלולי "+txN.sh+" שיעורים");
  el.textContent= parts.length? "נמצאו "+parts.join(", ")+"." : (txN==null? "מחפש…" : "");
}
function renderTx(groups,Q,R){
  var box=$("#txHits"); if(!box) return;
  var pc=function(id){ if(!Q.phr) return 0; var c=0; groups[id].forEach(function(l){ if(Q.phr.test(norm(l[1]))) c++; }); return c; };
  var PC={}, TY={}; Object.keys(groups).forEach(function(id){ PC[id]=pc(id); TY[id]=groups[id].some(function(l){return allMatch(norm(l[1]),Q.typed)})?1:0; });
  var ids=Object.keys(groups).sort(function(a,b){return (TY[b]-TY[a])||(PC[b]-PC[a])||(groups[b].length-groups[a].length)});
  var total=ids.reduce(function(a,k){return a+groups[k].length},0);
  var tc=$("#txCount"); if(tc) tc.textContent=total;
  setSum(R,{hits:total,sh:ids.length});
  say(total||R.sh.length||R.sg.length? $("#sumLine").textContent : "לא מצאנו תוצאות.");
  if(!total){ box.innerHTML='<div class="empty">לא נמצא בתמלולים.</div>'; if(!R.sh.length&&!R.sg.length) box.insertAdjacentHTML("afterend",'<div class="nores"><p>לא מצאנו תוצאות. נסו מילה אחרת, או צורה קצרה יותר של המילה (למשל ״גלגול״ במקום ״הגלגולים״).</p>'+suggest()+'</div>'); return; }
  box.innerHTML=ids.map(function(id){ var s=byId[id], L=groups[id];
    return '<div class="txg" data-sid="'+id+'"><div class="txg-h"><a href="#/shiur/'+id+'">'+esc(s.title)+'</a><span>'+L.length+' מופעים · '+esc(s.seriesLabel)+'</span></div>'+
      L.slice(0,3).map(function(l){return txHit(id,l,Q)}).join("")+
      (L.length>3?'<button class="linkbtn" data-more="'+id+'">עוד '+(L.length-3)+' מופעים בשיעור זה</button>':'')+'</div>';
  }).join("");
  bindTx(box,groups,Q);
}
function txHit(id,l,Q){ return '<button class="hit" data-sid="'+id+'" data-t="'+l[0]+'"><span class="ts" dir="ltr">'+fmt(l[0])+'</span><span class="s">'+hl(l[1],Q.hl)+'</span><span class="play-ic" aria-hidden="true">'+ICON_PLAY+'</span></button>'; }
function bindTx(box,groups,Q){
  box.querySelectorAll(".hit").forEach(function(e){ e.onclick=function(){ cur.seg=null; cur.queue=null; $("#pNext").hidden=true; load(e.dataset.sid,+e.dataset.t,true); }; });
  box.querySelectorAll("[data-more]").forEach(function(b){ b.onclick=function(){ var id=b.dataset.more, g=b.parentNode; g.querySelectorAll(".hit").forEach(function(x){x.remove()}); b.insertAdjacentHTML("beforebegin",groups[id].map(function(l){return txHit(id,l,Q)}).join("")); b.remove(); bindTx(g,groups,Q); }; });
}
function segCardHL(g,n,words){
  var html=segCard(g,n);
  // re-render the title/summary with highlights
  var tmp=document.createElement("ol"); tmp.innerHTML=html; var li=tmp.firstChild;
  li.querySelector("h3").innerHTML=hl(g.title,words);
  var p=li.querySelector("p"); if(p) p.innerHTML=hl(g.summary,words);
  return li.outerHTML;
}
function suggest(){ return '<div class="suggest"><h3 class="grp">נושאים מבוקשים</h3><div class="qchips start">'+topThemes(12).map(function(t){return '<a class="qchip" href="#/theme/'+enc(t.name)+'">'+esc(t.name)+'</a>'}).join("")+'</div></div>'; }
