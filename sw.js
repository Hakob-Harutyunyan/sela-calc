// Keeps the calculator working with no internet.
// Online: always load the newest copy and save it. Offline: use the saved copy.
var CACHE = "sela-calc-31";
var FILES = ["./", "index.html", "full.html", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, {cache: "reload"}); })); })); self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })); self.clients.claim(); });
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var old = function () { return caches.match(e.request, {ignoreSearch: true}); };
  var net = fetch(e.request, {cache: "no-cache"}).then(function (res) {
    if (!res.ok) return old().then(function (c) { return c || res; });
    var copy = res.clone(); return caches.open(CACHE).then(function (c) { return c.put(e.request, copy); }).then(function () { return res; }, function () { return res; });
  });
  var slow = new Promise(function (r) { setTimeout(r, 2500); }).then(old).then(function (c) { return c || net; });
  e.respondWith(Promise.race([net, slow]).catch(function () { return old().then(function (c) { return c || Response.error(); }); }));
  e.waitUntil(net.catch(function () {}));
});
