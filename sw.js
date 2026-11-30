/* Fa funzionare l'app senza internet: salva i file sul telefono.
   La versione cambia da sola a ogni aggiornamento dell'app. */
var CACHE = "finanze-20261130-1123";
var FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(FILES.map(function (u) { return new Request(u, { cache: "reload" }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (chiavi) {
      return Promise.all(chiavi.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* Risponde subito con la copia salvata e intanto cerca una versione più nuova. */
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (salvato) {
      var rete = fetch(e.request, { cache: "no-cache" }).then(function (r) {
        if (r && r.ok && new URL(e.request.url).origin === self.location.origin) {
          var copia = r.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
        }
        return r;
      }).catch(function () { return salvato || caches.match("index.html"); });
      return salvato || rete;
    })
  );
});
