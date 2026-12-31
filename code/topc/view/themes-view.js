'use strict';
// topc/view/themes-view.js: one layer of the public site (see code/readme.md)
var THEME_ALIAS={"שבת":"שבת, חגים ומועדים","חגים ומועדים":"שבת, חגים ומועדים","שמחה":"שמחה, שירה וניגון","שירה וניגון":"שמחה, שירה וניגון","יראת שמים":"אמונה ויראת שמים","אמונה":"אמונה ויראת שמים"}; /* themes merged on 2026-10-30 */
function themeView(name){
  var t=themeOf(name);
  if(!t&&THEME_ALIAS[name]){ location.replace("#/theme/"+enc(THEME_ALIAS[name])); return; }
  if(!t&&name){ location.replace("#/search/"+enc(name)); return; }
  var segs=allSegs.filter(function(g){return (g.themes||[]).indexOf(name)>=0});
  segs.sort(function(a,b){ var sa=byId[a.sid], sb=byId[b.sid]; return (sa.order-sb.order)||(a.start-b.start); });
  var secs=segs.reduce(function(a,g){return a+g.end-g.start},0);
  var h=phead("study")+'<div class="crumbs"><a href="#/">ראשי</a> / <a href="#/shiurim">שיעורים</a> / שיעורונים</div><h1 class="th-h">'+(TH_IC[name]?themeSign(name):'')+esc(name)+'</h1>'+
    '<p class="lead">'+(t&&t.desc? esc(t.desc)+' ' : '')+segs.length+' קטעים מתוך '+new Set(segs.map(function(g){return g.sid})).size+' שיעורים · '+mins(secs)+' בסך הכול.</p>'+
    '<div class="actions"><button class="btn" id="playAll">'+ICON_PLAY+' האזנה לשיעורון ברצף</button></div></div>';
  // a long subject opens with its first 25 clips, as the search does; listening in a row still goes through all of them
  var top=25, cards=function(a,b){ return segs.slice(a,b).map(function(g,i){return segCard(g,a+i+1)}).join(""); };
  h+='<ol class="segs" id="thList">'+cards(0,top)+'</ol>'+(segs.length>top?'<button type="button" class="btn ghost more-btn" id="thMore">עוד '+(segs.length-top)+' קטעים</button>':'');
  if(!segs.length) h+='<div class="empty">אין עדיין קטעים בנושא זה.</div>';
  main.innerHTML=h;
  // listening in a row passes over the lessons that are shut
  var open=segs.filter(function(g){return !kabShut(byId[g.sid])}), queue=open.map(function(g){return {sid:g.sid,idx:g.idx}});
  bindPlay(queue);
  var mb=$("#thMore"); if(mb) mb.onclick=function(){ var L=$("#thList"), y=window.pageYOffset; L.insertAdjacentHTML("beforeend",cards(top)); mb.remove(); bindPlay(queue); main.querySelectorAll("[data-play].lk").forEach(function(b){ b.classList.remove("lk"); }); kabMarks(); window.scrollTo({top:y,behavior:"instant"}); var n=L.children[top].querySelector("button,a"); if(n) n.focus({preventScroll:true}); };
  var pa=$("#playAll"); if(pa&&segs.length) pa.onclick=function(){ var g=open[0]||segs[0]; playSeg(g.sid,g.idx,queue); };
}
/* all the series, inside each one: a column beside the lessons, on a phone a row to slide */
function seriesNav(name){ return '<nav class="snv" aria-label="כל הסדרות"><h2>סדרות</h2><ul>'+kabSeries().map(function(x,i){ return '<li><a class="lea'+(i+(i>>2))%4+'" href="'+(x.x?kabHref():'#/series/'+enc(x.name))+'"'+(x.name===name?' aria-current="page"':'')+'>'+seriesSign(x.label)+'<span>'+esc(x.label)+'</span>'+(kabShutSe(x)?'<small class="lk" role="img" aria-label="לנרשמים בלבד">'+KAB_LOCK+'</small>':x.x?'':!x.count?'<small>בקרוב</small>':'<small aria-label="'+nShi(x.count)+'">'+x.count+'</small>')+'</a></li>'; }).join("")+'</ul></nav>'; }
function seriesView(name){
  var se=C.series.filter(function(x){return x.name===name})[0];
  var list=C.shiurim.filter(function(s){return s.series===name}).sort(function(a,b){return a.order-b.order});
  if(!se&&!list.length) return missView("study","הסדרה לא נמצאה","ייתכן שהקישור שגוי או שהסדרה הוסרה.","#/shiurim","לכל השיעורים");
  var num=!!(list[0]&&shiurPos(list[0]));
  var h=phead("study")+'<div class="crumbs"><a href="#/">ראשי</a> / <a href="#/shiurim">שיעורים</a> / סדרות</div><h1>'+esc(se?se.label:name)+'</h1><p class="lead">'+(!list.length?'בקרוב':nShi(list.length)+' · '+mins(list.reduce(function(a,s){return a+s.dur},0))+(num?' · מסודרים מהשיעור הראשון לאחרון':''))+'</p>'+(se&&se.note? '<div class="note">'+esc(se.note)+'</div>':'')+'</div>'+(name.indexOf(KAB)===0&&!ME.kab?kabStrip():'');
  h+='<div class="snw">'+seriesNav(name)+(!list.length?'<p class="snw-0">השיעורים בסדרה הזו יעלו בקרוב.</p>':'<ol class="slist'+(num?' num':'')+'">'+list.map(function(s,i){
    return '<li class="sitem">'+(num?'<span class="no"><span class="sr">שיעור </span>'+(i+1)+'</span>':'')+'<button class="icon-btn solid" data-shiur="'+s.id+'" aria-label="נגן את '+esc(s.title)+'">'+ICON_PLAY+'</button><div class="t"><a class="name" href="#/shiur/'+s.id+'">'+esc(s.title)+'</a><div class="d">'+esc(s.summary)+'</div><div class="dur">'+mins(s.dur)+(s.segments.length?' · '+s.segments.length+' קטעים':'')+'</div></div><a class="icon-btn dl" href="'+dlh(s)+'" aria-label="הורדה: '+esc(s.title)+'">'+ICON_DL+'<b>הורדה</b></a></li>';
  }).join("")+'</ol>')+'</div>';
  WASH.covers(); main.innerHTML=h;
  var on=main.querySelector(".snv [aria-current]"), ul=on&&on.closest("ul"); if(ul&&ul.scrollWidth>ul.clientWidth) ul.scrollLeft+=on.getBoundingClientRect().left+on.offsetWidth/2-ul.getBoundingClientRect().left-ul.clientWidth/2;
  bindShiur();
}
