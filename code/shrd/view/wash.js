'use strict';
// shrd/view/wash.js: watercolour stains painted by the browser itself. No picture files, so a filtered internet
// connection cannot blur them. Two uses: the tops of the subject cards, and the flow of colour behind the home page.
var WASH=(function(){
  var S=256, T=null, PIG={ blue:[[34,98,184],[86,156,224]], sky:[[92,154,216],[150,200,242]], gold:[[226,148,40],[248,196,92]], wood:[[150,88,30],[218,160,88]] };
  function rnd(i){ var n=Math.sin(i*127.1+11.7)*43758.5453; return n-Math.floor(n); }
  function noise(){            // one soft tile of paint texture, made once and sampled everywhere
    if(T) return T; T=new Float32Array(S*S);
    [[4,.5],[8,.27],[16,.15],[32,.08]].forEach(function(o,k){
      var n=o[0], c=S/n;
      for(var y=0;y<S;y++) for(var x=0;x<S;x++){
        var i=x/c|0, j=y/c|0, u=x/c-i, v=y/c-j; u=u*u*(3-2*u); v=v*v*(3-2*v);
        var i1=(i+1)%n, j1=(j+1)%n, b=k*9001;
        T[y*S+x]+=o[1]*((rnd(b+j*n+i)*(1-u)+rnd(b+j*n+i1)*u)*(1-v)+(rnd(b+j1*n+i)*(1-u)+rnd(b+j1*n+i1)*u)*v);
      }
    });
    return T;
  }
  function at(x,y){           // smooth sample, x and y in tiles
    x=(x-Math.floor(x))*S; y=(y-Math.floor(y))*S;
    var i=x|0, j=y|0, u=x-i, v=y-j, i1=(i+1)&255, j1=(j+1)&255; i&=255; j&=255;
    return (T[j*S+i]*(1-u)+T[j*S+i1]*u)*(1-v)+(T[j1*S+i]*(1-u)+T[j1*S+i1]*u)*v;
  }
  function sm(t){ t=t<0?0:t>1?1:t; return t*t*(3-2*t); }
  var made=null;
  function cards(){           // four washes for the subject cards, as css variables
    if(made) return; made=1; noise();
    Object.keys(PIG).forEach(function(n,k){
      var W=600,H=200,c=document.createElement("canvas"); c.width=W; c.height=H;
      var g=c.getContext("2d"), d=g.createImageData(W,H), p=d.data, A=PIG[n][0], B=PIG[n][1], s=k*.37, o=n==="sky"||n==="wood"?.66:.7;
      for(var y=0;y<H;y++) for(var x=0;x<W;x++){
        var w=at(x/900+s,y/560+s), f=at(x/760+w*.5+s,y/420+w*.6), e=H*.8+(at(x/520+s,.3+s)-.5)*110-y;
        var edge=sm(e/(10+46*at(x/420,s+.6))), soft=Math.min(1,Math.max(0,e/114)), bl=Math.max(0,f-.52)*2.4;
        var a=o*(.38+soft*.5+(f-.5)*1.1-bl*.35+Math.exp(-Math.abs(e-9)/6)*.12)*edge*(.95+.1*rnd(y*W+x)); a=a<0?0:a>.82?.82:a;
        var t=Math.min(1,Math.max(0,.12+f*.95-soft*.25)), q=(y*W+x)*4;
        p[q]=A[0]+(B[0]-A[0])*t; p[q+1]=A[1]+(B[1]-A[1])*t; p[q+2]=A[2]+(B[2]-A[2])*t; p[q+3]=a*255;
      }
      g.putImageData(d,0,0); document.documentElement.style.setProperty("--wash-"+n,"url("+c.toDataURL("image/png")+")");
    });
  }
  /* deep paint for the series cards, always dark enough for cream letters */
  var LEA=[[[22,50,100],[50,96,160]],[[80,43,19],[136,83,40]],[[122,74,22],[158,102,38]],[[38,82,142],[66,114,172]]], bound=null;
  function covers(){
    if(bound) return; bound=1; noise();
    LEA.forEach(function(L,k){
      var W=420,H=300,c=document.createElement("canvas"); c.width=W; c.height=H; var g=c.getContext("2d"), d=g.createImageData(W,H), p=d.data, A=L[0], B=L[1], s=k*.29+.1;
      for(var y=0;y<H;y++) for(var x=0;x<W;x++){
        var w=at(x/520+s,y/520+s), f=at(x/430+w*.8,y/430+w*.7+s), e=Math.min(x,y,W-1-x,H-1-y), q=(y*W+x)*4;
        var t=(f-.3)*1.9-Math.exp(-e/26)*.55-Math.exp(-Math.abs(f-.55)/.012)*.16+(rnd(y*W+x)-.5)*.09; t=t<0?0:t>1?1:t;
        p[q]=A[0]+(B[0]-A[0])*t; p[q+1]=A[1]+(B[1]-A[1])*t; p[q+2]=A[2]+(B[2]-A[2])*t; p[q+3]=255;
      }
      g.putImageData(d,0,0); document.documentElement.style.setProperty("--lea-"+k,"url("+c.toDataURL("image/png")+")");
    });
  }
  /* one stain: [colour, x 0..1, y px, half width 0..1, half height px, strength], painted in its own small canvas */
  function stain(cv,wpx,s){
    noise(); var k=(wpx<700?160:300)/wpx, x0=cv.x0*wpx, y0=cv.y0, W=Math.max(1,Math.round((cv.x1*wpx-x0)*k)), H=Math.max(1,Math.round((cv.y1-y0)*k)); cv.width=W; cv.height=H;
    var g=cv.getContext("2d"), d=g.createImageData(W,H), p=d.data, A=PIG[s[0]][0], B=PIG[s[0]][1];
    for(var y=0;y<H;y++){ var Y=y0+y/k, dy=(Y-s[2])/s[4];
      for(var x=0;x<W;x++){
        var X=x0+x/k, dx=(X/wpx-s[1])/s[3], D0=dx*dx+dy*dy; if(D0>3.2) continue;
        var w1=at(X/1500,Y/1300), w2=at(X/1700+.4,Y/1500+.7), f=at(X/900+w1*.7,Y/800+w2*.7), e=1-Math.sqrt(D0)-(w2-.5)*.62-(f-.5)*.2; if(e<=0) continue;
        var al=s[5]*sm(e/1.05)*(.95+(f-.5)*.8); if(al<=0) continue;   // no rim: it has to melt away
        // fade before the edge of the canvas, so a stain can never end in a straight line
        al*=sm((1.75-Math.abs(dy))/.35); var t=Math.min(1,Math.max(0,.25+f*.8)), q=(y*W+x)*4;
        p[q]=A[0]+(B[0]-A[0])*t; p[q+1]=A[1]+(B[1]-A[1])*t; p[q+2]=A[2]+(B[2]-A[2])*t; p[q+3]=(al>.9?.9:al)*255*(.96+.08*rnd(y*W+x));
      } }
    g.putImageData(d,0,0);
  }
  function home(){            // one stream of colour from the entry cards to the donation: blue, honey, blue again
    var Z=function(c){ return main.querySelector(".z-"+c); }, box=document.createElement("div"); if(!Z("week")||!window.IntersectionObserver) return;
    box.className="flow"; box.setAttribute("aria-hidden","true"); main.appendChild(box); var last="", w=0, seen=[];
    // painted a little before it comes into view, then soaks slowly into the paper once it is really there
    var near=new IntersectionObserver(function(L){ L.forEach(function(e){ if(e.isIntersecting){ near.unobserve(e.target); stain(e.target,w,e.target.s); } }); },{rootMargin:"70% 0px"});
    var show=new IntersectionObserver(function(L){ L.forEach(function(e){ if(e.isIntersecting){ show.unobserve(e.target); seen[e.target.n]=1; e.target.classList.add("on"); } }); },{rootMargin:"0px 0px -22% 0px"});
    function draw(){
      if(!box.isConnected){ ro.disconnect(); near.disconnect(); show.disconnect(); return; }
      w=main.offsetWidth; var B=function(c){ var e=Z(c); return {t:e.offsetTop,h:e.offsetHeight}; };
      var a=B("ways"),k=B("week"),b=B("books"),h=B("haskama"),j=B("join"),g=B("give"),end=g.t+g.h, key=w+"/"+end; if(key===last) return; last=key;
      box.style.top=a.t+"px"; box.style.height=(end-a.t)+"px"; near.disconnect(); show.disconnect(); box.textContent=""; var Y=function(z,f){ return z.t-a.t+z.h*f; };
      // few, very large and pale: an atmosphere, not spots
      [ ["gold",.9,Y(a,.2),.75,a.h*.62,.24], ["sky",.05,Y(a,.75),.8,a.h*.6,.3],
        ["sky",.3,Y(k,.05),1.15,k.h*.62,.42], ["gold",.85,Y(k,1),1,k.h*.7,.34],
        ["gold",.3,Y(b,.62),1.15,b.h*.72,.34],
        ["sky",.2,Y(h,.5),1.1,h.h*.75,.36],
        ["gold",.85,Y(j,.6),.9,j.h*.95,.28], ["sky",.1,Y(g,.6),.85,g.h*.8,.28] ].forEach(function(s,n){
        var c=document.createElement("canvas"); c.s=s; c.n=n; c.x0=Math.max(0,s[1]-1.79*s[3]); c.x1=Math.min(1,s[1]+1.79*s[3]); c.y0=s[2]-1.75*s[4]; c.y1=s[2]+1.75*s[4]; c.width=c.height=1;
        c.style.cssText="left:"+c.x0*100+"%;width:"+(c.x1-c.x0)*100+"%;top:"+c.y0+"px;height:"+(c.y1-c.y0)+"px"; if(seen[n]) c.className="on still";
        box.appendChild(c); near.observe(c); if(!seen[n]) show.observe(c);
      });
    }
    var tm, ro=new ResizeObserver(function(){ clearTimeout(tm); tm=setTimeout(draw,250); }); ro.observe(main); draw();
  }
  return {cards:cards,covers:covers,home:home};
})();
