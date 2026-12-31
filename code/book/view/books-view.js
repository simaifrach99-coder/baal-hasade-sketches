'use strict';
// book/view/books-view.js: one layer of the public site (see code/readme.md)
/* titles of books whose cover waits for the client; "בעל השדה" (a portrait) was confirmed on 2026-12-29 */
var COVER_WAIT=[];
function coverHTML(b){
  // Every cover is the same object: a 480x720 (2:3) book mockup standing on the page (tool/book-covers.py).
  if(filled(b.cover)&&COVER_WAIT.indexOf(b.title.trim())<0) return '<img class="cover-img" src="'+esc(b.cover)+'" alt="כריכת הספר '+esc(b.title)+'" width="480" height="720" loading="lazy" decoding="async">';
  // No image yet: a CSS book in the same geometry and palette, so the shelf stays even.
  return '<div class="cover-type" aria-hidden="true"><div class="ct-face"><span class="ct-orn">✦</span><span class="ct-title">'+esc(b.title)+'</span>'+(filled(b.subtitle)?'<span class="ct-sub">'+esc(b.subtitle)+'</span>':'')+'</div><div class="ct-spine"></div></div>';
}
/* one book card, the same on the home page and on the shelf: the name and one line about the book. The summary, and a line that
   only lists the kuntresim, are shown on the page of the book. Under them, the two icons (bookActs) */
function cardLine(b){ return filled(b.subtitle)&&!/^עם הקונטרס/.test(b.subtitle.trim())? '<p class="bk-s">'+esc(b.subtitle)+'</p>' : ''; }
function bookCard(b){ return '<div class="card bk1"><div class="cv">'+coverHTML(b)+'</div><h3>'+esc(b.title)+'</h3>'+cardLine(b)+
  bookActs(b)+'</div>'; }
