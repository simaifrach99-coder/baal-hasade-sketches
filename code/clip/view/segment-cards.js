'use strict';
// clip/view/segment-cards.js: one layer of the public site (see code/readme.md)
function segCard(g, n, opts){
  var s=byId[g.sid]; opts=opts||{};
  var chips=(g.themes||[]).map(function(t){return '<a class="chip" href="#/theme/'+enc(t)+'">'+esc(t)+'</a>'}).join("");
  return '<li class="seg" data-sid="'+g.sid+'" data-idx="'+g.idx+'">'+
    '<div class="num">'+n+'</div>'+
    '<h3>'+esc(g.title)+'</h3>'+
    (opts.hideFrom? '' : '<div class="from">מתוך <a href="#/shiur/'+g.sid+'">'+esc(s.title)+'</a> · '+esc(s.seriesLabel)+'</div>')+
    '<div><p>'+esc(g.summary)+'</p>'+(g.quote? '<blockquote>'+esc(g.quote.replace(/^["“”„״']+|["“”„״']+$/g,''))+'</blockquote>':'')+'</div>'+
    '<div class="row"><button class="playbtn" data-play="'+g.sid+':'+g.idx+'">'+ICON_PLAY+' '+fmt(g.start)+'</button><span class="dur">'+mins(g.end-g.start)+'</span>'+chips+'</div>'+
  '</li>';
}
function bindPlay(queue){
  main.querySelectorAll("[data-play]").forEach(function(b){
    b.onclick=function(){ var p=b.dataset.play.split(":"); tapSeg(p[0],+p[1],queue); };
  });
  markPlaying();
}
/* ---------- site data (admin-editable JSON in data/) ---------- */
