'use strict';
// publ/view/song.js: the song on the home page. A watercolour field (art/w-song.webp) shown through a small shader.
// It stands still; while the song plays, its furrows move like strings, by the sound itself.
var SONG={ au:null, an:null, bins:null, lv:new Float32Array(7) };
function songHtml(){
  return '<section class="z z-song" aria-labelledby="sgH"><canvas id="sgK" class="sg-sky" aria-hidden="true"></canvas><div class="sg-t"><p class="sg-e">השיר</p><h2 id="sgH">בעל השדה</h2>'+
    '<div class="sg-b"><button type="button" class="zb" id="sgB" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pl" d="M7 4.500v15l12.500-7.500z"/><path class="ps" d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z"/></svg><span>להאזנה לשיר</span></button><a class="zb o" href="#/song">למילות השיר</a></div>'+
    '<div class="sg-m" id="sgM" hidden><span id="sgN">0:00</span><input id="sgS" type="range" min="0" max="1000" value="0" aria-label="מיקום בשיר"><span id="sgD"></span></div><div class="kr" id="sgL" aria-hidden="true"></div><p class="sg-x" id="sgX" role="alert"></p></div><canvas id="sgC" aria-hidden="true"></canvas></section>'; }
var SONG_ART="art/w-song.webp";
var SONG_FS=[
"precision highp float;uniform vec2 R;uniform float T,E;uniform float A[7];uniform sampler2D I;",
"float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}",
"float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
"float fb(vec2 p){return .55*n(p)+.3*n(p*2.1+5.)+.15*n(p*4.3+9.);}",
// the canvas shows the lower 64% of the picture; v runs from its top, k is the depth inside the field (0 horizon, 1 near)
"void main(){float y=1.-gl_FragCoord.y/R.y,v=.36+.64*y,K=R.x/(R.y/.64*2.357),X=.5+(gl_FragCoord.x/R.x-.5)*K,k=(v-.50)/.50,am=0.;",
"for(int i=0;i<7;i++)am+=A[i]*max(0.,1.-abs(clamp(k,0.,1.)*6.-float(i)));",
// the furrows sway like strings: far ones by the high notes, near ones by the low notes
"float g=am*smoothstep(.02,.16,k)*(.22+k);",
"vec2 m=vec2(.021*sin(k*8.-T*1.5+X*4.)+.006*sin(k*19.-T*2.3+X*9.),.020*sin(X*9.-T*1.25+k*4.))*g;",
// a light wind in the trees along the field's far edge: the trunks stand on the ground, the tops lean, each group in its own time
"float tr=smoothstep(.503,.455,v)*smoothstep(.372,.425,v)*E,ti=n(vec2(X*13.,3.))*6.283;m.x+=tr*(.0040*sin(T*1.25+ti)+.0014*sin(T*2.6+ti*2.));",
"vec3 c=texture2D(I,vec2(X,v)+m).rgb/vec3(.992,.965,.920);c=min(c,vec3(1.));float co=smoothstep(-.05,.10,c.b-c.r),pm=smoothstep(.05,.22,1.-min(c.r,min(c.g,c.b)));",
// light that runs over the field with the voice, and opens on the horizon
"float li=am*pow(.5+.5*sin(k*5.-T*.7+X*3.),2.)*smoothstep(0.,.1,k);c=mix(c,vec3(1.,.93,.70),li*.5*(1.-min(c.r,min(c.g,c.b))));",
"vec2 q=vec2((X-.5)*2.1,(v-.50)*5.);c*=mix(vec3(1.),vec3(1.,.86,.56),exp(-dot(q,q))*(.10+.10*E)*(1.-.75*co)*smoothstep(.40,.55,v));",
// while the song plays the hero's own field colours pass over the gold in slow waves along the furrows: grass green, honey, pale straw. The green comes in gradually
"float fd=smoothstep(.505,.56,v)*E*pm*(1.-.8*co),gr=smoothstep(1.,16.,T),wx=X*2.4+.35*sin(k*4.-T*.35),g1=smoothstep(.36,.60,fb(vec2(wx-T*.05,k*2.6-T*.20))),g2=smoothstep(.50,.74,fb(vec2(wx*1.2+7.,k*3.+T*.17))),g3=smoothstep(.52,.76,fb(vec2(wx+15.+T*.06,k*3.4-T*.24)));",
"c=mix(c,c*vec3(1.02,1.09,1.32),g3*.8*fd);c=mix(c,c*vec3(.97,.87,.70),g2*.5*fd);c=mix(c,c*vec3(.74,.90,.78),g1*(.35+.6*gr)*fd);",
// soft sky-blue clouds, like the ones on the ridge: behind the hills, and where the field ends. They drift with the song
"float cl=fb(vec2(X*3.2-T*.05,v*5.+2.)),lo=smoothstep(.60,.98,v+.10*(cl-.5)),hi=smoothstep(.56,.45,v)*smoothstep(.36,.44,v)*smoothstep(.30,.70,cl);",
// the blues are the clouds' own (measured from w-ridge). The field first pales to paper and only then takes the blue, so the gold never turns grey
"vec3 sk=mix(vec3(.86,.93,1.),vec3(.70,.83,1.),smoothstep(.25,.75,cl));c=mix(c,vec3(1.),lo);c*=mix(vec3(1.),mix(vec3(.90,.955,1.),vec3(.83,.913,1.),cl),lo*lo);c=mix(c,sk,hi*.4*(1.-pm*.7));",
// paint over the page's own paper: white becomes see-through
// the view itself changes a little while the song plays: mist crosses the hills, cloud shadows cross the field, and the day turns from morning blue to gold and back
"float mi=smoothstep(.40,.72,fb(vec2(X*4.-T*.16,v*9.+T*.03)))*smoothstep(.40,.45,v)*smoothstep(.56,.49,v);c=mix(c,vec3(1.,.985,.95),mi*.28*E);",
"float sh=smoothstep(.50,.74,fb(vec2(X*2.6-T*.11+3.,v*3.4)))*smoothstep(.50,.60,v);c=mix(c,c*mix(vec3(.93,.86,.76),vec3(.80,.89,1.),co),sh*.3*E*pm);",
"float da=.5-.5*cos(T*.16);c=mix(c,c*mix(vec3(1.),vec3(1.,.95,.84),da),E*pm*.8*(1.-.7*co));",
// solid paint where there is colour, so the drifting wash behind the page never tints the gold
"float a=1.-min(c.r,min(c.g,c.b)),w=smoothstep(.02,.09,a)*step(0.,X)*step(X,1.)*smoothstep(.36,.46,v);",
// the field melts into the page: softly at both sides and at the bottom, with an uneven, watery line
"float ed=.10*(fb(vec2(X*7.,v*7.))-.5);w*=smoothstep(.0,.20,min(X,1.-X)+ed*.8)*smoothstep(1.,.80,v+ed);float op=smoothstep(.0,.26,a)*w;gl_FragColor=vec4(c*vec3(.990,.962,.912)*op,op);}"].join("\n");