/* every book has two icons: about the book, and, only when its shop link was filled in, the way to buy it */
function buyExt(b){ return filled(b.buy_url)&&/^https:\/\//.test(b.buy_url); }
function bookActs(b){ var u='#/book/'+enc(b.title), sv=function(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'; };
  return '<div class="ba'+(buyExt(b)?'':' ba-1')+'"><a class="ba-i" href="'+u+'" aria-label="מידע על הספר '+esc(b.title)+'">'+sv('<path d="M12 9.200C9.400 7.400 6 6.900 2.500 7.500v12c3.500-.6 6.900-.1 9.500 1.700 2.600-1.800 6-2.300 9.500-1.700V12.500M12 9.200v12M12 9.200c.7-.5 1.400-.9 2.200-1.200"/><path class="pl" d="M19 2.500v7M15.500 6h7"/>')+'<span>מידע</span></a>'+
    (!buyExt(b)? '' : '<a class="ba-b" href="'+esc(b.buy_url)+'" target="_blank" rel="noopener" aria-label="רכישת הספר '+esc(b.title)+'">'+sv('<path d="M5 8h14l1 12.500H4z"/><path d="M8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500"/>')+'<span>רכישה</span></a>')+'</div>'; }
function booksView(){
  loadData(function(){
    var B=booksList();
    var h=phead("books")+crumbs("ספרי הרב")+'<h1>ספרי הרב</h1><p class="lead">ספרי הרב נתנאל כהן.</p></div>';
    var st=stores().filter(function(s){return filled(s.phone)})[0];
    if(st) h+='<div class="buy-strip"><span class="bs-i">'+hzIcon("books")+'</span><div class="bs-t"><b>להזמנת הספרים</b><span>'+esc([st.name,st.city].filter(filled).join(", "))+(filled(st.notes)?' · '+esc(st.notes):'')+'</span></div><div class="act">'+telBtn(st.phone)+'<a class="btn ghost" href="#/buy">כל החנויות והמפיצים</a></div></div>';
    if(!B.length){ h+='<div class="soon"><h3>בקרוב</h3><p>רשימת הספרים תעלה כאן בקרוב.</p></div>'; main.innerHTML=h; return; }
    h+='<ul class="bks">'+B.map(function(b){return '<li>'+bookCard(b)+'</li>'}).join("")+'</ul>';
    var where=inCities(stores());
    h+='<div class="cta-band"><div><h3>רוצים לרכוש את ספרי הרב?</h3><p>'+esc("חנויות ספרים"+(where?" "+where:"")+" ומפיצים לפי אזורים.")+'</p></div><a class="btn" href="#/buy">היכן לרכוש '+ICON.arrow+'</a></div>';
    var don=donation();
    if(don) h+='<div class="cta-band"><div><h3>'+esc(don.title)+'</h3></div><a class="btn" href="'+esc(don.url)+'" target="_blank" rel="noopener">לתרומה '+ICON.arrow+'</a></div>';
    main.innerHTML=h;
  });
}
/* where the books are sold: the same sentence, shops and distributors on the "buy" page and inside every book */
function buyLead(S,D){ var where=inCities(S); return S.length? "ספרי הרב נמכרים בחנויות ספרים"+(where?" "+where:"")+(D.length?", ואפשר להזמין אותם גם דרך המפיצים לפי אזורים.":".") : D.length? "אפשר להזמין את ספרי הרב דרך המפיצים לפי אזורים." : ""; }
function storesHtml(S){ return '<ul class="stores">'+S.map(function(s){
        var addr=[s.address,s.city].filter(filled).join(", ");
        var acts=(filled(s.phone)? telBtn(s.phone) : '')+(filled(s.address)? '<a class="btn ghost ic" href="'+esc(mapHref(s))+'" target="_blank" rel="noopener">'+ICON.pin+'ניווט לחנות</a>' : '')+(filled(s.url)&&/^https?:\/\//.test(s.url)?'<a class="btn ghost" href="'+esc(s.url)+'" target="_blank" rel="noopener">לאתר החנות</a>':'');
        return '<li class="store"><div class="st-head"><span class="st-ic" aria-hidden="true">'+ICON.books+'</span><div><h3>'+esc(s.name)+'</h3>'+(addr?'<div class="st-a">'+esc(addr)+'</div>':'')+'</div></div>'+(filled(s.notes)?'<p class="st-note">'+esc(s.notes)+'</p>':'')+(acts?'<div class="act">'+acts+'</div>':'')+'</li>';
      }).join("")+'</ul>'; }
function distHtml(D){ return '<ul class="dist">'+D.map(function(d){
        return '<li><span class="d-ic" aria-hidden="true">'+ICON.pin+'</span><span class="d-area">'+esc(d.area)+'</span>'+telBtn(d.phone,"ghost")+'</li>';
      }).join("")+'</ul>'; }
/* the short line, then the client's full text: an empty line parts the paragraphs, a line between *stars* is a small heading */
function bookText(b){ var L=(filled(b.summary)?[b.summary]:[]).concat(filled(b.about)? String(b.about).split(/\n\s*\n/) : []).map(function(p){return p.trim()}).filter(filled);
  if(!L.length) return '<p><span class="wait">כאן יבוא תיאור קצר של הספר מהלקוח</span></p>';
  return L.map(function(p){ var m=/^\*([^*]+)\*$/.exec(p); return m? '<p class="bk-q">'+esc(m[1])+'</p>' : '<p>'+esc(p)+'</p>'; }).join(""); }
/* one book: its cover, what the client wrote about it, and how to buy it */
function bookView(t){
  loadData(function(){
    var B=booksList(), b=B.filter(function(x){return x.title.trim()===String(t).trim()})[0];
    if(!b){ if(B.length) missView("books","הספר לא נמצא","ייתכן שהקישור שגוי.","#/books","לכל הספרים"); else booksView(); return; }
    var S=stores(), D=distributors(), ext=buyExt(b), i=B.indexOf(b), more=B.slice(i+1).concat(B.slice(0,i)); // all the other books, from the next one on
    var h=phead("books")+crumbs(b.title,["#/books","ספרי הרב"])+'<h1>'+esc(b.title)+'</h1>'+(filled(b.subtitle)?'<p class="lead">'+esc(b.subtitle)+'</p>':'')+'</div>'+
      '<div class="bkp"><div class="card bkp-c">'+coverHTML(b)+'</div><div class="bkp-t"><section class="card"><h2>על הספר</h2>'+bookText(b)+'</section>'+
      '<section class="card buy"><h2 tabindex="-1" id="buyH">היכן לרכוש</h2>'+(ext?'<p>הרכישה מתבצעת באתר חיצוני.</p><a class="zb w" href="'+esc(b.buy_url)+'" target="_blank" rel="noopener">לרכישה</a>':'')+
      (buyLead(S,D)?'<p>'+esc(buyLead(S,D))+'</p>':'')+(S.length?'<h3>חנויות ספרים</h3>'+storesHtml(S):'')+(D.length?'<h3>מפיצים לפי אזורים</h3>'+distHtml(D):'')+'</section></div></div>'+
      (more.length?'<h2 class="sec">ספרים נוספים</h2><div class="sld">'+homeBooks(more)+'</div>':'');
    main.innerHTML=h; bindSlider();
    if(/\?buy$/.test(location.hash)) setTimeout(function(){ var e=$("#buyH"); if(e){ e.focus({preventScroll:true}); e.closest(".card").scrollIntoView({block:"start"}); } },60);
  });
}
function buyView(){
  loadData(function(){
    var S=stores(), D=distributors();
    var lead=buyLead(S,D);
    var h=phead("books")+crumbs("היכן לרכוש",["#/books","ספרי הרב"])+'<h1>היכן לרכוש את ספרי הרב</h1>'+(lead?'<p class="lead">'+esc(lead)+'</p>':'')+'</div>';
    if(S.length){
      h+='<h2 class="sec">חנויות ספרים</h2>'+storesHtml(S);
    }
    if(D.length){
      h+='<h2 class="sec">מפיצי הספרים לפי אזורים</h2><p class="sec-sub">התקשרו למפיץ באזור שלכם.</p>'+distHtml(D);
    }
    if(!S.length&&!D.length) h+='<div class="soon"><h3>בקרוב</h3><p>רשימת החנויות והמפיצים תעלה כאן בקרוב.</p></div>';
    h+='<div class="cta-band"><div><h3>ספרי הרב</h3><p>כל הספרים שחיבר הרב, במקום אחד.</p></div><a class="btn ghost" href="#/books">לרשימת הספרים '+ICON.arrow+'</a></div>';
    main.innerHTML=h;
  });
}
