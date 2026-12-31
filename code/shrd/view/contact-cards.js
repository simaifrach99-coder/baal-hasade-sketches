'use strict';
// shrd/view/contact-cards.js: one layer of the public site (see code/readme.md)
/* "stay updated": WhatsApp group + mail/Drive request. One component, three sizes (home/events band, join page, footer). */
function stayCards(opts){
  opts=opts||{}; var G=waGroups(), M=mailList(), h='<div class="stay-grid'+(opts.big?' big':'')+'">';
  G.forEach(function(g){ h+='<div class="stay-card"><div class="cc-ic wa" aria-hidden="true">'+ICON.wa+'</div><div class="sc-body"><h3>'+esc(g.name||"קבוצת הוואטסאפ")+'</h3>'+(filled(g.description)?'<p>'+esc(g.description)+'</p>':'')+'<a class="btn wa ic" href="'+esc(g.url)+'" target="_blank" rel="noopener">'+ICON.wa+'הצטרפות לקבוצה</a></div></div>'; });
  h+='<div class="stay-card"><div class="cc-ic" aria-hidden="true">'+ICON.join+'</div><div class="sc-body"><h3>'+esc(M.title)+'</h3><p>'+esc(M.text)+'</p><a class="btn ic" href="'+esc(M.href)+'">'+ICON.join+'שליחת בקשה במייל</a><div class="sc-mail" dir="ltr">'+esc(M.email)+'</div></div></div>';
  return h+'</div>';
}
/* the lessons phone line: the same strip on the lessons page, on the schedule and under the week on the home page */
function lineStrip(){ var L=lessonLine(); return L? '<div class="buy-strip tel-line"><span class="bs-i">'+hzIcon("listen")+'</span><div class="bs-t"><b>'+esc(L.name)+'</b><span>אפשר להאזין לשיעורים שבאתר גם בשיחת טלפון</span></div><div class="act">'+telBtn(L.phone)+'</div></div>' : ""; }
function footStay(){
  var el=document.getElementById("footStay"); if(!el) return;
  loadData(function(){ var G=waGroups(), M=mailList();
    el.innerHTML=G.map(function(g){return '<a class="fs-l wa" href="'+esc(g.url)+'" target="_blank" rel="noopener">'+ICON.wa+'קבוצת הוואטסאפ של הרב</a>'}).join("")+'<a class="fs-l" href="'+esc(M.href)+'">'+ICON.join+'עדכונים במייל וגישה לדרייב</a>';
    var c=document.getElementById("footMail"), e=contactEmail(); if(c){ c.href="mailto:"+e; c.textContent=e; }
    var l=document.getElementById("footLine"), L=lessonLine(); if(l){ l.hidden=!L; if(L) l.innerHTML='<span>'+esc(L.name)+'</span><a href="'+telHref(L.phone)+'" dir="ltr">'+esc(L.phone)+'</a>'; }
  });
}
function contactEmail(){ var e=linksD().contact_email; return filled(e)? e : "baalhasadeh@gmail.com"; }
