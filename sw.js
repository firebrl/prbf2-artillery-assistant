const V = "pr-artillery-v1";
const LIB = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.";
const ARQUIVOS = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", LIB + "css", LIB + "js"];

self.addEventListener("install", e =>
  e.waitUntil(caches.open(V).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));

self.addEventListener("activate", e =>
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  const guardar = x => { if (x.ok) { const c = x.clone(); caches.open(V).then(h => h.put(r, c)); } return x; };
  if (r.url.startsWith(LIB) || u.pathname.includes("/prbf2-map-data/")) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(guardar)));
    return;
  }
  if (u.origin === location.origin && u.pathname.startsWith(new URL("./", location).pathname)) {
    e.respondWith(fetch(r).then(guardar).catch(() => caches.match(r).then(m => m || caches.match("index.html"))));
  }
});
