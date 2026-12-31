'use strict';
// clip/domn/search-text.js: one layer of the public site (see code/readme.md)
var FINALS={"ך":"כ","ם":"מ","ן":"נ","ף":"פ","ץ":"צ"};
function norm(t){ return String(t||"").replace(/[\u0591-\u05C7]/g,"").replace(/[״"׳'`’‘“”„]/g,"").replace(/[ךםןףץ]/g,function(c){return FINALS[c]}).toLowerCase().replace(/[^\u05D0-\u05EAa-z0-9]+/g," ").trim(); }
var STOP={"של":1,"את":1,"על":1,"עם":1,"זה":1,"זו":1,"הוא":1,"היא":1,"אל":1,"כי":1,"גם":1,"או":1,"מה":1,"אם":1,"לא":1,"יש":1,"אין":1,"כל":1,"הרב":1};
var PFX="[ובהלכמש]{0,3}";
function reEsc(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); }
/* The same word in two spellings (ענוה / ענווה, יחוד / ייחוד): a double ו or י counts as one, in the query and in the text.
   SPELL: pairs that differ by a letter, each found by the other, written as norm() leaves them (no final letters) */
var SPELL=("תפלה/תפילה תפלות/תפילות תפלת/תפילת גאלה/גאולה גאלת/גאולת תקונ/תיקונ דבור/דיבור נסיונ/ניסיונ ספור/סיפור בטול/ביטול חדוש/חידוש עקר/עיקר שעור/שיעור זווג/זיווג קרבנ/קורבנ פרוש/פירוש נצוצ/ניצוצ נגונ/ניגונ רבוי/ריבוי סדור/סידור שנוי/שינוי מדה/מידה מדות/מידות מדת/מידת סבה/סיבה סבות/סיבות גהנמ/גיהנומ גיהנמ/גיהנומ אלקימ/אלוקימ אלקות/אלוקות אלהימ/אלוהימ אלהות/אלוהות צרופ/צירופ שלחנ/שולחנ חרבנ/חורבנ כפורימ/כיפורימ בטחונ/ביטחונ זכרונ/זיכרונ צבור/ציבור גמטריא/גימטריא אהרנ/אהרונ לקוטי/ליקוטי עלוי/עילוי זהר/זוהר אמתי/אמיתי")
  .split(" ").map(function(p){return p.split("/")});
function loose(s){ return reEsc(s).replace(/ו+/g,"ו{1,2}").replace(/י+/g,"י{1,2}"); }
function spellings(t){ var o=[t]; SPELL.forEach(function(p){ [0,1].forEach(function(i){ if(t.indexOf(p[i])===0) o.push(p[1-i]+t.slice(p[i].length)); }); }); return o; }
function anySpell(t){ return spellings(t).map(loose).join("|"); }
// one query term -> regex on normalized text: word start, optional Hebrew prefix letters, then the term (as a word prefix).
// f: how a word is written into it, anySpell or (only as it was typed) reEsc
function termRe(t,f){
  var alts=[f(t)];
  if(t.length>=4 && /^[ובהלכמש]/.test(t)) alts.push(f(t.slice(1)));
  if(t.length>=5 && /^(וה|וב|ול|ומ|וש|שה|שב|מה|כש|לה|בה)/.test(t)) alts.push(f(t.slice(2)));
  return new RegExp("(?:^| )"+PFX+"(?:"+alts.join("|")+")");
}
function parseQuery(q){
  var phrases=[], rest=String(q||"").replace(/["“”״]([^"“”״]{2,})["“”״]/g,function(m,p){ var n=norm(p); if(n) phrases.push(n); return " "; });
  var terms=norm(rest).split(" ").filter(function(t){return t.length>=2});
  var core=terms.filter(function(t){return !STOP[t]}); if(core.length) terms=core;
  var words=function(p){ return p.split(" ").map(function(w){return "(?:"+anySpell(w)+")"}); };
  var res=terms.map(function(t){return termRe(t,anySpell)}).concat(phrases.map(function(p){return new RegExp("(?:^| )"+PFX+words(p).join(" "))}));
  // as it was typed: these results come first
  var typed=terms.map(function(t){return termRe(t,reEsc)}).concat(phrases.map(function(p){return new RegExp("(?:^| )"+PFX+reEsc(p))}));
  var phr=terms.length>1? new RegExp("(?:^| )"+PFX+words(terms.join(" ")).join(" "+PFX)) : null;
  var show=[]; terms.forEach(function(t){ show=show.concat(spellings(t)); }); phrases.forEach(function(p){ show.push(p); if(p.indexOf(" ")<0) show=show.concat(spellings(p).slice(1)); });
  return {terms:terms, phrases:phrases, res:res, typed:typed, hl:show, phr:phr};
}
function allMatch(n,res){ for(var i=0;i<res.length;i++) if(!res[i].test(n)) return false; return res.length>0; }
function countMatch(n,res){ var c=0; for(var i=0;i<res.length;i++) if(res[i].test(n)) c++; return c; }
// highlight on the ORIGINAL text: each letter may carry niqqud, finals match their base letter, optional prefix letters
var EQ={"כ":"[כך]","מ":"[מם]","נ":"[נן]","פ":"[פף]","צ":"[צץ]"};
function hlRe(words){
  var parts=words.filter(Boolean).sort(function(a,b){return b.length-a.length}).map(function(w){
    return w.replace(/ו+/g,"ו").replace(/י+/g,"י").split("").map(function(ch){ if(ch===" ") return "[^\\u05D0-\\u05EAa-z0-9]+"; var c=(EQ[ch]||reEsc(ch))+"[\\u0591-\\u05C7״\"׳']*"; return ch==="ו"||ch==="י"? "(?:"+c+"){1,2}" : c; }).join("");
  });
  if(!parts.length) return null;
  return new RegExp("(^|[^\\u05D0-\\u05EAa-zA-Z0-9\\u0591-\\u05C7])((?:[ובהלכמש][\\u0591-\\u05C7]*){0,3})("+parts.join("|")+")","gi");
}
function hl(text,words){
  var re=hlRe(words), s=String(text||""); if(!re) return esc(s);
  var out="", last=0, m; re.lastIndex=0;
  while((m=re.exec(s))){ var st=m.index+m[1].length; out+=esc(s.slice(last,st))+"<mark>"+esc(m[2]+m[3])+"</mark>"; last=st+m[2].length+m[3].length; if(re.lastIndex===m.index) re.lastIndex++; }
  return out+esc(s.slice(last));
}
var IDX=null;
function buildIdx(){
  if(IDX) return IDX;
  IDX={sh:C.shiurim.map(function(s){
    var segT=s.segments.map(function(g){return g.title}).join(" "), segS=s.segments.map(function(g){return g.summary+" "+(g.quote||"")}).join(" "), th={};
    s.segments.forEach(function(g){(g.themes||[]).forEach(function(t){th[t]=1})});
    return {s:s, title:norm(s.title), name:norm(s.name+" "+s.seriesLabel), sum:norm(s.summary), src:norm((s.sources||[]).join(" ")), th:norm(Object.keys(th).join(" ")), segT:norm(segT), segS:norm(segS)};
  }), sg:allSegs.map(function(g){ return {g:g, title:norm(g.title), th:norm((g.themes||[]).join(" ")), body:norm(g.summary+" "+(g.quote||""))}; }),
  th:C.themes.map(function(t){return {t:t, n:norm(t.name+" "+(t.desc||""))}})};
  return IDX;
}
function scoreFields(o,res,W){ var sc=0; for(var k in W){ sc+=W[k]*countMatch(o[k],res); } return sc; }
var SW_SH={title:12,name:6,th:5,sum:4,src:3,segT:2,segS:1}, SW_SG={title:6,th:4,body:2};
