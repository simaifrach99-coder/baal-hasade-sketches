'use strict';
// clip/infr/transcripts.js: one layer of the public site (see code/readme.md)
/* ---------- transcripts (lazy) ---------- */
window.TX=window.TX||{};
var txWait={};
/* cb(lines, failed): failed is true when the file did not arrive, so an empty transcript is not taken for a failure */
function loadTx(sid,cb){
  if(window.TX[sid]) return cb(window.TX[sid]);
  (txWait[sid]=txWait[sid]||[]).push(cb);
  if(txWait[sid].length>1) return;
  var sc=document.createElement("script"); sc.src="trns/"+byId[sid].tx+".js";
  sc.onload=function(){ var l=txWait[sid]; delete txWait[sid]; l.forEach(function(f){f(window.TX[sid]||[],!window.TX[sid])}); };
  sc.onerror=function(){ var l=txWait[sid]; delete txWait[sid]; l.forEach(function(f){f([],true)}); };
  document.head.appendChild(sc);
}
function hiliteTx(t){
  var box=$(".tx"); if(!box||box.dataset.sid!==cur.sid) return;
  var lns=box.querySelectorAll(".ln"), best=null;
  for(var i=0;i<lns.length;i++){ if(+lns[i].dataset.t<=t) best=lns[i]; else break; }
  var old=box.querySelector(".ln.now"); if(old!==best){ if(old) old.classList.remove("now"); if(best) best.classList.add("now"); }
}

/* ---------- views ---------- */
