const cacheName = "ultrabox-gallery";
self.addEventListener("install", event => {
    // One by one, so a missing file (no index.html behind "./" in the local copy) does not stop the rest.
    const files = ["./", "gallery-files/ultrabox-synth.js", "gallery-files/app/manifest.webmanifest", "gallery-files/app/icon.svg"];
    event.waitUntil(caches.open(cacheName).then(cache => Promise.all(files.map(file => cache.add(file).catch(() => {})))));
    self.skipWaiting();
});
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
    if (event.request.method !== "GET" || new URL(event.request.url).origin !== location.origin) return;
    // GitHub Pages lets the browser reuse a page for 10 minutes; a page asks the server every time, so a publish shows on the next load.
    const request = event.request.mode === "navigate" ? fetch(event.request.url, { cache: "no-cache" }) : fetch(event.request);
    event.respondWith(request.then(response => {
        if (response.ok) {
            const copy = response.clone();
            caches.open(cacheName).then(cache => cache.put(event.request, copy));
        }
        return response;
    }).catch(() => caches.match(event.request, { ignoreSearch: true }).then(cached => cached ?? Response.error())));
});