/* the air above the field: faint stains of colour in the clouds' own blues (measured from w-ridge; she asked for much weaker than clouds). While the song plays they drift, and a little warm light opens from the horizon */
var SKY_FS=[
"precision highp float;uniform vec2 R;uniform float T,E,V;",
"float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}",
"float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
// only wide, slow shapes: stains of wet colour, with no cloud outlines
"float fb(vec2 p){return .74*n(p)+.26*n(p*1.9+5.);}",
"void main(){vec2 u=gl_FragCoord.xy/R;float W=R.x/R.y;float xr=clamp(W*.85,2.6,3.9);vec2 p=vec2(u.x*xr+11.3,u.y*xr/W*1.6+2.6);",
"vec2 w=vec2(fb(p*.7+T*.03),fb(p*.7+8.-T*.025));float c=fb(p+w*.9+vec2(-T*.05,T*.01)),d=fb(p*1.25-w*.7+vec2(-T*.075,4.));",
"float a=smoothstep(.40,.70,c),b=smoothstep(.44,.74,d);",
"vec3 col=mix(vec3(.80,.89,.985),vec3(.68,.82,.97),a);float al=(a*.46+b*.22)*(.34+.66*E);",
// the light: a breath of warm gold from the middle of the horizon, with the voice
"vec2 q=vec2((u.x-.5)*W*.5,(u.y-.02)*1.2);float g=exp(-dot(q,q)*2.2)*E*(.13+.12*V);",
"col=mix(col,vec3(1.,.92,.74),clamp(g*2.6,0.,.75));al=clamp(al+g*.5,0.,.5);",
"float e=.12*(w.y-.5);al*=smoothstep(0.,.34,1.-u.y+e)*smoothstep(0.,.14,min(u.x,1.-u.x)+e*.6)*smoothstep(0.,.16,u.y);gl_FragColor=vec4(col*al,al);}"].join("\n");
function songSky(cv){ var gl=cv&&cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false}); if(!gl) return function(){};
  var pr=gl.createProgram(), U={}, was=[0,0,0]; [[gl.VERTEX_SHADER,"attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"],[gl.FRAGMENT_SHADER,SKY_FS]].forEach(function(x){ var s=gl.createShader(x[0]); gl.shaderSource(s,x[1]); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) console.warn("sky:",gl.getShaderInfoLog(s)); gl.attachShader(pr,s); });
  gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return function(){};
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); var lo=gl.getAttribLocation(pr,"p"); gl.enableVertexAttribArray(lo); gl.vertexAttribPointer(lo,2,gl.FLOAT,false,0,0); ["R","T","E","V"].forEach(function(k){ U[k]=gl.getUniformLocation(pr,k); });
  function draw(t,e,v){ was=[t,e,v]; if(!cv.width) return; gl.viewport(0,0,cv.width,cv.height); gl.uniform2f(U.R,cv.width,cv.height); gl.uniform1f(U.T,t); gl.uniform1f(U.E,e); gl.uniform1f(U.V,v); gl.drawArrays(gl.TRIANGLES,0,3); }
  // clouds are soft, so half the size is enough and keeps phones cool
  new ResizeObserver(function(){ var r=cv.getBoundingClientRect(), k=Math.min(.6,800/Math.max(1,r.width)), w=Math.round(r.width*k), h=Math.round(r.height*k); if(w&&(w!==cv.width||h!==cv.height)){ cv.width=w; cv.height=h; draw(was[0],was[1],was[2]); } }).observe(cv);
  return draw; }

