const CACHE = "lumora-v1";

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll([
        "./",
        "./index.html"
      ]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key =>
          key.startsWith("lumora-") &&
          key !== CACHE
        ).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);

      try {
        const response = await fetch(event.request);

        if (response.ok) {
          await cache.put(
            event.request,
            response.clone()
          );
        }

        return response;
      } catch {
        const saved = await cache.match(event.request);

        if (saved) return saved;

        if (event.request.mode === "navigate") {
          return await cache.match("./index.html")
            || Response.error();
        }

        return Response.error();
      }
    })()
  );
});
