'use strict';
// topc/domn/themes.js: one layer of the public site (see code/readme.md)
function topThemes(n){ return C.themes.slice().sort(function(a,b){return b.count-a.count}).slice(0,n); }
