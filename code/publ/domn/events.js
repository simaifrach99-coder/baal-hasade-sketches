'use strict';
// publ/domn/events.js: one layer of the public site (see code/readme.md)
function evRegular(){ return ((SD.events&&SD.events.regular)||[]).filter(function(e){return filled(e.title)}); }
/* a weekly lesson that does not take place: switched on in the admin, and gone by itself after its date */
function evOff(e){ return e.off===true&&(!filled(e.off_date)||e.off_date>=todayISO()); }
/* the line under the schedule */
function evNote(){ var n=SD.events&&SD.events.note; return filled(n)? String(n).trim() : ""; }
function evUpcoming(){ var t=todayISO(); return ((SD.events&&SD.events.upcoming)||[]).filter(function(e){return filled(e.title)&&filled(e.date)&&e.date>=t}).sort(function(a,b){return (a.date+(a.time||"")).localeCompare(b.date+(b.time||""))}); }
