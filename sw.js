// 앱 파일은 새 버전을 먼저 찾고, 인터넷이 없으면 저장해 둔 것을 쓴다. 글꼴은 저장본을 먼저 쓴다.
const C = "workout-v1", FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith("workout-") && k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  const keep = res => { if (res.ok) { const x = res.clone(); e.waitUntil(caches.open(C).then(c => c.put(r, x))); } return res; };
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") e.respondWith(caches.match(r).then(m => m || fetch(r).then(keep)));
  else if (u.origin === location.origin) e.respondWith(fetch(r).then(keep).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === "navigate" ? caches.match("./") : Response.error()))));
});
