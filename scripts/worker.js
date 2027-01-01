const cacheName = "saif-hub-BUILD_ID";
const assets = /*FILES*/[];
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map((url) => new Request(url, {cache:"reload"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    await self.clients.claim();
    for (const key of await caches.keys()) {
      if (key.startsWith("saif-hub-") && key !== cacheName) await caches.delete(key);
    }
  })());
});

async function entry(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch(request, { cache:"no-store", signal:controller.signal });
    if (response.ok || response.status < 500) return response;
    return (await (await caches.open(cacheName)).match("./index.html")) || response;
  } catch {
    return (await (await caches.open(cacheName)).match("./index.html")) || Response.error();
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === "navigate") {
    event.respondWith(entry(request));
  } else if (request.cache !== "no-store") {
    event.respondWith(caches.open(cacheName).then(async cache =>
      (await cache.match(request)) || fetch(request)
    ));
  }
});