/* move to second t. Where the server cannot send part of a file, the whole recording is fetched once and then any point can be reached */
SONG.to=function(t){ var A=SONG.au; if(!A) return; var k=A.seekable, ok=k.length&&k.end(k.length-1)>=t; SONG.want=t;
  if(ok||SONG.blob){ A.currentTime=t; SONG.want=null; return; } if(SONG.get) return;
  SONG.get=fetch(A.currentSrc||A.src).then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(b){ var go=!A.paused; SONG.blob=1; A.src=URL.createObjectURL(b);
    A.addEventListener("loadedmetadata",function(){ A.currentTime=SONG.want||0; SONG.want=null; if(go) A.play(); },{once:true}); }).catch(function(){ SONG.want=null; SONG.get=null; }); };
/* the client's words and the second of every word: loaded once, for both players */
var SONG_W=null, SONG_T=null;
function songWords(){ return SONG.wp||(SONG.wp=Promise.all([fetch("song/words.json",{cache:"no-cache"}).then(function(r){ return r.json(); }), fetch("song/times.json",{cache:"no-cache"}).then(function(r){ return r.json(); }).catch(function(){ return {}; })]).then(function(j){ SONG_W=j[0]; SONG_T=j[1].verses||[]; },function(e){ SONG.wp=null; throw e; })); }
function songNow(){ return SONG.want!=null?SONG.want:SONG.au?SONG.au.currentTime:0; }
/* under the player: only the line being sung, as it looks in the full text. It comes when its first word is sung, never earlier, and stays until the next one */
function songRun(el){ var L=null, at=-2, W=[];
  return function(){ if(!SONG_W) return; if(!L){ L=[]; SONG_T.forEach(function(v,a){ (v||[]).forEach(function(t,b){ var w=SONG_W.verses[a]&&SONG_W.verses[a][b]; if(t&&w&&w.split(" ").length===t.length-1) L.push({t:t,w:w.split(" "),c:songChorus(SONG_W.verses[a])}); }); }); }
    var t=songNow(), i=-1, k; for(k=0;k<L.length&&L[k].t[0]<=t;k++) i=k; if(i===L.length-1&&i>=0&&t>L[i].t[L[i].t.length-1]+2) i=-1;
    el.classList.toggle("on",i>=0);
    if(i!==at){ at=i; if(L[i]){ el.innerHTML='<p'+(L[i].c?' class="ch"':'')+'>'+L[i].w.map(function(x){ return '<i>'+esc(x)+'</i>'; }).join(" ")+'</p>'; W=[].slice.call(el.querySelectorAll("i")); } else W=[]; }
    if(L[i]) songLit(W,L[i].t,t); }; }
