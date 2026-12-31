'use strict';
// lesn/view/pray.js: the lessons banner comes alive: six people sway in prayer, each at his own pace, and the room behind them stands still.
// Three pictures: the banner itself, the empty room (only where someone stands), and one matte for each person.
// All of them face the holy ark. Order is back to front. foot/head: y in the banner; x: sway to the side, y: bow; t: seconds for one sway; o: where it starts; m: picture and channel of the matte.
var PRAY=[
 {foot:753,head:392,x:11,y:11,t:3.3,o:.6,m:"a.b"},
 {foot:545,head:388,x:13,y:7,t:3.1,o:.8,m:"b.g"},
 {foot:843,head:364,x:15,y:14,t:2.9,o:.35,m:"a.g"},
 {foot:914,head:344,x:30,y:9,t:4.1,o:.15,m:"b.r"},
 {foot:942,head:372,x:27,y:11,t:3.4,o:.5,m:"b.b"},
 {foot:972,head:348,x:19,y:16,t:3.6,o:0,m:"a.r"}];
var PRAY_SIZE=.4, PRAY_SLOW=1.1; // how much of the sway above is used, and how many times slower: small, but at a natural pace
function prayStart(){
  var box=main.querySelector(".b-lessons .ph-in"), im=box&&box.querySelector("img");
  if(!im||matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var W=1500,H=830,TOP=180,c=document.createElement("canvas"); c.width=W; c.height=H;
  var g=c.getContext("webgl",{premultipliedAlpha:true,alpha:true}); if(!g) return;
  var pic=function(s){ var i=new Image(); i.src="art/w-ban-lessons-"+s+".webp"; return i.decode().then(function(){ return i; }); };
  Promise.all([im.decode(),pic("room"),pic("men")]).then(function(r){
    if(!c.isConnected&&!im.isConnected) return;
    var fs="precision highp float;varying vec2 v;uniform sampler2D P,E,M;uniform vec4 F[6];"+
     "void one(vec4 f,int k,inout vec3 o){float h=clamp((f.x-v.y)/(f.x-f.y),0.,1.05);vec2 p=v-f.zw*pow(h,1.45),q=vec2(p.x/1500.,(p.y-180.)/1660.);vec3 a=texture2D(M,q).rgb,b=texture2D(M,q+vec2(0.,.5)).rgb;"+
     "float m=k==0?a.b:k==1?b.g:k==2?a.g:k==3?b.r:k==4?b.b:a.r;o=mix(o,texture2D(P,p/vec2(3000.,1100.)).rgb,m);}"+
     "void main(){vec3 o=texture2D(E,vec2(v.x/1500.,(v.y-180.)/830.)).rgb;"+PRAY.map(function(f,i){ return "one(F["+i+"],"+i+",o);"; }).join("")+
     "float e=smoothstep(0.,16.,min(1500.-v.x,min(v.y-180.,1010.-v.y)));gl_FragColor=vec4(o*e,e);}";
    var sh=function(t,s){ var o=g.createShader(t); g.shaderSource(o,s); g.compileShader(o); return o; }, pr=g.createProgram();
    g.attachShader(pr,sh(g.VERTEX_SHADER,"attribute vec2 a;varying vec2 v;void main(){v=vec2((a.x*.5+.5)*1500.,(.5-a.y*.5)*830.+180.);gl_Position=vec4(a,0.,1.);}"));
    g.attachShader(pr,sh(g.FRAGMENT_SHADER,fs)); g.bindAttribLocation(pr,0,"a"); g.linkProgram(pr);
    if(!g.getProgramParameter(pr,g.LINK_STATUS)) return; // the still painting stays
    g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    [[im,"P"],[r[1],"E"],[r[2],"M"]].forEach(function(x,n){ g.activeTexture(g.TEXTURE0+n); g.bindTexture(g.TEXTURE_2D,g.createTexture());
      [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T].forEach(function(k){ g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE); }); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
      g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,x[0]); g.uniform1i(g.getUniformLocation(pr,x[1]),n); });
    var u=g.getUniformLocation(pr,"F[0]"), T=0, last=0, on=false;
    function draw(){ var a=[]; PRAY.forEach(function(f){ var q=T/(f.t*PRAY_SLOW)+f.o, e=Math.sin(6.2832*q), b=Math.sin(6.2832*q-.7), k=(.84+.16*Math.sin(q*1.13+f.o*9))*Math.min(1,T/2.4)*PRAY_SIZE; // one round flow with no stop at the ends: the bow follows a little after the sway; begins from the still painting
      a.push(f.foot,f.head,f.x*e*k,f.y*(.5+.5*b)*k); }); g.uniform4fv(u,new Float32Array(a)); g.drawArrays(g.TRIANGLES,0,3); }
    function tick(n){ if(!on||!c.isConnected){ on=false; return; } requestAnimationFrame(tick); if(n-last<15) return;
      var d=Math.min(.06,(n-last)/1000); last=n; if(document.documentElement.classList.contains("still")) return; T+=d; draw(); }
    draw(); box.appendChild(c);
    new IntersectionObserver(function(x,o){ if(!c.isConnected){ o.disconnect(); var l=g.getExtension("WEBGL_lose_context"); if(l) l.loseContext(); return; }
      var s=x[x.length-1].isIntersecting; if(s&&!on){ on=true; last=performance.now(); requestAnimationFrame(tick); } else if(!s) on=false; }).observe(c);
    c.dataset.ok=1;
  }).catch(function(){ /* no picture: the still painting stays */ });
}
