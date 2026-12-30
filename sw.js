/* Naikkan VERSI setiap kali frontend diubah. Permintaan ke Apps Script tidak pernah di-cache. */
var VERSI = 'senkom-1.7.0';
var ASET = ['./', './index.html', './css/app.css?v=1.7.0', './js/config.js', './js/inti.js?v=1.7.0', './js/halaman.js?v=1.7.0', './js/bulanan.js?v=1.7.0', './js/komunikasi.js?v=1.7.0', './js/kartu.js?v=1.7.0', './js/materi.js?v=1.7.0', './js/publik.js?v=1.7.0', './js/lib/qrcode.min.js?v=1.7.0', './js/lib/jsqr.min.js?v=1.7.0', './manifest.json', './logo.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== VERSI; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  var jaringanDulu = e.request.mode === 'navigate' || /config\.js$/.test(u.pathname);
  e.respondWith(caches.open(VERSI).then(function (c) {
    var ambil = function () { return fetch(e.request).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; }); };
    if (jaringanDulu) return ambil().catch(function () { return c.match(e.request).then(function (r) { return r || c.match('./index.html'); }); });
    return c.match(e.request).then(function (r) { return r || ambil(); });
  }));
});
