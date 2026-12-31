'use strict';
// shrd/view/title-fit.js: the title of an inner page stands in one line, or in two that break where the words allow it.
// A title a little too wide for one line gets smaller; a longer one is broken after "·", ":" or ",", never inside a name.
var TF_KEEP=["בעל השדה","בית מדרש","רבי נחמן","שער הגלגולים","דרכי הייחוד","חכמת לב","ספרי הרב","יראת שמים","תיקון נשמות"];
function titleFit(){ var h=document.querySelector("#main .phead h1"); if(!h) return;
  // a subject has its sign beside the words: only the words are fitted
  var ic=h.querySelector(":scope>svg"), H=h; if(ic){ h=H.querySelector(".tft"); if(!h){ h=document.createElement("span"); h.className="tft"; while(ic.nextSibling) h.appendChild(ic.nextSibling); H.appendChild(h); } } else if(h.querySelector(":not(.tf)")) return;
  var T=h.dataset.tf||h.textContent.trim(), W, f, one; if(!T) return;
  var key=T+"|"+window.innerWidth+"|"+(document.fonts?document.fonts.status:""); if(h.tfKey===key) return;
  h.style.cssText=""; H.style.cssText=""; h.textContent=T; h.dataset.tf=T;
  var P=H.parentNode, box=getComputedStyle(P); W=P.clientWidth-parseFloat(box.paddingInlineStart)-parseFloat(box.paddingInlineEnd);
  H.style.width="100%"; W=Math.min(W,H.clientWidth); H.style.width=""; if(P.classList.contains("b-about")&&window.innerWidth>900) W*=.76; /* its painting reaches further: the words end where the paper is clean */ if(ic) W-=ic.getBoundingClientRect().width+(parseFloat(getComputedStyle(H).columnGap)||0); f=parseFloat(getComputedStyle(h).fontSize); if(!(W>0)) return;
  var m=document.createElement("span"); m.style.cssText="position:absolute;visibility:hidden;white-space:nowrap;max-width:none"; h.appendChild(m);
  var wd=function(t){ m.textContent=t; return m.getBoundingClientRect().width+2; };
  one=wd(T); var phone=window.innerWidth<=900, min=phone?21:30, L=null, size=f, br=P.classList.contains("b-about")?T.lastIndexOf(" בעל השדה"):-1;
  if(br>0){ L=[T.slice(0,br),T.slice(br+1)]; size=Math.min(f,f*W/Math.max(wd(L[0]),wd(L[1]))); }   // the name of the beit midrash always has a line of its own
  else if(one>W&&W/one>=(phone?.8:.66)) size=f*W/one;
  else if(one>W){ var w=T.split(/\s+/), best=null;
    for(var i=1;i<w.length;i++){ var a=w.slice(0,i).join(" "), b=w.slice(i).join(" ");
      if(TF_KEEP.some(function(k){ var p=k.split(" "); return w[i-1].replace(/^[והלב]?(?=.{3})/,"").indexOf(p[0].slice(1))>=0&&w[i].indexOf(p[1])===0; })) continue;
      var x=Math.max(wd(a),wd(b)), c=x*(/[·:]$/.test(a)?.72:/[,.]$/.test(a)?.88:1)*(/^(על|את|של|או|·)$/.test(w[i-1])?1.4:1); if(!best||c<best.c) best={c:c,x:x,a:a,b:b}; }
    if(best){ L=[best.a.replace(/\s*·$/,""),best.b]; best.x=Math.max(wd(L[0]),wd(L[1])); size=Math.min(f,f*W/best.x); } }
  m.remove();
  if(size<min){ H.style.fontSize=min+"px"; h.tfKey=key; return; }   // a very long name of a lesson: it wraps by itself
  if(size<f) H.style.fontSize=Math.floor(size*10)/10+"px"; H.style.maxWidth="none";
  if(L){ h.textContent=""; L.forEach(function(t,i){ var s=document.createElement("span"); s.className="tf"; s.textContent=t; if(i) h.appendChild(document.createTextNode(" ")); h.appendChild(s); }); } else h.style.whiteSpace="nowrap";
  h.tfKey=key; }
new MutationObserver(titleFit).observe(document.getElementById("main"),{childList:true});
window.addEventListener("resize",titleFit); if(document.fonts){ document.fonts.ready.then(titleFit); document.fonts.addEventListener("loadingdone",titleFit); }
