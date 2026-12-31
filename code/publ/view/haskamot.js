'use strict';
// publ/view/haskamot.js: the approbations. Outside: a small painted parchment scroll (art/gvil-m.webp) with the rabbi's name and a button.
// Inside (#/haskama/<id>): the page itself as it is printed in the book, and a button at the top that opens its words above it (HSK_TX). Files: art/hsk/<id>-<n>.webp, <id>.pdf
// id, title and name as printed above each one, second name, the book, [width, height] of the pages
var HSK=[
 {id:"halban",t:'מו"ר הרה"ג המקובל',n:'ר\' חיים עזרא הכהן זצוק"ל',k:'"החלבן"',b:"מעיינות התבונה",p:[[1178,2072]]},
 {id:"biton-m",t:'מו"ר הרה"ג המקובל',n:'ר\' אהרן ביטון שליט"א',k:'"חכם אהרן"',b:"מעיינות התבונה",p:[[1134,2072]]},
 {id:"tzror",t:'מו"ר הרה"ג המקובל',n:'הרב יצחק ברוך צרור שליט"א',b:"מעיינות התבונה",p:[[1204,2072]]},
 {id:"kook",t:'הרה"צ',n:'הרב דב הכהן קוק שליט"א',k:"מטבריה",b:"תורת בעל השדה",p:[[1238,628]]},
 {id:"benshushan",t:'הרה"צ המקובל',n:'הרב שמואל בן שושן שליט"א',b:"תורת בעל השדה",p:[[1202,2087]]},
 {id:"biton-t",t:'הרה"צ המקובל',n:'הרב אהרן ביטון שליט"א',b:"תורת בעל השדה",p:[[1204,2088]]},
 {id:"shmueli",t:'הרה"ג המקובל',n:'הרב מאיר דוד שמואלי שליט"א',b:"תורת בעל השדה",p:[[1200,2087]]},
 {id:"segal",t:'הרה"ג הגדול המקובל',n:'הרב ניב סגל שליט"א',b:"תורת בעל השדה",p:[1,2,3,4,5,6,7,8,9,10,11,12,13].map(function(){return [1206,2087]})}
];
/* the words of the printed ones, letter for letter as in the books: [paragraphs, [line before the name, name] or null]. Rabbi Shmueli's is in handwriting only, so it stays a picture. Rabbi Segal's is long: hsk-segal.js */
var HSK_TX={
 "halban":[["בס\"ד הסכמה.","בא לפני הספר מעיינות התבונה אשר ליקט וחיבר עניינים קדושים מאוד לרפואת הנפש וכו' מדרושים על עץ החיים וספרים קדושים יהי רצון שיתן לרב טל נתנאל הכהן שליט\"א שמעיינותיו יפוצו חוצה ויזכה את הרבים ויצליח בכל מעשי ידיו"],["הקטן","חיים עזרא הכהן פרחיה"]],
 "biton-m":[["ראיתי את הגליונות שעשה הרב החשוב הרב נתנאל הכהן הי\"ו שעשה לזכות את הרבים וכמו שכתב רשב\"י \"בגין חיבורא דילה יפקון מגלותה\" ועשה כוונות ויחודים, וקבלה מעשית שמותר לעשות ויועילו לכמה ענינין ב\"ה ישר חילו לאוריתה ויפוצו מעיינותיו חוצה וה' יזכה אותו לחדש חידושים בכל חלקי הפרד\"ס אני מברך אותו בברכת התורה לנחת ובריאות ופרנסה ברווח בכל הישועות אמן"],["","אהרן ביטון."]],
 "tzror":[["חשון תשע\"ה","הסכמה וברכה","ספר ליקוט והדרכה לרוצה להיטהר וליכנס פנימה לקדושה, מעיין נובע מים חיים להאיר את הנשמה.","הנני לברך האילן שימשיך לתת לנו מפרותיו, לזכות הרבים בספריו ושיעוריו."],["החותם לכבוד התורה,","יצחק ברוך צרור"]],
 "kook":[["בס\"ד. לכבוד ר' נתנאל הכהן.","כבודו מעורר התפעלות קֹדש. קשה להאמין שאפשר להגיע לכך בדור זה.","כיבוד אם – ד.ב.ש","כיבוד אב – בן בוזי הכהן."],null],
 "benshushan":[["בס\"ד.","לכבוד מורנו הרב המקובל נתנאל הכהן אשר חיבר ספרים רבים.. ובכללם ספר 'בעל השדה' אשר בו דברים נפלאים לעבודת ה' יתברך בנקיות ובלי 'בלבולים', אשר זו דרך ה' האמיתית בגלות המר הזה. ויורד לנפש האדם, וזוכה המעיין בו לנקיות הנפש מיצר הרע ו'גונדא דילה'. וזוכה המעיין בו לתיקון נפשו ולבטל מעליו גזירות ב\"מ. וודאי שכל המתמיד בו יזכה לתיקון נפשו. ומחזקים (אנו) ידי המחבר שליט\"א בכל ספריו, וכל המסייע יזכה לברכות משמים וכל מילי דמיטב."],["הכותב,","שמואל בן שושן 'ביריה'."]],
 "biton-t":[["שמחתי באומרים לי על ספר של הרב נתנאל הכהן שליט\"א 'תורת בעל השדה' שכולו ממש סודות נפלאים רזין עלאין, עפ\"י חסידות רבנו נחמן מברסלב הקדֹש, והבעש\"ט הקדֹש והאר\"י הקדֹש. עם ('ביאור') 'מעשה בת המלך' שכולו ממש סודות עצומים, ומאמר 'מלך המשיח'. אשריו שזכה בזה. ונברך את בעל הספר הק', רבי נתנאל הכהן שליט\"א שיראה נחת עם כל הקהי' הקדושה וכל התלמידים."],["בברכת התורה","אהרן ביטון"]]
};
/* the long one comes from its own file, only when asked for */
function hskLong(box){ var m=function(s){ return esc(s).replace(/\{(\d+)\}/g,'<sup>$1</sup>'); };
  var put=function(){ box.innerHTML=HSK_SEGAL.b.map(function(x){ return x[0]==="h"? '<h2>'+m(x[1])+'</h2>' : '<p'+(x[0]==="m"?' class="hs-m"':'')+'>'+m(x[1])+'</p>'; }).join("")+'<h2>הערות</h2><ol>'+HSK_SEGAL.n.map(function(n){ return '<li>'+n.map(function(p){ return '<p>'+m(p)+'</p>'; }).join("")+'</li>'; }).join("")+'</ol>'; };
  if(window.HSK_SEGAL) return put(); box.innerHTML='<p>טוען…</p>';
  var s=document.createElement("script"); s.src="code/publ/view/hsk-segal.js"; s.onload=put; s.onerror=function(){ s.remove(); box.innerHTML='<p>הטקסט לא נטען. אפשר לסגור ולנסות שוב.</p>'; }; document.head.appendChild(s); }
