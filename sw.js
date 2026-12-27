const CACHE = "dolphsleep-v75";
const DOSYALAR = ["./", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-512-maskable.png", "./world.js", "./dolphi.webp", "./dolphi-bas.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && x !== "dolphsleep-fb").map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === "https://www.gstatic.com" && u.pathname.indexOf("/firebasejs/") === 0) {   // Firebase kütüphaneleri: sürümlü adres, bir kez iner, sonra telefondan
    e.respondWith(caches.open("dolphsleep-fb").then(x => x.match(r).then(m => m || fetch(r).then(c => { if (c.ok || c.type === "opaque") x.put(r, c.clone()); return c; }))));
    return;
  }
  if (u.origin !== location.origin) return;
  if (u.pathname.indexOf("/tanitim") === 0) return;   // tanıtım sayfası: hep ağdan
  if (r.mode === "navigate" && (u.pathname === "/" || u.pathname === "/index.html")) {   // sayfa: önce telefondaki kopya (anında açılır), yenisi arkada iner
    const ag = fetch(r).then(c => { if (c.ok) { const k = c.clone(); caches.open(CACHE).then(x => x.put("./", k)); } return c; });
    e.respondWith(caches.match("./").then(m => m || ag).catch(() => ag));
    e.waitUntil(ag.catch(() => {}));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(c => { const k = c.clone(); caches.open(CACHE).then(x => x.put(r, k)); return c; })));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => { for (const c of l) if ("focus" in c) return c.focus(); return self.clients.openWindow("./"); }));
});
