'use strict';
// publ/view/home.js: one layer of the public site (see code/readme.md)
/* forward arrow (the page runs right to left) in a round spot, and the play sign */
var HZ_GO='<span class="go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></span>', HZ_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15a1 1 0 0 0 1.500.9l12-7.500a1 1 0 0 0 0-1.800l-12-7.500A1 1 0 0 0 7 4.500z"/></svg>';
var HZ_OFF='<svg class="of-ic" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5 45 42H3z"/><path d="M24 18v12M24 35.500v.5"/></svg>';
var DAY_ORDER=["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"];
function dayName(d){ return String(d||"").replace(/^\s*יום\s+/,"").trim(); }
/* the city opens the place line ("צפת רחוב ויצמן 39…"): the big line shows it, the small one the rest */
function placeParts(p){ p=String(p||"").trim(); var m=/^(.+?)[,\s]+((?:רחוב|רח׳|שדרות).*)$/.exec(p); return m? [m[1],m[2]] : [p,""]; }
/* the rav's words as written; a phone number in them can be tapped */
function noteHtml(n){ return esc(n).replace(/\b0\d{8,9}\b/g,function(p){return '<a href="'+telHref(p)+'" dir="ltr">'+p+'</a>'}); }
function wkRow(ic,html){ return '<div class="wk-row">'+hzIcon(ic)+'<div>'+html+'</div></div>'; }
/* one lesson card, the same on the home page and on the full schedule. up = a dated event */
/* the words of the notice: the date when there is one, otherwise the day of the week */
function offWhen(e){ return filled(e.off_date)? dateHe(e.off_date,WFMT) : 'יום '+dayName(e.day); }
/* the notice above the schedule: it must be the first thing seen there */
function offHtml(){ var L=evRegular().filter(evOff);
  return L.length? '<div class="off" role="status">'+HZ_OFF+'<div><h3>שימו לב: אין שיעור</h3>'+L.map(function(e){ return '<p><b>'+esc(offWhen(e))+(filled(placeParts(e.place)[0])?', '+esc(placeParts(e.place)[0]):'')+'</b>'+(filled(e.off_text)?' <span>'+noteHtml(e.off_text)+'</span>':'')+'</p>'}).join("")+'</div></div>' : ''; }
