const CACHE = "dolphsleep-v57";
const DOSYALAR = ["./", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-512-maskable.png", "./world.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
/* Uyurgezer'den gelen gece sesleri (paylaşım hedefi): telefondaki IndexedDB'ye yazılır, buluta gitmez */
function sesDB() { return new Promise((ok, no) => { const q = indexedDB.open("dolphsleep-ses", 1); q.onupgradeneeded = () => { const s = q.result.createObjectStore("parca", { keyPath: "id" }); s.createIndex("gece", "gece"); }; q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); }
async function uyurgezerAl(r) {
  let n = 0;
  try {
    const fd = await r.formData(), l = fd.getAll("ses"), db = await sesDB();
    await new Promise((ok, no) => {
      const tx = db.transaction("parca", "readwrite"), st = tx.objectStore("parca");
      for (const f of l) {
        if (!f || typeof f === "string") continue;
        const m = /(\d{4}-\d\d-\d\d_\d\d-\d\d)-(\d\d)-(\d\d)-(\d\d)\.wav/.exec(f.name || "");
        if (!m) continue;
        st.put({ id: m[1] + "/" + m[2] + "-" + m[3] + "-" + m[4], gece: m[1], saat: m[2] + ":" + m[3], sn: Math.max(1, Math.round((f.size - 44) / 32000)), blob: f, t: Date.now() }); n++;
      }
      tx.oncomplete = ok; tx.onerror = () => no(tx.error);
    });
  } catch (x) { return Response.redirect("./?uyurgezer=hata", 303); }
  return Response.redirect("./?uyurgezer=geldi&n=" + n, 303);
}
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method === "POST" && new URL(r.url).pathname === "/uyurgezer-al") { e.respondWith(uyurgezerAl(r)); return; }
  if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (u.pathname.indexOf("/tanitim") === 0) return;   // tanıtım sayfası: hep ağdan
  if (r.mode === "navigate" && (u.pathname === "/" || u.pathname === "/index.html")) {   // sayfa: önce ağ (güncel kalsın), yoksa önbellek
    e.respondWith(fetch(r).then(c => { const k = c.clone(); caches.open(CACHE).then(x => x.put("./", k)); return c; }).catch(() => caches.match("./")));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(c => { const k = c.clone(); caches.open(CACHE).then(x => x.put(r, k)); return c; })));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => { for (const c of l) if ("focus" in c) return c.focus(); return self.clients.openWindow("./"); }));
});
