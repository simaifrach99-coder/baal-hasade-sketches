'use strict';
// clip/domn/search-text.js: one layer of the public site (see code/readme.md)
var FINALS={"ך":"כ","ם":"מ","ן":"נ","ף":"פ","ץ":"צ"};
function norm(t){ return String(t||"").replace(/[\u0591-\u05C7]/g,"").replace(/[״"׳'`’‘“”„]/g,"").replace(/[ךםןףץ]/g,function(c){return FINALS[c]}).toLowerCase().replace(/[^\u05D0-\u05EAa-z0-9]+/g," ").trim(); }
var STOP={"של":1,"את":1,"על":1,"עם":1,"זה":1,"זו":1,"הוא":1,"היא":1,"אל":1,"כי":1,"גם":1,"או":1,"מה":1,"אם":1,"לא":1,"יש":1,"אין":1,"כל":1,"הרב":1};
var PFX="[ובהלכמש]{0,3}";
function reEsc(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); }
// one query term -> regex on normalized text: word start, optional Hebrew prefix letters, then the term (as a word prefix)
function termRe(t){
  var alts=[reEsc(t)];
  if(t.length>=4 && /^[ובהלכמש]/.test(t)) alts.push(reEsc(t.slice(1)));
  if(t.length>=5 && /^(וה|וב|ול|ומ|וש|שה|שב|מה|כש|לה|בה)/.test(t)) alts.push(reEsc(t.slice(2)));
  return new RegExp("(?:^| )"+PFX+"(?:"+alts.join("|")+")");
}
function parseQuery(q){
  var phrases=[], rest=String(q||"").replace(/["“”״]([^"“”״]{2,})["“”״]/g,function(m,p){ var n=norm(p); if(n) phrases.push(n); return " "; });
  var terms=norm(rest).split(" ").filter(function(t){return t.length>=2});
  var core=terms.filter(function(t){return !STOP[t]}); if(core.length) terms=core;
  var res=terms.map(termRe).concat(phrases.map(function(p){return new RegExp("(?:^| )"+PFX+reEsc(p))}));
  var phr=terms.length>1? new RegExp("(?:^| )"+PFX+terms.map(reEsc).join(" "+PFX)) : null;
  return {terms:terms, phrases:phrases, res:res, hl:terms.concat(phrases), phr:phr};
}
function allMatch(n,res){ for(var i=0;i<res.length;i++) if(!res[i].test(n)) return false; return res.length>0; }
function countMatch(n,res){ var c=0; for(var i=0;i<res.length;i++) if(res[i].test(n)) c++; return c; }
// highlight on the ORIGINAL text: each letter may carry niqqud, finals match their base letter, optional prefix letters
var EQ={"כ":"[כך]","מ":"[מם]","נ":"[נן]","פ":"[פף]","צ":"[צץ]"};
function hlRe(words){
  var parts=words.filter(Boolean).sort(function(a,b){return b.length-a.length}).map(function(w){
    return w.split("").map(function(ch){ if(ch===" ") return "[^\\u05D0-\\u05EAa-z0-9]+"; return (EQ[ch]||reEsc(ch))+"[\\u0591-\\u05C7״\"׳']*"; }).join("");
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
