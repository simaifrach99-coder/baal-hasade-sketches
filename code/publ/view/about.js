'use strict';
// publ/view/about.js: the About page (the client's own text, word for word)
var ABOUT_T="אודות בית מדרש בעל השדה";
var ABOUT=[
 "בית מדרש \"בעל השדה\", בראשות הרב טל נתנאל כהן שליט\"א, עוסק בלימוד, בהוצאה לאור ובהפצת תורת בעל השדה - תורה ייחודית היוצאת לאור בדורנו, לאחר שהייתה שמורה במשך הדורות ליחידי סגולה שעסקו בעבודה נסתרת זו. עתה זוכה עם ישראל לגילויה, לקראת הגילוי הגדול של אור הגאולה.",
 "תורת בעל השדה מהווה נדבך חשוב בתורת הגאולה. יסודותיה נטועים בתורה ס\"ה בליקוטי מוהר\"ן, אותה גילה רבי נחמן מברסלב לאחר פטירת בנו שלמה אפרים ז\"ל. בתורה זו מגלה רבי נחמן את עניינו של בעל השדה - צדיק המופקד על רעיית נשמות ישראל ועוסק בתיקונן ובהשבתן אל שורשן.",
 "ממעיין זה יונקת עיקר תורתו של הרב. על פי תורת בעל השדה ובדרכם של רבותינו הקדושים, האר\"י הקדוש זלה\"ה והבעל שם טוב הקדוש זלה\"ה, מבאר הרב סוגיות עמוקות הנוגעות לתיקונו הפרטי של האדם ולתיקונה של האומה בכללותה.",
 "במסגרת זו מבאר הרב, על דרך הקבלה והחסידות, סוגיות יסוד משמעותיות בעבודתו הפרטית של עובד ה', ובהן מהות הנשמה וכוחות הנפש, בירור קליפת נוגה, תיקון המידות, עבודת הייחודים והדרך לקרבת ה' ולדבקות בו. ייחודה של דרך זו הוא בחיבור שבין עומק סודות התורה לבין עבודתו הפנימית והמעשית של האדם, מתוך הבנת הקשר שבין תיקונו הפרטי לבין תיקון השכינה והגאולה הכללית.",
 "במרכז משנתו של הרב בתורה הגואלת עומדת סוגיית חמש אבני הגאולה, כאשר כל אבן מייצגת צדיק הנושא תפקיד ייחודי במהלך הגאולה: משיח בן דוד, משיח בן יוסף, בעל נשמת משה רבנו, בעל השדה והצדיק הנסתר.",
 "הרב מבאר בהרחבה את מהות תפקידו של כל אחד מן הצדיקים, את הקשר הפנימי ביניהם ואת השתלבותם במהלך השלם של תיקון הבריאה וגאולת ישראל.",
 "בכך הולכת תורה ייחודית זו וסוללת את הדרך להופעת אורות הגאולה בנשמות ישראל, ומאפשרת לעוסקים בה להעמיק בהבנת תכלית עבודתם ומקומם במהלך הגאולה.",
 "יקרא הקורא ויוסיף לקח."
];
/* The words and their order are the client's; only the layout is ours. One reading line from top to bottom: the opening across the whole width, and the three paragraphs that explain it one under the other;
   a sky band for the five stones (the names are the end of the same sentence) and the line about them; the ending, and one parchment that leads to the approbations. */
/* a cut gem, drawn as the site's other signs: [outline points, tint] */
var ABOUT_G=[["16 4 32 4 44 16 44 32 32 44 16 44 4 32 4 16","#8FB6E4"],["15 3 33 3 40 10 40 38 33 45 15 45 8 38 8 10","#F3C873"],["24 3 43 14 43 34 24 45 5 34 5 14","#B5D5F0"],["10 7 38 7 46 19 24 45 2 19","#D9B48E"],["24 2 35 14 42 27 38 39 24 45 10 39 6 27 13 14","#FFFDF7"]];
function aboutGem(k){
  var n=ABOUT_G[k][0].split(" ").map(Number), o=[], i=[], l="";
  for(var j=0;j<n.length;j+=2){ var a=[n[j],n[j+1]], b=[24+(a[0]-24)*.52, 23+(a[1]-24)*.52].map(function(v){return +v.toFixed(1)}); o.push(a); i.push(b); l+="M"+a+"L"+b; }
  return '<svg viewBox="0 0 48 48" aria-hidden="true"><polygon points="'+o.join(" ")+'" fill="'+ABOUT_G[k][1]+'"/><path d="'+l+'"/><polygon class="au" points="'+i.join(" ")+'"/></svg>';
}
function aboutView(){
  var p=ABOUT.map(function(x){return '<p>'+esc(x)+'</p>'}), five=ABOUT[4], cut=five.indexOf(": ")+1, who=ABOUT[0].indexOf('שליט"א,')+7;  // the sentence opens with who stands behind the site: that part is the large line
  var stones=five.slice(cut+1).replace(/, /g,",|").replace(" והצדיק","| והצדיק").split("|").map(function(n,k){return '<span class="st">'+aboutGem(k)+'<b>'+esc(n.trim())+'</b></span>'}).join(" ");
  // each explaining paragraph opens with its own first words as a large line, so the page can be skimmed
  var op=function(i,end){ var x=ABOUT[i], c=x.indexOf(end)+end.length; return '<p><b>'+esc(x.slice(0,c))+'</b> '+esc(x.slice(c+1))+'</p>'; };
  main.innerHTML=phead("about")+crumbs("אודות")+'<h1>'+esc(ABOUT_T)+'</h1></div><div class="about-body">'+
    '<div class="ab-1"><p class="ab-lead"><b>'+esc(ABOUT[0].slice(0,who))+'</b> '+esc(ABOUT[0].slice(who+1))+'</p>'+op(1,"הגאולה.")+op(2,"הרב.")+op(3,"והחסידות,")+'</div>'+
    '<div class="bnd ab-2"><p><span class="ab-q">'+esc(five.slice(0,cut))+'</span> <span class="sts">'+stones+'</span></p>'+p[5]+'</div>'+
    '<div class="ab-3">'+p[6]+'<p class="ab-end">'+esc(ABOUT[7])+'</p></div>'+
    '</div><section class="ab-h">'+hskGate()+'</section>';
}
