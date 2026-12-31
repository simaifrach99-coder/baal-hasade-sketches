'use strict';
// shrd/domn/links.js: one layer of the public site (see code/readme.md)
function filled(v){ return v!=null && String(v).trim()!==""; }
function linksD(){ return SD.links||{}; }
function waGroups(){ return (linksD().whatsapp_groups||[]).filter(function(g){return /^https:\/\/(chat\.whatsapp\.com|wa\.me|whatsapp\.com)\//.test(g.url||"")}); }
function driveUrl(){ var d=linksD().drive_folder||{}; return /^https:\/\/drive\.google\.com\//.test(d.url||"")? d : null; }
function stores(){ return (linksD().stores||[]).filter(function(s){return filled(s.name)}); }
function distributors(){ return (linksD().distributors||[]).filter(function(d){return filled(d.area)&&filled(d.phone)}); }
function mailList(){ var m=linksD().mailing_list||{}; var e=filled(m.email)? m.email : contactEmail(); return {email:e, title:m.title||"עדכונים במייל וגישה לדרייב של הרב", text:m.text||"להצטרפות לרשימת התפוצה ולקבלת גישה לתיקיית הדרייב של שיעורי הרב, ניתן לשלוח בקשה למייל.", href:"mailto:"+e+"?subject="+encodeURIComponent(m.subject||"בקשה להצטרפות לרשימת התפוצה")+(filled(m.body)?"&body="+encodeURIComponent(m.body):"")}; }
/* the donation button on the books page; a links doc saved before it existed has no "donation": then the original one shows */
function donation(){ var d=linksD().donation; if(d===undefined) d={active:true,title:"לתרומה לספרי הרב",url:"https://nedar.im/7016006"};
  return d&&d.active&&/^https:\/\//.test(d.url||"")? {title:filled(d.title)?d.title:"לתרומה לספרי הרב", url:d.url} : null; }
/* the lessons phone line, by the name the rav gives it; a links doc saved before it existed gets the original one */
function lessonLine(){ var l=linksD().lesson_line; if(l===undefined) l={name:"קו תיקוני הנשמות",phone:"02-3131568"}; return l&&filled(l.name)&&filled(l.phone)? l : null; }
/* "בירושלים", "בירושלים ובבני ברק", "בירושלים, בבני ברק ובאשדוד": the stores' cities, for a sentence */
function inCities(list){ var c=[]; list.forEach(function(s){ if(filled(s.city)&&c.indexOf(s.city.trim())<0) c.push(s.city.trim()); });
  c=c.map(function(x){return "ב"+x}); return c.length<2? (c[0]||"") : c.slice(0,-1).join(", ")+" ו"+c[c.length-1]; }
function telHref(p){ var d=String(p||"").replace(/[^\d+]/g,""); if(d.charAt(0)==="0") d="+972"+d.slice(1); return "tel:"+d; }
function telBtn(p,cls){ return '<a class="btn ic '+(cls||"")+'" href="'+telHref(p)+'">'+ICON.phone+'<span dir="ltr">'+esc(p)+'</span></a>'; }
function mapHref(s){ return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent([s.address,s.city].filter(filled).join(", ")); }