function hskText(id){ var t=id==="segal"? [[],null] : HSK_TX[id]; if(!t) return "";
  return '<div class="hs-t" id="hsT" tabindex="-1" role="region" aria-label="ההסכמה בטקסט" hidden>'+t[0].map(function(p){ return '<p>'+esc(p)+'</p>'; }).join("")+(t[1]? '<p class="hs-s">'+esc(t[1][0])+'<b>'+esc(t[1][1])+'</b></p>' : '')+'</div>'; }
/* the books, in the order of the list, each with its own approbations */
function hskBooks(){ var by=[], at={}; HSK.forEach(function(x){ if(!at[x.b]) by.push(at[x.b]={b:x.b,l:[]}); at[x.b].l.push(x); }); return by; }
/* a section for every book: its name as a small title (tag: h2, or h3 under another title), and its sheets below */
function hskCards(tag){ return hskBooks().map(function(g){ return '<section class="kl-g"><'+tag+' class="kl-h">'+esc(g.b)+'</'+tag+'><ul class="kls">'+g.l.map(function(x){
  return '<li><a class="kl" href="#/haskama/'+x.id+'"><i class="kl-p" aria-hidden="true"></i><span class="kl-f"><small>'+esc(x.t)+'</small> <b>'+x.n.split(" ").slice(0,-1).map(esc).join(" ")+' <i>'+esc(x.n.split(" ").pop())+'</i></b>'+(x.k?' <span class="kl-k">'+esc(x.k)+'</span>':'')+' <span class="zb w">לקריאת ההסכמה</span></span></a></li>'; }).join("")+'</ul></section>'; }).join(""); }
