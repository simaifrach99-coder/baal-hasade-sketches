'use strict';
// shrd/domn/base.js: one layer of the public site (see code/readme.md)
var C = window.CAT || {shiurim:[],themes:[],series:[]};
var $ = function(s,el){return (el||document).querySelector(s)};
var main = $("#main");
var byId = {}; C.shiurim.forEach(function(s){byId[s.id]=s});
var allSegs = [];
function segIndex(){ allSegs=[]; C.shiurim.forEach(function(s){ s.segments.forEach(function(g,i){ g.sid=s.id; g.idx=i; allSegs.push(g); }); }); }
segIndex();
function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fmt(t){t=Math.max(0,Math.floor(t||0));var h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return (h?h+":"+(m<10?"0":""):"")+m+":"+(s<10?"0":"")+s}
function mins(t){var m=Math.round(t/60);return m<60? m+"\u00a0דק׳" : (Math.floor(m/60)+"\u00a0שע׳\u00a0"+(m%60? (m%60)+"\u00a0דק׳":""))}
function enc(s){return encodeURIComponent(s)}
function dlh(s){return s.src+'?dl=1&n='+encodeURIComponent(s.dlname)}
var ICON_PLAY='<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>';
var ICON_DL='<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
function themeOf(name){for(var i=0;i<C.themes.length;i++) if(C.themes[i].name===name) return C.themes[i]; return null}

/* ---------- player ---------- */
