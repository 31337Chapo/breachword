// Keeps the game working with no signal. make_share.py fills in the version and file list.
const CACHE = "breachword-b85afabf031f", FONTS = "breachword-fonts", SHELL = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(names => Promise.all(names.filter(n => n.startsWith("breachword-") && n !== CACHE && n !== FONTS).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(FONTS).then(async c => await c.match(req) || fetch(req).then(res => { c.put(req, res.clone()); return res; })));
  } else if (req.url.startsWith(self.registration.scope)) {
    // The newest version when there is a connection, the saved one when there isn't or it takes too long.
    e.respondWith(caches.open(CACHE).then(async c => {
      const saved = await c.match(req.mode === "navigate" ? "./" : req, {ignoreSearch: true});
      const fresh = fetch(req.url, {cache: "no-cache"}).then(res => { if (res.ok) c.put(req.mode === "navigate" ? "./" : req, res.clone()); return res; });
      if (!saved) return fresh;
      return Promise.race([fresh.then(res => res.ok ? res : saved), new Promise(done => setTimeout(done, 4000, saved))]).catch(() => saved);
    }));
  }
});
