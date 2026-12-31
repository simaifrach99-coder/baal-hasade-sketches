'use strict';
// publ/view/haskamot.js: the approbations. Outside: a small painted parchment scroll (art/gvil-m.webp) with the rabbi's name and a button.
// Inside (#/haskama/<id>): the page itself as it is printed in the book, never typed again. Files: art/hsk/<id>-<n>.webp, <id>.pdf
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
  main.innerHTML=phead("haskamot")+crumbs(x.n,["#/haskamot","הסכמות"])+'<h1>'+esc(x.n)+'</h1><p class="lead">'+esc(x.t+(x.k? ", "+x.k : ""))+'. על הספר "'+esc(x.b)+'".</p><a class="zb" href="art/hsk/'+x.id+'.pdf" target="_blank" rel="noopener">לפתיחת הקובץ</a></div>'+
    '<p class="kd-h">לחיצה על הדף מגדילה אותו.</p><div class="kd">'+x.p.map(function(s,j){ var u='art/hsk/'+x.id+'-'+(j+1)+'.webp', w=x.p.length>1? ", עמוד "+(j+1)+" מתוך "+x.p.length : "";
      return '<div class="kl-s"><a class="kd-p" href="'+u+'" target="_blank" rel="noopener" aria-label="הגדלת הדף'+w+'"><img src="'+u+'" width="'+s[0]+'" height="'+s[1]+'" alt="צילום ההסכמה מתוך הספר '+esc(x.b)+w+'"'+(j?' loading="lazy"':'')+'></a></div>'; }).join("")+'</div>'+
    '<nav class="hs-nav" aria-label="הסכמות נוספות">'+go(-1,"ההסכמה הקודמת")+go(1,"ההסכמה הבאה")+'</nav>';
}