/* the home page: one wide parchment with names only: three of each book, and nobody twice (Rabbi Aharon Biton wrote for both books); the full list and the sheets are on their own page */
function hskHonor(){
  return '<div class="hn"><div class="hn-g" aria-hidden="true"><i></i></div>'+hzObj({src:"i-quill",alt:"נוצה בקסת דיו",w:620,h:916,origin:"27.3% 75.4%",slow:1})+'<div class="hn-f"><div class="hn-h"><div><h2>הסכמות</h2><a class="zb w" href="#/haskamot">לכל ההסכמות</a></div></div><div class="hn-n">'+
    hskBooks().map(function(g){ return '<ul>'+g.l.filter(function(x){return x.id!=="biton-t"}).slice(0,3).map(function(x){ return '<li><a href="#/haskama/'+x.id+'">'+x.n.split(" ").slice(0,-1).map(esc).join(" ")+' <i>'+esc(x.n.split(" ").pop())+'</i></a></li>'; }).join("")+'</ul>'; }).join("")+'</div></div></div>'; }
/* the About page: one parchment, as wide as the text above it: a title, a line and a button that leads to the full page */
function hskGate(){ return '<div class="hn"><div class="hn-g" aria-hidden="true"><i></i></div>'+hzObj({src:"i-quill",alt:"",w:620,h:916,origin:"27.3% 75.4%",slow:1})+'<div class="hn-h"><h2>הסכמות</h2><p>הסכמות הרבנים לספרי הרב, כפי שנדפסו בספרים.</p><a class="zb w" href="#/haskamot">לכל ההסכמות</a></div></div>'; }
/* each scroll appears once, softly, when it comes into view */
function bindHsk(){ var L=document.querySelectorAll(".kl,.kd"); if(!window.IntersectionObserver){ L.forEach(function(e){e.classList.add("in")}); return; }
  var io=new IntersectionObserver(function(x){ x.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); },{threshold:.1});
  // the painting is decoded first, so a scroll never appears half drawn
  var im=new Image(), go=function(){ L.forEach(function(e){io.observe(e)}); }; im.src="art/gvil-m.webp"; im.decode().then(go,go); }
function hskList(){ main.innerHTML=phead("haskamot")+crumbs("הסכמות")+'<h1>הסכמות</h1><p class="lead">לחיצה על שם הרב פותחת את ההסכמה, כפי שנדפסה בספר.</p></div>'+hskCards("h2"); bindHsk(); }
function hskView(id){
  var i=HSK.findIndex(function(x){return x.id===id}), x=HSK[i]; if(!x) return missView("haskamot","ההסכמה לא נמצאה","ייתכן שהקישור שגוי.","#/haskamot","לכל ההסכמות");
  var go=function(d,l){ var y=HSK[(i+d+HSK.length)%HSK.length]; return '<a class="card hs-n" href="#/haskama/'+y.id+'"><small>'+l+'</small><b>'+esc(y.n)+'</b></a>'; };
  main.innerHTML=phead("haskamot")+crumbs(x.n,["#/haskamot","הסכמות"])+'<h1>'+esc(x.n)+'</h1><p class="lead">'+esc(x.t+(x.k? ", "+x.k : ""))+'. על הספר "'+esc(x.b)+'".</p><div class="hs-b"><a class="zb" href="art/hsk/'+x.id+'.pdf" target="_blank" rel="noopener">לפתיחת הקובץ</a>'+(HSK_TX[x.id]||x.id==="segal"? '<button class="zb o" type="button" id="hsB" aria-expanded="false" aria-controls="hsT">ההסכמה בטקסט</button>' : '')+'</div></div>'+hskText(x.id)+
    '<p class="kd-h">לחיצה על הדף מגדילה אותו.</p><div class="kd">'+x.p.map(function(s,j){ var u='art/hsk/'+x.id+'-'+(j+1)+'.webp', w=x.p.length>1? ", עמוד "+(j+1)+" מתוך "+x.p.length : "";
      return '<div class="kl-s"><a class="kd-p" href="'+u+'" target="_blank" rel="noopener" aria-label="הגדלת הדף'+w+'"><img src="'+u+'" width="'+s[0]+'" height="'+s[1]+'" alt="צילום ההסכמה מתוך הספר '+esc(x.b)+w+'"'+(j?' loading="lazy"':'')+'></a></div>'; }).join("")+'</div>'+
    '<nav class="hs-nav" aria-label="הסכמות נוספות">'+go(-1,"ההסכמה הקודמת")+go(1,"ההסכמה הבאה")+'</nav>';
  var b=$("#hsB"), t=$("#hsT"); if(b) b.onclick=function(){ t.hidden=!t.hidden; b.setAttribute("aria-expanded",String(!t.hidden)); if(!t.hidden){ if(id==="segal"&&!t.querySelector("ol")) hskLong(t); t.focus({preventScroll:true}); t.scrollIntoView({block:"nearest"}); } };
}
