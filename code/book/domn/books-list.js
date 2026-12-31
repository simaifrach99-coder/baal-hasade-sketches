'use strict';
// book/domn/books-list.js: one layer of the public site (see code/readme.md)
function booksList(){ return ((SD.books&&SD.books.books)||[]).filter(function(b){return filled(b.title)}); }
