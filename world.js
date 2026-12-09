/* ================= DOLPH WORLD (v40) =================
   Ev ikonuna basınca yüklenir. Uyku/rüya/gün koduna dokunmaz; sadece index.html'deki
   genel yardımcıları kullanır (sifrele, coz, KRIPTO, altRef, FBS, rAcik, G, toast, esc, titre…).
   - Yarı kuş bakışı (izometrik) büyük yeşil harita: sürükle = gez, iki parmak = yakınlaştır
   - Kenarlar sisli; hedefe uyulan her gece yeni arazi açılır (rekabet yok, kişisel)
   - Karakterler: kullanıcının resmi (arka planı silinir), rüya şifresiyle şifrelenip "dunya" koleksiyonuna
   - Kısa dokunuş: bilgi kutusu · basılı tut (0,25 sn): enseden kaldır, salla, bırak */
(function(){
"use strict";
var TW = 64, TH = 32, N = 44, MERKEZ = 22, MAX_KAR = 12, KAR_Y = 78;
var OX = N * TW / 2 + 40, OY = 60;
var dunya = null;   // açıkken durum

/* ---------- yardımcılar ---------- */
function rng(s){ return function(){ s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function izo(x, y){ return { x:(x - y) * TW / 2 + OX, y:(x + y) * TH / 2 + OY }; }
function tersIzo(wx, wy){ var a = (wx - OX) / (TW / 2), b = (wy - OY) / (TH / 2); return { x:(a + b) / 2, y:(b - a) / 2 }; }
function kucuk(s){ return String(s || "").toLocaleLowerCase("tr"); }
function saat(){ var d = new Date(); return d.getHours() + d.getMinutes() / 60; }
function geceMi(){ var h = saat(); return h >= 23 || h < 7; }
function tuval(w, h){ var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function uzak(x, y){ return Math.sqrt((x - MERKEZ) * (x - MERKEZ) + (y - MERKEZ) * (y - MERKEZ)); }

/* hedefe uyulan geceler kadar arazi açılır */
function acikYaricap(){
  var n = 0; try{ gercekGeceler().forEach(function(g){ if(degerlendir(g).tam) n++; }); }catch(e){}
  return { r:Math.min(MERKEZ - 2, 7.5 + n * 0.5), n:n };
}

/* ---------- harita üretimi (her cihazda aynı) ---------- */
function haritaKur(){
  var r = rng(4545), z = [], nesne = [];
  for(var y = 0; y < N; y++){ z[y] = []; for(var x = 0; x < N; x++) z[y][x] = { t:"cim", v:r() }; }
  function gol(cx, cy, rx, ry){ for(var y = 0; y < N; y++) for(var x = 0; x < N; x++){ var d = ((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry); if(d < 1) z[y][x].t = "su"; else if(d < 1.5 && z[y][x].t === "cim") z[y][x].t = "kum"; } }
  gol(26, 25.5, 2.6, 1.8); gol(12, 31, 3.4, 2.4); gol(33, 12, 2.8, 3.6);
  function yol(x0, y0, x1, y1){ var x = x0, y = y0; while(x !== x1 || y !== y1){ if(z[y][x].t === "cim") z[y][x].t = "yol"; if(x !== x1 && (y === y1 || r() < .5)) x += x1 > x ? 1 : -1; else y += y1 > y ? 1 : -1; } if(z[y][x].t === "cim") z[y][x].t = "yol"; }
  yol(22, 24, 22, 30); yol(22, 24, 27, 20); yol(22, 27, 16, 28); yol(27, 20, 31, 15); yol(16, 28, 13, 26);
  var bina = [ { tur:"ev", x:21, y:21, w:2, h:2 }, { tur:"kafe", x:27, y:18, w:2, h:2 } ];
  bina.forEach(function(b){ for(var y = b.y; y < b.y + b.h; y++) for(var x = b.x; x < b.x + b.w; x++) z[y][x].dolu = b; nesne.push({ tur:b.tur, x:b.x + b.w - .5, y:b.y + b.h - .5, b:b }); });
  nesne.push({ tur:"bank", x:17.5, y:25.5 }); z[25][17].dolu = 1;
  nesne.push({ tur:"bank", x:24.6, y:27.2 }); z[27][24].dolu = 1;
  for(var y2 = 1; y2 < N - 1; y2++) for(var x2 = 1; x2 < N - 1; x2++){
    var k = z[y2][x2]; if(k.t !== "cim" || k.dolu) continue;
    var d = uzak(x2, y2), yogun = d < 4 ? 0 : d < 7 ? .06 : d < 11 ? .22 : .45;
    if(x2 > 6 && x2 < 14 && y2 > 8 && y2 < 18) yogun = .7;   // kuzey ormanı
    if(r() < yogun){ k.dolu = 1; nesne.push({ tur:r() < .55 ? "cam" : "agac", x:x2 + .5, y:y2 + .5, s:.8 + r() * .5 }); }
    else if(r() < .06) nesne.push({ tur:"cicek", x:x2 + .5, y:y2 + .5, c:Math.floor(r() * 3) });
    else if(r() < .02) nesne.push({ tur:"tas", x:x2 + .5, y:y2 + .5 });
  }
  return { z:z, nesne:nesne };
}

/* ---------- sprite'lar (bir kez çizilir) ---------- */
var SP = {};
function spriteHazirla(){
  if(SP.hazir) return; SP.hazir = true;
  var c, x;
  c = tuval(64, 96); x = c.getContext("2d");   // yuvarlak ağaç
  x.fillStyle = "#6b4a33"; x.fillRect(29, 62, 6, 22);
  [["#2f7d55", 32, 44, 24], ["#3f9b6b", 26, 38, 16], ["#4fae7b", 38, 32, 13], ["#5cc08a", 30, 28, 8]].forEach(function(a){ x.fillStyle = a[0]; x.beginPath(); x.arc(a[1], a[2], a[3], 0, 7); x.fill(); });
  SP.agac = c;
  c = tuval(64, 110); x = c.getContext("2d");   // çam
  x.fillStyle = "#5a3d2a"; x.fillRect(29, 84, 6, 18);
  [[0, 30, "#24684a"], [22, 26, "#2f7d55"], [42, 20, "#3a9163"]].forEach(function(a){ x.fillStyle = a[2]; x.beginPath(); x.moveTo(32, 6 + a[0]); x.lineTo(32 + a[1], 70 + a[0] * .45); x.lineTo(32 - a[1], 70 + a[0] * .45); x.closePath(); x.fill(); });
  SP.cam = c;
  SP.ev = binaCiz("#efe2c9", "#d9c7a6", "#b5523b", "#8f3d2b", 2);
  SP.kafe = binaCiz("#f4e3c3", "#e2cfa8", "#e05a4f", "#b8433a", 1);
}
function binaCiz(sol, sag, cat1, cat2, kat){
  var w = 150, h = 170, c = tuval(w, h), x = c.getContext("2d"), cx = 75, by = 150, yuk = kat === 2 ? 70 : 48;
  function p(pts, renk){ x.fillStyle = renk; x.beginPath(); x.moveTo(pts[0], pts[1]); for(var i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); x.fill(); }
  p([cx - 64, by - 32, cx, by, cx, by - yuk, cx - 64, by - 32 - yuk], sol);
  p([cx, by, cx + 64, by - 32, cx + 64, by - 32 - yuk, cx, by - yuk], sag);
  var tepe = by - yuk - 32;
  p([cx - 70, by - 32 - yuk + 2, cx, tepe - 40, cx, tepe + 4, cx - 64, by - 32 - yuk + 6], cat1);
  p([cx, tepe - 40, cx + 70, by - 32 - yuk + 2, cx + 64, by - 32 - yuk + 6, cx, tepe + 4], cat2);
  p([cx - 70, by - 32 - yuk + 2, cx, by - yuk + 4, cx + 70, by - 32 - yuk + 2, cx, by - yuk - 2], cat2);
  if(kat === 2){ x.fillStyle = "rgba(0,0,0,.12)"; x.fillRect(cx - 64, by - 32 - yuk / 2 - 2, 64, 3); }
  SP["pencere" + kat] = { cx:cx, by:by, yuk:yuk };
  x.fillStyle = "#7a5a3c"; p([cx + 18, by - 9, cx + 30, by - 15, cx + 30, by - 39, cx + 18, by - 33], "#7a5a3c");
  if(kat === 1){ for(var i = 0; i < 6; i++) p([cx - 64 + i * 11, by - 32 - yuk + i * 5.5, cx - 53 + i * 11, by - 26.5 - yuk + i * 5.5, cx - 53 + i * 11, by - 16 - yuk + i * 5.5, cx - 64 + i * 11, by - 21.5 - yuk + i * 5.5], i % 2 ? "#ffffff" : "#e05a4f"); }
  return c;
}
function pencereler(x, cx, by, kat, isik){
  x.fillStyle = isik ? "#ffd97a" : "#9fd0ee";
  var ps = kat === 2 ? [[-50, -40, 1], [-24, -27, 1], [-50, -74, 1], [-24, -61, 1], [8, -62, 0], [40, -78, 0]] : [[-48, -38, 1], [-22, -25, 1], [8, -40, 0]];
  ps.forEach(function(q){ var sx = cx + q[0], sy = by + q[1], e = 12, d = q[2] ? 6 : -6; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + e, sy + d); x.lineTo(sx + e, sy + d - 14); x.lineTo(sx, sy - 14); x.closePath(); x.fill(); });
}

/* ---------- zemin katmanı ve sis ---------- */
function zeminCiz(h){
  var W = N * TW + 80, H = N * TH + 160, c = tuval(W, H), x = c.getContext("2d");
  var renk = { cim:["#7cc86a", "#76c063", "#82cf70"], kum:["#e9d9a6", "#e4d29c", "#efe0b0"], yol:["#e6cf9a", "#dfc78f", "#ead5a2"], su:["#5bb2d9", "#56aad2", "#62bade"] };
  for(var y = 0; y < N; y++) for(var xx = 0; xx < N; xx++){
    var k = h.z[y][xx], p = izo(xx, y), r = renk[k.t][Math.floor(k.v * 3)];
    x.fillStyle = r; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x + TW / 2, p.y + TH / 2); x.lineTo(p.x, p.y + TH); x.lineTo(p.x - TW / 2, p.y + TH / 2); x.closePath(); x.fill();
    if(k.t === "su" && k.v > .8){ x.fillStyle = "rgba(255,255,255,.45)"; x.fillRect(p.x - 6, p.y + 14, 12, 2); }
    if(k.t === "cim" && k.v > .93){ x.fillStyle = "#5fae4e"; x.fillRect(p.x - 3, p.y + 12, 2, 5); x.fillRect(p.x + 2, p.y + 14, 2, 4); }
  }
  // kara kenarı (toprak yamaç)
  x.fillStyle = "#8a6045";
  for(var i = 0; i < N; i++){
    var a = izo(i, N), b = izo(i + 1, N); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.lineTo(b.x, b.y + 22); x.lineTo(a.x, a.y + 22); x.closePath(); x.fill();
    var c1 = izo(N, i), d1 = izo(N, i + 1); x.fillStyle = "#6f4c36"; x.beginPath(); x.moveTo(c1.x, c1.y); x.lineTo(d1.x, d1.y); x.lineTo(d1.x, d1.y + 22); x.lineTo(c1.x, c1.y + 22); x.closePath(); x.fill(); x.fillStyle = "#8a6045";
  }
  return c;
}
function sisCiz(r){
  var W = N * TW + 80, H = N * TH + 160, c = tuval(W, H), x = c.getContext("2d"), rr = rng(77);
  x.fillStyle = "#eef4f8"; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = "destination-out";
  var m = izo(MERKEZ, MERKEZ); x.save(); x.translate(m.x, m.y + TH / 2); x.scale(1, .5);
  var g = x.createRadialGradient(0, 0, (r - 1.2) * TW / 1.42, 0, 0, (r + .6) * TW / 1.42); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, (r + .6) * TW / 1.42, 0, 7); x.fill(); x.restore();
  x.globalCompositeOperation = "source-over";
  for(var i = 0; i < 70; i++){   // kenarda pofuduk bulutlar
    var a = rr() * Math.PI * 2, d = r + .3 + rr() * 1.4, tx = MERKEZ + Math.cos(a) * d, ty = MERKEZ + Math.sin(a) * d, p = izo(tx, ty), s = 18 + rr() * 26;
    x.fillStyle = rr() < .5 ? "#ffffff" : "#f4f8fb"; x.beginPath(); x.arc(p.x, p.y, s, 0, 7); x.arc(p.x + s * .8, p.y + 4, s * .7, 0, 7); x.arc(p.x - s * .8, p.y + 5, s * .65, 0, 7); x.fill();
  }
  return c;
}

/* ---------- karakter verisi (rüya şifresiyle) ---------- */
function kolRef(){ return FBS.F.collection(FBS.db, "dolphsleep", kullanici.uid, "dunya"); }
function sifreliMi(){ return kilitli() && KRIPTO.key; }
function karakterYukle(){
  return FBS.F.getDocs(kolRef()).then(function(q){
    var ps = q.docs.map(function(d){ var v = d.data() || {};
      if(v.enc){ if(!KRIPTO.key) return Promise.resolve(null); return coz(KRIPTO.key, v.enc).then(function(o){ o.id = d.id; return o; }, function(){ return null; }); }
      if(v.acik) return Promise.resolve(Object.assign(JSON.parse(v.acik), { id:d.id }));
      return Promise.resolve(null);
    });
    return Promise.all(ps);
  }).then(function(l){ return l.filter(Boolean).sort(function(a, b){ return (a.t || 0) - (b.t || 0); }); });
}
function karakterKaydet(o){
  var temizO = JSON.parse(JSON.stringify(o)); delete temizO._img; delete temizO.x; delete temizO.y;
  var p = sifreliMi() ? sifrele(KRIPTO.key, temizO).then(function(e){ return { t:Date.now(), enc:e }; }) : Promise.resolve({ t:Date.now(), acik:JSON.stringify(temizO) });
  return p.then(function(doc){ return FBS.F.setDoc(altRef("dunya", o.id), doc); });
}
function karakterSil(id){ return FBS.F.deleteDoc(altRef("dunya", id)); }
function konumAl(id){ try{ return JSON.parse(localStorage.getItem("dolphsleep.dk." + id)); }catch(e){ return null; } }
function konumYaz(k){ try{ localStorage.setItem("dolphsleep.dk." + k.id, JSON.stringify({ x:k.x, y:k.y })); }catch(e){} }

/* ---------- resim: küçült + düz arka planı sil + kırp ---------- */
function resimHazirla(dosya){
  return new Promise(function(ok, no){
    var fr = new FileReader(); fr.onerror = no;
    fr.onload = function(){ var im = new Image(); im.onerror = no; im.onload = function(){
      var olc = Math.min(1, 640 / Math.max(im.width, im.height)), w = Math.round(im.width * olc), h = Math.round(im.height * olc);
      var c = tuval(w, h), x = c.getContext("2d"); x.drawImage(im, 0, 0, w, h);
      var d = x.getImageData(0, 0, w, h), p = d.data;
      function renk(i){ return [p[i], p[i + 1], p[i + 2]]; }
      var orn = [renk(0), renk((w - 1) * 4), renk((h - 1) * w * 4), renk(((h - 1) * w + w - 1) * 4)];
      var b = [0, 1, 2].map(function(k){ return (orn[0][k] + orn[1][k] + orn[2][k] + orn[3][k]) / 4; });
      var ayni = orn.every(function(o){ return Math.abs(o[0] - b[0]) + Math.abs(o[1] - b[1]) + Math.abs(o[2] - b[2]) < 60; });
      if(ayni){   // kenarlardan taşan düz arka planı şeffaf yap
        var gor = new Uint8Array(w * h), yigin = [];
        for(var i = 0; i < w; i++){ yigin.push(i, (h - 1) * w + i); } for(var j = 0; j < h; j++){ yigin.push(j * w, j * w + w - 1); }
        while(yigin.length){ var q = yigin.pop(); if(gor[q]) continue; gor[q] = 1; var o = q * 4, fark = Math.abs(p[o] - b[0]) + Math.abs(p[o + 1] - b[1]) + Math.abs(p[o + 2] - b[2]);
          if(fark > 70) continue; p[o + 3] = fark < 35 ? 0 : Math.round((fark - 35) / 35 * 255);
          var qx = q % w, qy = (q / w) | 0; if(qx > 0) yigin.push(q - 1); if(qx < w - 1) yigin.push(q + 1); if(qy > 0) yigin.push(q - w); if(qy < h - 1) yigin.push(q + w); }
        x.putImageData(d, 0, 0);
      }
      var d2 = x.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = 0, y1 = 0;
      for(var yy = 0; yy < h; yy++) for(var xx = 0; xx < w; xx++) if(d2[(yy * w + xx) * 4 + 3] > 20){ if(xx < x0) x0 = xx; if(xx > x1) x1 = xx; if(yy < y0) y0 = yy; if(yy > y1) y1 = yy; }
      if(x1 <= x0){ x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
      var cw = x1 - x0 + 1, ch = y1 - y0 + 1, s2 = Math.min(1, 360 / ch), son = tuval(Math.round(cw * s2), Math.round(ch * s2));
      son.getContext("2d").drawImage(c, x0, y0, cw, ch, 0, 0, son.width, son.height);
      var u = son.toDataURL("image/webp", .86); if(u.indexOf("image/webp") < 0) u = son.toDataURL("image/png");
      ok({ img:u, kesildi:ayni });
    }; im.src = fr.result; };
    fr.readAsDataURL(dosya);
  });
}
var VARSAYILAN = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 200"><ellipse cx="60" cy="70" rx="44" ry="46" fill="#f9e0cd" stroke="#7a4a3a" stroke-width="3"/><path d="M16 66 C14 30 40 18 60 18 C82 18 106 30 104 66 C96 50 84 44 60 44 C36 44 24 50 16 66Z" fill="#6b4a33"/><circle cx="44" cy="74" r="8" fill="#3a1a10"/><circle cx="76" cy="74" r="8" fill="#3a1a10"/><circle cx="41" cy="71" r="3" fill="#fff"/><circle cx="73" cy="71" r="3" fill="#fff"/><path d="M50 94 Q60 102 70 94" fill="none" stroke="#7a3a2a" stroke-width="3" stroke-linecap="round"/><path d="M30 120 Q60 108 90 120 L96 170 L24 170Z" fill="#7fc8a9" stroke="#3e7d62" stroke-width="3"/><rect x="38" y="168" width="16" height="26" rx="6" fill="#33415c"/><rect x="66" y="168" width="16" height="26" rx="6" fill="#33415c"/></svg>');

/* ---------- rüya ve gün bağlantısı (cihaz içinde) ---------- */
function bag(ad){
  var a = kucuk(ad).trim(); if(a.length < 2) return Promise.resolve(null);
  var bu = isoGun(Date.now()).slice(0, 7);
  return (typeof rHazirla === "function" ? rHazirla() : Promise.resolve()).then(function(){
    var ruya = 0; try{ tumRuyalar().forEach(function(r){ if(String(r.gun || "").indexOf(bu) === 0 && kucuk((r.baslik || "") + " " + (r.metin || "") + " " + (r.ham || "")).indexOf(a) >= 0) ruya++; }); }catch(e){}
    var top = 0, say = 0;
    try{ gHazir(); Object.keys(G.gunler).forEach(function(k){ var d = G.gunler[k], an = (d.anlar || []), gecti = an.some(function(z){ return kucuk(z.not).indexOf(a) >= 0; }) || (d.kapanis && kucuk(JSON.stringify(d.kapanis)).indexOf(a) >= 0);
      if(gecti) an.forEach(function(z){ if(z.p){ top += z.p; say++; } }); }); }catch(e){}
    var bugun = null; try{ var d = G.gunler[isoGun(Date.now())]; if(d){ var l = (d.anlar || []).filter(function(z){ return kucuk(z.not).indexOf(a) >= 0 && z.p; }); if(l.length){ var o = l.reduce(function(s, z){ return s + z.p; }, 0) / l.length; bugun = o >= 7 ? "😄" : o <= 4 ? "😔" : null; } } }catch(e){}
    return { ruya:ruya, ort:say ? top / say : null, bugun:bugun };
  });
}

/* ---------- ekran ---------- */
var ETIKET = [["yagmur", "🌧️ Yağmur sever"], ["kar", "❄️ Kar sever"], ["gece", "🦉 Gece kuşu"], ["sabah", "🏃 Sabah koşucusu"], ["kahve", "☕ Kahveci"]];
function css(){
  if(document.getElementById("dwCss")) return;
  var s = document.createElement("style"); s.id = "dwCss";
  s.textContent = "#dunya{position:fixed;inset:0;z-index:40;background:#bfe3f2;touch-action:none;overscroll-behavior:none}" +
    "#dunya canvas{position:absolute;inset:0;width:100%;height:100%}" +
    ".dwUst{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:center;padding:calc(env(safe-area-inset-top) + 14px) 16px 8px;pointer-events:none}" +
    ".dwUst>*{pointer-events:auto}.dwEv{width:44px;height:44px;border-radius:12px;border:0;padding:0;background:rgba(20,26,60,.55);cursor:pointer}" +
    ".dwBtn{border:0;border-radius:999px;padding:10px 16px;font:inherit;font-size:14px;font-weight:700;background:rgba(20,26,60,.7);color:#fff;cursor:pointer}" +
    ".dwBilgi{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 14px);background:rgba(20,26,60,.72);color:#fff;font-size:12.5px;padding:8px 14px;border-radius:999px;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}" +
    ".dwKart{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);max-width:480px;margin:0 auto;max-height:74vh;overflow:auto;background:#141a3d;color:#eef0ff;border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:16px 18px;box-shadow:0 20px 60px rgba(0,0,0,.45);transform:translateY(12px) scale(.97);opacity:0;transition:transform .32s cubic-bezier(.2,1.4,.4,1),opacity .2s}" +
    ".dwKart.ac{transform:none;opacity:1}.dwKart h3{margin:0;font-size:19px}.dwKart small{color:#aab0d6}.dwKart p{margin:8px 0;line-height:1.55}" +
    ".dwBas{display:flex;gap:12px;align-items:center;margin-bottom:6px}.dwBas img{width:54px;height:54px;object-fit:contain;border-radius:14px;background:rgba(255,255,255,.06)}" +
    ".dwBas .bos{flex:1}.dwIk{border:0;background:rgba(255,255,255,.08);color:#fff;border-radius:10px;width:38px;height:38px;font-size:17px;cursor:pointer}" +
    ".dwEt{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.dwEt span{font-size:12.5px;padding:4px 10px;border-radius:999px}" +
    ".dwYes{background:rgba(79,224,160,.16);color:#7ff0bd}.dwTur{background:rgba(255,150,90,.16);color:#ffb88a}.dwNot{background:rgba(255,255,255,.08);color:#dfe3ff}" +
    ".dwIzgara{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 10px}.dwIzgara div{background:rgba(255,255,255,.06);border-radius:12px;padding:8px 10px}" +
    ".dwBag{border-top:1px solid rgba(255,255,255,.1);padding-top:8px;font-size:13px;color:#c7cdf3}" +
    ".dwKart label{display:block;font-size:12.5px;color:#aab0d6;margin:10px 0 4px}.dwKart input[type=text],.dwKart textarea{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-size:15px}" +
    ".dwKart textarea{min-height:70px;resize:vertical}.dwSec{display:flex;flex-wrap:wrap;gap:6px}.dwSec button{border:1px solid rgba(255,255,255,.18);background:none;color:#dfe3ff;border-radius:999px;padding:6px 10px;font:inherit;font-size:13px;cursor:pointer}.dwSec button.on{background:rgba(255,200,87,.2);border-color:#ffc83d;color:#ffe08a}" +
    ".dwAna{width:100%;margin-top:14px;border:0;border-radius:14px;padding:13px;font:inherit;font-weight:800;font-size:15px;background:#ffd666;color:#2a1d00;cursor:pointer}.dwIkinci{width:100%;margin-top:8px;border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:11px;font:inherit;background:none;color:#dfe3ff;cursor:pointer}" +
    ".dwResim{display:flex;gap:10px;align-items:center}.dwResim img{width:64px;height:64px;object-fit:contain;border-radius:12px;background:rgba(255,255,255,.06)}" +
    "#bulutGecis{position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden}#bulutGecis .bg{position:absolute;top:-10%;bottom:-10%;width:62%;transition:transform .45s cubic-bezier(.6,0,.3,1)}" +
    "#bulutGecis .sol{left:0;transform:translateX(-105%)}#bulutGecis .sag{right:0;transform:translateX(105%)}#bulutGecis.kapali .sol,#bulutGecis.kapali .sag{transform:none}";
  document.head.appendChild(s);
}
function bulutSvg(yon){
  var d = yon === "sol" ? "M0 0 H70 C100 40 80 70 100 100 C120 130 90 160 100 200 C110 240 85 270 100 300 C115 340 90 370 70 400 H0Z" : "M100 0 H30 C0 40 20 70 0 100 C-20 130 10 160 0 200 C-10 240 15 270 0 300 C-15 340 10 370 30 400 H100Z";
  return '<svg viewBox="0 0 100 400" preserveAspectRatio="none" width="100%" height="100%"><path d="' + d + '" fill="#ffffff"/></svg>';
}
function bulutGecis(ortada){
  var b = document.getElementById("bulutGecis");
  if(!b){ b = document.createElement("div"); b.id = "bulutGecis"; b.innerHTML = '<div class="bg sol">' + bulutSvg("sol") + '</div><div class="bg sag">' + bulutSvg("sag") + '</div>'; document.body.appendChild(b); }
  b.classList.remove("kapali"); void b.offsetWidth; b.classList.add("kapali");
  setTimeout(function(){ try{ ortada(); }catch(e){ console.error(e); } setTimeout(function(){ b.classList.remove("kapali"); }, 120); }, 480);
}

/* ---------- aç / kapat ---------- */
function ac(){
  if(dunya) return;
  if(!kullanici){ toast("Önce giriş yap"); return; }
  if(kilitli() && !KRIPTO.key){ toast("Önce rüya şifrenle kilidi aç"); return; }
  css(); spriteHazirla();
  bulutGecis(function(){
    var el = document.createElement("div"); el.id = "dunya";
    el.innerHTML = '<canvas id="dwTuval"></canvas><div class="dwUst"><button class="dwEv" id="dwGeri" aria-label="Ana ekrana dön">' + window.evIkonSvg() + '</button><button class="dwBtn" id="dwEkle">＋ Karakter</button></div><div class="dwBilgi" id="dwBilgi">Yükleniyor…</div><div id="dwKartYer"></div>';
    document.body.appendChild(el);
    var h = haritaKur(), ac2 = acikYaricap(), m = izo(MERKEZ, MERKEZ);
    dunya = { el:el, h:h, zemin:zeminCiz(h), sis:sisCiz(ac2.r), r:ac2.r, gece:ac2.n, kam:{ x:m.x, y:m.y + 30, z:1.1 }, kar:[], tut:null, pt:{}, son:performance.now(), raf:0 };
    document.getElementById("dwGeri").onclick = kapat;
    document.getElementById("dwEkle").onclick = function(){ if(dunya.kar.length >= MAX_KAR){ toast("En fazla " + MAX_KAR + " karakter"); return; } kartAc(null, true); };
    bilgiYaz();
    olaylar(); boyut(); window.addEventListener("resize", boyut);
    dunya.raf = requestAnimationFrame(cizDongu);
    karakterYukle().then(function(l){ if(!dunya) return; l.forEach(karakterEkle); bilgiYaz(); }).catch(function(e){ toast("Karakterler yüklenemedi"); console.warn(e); bilgiYaz(); });
  });
}
function kapat(){
  if(!dunya) return;
  bulutGecis(function(){ cancelAnimationFrame(dunya.raf); window.removeEventListener("resize", boyut); dunya.el.remove(); dunya = null; });
}
function bilgiYaz(){ var b = document.getElementById("dwBilgi"); if(!b || !dunya) return;
  b.textContent = dunya.kar.length ? "Dokun: bilgi · basılı tut: taşı · 🌙 hedefte geçen her gece yeni arazi açılır (" + dunya.gece + ")" : "＋ Karakter ile ilk arkadaşını ekle · 🌙 hedefte geçen her gece yeni arazi açılır"; }
function boyut(){ if(!dunya) return; var c = document.getElementById("dwTuval"), d = Math.min(2, window.devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d; dunya.dpr = d; }

/* ---------- karakterler ---------- */
function bosYer(x, y){
  var r = dunya.r - .8; if(uzak(x, y) > r) return false;
  var tx = Math.floor(x), ty = Math.floor(y); if(tx < 0 || ty < 0 || tx >= N || ty >= N) return false;
  var k = dunya.h.z[ty][tx]; return k.t !== "su" && !k.dolu;
}
function rastgeleYer(x0, y0, yar){
  for(var i = 0; i < 40; i++){ var x = x0 + (Math.random() * 2 - 1) * yar, y = y0 + (Math.random() * 2 - 1) * yar; if(bosYer(x, y)) return { x:x, y:y }; }
  return { x:MERKEZ + .5, y:MERKEZ + 2.5 };
}
function karakterEkle(o){
  var im = new Image(); im.src = o.img || VARSAYILAN; o._img = im;
  var k = konumAl(o.id); if(k && bosYer(k.x, k.y)){ o.x = k.x; o.y = k.y; } else { var p = rastgeleYer(MERKEZ + .5, MERKEZ + 3, 3); o.x = p.x; o.y = p.y; }
  o.hx = o.x; o.hy = o.y; o.bek = Math.random() * 3; o.yon = 1; o.aci = 0; o.av = 0; o.yuk = 0; o.vy = 0; o.tepki = null; o.faz = Math.random() * 6;
  dunya.kar.push(o);
  bag(o.ad).then(function(b){ o._bag = b; if(b && b.bugun) tepki(o, b.bugun, 6000); });
}
function tepki(o, e, ms){ o.tepki = { e:e, bit:performance.now() + (ms || 1600) }; }
function uyuyorMu(o){ return geceMi() && !(o.etiket || []).some(function(t){ return t === "gece"; }); }
function karakterGuncelle(o, dt){
  if(dunya.tut && dunya.tut.k === o) return;
  if(o.yuk > 0 || o.vy){ o.vy += 1400 * dt; o.yuk -= o.vy * dt; if(o.yuk <= 0){ o.yuk = 0; if(o.vy > 260){ o.vy = -o.vy * .32; } else { o.vy = 0; } } }
  o.aci += (0 - o.aci) * Math.min(1, dt * 6) + o.av * dt; o.av *= Math.pow(.02, dt);
  if(o.kay){ var t = Math.min(1, (performance.now() - o.kay.bas) / 500); var e = 1 - Math.pow(1 - t, 3); o.x = o.kay.x0 + (o.kay.x1 - o.kay.x0) * e; o.y = o.kay.y0 + (o.kay.y1 - o.kay.y0) * e; if(t >= 1){ o.kay = null; konumYaz(o); } return; }
  if(uyuyorMu(o)){ if(!o.tepki || o.tepki.e !== "💤") tepki(o, "💤", 1e9); return; }
  if(o.tepki && o.tepki.e === "💤") o.tepki = null;
  var dx = o.hx - o.x, dy = o.hy - o.y, d = Math.sqrt(dx * dx + dy * dy);
  if(d < .05){ o.bek -= dt; if(o.bek <= 0){ var p = rastgeleYer(o.x, o.y, 3); o.hx = p.x; o.hy = p.y; o.bek = 2 + Math.random() * 5; } return; }
  var hiz = .7 * dt, nx = o.x + dx / d * Math.min(hiz, d), ny = o.y + dy / d * Math.min(hiz, d);
  if(bosYer(nx, ny)){ o.x = nx; o.y = ny; var sx = (dx - dy); if(Math.abs(sx) > .01) o.yon = sx > 0 ? 1 : -1; o.yuruyor = true; } else { o.hx = o.x; o.hy = o.y; }
  if(d < .06){ o.yuruyor = false; konumYaz(o); }
}
function karakterCiz(x, o, t){
  var p = izo(o.x, o.y), im = o._img, tut = dunya.tut && dunya.tut.k === o;
  var oran = im.naturalWidth ? im.naturalWidth / im.naturalHeight : .6, h = KAR_Y, w = h * oran;
  var bob = o.yuruyor ? Math.abs(Math.sin(t * 9 + o.faz)) * 4 : Math.sin(t * 2 + o.faz) * 1.2;
  var zy = p.y;
  x.fillStyle = "rgba(0,0,0,.18)"; x.beginPath(); x.ellipse(p.x, zy, w * .32 * (tut ? .6 : 1), 6 * (tut ? .6 : 1), 0, 0, 7); x.fill();
  x.save();
  if(tut){
    var ex = dunya.tut.wx, ey = dunya.tut.wy;   // ense = parmağın olduğu yer
    x.translate(ex, ey); x.rotate(o.aci); x.scale(o.yon * (1 - Math.abs(o.av) * .002), 1 + Math.min(.12, Math.abs(o.av) * .004));
    if(im.complete && im.naturalWidth) x.drawImage(im, -w / 2, -h * .12, w, h);
  } else {
    var sq = o.vy ? 1 : 1 + Math.sin(t * 2 + o.faz) * .012;
    x.translate(p.x, zy - o.yuk - bob); x.rotate(o.aci); x.scale(o.yon, sq);
    if(im.complete && im.naturalWidth) x.drawImage(im, -w / 2, -h, w, h);
  }
  x.restore();
  var e = o.tepki; if(e && performance.now() < e.bit){
    var bx = tut ? dunya.tut.wx + 26 : p.x + w * .35, by = tut ? dunya.tut.wy - 18 : zy - o.yuk - h - 6;
    x.fillStyle = "#ffffff"; x.beginPath(); x.arc(bx, by, 15, 0, 7); x.fill(); x.beginPath(); x.moveTo(bx - 8, by + 10); x.lineTo(bx - 14, by + 20); x.lineTo(bx - 2, by + 12); x.fill();
    x.font = "17px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(e.e, bx, by + 1);
  } else if(e && performance.now() >= e.bit) o.tepki = null;
  if(!tut && o.ad){ x.font = "bold 11px system-ui, sans-serif"; x.textAlign = "center"; x.fillStyle = "rgba(20,26,60,.65)"; var tw = x.measureText(o.ad).width + 12; x.beginPath(); x.roundRect ? x.roundRect(p.x - tw / 2, zy + 4, tw, 16, 8) : x.rect(p.x - tw / 2, zy + 4, tw, 16); x.fill(); x.fillStyle = "#fff"; x.textBaseline = "middle"; x.fillText(o.ad, p.x, zy + 12.5); }
}

/* ---------- çizim döngüsü ---------- */
function cizDongu(now){
  if(!dunya) return;
  var dt = Math.min(.05, (now - dunya.son) / 1000); dunya.son = now; var t = now / 1000;
  dunya.kar.forEach(function(o){ karakterGuncelle(o, dt); });
  var c = document.getElementById("dwTuval"), x = c.getContext("2d"), k = dunya.kam, d = dunya.dpr || 1;
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "#bfe3f2"; x.fillRect(0, 0, c.width, c.height);
  x.setTransform(d * k.z, 0, 0, d * k.z, c.width / 2 - k.x * d * k.z, c.height / 2 - k.y * d * k.z);
  x.drawImage(dunya.zemin, 0, 0);
  var gece = geceMi(), l = [];
  dunya.h.nesne.forEach(function(n){ if(uzak(n.x, n.y) < dunya.r + 1.5) l.push({ d:n.x + n.y, n:n }); });
  dunya.kar.forEach(function(o){ l.push({ d:(dunya.tut && dunya.tut.k === o) ? 9999 : o.x + o.y + .01, k:o }); });
  l.sort(function(a, b){ return a.d - b.d; });
  l.forEach(function(e){
    if(e.k) return karakterCiz(x, e.k, t);
    var n = e.n, p = izo(n.x, n.y), zy = p.y;
    if(n.tur === "agac" || n.tur === "cam"){ var s = SP[n.tur], sc = n.s * .8, sal = Math.sin(t * 1.3 + n.x) * .02; x.save(); x.translate(p.x, zy + 4); x.rotate(sal); x.drawImage(s, -32 * sc, -s.height * sc, 64 * sc, s.height * sc); x.restore(); }
    else if(n.tur === "ev" || n.tur === "kafe"){ var b = SP[n.tur], q = izo(n.b.x + n.b.w / 2, n.b.y + n.b.h / 2); x.drawImage(b, q.x - 75, q.y + TH / 2 - 150 + 16); var pi = SP["pencere" + (n.tur === "ev" ? 2 : 1)]; x.save(); x.translate(q.x - 75, q.y + TH / 2 - 150 + 16); pencereler(x, pi.cx, pi.by, n.tur === "ev" ? 2 : 1, gece || saat() > 18.5); x.restore(); if(n.tur === "kafe"){ x.font = "bold 12px system-ui"; x.fillStyle = "#5a2f22"; x.textAlign = "center"; x.fillText("☕ Kafe", q.x, q.y - 92); } }
    else if(n.tur === "bank"){ x.fillStyle = "#8a6045"; x.save(); x.translate(p.x, zy); x.transform(1, .5, 0, 1, 0, 0); x.fillRect(-14, -10, 28, 5); x.fillRect(-14, -18, 28, 4); x.fillStyle = "#6b4a33"; x.fillRect(-12, -5, 3, 7); x.fillRect(9, -5, 3, 7); x.restore(); }
    else if(n.tur === "cicek"){ x.fillStyle = ["#ff8fb0", "#ffe26b", "#ffffff"][n.c]; x.beginPath(); x.arc(p.x - 4, zy - 2, 2.5, 0, 7); x.arc(p.x + 3, zy, 2.5, 0, 7); x.arc(p.x, zy - 5, 2.5, 0, 7); x.fill(); }
    else if(n.tur === "tas"){ x.fillStyle = "#a7a39a"; x.beginPath(); x.ellipse(p.x, zy - 3, 7, 4.5, 0, 0, 7); x.fill(); x.fillStyle = "#c4c0b6"; x.beginPath(); x.ellipse(p.x - 2, zy - 5, 3, 2, 0, 0, 7); x.fill(); }
  });
  x.drawImage(dunya.sis, 0, 0);
  // saate göre ışık
  var h = saat(), renk = null;
  if(h >= 21 || h < 5.5) renk = "rgba(16,24,70,.42)"; else if(h >= 19) renk = "rgba(255,120,60,.16)"; else if(h < 7) renk = "rgba(120,140,220,.18)";
  if(renk){ x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = renk; x.fillRect(0, 0, c.width, c.height); }
  dunya.raf = requestAnimationFrame(cizDongu);
}

/* ---------- dokunma: gez, yakınlaştır, dokun, tut ---------- */
function ekranDunya(sx, sy){ var k = dunya.kam; return { x:(sx - innerWidth / 2) / k.z + k.x, y:(sy - innerHeight / 2) / k.z + k.y }; }
function karakterBul(sx, sy){
  var w = ekranDunya(sx, sy), l = dunya.kar.slice().sort(function(a, b){ return (b.x + b.y) - (a.x + a.y); });
  for(var i = 0; i < l.length; i++){ var o = l[i], p = izo(o.x, o.y), im = o._img, oran = im && im.naturalWidth ? im.naturalWidth / im.naturalHeight : .6, h = KAR_Y, ww = h * oran, zy = p.y;
    if(w.x > p.x - ww / 2 - 6 && w.x < p.x + ww / 2 + 6 && w.y > zy - h - 6 && w.y < zy + 10) return o; }
  return null;
}
function olaylar(){
  var c = document.getElementById("dwTuval"), P = dunya.pt;
  c.addEventListener("pointerdown", function(e){
    c.setPointerCapture(e.pointerId); P[e.pointerId] = { x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY, t0:performance.now() };
    var ids = Object.keys(P);
    if(ids.length === 2){ clearTimeout(dunya.tutZ); dunya.aday = null; var a = P[ids[0]], b = P[ids[1]]; dunya.pinch = { d:Math.hypot(a.x - b.x, a.y - b.y), z:dunya.kam.z }; return; }
    var o = karakterBul(e.clientX, e.clientY); dunya.aday = o ? { k:o, id:e.pointerId } : null;
    if(o) dunya.tutZ = setTimeout(function(){ if(!dunya || !dunya.aday || dunya.aday.k !== o) return; var p = P[e.pointerId]; if(!p) return;
      var w = ekranDunya(p.x, p.y); dunya.tut = { k:o, id:e.pointerId, wx:w.x, wy:w.y, vx:0 }; o.kay = null; o.vy = 0; o.yuk = 0; o.yuruyor = false; tepki(o, "😲", 1e9); titre(18); }, 250);
  });
  c.addEventListener("pointermove", function(e){
    var p = P[e.pointerId]; if(!p) return; var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    var ids = Object.keys(P);
    if(dunya.pinch && ids.length === 2){ var a = P[ids[0]], b = P[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y); dunya.kam.z = Math.max(.45, Math.min(2.4, dunya.pinch.z * d / dunya.pinch.d)); return; }
    var tu = dunya.tut;
    if(tu && tu.id === e.pointerId){ var w = ekranDunya(e.clientX, e.clientY); var vx = (w.x - tu.wx); tu.wx = w.x; tu.wy = w.y; tu.k.av += -vx * .9; tu.k.av = Math.max(-40, Math.min(40, tu.k.av)); tu.k.aci = Math.max(-.9, Math.min(.9, tu.k.aci - vx * .012)); return; }
    if(Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 8){ clearTimeout(dunya.tutZ); dunya.aday = null; }
    dunya.kam.x -= dx / dunya.kam.z; dunya.kam.y -= dy / dunya.kam.z;
    var m = izo(MERKEZ, MERKEZ), lim = (dunya.r + 3) * TW / 2; dunya.kam.x = Math.max(m.x - lim, Math.min(m.x + lim, dunya.kam.x)); dunya.kam.y = Math.max(m.y - lim / 2 - 40, Math.min(m.y + lim / 2 + 40, dunya.kam.y));
  });
  function bit(e){
    var p = P[e.pointerId]; delete P[e.pointerId]; if(Object.keys(P).length < 2) dunya.pinch = null; if(!p) return;
    clearTimeout(dunya.tutZ);
    var tu = dunya.tut;
    if(tu && tu.id === e.pointerId){ birak(tu); dunya.tut = null; return; }
    if(dunya.aday && dunya.aday.id === e.pointerId && performance.now() - p.t0 < 250 && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 8) kartAc(dunya.aday.k, false);
    dunya.aday = null;
  }
  c.addEventListener("pointerup", bit); c.addEventListener("pointercancel", bit);
  c.addEventListener("wheel", function(e){ e.preventDefault(); dunya.kam.z = Math.max(.45, Math.min(2.4, dunya.kam.z * (e.deltaY < 0 ? 1.1 : .9))); }, { passive:false });
}
function birak(tu){
  var o = tu.k, hedef = tersIzo(tu.wx, tu.wy + KAR_Y * .88);
  if(!bosYer(hedef.x, hedef.y)){ var p = rastgeleYer(hedef.x, hedef.y, 2); hedef = bosYer(p.x, p.y) ? p : { x:o.x, y:o.y }; }
  o.x = hedef.x; o.y = hedef.y; o.hx = o.x; o.hy = o.y; o.bek = 2 + Math.random() * 3;
  var zy = izo(o.x, o.y).y; o.yuk = Math.max(0, Math.min(140, zy - (tu.wy + KAR_Y * .88))); o.vy = 0;
  var cakis = dunya.kar.filter(function(b){ return b !== o && Math.hypot(b.x - o.x, b.y - o.y) < .9; })[0];
  if(cakis){   // üst üste binmesin: bırakıldığı yöne göre yanına kay
    var ax = o.x - cakis.x, ay = o.y - cakis.y, ad = Math.hypot(ax, ay) || 1, yer = null;
    for(var m = 1; m < 2.6 && !yer; m += .3){ var cx = cakis.x + ax / ad * m, cy = cakis.y + ay / ad * m; if(bosYer(cx, cy)) yer = { x:cx, y:cy }; }
    if(!yer) yer = rastgeleYer(o.x, o.y, 1.6);
    o.kay = { x0:o.x, y0:o.y, x1:yer.x, y1:yer.y, bas:performance.now() + 220 }; o.hx = yer.x; o.hy = yer.y;
    tepki(cakis, "😤", 1400);
  }
  tepki(o, o.yuk > 40 ? "😵‍💫" : "🙂", 1500); titre(12);
  if(!o.kay) konumYaz(o);
}

/* ---------- bilgi kutusu ve düzenleme ---------- */
function kartKapat(){ var y = document.getElementById("dwKartYer"); if(y) y.innerHTML = ""; }
function etiketler(l, sinif){ return (l || []).filter(Boolean).map(function(t){ return '<span class="' + sinif + '">' + esc(t) + '</span>'; }).join(""); }
function kartAc(o, duzen){
  var y = document.getElementById("dwKartYer"); if(!y) return;
  if(duzen) return duzenle(o);
  var et = ETIKET.filter(function(e){ return (o.etiket || []).indexOf(e[0]) >= 0; }).map(function(e){ return e[1]; });
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><img src="' + esc(o.img || VARSAYILAN) + '" alt=""><div class="bos"><h3>' + esc(o.ad || "İsimsiz") + '</h3><small>' + esc([o.yakinlik, o.yer].filter(Boolean).join(" · ")) + '</small></div><button class="dwIk" id="dwDuz" aria-label="Düzenle">✏️</button><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    (o.tanit ? '<p>' + esc(o.tanit) + '</p>' : '') +
    (o.sev && o.sev.length ? '<small>Sevdiğim özellikleri</small><div class="dwEt">' + etiketler(o.sev, "dwYes") + '</div>' : '') +
    (o.dikkat && o.dikkat.length ? '<small>Dikkat ettiğim özellikleri</small><div class="dwEt">' + etiketler(o.dikkat, "dwTur") + '</div>' : '') +
    (o.icecek || o.yemek ? '<div class="dwIzgara"><div><small>Favori içecek</small><br>' + esc(o.icecek || "—") + '</div><div><small>Favori yemek</small><br>' + esc(o.yemek || "—") + '</div></div>' : '') +
    (et.length ? '<div class="dwEt">' + etiketler(et, "dwNot") + '</div>' : '') +
    '<div class="dwBag" id="dwBag">Rüya ve gün kayıtlarına bakılıyor…</div></div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); });
  document.getElementById("dwKap").onclick = kartKapat;
  document.getElementById("dwDuz").onclick = function(){ duzenle(o); };
  bag(o.ad).then(function(b){ var e = document.getElementById("dwBag"); if(!e) return;
    if(!b){ e.textContent = "İsim yazınca rüya ve gün kayıtlarınla eşleşir."; return; }
    e.innerHTML = '💭 Bu ay ' + b.ruya + ' rüyanda geçti' + (b.ort != null ? '<br>🙂 Onu yazdığın günlerde duygun ortalama ' + b.ort.toFixed(1).replace(".", ",") + '/10' : '<br><small>Gün kayıtlarında henüz adı geçmiyor</small>'); });
}
function duzenle(o){
  var yeni = !o; o = o || { id:"k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t:Date.now(), etiket:[] };
  var y = document.getElementById("dwKartYer"), img = o.img || "";
  function alan(id, et, v, ph){ return '<label for="' + id + '">' + et + '</label><input type="text" id="' + id + '" value="' + esc(v || "") + '" placeholder="' + esc(ph || "") + '" maxlength="80">'; }
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><div class="bos"><h3>' + (yeni ? "Yeni karakter" : "Düzenle") + '</h3><small>Bilgiler rüya şifrenle şifrelenir</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    '<label>Resim</label><div class="dwResim"><img id="dwRes" src="' + esc(img || VARSAYILAN) + '" alt=""><div><button class="dwIkinci" id="dwResSec" style="margin:0">🖼 Resim seç</button><small id="dwResNot">Düz arka planlı chibi resim en iyisi</small></div></div><input type="file" id="dwDosya" accept="image/*" hidden>' +
    alan("dwAd", "Adı", o.ad, "Elif") + alan("dwYak", "Yakınlığınız", o.yakinlik, "Yakın arkadaş") + alan("dwYer", "Nerede yaşıyor", o.yer, "Manisa") +
    '<label for="dwTan">Tanıtım · nerede tanıştınız</label><textarea id="dwTan" maxlength="400" placeholder="Lisede tanıştık…">' + esc(o.tanit || "") + '</textarea>' +
    alan("dwSev", "Sevdiğim özellikleri (virgülle)", (o.sev || []).join(", "), "Güler yüzlü, esprili") + alan("dwDik", "Dikkat ettiğim özellikleri (virgülle)", (o.dikkat || []).join(", "), "Geç uyur, dağınık") +
    alan("dwIc", "Favori içecek", o.icecek, "Soğuk latte") + alan("dwYe", "Favori yemek", o.yemek, "Mantı") +
    '<label>Etiketler</label><div class="dwSec" id="dwEtk">' + ETIKET.map(function(e){ return '<button type="button" data-e="' + e[0] + '" class="' + ((o.etiket || []).indexOf(e[0]) >= 0 ? "on" : "") + '">' + e[1] + '</button>'; }).join("") + '</div>' +
    '<button class="dwAna" id="dwKay">Kaydet</button>' + (yeni ? '' : '<button class="dwIkinci" id="dwSil">🗑 Karakteri sil</button>') + '</div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); });
  document.getElementById("dwKap").onclick = kartKapat;
  document.querySelectorAll("#dwEtk button").forEach(function(b){ b.onclick = function(){ b.classList.toggle("on"); }; });
  document.getElementById("dwResSec").onclick = function(){ document.getElementById("dwDosya").click(); };
  document.getElementById("dwDosya").onchange = function(){ var f = this.files && this.files[0]; if(!f) return; var not = document.getElementById("dwResNot"); not.textContent = "Hazırlanıyor…";
    resimHazirla(f).then(function(r){ img = r.img; document.getElementById("dwRes").src = img; not.textContent = r.kesildi ? "Arka plan silindi ✓" : "Arka plan düz değil, olduğu gibi kullanılacak"; }).catch(function(){ not.textContent = "Resim açılamadı"; }); };
  var sb = document.getElementById("dwSil"); if(sb) sb.onclick = function(){
    if(!sb.dataset.emin){ sb.dataset.emin = "1"; sb.textContent = "Emin misin? Tekrar bas"; return; }
    karakterSil(o.id).then(function(){ dunya.kar = dunya.kar.filter(function(k){ return k.id !== o.id; }); try{ localStorage.removeItem("dolphsleep.dk." + o.id); }catch(e){} kartKapat(); bilgiYaz(); toast("Silindi"); }).catch(function(){ toast("Silinemedi"); }); };
  document.getElementById("dwKay").onclick = function(){
    var ad = document.getElementById("dwAd").value.trim(); if(ad.length < 1){ toast("Adını yaz"); return; }
    function liste(id){ return document.getElementById(id).value.split(",").map(function(s){ return s.trim(); }).filter(Boolean).slice(0, 12); }
    var v = { id:o.id, t:o.t || Date.now(), ad:ad, yakinlik:document.getElementById("dwYak").value.trim(), yer:document.getElementById("dwYer").value.trim(), tanit:document.getElementById("dwTan").value.trim(),
      sev:liste("dwSev"), dikkat:liste("dwDik"), icecek:document.getElementById("dwIc").value.trim(), yemek:document.getElementById("dwYe").value.trim(),
      etiket:[].map.call(document.querySelectorAll("#dwEtk button.on"), function(b){ return b.getAttribute("data-e"); }), img:img };
    var b = this; b.disabled = true; b.textContent = "Kaydediliyor…";
    karakterKaydet(v).then(function(){
      if(yeni){ karakterEkle(v); tepki(v, "👋", 2200); } else { var k = dunya.kar.filter(function(z){ return z.id === o.id; })[0]; if(k){ Object.keys(v).forEach(function(key){ k[key] = v[key]; }); var im = new Image(); im.src = v.img || VARSAYILAN; k._img = im; bag(k.ad).then(function(bb){ k._bag = bb; }); } }
      bilgiYaz(); kartAc(yeni ? v : dunya.kar.filter(function(z){ return z.id === o.id; })[0], false);
    }).catch(function(e){ console.warn(e); b.disabled = false; b.textContent = "Kaydet"; toast("Kaydedilemedi"); });
  };
}

window.dolphWorld = { ac:ac, kapat:kapat, _d:function(){ return dunya; } };
})();
