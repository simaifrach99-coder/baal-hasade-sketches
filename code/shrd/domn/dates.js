'use strict';
// shrd/domn/dates.js: one layer of the public site (see code/readme.md)
function todayISO(){ var d=new Date(); return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2); }
var DFMT=null; try{ DFMT=new Intl.DateTimeFormat("he-IL",{day:"numeric",month:"long",year:"numeric"}); }catch(e){}
var WFMT=null; try{ WFMT=new Intl.DateTimeFormat("he-IL",{weekday:"long",day:"numeric",month:"long"}); }catch(e){}
var HFMT=null; try{ HFMT=new Intl.DateTimeFormat("he-IL-u-ca-hebrew",{day:"numeric",month:"long"}); }catch(e){}
function dateHe(iso,f){ if(!iso) return ""; var p=iso.split("-"), d=new Date(+p[0],+p[1]-1,+p[2]); try{ return (f||DFMT).format(d); }catch(e){ return iso; } }
