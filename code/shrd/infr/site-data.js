'use strict';
// shrd/infr/site-data.js: one layer of the public site (see code/readme.md)
var SD={books:null,events:null,links:null,site:null}, sdWait=[];
function loadData(cb){
  if(SD.ready) return cb();
  sdWait.push(cb); if(sdWait.length>1) return;
  var names=["books","events","links","site"], left=names.length;
  names.forEach(function(n){
    var done=function(v){ SD[n]=v; if(--left===0){ SD.ready=true; var l=sdWait; sdWait=[]; l.forEach(function(f){f()}); } };
    try{ fetch("data/"+n+".json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).then(done,function(){done(null)}); }catch(e){ done(null); }
  });
}
/* home-page texts and announcement (admin-editable: data/site.json) */
function heroTexts(){ var s=(SD.ready&&SD.site)||{}, d={eyebrow:"בית מדרש בעל השדה",title:"הרב נתנאל כהן",text:"שיעורים בקבלה, בחסידות ובעבודת ה׳. להאזנה, להורדה ולחיפוש בתוך דברי הרב."};
  return {eyebrow:filled(s.hero_eyebrow)?s.hero_eyebrow:d.eyebrow, title:filled(s.hero_title)?s.hero_title:d.title, text:filled(s.hero_text)?s.hero_text:d.text}; }
function announceHtml(){ var a=SD.ready&&SD.site&&SD.site.announcement; if(!a||!a.active||!filled(a.text)) return "";
  var safe=filled(a.link)&&/^(https:\/\/|#\/|mailto:|tel:)/.test(a.link);
  return safe? '<a class="announce" href="'+esc(a.link)+'"'+(/^https:/.test(a.link)?' target="_blank" rel="noopener"':'')+'>'+esc(a.text)+'</a>' : '<div class="announce">'+esc(a.text)+'</div>'; }
