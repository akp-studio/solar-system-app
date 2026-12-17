const CACHE = "solar-v2";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {   // show the saved copy at once, refresh it in the background
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || (u.origin !== location.origin && !u.hostname.startsWith("fonts."))) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const old = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok || r.type === "opaque") c.put(e.request, r.clone()); return r; });
    if (old) { e.waitUntil(net.catch(() => {})); return old; }
    return net;
  }));
});