function songChorus(v){ return /^בעל השדה,/.test(v[0].replace(/[\u0591-\u05C7]/g,"")); }
function songLit(W,T,t){ W.forEach(function(x,n){ var c=t<T[n]?"":t<T[n+1]?"on":"was"; if(x.className!==c) x.className=c; }); }
function songOn(){ return !!SONG.au&&!SONG.au.paused; }
/* the sound's levels, for the field; made once, on the first tap on play */
function songSound(){ if(SONG.cx) return; try{ var AC=window.AudioContext||window.webkitAudioContext, c=SONG.cx=new AC(), s=c.createMediaElementSource(SONG.au); SONG.an=c.createAnalyser(); SONG.an.fftSize=512; SONG.an.smoothingTimeConstant=.75; SONG.bins=new Uint8Array(256); s.connect(SONG.an); SONG.an.connect(c.destination); }catch(e){ SONG.an=null; } }
/* the living field on a canvas (the home page and the song's page). Returns what sets it moving */
function songField(cv,kv){ var sky=songSky(kv);
  var calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
  var gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false}), U={}, raf=0, en=0, t=0, was=0, ok=0;
  if(gl&&1){
    var pr=gl.createProgram(); [[gl.VERTEX_SHADER,"attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"],[gl.FRAGMENT_SHADER,SONG_FS]].forEach(function(x){
      var s=gl.createShader(x[0]); gl.shaderSource(s,x[1]); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) console.warn("song:",gl.getShaderInfoLog(s)); gl.attachShader(pr,s); });
    gl.linkProgram(pr); if(gl.getProgramParameter(pr,gl.LINK_STATUS)){ gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr,0,"p"); var lo=gl.getAttribLocation(pr,"p"); gl.enableVertexAttribArray(lo); gl.vertexAttribPointer(lo,2,gl.FLOAT,false,0,0);
      ["R","T","E","A"].forEach(function(k){ U[k]=gl.getUniformLocation(pr,k); }); } else gl=null; } else gl=null;
  var im=new Image(); im.onload=function(){ if(!gl){ cv.style.background="url("+SONG_ART+") 50% 100%/max(100%,900px) auto no-repeat"; return; }
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im); [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(function(x){ gl.texParameteri(gl.TEXTURE_2D,x[0],x[1]); }); ok=1; paint(); };
  new IntersectionObserver(function(e,o){ if(e.some(function(x){ return x.isIntersecting; })){ o.disconnect(); im.src=SONG_ART; } },{rootMargin:"900px"}).observe(cv);
  function paint(){ if(!gl||!ok) return; gl.viewport(0,0,cv.width,cv.height); gl.uniform2f(U.R,cv.width,cv.height); gl.uniform1f(U.T,t); gl.uniform1f(U.E,en); gl.uniform1fv(U.A,SONG.lv); gl.drawArrays(gl.TRIANGLES,0,3); sky(t,en,(SONG.lv[2]+SONG.lv[3]+SONG.lv[4])/3); }
  function size(){ var r=cv.getBoundingClientRect(), k=Math.min(window.devicePixelRatio||1,1.5,1700/Math.max(1,r.width)), w=Math.round(r.width*k), h=Math.round(r.height*k); if(w&&(w!==cv.width||h!==cv.height)){ cv.width=w; cv.height=h; paint(); } }
  function frame(now){
    raf=0; if(!cv.isConnected) return; var dt=Math.min(.05,(now-was)/1000||.016), go=songOn(), top=0; was=now; t+=dt;
    if(SONG.an&&go) SONG.an.getByteFrequencyData(SONG.bins);
    for(var i=0;i<7;i++){ var v=0; if(go){ if(SONG.an){ var a=[2,5,9,16,28,48,80][6-i], b=[5,9,16,28,48,80,130][6-i]; for(var j=a;j<b;j++) v+=SONG.bins[j]; v=Math.pow(v/(b-a)/255,1.6)*1.5; } else v=.45+.3*Math.sin(t*(2+i*.4)+i); }
      SONG.lv[i]+=(Math.min(1,v)-SONG.lv[i])*(go?.045:.025); top=Math.max(top,SONG.lv[i]); }
    en+=((go?1:0)-en)*.03; if(!document.querySelector("html.still,body.still")) paint(); if(go||top>.004||en>.01) raf=requestAnimationFrame(frame); }
  new ResizeObserver(size).observe(cv); size();
  return function(){ if(!calm&&!raf){ was=performance.now(); raf=requestAnimationFrame(frame); } }; }
