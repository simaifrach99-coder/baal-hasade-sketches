'use strict';
// shrd/view/hasade-motion.js: the living book of the home page. Pages of the painted book turn (right to left
// reading: a page lifts from the left and lands on the right), and single letters rise from it.
// Drawn on one canvas over the picture; runs only while on screen, and not when motion is stopped.
var HZ_PAGE={ // measured on art/i-book.webp, in units of 774 x 458
  s:[383.600,42.400], u:[2.600,223], l:[-242.600,-15.600], r:[251,-17.500], up:[6,-225],
  edge:[[141,27],[202,11],[272,2],[333,6],[368,21],[383,42],[387,266],[359,241],[315,225],[254,224],[167,234],[77,245]] };
var HZ_LETTERS="אבגדזחטכלמנסעפצקרשת";
function hzBook(root){
  var cv=root&&root.querySelector("canvas"), im=root&&root.querySelector("img:not(.mo)"); if(!cv||!im) return;
  var calm=matchMedia("(prefers-reduced-motion:reduce)").matches, cards=root.closest(".sky").querySelectorAll("li");
  function show(){ cards.forEach(function(c){c.classList.add("in")}); }
  if(calm||!window.IntersectionObserver){ show(); return; }
  var W=1000, H=900, OX=113, OY=450, P=HZ_PAGE, N=18, on=false, last=0, turn=-1, next=900, L=[], born=0, g=cv.getContext("2d");
  function size(){ var k=Math.min(2,devicePixelRatio||1)*cv.clientWidth/W; cv.width=Math.round(W*k); cv.height=Math.round(H*k); cv._k=k; }
  function vec(a){ var c=Math.cos(a), s=Math.sin(a), b=c>0? P.l : P.r, m=Math.abs(c); return [b[0]*m+P.up[0]*s, b[1]*m+P.up[1]*s]; }
  var off=document.createElement("canvas"), o2=off.getContext("2d");
  function page(t){
    var e=t<.5? 2*t*t : 1-Math.pow(-2*t+2,2)/2, x=0, y=0, k=cv._k, d=P.u[0]*P.l[1]-P.u[1]*P.l[0];
    off.width=cv.width; off.height=cv.height;
    for(var i=0;i<N;i++){
      // the outer strips lag behind the ones by the spine, so the page bends
      var a=Math.PI*Math.max(0,Math.min(1,e*1.28-.28*(i/(N-1))*Math.sin(Math.PI*e)-.28*e)), v=vec(a), q=i/N;
      var m11=(P.u[0]*P.l[1]-v[0]*P.u[1])/d, m12=(v[0]*P.u[0]-P.u[0]*P.l[0])/d, m21=(P.u[1]*P.l[1]-v[1]*P.u[1])/d, m22=(v[1]*P.u[0]-P.u[1]*P.l[0])/d;
      var sx=P.s[0]+P.l[0]*q, sy=P.s[1]+P.l[1]*q, tx=P.s[0]+x, ty=P.s[1]+y;
      o2.save();
      o2.setTransform(k*m11,k*m21,k*m12,k*m22,k*(OX+tx-m11*sx-m12*sy),k*(OY+ty-m21*sx-m22*sy));
      o2.beginPath(); P.edge.forEach(function(p,j){ j? o2.lineTo(p[0],p[1]) : o2.moveTo(p[0],p[1]) }); o2.closePath(); o2.clip();
      // the strip itself: both long sides run along the spine, so the next strip starts exactly where this one ends
      var q0=i? q : q-.05, q1=i<N-1? q+1.15/N : q+.2, B=function(l,u){ return [P.s[0]+P.l[0]*l+P.u[0]*u, P.s[1]+P.l[1]*l+P.u[1]*u]; };
      o2.beginPath(); [B(q0,-.2),B(q1,-.2),B(q1,1.2),B(q0,1.2)].forEach(function(p,j){ j? o2.lineTo(p[0],p[1]) : o2.moveTo(p[0],p[1]) }); o2.closePath(); o2.clip();
      o2.drawImage(im,0,0,774,458);
      var sh=Math.sin(a); o2.fillStyle= a<Math.PI/2? "rgba(122,74,38,"+(.16*sh)+")" : "rgba(255,246,222,"+(.45*sh)+")"; o2.fillRect(0,0,774,458);
      o2.restore(); x+=v[0]/N; y+=v[1]/N;
    }
    g.save(); g.setTransform(1,0,0,1,0,0); g.globalAlpha=t>.92? Math.max(0,(1-t)/.08) : 1; g.drawImage(off,0,0); g.restore();
  }
  function letter(boost){ var a=Math.random(); L.push({c:HZ_LETTERS[Math.floor(Math.random()*HZ_LETTERS.length)],x:OX+222+a*330,y:OY+60+Math.random()*70,vx:(a-.5)*110,s:30+Math.random()*44,t:0,l:(boost?3.6:5.4)+Math.random()*2,w:Math.random()*6,b:Math.random()<.35}); }
  function flip(){ if(turn<0){ turn=0; for(var i=0;i<5;i++) letter(1); } }
  function frame(now){
    if(!on) return; requestAnimationFrame(frame);
    var dt=Math.min(.05,(now-last)/1000); last=now;
    if(document.documentElement.classList.contains("still")||!im.complete) return;
    var k=cv._k; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,cv.width,cv.height); g.setTransform(k,0,0,k,0,0);
    if((born-=dt)<0&&L.length<16){ letter(); born=.55; }
    g.textAlign="center";
    L=L.filter(function(p){ p.t+=dt; var q=p.t/p.l; if(q>=1) return false;
      var y=p.y-(1-(1-q)*(1-q))*(p.y-40-p.w*30), x=p.x+p.vx*p.t+Math.sin(p.t*1.3+p.w)*12, s=p.s*(.45+.55*Math.min(1,q*3));
      g.save(); g.translate(x,y); g.rotate(Math.sin(p.t*.9+p.w)*.22); g.globalAlpha=Math.min(1,q*6)*Math.min(1,(1-q)*2.2)*.9;
      g.font="700 "+s+"px 'Bona Nova',serif"; g.fillStyle=p.b? "#2A66B0" : "#C98A22"; g.fillText(p.c,0,0); g.restore(); return true; });
    if(turn>=0){ turn+=dt/1.7; if(turn>=1){ turn=-1; next=2600; } else page(turn); }
    else if((next-=dt*1000)<0) flip();
  }
  size(); addEventListener("resize",function(){ if(cv.isConnected) size(); });
  new IntersectionObserver(function(x,o){ if(!cv.isConnected){ o.disconnect(); on=false; return; }
    var v=x[x.length-1].isIntersecting; if(v&&!on){ on=true; last=performance.now(); requestAnimationFrame(frame); } else if(!v) on=false; }).observe(cv);
  // the lessons come out of the book, once
  var io=new IntersectionObserver(function(x){ x.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); },{threshold:.15});
  cards.forEach(function(c){ io.observe(c); c.addEventListener("pointerenter",flip); });
}
/* a small sound wave, its shape taken from the lesson's own name */
function hzWave(name){ var h=7, o=""; for(var i=0;i<26;i++){ h=(h*31+String(name).charCodeAt(i%name.length)*(i+3))%997; var y=6+h%26; o+='<rect x="'+i*6+'" y="'+(17-y/2)+'" width="3" height="'+y+'" rx="1.5" style="animation-delay:-'+(h%23)/10+'s"/>'; } return '<svg class="wv" viewBox="0 0 153 34" aria-hidden="true">'+o+'</svg>'; }
/* the lessons card: one page of the painted book on the stand turns slowly, and a letter or two rise from it.
   Units: i-stand.webp, 900 x 982. The page is drawn, not cut from the picture. */
