'use strict';
// cldr/infr/shabbat-watch.js: one layer of the public site (see code/readme.md)
// The server closes the site on Shabbat and Yom Tov by the visitor's own times (host/cldr/), but a page opened before
// then keeps running in its tab. This asks the server when the next closing starts (/api/shabbat) and reloads the page
// then, so the tab shows the closed page; it asks again every hour and whenever the tab comes back into view (a phone
// asleep through the start), in case the settings or the clock changed. Nothing here decides anything: the server does.
(function () {
  var due = 0, timer = null, KEY = "rnh-shabbat-reload";
  // Reload into the closed page. At most once a minute: if the server says "closed" but the reloaded page still comes
  // back open (another server instance with settings a few seconds older), the tab must not reload over and over.
  function reload() {
    try {
      var last = +sessionStorage.getItem(KEY) || 0, now = Date.now();
      if (now - last >= 0 && now - last < 60000) { due = last + 60000; return; }
      sessionStorage.setItem(KEY, String(now));
    } catch (e) { /* no storage: reload anyway */ }
    location.reload();
  }
  function fire() { if (due && Date.now() >= due) { due = 0; reload(); } }
  // Two seconds after the start, so the server already counts it as closed. The moment is kept on the clock and also
  // looked at every 20 s: a timer does not run while the computer sleeps and is slowed down in a background tab.
  function reloadAt(ms) {
    clearTimeout(timer); timer = null;
    ms = Math.max(0, ms) + 2000;
    due = Date.now() + ms;
    if (ms < 2147483647) timer = setTimeout(fire, ms);
  }
  function check() {
    if (!window.fetch) return;
    fetch("/api/shabbat", { cache: "no-store", credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
      if (!s) return;
      if (s.closed) { reload(); return; }
      if (!s.enabled || !s.next) { clearTimeout(timer); timer = null; due = 0; return; }
      // the server's clock decides: how far the start is from the server's now, counted from here
      reloadAt(Date.parse(s.next.start) - Date.parse(s.now));
    }).catch(function () { /* offline: the server still closes the site */ });
  }
  check();
  setInterval(fire, 20000);
  setInterval(check, 3600 * 1000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) check(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) check(); });
})();
