'use strict';
// publ/view/events-join.js: one layer of the public site (see code/readme.md)
// One page for the schedule and for staying updated (#/events; the old address #/join opens it at that part). All of it comes from the control panel: events.json and links.json.
function eventsView(toJoin){
  loadData(function(){
    var R=evRegular(), U=evUpcoming();
    var h=phead("events")+crumbs("שיעורים ואירועים")+'<h1>שיעורים ואירועים קרובים</h1><p class="lead">שיעורים קבועים, שיעורים מיוחדים ואירועים עם הרב.</p></div>';
    if(U.length){
      h+='<h2 class="sec">בקרוב</h2><ul class="wk">'+U.map(function(e){return lessonCard(e,1)}).join("")+'</ul>';
    }
    if(R.length){
      h+='<h2 class="sec">שיעורים קבועים</h2>'+lessonCards();
    }
    if(!U.length&&!R.length){
      h+='<div class="soon"><h3>לוח השיעורים יעלה כאן בקרוב</h3><p>הודעות על שיעורים ואירועים נשלחות בקבוצת הוואטסאפ של הרב ובמייל.</p></div>';
    }
    var note=evNote();
    if(note) h+='<p class="ev-note"><span class="ev-note-ic" aria-hidden="true">'+ICON.talk+'</span>'+esc(note)+'</p>';
    h+=lineStrip();
    var D=driveUrl();
    h+='<h2 class="sec" id="secJoin" tabindex="-1">הצטרפות ועדכונים</h2><p class="sec-sub">הישארו מחוברים לתורת הרב: שיעורים חדשים, אירועים ופעילות הרב.</p>'+updatesCard();
    if(D) h+='<section class="join-card"><div class="cc-ic" aria-hidden="true">'+ICON.drive+'</div><div class="jc-body"><h2>'+esc(D.label||"תיקיית השיעורים בדרייב")+'</h2><p>'+esc(D.note||"כל הקלטות השיעורים, בתיקייה אחת.")+'</p><a class="btn ghost" href="'+esc(D.url)+'" target="_blank" rel="noopener">לתיקייה בדרייב '+ICON.arrow+'</a></div></section>';
    h+='<div class="cta-band">'+hzIcon("books")+'<div><h3>ספרי הרב</h3><p>חנויות ומפיצים לפי אזורים.</p></div><a class="btn ghost" href="#/buy">היכן לרכוש '+ICON.arrow+'</a></div>';
    main.innerHTML=h;
    if(toJoin) setTimeout(function(){ jumpTo("secJoin"); },60);
  });
}
