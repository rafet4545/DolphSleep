/* ================= DOLPH WORLD (v41) =================
   Ev ikonuna basınca yüklenir. Uyku/rüya/gün koduna dokunmaz; sadece index.html'deki
   genel yardımcıları kullanır (sifrele, coz, KRIPTO, altRef, FBS, rAcik, G, toast, esc, titre…).
   - Büyük yarı kuş bakışı yeşil harita (72x72), 12 bina; sürükle = gez, iki parmak = yakınlaştır
   - Kenarlar sisli; hedefe uyulan her gece yeni arazi açılır
   - Karakterler: kullanıcının resmi (arka plan otomatik + dokunarak silinir), rüya şifresiyle şifreli
   - Kısa dokunuş: bilgi kutusu · basılı tut: enseden kaldır, bırakılacak kare önceden görünür */
(function(){
"use strict";
var TW = 64, TH = 32, N = 72, MERKEZ = 36, MAX_KAR = 12, KAR_Y = 78;
var OX = N * TW / 2 + 40, OY = 60, SIS = "#eef4f8";
var dunya = null;

/* ---------- yardımcılar ---------- */
function rng(s){ return function(){ s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function izo(x, y){ return { x:(x - y) * TW / 2 + OX, y:(x + y) * TH / 2 + OY }; }
function tersIzo(wx, wy){ var a = (wx - OX) / (TW / 2), b = (wy - OY) / (TH / 2); return { x:(a + b) / 2, y:(b - a) / 2 }; }
function kucuk(s){ return String(s || "").toLocaleLowerCase("tr"); }
function saat(){ var d = new Date(); return d.getHours() + d.getMinutes() / 60; }
function geceMi(){ var h = saat(); return h >= 23 || h < 7; }
function tuval(w, h){ var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function uzak(x, y){ return Math.sqrt((x - MERKEZ) * (x - MERKEZ) + (y - MERKEZ) * (y - MERKEZ)); }
function sinir(v, a, b){ return Math.max(a, Math.min(b, v)); }

function acikYaricap(){
  var n = 0; try{ gercekGeceler().forEach(function(g){ if(degerlendir(g).tam) n++; }); }catch(e){}
  return { r:Math.min(MERKEZ - 2, 13 + n * 0.5), n:n };
}

/* ---------- harita üretimi (her cihazda aynı) ---------- */
var BINALAR = [
  { tur:"ev", x:35, y:35, kat:2, renk:0 }, { tur:"kafe", x:41, y:31, kat:1, renk:1 },
  { tur:"ev", x:29, y:39, kat:1, renk:2 }, { tur:"ev", x:42, y:39, kat:2, renk:3 }, { tur:"ev", x:32, y:29, kat:1, renk:4 },
  { tur:"ev", x:25, y:32, kat:2, renk:5 }, { tur:"ev", x:47, y:35, kat:1, renk:1 }, { tur:"ev", x:37, y:45, kat:2, renk:2 },
  { tur:"ev", x:22, y:43, kat:1, renk:3 }, { tur:"ev", x:48, y:27, kat:2, renk:4 }, { tur:"ev", x:36, y:21, kat:1, renk:5 },
  { tur:"ev", x:51, y:45, kat:1, renk:0 }
];
var RENKLER = [ ["#efe2c9", "#d9c7a6", "#b5523b", "#8f3d2b"], ["#f4e3c3", "#e2cfa8", "#e05a4f", "#b8433a"], ["#dfeaf2", "#c6d6e2", "#4f7fb8", "#3c6494"],
  ["#f6e7d0", "#e5d1b4", "#5f9b6a", "#477a51"], ["#f3dfe2", "#e2c6ca", "#a45d8a", "#834670"], ["#efe9da", "#dbd2bd", "#6b6f80", "#525665"] ];
function haritaKur(){
  var r = rng(4545), z = [], nesne = [];
  for(var y = 0; y < N; y++){ z[y] = []; for(var x = 0; x < N; x++) z[y][x] = { t:"cim", v:r() }; }
  function gol(cx, cy, rx, ry){ for(var y = 0; y < N; y++) for(var x = 0; x < N; x++){ var d = ((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry); if(d < 1) z[y][x].t = "su"; else if(d < 1.5 && z[y][x].t === "cim") z[y][x].t = "kum"; } }
  gol(40, 36.5, 2.4, 1.6); gol(28, 51, 3.4, 2.4); gol(53, 20, 2.8, 3.6); gol(57, 53, 4, 3); gol(17, 22, 3, 2.5); gol(23, 36.5, 1.6, 1.3);
  function yol(x0, y0, x1, y1){ var x = x0, y = y0, g = 0; while((x !== x1 || y !== y1) && g++ < 400){ if(z[y][x].t === "cim") z[y][x].t = "yol"; if(x !== x1 && (y === y1 || r() < .5)) x += x1 > x ? 1 : -1; else y += y1 > y ? 1 : -1; } if(z[y][x].t === "cim") z[y][x].t = "yol"; }
  BINALAR.forEach(function(b){ b.w = 2; b.h = 2; for(var y = b.y - 1; y < b.y + 3; y++) for(var x = b.x - 1; x < b.x + 3; x++) if(z[y][x].t !== "cim") z[y][x].t = "cim"; });
  BINALAR.forEach(function(b, i){ if(i) yol(b.x + 1, b.y + 2, 36, 37); });
  yol(36, 37, 36, 40);
  BINALAR.forEach(function(b){ for(var y = b.y; y < b.y + b.h; y++) for(var x = b.x; x < b.x + b.w; x++){ z[y][x].dolu = b; z[y][x].t = "cim"; } nesne.push({ tur:"bina", x:b.x + b.w - .5, y:b.y + b.h - .5, b:b }); });
  [[31.5, 37.5], [38.6, 41.2], [44.5, 33.5], [27.5, 45.5]].forEach(function(p){ var k = z[Math.floor(p[1])][Math.floor(p[0])]; if(!k.dolu && k.t !== "su"){ k.dolu = 1; nesne.push({ tur:"bank", x:p[0], y:p[1] }); } });
  for(var y2 = 1; y2 < N - 1; y2++) for(var x2 = 1; x2 < N - 1; x2++){
    var k = z[y2][x2]; if(k.t !== "cim" || k.dolu) continue;
    var yakinBina = BINALAR.some(function(b){ return x2 >= b.x - 1 && x2 <= b.x + 2 && y2 >= b.y - 1 && y2 <= b.y + 3; });
    var d = uzak(x2, y2), yogun = yakinBina ? 0 : d < 5 ? 0 : d < 10 ? .04 : d < 16 ? .12 : d < 24 ? .3 : .5;
    if((x2 - 14) * (x2 - 14) + (y2 - 30) * (y2 - 30) < 40 || (x2 - 44) * (x2 - 44) + (y2 - 58) * (y2 - 58) < 50) yogun = .75;   // orman cepleri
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
  c = tuval(64, 96); x = c.getContext("2d");
  x.fillStyle = "#6b4a33"; x.fillRect(29, 62, 6, 22);
  [["#2f7d55", 32, 44, 24], ["#3f9b6b", 26, 38, 16], ["#4fae7b", 38, 32, 13], ["#5cc08a", 30, 28, 8]].forEach(function(a){ x.fillStyle = a[0]; x.beginPath(); x.arc(a[1], a[2], a[3], 0, 7); x.fill(); });
  SP.agac = c;
  c = tuval(64, 110); x = c.getContext("2d");
  x.fillStyle = "#5a3d2a"; x.fillRect(29, 84, 6, 18);
  [[0, 30, "#24684a"], [22, 26, "#2f7d55"], [42, 20, "#3a9163"]].forEach(function(a){ x.fillStyle = a[2]; x.beginPath(); x.moveTo(32, 6 + a[0]); x.lineTo(32 + a[1], 70 + a[0] * .45); x.lineTo(32 - a[1], 70 + a[0] * .45); x.closePath(); x.fill(); });
  SP.cam = c;
  BINALAR.forEach(function(b){ var k = b.tur + b.renk + b.kat; if(!SP[k]){ var rr = RENKLER[b.renk]; SP[k] = binaCiz(rr[0], rr[1], rr[2], rr[3], b.kat, b.tur === "kafe"); } });
}
function binaCiz(sol, sag, cat1, cat2, kat, tente){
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
  p([cx + 18, by - 9, cx + 30, by - 15, cx + 30, by - 39, cx + 18, by - 33], "#7a5a3c");
  if(tente){ for(var i = 0; i < 6; i++) p([cx - 64 + i * 11, by - 32 - yuk + i * 5.5, cx - 53 + i * 11, by - 26.5 - yuk + i * 5.5, cx - 53 + i * 11, by - 16 - yuk + i * 5.5, cx - 64 + i * 11, by - 21.5 - yuk + i * 5.5], i % 2 ? "#ffffff" : "#e05a4f"); }
  return c;
}
function pencereler(x, cx, by, kat, isik){
  x.fillStyle = isik ? "#ffd97a" : "#9fd0ee";
  var ps = kat === 2 ? [[-50, -40, 1], [-24, -27, 1], [-50, -74, 1], [-24, -61, 1], [8, -62, 0], [40, -78, 0]] : [[-48, -38, 1], [-22, -25, 1], [8, -40, 0]];
  ps.forEach(function(q){ var sx = cx + q[0], sy = by + q[1], e = 12, d = q[2] ? 6 : -6; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + e, sy + d); x.lineTo(sx + e, sy + d - 14); x.lineTo(sx, sy - 14); x.closePath(); x.fill(); });
}

/* ---------- zemin (her karede, sadece görünen kareler) ---------- */
var ZRENK = { cim:["#7cc86a", "#76c063", "#82cf70"], kum:["#e9d9a6", "#e4d29c", "#efe0b0"], yol:["#e6cf9a", "#dfc78f", "#ead5a2"], su:["#5bb2d9", "#56aad2", "#62bade"] };
function karo(path, p){ path.moveTo(p.x, p.y); path.lineTo(p.x + TW / 2, p.y + TH / 2); path.lineTo(p.x, p.y + TH); path.lineTo(p.x - TW / 2, p.y + TH / 2); path.closePath(); }
function gorunur(){ var a = ekranDunya(0, 0), b = ekranDunya(innerWidth, innerHeight); return { x0:a.x - TW, y0:a.y - 180, x1:b.x + TW, y1:b.y + TH }; }
function zeminCiz(x, v, t){
  var z = dunya.h.z, kova = {}, r = dunya.r + 2.5;
  for(var y = 0; y < N; y++) for(var xx = 0; xx < N; xx++){
    var p = izo(xx, y); if(p.x < v.x0 || p.x > v.x1 || p.y < v.y0 || p.y > v.y1) continue;
    if(uzak(xx + .5, y + .5) > r) continue;
    var k = z[y][xx], ad = k.t + Math.floor(k.v * 3);
    if(!kova[ad]) kova[ad] = { r:ZRENK[k.t][Math.floor(k.v * 3)], p:new Path2D() };
    karo(kova[ad].p, p);
  }
  Object.keys(kova).forEach(function(k){ x.fillStyle = kova[k].r; x.fill(kova[k].p); });
  x.fillStyle = "rgba(255,255,255,.5)";
  for(var y2 = 0; y2 < N; y2++) for(var x2 = 0; x2 < N; x2++){ var kk = z[y2][x2]; if(kk.t !== "su" || kk.v < .7) continue; var q = izo(x2, y2); if(q.x < v.x0 || q.x > v.x1 || q.y < v.y0 || q.y > v.y1) continue; var o = Math.sin(t * 1.5 + kk.v * 20) * 5; x.fillRect(q.x - 6 + o, q.y + 14, 12, 2); }
}
function sisHazirla(r){
  var rr = rng(77), l = [], adet = Math.round(r * 14);
  for(var i = 0; i < adet; i++){ var a = rr() * Math.PI * 2, d = r + .2 + rr() * 1.6; l.push({ x:MERKEZ + Math.cos(a) * d, y:MERKEZ + Math.sin(a) * d, s:18 + rr() * 28, b:rr() < .5 }); }
  return l;
}
function sisCiz(x, v){
  var r = dunya.r, kova = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  for(var y = -8; y < N + 8; y++) for(var xx = -8; xx < N + 8; xx++){
    var p = izo(xx, y); if(p.x < v.x0 || p.x > v.x1 || p.y < v.y0 || p.y > v.y1) continue;
    var d = uzak(xx + .5, y + .5) - r + .6; if(d <= 0) continue;
    karo(kova[Math.min(3, Math.floor(d * 2.2))], p);
  }
  [.35, .6, .85, 1].forEach(function(a, i){ x.globalAlpha = a; x.fillStyle = SIS; x.fill(kova[i]); }); x.globalAlpha = 1;
  dunya.sis.forEach(function(b){ var p = izo(b.x, b.y), s = b.s; if(p.x < v.x0 - 60 || p.x > v.x1 + 60 || p.y < v.y0 - 60 || p.y > v.y1 + 60) return;
    x.fillStyle = b.b ? "#ffffff" : "#f4f8fb"; x.beginPath(); x.arc(p.x, p.y, s, 0, 7); x.arc(p.x + s * .8, p.y + 4, s * .7, 0, 7); x.arc(p.x - s * .8, p.y + 5, s * .65, 0, 7); x.fill(); });
}

/* ---------- karakter verisi (rüya şifresiyle) ---------- */
function kolRef(){ return FBS.F.collection(FBS.db, "dolphsleep", kullanici.uid, "dunya"); }
function sifreliMi(){ return kilitli() && KRIPTO.key; }
function karakterYukle(){
  return FBS.F.getDocs(kolRef()).then(function(q){
    return Promise.all(q.docs.map(function(d){ var v = d.data() || {};
      if(v.enc){ if(!KRIPTO.key) return Promise.resolve(null); return coz(KRIPTO.key, v.enc).then(function(o){ o.id = d.id; return o; }, function(){ return null; }); }
      if(v.acik) return Promise.resolve(Object.assign(JSON.parse(v.acik), { id:d.id }));
      return Promise.resolve(null);
    }));
  }).then(function(l){ return l.filter(Boolean).sort(function(a, b){ return (a.t || 0) - (b.t || 0); }); });
}
var KAYIT_ALAN = ["id", "t", "ad", "yakinlik", "yer", "tanit", "sev", "dikkat", "icecek", "yemek", "etiket", "img", "anilar"];
function karakterKaydet(o){
  var v = {}; KAYIT_ALAN.forEach(function(k){ if(o[k] !== undefined) v[k] = o[k]; });
  var p = sifreliMi() ? sifrele(KRIPTO.key, v).then(function(e){ return { t:Date.now(), enc:e }; }) : Promise.resolve({ t:Date.now(), acik:JSON.stringify(v) });
  return p.then(function(doc){ return FBS.F.setDoc(altRef("dunya", o.id), doc); });
}
function karakterSil(id){ return FBS.F.deleteDoc(altRef("dunya", id)); }
function konumAl(id){ try{ return JSON.parse(localStorage.getItem("dolphsleep.dk2." + id)); }catch(e){ return null; } }
function konumYaz(k){ try{ localStorage.setItem("dolphsleep.dk2." + k.id, JSON.stringify({ x:k.x, y:k.y })); }catch(e){} }

/* ---------- resim: arka plan silme ---------- */
function fark(p, i, r, g, b){ return Math.abs(p[i] - r) + Math.abs(p[i + 1] - g) + Math.abs(p[i + 2] - b); }
/* tohumlardan yayılan "sihirli değnek": komşu farkı küçük ve arka plan rengine yakın olan pikseller silinir */
function yayilSil(c, tohum, renkler, adim, esik){
  var x = c.getContext("2d"), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), p = d.data;
  var gor = new Uint8Array(w * h), yig = new Int32Array(w * h), n = 0, sil = 0;
  function enYakin(i){ var m = 1e9; for(var k = 0; k < renkler.length; k++){ var f = fark(p, i, renkler[k][0], renkler[k][1], renkler[k][2]); if(f < m) m = f; } return m; }
  tohum.forEach(function(q){ if(!gor[q]){ gor[q] = 1; yig[n++] = q; } });
  while(n){
    var q = yig[--n], o = q * 4;
    var sayd = p[o + 3] < 10;
    var cr = p[o], cg = p[o + 1], cb = p[o + 2];
    if(!sayd && enYakin(o) > esik) continue;
    p[o + 3] = 0; sil++;
    var qx = q % w, qy = (q / w) | 0, kom = [qx > 0 ? q - 1 : -1, qx < w - 1 ? q + 1 : -1, qy > 0 ? q - w : -1, qy < h - 1 ? q + w : -1];
    for(var k = 0; k < 4; k++){ var m = kom[k]; if(m < 0 || gor[m]) continue; var mo = m * 4;
      if(p[mo + 3] < 10 || enYakin(mo) < 40 || (!sayd && Math.abs(p[mo] - cr) + Math.abs(p[mo + 1] - cg) + Math.abs(p[mo + 2] - cb) < adim && enYakin(mo) <= esik)){ gor[m] = 1; yig[n++] = m; } }
  }
  // kenar saçağı: silinen alana değen ve arka plana benzeyen pikselleri incelt
  for(var tur = 0; tur < 2; tur++){
    var sil2 = [];
    for(var yy = 1; yy < h - 1; yy++) for(var xx = 1; xx < w - 1; xx++){ var io = (yy * w + xx) * 4; if(p[io + 3] < 10) continue;
      if(p[io - 1] < 10 || p[io + 7] < 10 || p[io - w * 4 + 3] < 10 || p[io + w * 4 + 3] < 10){ var f = enYakin(io); if(f < 110) sil2.push(io, 0); else if(f < 190) sil2.push(io, Math.min(p[io + 3], 140)); } }
    for(var j = 0; j < sil2.length; j += 2) p[sil2[j] + 3] = sil2[j + 1];
  }
  x.putImageData(d, 0, 0);
  return sil / (w * h);
}
/* sadece büyük parça(lar) kalsın: kenarda kalan küçük izler gider */
function parcaTemizle(c){
  var x = c.getContext("2d"), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), p = d.data;
  var et = new Int32Array(w * h), boy = [0], yig = new Int32Array(w * h), id = 0;
  for(var s = 0; s < w * h; s++){ if(et[s] || p[s * 4 + 3] < 25) continue; id++; var n = 0, say = 0; yig[n++] = s; et[s] = id;
    while(n){ var q = yig[--n]; say++; var qx = q % w, qy = (q / w) | 0, kom = [qx > 0 ? q - 1 : -1, qx < w - 1 ? q + 1 : -1, qy > 0 ? q - w : -1, qy < h - 1 ? q + w : -1];
      for(var k = 0; k < 4; k++){ var m = kom[k]; if(m >= 0 && !et[m] && p[m * 4 + 3] >= 25){ et[m] = id; yig[n++] = m; } } }
    boy[id] = say; }
  var enb = 0; for(var i = 1; i <= id; i++) if(boy[i] > enb) enb = boy[i];
  for(var j = 0; j < w * h; j++){ if(p[j * 4 + 3] === 0) continue; var e = et[j]; if(e ? boy[e] < enb * .12 : true) p[j * 4 + 3] = 0; }
  x.putImageData(d, 0, 0);
}
function otoSil(c){
  var x = c.getContext("2d"), w = c.width, h = c.height, p = x.getImageData(0, 0, w, h).data, kova = {}, top = 0;
  function ekle(q){ var o = q * 4; if(p[o + 3] < 10) return; var k = (p[o] >> 5) + "," + (p[o + 1] >> 5) + "," + (p[o + 2] >> 5); if(!kova[k]) kova[k] = { n:0, r:0, g:0, b:0, q:[] }; var b = kova[k]; b.n++; b.r += p[o]; b.g += p[o + 1]; b.b += p[o + 2]; b.q.push(q); top++; }
  for(var i = 0; i < w; i++){ ekle(i); ekle((h - 1) * w + i); } for(var j = 1; j < h - 1; j++){ ekle(j * w); ekle(j * w + w - 1); }
  if(!top) return false;
  var renkler = [], tohum = [];
  Object.keys(kova).forEach(function(k){ var b = kova[k]; if(b.n >= top * .06){ renkler.push([b.r / b.n, b.g / b.n, b.b / b.n]); tohum = tohum.concat(b.q); } });
  if(!renkler.length) return false;
  var yedek = x.getImageData(0, 0, w, h), oran = yayilSil(c, tohum, renkler, 26, 170);
  if(oran > .93){ x.putImageData(yedek, 0, 0); return false; }
  parcaTemizle(c); return true;
}
function degnekSil(c, px, py){
  var p = c.getContext("2d").getImageData(px, py, 1, 1).data;
  if(p[3] < 10) return false;
  yayilSil(c, [py * c.width + px], [[p[0], p[1], p[2]]], 30, 120); parcaTemizle(c); return true;
}
function kirpVer(c){
  var w = c.width, h = c.height, d2 = c.getContext("2d").getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = 0, y1 = 0;
  for(var yy = 0; yy < h; yy++) for(var xx = 0; xx < w; xx++) if(d2[(yy * w + xx) * 4 + 3] > 20){ if(xx < x0) x0 = xx; if(xx > x1) x1 = xx; if(yy < y0) y0 = yy; if(yy > y1) y1 = yy; }
  if(x1 <= x0){ x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
  var cw = x1 - x0 + 1, ch = y1 - y0 + 1, s2 = Math.min(1, 360 / ch), son = tuval(Math.round(cw * s2), Math.round(ch * s2));
  son.getContext("2d").drawImage(c, x0, y0, cw, ch, 0, 0, son.width, son.height);
  var u = son.toDataURL("image/webp", .86); if(u.indexOf("image/webp") < 0) u = son.toDataURL("image/png");
  return u;
}
function resimTuvale(src){
  return new Promise(function(ok, no){ var im = new Image(); im.onerror = no; im.onload = function(){
    var olc = Math.min(1, 640 / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * olc)), h = Math.max(1, Math.round(im.height * olc));
    var c = tuval(w, h); c.getContext("2d").drawImage(im, 0, 0, w, h); ok(c); }; im.src = src; });
}
function dosyaOku(f){ return new Promise(function(ok, no){ var fr = new FileReader(); fr.onerror = no; fr.onload = function(){ ok(fr.result); }; fr.readAsDataURL(f); }); }

var VARSAYILAN = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 200"><ellipse cx="60" cy="70" rx="44" ry="46" fill="#f9e0cd" stroke="#7a4a3a" stroke-width="3"/><path d="M16 66 C14 30 40 18 60 18 C82 18 106 30 104 66 C96 50 84 44 60 44 C36 44 24 50 16 66Z" fill="#6b4a33"/><circle cx="44" cy="74" r="8" fill="#3a1a10"/><circle cx="76" cy="74" r="8" fill="#3a1a10"/><circle cx="41" cy="71" r="3" fill="#fff"/><circle cx="73" cy="71" r="3" fill="#fff"/><path d="M50 94 Q60 102 70 94" fill="none" stroke="#7a3a2a" stroke-width="3" stroke-linecap="round"/><path d="M30 120 Q60 108 90 120 L96 170 L24 170Z" fill="#7fc8a9" stroke="#3e7d62" stroke-width="3"/><rect x="38" y="168" width="16" height="26" rx="6" fill="#33415c"/><rect x="66" y="168" width="16" height="26" rx="6" fill="#33415c"/></svg>');

/* ---------- rüya ve gün bağlantısı (cihaz içinde) ---------- */
function bag(o){
  var a = kucuk(o.ad).trim(), an = o.anilar || [];
  var iyi = an.filter(function(z){ return z.iyi; }).length, kotu = an.length - iyi;
  if(a.length < 2) return Promise.resolve({ ruya:null, ort:null, bugun:null, iyi:iyi, kotu:kotu });
  var bu = isoGun(Date.now()).slice(0, 7);
  return (typeof rHazirla === "function" ? rHazirla() : Promise.resolve()).then(function(){
    var ruya = 0; try{ tumRuyalar().forEach(function(r){ if(String(r.gun || "").indexOf(bu) === 0 && kucuk((r.baslik || "") + " " + (r.metin || "") + " " + (r.ham || "")).indexOf(a) >= 0) ruya++; }); }catch(e){}
    var top = 0, say = 0;
    try{ gHazir(); Object.keys(G.gunler).forEach(function(k){ var d = G.gunler[k], l = (d.anlar || []), gecti = l.some(function(z){ return kucuk(z.not).indexOf(a) >= 0; }) || (d.kapanis && kucuk(JSON.stringify(d.kapanis)).indexOf(a) >= 0);
      if(gecti) l.forEach(function(z){ if(z.p){ top += z.p; say++; } }); }); }catch(e){}
    var bugun = null; try{ var d = G.gunler[isoGun(Date.now())]; if(d){ var l = (d.anlar || []).filter(function(z){ return kucuk(z.not).indexOf(a) >= 0 && z.p; }); if(l.length){ var ort = l.reduce(function(s, z){ return s + z.p; }, 0) / l.length; bugun = ort >= 7 ? "😄" : ort <= 4 ? "😔" : null; } } }catch(e){}
    return { ruya:ruya, ort:say ? top / say : null, bugun:bugun, iyi:iyi, kotu:kotu };
  });
}

/* ---------- ekran ---------- */
var ETIKET = [["yagmur", "🌧️ Yağmur sever"], ["kar", "❄️ Kar sever"], ["gece", "🦉 Gece kuşu"], ["sabah", "🏃 Sabah koşucusu"], ["kahve", "☕ Kahveci"]];
function css(){
  if(document.getElementById("dwCss")) return;
  var s = document.createElement("style"); s.id = "dwCss";
  s.textContent = "#dunya{position:fixed;inset:0;z-index:40;background:" + SIS + ";touch-action:none;overscroll-behavior:none}" +
    "#dunya canvas#dwTuval{position:absolute;inset:0;width:100%;height:100%}" +
    ".dwUst{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:center;padding:calc(env(safe-area-inset-top) + 14px) 16px 8px;pointer-events:none}" +
    ".dwUst>*{pointer-events:auto}.dwEv{width:44px;height:44px;border-radius:12px;border:0;padding:0;background:rgba(20,26,60,.55);cursor:pointer}" +
    ".dwBtn{border:0;border-radius:999px;padding:10px 16px;font:inherit;font-size:14px;font-weight:700;background:rgba(20,26,60,.7);color:#fff;cursor:pointer}" +
    ".dwKart{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);max-width:480px;margin:0 auto;max-height:78vh;overflow:auto;background:#141a3d;color:#eef0ff;border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:16px 18px;box-shadow:0 20px 60px rgba(0,0,0,.45);transform:translateY(12px) scale(.97);opacity:0;transition:transform .32s cubic-bezier(.2,1.4,.4,1),opacity .2s}" +
    ".dwKart.ac{transform:none;opacity:1}.dwKart h3{margin:0;font-size:19px}.dwKart small{color:#aab0d6}.dwKart p{margin:4px 0 10px;line-height:1.55}" +
    ".dwBas{display:flex;gap:12px;align-items:center;margin-bottom:8px}.dwBas img{width:54px;height:54px;object-fit:contain;border-radius:14px;background:rgba(255,255,255,.06)}" +
    ".dwBas .bos{flex:1}.dwIk{border:0;background:rgba(255,255,255,.08);color:#fff;border-radius:10px;width:38px;height:38px;font-size:17px;cursor:pointer}" +
    ".dwEt{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.dwEt span{font-size:12.5px;padding:4px 10px;border-radius:999px}.dwBosluk{color:#6f76a3}" +
    ".dwYes{background:rgba(79,224,160,.16);color:#7ff0bd}.dwTur{background:rgba(255,150,90,.16);color:#ffb88a}.dwNot{background:rgba(255,255,255,.08);color:#dfe3ff}" +
    ".dwIzgara{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 10px}.dwIzgara div{background:rgba(255,255,255,.06);border-radius:12px;padding:8px 10px}" +
    ".dwBag{border-top:1px solid rgba(255,255,255,.1);padding-top:8px;font-size:13px;color:#c7cdf3}" +
    ".dwAni{border-top:1px solid rgba(255,255,255,.1);margin-top:10px;padding-top:8px}.dwAniL{display:flex;flex-direction:column;gap:6px;margin:6px 0}" +
    ".dwAniL div{display:flex;gap:8px;align-items:flex-start;background:rgba(255,255,255,.05);border-radius:12px;padding:8px 10px;font-size:14px;line-height:1.45}.dwAniL div.iyi{border-left:3px solid #4fe0a0}.dwAniL div.kotu{border-left:3px solid #ff8a5c}" +
    ".dwAniL div span{flex:1;white-space:pre-wrap}.dwAniL div small{display:block}.dwAniL button{border:0;background:none;color:#8a90b8;font-size:14px;cursor:pointer;padding:0 2px}" +
    ".dwAniB{display:flex;gap:8px}.dwAniB button{flex:1;border:1px solid rgba(255,255,255,.16);background:none;color:#dfe3ff;border-radius:12px;padding:9px;font:inherit;font-size:13.5px;cursor:pointer}" +
    ".dwKart label{display:block;font-size:12.5px;color:#aab0d6;margin:10px 0 4px}.dwKart input[type=text],.dwKart textarea{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-size:15px}" +
    ".dwKart textarea{min-height:70px;resize:vertical}.dwSec{display:flex;flex-wrap:wrap;gap:6px}.dwSec button{border:1px solid rgba(255,255,255,.18);background:none;color:#dfe3ff;border-radius:999px;padding:6px 10px;font:inherit;font-size:13px;cursor:pointer}.dwSec button.on{background:rgba(255,200,87,.2);border-color:#ffc83d;color:#ffe08a}" +
    ".dwAna{width:100%;margin-top:14px;border:0;border-radius:14px;padding:13px;font:inherit;font-weight:800;font-size:15px;background:#ffd666;color:#2a1d00;cursor:pointer}.dwIkinci{width:100%;margin-top:8px;border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:11px;font:inherit;background:none;color:#dfe3ff;cursor:pointer}.dwIkinci:disabled{opacity:.4}" +
    ".dwOn{display:flex;justify-content:center;align-items:center;min-height:120px;border-radius:14px;background:repeating-conic-gradient(#2a3160 0 25%,#222850 0 50%) 0 0/18px 18px;padding:6px;margin-bottom:4px}" +
    ".dwOn canvas,.dwOn img{max-width:100%;max-height:230px;width:auto;height:auto;display:block;touch-action:manipulation}" +
    ".dwResB{display:flex;gap:8px}.dwResB button{flex:1}" +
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
    el.innerHTML = '<canvas id="dwTuval"></canvas><div class="dwUst"><button class="dwEv" id="dwGeri" aria-label="Ana ekrana dön">' + window.evIkonSvg() + '</button><button class="dwBtn" id="dwEkle">＋ Karakter</button></div><div id="dwKartYer"></div>';
    document.body.appendChild(el);
    var h = haritaKur(), ac2 = acikYaricap(), m = izo(MERKEZ, MERKEZ);
    dunya = { el:el, h:h, r:ac2.r, gece:ac2.n, sis:sisHazirla(ac2.r), kam:{ x:m.x, y:m.y + 40, z:1 }, kar:[], tut:null, pt:{}, son:performance.now(), raf:0 };
    document.getElementById("dwGeri").onclick = kapat;
    document.getElementById("dwEkle").onclick = function(){ if(dunya.kar.length >= MAX_KAR){ toast("En fazla " + MAX_KAR + " karakter"); return; } duzenle(null); };
    olaylar(); boyut(); window.addEventListener("resize", boyut);
    dunya.raf = requestAnimationFrame(cizDongu);
    karakterYukle().then(function(l){ if(!dunya) return; l.forEach(karakterEkle); }).catch(function(e){ toast("Karakterler yüklenemedi"); console.warn(e); });
  });
}
function kapat(){
  if(!dunya) return;
  bulutGecis(function(){ cancelAnimationFrame(dunya.raf); window.removeEventListener("resize", boyut); dunya.el.remove(); dunya = null; });
}
function boyut(){ if(!dunya) return; var c = document.getElementById("dwTuval"), d = Math.min(2, window.devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d; dunya.dpr = d; }

/* ---------- karakterler ---------- */
function bosYer(x, y){
  if(uzak(x, y) > dunya.r - .8) return false;
  var tx = Math.floor(x), ty = Math.floor(y); if(tx < 0 || ty < 0 || tx >= N || ty >= N) return false;
  var k = dunya.h.z[ty][tx]; return k.t !== "su" && !k.dolu;
}
function rastgeleYer(x0, y0, yar){
  for(var i = 0; i < 40; i++){ var x = x0 + (Math.random() * 2 - 1) * yar, y = y0 + (Math.random() * 2 - 1) * yar; if(bosYer(x, y)) return { x:x, y:y }; }
  return { x:MERKEZ + 1, y:MERKEZ + 3 };
}
/* bırakılacak yer: önce tam parmağın altı, uymazsa en yakın boş ve kimsenin olmadığı nokta */
function uygunYer(x, y, ben){
  function iyi(px, py){ return bosYer(px, py) && !dunya.kar.some(function(b){ return b !== ben && Math.hypot(b.x - px, b.y - py) < .9; }); }
  if(iyi(x, y)) return { x:x, y:y, kaydi:false };
  for(var r = .5; r <= 4; r += .5) for(var a = 0; a < 16; a++){ var px = x + Math.cos(a / 16 * Math.PI * 2) * r, py = y + Math.sin(a / 16 * Math.PI * 2) * r; if(iyi(px, py)) return { x:px, y:py, kaydi:true }; }
  return { x:ben.x, y:ben.y, kaydi:true };
}
function karakterEkle(o){
  var im = new Image(); im.src = o.img || VARSAYILAN; o._img = im;
  var k = konumAl(o.id); if(k && bosYer(k.x, k.y)){ o.x = k.x; o.y = k.y; } else { var p = rastgeleYer(MERKEZ + 1, MERKEZ + 3.5, 3); o.x = p.x; o.y = p.y; }
  o.hx = o.x; o.hy = o.y; o.bek = Math.random() * 3; o.yon = 1; o.aci = 0; o.av = 0; o.yuk = 0; o.vy = 0; o.tepki = null; o.faz = Math.random() * 6;
  dunya.kar.push(o);
  bag(o).then(function(b){ if(b && b.bugun) tepki(o, b.bugun, 6000); });
}
function tepki(o, e, ms){ o.tepki = { e:e, bit:performance.now() + (ms || 1600) }; }
function uyuyorMu(o){ return geceMi() && (o.etiket || []).indexOf("gece") < 0; }
function yay(o, hedef, dt){   // sarkaç yayı: sakin, ters dönmez
  var ivme = -55 * (o.aci - hedef) - 9 * o.av; o.av += ivme * dt; o.aci += o.av * dt; o.aci = sinir(o.aci, -.38, .38);
}
function karakterGuncelle(o, dt){
  var tu = dunya.tut;
  if(tu && tu.k === o){ tu.hiz *= Math.pow(.02, dt); yay(o, sinir(-tu.hiz * .0007, -.3, .3), dt); return; }
  yay(o, 0, dt);
  if(o.yuk > 0 || o.vy){ o.vy += 1400 * dt; o.yuk -= o.vy * dt; if(o.yuk <= 0){ o.yuk = 0; if(o.vy > 260){ o.vy = -o.vy * .3; } else { o.vy = 0; } } }
  if(uyuyorMu(o)){ if(!o.tepki || o.tepki.e !== "💤") tepki(o, "💤", 1e9); o.yuruyor = false; return; }
  if(o.tepki && o.tepki.e === "💤") o.tepki = null;
  var dx = o.hx - o.x, dy = o.hy - o.y, d = Math.sqrt(dx * dx + dy * dy);
  if(d < .05){
    if(o.yuruyor){ o.yuruyor = false; konumYaz(o); }
    o.bek -= dt;
    if(o.bek <= 0){
      var sec = Math.random();
      if(sec < .15 && !o.yuk){ o.vy = -330; o.yuk = .01; tepki(o, ["🎵", "✨", "😊", "👋"][Math.floor(Math.random() * 4)], 1400); o.bek = 1.5 + Math.random() * 2; }
      else if(sec < .3){ o.yon = -o.yon; o.bek = 1 + Math.random() * 2; }
      else { var p = rastgeleYer(o.x, o.y, 3); o.hx = p.x; o.hy = p.y; o.bek = 2 + Math.random() * 5; }
    }
    return;
  }
  var hiz = .75 * dt, nx = o.x + dx / d * Math.min(hiz, d), ny = o.y + dy / d * Math.min(hiz, d);
  var carp = dunya.kar.some(function(b){ if(b === o) return false; var yeni = Math.hypot(b.x - nx, b.y - ny); return yeni < .6 && yeni < Math.hypot(b.x - o.x, b.y - o.y); });
  if(bosYer(nx, ny) && !carp){ o.x = nx; o.y = ny; var sx = (dx - dy); if(Math.abs(sx) > .01) o.yon = sx > 0 ? 1 : -1; o.yuruyor = true; } else { o.hx = o.x; o.hy = o.y; }
}
function olcu(o){ var im = o._img, oran = im && im.naturalWidth ? im.naturalWidth / im.naturalHeight : .6; return { w:KAR_Y * oran, h:KAR_Y }; }
function karakterCiz(x, o, t){
  var p = izo(o.x, o.y), im = o._img, tut = dunya.tut && dunya.tut.k === o, ol = olcu(o), w = ol.w, h = ol.h;
  var yuru = o.yuruyor && !tut, adim = t * 9 + o.faz;
  var bob = yuru ? Math.abs(Math.sin(adim)) * 5 : 0, zy = p.y;
  if(!tut){ var gol = 1 - Math.min(.5, (o.yuk + bob) / 120); x.fillStyle = "rgba(0,0,0,.18)"; x.beginPath(); x.ellipse(p.x, zy, w * .32 * gol, 6 * gol, 0, 0, 7); x.fill(); }
  x.save();
  if(tut){
    x.translate(dunya.tut.wx, dunya.tut.wy); x.rotate(o.aci); x.scale(o.yon, 1);
    if(im.complete && im.naturalWidth) x.drawImage(im, -w / 2, -h * .12, w, h);
  } else {
    var ez = 1 + Math.sin(t * 2.2 + o.faz) * .018;          // nefes
    if(yuru) ez = 1 + (Math.abs(Math.sin(adim)) - .5) * .05;  // adımda hafif esneme
    if(o.vy && o.yuk < 3) ez = .9;                            // yere değince basılma
    var sal = yuru ? Math.sin(adim) * .07 : 0;
    x.translate(p.x, zy - o.yuk - bob); x.rotate(o.aci + sal); x.scale(o.yon * (2 - ez), ez);
    if(im.complete && im.naturalWidth) x.drawImage(im, -w / 2, -h, w, h);
  }
  x.restore();
  var e = o.tepki; if(e && performance.now() < e.bit){
    var bx = tut ? dunya.tut.wx + 26 : p.x + w * .35, by = tut ? dunya.tut.wy - 18 : zy - o.yuk - h - 6;
    x.fillStyle = "#ffffff"; x.beginPath(); x.arc(bx, by, 15, 0, 7); x.fill(); x.beginPath(); x.moveTo(bx - 8, by + 10); x.lineTo(bx - 14, by + 20); x.lineTo(bx - 2, by + 12); x.fill();
    x.font = "17px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(e.e, bx, by + 1);
  } else if(e) o.tepki = null;
  if(!tut && o.ad){ x.font = "bold 11px system-ui, sans-serif"; x.textAlign = "center"; x.fillStyle = "rgba(20,26,60,.65)"; var tw = x.measureText(o.ad).width + 12; x.beginPath(); if(x.roundRect) x.roundRect(p.x - tw / 2, zy + 4, tw, 16, 8); else x.rect(p.x - tw / 2, zy + 4, tw, 16); x.fill(); x.fillStyle = "#fff"; x.textBaseline = "middle"; x.fillText(o.ad, p.x, zy + 12.5); }
}
/* tutarken: bırakılacak kare */
function hedefCiz(x, t, ust){
  var tu = dunya.tut; if(!tu) return;
  if(ust){   // nesnelerin üstünde de görünsün: kesik çizgi + iğne
    var s2 = tu.son; if(!s2) return; var k2 = izo(Math.floor(s2.x), Math.floor(s2.y)), pk = new Path2D(); karo(pk, k2);
    x.save(); x.globalAlpha = .55; x.setLineDash([6, 5]); x.lineDashOffset = -t * 20; x.lineWidth = 2; x.strokeStyle = "#ffffff"; x.stroke(pk); x.restore();
    var ip = izo(s2.x, s2.y), zip = Math.sin(t * 5) * 3; x.fillStyle = "#ffd666"; x.strokeStyle = "rgba(20,26,60,.6)"; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(ip.x, ip.y - 8 + zip); x.lineTo(ip.x - 7, ip.y - 20 + zip); x.lineTo(ip.x + 7, ip.y - 20 + zip); x.closePath(); x.fill(); x.stroke(); return;
  }
  var ham = tersIzo(tu.wx, tu.wy + KAR_Y * .88), son = uygunYer(ham.x, ham.y, tu.k); tu.son = son;
  var nab = .55 + Math.sin(t * 6) * .2;
  if(son.kaydi){ var hk = izo(Math.floor(ham.x), Math.floor(ham.y)), pr = new Path2D(); karo(pr, hk); x.fillStyle = "rgba(255,90,90,.28)"; x.fill(pr); }
  var k = izo(Math.floor(son.x), Math.floor(son.y)), pa = new Path2D(); karo(pa, k);
  x.fillStyle = "rgba(255,255,255," + (nab * .5) + ")"; x.fill(pa);
  x.save(); x.setLineDash([6, 5]); x.lineDashOffset = -t * 20; x.lineWidth = 2; x.strokeStyle = "rgba(255,255,255,.95)"; x.stroke(pa); x.restore();
  var p = izo(son.x, son.y); x.fillStyle = "rgba(20,26,60,.3)"; x.beginPath(); x.ellipse(p.x, p.y, 16, 6, 0, 0, 7); x.fill();
}

/* ---------- çizim döngüsü ---------- */
function cizDongu(now){
  if(!dunya) return;
  var dt = Math.min(.05, (now - dunya.son) / 1000); dunya.son = now; var t = now / 1000;
  dunya.kar.forEach(function(o){ karakterGuncelle(o, dt); });
  kenarKaydir(dt);
  var c = document.getElementById("dwTuval"), x = c.getContext("2d"), k = dunya.kam, d = dunya.dpr || 1;
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = SIS; x.fillRect(0, 0, c.width, c.height);
  x.setTransform(d * k.z, 0, 0, d * k.z, c.width / 2 - k.x * d * k.z, c.height / 2 - k.y * d * k.z);
  var v = gorunur();
  zeminCiz(x, v, t);
  hedefCiz(x, t, false);
  var aksam = geceMi() || saat() > 18.5, l = [];
  dunya.h.nesne.forEach(function(n){ if(uzak(n.x, n.y) > dunya.r + 1.5) return; var p = izo(n.x, n.y); if(p.x < v.x0 - 100 || p.x > v.x1 + 100 || p.y < v.y0 || p.y > v.y1 + 200) return; l.push({ d:n.x + n.y, n:n }); });
  dunya.kar.forEach(function(o){ l.push({ d:(dunya.tut && dunya.tut.k === o) ? 1e5 : o.x + o.y + .01, k:o }); });
  l.sort(function(a, b){ return a.d - b.d; });
  l.forEach(function(e){
    if(e.k) return karakterCiz(x, e.k, t);
    var n = e.n, p = izo(n.x, n.y), zy = p.y;
    if(n.tur === "agac" || n.tur === "cam"){ var s = SP[n.tur], sc = n.s * .8, sal = Math.sin(t * 1.3 + n.x) * .02; x.save(); x.translate(p.x, zy + 4); x.rotate(sal); x.drawImage(s, -32 * sc, -s.height * sc, 64 * sc, s.height * sc); x.restore(); }
    else if(n.tur === "bina"){ var b = n.b, sp = SP[b.tur + b.renk + b.kat], q = izo(b.x + b.w / 2, b.y + b.h / 2), ox = q.x - 75, oy = q.y + TH / 2 - 150 + 16; x.drawImage(sp, ox, oy); var pi = SP["pencere" + b.kat]; x.save(); x.translate(ox, oy); pencereler(x, pi.cx, pi.by, b.kat, aksam && ((b.x + b.y) % 3 !== 0 || b.x === 35)); x.restore(); if(b.tur === "kafe"){ x.font = "bold 12px system-ui"; x.fillStyle = "#5a2f22"; x.textAlign = "center"; x.fillText("☕ Kafe", q.x, q.y - 92); } }
    else if(n.tur === "bank"){ x.fillStyle = "#8a6045"; x.save(); x.translate(p.x, zy); x.transform(1, .5, 0, 1, 0, 0); x.fillRect(-14, -10, 28, 5); x.fillRect(-14, -18, 28, 4); x.fillStyle = "#6b4a33"; x.fillRect(-12, -5, 3, 7); x.fillRect(9, -5, 3, 7); x.restore(); }
    else if(n.tur === "cicek"){ x.fillStyle = ["#ff8fb0", "#ffe26b", "#ffffff"][n.c]; x.beginPath(); x.arc(p.x - 4, zy - 2, 2.5, 0, 7); x.arc(p.x + 3, zy, 2.5, 0, 7); x.arc(p.x, zy - 5, 2.5, 0, 7); x.fill(); }
    else if(n.tur === "tas"){ x.fillStyle = "#a7a39a"; x.beginPath(); x.ellipse(p.x, zy - 3, 7, 4.5, 0, 0, 7); x.fill(); x.fillStyle = "#c4c0b6"; x.beginPath(); x.ellipse(p.x - 2, zy - 5, 3, 2, 0, 0, 7); x.fill(); }
  });
  hedefCiz(x, t, true);
  sisCiz(x, v);
  var h = saat(), renk = null;
  if(h >= 21 || h < 5.5) renk = "rgba(16,24,70,.42)"; else if(h >= 19) renk = "rgba(255,120,60,.16)"; else if(h < 7) renk = "rgba(120,140,220,.18)";
  if(renk){ x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = renk; x.fillRect(0, 0, c.width, c.height); }
  dunya.raf = requestAnimationFrame(cizDongu);
}

/* ---------- dokunma: gez, yakınlaştır, dokun, tut ---------- */
function ekranDunya(sx, sy){ var k = dunya.kam; return { x:(sx - innerWidth / 2) / k.z + k.x, y:(sy - innerHeight / 2) / k.z + k.y }; }
function kameraSinir(){ var m = izo(MERKEZ, MERKEZ), lim = (dunya.r + 2) * TW / 2, k = dunya.kam; k.x = sinir(k.x, m.x - lim, m.x + lim); k.y = sinir(k.y, m.y - lim / 2 - 60, m.y + lim / 2 + 80); }
function kenarKaydir(dt){   // tutarken ekran kenarına gelince harita kayar
  var tu = dunya.tut; if(!tu || tu.sx == null) return;
  var m = 60, vx = 0, vy = 0; if(tu.sx < m) vx = -1; else if(tu.sx > innerWidth - m) vx = 1; if(tu.sy < m + 60) vy = -1; else if(tu.sy > innerHeight - m) vy = 1;
  if(!vx && !vy) return; var h = 420 * dt / dunya.kam.z; dunya.kam.x += vx * h; dunya.kam.y += vy * h; kameraSinir();
  var w = ekranDunya(tu.sx, tu.sy); tu.wx = w.x; tu.wy = w.y;
}
function karakterBul(sx, sy){
  var w = ekranDunya(sx, sy), l = dunya.kar.slice().sort(function(a, b){ return (b.x + b.y) - (a.x + a.y); });
  for(var i = 0; i < l.length; i++){ var o = l[i], p = izo(o.x, o.y), ol = olcu(o);
    if(w.x > p.x - ol.w / 2 - 6 && w.x < p.x + ol.w / 2 + 6 && w.y > p.y - o.yuk - ol.h - 6 && w.y < p.y + 10) return o; }
  return null;
}
function olaylar(){
  var c = document.getElementById("dwTuval"), P = dunya.pt;
  c.addEventListener("pointerdown", function(e){
    try{ c.setPointerCapture(e.pointerId); }catch(er){}
    P[e.pointerId] = { x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY, t0:performance.now() };
    var ids = Object.keys(P);
    if(ids.length === 2){ clearTimeout(dunya.tutZ); dunya.aday = null; if(dunya.tut) return; var a = P[ids[0]], b = P[ids[1]]; dunya.pinch = { d:Math.hypot(a.x - b.x, a.y - b.y), z:dunya.kam.z }; return; }
    var o = karakterBul(e.clientX, e.clientY); dunya.aday = o ? { k:o, id:e.pointerId } : null;
    if(o) dunya.tutZ = setTimeout(function(){ if(!dunya || !dunya.aday || dunya.aday.k !== o) return; var p = P[e.pointerId]; if(!p) return;
      var w = ekranDunya(p.x, p.y); dunya.tut = { k:o, id:e.pointerId, wx:w.x, wy:w.y, sx:p.x, sy:p.y, hiz:0, zt:performance.now() };
      o.vy = 0; o.yuk = 0; o.yuruyor = false; o.av = 0; tepki(o, "😲", 1e9); titre(18); }, 250);
  });
  c.addEventListener("pointermove", function(e){
    var p = P[e.pointerId]; if(!p) return; var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    var ids = Object.keys(P), tu = dunya.tut;
    if(tu && tu.id === e.pointerId){ var now = performance.now(), dtm = Math.max(8, now - tu.zt); tu.zt = now; tu.hiz = tu.hiz * .6 + (dx / dtm * 1000) * .4; tu.sx = e.clientX; tu.sy = e.clientY; var w = ekranDunya(e.clientX, e.clientY); tu.wx = w.x; tu.wy = w.y; return; }
    if(dunya.pinch && ids.length === 2){ var a = P[ids[0]], b = P[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y); dunya.kam.z = sinir(dunya.pinch.z * d / dunya.pinch.d, .45, 2.4); return; }
    if(Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 8){ clearTimeout(dunya.tutZ); dunya.aday = null; }
    dunya.kam.x -= dx / dunya.kam.z; dunya.kam.y -= dy / dunya.kam.z; kameraSinir();
  });
  function bit(e){
    var p = P[e.pointerId]; delete P[e.pointerId]; if(Object.keys(P).length < 2) dunya.pinch = null; if(!p) return;
    clearTimeout(dunya.tutZ);
    var tu = dunya.tut;
    if(tu && tu.id === e.pointerId){ birak(tu); dunya.tut = null; return; }
    if(dunya.aday && dunya.aday.id === e.pointerId && performance.now() - p.t0 < 250 && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 8) kartAc(dunya.aday.k);
    dunya.aday = null;
  }
  c.addEventListener("pointerup", bit); c.addEventListener("pointercancel", bit);
  c.addEventListener("wheel", function(e){ e.preventDefault(); dunya.kam.z = sinir(dunya.kam.z * (e.deltaY < 0 ? 1.1 : .9), .45, 2.4); }, { passive:false });
}
function birak(tu){
  var o = tu.k, son = tu.son || uygunYer(o.x, o.y, o);
  o.x = son.x; o.y = son.y; o.hx = o.x; o.hy = o.y; o.bek = 2 + Math.random() * 3;
  var zy = izo(o.x, o.y).y; o.yuk = sinir(zy - (tu.wy + KAR_Y * .88), 0, 160); o.vy = 0;
  if(o.yuk < 1 && son.kaydi) o.yuk = 30;
  tepki(o, o.yuk > 60 ? "😵‍💫" : "🙂", 1500); titre(12);
  konumYaz(o);
}

/* ---------- bilgi kutusu ---------- */
function kartKapat(){ var y = document.getElementById("dwKartYer"); if(y) y.innerHTML = ""; }
function etiketler(l, sinif){ l = (l || []).filter(Boolean); return l.length ? l.map(function(t){ return '<span class="' + sinif + '">' + esc(t) + '</span>'; }).join("") : '<span class="dwBosluk">—</span>'; }
function bosOl(v){ return v ? esc(v) : '<span class="dwBosluk">—</span>'; }
function tarihYaz(ts){ try{ return new Date(ts).toLocaleDateString("tr-TR", { day:"numeric", month:"long", year:"numeric" }); }catch(e){ return ""; } }
function kartAc(o){
  var y = document.getElementById("dwKartYer"); if(!y) return;
  var et = ETIKET.filter(function(e){ return (o.etiket || []).indexOf(e[0]) >= 0; }).map(function(e){ return e[1]; });
  var anilar = (o.anilar || []).slice().sort(function(a, b){ return b.t - a.t; });
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><img src="' + esc(o.img || VARSAYILAN) + '" alt=""><div class="bos"><h3>' + (o.ad ? esc(o.ad) : '<span class="dwBosluk">İsimsiz</span>') + '</h3><small>' + (o.yakinlik || o.yer ? esc([o.yakinlik, o.yer].filter(Boolean).join(" · ")) : "—") + '</small></div><button class="dwIk" id="dwDuz" aria-label="Düzenle">✏️</button><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    '<small>Tanıtım</small><p>' + bosOl(o.tanit) + '</p>' +
    '<small>Sevdiğim özellikleri</small><div class="dwEt">' + etiketler(o.sev, "dwYes") + '</div>' +
    '<small>Dikkat ettiğim özellikleri</small><div class="dwEt">' + etiketler(o.dikkat, "dwTur") + '</div>' +
    '<div class="dwIzgara"><div><small>Favori içecek</small><br>' + bosOl(o.icecek) + '</div><div><small>Favori yemek</small><br>' + bosOl(o.yemek) + '</div></div>' +
    (et.length ? '<div class="dwEt">' + etiketler(et, "dwNot") + '</div>' : '') +
    '<div class="dwBag" id="dwBag">Rüya ve gün kayıtlarına bakılıyor…</div>' +
    '<div class="dwAni"><small>Anılar</small><div class="dwAniL" id="dwAniL">' + (anilar.length ? anilar.map(function(a){ return '<div class="' + (a.iyi ? "iyi" : "kotu") + '">' + (a.iyi ? "😊" : "😕") + '<span>' + esc(a.metin) + '<small>' + tarihYaz(a.t) + '</small></span><button data-id="' + esc(a.id) + '" aria-label="Sil">✕</button></div>'; }).join("") : '<span class="dwBosluk" style="font-size:13px">Henüz anı yok</span>') + '</div>' +
    '<div id="dwAniF"></div><div class="dwAniB" id="dwAniB"><button id="dwAniIyi">＋ 😊 İyi anı</button><button id="dwAniKotu">＋ 😕 Kötü anı</button></div></div></div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); });
  document.getElementById("dwKap").onclick = kartKapat;
  document.getElementById("dwDuz").onclick = function(){ duzenle(o); };
  function aniForm(iyi){
    document.getElementById("dwAniB").style.display = "none";
    var f = document.getElementById("dwAniF");
    f.innerHTML = '<label>' + (iyi ? "😊 İyi anı" : "😕 Kötü anı") + '</label><textarea id="dwAniM" maxlength="600" placeholder="Ne oldu?"></textarea><div class="dwResB"><button class="dwIkinci" id="dwAniVaz">Vazgeç</button><button class="dwAna" id="dwAniKay" style="margin:8px 0 0">Ekle</button></div>';
    var m = document.getElementById("dwAniM"); setTimeout(function(){ m.focus(); }, 50);
    document.getElementById("dwAniVaz").onclick = function(){ kartAc(o); };
    document.getElementById("dwAniKay").onclick = function(){
      var v = m.value.trim(); if(!v){ m.focus(); return; } var b = this; b.disabled = true;
      o.anilar = (o.anilar || []).concat([{ id:"a" + Date.now().toString(36), t:Date.now(), iyi:iyi, metin:v }]);
      karakterKaydet(o).then(function(){ tepki(o, iyi ? "😊" : "😕", 2500); kartAc(o); }).catch(function(){ o.anilar.pop(); b.disabled = false; toast("Kaydedilemedi"); });
    };
  }
  document.getElementById("dwAniIyi").onclick = function(){ aniForm(true); };
  document.getElementById("dwAniKotu").onclick = function(){ aniForm(false); };
  [].forEach.call(document.querySelectorAll("#dwAniL button"), function(b){ b.onclick = function(){
    if(!b.dataset.emin){ b.dataset.emin = "1"; b.textContent = "Sil?"; b.style.color = "#ff8a5c"; return; }
    var id = b.getAttribute("data-id"), eski = o.anilar; o.anilar = (o.anilar || []).filter(function(a){ return a.id !== id; });
    karakterKaydet(o).then(function(){ kartAc(o); }).catch(function(){ o.anilar = eski; toast("Silinemedi"); });
  }; });
  bag(o).then(function(b){ var e = document.getElementById("dwBag"); if(!e) return;
    var s = [];
    if(b.ruya == null) s.push('💭 İsim yazınca rüya ve gün kayıtlarınla eşleşir');
    else { s.push('💭 Bu ay ' + b.ruya + ' rüyanda geçti'); s.push(b.ort != null ? '🙂 Onu yazdığın günlerde duygun ortalama ' + b.ort.toFixed(1).replace(".", ",") + '/10' : '<small>Gün kayıtlarında henüz adı geçmiyor</small>'); }
    if(b.iyi || b.kotu) s.push('😊 ' + b.iyi + ' iyi · 😕 ' + b.kotu + ' kötü anı');
    e.innerHTML = s.join("<br>"); });
}

/* ---------- ekle / düzenle ---------- */
function duzenle(o){
  var yeni = !o; o = o || { id:"k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t:Date.now(), etiket:[] };
  var y = document.getElementById("dwKartYer"), img = o.img || "", is = null, gecmis = [];
  function alan(id, et, v, ph){ return '<label for="' + id + '">' + et + '</label><input type="text" id="' + id + '" value="' + esc(v || "") + '" placeholder="' + esc(ph || "") + '" maxlength="80">'; }
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><div class="bos"><h3>' + (yeni ? "Yeni karakter" : "Düzenle") + '</h3><small>Boş bıraktıkların boş görünür · rüya şifrenle şifrelenir</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    '<label>Resim</label><div class="dwOn" id="dwOn"><img src="' + esc(img || VARSAYILAN) + '" alt=""></div><small id="dwResNot">Düz arka planlı chibi resim en iyisi</small>' +
    '<div class="dwResB"><button class="dwIkinci" id="dwResSec">🖼 Resim seç</button><button class="dwIkinci" id="dwGeriAl" disabled>↩ Geri al</button></div><input type="file" id="dwDosya" accept="image/*" hidden>' +
    alan("dwAd", "Adı", o.ad, "Elif") + alan("dwYak", "Yakınlığınız", o.yakinlik, "Yakın arkadaş") + alan("dwYer", "Nerede yaşıyor", o.yer, "Manisa") +
    '<label for="dwTan">Tanıtım · nerede tanıştınız</label><textarea id="dwTan" maxlength="400" placeholder="Lisede tanıştık…">' + esc(o.tanit || "") + '</textarea>' +
    alan("dwSev", "Sevdiğim özellikleri (virgülle)", (o.sev || []).join(", "), "Güler yüzlü, esprili") + alan("dwDik", "Dikkat ettiğim özellikleri (virgülle)", (o.dikkat || []).join(", "), "Geç uyur, dağınık") +
    alan("dwIc", "Favori içecek", o.icecek, "Soğuk latte") + alan("dwYe", "Favori yemek", o.yemek, "Mantı") +
    '<label>Etiketler</label><div class="dwSec" id="dwEtk">' + ETIKET.map(function(e){ return '<button type="button" data-e="' + e[0] + '" class="' + ((o.etiket || []).indexOf(e[0]) >= 0 ? "on" : "") + '">' + e[1] + '</button>'; }).join("") + '</div>' +
    '<button class="dwAna" id="dwKay">Kaydet</button>' + (yeni ? '' : '<button class="dwIkinci" id="dwSil">🗑 Karakteri sil</button>') + '</div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); });
  document.getElementById("dwKap").onclick = kartKapat;
  var not = document.getElementById("dwResNot"), geriB = document.getElementById("dwGeriAl");
  function onizle(){ var on = document.getElementById("dwOn"); on.innerHTML = ""; on.appendChild(is); geriB.disabled = !gecmis.length; }
  function isHazirla(src, oto){
    not.textContent = "Hazırlanıyor…";
    return resimTuvale(src).then(function(c){ is = c; gecmis = [];
      is.addEventListener("click", function(e){   // dokunulan arka plan izi silinir
        var r = is.getBoundingClientRect(), px = Math.floor((e.clientX - r.left) / r.width * is.width), py = Math.floor((e.clientY - r.top) / r.height * is.height);
        if(px < 0 || py < 0 || px >= is.width || py >= is.height) return;
        var yed = is.getContext("2d").getImageData(0, 0, is.width, is.height);
        if(degnekSil(is, px, py)){ gecmis.push(yed); img = kirpVer(is); geriB.disabled = false; not.textContent = "Silindi ✓ · başka iz kaldıysa ona da dokun"; }
      });
      if(oto){ var yed = is.getContext("2d").getImageData(0, 0, is.width, is.height); if(otoSil(is)){ gecmis.push(yed); not.textContent = "Arka plan silindi ✓ · iz kaldıysa üstüne dokun"; } else not.textContent = "Arka planı otomatik silemedim · silmek istediğin yere dokun"; }
      else not.textContent = "Kalan arka plan izine dokunursan silinir";
      img = kirpVer(is); onizle();
    }).catch(function(){ not.textContent = "Resim açılamadı"; });
  }
  if(img) isHazirla(img, false);
  geriB.onclick = function(){ if(!gecmis.length || !is) return; is.getContext("2d").putImageData(gecmis.pop(), 0, 0); img = kirpVer(is); geriB.disabled = !gecmis.length; not.textContent = "Geri alındı"; };
  document.querySelectorAll("#dwEtk button").forEach(function(b){ b.onclick = function(){ b.classList.toggle("on"); }; });
  document.getElementById("dwResSec").onclick = function(){ document.getElementById("dwDosya").click(); };
  document.getElementById("dwDosya").onchange = function(){ var f = this.files && this.files[0]; if(!f) return; dosyaOku(f).then(function(u){ return isHazirla(u, true); }).catch(function(){ not.textContent = "Resim açılamadı"; }); };
  var sb = document.getElementById("dwSil"); if(sb) sb.onclick = function(){
    if(!sb.dataset.emin){ sb.dataset.emin = "1"; sb.textContent = "Emin misin? Tekrar bas"; return; }
    karakterSil(o.id).then(function(){ dunya.kar = dunya.kar.filter(function(k){ return k.id !== o.id; }); try{ localStorage.removeItem("dolphsleep.dk2." + o.id); }catch(e){} kartKapat(); toast("Silindi"); }).catch(function(){ toast("Silinemedi"); }); };
  document.getElementById("dwKay").onclick = function(){
    function liste(id){ return document.getElementById(id).value.split(",").map(function(s){ return s.trim(); }).filter(Boolean).slice(0, 12); }
    var v = { id:o.id, t:o.t || Date.now(), ad:document.getElementById("dwAd").value.trim(), yakinlik:document.getElementById("dwYak").value.trim(), yer:document.getElementById("dwYer").value.trim(), tanit:document.getElementById("dwTan").value.trim(),
      sev:liste("dwSev"), dikkat:liste("dwDik"), icecek:document.getElementById("dwIc").value.trim(), yemek:document.getElementById("dwYe").value.trim(),
      etiket:[].map.call(document.querySelectorAll("#dwEtk button.on"), function(b){ return b.getAttribute("data-e"); }), img:img, anilar:o.anilar || [] };
    var b = this; b.disabled = true; b.textContent = "Kaydediliyor…";
    karakterKaydet(v).then(function(){
      var k;
      if(yeni){ karakterEkle(v); k = v; tepki(v, "👋", 2200); }
      else { k = dunya.kar.filter(function(z){ return z.id === o.id; })[0]; if(k){ Object.keys(v).forEach(function(key){ k[key] = v[key]; }); var im = new Image(); im.src = v.img || VARSAYILAN; k._img = im; } }
      if(k) kartAc(k); else kartKapat();
    }).catch(function(e){ console.warn(e); b.disabled = false; b.textContent = "Kaydet"; toast("Kaydedilemedi"); });
  };
}

window.dolphWorld = { ac:ac, kapat:kapat, _d:function(){ return dunya; } };
})();