function lessonCard(e,up){ var p=placeParts(e.place), off=!up&&evOff(e), day=up? dateHe(e.date,WFMT) : 'יום '+dayName(e.day);
  return '<li class="card wk-card'+(up?' up':'')+(off?' is-off':'')+'"><div class="wk-top"><h3>'+esc(day)+'</h3>'+(filled(e.time)?'<p class="wk-time">'+hzIcon("clock")+'<b dir="ltr">'+esc(e.time)+'</b></p>':'')+'</div>'+(off?'<p class="wk-off">'+HZ_OFF+'<b>אין שיעור '+(filled(e.off_date)? 'ב'+esc(dateHe(e.off_date,WFMT)) : 'השבוע')+'</b></p>':'')+'<div class="wk-in">'+
    wkRow("shiurim",(up&&filled(e.kind)?'<small>'+esc(e.kind)+'</small>':'')+'<b>'+esc(e.title)+'</b>'+(up&&HFMT?esc(dateHe(e.date,HFMT)):''))+
    (filled(p[0])? wkRow("place",'<b>'+esc(p[0])+'</b>'+esc(p[1])) : '')+
    (filled(e.notes)? wkRow("talk",'<span class="wk-n">'+noteHtml(e.notes)+'</span>') : '')+
    (up&&/^https:\/\//.test(e.link||"")?'<a class="btn" href="'+esc(e.link)+'" target="_blank" rel="noopener">פרטים</a>':'')+'</div></li>'; }
function lessonCards(){ var R=evRegular().slice().sort(function(a,b){return DAY_ORDER.indexOf(dayName(a.day))-DAY_ORDER.indexOf(dayName(b.day))});
  return R.length? offHtml()+'<ul class="wk">'+R.map(function(e){return lessonCard(e)}).join("")+'</ul>' : ''; }
/* the updates card: the WhatsApp group and the mail list, in the client's own words */
function updatesCard(){ var M=mailList();
  return '<div class="card upd"><p class="upd-t">לפני שמגיעים כדאי להתעדכן, כי יש שינויים.</p><div class="upd-in">'+
    waGroups().map(function(g){return '<div>'+hzIcon("wa")+'<div><h3>'+esc(g.name||"קבוצת הוואטסאפ")+'</h3>'+(filled(g.description)?'<p>'+esc(g.description)+'</p>':'')+'</div><a class="btn" href="'+esc(g.url)+'" target="_blank" rel="noopener">הצטרפות לקבוצה</a></div>'}).join("")+
    '<div>'+hzIcon("join")+'<div><h3>'+esc(M.title)+'</h3><p>'+esc(M.text)+'</p><div class="sc-mail" dir="ltr"><a href="'+esc(M.href)+'">'+esc(M.email)+'</a></div></div><a class="btn" href="'+esc(M.href)+'">שליחת בקשה במייל</a></div></div></div>'; }
function weekHtml(){ var U=evUpcoming()[0];
  return (lessonCards()||'<p>לוח השיעורים יעלה כאן בקרוב.</p>')+(U?'<ul class="wk one">'+lessonCard(U,1)+'</ul>':'')+lineStrip()+updatesCard()+'<p class="wk-all"><a class="btn ghost" href="#/events">ללוח המלא</a></p>'; }
/* the books slider (also on the page of a book, with all the others: L): every book, in the admin's order; five in view on a wide screen, arrows on both sides */
function homeBooks(L){ var B=L||booksList(), ar=function(c,l,d){ return '<button type="button" class="sl-b '+c+'" aria-label="'+l+'" aria-controls="slBooks"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg></button>'; };
  return B.length? ar("pv","לספרים הקודמים","M9 5l7 7-7 7")+'<ul class="sl-t" id="slBooks">'+B.map(function(b){return '<li>'+bookCard(b)+'</li>'}).join("")+'</ul>'+ar("nx","לספרים הבאים","M15 5l-7 7 7 7") : ''; }
function bindSlider(){ var t=$("#slBooks"); if(!t) return; var pv=$(".sl-b.pv"), nx=$(".sl-b.nx");
  // right to left: scrollLeft runs from 0 down to minus the hidden width
  function upd(){ var x=Math.abs(t.scrollLeft), m=t.scrollWidth-t.clientWidth; pv.disabled=x<4; nx.disabled=x>m-4; pv.hidden=nx.hidden=m<4; }
  function go(d){ var w=t.children[1]? Math.abs(t.children[1].offsetLeft-t.children[0].offsetLeft) : t.clientWidth, n=Math.max(1,Math.floor((t.clientWidth+8)/w)-1);
    t.scrollBy({left:-d*w*n,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"}); }
  pv.onclick=function(){ go(-1); }; nx.onclick=function(){ go(1); }; t.onscroll=upd; new ResizeObserver(upd).observe(t); upd(); }
function joinBtns(){ return waGroups().slice(0,1).map(function(g){return '<a class="zb" href="'+esc(g.url)+'" target="_blank" rel="noopener">לוואטסאפ</a>'}).join("")+'<a class="zb o" href="'+esc(mailList().href)+'">עדכונים במייל</a>'; }
function giveHtml(){ var d=donation(); return d? '<div>'+hzIcon("donate")+'<h2 class="md">תרומה</h2><p>'+esc(d.title)+'</p><div class="bs"><a class="zb w" href="'+esc(d.url)+'" target="_blank" rel="noopener">לתרומה</a></div></div>'+
  hzObj({src:"i-box",alt:"קופת צדקה מעץ ומטבעות",w:900,h:689,cls:"gd",extra:'<i class="gl" style="left:52%;top:91%;width:9%"></i><i class="gl" style="left:77.5%;top:90%;width:9%;animation-delay:-2.6s"></i><b class="cw"><img src="art/i-coin-up.webp" alt=""></b>'}) : ""; }
/* the big title in two lines: the last two words stay together */
function titleHtml(t){ var w=String(t).trim().split(/\s+/); return w.length>3? '<span>'+esc(w.slice(0,-2).join(" "))+'</span> <span>'+esc(w.slice(-2).join(" "))+'</span>' : '<span>'+esc(t)+'</span>'; }
function wayHtml(){ return SD.ready&&SD.site&&filled(SD.site.hero_text)? esc(SD.site.hero_text) : '<span>על דרך תורת רבנו האר"י הק\' זלה"ה</span> <span>ורבנו הבעש"ט הק\' זלה"ה</span>'; }
function home(){
  var ht=heroTexts();
  var h='<section class="hero"><div class="sc"><img class="sun" src="art/p-sun.webp" alt=""><div class="mist"></div><img class="pt" src="art/p-pillar.webp" srcset="art/p-pillar-s.webp 1400w, art/p-pillar.webp 2400w" sizes="(max-width:700px) 350px, 2400px" alt="מבט מתוך בית מדרש עתיק, עם עמוד עץ מגולף וספר פתוח, אל השדה והבית של הבעל שם טוב" fetchpriority="high"><img class="pt pt2" src="art/p-pillar.webp" srcset="art/p-pillar-s.webp 1400w, art/p-pillar.webp 2400w" sizes="(max-width:700px) 350px, 2400px" alt="">'+HZ_RIB+HZ_BIRDS+
    '<img class="lf lm" src="art/p-leaf-m.webp" alt=""><img class="lf ll" src="art/p-leaf-l.webp" alt=""></div>'+HZ_SEAL+
    '<a class="cue" href="#week" id="cue"><span>שיעורי השבוע</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6"/></svg></a>'+
    '<div class="txt"><h1 id="heroEyebrow">'+titleHtml(ht.eyebrow)+'</h1><div><p class="rav" id="heroTitle">'+esc(ht.title)+'</p><p class="way" id="heroText">'+wayHtml()+'</p><div class="two"><a class="bb" href="#/shiurim">לשיעורים</a><a class="bb b" href="#/books">לספרים</a></div></div></div></section>';
  h+='<div id="announce">'+announceHtml()+'</div>';
  h+='<nav class="z z-ways" aria-label="כניסות ראשיות"><div class="zw ways">'+
    way("#/shiurim","shiurim","שיעורים",cbg("c-lesson")+hzObj({src:"i-stand",alt:"",w:900,h:982,cls:"gd",origin:"70.3% 25.9%",extra:'<canvas class="leaf" aria-hidden="true"></canvas>'}),"k1","להאזנה לשיעורים")+
    way("#/books","books","ספרים",cbg("c-books")+'<img class="cb sh" src="art/c-books.webp" alt="" loading="lazy"><img class="cb sh rt" src="art/c-books.webp" alt="" loading="lazy">'+hzObj({src:"i-books",alt:"",w:900,h:508,cls:"gd ln",origin:"92.4% 89.4%",under:1}),"k2","להכיר את הספרים")+
    way("#/events","events","לוח שיעורים",hzObj({src:"c-event",alt:"",w:900,h:792,extra:'<b class="dusk"></b><i class="ev" style="left:74.500%;top:70%;width:26%"></i><i class="ev w1" style="left:66.500%;top:67.500%;width:9%"></i><i class="ev w2" style="left:53.400%;top:67.800%;width:9%"></i><i class="ev w3" style="left:47%;top:68.400%;width:9%"></i><i class="ev pa" style="left:85%;top:79%;width:30%"></i>'}),"k3","למועדי השיעורים")+'</div></nav>';
  h+='<div class="z z-ridge"><img src="art/w-ridge.webp" srcset="art/w-ridge-s.webp 1440w, art/w-ridge.webp 1800w" sizes="(max-width:700px) 350px, 1800px" alt="" width="1800" height="770" loading="lazy"><i class="ms"></i>'+HZ_BIRDS+'</div>';
  h+='<section class="z z-find"><div class="zw"><div class="card find"><h2>חיפוש ונושאים</h2>'+searchForm()+''+
    '<div class="zc" role="group" aria-label="נושאים מבוקשים">'+topThemes(8).map(function(t){return '<a href="#/theme/'+enc(t.name)+'">'+esc(t.name)+'</a>'}).join("")+'</div></div></div></section>';
  var L=latest(4);
  if(L.length) h+='<section class="z z-last"><div class="zw sky"><h2>שיעורים אחרונים</h2><div class="sky-b"><span class="obj bkk"><img src="art/i-book.webp" alt="ספר פתוח עם סימניית תכלת" width="1161" height="687" loading="lazy"><img class="mo" src="art/i-book-m.webp" alt="" loading="lazy" style="transform-origin:56.5% 56.3%"><canvas aria-hidden="true"></canvas></span></div><ol role="list">'+L.map(function(s){return shiurCard(s)}).join("")+'</ol><a class="zb o" href="#/shiurim">לכל השיעורים</a></div></section><div class="hills" aria-hidden="true"></div>';
  h+='<section class="z z-week" id="week" tabindex="-1"><div class="zw"><h2>שיעורי השבוע</h2><div id="homeWeek">'+(SD.ready?weekHtml():'')+'</div></div></section>';
  h+=songHtml();
  h+='<section class="z z-books"><div class="zw"><div class="hd"><h2>הספרים</h2><a class="zb w" href="#/books">לכל הספרים</a></div><div id="homeBooks" class="sld">'+(SD.ready?homeBooks():'')+'</div></div></section>';
  h+='<section class="z z-haskama"><div class="zw">'+hskHonor()+'</div></section>';
  h+='<section class="z z-join"><div class="zw"><div class="card zz"><div>'+hzIcon("join")+'<h2 class="md">הצטרפות ועדכונים</h2><p>שיעורים חדשים, אירועים ופעילות הרב.</p><div class="bs" id="homeStay">'+(SD.ready?joinBtns():'')+'</div></div>'+hzObj({src:"i-letter",alt:"מעטפה קשורה בסרט תכלת",w:900,h:818})+'</div></div></section>';
  h+='<section class="z z-give" id="homeGiveS"><div class="zw"><div class="card zz" id="homeGive">'+(SD.ready?giveHtml():'')+'</div></div></section>';
  main.innerHTML=h; bindShiur(); hzBook($(".bkk")); hzLeaf($(".leaf")); bindHsk(); songBind(); WASH.home();
  if(!SD.ready) loadData(function(){
    if(!$("#homeWeek")) return;
    [["#announce",announceHtml],["#homeWeek",weekHtml],["#homeBooks",homeBooks],["#homeStay",joinBtns],["#homeGive",giveHtml]].forEach(function(x){ $(x[0]).innerHTML=x[1](); });
    var t=heroTexts(); $("#heroEyebrow").innerHTML=titleHtml(t.eyebrow); $("#heroTitle").textContent=t.title; $("#heroText").innerHTML=wayHtml();
    bindSlider(); if(!donation()) $("#homeGiveS").hidden=true; });
  else if(!donation()) $("#homeGiveS").hidden=true;
  $("#cue").onclick=function(e){ e.preventDefault(); var w=$("#week"); w.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"}); w.focus({preventScroll:true}); };
  bindSearch(); bindSlider();
}
/* the landscape behind a whole object in one of the three top cards */
var HZ_AR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
function cbg(n){ return '<img class="cb" src="art/'+n+'.webp" alt="" width="900" height="792" loading="lazy">'; }
function way(href,ic,title,art,cls,act){ return '<a class="card zk '+(cls||"")+'" href="'+href+'"><span class="im">'+art+'</span><span class="tt">'+hzIcon(ic)+'<b>'+esc(title)+'</b></span><span class="act"><span class="zb'+(cls==="k2"?' w':'')+'">'+esc(act)+HZ_AR+'</span></span></a>'; }
function crumbs(label,parent){ return '<div class="crumbs"><a href="#/">ראשי</a>'+(parent? ' / <a href="'+parent[0]+'">'+esc(parent[1])+'</a>':'')+' / '+esc(label)+'</div>'; }