function songBind(){
  var cv=$("#sgC"), bt=$("#sgB"), ms=$("#sgM"), sk=$("#sgS"); if(!cv) return; var run=songField(cv,$("#sgK")), line=songRun($("#sgL"));
  function tick(){ if(!cv.isConnected||!songOn()) return; line(); requestAnimationFrame(tick); }
  function face(){ var go=songOn(), f=function(s){ s=Math.floor(s||0); return Math.floor(s/60)+":"+("0"+s%60).slice(-2); }; bt.setAttribute("aria-pressed",!!go); bt.classList.toggle("on",!!go); bt.querySelector("span").textContent=go?"עצירה":"להאזנה לשיר";
    var d=SONG.au&&SONG.au.duration||0, at=SONG.want!=null?SONG.want:SONG.au?SONG.au.currentTime:0;
    if(SONG.au&&isFinite(d)&&d&&(go||at>0)){ ms.hidden=false; $("#sgX").textContent=""; $("#sgN").textContent=f(at); $("#sgD").textContent=f(d); if(!sk.drag) sk.value=at/d*1000; sk.style.setProperty("--p",sk.value/10+"%"); sk.setAttribute("aria-valuetext",f(at)+" מתוך "+f(d)); } }
  bt.onclick=function(){
    if(!SONG.au){ SONG.au=new Audio("song/baal-hasade.mp3"); audio.addEventListener("play",function(){ SONG.au.pause(); }); }
    songSound();
    var A=SONG.au; A.onplay=A.onpause=A.onended=A.ontimeupdate=function(e){ if(!cv.isConnected) return A.pause(); face(); line(); if(e.type==="play") songWords().then(tick,function(){}); };
    if(A.paused){ audio.pause(); if(SONG.cx) SONG.cx.resume(); var p=A.play(); if(p&&p.catch) p.catch(function(){ $("#sgX").textContent="ההקלטה לא נטענה. נסו שוב."; }); run(); } else A.pause(); };
  sk.oninput=function(){ var d=SONG.au&&SONG.au.duration; if(!d) return; sk.drag=1; sk.style.setProperty("--p",sk.value/10+"%"); var t=sk.value/1000*d; $("#sgN").textContent=Math.floor(t/60)+":"+("0"+Math.floor(t%60)).slice(-2); };
  sk.onchange=function(){ sk.drag=0; var d=SONG.au&&SONG.au.duration; if(d) SONG.to(sk.value/1000*d); line(); };
  if(SONG.au) SONG.au.pause(); }
