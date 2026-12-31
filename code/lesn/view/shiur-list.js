'use strict';
// lesn/view/shiur-list.js: one layer of the public site (see code/readme.md)
function latest(n){ return C.shiurim.filter(function(s){return s.added}).slice().sort(function(a,b){return b.added.localeCompare(a.added)||(b.order-a.order)}).slice(0,n); }
/* "8 שיעורים", and "1 שיעור" */
function nShi(n){ return n+(n===1?" שיעור":" שיעורים"); }
/* the place of a shiur in its series, and its neighbours. "שונות" is a collection with no order of its own, and one shiur is not a series */
function shiurPos(s){ if(s.series==="שונות") return null; var L=C.shiurim.filter(function(x){return x.series===s.series}).sort(function(a,b){return a.order-b.order}), i=L.indexOf(s);
  return L.length<2? null : {n:i+1,of:L.length,prev:L[i-1],next:L[i+1]}; }
/* "פרקי אבות · שיעור 3 מתוך 8" */
function shiurIn(s){ var p=shiurPos(s); return esc(s.seriesLabel)+(p?'\u00a0· שיעור\u00a0'+p.n+'\u00a0מתוך\u00a0'+p.of:''); }
function shiurRow(s,opts){
  opts=opts||{};
  return '<li class="sitem"><button class="icon-btn solid" data-shiur="'+s.id+'" aria-label="נגן את '+esc(s.title)+'">'+ICON_PLAY+'</button><div class="t"><a class="name" href="#/shiur/'+s.id+'">'+esc(s.title)+'</a>'+
    (opts.short? '' : '<div class="d">'+esc(s.summary)+'</div>')+
    '<div class="dur">'+shiurIn(s)+'\u00a0· '+mins(s.dur)+(opts.date&&s.added? ' · נוסף '+esc(dateHe(s.added)) : '')+'</div></div><a class="icon-btn dl" href="'+dlh(s)+'" aria-label="הורדה: '+esc(s.title)+'">'+ICON_DL+'<b>הורדה</b></a></li>';
}
/* the lesson card, with a download button everywhere; full = also the date it was added (the lessons page) */
function shiurCard(s,o){ o=o||{};
  return '<li class="card lc"><h3><a href="#/shiur/'+s.id+'">'+esc(s.title)+'</a></h3><div class="ls"><button type="button" class="ear" data-shiur="'+s.id+'" aria-label="נגן את '+esc(s.title)+'">'+HZ_PLAY+'</button><div>'+hzWave(s.title)+'<span>'+shiurIn(s)+'\u00a0· '+(o.full? mins(s.dur) : Math.round(s.dur/60)+'\u00a0דקות')+'</span>'+(o.full&&s.added?'<span>נוסף '+esc(dateHe(s.added))+'</span>':'')+'</div>'+
    '<a class="icon-btn dl" href="'+dlh(s)+'" aria-label="הורדה: '+esc(s.title)+'">'+ICON_DL+'<b>הורדה</b></a>'+'</div></li>'; }
/* the search card's form, on the home page and in the head of the lessons page */
function searchForm(){ return '<form class="fq" id="heroSearch" role="search" action="#"><label>'+hzIcon("search")+'<input type="search" id="hq" enterkeyhint="search" placeholder="שם שיעור, נושא או מילה" aria-label="חיפוש בשיעורים" autocomplete="off"><button class="zb" type="submit">חיפוש</button></label></form>'; }
function bindSearch(q){ var f=$("#heroSearch"), i=$("#hq"), t; if(!f) return;
  f.onsubmit=function(e){ e.preventDefault(); clearTimeout(t); var v=i.value.trim(); if(v) location.hash="#/search/"+enc(v); };
  if(q==null) return;
  // on the results page the field keeps the words, and searches while typing
  i.value=q; i.oninput=function(){ clearTimeout(t); t=setTimeout(function(){ var v=i.value.trim(); if(v.length<2||!i.isConnected) return; history.replaceState(null,"","#/search/"+enc(v)); route(); },400); }; }
function bindShiur(){ main.querySelectorAll("[data-shiur]").forEach(function(b){ b.onclick=function(){ tapShiur(b.dataset.shiur); } }); }
