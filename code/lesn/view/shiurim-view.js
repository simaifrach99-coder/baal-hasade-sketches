'use strict';
// lesn/view/shiurim-view.js: one layer of the public site (see code/readme.md)
// The lessons page and the personal area (acct/view/me-view.js) are drawn by the same functions, so a change here is a change in both.
// me: true in the personal area, where each card also says what was heard.
function shiurimStats(){
  var totalH=C.shiurim.reduce(function(a,s){return a+s.dur},0)/3600;
  return '<div class="stats stats-start"><div>'+statJump("secSeries",C.shiurim.length,"שיעורים","לרשימת השיעורים לפי סדרות")+'</div><div><b>'+Math.round(totalH)+'</b>שעות</div><div>'+statJump("secThemes",allSegs.length,"קטעים","לקטעים לפי נושא")+'</div><div><b>'+C.themes.length+'</b>נושאים</div></div>'+searchForm(); }
function seriesCard(se,i,me){
  var shut=kabShutSe(se), href=se.x? kabHref() : '#/series/'+enc(se.name), cls='serc lea'+(i+(i>>2))%4, name=esc(se.label).replace(/^(.+?) · /,'<small>$1</small> ');
  var ear='<span class="ear">'+(shut? KAB_LOCK : HZ_PLAY)+'</span>', bar='';
  var say=shut?'<b>לנרשמים בלבד</b> '+(se.x?'איך נכנסים?':nShi(se.count)) : se.x?'<b>לשיעורים</b>' : !se.count?'<b>בקרוב</b>' : '<b>'+nShi(se.count)+'</b> '+mins(se.secs);
  var L=me?C.shiurim.filter(function(s){return s.series===se.name}).sort(function(a,b){return a.order-b.order}):[];
  if(L.length){
    var n=L.filter(function(s){return meHeard(s.id)}).length, nx=L.filter(function(s){return !meHeard(s.id)})[0], p=nx&&shiurPos(nx);
    bar=meBarHtml(L.reduce(function(a,s){return a+mePart(s.id)},0),L.length,se.label);
    if(shut) say='<b>לנרשמים בלבד</b> '+n+' מתוך '+L.length;
    else { ear=nx?'<button type="button" class="ear" data-shiur="'+nx.id+'" aria-label="נגן את '+esc(nx.title)+'">'+HZ_PLAY+'</button>':'<span class="ear dn">'+ME_V+'</span>';
    say='<b>'+n+' מתוך '+L.length+'</b> '+(nx?'<a class="me-nx" href="#/shiur/'+nx.id+'" title="'+esc(nx.title)+'">'+(n?'השיעור הבא':'השיעור הראשון')+(p?' · '+p.n:'')+'</a>':'שמעתם את כל הסדרה'); } }
  var top='<span class="serc-t">'+seriesSign(se.label)+'<h3>'+(me?'<a href="'+href+'">'+name+'</a>':name)+'</h3></span>'+hzWave(se.name)+bar+'<span class="serc-b">'+ear+'<span>'+say+'</span></span>';
  return me?'<li class="'+cls+'">'+top+'</li>':'<a class="'+cls+'" href="'+href+'">'+top+'</a>'; }
function topicCard(t,i,me){
  var L=me?allSegs.filter(function(g){return (g.themes||[]).indexOf(t.name)>=0}):[], n=L.filter(function(g){return meHeard(g.sid)}).length;
  return '<a class="tcard tc'+((i+(i>>2)*2)%4)+'" href="#/theme/'+enc(t.name)+'"><div class="tt">'+themeSign(t.name)+'<h3>'+esc(t.name)+'</h3></div><div class="tb">'+(t.desc?'<div class="ex">'+esc(t.desc)+'</div>':'')+'<div class="meta"><span>'+(me?n+' מתוך '+L.length:t.count)+' קטעים</span><span class="dot"></span><span>'+mins(t.secs)+'</span></div>'+(me?'<span class="me-bar" aria-hidden="true"><i style="width:'+(L.length?n/L.length*100:0)+'%"></i></span>':'')+'</div></a>'; }
// the order the client asked for: series, then the newest, then by subject
function shiurimBody(me){
  var FEAT=['חינוך','גלגול נשמות'], themes=C.themes.slice().sort(function(a,b){var fa=FEAT.indexOf(a.name),fb=FEAT.indexOf(b.name);if(fa>=0||fb>=0)return (fa<0?99:fa)-(fb<0?99:fb);return b.count-a.count});
  var tag=me?'ul':'div', h='<div class="opn">'+hzObj({src:"i-stand",alt:"",w:900,h:982,origin:"70.3% 25.9%"})+'<div><h2 class="sec" id="secSeries" tabindex="-1">לפי סדרות</h2><p class="sec-sub">'+(me?'השיעור הבא שלכם בכל סדרה.':'השיעורים כפי שסודרו בבית המדרש.')+'</p></div></div><'+tag+' class="series srs'+(me?' me-srs':'')+'">'+kabSeries().map(function(se,i){return seriesCard(se,i,me)}).join("")+'</'+tag+'>';
  h+='<h2 class="sec">נוספו לאחרונה</h2><ul class="lcs">'+latest(4).map(function(s){return shiurCard(s,{full:1})}).join("")+'</ul>'+lineStrip();
  return h+'<section class="bnd"><div class="opn">'+hzObj({src:"i-quill",alt:"",w:620,h:916,origin:"27.3% 75.4%",slow:1})+'<div><h2 class="sec" id="secThemes" tabindex="-1">שיעורונים לפי נושא</h2><p class="sec-sub">'+(me?'כמה קטעים כבר שמעתם בכל נושא.':'הקטעים שהנושא הוא עיקר עניינם, מכל השיעורים, ברצף אחד.')+'</p></div></div><div class="grid">'+themes.map(function(t,i){return topicCard(t,i,me)}).join("")+'</div></section>'; }
function shiurimBind(){ bindShiur(); bindSearch(); main.querySelectorAll("[data-jump]").forEach(function(b){ b.onclick=function(){ jumpTo(b.dataset.jump); }; }); }
function shiurimView(){
  var h=phead("lessons")+crumbs("שיעורים")+'<h1>שיעורים</h1><p class="lead">כל שיעור מחולק לקטעים, וכל נושא נאסף לשיעורון אחד. אפשר להאזין, להוריד ולחפש בתמלול.</p>'+shiurimStats()+'</div>'+shiurimBody(false);
  WASH.cards(); WASH.covers(); main.innerHTML=h; shiurimBind(); prayStart();
}
// A counter that is also a way in: tap the number, glide down to the section it counts.
function statJump(id,n,label,dest){ return '<button type="button" class="stat-jump" data-jump="'+id+'" aria-label="'+n+' '+label+', מעבר '+dest+'"><b>'+n+'</b><span class="sj-l">'+label+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></button>'; }
function jumpTo(id){
  var el=document.getElementById(id); if(!el) return;
  var top=$(".top"), off=(top? top.getBoundingClientRect().height : 0)+12;
  var y=el.getBoundingClientRect().top+window.pageYOffset-off;
  var still=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({top:Math.max(0,y),behavior:still?"auto":"smooth"});
  el.focus({preventScroll:true});
}