function hzLeaf(cv){
  if(!cv||!window.IntersectionObserver||matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var X=180, Y=-330, W=660, A=[447,82], B=[616,248], LA=[-164,10], LB=[-155,-6], RA=[136,-20], RB=[150,-42], UP=[18,-150],
      g=cv.getContext("2d"), on=false, last=0, t=-1, wait=1.2, L=[];
  function size(){ var k=Math.min(2,devicePixelRatio||1)*cv.clientWidth/W; cv.width=Math.round(W*k); cv.height=Math.round(cv.clientHeight/cv.clientWidth*W*k); cv._k=k; }
  function v(a,l,r){ var c=Math.cos(a), s=Math.sin(a), b=c>0? l : r, m=Math.abs(c); return [b[0]*m+UP[0]*s, b[1]*m+UP[1]*s]; }
  function page(q){
    var e=q<.5? 2*q*q : 1-Math.pow(-2*q+2,2)/2, a=Math.PI*e, lag=Math.max(0,Math.min(Math.PI,a+.55*Math.sin(a))), va=v(a,LA,RA), vb=v(a,LB,RB), ca=v(lag,LA,RA), cb=v(lag,LB,RB), up=-15;
    function pt(u,o){ var x=va[0]+(vb[0]-va[0])*u, y=va[1]+(vb[1]-va[1])*u, cx=ca[0]+(cb[0]-ca[0])*u, cy=ca[1]+(cb[1]-ca[1])*u, sx=A[0]+(B[0]-A[0])*u, sy=A[1]+(B[1]-A[1])*u;
      return {s:[sx,sy],c:[sx+cx*.52,sy+cy*.52+up],e:[sx+x,sy+y],at:function(w){ var i=1-w; return [i*i*sx+2*i*w*(sx+cx*.52)+w*w*(sx+x), i*i*sy+2*i*w*(sy+cy*.52+up)+w*w*(sy+y)]; }}; }
    var p=pt(0), b=pt(1);
    g.globalAlpha=Math.min(1,q*9,(1-q)*9);
    g.beginPath(); g.moveTo(p.s[0],p.s[1]); g.quadraticCurveTo(p.c[0],p.c[1],p.e[0],p.e[1]); g.lineTo(b.e[0],b.e[1]); g.quadraticCurveTo(b.c[0],b.c[1],b.s[0],b.s[1]); g.closePath();
    var f=g.createLinearGradient(b.s[0],b.s[1],b.e[0],b.e[1]), dk=Math.sin(a); f.addColorStop(0,"#E3D2AC"); f.addColorStop(.3,"#FBF2DC"); f.addColorStop(1,a<Math.PI/2? "#EFE0BE" : "#FFFAEB");
    g.fillStyle=f; g.shadowColor="rgba(95,56,27,"+(.34*dk)+")"; g.shadowBlur=16*cv._k; g.fill(); g.shadowColor="transparent"; g.lineWidth=1.4; g.strokeStyle="#9A7A4C"; g.stroke();
    g.strokeStyle="#8A6A42"; g.lineWidth=1.5; var al=g.globalAlpha; g.globalAlpha=al*.42;
    for(var i=0;i<11;i++){ var r=pt(.1+i*.077), w0=.14, w1=i%4===3? .62 : .88; g.beginPath(); for(var j=0;j<=6;j++){ var z=r.at(w0+(w1-w0)*j/6); j? g.lineTo(z[0],z[1]) : g.moveTo(z[0],z[1]); } g.stroke(); }
    g.globalAlpha=1;
  }
  function letter(){ L.push({c:HZ_LETTERS[Math.floor(Math.random()*HZ_LETTERS.length)],x:430+Math.random()*190,y:110+Math.random()*40,s:44+Math.random()*22,t:0,l:5.5+Math.random()*1.5,w:Math.random()*6,b:Math.random()<.5}); }
  function frame(now){
    if(!on) return; requestAnimationFrame(frame); var dt=Math.min(.05,(now-last)/1000); last=now;
    if(document.documentElement.classList.contains("still")) return;
    var k=cv._k; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,cv.width,cv.height); g.setTransform(k,0,0,k,-X*k,-Y*k);
    if(t>=0){ var was=t; t+=dt/3.4; if(was<.45&&t>=.45) letter(); if(was<.8&&t>=.8) letter(); if(t>=1){ t=-1; wait=3.4; } else page(t); } else if((wait-=dt)<0) t=0;
    g.textAlign="center"; L=L.filter(function(p){ p.t+=dt; var q=p.t/p.l; if(q>=1) return false;
      g.save(); g.translate(p.x+Math.sin(p.t*.9+p.w)*14,p.y-q*330); g.rotate(Math.sin(p.t*.7+p.w)*.16); g.globalAlpha=Math.min(1,q*5)*Math.min(1,(1-q)*2)*.85;
      g.font="700 "+p.s+"px 'Bona Nova',serif"; g.fillStyle=p.b? "#2A66B0" : "#B0741A"; g.fillText(p.c,0,0); g.restore(); return true; });
  }
  size(); addEventListener("resize",function(){ if(cv.isConnected&&cv.clientWidth) size(); });
  new IntersectionObserver(function(x,o){ if(!cv.isConnected){ o.disconnect(); on=false; return; } var s=x[x.length-1].isIntersecting; if(s&&!on){ on=true; last=performance.now(); requestAnimationFrame(frame); } else if(!s) on=false; }).observe(cv);
}
