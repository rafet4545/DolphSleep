/* ================= DOLPH WORLD (v41) =================
   Ev ikonuna basınca yüklenir. Uyku/rüya/gün koduna dokunmaz; sadece index.html'deki
   genel yardımcıları kullanır (sifrele, coz, KRIPTO, altRef, FBS, rAcik, G, toast, esc, titre…).
   - Büyük yarı kuş bakışı yeşil harita (72x72), 12 bina; sürükle = gez, iki parmak = yakınlaştır
   - Kenarlar sisli; hedefe uyulan her gece yeni arazi açılır
   - Karakterler: kullanıcının resmi (arka plan otomatik + dokunarak silinir), rüya şifresiyle şifreli
   - Kısa dokunuş: bilgi kutusu · basılı tut: enseden kaldır, bırakılacak kare önceden görünür */
(function(){
"use strict";
var TW = 64, TH = 32, N = 176, MERKEZ = 88, OFF = 52, PAY = 48, K0 = -48, K1 = 176 + 48, MAX_KAR = 40, KAR_Y = 78;   // v47: harita 72→176 (eski koordinatlar +52 kayar)
var OX = N * TW / 2 + 40, OY = 60, SIS = "#eef4f8";
var dunya = null, AKTIF = (function(){ try{ return localStorage.getItem("dolphsleep.aktifDunya") || "ana"; }catch(e){ return "ana"; } })(), DSEED = 0, DUNYALAR = null;
function belgeAd(b){ if(AKTIF === "ters" && b === "_sehir") return b; return AKTIF === "ana" ? b : b + "_" + AKTIF; }   // Ters Dünya ana şehri paylaşır
function tersMi(){ return AKTIF === "ters"; }
function anaHarita(){ return AKTIF === "ana" || AKTIF === "ters"; }
function dunyaAyarla(){   // büyük dünya 176, özel dünyalar 80 kare (yaklaşık 5 kat küçük)
  var ana = anaHarita(); N = ana ? 176 : 80; MERKEZ = N / 2; K0 = -PAY; K1 = N + PAY; TABAN = null; DSEED = ana ? 0 : (function(s){ var h = 0; for(var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h) % 997 + 1; })(AKTIF);
}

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
  return { r:999, n:n };   // v47: harita baştan açık
}

/* ---------- şehir: binalar kullanıcının, göller sabit ---------- */
var KATALOG = {
  ev:{ ad:"Ev", e:"🏠", w:2, h:2 },
  kafe:{ ad:"Kafe", e:"☕", w:2, h:2, bas:8, bit:20 },
  market:{ ad:"Market", e:"🛒", w:2, h:2, bas:8, bit:22 },
  gym:{ ad:"Gym", e:"🏋️", w:2, h:2, bas:7, bit:23 },
  banka:{ ad:"Banka", e:"🏦", w:2, h:2, bas:9, bit:17 },
  kokorec:{ ad:"Kokoreççi", e:"🔥", w:3, h:2, bas:10, bit:22, gez:true },
  lise:{ ad:"Lise", e:"🏫", w:3, h:2, bas:8, bit:16, okul:true },
  hastane:{ ad:"Hastane", e:"🏥", w:3, h:3, bas:8, bit:20 },
  universite:{ ad:"Üniversite", e:"🎓", w:4, h:3, bas:9, bit:17, okul:true },
  fabrika:{ ad:"Fabrika", e:"🏭", w:3, h:3, bas:8, bit:17, gez:true, yanKapi:true },
  tarla:{ ad:"Üzüm tarlası", e:"🍇", w:4, h:3, bas:7, bit:15, gez:true, yanKapi:true },
  villa:{ ad:"Bahçeli villa", e:"🏡", w:3, h:3 },
  apartman:{ ad:"Apartman", e:"🏢", w:2, h:2 },
  pist:{ ad:"Koşu pisti", e:"🏃", w:7, h:4, bas:7, bit:9, gez:true, duz:true },
  futbol:{ ad:"Futbol sahası", e:"⚽", w:6, h:4, bas:17, bit:19, gez:true, duz:true },
  basket:{ ad:"Basket sahası", e:"🏀", w:3, h:2, bas:17, bit:19, gez:true, duz:true },
  donerci:{ ad:"Dönerci", e:"🥙", w:2, h:2, bas:10, bit:23 },
  kebapci:{ ad:"Kebapçı", e:"🍢", w:2, h:2, bas:11, bit:23 },
  pizzaci:{ ad:"Pizzacı", e:"🍕", w:2, h:2, bas:11, bit:24 },
  waffle:{ ad:"Waffle", e:"🧇", w:2, h:2, bas:10, bit:23 },
  susici:{ ad:"Suşici", e:"🍣", w:2, h:2, bas:12, bit:23 },
  corbaci:{ ad:"Gece çorbacısı", e:"🍲", w:2, h:2, bas:22, bit:6 },
  caybahcesi:{ ad:"Çay bahçesi", e:"🫖", w:4, h:3, bas:9, bit:23, gez:true, duz:true },
  manav:{ ad:"Manav", e:"🍎", w:2, h:2, bas:8, bit:21 },
  cicekci:{ ad:"Çiçekçi", e:"💐", w:2, h:2, bas:9, bit:20 },
  petshop:{ ad:"Pet shop", e:"🐾", w:2, h:2, bas:10, bit:20 },
  kuafor:{ ad:"Kuaför", e:"💇", w:2, h:2, bas:9, bit:20 },
  berber:{ ad:"Berber", e:"💈", w:2, h:2, bas:9, bit:21 },
  karakol:{ ad:"Karakol", e:"🚓", w:3, h:2, bas:0, bit:24 },
  kutuphane:{ ad:"Merkez kütüphane", e:"📚", w:3, h:3, bas:9, bit:22, okul:true },
  kampus:{ ad:"Üniversite kampüsü", e:"🏛️", w:7, h:6, bas:9, bit:17, okul:true },
  avm:{ ad:"AVM", e:"🛍️", w:5, h:4, bas:10, bit:22 },
  lunapark:{ ad:"Lunapark", e:"🎡", w:5, h:5, bas:12, bit:23, gez:true, duz:true },
  kaykay:{ ad:"Kaykay pisti", e:"🛹", w:4, h:3, bas:15, bit:21, gez:true, duz:true },
  hobi:{ ad:"Hobi bahçesi", e:"🥕", w:4, h:3, bas:8, bit:18, gez:true, duz:true },
  kapi:{ ad:"Dünya kapısı", e:"🌀", w:1, h:1 },
  otobus:{ ad:"Otobüs durağı", e:"🚌", w:1, h:1, bilgi:true },
  metro:{ ad:"Metro durağı", e:"🚇", w:2, h:1, bilgi:true },
  golet:{ ad:"Küçük gölet", e:"🦆", w:3, h:2, yuva:["ordek"] },
  kulube:{ ad:"Köpek kulübesi", e:"🐕", w:1, h:1, yuva:["kopek"] },
  kediEvi:{ ad:"Kedi evi", e:"🐈", w:1, h:1, yuva:["kedi"] },
  kafes:{ ad:"Kuş kafesi", e:"🦜", w:1, h:1, yuva:["kus", "papagan"] },
  kumes:{ ad:"Kümes", e:"🐔", w:2, h:2, yuva:["tavuk"] },
  ahir:{ ad:"Ahır", e:"🐄", w:3, h:2, yuva:["inek", "koyun"] }
};
function okulMu(b){ return !!b && !!b.okul; }
function evMi(b){ return !!b && (b.tur === "ev" || b.tur === "villa" || b.tur === "apartman"); }
var KAT_SIRA_YUVA = ["kulube", "kediEvi", "kafes", "kumes", "ahir", "golet"];
var KAT_SIRA_YENI = ["kapi", "donerci", "kebapci", "pizzaci", "waffle", "susici", "corbaci", "caybahcesi", "manav", "cicekci", "petshop", "kuafor", "berber", "karakol", "kutuphane", "kampus", "avm", "lunapark", "kaykay", "hobi", "otobus", "metro"];
var KAT_SIRA = ["ev", "villa", "apartman", "market", "kafe", "kokorec", "gym", "banka", "lise", "universite", "hastane", "fabrika", "tarla", "pist", "futbol", "basket"];
var ILK_BINALAR = [
  { k:"e0", tur:"ev", x:35, y:35, kat:2, renk:0 }, { k:"kafe", tur:"kafe", x:41, y:31, kat:1, renk:1 },
  { k:"e2", tur:"ev", x:29, y:39, kat:1, renk:2 }, { k:"e3", tur:"ev", x:42, y:39, kat:2, renk:3 }, { k:"e4", tur:"ev", x:32, y:29, kat:1, renk:4 },
  { k:"e5", tur:"ev", x:25, y:32, kat:2, renk:5 }, { k:"e6", tur:"ev", x:47, y:35, kat:1, renk:1 }, { k:"e7", tur:"ev", x:37, y:45, kat:2, renk:2 },
  { k:"e8", tur:"ev", x:22, y:43, kat:1, renk:3 }, { k:"e9", tur:"ev", x:48, y:27, kat:2, renk:4 }, { k:"e10", tur:"ev", x:36, y:21, kat:1, renk:5 },
  { k:"e11", tur:"ev", x:51, y:45, kat:1, renk:0 },
  { k:"kokorec", tur:"kokorec", x:30, y:43 }, { k:"fabrika", tur:"fabrika", x:26, y:23 }, { k:"tarla", tur:"tarla", x:40, y:25 }
].map(function(b){ b.x += OFF; b.y += OFF; return b; });
var RENKLER = [ ["#efe2c9", "#d9c7a6", "#b5523b", "#8f3d2b"], ["#f4e3c3", "#e2cfa8", "#e05a4f", "#b8433a"], ["#dfeaf2", "#c6d6e2", "#4f7fb8", "#3c6494"],
  ["#f6e7d0", "#e5d1b4", "#5f9b6a", "#477a51"], ["#f3dfe2", "#e2c6ca", "#a45d8a", "#834670"], ["#efe9da", "#dbd2bd", "#6b6f80", "#525665"] ];
function binaHazirla(r){
  var k = KATALOG[r.tur] || KATALOG.ev, b = { hedef:r.hedef || null, k:r.k, tur:r.tur, x:r.x, y:r.y, renk:r.renk || 0, kat:r.kat || 1, w:k.w, h:k.h, ad:k.ad, e:k.e, bas:k.bas, bit:k.bit, gez:!!k.gez, duz:!!k.duz, okul:!!k.okul, yuva:k.yuva || null, bilgi:!!k.bilgi };
  var yon = yonOl(r.tur, r.yon), p = k.yanKapi ? [b.x + k.w + .5, b.y + 1.5] : [b.x + 1.5, b.y + k.h + .5];
  if(yon >= 2) p = [2 * b.x + k.w - p[0], 2 * b.y + k.h - p[1]];   // arkaya dönük: kapı arka yüzde
  if(yon % 2){ p = [b.x + (p[1] - b.y), b.y + (p[0] - b.x)]; b.w = k.h; b.h = k.w; }   // yana dönük: kaplanan alan döner
  b.yon = yon; b.arka = yon >= 2; b.kapi = p;
  return b;
}
/* bina yönü: 0 ön · 1 yan · 2 arka · 3 öbür yan (kutu binalar 4 yön, diğerleri 2) */
var YON_AD = ["Ön", "Yan", "Arka", "Öbür yan"];
function dortYon(tur){ return tur === "ev" || tur === "kafe" || tur === "villa" || !!KAMU[tur]; }
function yonOl(tur, yon){ yon = ((yon || 0) % 4 + 4) % 4; return dortYon(tur) ? yon : yon % 2; }
function yonOlcu(tur, yon){ var k = KATALOG[tur]; return yonOl(tur, yon) % 2 ? { w:k.h, h:k.w } : { w:k.w, h:k.h }; }
/* yana dönük bina: asıl çizimi köşesinden aynalayarak çizilir, yazılar ters dönmez */
var AYNA = null;
function aynaYazi(x){
  x.fillText = function(s, a, b2, mw){ this.save(); this.translate(a, b2); this.scale(-1, 1); if(mw == null) CanvasRenderingContext2D.prototype.fillText.call(this, s, 0, 0); else CanvasRenderingContext2D.prototype.fillText.call(this, s, 0, 0, mw); this.restore(); };
  x.strokeText = function(s, a, b2, mw){ this.save(); this.translate(a, b2); this.scale(-1, 1); if(mw == null) CanvasRenderingContext2D.prototype.strokeText.call(this, s, 0, 0); else CanvasRenderingContext2D.prototype.strokeText.call(this, s, 0, 0, mw); this.restore(); };
}
function aynaCiz(x, ox, oy, fn){
  var sx = izo(ox, oy).x, eski = AYNA; x.save(); var m = x.getTransform(); x.translate(2 * sx, 0); x.scale(-1, 1);
  AYNA = { sx:sx, m:m }; aynaYazi(x);
  try{ fn(); } finally { delete x.fillText; delete x.strokeText; x.restore(); AYNA = eski; if(eski) aynaYazi(x); }
}
function icKarCiz(x, o, t){   // içerideki kişiler aynalanmadan çizilir
  if(!AYNA) return karakterCiz(x, o, t, true);
  var a = AYNA; x.save(); x.setTransform(a.m); delete x.fillText; delete x.strokeText; AYNA = null;
  try{ karakterCiz(x, o, t, true); } finally { AYNA = a; aynaYazi(x); x.restore(); }
}
function cizKopya(b){ var k = KATALOG[b.tur] || KATALOG.ev, c = Object.assign({}, b); c.w = k.w; c.h = k.h; return c; }
function hash(x, y, s){ var h = (x * 374761393 + y * 668265263 + (s || 0) * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function gurultu(x, y, s, t){   // yumuşak değer gürültüsü (orman lekeleri için)
  var gx = x / s, gy = y / s, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  var a = hash(ix, iy, t), b = hash(ix + 1, iy, t), c = hash(ix, iy + 1, t), d = hash(ix + 1, iy + 1, t);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
var TABAN = null;
function zeminKur(){   // çim + sabit göller (yollar/binalar hariç); bir kez hesaplanır
  if(!TABAN){
    var r0 = rng(4545 + DSEED), t = new Uint8Array(N * N), v = new Float32Array(N * N);   // t: 0 çim, 1 kum, 2 su
    for(var i = 0; i < N * N; i++) v[i] = r0();
    function gol(cx, cy, rx, ry){ for(var y = Math.max(0, Math.floor(cy - ry * 1.3)); y <= Math.min(N - 1, Math.ceil(cy + ry * 1.3)); y++) for(var x = Math.max(0, Math.floor(cx - rx * 1.3)); x <= Math.min(N - 1, Math.ceil(cx + rx * 1.3)); x++){ var d = ((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry); if(d < 1) t[y * N + x] = 2; else if(d < 1.5 && !t[y * N + x]) t[y * N + x] = 1; } }
    if(!DSEED) [[40, 36.5, 2.4, 1.6], [28, 51, 3.4, 2.4], [53, 20, 2.8, 3.6], [57, 53, 4, 3], [17, 22, 3, 2.5], [23, 36.5, 1.6, 1.3]].forEach(function(g){ gol(g[0] + OFF, g[1] + OFF, g[2], g[3]); });
    for(var k = 0; k < 34; k++){ var cx = 8 + hash(k, 1, 11 + DSEED) * (N - 16), cy = 8 + hash(k, 2, 11 + DSEED) * (N - 16); if(uzak(cx, cy) < (DSEED ? 14 : 26) || cy > N - 30) continue; gol(cx, cy, 2 + hash(k, 3, 11 + DSEED) * 5, 1.6 + hash(k, 4, 11 + DSEED) * 4); }
    for(var dy = N - 26; dy < N; dy++) for(var dx = 0; dx < N; dx++){   // güney kıyısı: kumsal + deniz
      var kiyi = N - 15 + (gurultu(dx, 0, 9, 5) - .5) * 6; if(dy >= kiyi) t[dy * N + dx] = 3; else if(dy >= kiyi - 3) t[dy * N + dx] = 1; }
    TABAN = { t:t, v:v };
  }
  var z = [], ad = ["cim", "kum", "su", "su"];
  for(var y = K0; y < K1; y++){ var sat = z[y] = []; for(var x = K0; x < K1; x++){ if(y < 0 || x < 0 || y >= N || x >= N){ sat[x] = { t:"bos", v:hash(x, y, 9) }; continue; } var tk = TABAN.t[y * N + x]; sat[x] = { t:ad[tk], v:TABAN.v[y * N + x] }; if(tk === 3) sat[x].deniz = 1; } }
  return { z:z, r:rng(777) };
}
/* ilk açılışta hazır şehir (kaydedilene kadar) */
var KUCUK_KASABA = [["e0", "ev", -5, -5, 0, 2], ["e1", "ev", 2, -6, 2, 1], ["e2", "ev", -6, 2, 3, 1], ["e3", "ev", 3, 2, 4, 2], ["kafe", "kafe", -1, 6, 1, 1], ["mk", "market", 6, -2, 0, 1]];
function ilkSehir(){
  var liste = anaHarita() ? ILK_BINALAR : KUCUK_KASABA.map(function(q){ return { k:q[0], tur:q[1], x:MERKEZ + q[2], y:MERKEZ + q[3], renk:q[4], kat:q[5] }; });
  var zr = zeminKur(), z = zr.z, r = zr.r, l = liste.map(binaHazirla), yollar = {};
  l.forEach(function(b){ for(var y = b.y - 1; y < b.y + b.h + 1; y++) for(var x = b.x - 1; x < b.x + b.w + 1; x++) if(z[y][x].t !== "cim") z[y][x].t = "cim"; });
  l.forEach(function(b){ for(var y = b.y; y < b.y + b.h; y++) for(var x = b.x; x < b.x + b.w; x++) z[y][x].bina = 1; });
  function yol(x0, y0, x1, y1){ var x = x0, y = y0, g = 0; while((x !== x1 || y !== y1) && g++ < 400){ if(z[y][x].t === "cim" && !z[y][x].bina) yollar[x + "," + y] = 1; if(x !== x1 && (y === y1 || r() < .5)) x += x1 > x ? 1 : -1; else y += y1 > y ? 1 : -1; } yollar[x + "," + y] = 1; }
  l.forEach(function(b, i){ if(b.k !== "e0") yol(Math.floor(b.kapi[0]), Math.floor(b.kapi[1]), MERKEZ, MERKEZ + 1); });
  yol(MERKEZ, MERKEZ + 1, MERKEZ, MERKEZ + 4);
  return { v:2, binalar:liste.map(function(b){ return Object.assign({}, b); }), yollar:Object.keys(yollar), agac:{} };
}
function haritaKur(sehir){
  var zr = zeminKur(), z = zr.z, nesne = [], binalar = sehir.binalar.map(binaHazirla), sahalar = [], lambalar = [];
  Object.keys(sehir.arazi || {}).forEach(function(k){ var p = k.split(","), x = +p[0], y = +p[1], t = sehir.arazi[k]; if(!z[y] || !z[y][x]) return; var c = z[y][x]; c.deniz = 0; c.t = t === "deniz" ? "su" : t; if(t === "deniz") c.deniz = 1; });
  binalar.forEach(function(b){ for(var y = b.y; y < b.y + b.h; y++) for(var x = b.x; x < b.x + b.w; x++) if(z[y] && z[y][x]) z[y][x].t = "cim"; });
  sehir.yollar.forEach(function(k){ var p = k.split(","), x = +p[0], y = +p[1]; if(z[y] && z[y][x] && z[y][x].t !== "su" && z[y][x].t !== "bos" && z[y][x].t !== "kopru") z[y][x].t = "yol"; });
  function binaNesne(b, z, nesne, sahalar, gb){
    for(var y = b.y; y < b.y + b.h; y++) for(var x = b.x; x < b.x + b.w; x++){ z[y][x].dolu = gb; z[y][x].t = b.tur === "tarla" ? "tarla" : "cim"; }
    if(b.tur === "tarla"){ for(var ty = b.y; ty < b.y + b.h; ty++) for(var tx = b.x; tx < b.x + b.w; tx++) nesne.push({ tur:"asma", x:tx + .5, y:ty + .3, v:hash(tx, ty, 3) });
      for(var i = 0; i <= b.w; i++){ nesne.push({ tur:"cit", x:b.x + i, y:b.y - .05 }); nesne.push({ tur:"cit", x:b.x + i, y:b.y + b.h + .05 }); }
      for(var j = 1; j < b.h; j++) nesne.push({ tur:"cit", x:b.x - .05, y:b.y + j }); }
    else if(b.tur === "ev" || b.tur === "kafe") nesne.push({ tur:"bina", x:b.x + b.w - .5, y:b.y + b.h - .5, b:b });
    else if(b.tur === "villa") nesne.push({ tur:"villa", x:b.x + b.w - .02, y:b.y + b.h - .02, b:b });
    else if(b.duz){ for(var sy = b.y; sy < b.y + b.h; sy++) for(var sx = b.x; sx < b.x + b.w; sx++){ z[sy][sx].dolu = null; z[sy][sx].saha = gb; } sahalar.push(gb); sporNesne(b, nesne); }
    else if(b.tur === "kokorec" || b.tur === "fabrika"){ nesne.push({ tur:b.tur + "Arka", x:b.x + .01, y:b.y + .01, b:b }); nesne.push({ tur:b.tur, x:b.x + b.w - .02, y:b.y + b.h - .02, b:b }); }
    else if(b.tur === "golet"){ for(var gy = b.y; gy < b.y + b.h; gy++) for(var gx = b.x; gx < b.x + b.w; gx++){ z[gy][gx].t = "su"; z[gy][gx].dolu = null; z[gy][gx].golet = gb; } [[b.x - .1, b.y + .3], [b.x + b.w + .05, b.y + b.h - .4], [b.x + .4, b.y + b.h + .05]].forEach(function(q){ nesne.push({ tur:"saz", x:q[0], y:q[1] }); }); nesne.push({ tur:"nilufer", x:b.x + 1, y:b.y + .9 }); }
    else if(b.tur === "kapi") nesne.push({ tur:"kapiK", x:b.x + .98, y:b.y + .98, b:b });
    else if(b.bilgi) nesne.push({ tur:"durak", x:b.x + b.w - .02, y:b.y + b.h - .02, b:b });
    else if(b.tur === "kampus") nesne.push({ tur:"kampus", x:b.x + b.w - .02, y:b.y + b.h - .02, b:b });
    else if(b.yuva) nesne.push({ tur:"yuva", x:b.x + b.w - .02, y:b.y + b.h - .02, b:b });
    else nesne.push({ tur:"kamu", x:b.x + b.w - .02, y:b.y + b.h - .02, b:b });
  }
  binalar.forEach(function(b){
    if(!(b.yon % 2)) return binaNesne(b, z, nesne, sahalar, b);
    var b0 = cizKopya(b), ox = b.x, oy = b.y, tn = [], ts = []; b.ciz = b0;
    var zT = new Proxy({}, { get:function(_, ys){ var yy = +ys; return new Proxy({}, { get:function(_2, xs){ var xx = +xs, r = z[oy + (xx - ox)]; return r && r[ox + (yy - oy)]; } }); } });
    binaNesne(b0, zT, tn, ts, b);
    tn.forEach(function(n){ n.x0 = n.x; n.y0 = n.y; n.x = ox + (n.y0 - oy); n.y = oy + (n.x0 - ox); n.ayna = [ox, oy]; nesne.push(n); });
    ts.forEach(function(q){ sahalar.push(q); });
  });
  [[31.5, 37.5], [38.6, 41.2], [44.5, 33.5], [27.5, 45.5]].forEach(function(p){ p = [p[0] + OFF, p[1] + OFF]; var k = z[Math.floor(p[1])][Math.floor(p[0])]; if(!k.dolu && k.t === "cim" && !sehir.bankYok){ k.dolu = 1; nesne.push({ tur:"bank", x:p[0], y:p[1] }); } });
  for(var y2 = K0 + 1; y2 < K1 - 1; y2++) for(var x2 = K0 + 1; x2 < K1 - 1; x2++){
    var k = z[y2][x2];
    if(k.t === "yol" && hash(x2, y2, 8) < .13 && !(z[y2 - 1][x2].lamba || z[y2][x2 - 1].lamba || z[y2 - 1][x2 - 1].lamba)){ k.lamba = 1; var lm = { tur:"lamba", x:x2 + .1, y:y2 + .1 }; nesne.push(lm); lambalar.push(lm); }
    if(k.t === "kum" && !k.dolu && z[y2 + 1] && z[y2 + 1][x2].deniz && hash(x2, y2, 14) < .07){ nesne.push({ tur:"semsiye", x:x2 + .5, y:y2 + .5, c:Math.floor(hash(x2, y2, 15) * 4) }); continue; }
    if(k.t !== "cim" || k.dolu || k.saha) continue;
    var key = x2 + "," + y2, ozel = sehir.agac ? sehir.agac[key] : undefined;
    var yakinBina = binalar.some(function(b){ return x2 >= b.x - 1 && x2 <= b.x + b.w && y2 >= b.y - 1 && y2 <= b.y + b.h + 1; });
    var d = uzak(x2, y2), gn = gurultu(x2, y2, 11, 21) * .65 + gurultu(x2, y2, 4, 22) * .35, yogun = gn > .52 ? .1 + (gn - .52) * 2.6 : gn * .1;
    yogun = yakinBina || d < 8 ? 0 : Math.min(.85, yogun * Math.min(1, (d - 8) / 10));
    if((x2 - 14 - OFF) * (x2 - 14 - OFF) + (y2 - 30 - OFF) * (y2 - 30 - OFF) < 40 || (x2 - 44 - OFF) * (x2 - 44 - OFF) + (y2 - 58 - OFF) * (y2 - 58 - OFF) < 50) yogun = yakinBina ? 0 : .75;
    var agacVar = ozel === 1 ? true : ozel === 0 ? false : (sehir.arazi && sehir.arazi[key]) ? false : hash(x2, y2, 1) < yogun;   // senin eklediğin toprakta kendiliğinden ağaç çıkmaz
    if(agacVar){ k.dolu = 1; k.agac = 1; nesne.push({ tur:hash(x2, y2, 2) < .55 ? "cam" : "agac", x:x2 + .5, y:y2 + .5, s:.8 + hash(x2, y2, 4) * .5 }); }
    else if(hash(x2, y2, 5) < .06) nesne.push({ tur:"cicek", x:x2 + .5, y:y2 + .5, c:Math.floor(hash(x2, y2, 6) * 3) });
    else if(hash(x2, y2, 7) < .02) nesne.push({ tur:"tas", x:x2 + .5, y:y2 + .5 });
  }
  var parca = {};   // ekranda görünenleri hızlı bulmak için 12x12 kare gruplar
  nesne.forEach(function(n){ var key = Math.floor(n.x / 12) + "," + Math.floor(n.y / 12); (parca[key] || (parca[key] = [])).push(n); });
  arkaIsaretle(z);
  return { z:z, nesne:nesne, binalar:binalar, sahalar:sahalar, lambalar:lambalar, parca:parca };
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
}
function evSprite(b){ var k = b.tur + b.renk + b.kat + (b.arka ? "a" : ""); if(!SP[k]){ var rr = RENKLER[b.renk % RENKLER.length]; SP[k] = binaCiz(rr[0], rr[1], rr[2], rr[3], b.kat, b.tur === "kafe", b.arka); } return SP[k]; }
function binaCiz(sol, sag, cat1, cat2, kat, tente, arka){
  var w = 150, h = 170, c = tuval(w, h), x = c.getContext("2d"), cx = 75, by = 150, yuk = kat === 2 ? 70 : 48;
  function p(pts, renk){ x.fillStyle = renk; x.beginPath(); x.moveTo(pts[0], pts[1]); for(var i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); x.fill(); }
  p([cx - 64, by - 32, cx, by, cx, by - yuk, cx - 64, by - 32 - yuk], sol);
  p([cx, by, cx + 64, by - 32, cx + 64, by - 32 - yuk, cx, by - yuk], sag);
  p([cx - 64, by - 32, cx, by, cx, by - 7, cx - 64, by - 39], "rgba(0,0,0,.10)");   // temel bandı
  p([cx, by, cx + 64, by - 32, cx + 64, by - 39, cx, by - 7], "rgba(0,0,0,.14)");
  if(kat === 2){ x.fillStyle = "rgba(0,0,0,.12)"; p([cx - 64, by - 32 - yuk / 2, cx, by - yuk / 2, cx, by - yuk / 2 - 3, cx - 64, by - 35 - yuk / 2], "rgba(0,0,0,.12)"); p([cx, by - yuk / 2, cx + 64, by - 32 - yuk / 2, cx + 64, by - 35 - yuk / 2, cx, by - yuk / 2 - 3], "rgba(0,0,0,.12)"); }
  // kırma çatı: tabanın tamamını kapatır (içi boş görünmez)
  var oy0 = by - 32 - yuk, sa = 1.12, L = [cx - 64 * sa, oy0], Bt = [cx, oy0 + 32 * sa], R = [cx + 64 * sa, oy0], T = [cx, oy0 - 32 * sa], A = [cx, oy0 - 48];
  p([T[0], T[1], R[0], R[1], A[0], A[1], L[0], L[1]], cat2);
  p([L[0], L[1], Bt[0], Bt[1], A[0], A[1]], cat1);
  p([Bt[0], Bt[1], R[0], R[1], A[0], A[1]], cat2);
  x.strokeStyle = "rgba(0,0,0,.12)"; x.lineWidth = 1; for(var s1 = 1; s1 < 5; s1++){ var u = s1 / 5; x.beginPath(); x.moveTo(L[0] + (A[0] - L[0]) * u, L[1] + (A[1] - L[1]) * u); x.lineTo(Bt[0] + (A[0] - Bt[0]) * u, Bt[1] + (A[1] - Bt[1]) * u); x.lineTo(R[0] + (A[0] - R[0]) * u, R[1] + (A[1] - R[1]) * u); x.stroke(); }
  x.strokeStyle = "rgba(255,255,255,.25)"; x.lineWidth = 2; x.beginPath(); x.moveTo(Bt[0], Bt[1]); x.lineTo(A[0], A[1]); x.stroke();
  if(!tente){ x.fillStyle = "#8a6a58"; x.fillRect(cx + 26, oy0 - 34, 10, 24); x.fillStyle = "#6f5446"; x.fillRect(cx + 25, oy0 - 37, 12, 4); }   // baca
  SP["pencere" + kat] = { cx:cx, by:by, yuk:yuk };
  if(arka) return c;   // arkadan: kapı, saksı, tente görünmez
  p([cx + 16, by - 7, cx + 32, by - 15, cx + 32, by - 41, cx + 16, by - 33], "#f4efe6");   // kapı çerçevesi
  p([cx + 18, by - 9, cx + 30, by - 15, cx + 30, by - 39, cx + 18, by - 33], "#7a5a3c");
  x.fillStyle = "#e0c070"; x.beginPath(); x.arc(cx + 27, by - 24, 1.4, 0, 7); x.fill();
  p([cx + 13, by - 38, cx + 35, by - 49, cx + 35, by - 45, cx + 13, by - 34], "rgba(0,0,0,.35)");   // kapı saçağı
  [[cx + 9, by - 5, "#e86a8a"], [cx + 39, by - 20, "#ffd25a"]].forEach(function(q){ x.fillStyle = "#b5623b"; x.fillRect(q[0] - 3, q[1] - 5, 6, 6); x.fillStyle = "#4f9b55"; x.beginPath(); x.arc(q[0], q[1] - 7, 4, 0, 7); x.fill(); x.fillStyle = q[2]; x.beginPath(); x.arc(q[0] - 1, q[1] - 9, 1.8, 0, 7); x.fill(); });
  if(tente){ for(var i = 0; i < 6; i++) p([cx - 64 + i * 11, by - 32 - yuk + i * 5.5, cx - 53 + i * 11, by - 26.5 - yuk + i * 5.5, cx - 53 + i * 11, by - 16 - yuk + i * 5.5, cx - 64 + i * 11, by - 21.5 - yuk + i * 5.5], i % 2 ? "#ffffff" : "#e05a4f"); }
  return c;
}
function pencereler(x, cx, by, kat, isik){
  var ps = kat === 2 ? [[-50, -40, 1], [-24, -27, 1], [-50, -74, 1], [-24, -61, 1], [8, -62, 0], [40, -78, 0]] : [[-48, -38, 1], [-22, -25, 1], [8, -40, 0]];
  ps.forEach(function(q){ var sx = cx + q[0], sy = by + q[1], e = 12, d = q[2] ? 6 : -6;
    x.fillStyle = "#f7f3ea"; x.beginPath(); x.moveTo(sx - 2, sy + 2); x.lineTo(sx + e + 2, sy + d + 2); x.lineTo(sx + e + 2, sy + d - 16); x.lineTo(sx - 2, sy - 16); x.closePath(); x.fill();
    x.fillStyle = isik ? "#ffd97a" : "#9fd0ee"; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + e, sy + d); x.lineTo(sx + e, sy + d - 14); x.lineTo(sx, sy - 14); x.closePath(); x.fill();
    x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 1; x.beginPath(); x.moveTo(sx + e / 2, sy + d / 2); x.lineTo(sx + e / 2, sy + d / 2 - 14); x.stroke(); });
}

/* ---------- zemin (her karede, sadece görünen kareler) ---------- */
var ZRENK = { deniz:["#3b8fc4", "#3787bd", "#4297cb"], kopru:["#a8774b", "#a0714a", "#b08050"], tarla:["#9a6b45", "#94663f", "#a0714a"], cim:["#7cc86a", "#76c063", "#82cf70"], kum:["#e9d9a6", "#e4d29c", "#efe0b0"], yol:["#e6cf9a", "#dfc78f", "#ead5a2"], su:["#5bb2d9", "#56aad2", "#62bade"] };
function karo(path, p){ path.moveTo(p.x, p.y); path.lineTo(p.x + TW / 2, p.y + TH / 2); path.lineTo(p.x, p.y + TH); path.lineTo(p.x - TW / 2, p.y + TH / 2); path.closePath(); }
function gorunur(){ var a = ekranDunya(0, 0), b = ekranDunya(innerWidth, innerHeight), v = { x0:a.x - TW, y0:a.y - 180, x1:b.x + TW, y1:b.y + TH };
  var k = [tersIzo(v.x0, v.y0), tersIzo(v.x1, v.y0), tersIzo(v.x0, v.y1 + 220), tersIzo(v.x1, v.y1 + 220)];
  v.tx0 = Math.floor(Math.min(k[0].x, k[1].x, k[2].x, k[3].x)) - 1; v.tx1 = Math.ceil(Math.max(k[0].x, k[1].x, k[2].x, k[3].x)) + 1;
  v.ty0 = Math.floor(Math.min(k[0].y, k[1].y, k[2].y, k[3].y)) - 1; v.ty1 = Math.ceil(Math.max(k[0].y, k[1].y, k[2].y, k[3].y)) + 1;
  return v; }
function zeminCiz(x, v, t){
  var z = dunya.h.z, kova = {}, X0 = Math.max(K0, v.tx0), X1 = Math.min(K1 - 1, v.tx1), Y0 = Math.max(K0, v.ty0), Y1 = Math.min(K1 - 1, v.ty1);
  for(var y = Y0; y <= Y1; y++) for(var xx = X0; xx <= X1; xx++){
    var p = izo(xx, y); if(p.x < v.x0 || p.x > v.x1 || p.y < v.y0 || p.y > v.y1) continue;
    var k = z[y][xx]; if(k.t === "bos") continue; var tt = k.deniz ? "deniz" : k.t, ad = tt + Math.floor(k.v * 3);
    if(!kova[ad]) kova[ad] = { r:ZRENK[tt][Math.floor(k.v * 3)], p:new Path2D() };
    karo(kova[ad].p, p);
  }
  Object.keys(kova).forEach(function(k){ x.fillStyle = kova[k].r; x.fill(kova[k].p); });
  x.fillStyle = "rgba(255,255,255,.5)";
  for(var y2 = Y0; y2 <= Y1; y2++) for(var x2 = X0; x2 <= X1; x2++){ var kk = z[y2][x2]; if(kk.t !== "su" || kk.deniz || kk.v < .7) continue; var q = izo(x2, y2); if(q.x < v.x0 || q.x > v.x1 || q.y < v.y0 || q.y > v.y1) continue; var o = Math.sin(t * 1.5 + kk.v * 20) * 5; x.fillRect(q.x - 6 + o, q.y + 14, 12, 2); }
  x.strokeStyle = "rgba(255,255,255,.45)"; x.lineWidth = 1.5; x.beginPath();   // deniz dalgaları
  for(var y5 = Y0; y5 <= Y1; y5++) for(var x5 = X0; x5 <= X1; x5++){ var k5 = z[y5][x5]; if(!k5.deniz || k5.v < .55) continue; var q5 = izo(x5, y5); if(q5.x < v.x0 || q5.x > v.x1 || q5.y < v.y0 || q5.y > v.y1) continue; var o5 = Math.sin(t * 1.2 + x5 * .7 + y5 * .3) * 6; x.moveTo(q5.x - 9 + o5, q5.y + 15); x.quadraticCurveTo(q5.x + o5, q5.y + 12, q5.x + 9 + o5, q5.y + 15); }
  x.stroke();
  for(var y6 = Y0; y6 <= Y1; y6++) for(var x6 = X0; x6 <= X1; x6++){ var k6 = z[y6][x6]; if(k6.t !== "kopru") continue; kopruCiz(x, x6, y6, z); }
  x.strokeStyle = "rgba(70,40,20,.35)"; x.lineWidth = 2; x.beginPath();
  for(var y3 = Y0; y3 <= Y1; y3++) for(var x3 = X0; x3 <= X1; x3++){ if(z[y3][x3].t !== "tarla") continue; var a1 = izo(x3, y3 + .75), a2 = izo(x3 + 1, y3 + .75); if(a1.x < v.x0 || a1.x > v.x1 || a1.y < v.y0 || a1.y > v.y1) continue; x.moveTo(a1.x, a1.y); x.lineTo(a2.x, a2.y); }
  x.stroke();
  dunya.h.sahalar.forEach(function(b){ var p = izo(b.x, b.y); if(p.x < v.x0 - 400 || p.x > v.x1 + 400 || p.y < v.y0 - 50 || p.y > v.y1 + 300) return; if(b.ciz) aynaCiz(x, b.x, b.y, function(){ sahaCiz(x, b.ciz, t); }); else sahaCiz(x, b, t); });
}
function sisHazirla(r){
  return [];   // bulut yok, sadece yumuşak sis
}
function sisCiz(x, v){ return;
  var kova = [new Path2D(), new Path2D(), new Path2D(), new Path2D()], X0 = Math.max(-6, v.tx0), X1 = Math.min(N + 5, v.tx1), Y0 = Math.max(-6, v.ty0), Y1 = Math.min(N + 5, v.ty1);
  for(var y = Y0; y <= Y1; y++) for(var xx = X0; xx <= X1; xx++){
    var d = Math.max(-1 - xx, -1 - y, xx - N, y - N) + 2;   // kenara uzaklık: içeride 1 karelik çok hafif bant
    if(d <= 0) continue;
    var p = izo(xx, y); if(p.x < v.x0 || p.x > v.x1 || p.y < v.y0 || p.y > v.y1) continue;
    karo(kova[Math.min(3, d - 1)], p);
  }
  [.18, .45, .8, 1].forEach(function(a, i){ x.globalAlpha = a; x.fillStyle = SIS; x.fill(kova[i]); }); x.globalAlpha = 1;
  dunya.sis.forEach(function(b){ var p = izo(b.x, b.y), s = b.s; if(p.x < v.x0 - 60 || p.x > v.x1 + 60 || p.y < v.y0 - 60 || p.y > v.y1 + 60) return;
    x.fillStyle = b.b ? "#ffffff" : "#f4f8fb"; x.beginPath(); x.arc(p.x, p.y, s, 0, 7); x.arc(p.x + s * .8, p.y + 4, s * .7, 0, 7); x.arc(p.x - s * .8, p.y + 5, s * .65, 0, 7); x.fill(); });
}

/* ---------- karakter verisi (rüya şifresiyle) ---------- */
function kolRef(){ return FBS.F.collection(FBS.db, "dolphsleep", kullanici.uid, "dunya"); }
function sifreliMi(){ return kilitli() && KRIPTO.key; }
function karakterYukle(){
  return FBS.F.getDocs(kolRef()).then(function(q){
    return Promise.all(q.docs.map(function(d){ var v = d.data() || {};
      var oku = v.enc ? (KRIPTO.key ? coz(KRIPTO.key, v.enc).catch(function(){ return null; }) : Promise.resolve(null)) : Promise.resolve(v.acik ? JSON.parse(v.acik) : null);
      return oku.then(function(o){ if(!o) return null;
        if(d.id === "_dunyalar"){ DUNYALAR = o.liste || []; return null; }
        if(d.id === "_wk_" + AKTIF){ if(dunya) dunya.wk = o.k || {}; return null; }
        if(d.id === belgeAd("_hayvanlar")){ if(dunya) dunya.hayvanVeri = o.liste || []; return null; }
        if(d.id === belgeAd("_durum")){ if(dunya) dunya.uzakKonum = o.k || {}; return null; }
        if(d.id === "_turler"){ if(dunya) dunya.turler = o.liste || []; return null; }
        if(d.id.charAt(0) === "_" && d.id !== belgeAd("_sehir")) return null;   // başka dünyanın belgeleri
        if(d.id === belgeAd("_sehir")){ if(dunya && o.binalar){ if(!o.v && AKTIF === "ana"){ sehirGoc(o); dunya.sehir = o; haritaYenile(); sehirKaydet(); } else { dunya.sehir = o; haritaYenile(); } } return null; }
        o.id = d.id; return o; });
    }));
  }).then(function(l){ l = l.filter(Boolean); SAKLI = l.filter(function(o){ return o.sakli; });   // saklı karakterler hiçbir dünyada yok
    return l.filter(function(o){ return !o.sakli; }).sort(function(a, b){ return (a.t || 0) - (b.t || 0); }); });
}
var SAKLI = [];
var KAYIT_ALAN = ["id", "t", "ad", "yakinlik", "yer", "tanit", "sev", "dikkat", "icecek", "yemek", "etiket", "img", "anilar", "iliski", "ev", "is", "okul", "hv", "uzakta", "kus", "takma", "sakli"];
var DALAN = ["ev", "is", "okul", "rotalar"];
function rotaTemiz(l){ return (l || []).map(function(z){ var q = { tip:z.tip, n:z.n }; if(z.bas != null){ q.bas = z.bas; q.bit = z.bit; } return q; }); }
function karakterKaydet(o){
  var v = {}; KAYIT_ALAN.forEach(function(k){ if(o[k] !== undefined) v[k] = o[k]; });
  v.rotalar = rotaTemiz(o.rotalar);
  if(AKTIF !== "ana" && o._ana){   // özel dünyada: ev/iş/okul/rota bu dünyaya ait; karakterin büyük dünya bilgisi korunur
    DALAN.forEach(function(k){ if(o._ana[k] !== undefined) v[k] = o._ana[k]; else delete v[k]; }); wkKaydet(); }
  return belgeYaz(o.id, v);
}
var wkZ = null;
function wkKaydet(){ clearTimeout(wkZ); wkZ = setTimeout(function(){ if(!dunya || anaHarita()) return; var k = {}; dunya.kar.forEach(function(o){ var q = {}; ["ev", "is", "okul"].forEach(function(a){ if(o[a] !== undefined) q[a] = o[a]; }); q.rotalar = rotaTemiz(o.rotalar); k[o.id] = q; }); belgeYaz("_wk_" + AKTIF, { k:k }).catch(function(){}); }, 600); }
function dunyalarKaydet(){ return belgeYaz("_dunyalar", { liste:DUNYALAR || [] }); }
function dunyaBul(id){ return (DUNYALAR || []).filter(function(w){ return w.id === id; })[0] || null; }
function dunyaAdi(id){ if(id === "ana") return "🌍 Büyük dünya"; if(id === "ters") return "🌀 Ters Dünya"; var w = dunyaBul(id); return w ? (w.tip === "kisi" ? "🏡 " : "👥 ") + w.ad : "Dünya"; }
/* aktif dünyada kimler var + o dünyaya özel ev/iş/rota */
function dunyaKarakterleri(l){
  if(dunya){ dunya.kusSay = l.filter(function(o){ return o.kus; }).length; dunya.hepsi = l; }
  if(AKTIF === "ters") return l.filter(function(o){ return o.kus; });   // küsler sadece Ters Dünya'da
  l = l.filter(function(o){ return !o.kus; });
  if(AKTIF === "ana") return l.filter(function(o){ return !o.uzakta || o.uzakta === "ana"; });
  var w = dunyaBul(AKTIF); if(!w) return [];
  var uy = w.uyeler || [];
  return l.filter(function(o){ return uy.indexOf(o.id) >= 0; }).map(function(o){
    o._ana = {}; DALAN.forEach(function(k){ if(o[k] !== undefined) o._ana[k] = o[k]; delete o[k]; });
    var q = (dunya.wk || {})[o.id] || {}; ["ev", "is", "okul"].forEach(function(k){ if(q[k] !== undefined) o[k] = q[k]; }); o.rotalar = q.rotalar || []; return o; });
}
function belgeYaz(id, v){
  var p = sifreliMi() ? sifrele(KRIPTO.key, v).then(function(e){ return { t:Date.now(), enc:e }; }) : Promise.resolve({ t:Date.now(), acik:JSON.stringify(v) });
  return p.then(function(doc){ return FBS.F.setDoc(altRef("dunya", id), doc); });
}
function turlerKaydet(){ return belgeYaz("_turler", { liste:dunya.turler || [] }); }
function karakterSil(id){ return FBS.F.deleteDoc(altRef("dunya", id)); }
function konumAl(id){ try{ var y = JSON.parse(localStorage.getItem("dolphsleep.dk3." + (AKTIF === "ana" ? "" : AKTIF + ".") + id)); if(y) return y; var e = JSON.parse(localStorage.getItem("dolphsleep.dk2." + id)); return e ? { x:e.x + OFF, y:e.y + OFF } : null; }catch(e){ return null; } }
var durumZ = null, CIHAZ = (function(){ try{ var c = localStorage.getItem("dolphsleep.cihaz"); if(!c){ c = Math.random().toString(36).slice(2, 10); localStorage.setItem("dolphsleep.cihaz", c); } return c; }catch(e){ return "c" + Math.random(); } })();
function anaCihazMi(){ return !dunya.uzakAktif || (dunya.sonDok || 0) >= dunya.uzakAktif; }
function durumKaydet(hemen){   // tüm karakterlerin yeri hesaba; sadece şu an kullanılan cihaz yazar
  if(!dunya || !dunya.kar.length) return; clearTimeout(durumZ);
  function yaz(){ if(!dunya || !anaCihazMi()) return; var k = {}; dunya.kar.forEach(function(o){ if(o.gorev && (o.icerde || o.mekanda)) return; k[o.id] = [Math.round(o.x * 100) / 100, Math.round(o.y * 100) / 100]; });
    var js = JSON.stringify(k); if(js === dunya.sonDurum) return; dunya.sonDurum = js; belgeYaz(belgeAd("_durum"), { t:Date.now(), k:k, cihaz:CIHAZ, aktif:dunya.sonDok || 0 }).catch(function(){}); }
  if(hemen) yaz(); else durumZ = setTimeout(yaz, 4000);
}
/* başka cihazdan gelen konumlar: canlı dinle, karakterleri oraya yürüt / taşı */
function durumDinle(){
  if(!FBS || !FBS.F || !FBS.F.onSnapshot || dunya.dinle) return;
  try{ dunya.dinle = FBS.F.onSnapshot(altRef("dunya", belgeAd("_durum")), function(sn){
    if(!dunya) return; var v = sn && sn.data && sn.data(); if(!v) return;
    var oku = v.enc ? (KRIPTO.key ? coz(KRIPTO.key, v.enc) : Promise.reject()) : Promise.resolve(v.acik ? JSON.parse(v.acik) : null);
    oku.then(function(o){ if(!dunya || !o || o.cihaz === CIHAZ) return; dunya.uzakAktif = Math.max(dunya.uzakAktif || 0, o.aktif || 0);
      if((dunya.sonDok || 0) > (o.aktif || 0)) return;   // ben daha yeni kullanıldım: ben yazarım
      Object.keys(o.k || {}).forEach(function(id){ var c = karBul(id); if(!c || (dunya.tut && dunya.tut.k === c) || c.icerde || c.mekanda || c.gorev || c.kapida) return;
        var q = o.k[id], d = Math.hypot(q[0] - c.x, q[1] - c.y); if(d < .3) return;
        if(d > 2.5){ c.x = q[0]; c.y = q[1]; c.hx = c.x; c.hy = c.y; } else { c.hx = q[0]; c.hy = q[1]; c.donus = true; }
        c.bek = 4; c.ys = null; c.yhs = null; c.gecis = null; }); }).catch(function(){});
  }, function(){}); }catch(e){}
}
function konumYaz(k){ durumKaydet(false); try{ localStorage.setItem("dolphsleep.dk3." + (AKTIF === "ana" ? "" : AKTIF + ".") + k.id, JSON.stringify({ x:k.x, y:k.y })); }catch(e){} }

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

/* ---------- rüya ve gün bağlantısı (cihaz içinde) ----------
   Ad kelime başından aranır ("Hüseyin", "Hüseyin'le" sayılır). Rüyada tam ad geçiyorsa ("Hüseyin Yılmaz")
   sadece o kişi sayılır; aynı ilk adı taşıyan diğerleri o rüyada sayılmaz. Takma adlar da aranır. */
function adGecer(metin, ad){   // ad kelime başında; arkasından sadece Türkçe ek gelebilir (Efe'yle, Efeyle ✓ · Efendi ✗)
  if(!ad || ad.length < 2) return false;
  var k = ad.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  var ek = "(?:['’]\\p{L}*|y?l[ae]|y?[ıiuü]n?|n[ıiuü]n|y?[ae]|n[ae]|[dt][ae]n?|nd[ae]n?|l[ae]r(?:[ıiuü]n?|[dt][ae]n?|[ae])?|c[ıiuü]ğ?[ıiuü]?m|s[ıiuü]|y[ıiuü]n?)?";
  try{ return new RegExp("(^|[^\\p{L}\\p{N}])" + k + ek + "(?![\\p{L}\\p{N}])", "u").test(metin); }catch(e){ return metin.indexOf(ad) >= 0; }
}
function kisiGecer(o, metin, hepsi){
  var tam = kucuk(o.ad).trim().replace(/\s+/g, " "); if(tam.length < 2) return false;
  if(adGecer(metin, tam)) return true;
  if((o.takma || []).some(function(t){ return adGecer(metin, kucuk(t).trim()); })) return true;
  var ilk = tam.split(" ")[0]; if(ilk === tam || ilk.length < 2 || !adGecer(metin, ilk)) return false;
  // aynı ilk adlı başka biri tam adıyla geçiyorsa bu rüya onun
  return !(hepsi || []).some(function(z){ if(z === o || z.id === o.id) return false; var zt = kucuk(z.ad).trim().replace(/\s+/g, " "); return zt !== ilk && zt.split(" ")[0] === ilk && adGecer(metin, zt); });
}
function bag(o){
  var a = kucuk(o.ad).trim(), an = o.anilar || [];
  var iyi = an.filter(function(z){ return z.iyi; }).length, kotu = an.length - iyi;
  if(a.length < 2) return Promise.resolve({ ruya:null, ort:null, bugun:null, iyi:iyi, kotu:kotu });
  var bu = isoGun(Date.now()).slice(0, 7), hepsi = (dunya && dunya.hepsi) || (dunya && dunya.kar) || [];
  return (typeof rHazirla === "function" ? rHazirla() : Promise.resolve()).then(function(){
    var kilit = typeof kilitAcikMi === "function" && !kilitAcikMi();
    var ruya = 0, top_ = 0, liste = [];
    try{ tumRuyalar().forEach(function(r){ var m = kucuk((r.baslik || "") + " " + (r.metin || "") + " " + (r.ham || ""));
      if(!kisiGecer(o, m, hepsi)) return; top_++; if(String(r.gun || "").indexOf(bu) === 0) ruya++; liste.push(r); }); }catch(e){}
    liste.sort(function(x, y){ return String(y.gun).localeCompare(String(x.gun)); });
    var top = 0, say = 0;
    try{ gHazir(); Object.keys(G.gunler).forEach(function(k){ var d = G.gunler[k], l = (d.anlar || []), gecti = l.some(function(z){ return kisiGecer(o, kucuk(z.not), hepsi); }) || (d.kapanis && kisiGecer(o, kucuk(JSON.stringify(d.kapanis)), hepsi));
      if(gecti) l.forEach(function(z){ if(z.p){ top += z.p; say++; } }); }); }catch(e){}
    var bugun = null; try{ var d = G.gunler[isoGun(Date.now())]; if(d){ var l = (d.anlar || []).filter(function(z){ return kisiGecer(o, kucuk(z.not), hepsi) && z.p; }); if(l.length){ var ort = l.reduce(function(s, z){ return s + z.p; }, 0) / l.length; bugun = ort >= 7 ? "😄" : ort <= 4 ? "😔" : null; } } }catch(e){}
    return { ruya:ruya, top:top_, liste:liste, kilit:kilit, ort:say ? top / say : null, bugun:bugun, iyi:iyi, kotu:kotu };
  });
}
function ruyaListesi(o, l){   // karttan: adının geçtiği rüyalar
  var y = document.getElementById("dwKartYer"); if(!y) return;
  var ad = kucuk(o.ad).trim().split(/\s+/)[0];
  function parca(r){ var m = String(r.metin || r.ham || ""), i = kucuk(m).indexOf(ad); if(i < 0) return m.slice(0, 90); var b = Math.max(0, i - 40); return (b ? "…" : "") + m.slice(b, i + 60) + "…"; }
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><div class="bos"><h3>💭 ' + esc(o.ad || "") + ' geçen rüyalar</h3><small>' + l.length + ' rüya</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    l.slice(0, 40).map(function(r){ var d = String(r.gun || ""); return '<div class="dwBag" style="margin:8px 0;text-align:left"><b>' + esc(d.split("-").reverse().join(".")) + (r.baslik ? ' · ' + esc(r.baslik) : '') + '</b><br><small>' + esc(parca(r)) + '</small></div>'; }).join("") +
    '<button class="dwIkinci" id="dwRGeri" style="width:100%;margin-top:6px">‹ Karta dön</button></div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); }); tutamakBagla();
  document.getElementById("dwKap").onclick = kartKapat;
  document.getElementById("dwRGeri").onclick = function(){ kartAc(o); };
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
    ".dwKart{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);max-width:480px;margin:0 auto;max-height:58vh;overflow:auto;background:#141a3d;color:#eef0ff;border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:16px 18px;box-shadow:0 20px 60px rgba(0,0,0,.45);transform:translateY(12px) scale(.97);opacity:0;transition:transform .32s cubic-bezier(.2,1.4,.4,1),opacity .2s}" +
    ".dwKart.ac{transform:none;opacity:1}.dwKart h3{margin:0;font-size:19px}.dwKart small{color:#aab0d6}.dwKart p{margin:4px 0 10px;line-height:1.55}" +
    ".dwBas{display:flex;gap:12px;align-items:center;margin-bottom:8px}.dwBas img{width:54px;height:54px;object-fit:contain;border-radius:14px;background:rgba(255,255,255,.06)}" +
    ".dwBas .bos{flex:1}.dwIk{border:0;background:rgba(255,255,255,.08);color:#fff;border-radius:10px;width:38px;height:38px;font-size:17px;cursor:pointer}" +
    ".dwEt{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.dwEt span{font-size:12.5px;padding:4px 10px;border-radius:999px}.dwBosluk{color:#6f76a3}" +
    ".dwYes{background:rgba(79,224,160,.16);color:#7ff0bd}.dwTur{background:rgba(255,150,90,.16);color:#ffb88a}.dwNot{background:rgba(255,255,255,.08);color:#dfe3ff}" +
    ".dwIzgara{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 10px}.dwIzgara div{background:rgba(255,255,255,.06);border-radius:12px;padding:8px 10px}" +
    ".dwBag{border-top:1px solid rgba(255,255,255,.1);padding-top:8px;font-size:13px;color:#c7cdf3}" +
    ".dwAni{border-top:1px solid rgba(255,255,255,.1);margin-top:10px;padding-top:8px}.dwAniL{display:flex;flex-direction:column;gap:6px;margin:6px 0}" +
    ".dwAniL div{display:flex;gap:8px;align-items:flex-start;background:rgba(255,255,255,.05);border-radius:12px;padding:8px 10px;font-size:14px;line-height:1.45}.dwAniL div.iyi{border-left:3px solid #4fe0a0}.dwGizli{cursor:pointer}.dwGizli b{display:block;filter:blur(6px);font-weight:400;user-select:none;pointer-events:none}.dwGizli em{display:block;font-style:normal;color:#ffb38a;font-size:12.5px;margin-top:2px}.dwAniL div.kotu{border-left:3px solid #ff8a5c}" +
    ".dwAniL div span{flex:1;white-space:pre-wrap}.dwAniL div small{display:block}.dwAniL button{border:0;background:none;color:#8a90b8;font-size:14px;cursor:pointer;padding:0 2px}" +
    ".dwAniB{display:flex;gap:8px}.dwAniB button{flex:1;border:1px solid rgba(255,255,255,.16);background:none;color:#dfe3ff;border-radius:12px;padding:9px;font:inherit;font-size:13.5px;cursor:pointer}" +
    ".dwKart label{display:block;font-size:12.5px;color:#aab0d6;margin:10px 0 4px}.dwKart input[type=text],.dwKart input[type=number],.dwKart textarea{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-size:15px}" +
    ".dwKart textarea{min-height:70px;resize:vertical}.dwSec{display:flex;flex-wrap:wrap;gap:6px}.dwSec button{border:1px solid rgba(255,255,255,.18);background:none;color:#dfe3ff;border-radius:999px;padding:6px 10px;font:inherit;font-size:13px;cursor:pointer}.dwSec button.on{background:rgba(255,200,87,.2);border-color:#ffc83d;color:#ffe08a}" +
    ".dwAna{width:100%;margin-top:14px;border:0;border-radius:14px;padding:13px;font:inherit;font-weight:800;font-size:15px;background:#ffd666;color:#2a1d00;cursor:pointer}.dwIkinci{width:100%;margin-top:8px;border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:11px;font:inherit;background:none;color:#dfe3ff;cursor:pointer}.dwIkinci:disabled{opacity:.4}" +
    ".dwOn{display:flex;justify-content:center;align-items:center;min-height:120px;border-radius:14px;background:repeating-conic-gradient(#2a3160 0 25%,#222850 0 50%) 0 0/18px 18px;padding:6px;margin-bottom:4px}" +
    ".dwOn canvas,.dwOn img{max-width:100%;max-height:230px;width:auto;height:auto;display:block;touch-action:manipulation}" +
    ".dwResB{display:flex;gap:8px}.dwResB button{flex:1}" +
    ".dwCiz{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);max-width:480px;margin:0 auto;background:#141a3d;color:#eef0ff;border-radius:20px;padding:14px 16px;box-shadow:0 20px 60px rgba(0,0,0,.4);display:flex;flex-direction:column;gap:10px}" +
    ".dwCiz small{display:block;color:#aab0d6;margin-top:2px}.dwCiz .dwCizOk{background:#ffd666;color:#2a1d00;border:0;font-weight:800}.dwCiz button:disabled{opacity:.4}" +
    ".dwRehber{margin:10px 0 2px;background:rgba(255,214,102,.08);border:1px solid rgba(255,214,102,.25);border-radius:14px;padding:10px 12px;font-size:13.5px;line-height:1.5}.dwRehber summary{cursor:pointer;font-weight:700;color:#ffe08a}.dwRehber ol{margin:8px 0;padding-left:20px}" +
    ".dwPrompt{background:rgba(0,0,0,.25);border-radius:10px;padding:10px;font-size:12.5px;color:#dfe3ff;user-select:text;-webkit-user-select:text;margin-bottom:4px}" +
    ".dwInsaP{max-height:46vh;overflow:auto}.dwSekme{flex-wrap:nowrap}.dwSekme button{flex:1;text-align:center;padding:6px 4px;font-size:12px;white-space:nowrap}.dwKatalog{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}" +
    ".dwKatalog button{border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.04);color:#dfe3ff;border-radius:12px;padding:8px 2px;font:inherit;font-size:11.5px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px}.dwKatalog button span{font-size:22px}.dwKatalog button.on{border-color:#ffc83d;background:rgba(255,200,87,.18)}" +
    ".dwTut{display:flex;justify-content:center;padding:2px 0 10px;margin:-6px 0 0;cursor:grab;touch-action:none}.dwTut span{width:44px;height:5px;border-radius:3px;background:rgba(255,255,255,.35)}" +
    ".dwKart.kucuk{max-height:none;overflow:hidden}.dwKart.kucuk>*:not(.dwTut):not(.dwBas){display:none}.dwKart.kucuk .dwBas{margin-bottom:0}" +
    ".dwInsaP.kucuk>*:not(.dwTut):not(.dwSekme){display:none}" +
    ".dwDAd{position:absolute;left:16px;top:calc(env(safe-area-inset-top) + 66px);font-size:12px;font-weight:700;color:#fff;background:rgba(20,26,60,.55);padding:5px 10px;border-radius:99px;pointer-events:none;max-width:40vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "#bulutGecis{position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden}#bulutGecis .bg{position:absolute;top:-10%;bottom:-10%;width:62%;transition:transform .45s cubic-bezier(.6,0,.3,1)}" +
    "#bulutGecis .sol{left:0;transform:translateX(-105%)}#bulutGecis .sag{right:0;transform:translateX(105%)}#bulutGecis.kapali .sol,#bulutGecis.kapali .sag{transform:none}";
  document.head.appendChild(s);
}
function bulutSvg(yon){
  var d = yon === "sol" ? "M0 0 H70 C100 40 80 70 100 100 C120 130 90 160 100 200 C110 240 85 270 100 300 C115 340 90 370 70 400 H0Z" : "M100 0 H30 C0 40 20 70 0 100 C-20 130 10 160 0 200 C-10 240 15 270 0 300 C-15 340 10 370 30 400 H100Z";
  return '<svg viewBox="0 0 100 400" preserveAspectRatio="none" width="100%" height="100%"><path d="' + d + '" fill="#ffffff"/></svg>';
}
function bulutGecis(ortada, sesAd){
  if(sesAd) ses(sesAd, .8, 0, true);
  var b = document.getElementById("bulutGecis");
  if(!b){ b = document.createElement("div"); b.id = "bulutGecis"; b.innerHTML = '<div class="bg sol">' + bulutSvg("sol") + '</div><div class="bg sag">' + bulutSvg("sag") + '</div>'; document.body.appendChild(b); }
  b.classList.remove("kapali"); void b.offsetWidth; b.classList.add("kapali");
  bulutGecis.n = (bulutGecis.n || 0) + 1;
  setTimeout(function(){ var p; try{ p = ortada(); }catch(e){ console.error(e); }
    Promise.resolve(p).catch(function(){}).then(function(){ setTimeout(function(){ bulutGecis.n--; if(!bulutGecis.n) b.classList.remove("kapali"); }, 120); }); }, 480);
}

/* ---------- sesler + gerçek hava (sadece Dolph World açıkken) ---------- */
var SES = { ctx:null, ana:null, buf:{}, muzik:null, muzikAd:null, son:{}, kapali:false };
try{ SES.kapali = localStorage.getItem("dolphsleep.sesKapali") === "1"; }catch(e){}
function sesHazirla(){
  if(SES.ctx){ if(SES.ctx.state !== "running") SES.ctx.resume().catch(function(){}); return; }
  var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
  try{ SES.ctx = new AC(); SES.ana = SES.ctx.createGain(); SES.ana.gain.value = SES.kapali ? 0 : 1; SES.ana.connect(SES.ctx.destination); }catch(e){ SES.ctx = null; return; }
  document.addEventListener("visibilitychange", function(){ if(!SES.ctx) return; if(document.hidden) SES.ctx.suspend().catch(function(){}); else if(dunya) SES.ctx.resume().catch(function(){}); });
}
function sesYukle(ad){
  if(!SES.buf[ad]) SES.buf[ad] = fetch("sesler/" + ad + ".mp3").then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(function(a){ return new Promise(function(ok, no){ SES.ctx.decodeAudioData(a, ok, no); }); }).catch(function(){ delete SES.buf[ad]; return null; });
  return SES.buf[ad];
}
function ses(ad, ses_, aralik, her){
  if(!SES.ctx || SES.kapali || (!dunya && !her)) return; var n = performance.now(); if(aralik && SES.son[ad] && n - SES.son[ad] < aralik) return; SES.son[ad] = n;
  sesYukle(ad).then(function(b){ if(!b || !SES.ctx) return; var s = SES.ctx.createBufferSource(), g = SES.ctx.createGain(); s.buffer = b; g.gain.value = ses_ || .7; s.connect(g); g.connect(SES.ana); s.start(); });
}
function muzikSec(){ if(AKTIF === "ters") return "ters"; var h = saat(); return h >= 22 || h < 6 ? "muzik_gece" : HAVA.tip === "kar" ? "muzik_karli" : HAVA.tip === "yagmur" ? "muzik_yagmurlu" : "muzik_gunesli"; }
function muzikSus(sn){ var m = SES.muzik; SES.muzik = null; if(!m || !SES.ctx) return; var n = SES.ctx.currentTime; try{ m.g.gain.cancelScheduledValues(n); m.g.gain.setValueAtTime(m.g.gain.value, n); m.g.gain.linearRampToValueAtTime(0, n + sn); m.s.stop(n + sn + .05); }catch(e){} }
function muzikAyarla(){
  if(!SES.ctx || !dunya) return; var ad = muzikSec(); if(ad === SES.muzikAd) return; SES.muzikAd = ad;
  var dosya = ad === "ters" ? "muzik_ters" : ad;
  sesYukle(dosya).then(function(b){ if(!b || SES.muzikAd !== ad || !dunya) return; var c = SES.ctx, s = c.createBufferSource(), g = c.createGain();
    s.buffer = b; s.loop = true; s.loopStart = 0; s.loopEnd = Math.min(b.duration, { muzik_gunesli:19.2, muzik_yagmurlu:60 / 84 * 32, muzik_karli:60 / 90 * 32, muzik_gece:60 / 66 * 32 }[ad] || b.duration);   // Ters Dünya: kendi şarkısı, baştan sona döner g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(.3, c.currentTime + 2.5);
    s.connect(g); g.connect(SES.ana); s.start(); muzikSus(2); SES.muzik = { s:s, g:g }; });
}
function muzikDur(){ SES.muzikAd = null; muzikSus(1.2); }
function sesDegis(){
  SES.kapali = !SES.kapali; try{ localStorage.setItem("dolphsleep.sesKapali", SES.kapali ? "1" : "0"); }catch(e){}
  sesHazirla(); if(SES.ctx){ var n = SES.ctx.currentTime; SES.ana.gain.cancelScheduledValues(n); SES.ana.gain.setValueAtTime(SES.ana.gain.value, n); SES.ana.gain.linearRampToValueAtTime(SES.kapali ? 0 : 1, n + .3); }
  var b = document.getElementById("dwSes"); if(b) b.textContent = SES.kapali ? "🔇" : "🔊"; toast(SES.kapali ? "🔇 Sessiz" : "🔊 Ses açık");
}
var HAVA = { tip:"acik", t:0 };
try{ var hv0 = JSON.parse(localStorage.getItem("dolphsleep.hava") || "null"); if(hv0 && hv0.tip) HAVA = hv0; }catch(e){}
function havaGetir(){
  if(havaGetir.sor || Date.now() - HAVA.t < 30 * 60e3) return;
  var konum = null; try{ konum = localStorage.getItem("dolphsleep.havaKonum"); }catch(e){}
  if(konum === "red") return;
  if(konum){ var q = konum.split(","); return havaSor(+q[0], +q[1]); }
  if(!navigator.geolocation) return;
  havaGetir.sor = true; toast("🌦 Dünyada gerçek havanı göstermek için konum izni istenecek");
  navigator.geolocation.getCurrentPosition(function(pos){ havaGetir.sor = false; var la = Math.round(pos.coords.latitude * 10) / 10, lo = Math.round(pos.coords.longitude * 10) / 10; try{ localStorage.setItem("dolphsleep.havaKonum", la + "," + lo); }catch(e){} havaSor(la, lo); },
    function(){ havaGetir.sor = false; try{ localStorage.setItem("dolphsleep.havaKonum", "red"); }catch(e){} }, { timeout:15000, maximumAge:3600e3 });
}
function havaSor(la, lo){
  havaGetir.sor = true;
  fetch("https://api.open-meteo.com/v1/forecast?latitude=" + la + "&longitude=" + lo + "&current=weather_code").then(function(r){ return r.json(); }).then(function(j){
    var c = j && j.current ? j.current.weather_code : 0, tip = [71, 73, 75, 77, 85, 86].indexOf(c) >= 0 ? "kar" : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95 ? "yagmur" : "acik";
    HAVA = { tip:tip, t:Date.now() }; try{ localStorage.setItem("dolphsleep.hava", JSON.stringify(HAVA)); }catch(e){} muzikAyarla();
  }).catch(function(){}).then(function(){ havaGetir.sor = false; });
}
function havaCiz(x, c, t){   // yağmur / kar (ekran üstünde)
  if(tersMi() || (HAVA.tip !== "yagmur" && HAVA.tip !== "kar")) return;
  var W = c.width, H = c.height, s = dunya.dpr || 1; x.setTransform(1, 0, 0, 1, 0, 0);
  if(HAVA.tip === "yagmur"){ x.fillStyle = "rgba(40,60,95,.13)"; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(205,225,255,.55)"; x.lineWidth = 1.2 * s; x.beginPath();
    for(var i = 0; i < 150; i++){ var sp = .85 + hash(i, 1, 41) * .5, px = ((hash(i, 2, 41) * W + t * 80 * s * sp) % W + W) % W, py = (hash(i, 3, 41) * H + t * 720 * s * sp) % H; x.moveTo(px, py); x.lineTo(px - 4 * s, py - 17 * s); }
    x.stroke(); return; }
  x.fillStyle = "rgba(235,242,255,.1)"; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(255,255,255,.92)"; x.beginPath();
  for(var j = 0; j < 120; j++){ var sp2 = .6 + hash(j, 4, 41) * .8, qx = ((hash(j, 5, 41) * W + Math.sin(t * 1.1 + j) * 18 * s) % W + W) % W, qy = (hash(j, 6, 41) * H + t * 42 * s * sp2) % H, r = (1.2 + hash(j, 7, 41) * 2.2) * s; x.moveTo(qx + r, qy); x.arc(qx, qy, r, 0, 7); }
  x.fill();
}

/* ---------- aç / kapat ---------- */
function ac(){
  if(dunya || ac.aciliyor || document.getElementById("dunya")) return;   // art arda basınca iki dünya açılmasın
  var bekliyor = !kullanici && typeof authHazir !== "undefined" && !authHazir && typeof dahaOnceGirdi === "function" && dahaOnceGirdi();
  if(!kullanici && !bekliyor){ toast("Önce giriş yap"); return; }
  if(kilitli() && !KRIPTO.key){ toast("Önce rüya şifrenle kilidi aç"); return; }
  ac.aciliyor = true;
  css(); spriteHazirla(); sesHazirla();
  bulutGecis(function(){
    // hesap arka planda bağlanıyorsa bulutlar kapalıyken bekle, yazı çıkarma
    return new Promise(function(ok){ var n = 0; (function b(){ if(kullanici || (typeof authHazir !== "undefined" && authHazir) || n++ > 60) return ok(); setTimeout(b, 150); })(); }).then(function(){
      ac.aciliyor = false;
      if(!kullanici){ toast("📴 Hesaba bağlanılamadı, internetini kontrol et"); return; }
      if(dunya || document.getElementById("dunya")) return;
      acIcerik();
    });
  }, "bulut_giris");
}
function acIcerik(){
    [].forEach.call(document.querySelectorAll("#dunya"), function(e){ e.remove(); });   // eskiden kalmış katman olmasın
    dunyaAyarla();
    var el = document.createElement("div"); el.id = "dunya";
    el.innerHTML = '<canvas id="dwTuval"></canvas><div class="dwUst"><button class="dwEv" id="dwGeri" aria-label="Ana ekrana dön">' + window.evIkonSvg() + '</button><div style="display:flex;gap:8px"><button class="dwBtn" id="dwAra" aria-label="Arkadaş ara">🔍</button><button class="dwBtn" id="dwDunyalar" aria-label="Dünyalar">🌍</button><button class="dwBtn" id="dwInsa">🛠 Şehri düzenle</button><button class="dwBtn" id="dwEkle">＋ Ekle</button></div></div><div id="dwKartYer"></div>';
    document.body.appendChild(el);
    var sehir = ilkSehir(), h = haritaKur(sehir), ac2 = acikYaricap(), m = izo(MERKEZ, MERKEZ);
    dunya = { el:el, h:h, sehir:sehir, r:ac2.r, gece:ac2.n, sis:sisHazirla(ac2.r), kam:{ x:m.x, y:m.y + 40, z:1 }, kar:[], tut:null, pt:{}, son:performance.now(), raf:0 };
    document.getElementById("dwGeri").onclick = kapat;
    document.getElementById("dwInsa").onclick = function(){ dunya.insa ? insaBitir() : insaBasla(); };
    if(tersMi()){ document.getElementById("dwInsa").style.display = "none"; el.classList.add("dwTers"); }
    document.getElementById("dwDunyalar").onclick = function(){ dunyaMenu(); };
    document.getElementById("dwAra").onclick = function(){ araAc(); };
    var sb = document.createElement("button"); sb.className = "dwBtn"; sb.id = "dwSes"; sb.setAttribute("aria-label", "Sesi aç/kapat"); sb.textContent = SES.kapali ? "🔇" : "🔊";
    sb.style.cssText = "position:absolute;right:16px;top:calc(env(safe-area-inset-top) + 66px);padding:7px 11px;font-size:15px"; sb.onclick = sesDegis; el.appendChild(sb);
    document.getElementById("dwEkle").onclick = function(){ ekleSecici(); };
    olaylar(); boyut(); window.addEventListener("resize", boyut);
    dunya.raf = requestAnimationFrame(cizDongu);
    muzikAyarla(); havaGetir(); dunya.sesI = setInterval(function(){ if(!document.hidden){ muzikAyarla(); havaGetir(); } }, 10000);
    if(!(history.state && history.state.dw)) geriKur(); else geriKur.bagla && geriKur.bagla();
    dunya.durumI = setInterval(function(){ if(!document.hidden) durumKaydet(true); }, 8000);
    if(!ac.gizBag){ ac.gizBag = true; document.addEventListener("visibilitychange", function(){ if(document.hidden && dunya) durumKaydet(true); }); }
    karakterYukle().then(function(l){ if(!dunya) return; if(AKTIF !== "ana" && !tersMi() && !dunyaBul(AKTIF)){ AKTIF = "ana"; try{ localStorage.setItem("dolphsleep.aktifDunya", "ana"); }catch(e){} bulutGecis(function(){ sok(); acIcerik(); }); return; } l = dunyaKarakterleri(l); l.forEach(karakterEkle); dunyaBaslik(); (dunya.hayvanVeri || []).forEach(hayvanEkle); yabaniKur(); durumDinle(); l.forEach(function(o){ if(o._goc){ delete o._goc; karakterKaydet(o).catch(function(){}); } }); }).catch(function(e){ toast("Karakterler yüklenemedi"); console.warn(e); });
}
/* telefonun geri tuşu: önce açık kartı / modu kapatır, en son dünyadan çıkar */
var GERI_BAG = false;
function geriKur(){
  try{ history.pushState({ dw:1 }, ""); }catch(e){}
  if(GERI_BAG) return; GERI_BAG = true;
  window.addEventListener("popstate", function(){
    if(!dunya) return;
    if(geriKur.kapaniyor){ geriKur.kapaniyor = false; gercekKapat(); return; }
    var k = document.getElementById("dwKart");
    if(dunya.cizim){ rotaCizBitir(); if(dunya.cizim === null && dunya.secili) kartAc(dunya.secili); }
    else if(k){ kartKapat(); }
    else if(dunya.insa){ insaBitir(); }
    else { gercekKapat(); return; }
    try{ history.pushState({ dw:1 }, ""); }catch(e){}
  });
}
function kapat(){
  if(!dunya || geriKur.kapaniyor || kapat.cikiyor) return;
  if(history.state && history.state.dw){ geriKur.kapaniyor = true; history.back(); return; }
  gercekKapat();
}
function sok(){   // dünyayı kapat (geçiş efekti olmadan)
  if(!dunya) return; if(dunya.dinle){ try{ dunya.dinle(); }catch(e){} dunya.dinle = null; } clearInterval(dunya.durumI); clearInterval(dunya.sesI);
  cancelAnimationFrame(dunya.raf); window.removeEventListener("resize", boyut); dunya.el.remove(); dunya = null;
}
function gercekKapat(){
  if(!dunya || kapat.cikiyor) return; durumKaydet(true); wkKaydetHemen(); kapat.cikiyor = true;
  muzikDur(); bulutGecis(function(){ kapat.cikiyor = false; sok(); }, "bulut_cikis");
}
function wkKaydetHemen(){ if(wkZ){ clearTimeout(wkZ); wkZ = null; if(dunya && !anaHarita()){ var k = {}; dunya.kar.forEach(function(o){ var q = {}; ["ev", "is", "okul"].forEach(function(a){ if(o[a] !== undefined) q[a] = o[a]; }); q.rotalar = rotaTemiz(o.rotalar); k[o.id] = q; }); belgeYaz("_wk_" + AKTIF, { k:k }).catch(function(){}); } } }
function dunyaGec(id){
  if(!dunya || id === AKTIF || dunyaGec.g) return; durumKaydet(true); wkKaydetHemen(); kartKapat(); if(dunya.insa) insaBitir();
  AKTIF = id; try{ localStorage.setItem("dolphsleep.aktifDunya", id); }catch(e){}
  dunyaGec.g = true; bulutGecis(function(){ dunyaGec.g = false; sok(); acIcerik(); toast(dunyaAdi(id)); }, "bulut_giris");
}
function boyut(){ if(!dunya) return; var c = dunya.el.querySelector("#dwTuval"), d = Math.min(2, window.devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d; dunya.dpr = d; }

/* v71: yüksek binanın ekranda örttüğü arka kareler geçilmez (kimse evin arkasında kaybolmasın) */
var BOY = { ev:50, kafe:50, villa:58, apartman:112, market:58, gym:58, banka:62, kokorec:44, lise:72, hastane:92, universite:84, fabrika:72, kampus:84, kapi:52, yuva:40 };
function binaBoy(b){ return (BOY[b.tur] || (b.bilgi ? 30 : 58)) + ((b.kat || 1) === 2 ? 26 : 0); }
function arkaIsaretle(z){
  var ayak = new Map();
  for(var ty = K0; ty < K1; ty++) for(var tx = K0; tx < K1; tx++){ var d = z[ty][tx].dolu; if(d && d.tur && !d.duz && d.tur !== "tarla"){ var l = ayak.get(d); if(!l) ayak.set(d, l = []); l.push([tx, ty]); } }
  ayak.forEach(function(l, b){
    var n = Math.ceil(binaBoy(b) / 16), mS = 1e9, dA = 1e9, dB = -1e9;
    l.forEach(function(p){ mS = Math.min(mS, p[0] + p[1]); dA = Math.min(dA, p[0] - p[1]); dB = Math.max(dB, p[0] - p[1]); });
    for(var sm = mS - n; sm < mS; sm++) for(var dd = dA; dd <= dB; dd++){ if((sm + dd) & 1) continue;
      var x = (sm + dd) / 2, y = (sm - dd) / 2; if(!z[y] || !z[y][x]) continue; var c = z[y][x]; if(!c.dolu && c.t !== "su" && c.t !== "bos") c.arka = b; }
  });
}
function arkadaMi(o){ var r = dunya.h.z[Math.floor(o.y)]; var c = r && r[Math.floor(o.x)]; return !!(c && c.arka); }

/* ---------- karakterler ---------- */
function bosYer(x, y){
  if(uzak(x, y) > dunya.r - .8) return false;
  var tx = Math.floor(x), ty = Math.floor(y); if(tx < K0 || ty < K0 || tx >= K1 || ty >= K1) return false;
  var k = dunya.h.z[ty][tx]; return k.t !== "su" && k.t !== "bos" && !k.dolu && !k.arka;
}
function rastgeleYer(x0, y0, yar, yedek){
  for(var i = 0; i < 40; i++){ var x = x0 + (Math.random() * 2 - 1) * yar, y = y0 + (Math.random() * 2 - 1) * yar; if(bosYer(x, y)) return { x:x, y:y }; }
  return yedek || { x:MERKEZ + 1, y:MERKEZ + 3 };
}
/* bırakılacak yer: önce tam parmağın altı, uymazsa en yakın boş ve kimsenin olmadığı nokta */
function uygunYer(x, y, ben){
  function iyi(px, py){ return bosYer(px, py) && !dunya.kar.some(function(b){ return b !== ben && Math.hypot(b.x - px, b.y - py) < .9; }); }
  if(iyi(x, y)) return { x:x, y:y, kaydi:false };
  for(var r = .5; r <= 4; r += .5) for(var a = 0; a < 16; a++){ var px = x + Math.cos(a / 16 * Math.PI * 2) * r, py = y + Math.sin(a / 16 * Math.PI * 2) * r; if(iyi(px, py)) return { x:px, y:py, kaydi:true }; }
  return { x:ben.x, y:ben.y, kaydi:true };
}
function karakterEkle(o){
  if(o.rota && !o.rotalar) o.rotalar = [o.rota];   // eski tek rota → liste
  o.rotalar = o.rotalar || []; o.rota = null;
  if((o.hv || 1) < 2){ o.rotalar.forEach(function(z){ z.n = z.n.map(function(p){ return [p[0] + OFF, p[1] + OFF]; }); }); o.hv = 2; if(o.rotalar.length) o._goc = true; }
  var im = new Image(); im.src = o.img || VARSAYILAN; o._img = im;
  var uk = dunya.uzakKonum && dunya.uzakKonum[o.id], k = uk ? { x:uk[0], y:uk[1] } : konumAl(o.id);   // önce hesaptaki konum (tüm cihazlar aynı)
  if(k && (bosYer(k.x, k.y) || uk)){ o.x = k.x; o.y = k.y; } else { var p = rastgeleYer(MERKEZ + 1, MERKEZ + 3.5, 3); o.x = p.x; o.y = p.y; }
  o.hx = o.x; o.hy = o.y; o.ys = null; o.yhs = null; o.bek = Math.random() * 3; o.yon = 1;
  try{ var d0 = durumBul(o); if(d0){ o.gorev = d0; o._gk = performance.now();   // açılışta zaten olması gereken yerde başlasın
    if(d0.yer.gez && d0.tip !== "ev"){ var q0 = icNokta(d0.yer); o.x = q0[0]; o.y = q0[1]; o.mekanda = true; o.hx = o.x; o.hy = o.y; }
    else { o.x = d0.yer.kapi[0]; o.y = d0.yer.kapi[1]; iceriGir(o, d0.yer); } } }catch(e){} o.aci = 0; o.av = 0; o.yuk = 0; o.vy = 0; o.tepki = null; o.faz = Math.random() * 6;
  dunya.kar.push(o);
  bag(o).then(function(b){ if(b && b.bugun) tepki(o, b.bugun, 6000); });
}
function tepki(o, e, ms){ o.tepki = { e:e, bit:performance.now() + (ms || 1600) }; }
function uyuyorMu(o){ return geceMi() && (o.etiket || []).indexOf("gece") < 0; }
function yay(o, hedef, dt){   // sarkaç yayı: sakin, ters dönmez
  var ivme = -55 * (o.aci - hedef) - 9 * o.av; o.av += ivme * dt; o.aci += o.av * dt; o.aci = sinir(o.aci, -.38, .38);
}
function karakterGuncelle(o, dt){
  if(gonderGuncelle(o, dt)) return;
  var tu = dunya.tut;
  if(tu && tu.k === o){ tu.hiz *= Math.pow(.02, dt); yay(o, sinir(-tu.hiz * .0007, -.3, .3), dt); return; }
  yay(o, 0, dt);
  if(o.yuk > 0 || o.vy){ o.vy += 1400 * dt; o.yuk -= o.vy * dt; if(o.yuk <= 0){ o.yuk = 0; if(o.vy > 260){ o.vy = -o.vy * .3; } else { o.vy = 0; } } }
  if(emirGuncelle(o, dt)) return;
  if(o.beraber && o.beraber.zorla && beraberGuncelle(o, dt)) return;
  if(gorevGuncelle(o, dt)) return;
  if(uyuyorMu(o)){ if(!o.tepki || o.tepki.e !== "💤") tepki(o, "💤", 1e9); o.yuruyor = false; return; }
  if(o.tepki && o.tepki.e === "💤") o.tepki = null;
  if(o.beraber && beraberGuncelle(o, dt)) return;
  if(rotaYonet(o, dt)) return;
  if(o.rota && o.rota.tip === "yol"){ yolGuncelle(o, dt); return; }
  var dx = o.hx - o.x, dy = o.hy - o.y, d = Math.sqrt(dx * dx + dy * dy);
  if(d < .05){
    if(o.yuruyor){ o.yuruyor = false; o.donus = false; konumYaz(o); }
    o.bek -= dt;
    if(o.bek <= 0){
      if(!bosta(o)){ var p = hedefSec(o); o.hx = p.x; o.hy = p.y; o.bek = 2 + Math.random() * 5; }
    }
    return;
  }
  var hiz = .75 * dt, nx = o.x + dx / d * Math.min(hiz, d), ny = o.y + dy / d * Math.min(hiz, d);
  var alan = o.rota && o.rota.tip === "alan" ? o.rota.n : null;
  var carp = !o.donus && dunya.kar.some(function(b){ if(b === o) return false; var yeni = Math.hypot(b.x - nx, b.y - ny); return yeni < .75 && yeni < Math.hypot(b.x - o.x, b.y - o.y); });
  var serbest = o.donus || (bosYer(nx, ny) && (!alan || icinde(nx, ny, alan)));
  if(serbest && !carp){ o.x = nx; o.y = ny; var sx = (dx - dy); if(Math.abs(sx) > .01) o.yon = sx > 0 ? 1 : -1; o.yuruyor = true; } else { o.hx = o.x; o.hy = o.y; }
}
/* ---------- birden çok rota: saatli olan o saatte, saatsizler arasında gidip gelir ---------- */
function saatIcinde(b, e){ var h = saat(); return b <= e ? (h >= b && h < e) : (h >= b || h < e); }
function rotaGec(o, r){
  o.rota = r || null; o.ys = null; o.yhs = null; o.donus = false; o.gecis = null; o.hx = o.x; o.hy = o.y; o.bek = .4;
  if(!r) return;
  var q = null;
  if(r.tip === "alan"){ if(!icinde(o.x, o.y, r.n)) q = alanRastgele(r.n); }
  else { var e = yolEnYakin(r, o.x, o.y); if(e.d > .3) q = { x:e.x, y:e.y }; }
  if(q) o.gecis = yolBul(o.x, o.y, q.x, q.y);
}
function rotaYonet(o, dt){
  var l = o.rotalar || [], now = performance.now();
  if(!o._rk || now - o._rk > 1500){ o._rk = now;
    var saatli = l.filter(function(z){ return z.bas != null && saatIcinde(z.bas, z.bit); }), istek;
    if(saatli.length) istek = saatli.indexOf(o.rota) >= 0 ? o.rota : saatli[0];
    else { var serb = l.filter(function(z){ return z.bas == null; }); istek = !serb.length ? null : serb.indexOf(o.rota) >= 0 ? o.rota : serb[Math.floor(Math.random() * serb.length)]; }
    if(istek !== o.rota) rotaGec(o, istek);
  }
  if(!o.gecis) return false;
  if(!o.gecis.length){ o.gecis = null; o.ys = null; o.hx = o.x; o.hy = o.y; o.bek = .5; return false; }
  var h = o.gecis[0], dx = h[0] - o.x, dy = h[1] - o.y, dd = Math.hypot(dx, dy), st = Math.min(.8 * dt, dd);
  if(dd > .001){ o.x += dx / dd * st; o.y += dy / dd * st; if(Math.abs(dx - dy) > .01) o.yon = (dx - dy) > 0 ? 1 : -1; }
  o.yuruyor = true; if(dd < .04) o.gecis.shift();
  return true;
}
/* saatsiz başka alan varsa ara sıra ona geç */
function rotaDegistir(o){
  var serb = (o.rotalar || []).filter(function(z){ return z.bas == null && z !== o.rota; });
  if(!serb.length || (o.rota && o.rota.bas != null) || Math.random() > .12) return false;
  rotaGec(o, serb[Math.floor(Math.random() * serb.length)]); return true;
}

/* ---------- ev ve iş ---------- */
function yerBul(k){ var l = dunya.h.binalar; for(var i = 0; i < l.length; i++) if(l[i].k === k) return l[i]; return null; }
function isYeriMi(b){ return b && b.bas != null; }
function mesaide(o){ if(!o.is) return false; var y = yerBul(o.is.yer); if(!y) return false; var b = o.is.bas != null ? o.is.bas : y.bas, e = o.is.bit != null ? o.is.bit : y.bit, h = saat(); return b <= e ? (h >= b && h < e) : (h >= b || h < e); }
function derste(o){ if(!o.okul) return false; var y = yerBul(o.okul.yer); if(!y) return false; return saatIcinde(o.okul.bas != null ? o.okul.bas : y.bas, o.okul.bit != null ? o.okul.bit : y.bit); }
function durumBul(o){
  if(mesaide(o)) return { k:"is:" + o.is.yer, yer:yerBul(o.is.yer), tip:"is" };
  if(derste(o)) return { k:"okul:" + o.okul.yer, yer:yerBul(o.okul.yer), tip:"okul" };
  if(o.ev && geceMi() && (o.etiket || []).indexOf("gece") < 0 && yerBul(o.ev)) return { k:"ev:" + o.ev, yer:yerBul(o.ev), tip:"ev" };
  if((o.etiket || []).indexOf("sabah") >= 0 && saatIcinde(7, 9)){ var pl = dunya.h.binalar.filter(function(b){ return b.tur === "pist"; }).sort(function(a, b){ return Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y); })[0]; if(pl) return { k:"kosu:" + pl.k, yer:pl, tip:"is" }; }
  return null;
}
/* kareler üzerinden kısa yol (engelleri dolaşır) */
function yolBul(x0, y0, x1, y1, arkaOlur){
  var sx = Math.floor(x0), sy = Math.floor(y0), hx = Math.floor(x1), hy = Math.floor(y1), z = dunya.h.z, lim = dunya.r - .3;
  function gec(tx, ty){ if(tx < K0 || ty < K0 || tx >= K1 || ty >= K1) return false; if(tx === hx && ty === hy) return true; var k = z[ty][tx]; return k.t !== "su" && k.t !== "bos" && !k.dolu && (arkaOlur || !k.arka) && uzak(tx + .5, ty + .5) < lim; }
  var once = {}, kuyruk = [[sx, sy]], bas = 0; once[sx + "," + sy] = null;
  while(bas < kuyruk.length && bas < 25000){ var c = kuyruk[bas++]; if(c[0] === hx && c[1] === hy) break;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ var nx = c[0] + d[0], ny = c[1] + d[1], key = nx + "," + ny; if(key in once || !gec(nx, ny)) return; once[key] = c; kuyruk.push([nx, ny]); }); }
  if(!((hx + "," + hy) in once)) return arkaOlur ? [[x1, y1]] : yolBul(x0, y0, x1, y1, true);   // arkadan başka yol yoksa mecburen geçer
  var l = [], k2 = [hx, hy]; while(k2){ l.unshift([k2[0] + .5, k2[1] + .5]); k2 = once[k2[0] + "," + k2[1]]; }
  l.shift(); l[l.length - 1] = [x1, y1]; return l.length ? l : [[x1, y1]];
}
function icNokta(b){
  if(b.tur === "kokorec") return [b.x + .5 + Math.random() * (b.w - 1), b.y + .95 + Math.random() * (b.h - 1.35)];
  if(b.tur === "fabrika") return [b.x + .5 + Math.random() * (b.w - 1), b.y + 2.05 + Math.random() * .5];
  if(b.duz && b.tur !== "pist" && b.tur !== "futbol" && b.tur !== "basket") return [b.x + .4 + Math.random() * (b.w - .8), b.y + .4 + Math.random() * (b.h - .8)];
  if(b.tur === "futbol" || b.tur === "basket"){ var top = topAl(b); if(top && Math.random() < .55) return [sinir(top.x + (Math.random() - .5) * 1.2, b.x + .4, b.x + b.w - .4), sinir(top.y + (Math.random() - .5) * 1.2, b.y + .4, b.y + b.h - .4)]; return [b.x + .4 + Math.random() * (b.w - .8), b.y + .4 + Math.random() * (b.h - .8)]; }
  if(b.tur === "tarla"){ var tx = b.x + Math.floor(Math.random() * b.w), ty = b.y + Math.floor(Math.random() * b.h); return [tx + .2 + Math.random() * .6, ty + .8]; }
  return [b.kapi[0], b.kapi[1]];
}
var IS_EMOJI = { lunapark:["🎡", "🎢", "🍭", "😆"], kaykay:["🛹", "🤙", "💥"], hobi:["🥕", "🌱", "💧"], caybahcesi:["🫖", "🎲", "😌"], futbol:["⚽", "🙌", "😤", "🥅"], basket:["🏀", "🙌", "🔥"], pist:["💨", "🏃", "💦"], fabrika:["📦", "⚙️", "🔧", "💪"], kokorec:["🔥", "🍽️", "😋", "🧂"], tarla:["🍇", "🌱", "☀️", "💦"] };
/* sahadaki top: oyunculardan birine doğru sekerek gider */
function topAl(b){ dunya.toplar = dunya.toplar || {}; var oy = calisanlar(b).filter(function(o){ return o.mekanda; }); if(!oy.length){ delete dunya.toplar[b.k]; return null; }
  return dunya.toplar[b.k] || (dunya.toplar[b.k] = { x:b.x + b.w / 2, y:b.y + b.h / 2, x0:b.x + b.w / 2, y0:b.y + b.h / 2, x1:b.x + b.w / 2, y1:b.y + b.h / 2, u:1, bek:.5, b:b }); }
function topGuncelle(dt){
  (dunya.h.sahalar || []).forEach(function(b){ if(b.tur !== "futbol" && b.tur !== "basket") return; var top = topAl(b); if(!top) return;
    if(top.u < 1){ top.u = Math.min(1, top.u + dt / top.sure); top.x = top.x0 + (top.x1 - top.x0) * top.u; top.y = top.y0 + (top.y1 - top.y0) * top.u; top.z = Math.sin(top.u * Math.PI) * top.yuk; return; }
    top.z = 0; top.bek -= dt; if(top.bek > 0) return;
    var oy = calisanlar(b).filter(function(o){ return o.mekanda; }), hedef = oy[Math.floor(Math.random() * oy.length)], gol = Math.random() < .18;
    var hx = gol ? (Math.random() < .5 ? b.x + .35 : b.x + b.w - .35) : sinir(hedef.x + (Math.random() - .5) * .6, b.x + .3, b.x + b.w - .3), hy = gol ? b.y + b.h / 2 + (Math.random() - .5) * .6 : sinir(hedef.y + (Math.random() - .5) * .6, b.y + .3, b.y + b.h - .3);
    var yakin = oy.filter(function(o){ return Math.hypot(o.x - top.x, o.y - top.y) < 1.2; })[0]; if(yakin && Math.random() < .5) tepki(yakin, gol ? (b.tur === "futbol" ? "⚽" : "🏀") : "🙌", 900);
    top.x0 = top.x; top.y0 = top.y; top.x1 = hx; top.y1 = hy; top.u = 0; top.sure = .5 + Math.hypot(hx - top.x, hy - top.y) * .18; top.yuk = b.tur === "basket" ? 26 : 10 + Math.random() * 14; top.bek = .6 + Math.random() * 1.4;
  });
}
function topCiz(x, top){ var p = izo(top.x, top.y); x.fillStyle = "rgba(0,0,0,.2)"; x.beginPath(); x.ellipse(p.x, p.y, 4, 1.8, 0, 0, 7); x.fill(); var by = p.y - 4 - (top.z || 0);
  if(top.b.tur === "basket"){ x.fillStyle = "#e07a2a"; x.beginPath(); x.arc(p.x, by, 4, 0, 7); x.fill(); x.strokeStyle = "#5a2a10"; x.lineWidth = .8; x.beginPath(); x.moveTo(p.x - 4, by); x.lineTo(p.x + 4, by); x.stroke(); }
  else { x.fillStyle = "#ffffff"; x.beginPath(); x.arc(p.x, by, 4, 0, 7); x.fill(); x.fillStyle = "#222"; x.beginPath(); x.arc(p.x + .8, by - .6, 1.4, 0, 7); x.fill(); } }
function gorevGuncelle(o, dt){
  var now = performance.now();
  if(!o._gk || now - o._gk > 1500){ o._gk = now;
    var d = durumBul(o), k = d ? d.k : null;
    if(k !== (o.gorev ? o.gorev.k : null)){
      if(o.icerde || o.mekanda){ var eski = o.gorev && o.gorev.yer; if(eski){ o.x = eski.kapi[0]; o.y = eski.kapi[1]; } o.icerde = false; o.mekanda = false; o.yuk = 0; }
      o.yolum = null; o.ys = null; o.yhs = null; o.hx = o.x; o.hy = o.y; o.bek = .5; o.pa = null;
      if(d){ o.gorev = d; o.yolum = yolBul(o.x, o.y, d.yer.kapi[0], d.yer.kapi[1]); if(o.tepki && o.tepki.e === "💤") o.tepki = null; tepki(o, d.tip === "ev" ? "🏠" : d.tip === "okul" ? "🎓" : d.yer.e, 1500); }
      else o.gorev = null;
    }
  }
  if(!o.gorev) return false;
  var b = o.gorev.yer;
  if(o.kapida){   // kapı çalındı: uykulu uykulu kapıda bekler
    if(now < o.kapida){ o.yuruyor = false; if(Math.random() < dt * .3) tepki(o, ["🥱", "😴", "🙄", "❓", "😒"][Math.floor(Math.random() * 5)], 1600); return true; }
    o.kapida = 0; iceriGir(o, b); return true; }
  if(o.icerde){ icHareket(o, b, dt); return true; }
  if(o.yolum && o.yolum.length){
    var h = o.yolum[0], dx = h[0] - o.x, dy = h[1] - o.y, dd = Math.hypot(dx, dy), st = Math.min(.9 * dt, dd);
    if(dd > .001){ o.x += dx / dd * st; o.y += dy / dd * st; if(Math.abs(dx - dy) > .01) o.yon = (dx - dy) > 0 ? 1 : -1; }
    o.yuruyor = true;
    if(dd < .04){ o.yolum.shift(); if(!o.yolum.length){ o.yolum = null;
      if(b.gez && o.gorev.tip !== "ev"){ o.mekanda = true; var q = icNokta(b); o.hx = q[0]; o.hy = q[1]; o.bek = 0; }
      else { iceriGir(o, b); } } }
    return true;
  }
  if(o.mekanda && b.tur === "pist"){   // oval pistte tur at
    var pcx = b.x + b.w / 2, pcy = b.y + b.h / 2, prx = b.w / 2 - .5, pry = b.h / 2 - .5;
    if(o.pa == null){ var ex = pcx + Math.cos(Math.atan2(o.y - pcy, o.x - pcx)) * prx, ey = pcy + Math.sin(Math.atan2(o.y - pcy, o.x - pcx)) * pry, dx2 = ex - o.x, dy2 = ey - o.y, d2 = Math.hypot(dx2, dy2);
      if(d2 < .06) o.pa = Math.atan2(o.y - pcy, o.x - pcx); else { var st2 = Math.min(.9 * dt, d2); o.x += dx2 / d2 * st2; o.y += dy2 / d2 * st2; o.yuruyor = true; } return true; }
    var eskiX = o.x, eskiY = o.y; o.pa += dt * 1.9 / ((prx + pry) / 2); o.x = pcx + Math.cos(o.pa) * prx; o.y = pcy + Math.sin(o.pa) * pry;
    var sx3 = (o.x - eskiX) - (o.y - eskiY); if(Math.abs(sx3) > .0005) o.yon = sx3 > 0 ? 1 : -1; o.yuruyor = true;
    if(Math.random() < dt * .08){ var em2 = IS_EMOJI.pist; tepki(o, em2[Math.floor(Math.random() * em2.length)], 1300); }
    return true;
  }
  if(o.mekanda){   // mutfakta / tarlada çalış
    var mx = o.hx - o.x, my = o.hy - o.y, md = Math.hypot(mx, my);
    if(md < .04){ o.yuruyor = false; o.bek -= dt; if(o.bek <= 0){ if(Math.random() < .3){ var em = IS_EMOJI[b.tur] || ["💼"]; tepki(o, em[Math.floor(Math.random() * em.length)], 1600); o.bek = 2 + Math.random() * 2; } else { var q2 = icNokta(b); o.hx = q2[0]; o.hy = q2[1]; o.bek = (b.tur === "futbol" || b.tur === "basket") ? .2 + Math.random() * .6 : 1.5 + Math.random() * 3; } } }
    else { var s2 = Math.min((b.tur === "futbol" || b.tur === "basket" ? 1.3 : .55) * dt, md); o.x += mx / md * s2; o.y += my / md * s2; if(Math.abs(mx - my) > .01) o.yon = (mx - my) > 0 ? 1 : -1; o.yuruyor = true; }
    return true;
  }
  o.yolum = yolBul(o.x, o.y, b.kapi[0], b.kapi[1]); return true;
}
/* binanın içi: ev → yatak, diğerleri → içeride dolaş */
function icNoktaKapali(b){ return [b.x + .4 + Math.random() * (Math.min(b.w, evMi(b) && b.tur === "villa" ? 2 : b.w) - .8), b.y + .4 + Math.random() * (Math.min(b.h, b.tur === "villa" ? 2 : b.h) - .8)]; }
function yatak(b, o){ var i = Math.max(0, sahipler(b).indexOf(o)); return [b.x + .5 + (i % 3) * .45, b.y + .55 + Math.floor(i / 3) * .5]; }
function icUst(x, b, t){ var l = iceridekiler(b); if(!l.length) return; x.save(); x.globalAlpha = .55; l.forEach(function(o){ icKarCiz(x, o, t); }); x.restore(); }
function iceriGir(o, b){
  o.icerde = true; o.yuruyor = false; o.tepki = null;
  var q = o.gorev && o.gorev.tip === "ev" ? yatak(b, o) : icNoktaKapali(b); o.x = q[0]; o.y = q[1]; o.hx = o.x; o.hy = o.y; o.bek = 1 + Math.random() * 2;
  if(o.gorev && o.gorev.tip === "ev") tepki(o, "💤", 1e9);
}
var IC_EMOJI = { okul:["📚", "✏️", "🤔", "💡"], gym:["💪", "🏋️", "💦"], market:["🛒", "🧾"], kafe:["☕", "🍰"], hastane:["🩺", "💊"], banka:["💰", "🧾"], fabrika:["📦", "⚙️"] };
function icHareket(o, b, dt){
  if(o.gorev.tip === "ev"){ o.yuruyor = false; if(!o.tepki || o.tepki.e !== "💤") tepki(o, "💤", 1e9); return; }
  var mx = o.hx - o.x, my = o.hy - o.y, md = Math.hypot(mx, my);
  if(md < .04){ o.yuruyor = false; o.bek -= dt; if(o.bek <= 0){ if(Math.random() < .35){ var l = IC_EMOJI[o.gorev.tip === "okul" ? "okul" : b.tur] || ["💼", "🙂"]; tepki(o, l[Math.floor(Math.random() * l.length)], 1500); } var q = icNoktaKapali(b); o.hx = q[0]; o.hy = q[1]; o.bek = 1.5 + Math.random() * 3; } }
  else { var st = Math.min(.45 * dt, md); o.x += mx / md * st; o.y += my / md * st; if(Math.abs(mx - my) > .01) o.yon = (mx - my) > 0 ? 1 : -1; o.yuruyor = true; }
}
function kapiCal(b){
  var now = performance.now(), l = sahipler(b).filter(function(o){ return o.icerde; }); if(!l.length) return;
  titre(30); setTimeout(function(){ titre(30); }, 180); toast("Tak tak! 🚪");
  l.forEach(function(o, i){ setTimeout(function(){ if(!dunya) return; o.icerde = false; o.x = b.kapi[0] + (i - (l.length - 1) / 2) * .5; o.y = b.kapi[1]; o.hx = o.x; o.hy = o.y; o.yon = 1; o.kapida = performance.now() + 22000; tepki(o, "😴", 2200); }, 900 + i * 400); });
}
function iceridekiler(b){ return dunya.kar.filter(function(o){ return o.icerde && o.gorev && o.gorev.yer && o.gorev.yer.k === b.k; }); }
/* içeride biri varsa: zemin + eşyalar + kişiler çizilir, bina yarı saydam olur */
function icGoster(x, b, t){
  var l = iceridekiler(b); if(!l.length) return false;
  var w = b.tur === "villa" ? 2 : b.w, h = b.tur === "villa" ? 2 : b.h, x0 = b.x, y0 = b.y;
  cokgen(x, [izo(x0 + .08, y0 + .08), izo(x0 + w - .08, y0 + .08), izo(x0 + w - .08, y0 + h - .08), izo(x0 + .08, y0 + h - .08)], evMi(b) ? "#d9b98c" : "#e4e1d8");
  var tur = b.tur;
  if(evMi(b)){ kutu(x, x0 + .2, y0 + .2, x0 + 1.05, y0 + .9, 0, 9, "#ffffff", "#c9d6e8", "#b3c2d8"); kutu(x, x0 + .22, y0 + .22, x0 + .45, y0 + .88, 9, 4, "#f7f3ea", "#e6e0d4", "#ddd6c8"); kutu(x, x0 + 1.2, y0 + 1.15, x0 + 1.65, y0 + 1.6, 0, 10, "#a0714a", "#8a6045", "#7a5233"); var hl = izo(x0 + 1.1, y0 + .5); x.fillStyle = "#e86a8a"; x.beginPath(); x.ellipse(hl.x, hl.y + 18, 14, 6, 0, 0, 7); x.fill(); }
  else if(tur === "market"){ for(var i = 0; i < 2; i++){ kutu(x, x0 + .3, y0 + .35 + i * .7, x0 + w - .3, y0 + .55 + i * .7, 0, 20, "#d6d3ca", "#b9b5aa", "#a8a397"); for(var j = 0; j < 6; j++){ var pp = yukari(izo(x0 + .4 + j * (w - .8) / 6, y0 + .55 + i * .7), 12); x.fillStyle = ["#e05a4f", "#ffd25a", "#7fc86a", "#5bb2d9"][(i + j) % 4]; x.fillRect(pp.x - 2, pp.y - 4, 4, 5); } } }
  else if(tur === "gym"){ kutu(x, x0 + .25, y0 + .3, x0 + .95, y0 + .6, 0, 8, "#3b4252", "#2e3440", "#242933"); kutu(x, x0 + 1.05, y0 + .3, x0 + 1.75, y0 + .6, 0, 8, "#3b4252", "#2e3440", "#242933"); var rp = izo(x0 + 1, y0 + 1.5); x.fillStyle = "#555"; x.fillRect(rp.x - 14, rp.y - 6, 28, 3); x.fillStyle = "#222"; x.fillRect(rp.x - 16, rp.y - 9, 4, 9); x.fillRect(rp.x + 12, rp.y - 9, 4, 9); }
  else if(tur === "lise" || tur === "universite"){ for(var r1 = 0; r1 < h - 1; r1++) for(var c1 = 0; c1 < w - 1; c1++) kutu(x, x0 + .45 + c1, y0 + .55 + r1, x0 + .95 + c1, y0 + .8 + r1, 0, 8, "#c9a27a", "#a0714a", "#8a6045"); kutu(x, x0 + .2, y0 + .15, x0 + w - .2, y0 + .25, 0, 26, "#2f4a3a", "#2f4a3a", "#263d30"); }
  else if(tur === "hastane"){ for(var hb = 0; hb < 3; hb++) kutu(x, x0 + .3 + hb * .9, y0 + .3, x0 + .9 + hb * .9, y0 + .9, 0, 9, "#ffffff", "#dfe4ea", "#cfd6dd"); }
  else if(tur === "banka"){ kutu(x, x0 + .2, y0 + .6, x0 + w - .2, y0 + .85, 0, 16, "#c9a227", "#a8871f", "#8f721a"); }
  else { kutu(x, x0 + .5, y0 + .5, x0 + 1, y0 + 1, 0, 10, "#a0714a", "#8a6045", "#7a5233"); if(w > 2.5) kutu(x, x0 + 1.6, y0 + 1, x0 + 2.1, y0 + 1.5, 0, 10, "#a0714a", "#8a6045", "#7a5233"); }
  l.sort(function(a, c){ return (a.x + a.y) - (c.x + c.y); }).forEach(function(o){ icKarCiz(x, o, t); });
  return true;
}
function sahipler(b){ return dunya.kar.filter(function(o){ return o.ev === b.k; }); }
function calisanlar(b){ return dunya.kar.filter(function(o){ return o.is && o.is.yer === b.k; }); }
function iyelik(ad){
  ad = String(ad || ""); var ses = ad.toLocaleLowerCase("tr").match(/[aeıioöuü]/g), son = ses ? ses[ses.length - 1] : "e", ek = { a:"ın", ı:"ın", e:"in", i:"in", o:"un", u:"un", ö:"ün", ü:"ün" }[son];
  return ad + "'" + (/[aeıioöuü]$/i.test(ad) ? "n" : "") + ek;
}
function evAdi(b){ var l = sahipler(b).map(function(o){ return o.ad || "İsimsiz"; }); if(!l.length) return SAKLI.some(function(o){ return o.ev === b.k; }) ? "Sahipsiz ev" : "Boş ev"; return (l.length > 1 ? l.slice(0, -1).join(", ") + " & " + iyelik(l[l.length - 1]) : iyelik(l[0])) + " evi"; }

/* boşta küçük hareketler: zıpla, arkasını dön */
function bosta(o){
  var sec = Math.random();
  if(sec < .15 && !o.yuk){ o.vy = -330; o.yuk = .01; tepki(o, ["🎵", "✨", "😊", "👋"][Math.floor(Math.random() * 4)], 1400); o.bek = 1.5 + Math.random() * 2; return true; }
  if(sec < .3){ o.yon = -o.yon; o.bek = 1 + Math.random() * 2; return true; }
  return false;
}

/* ---------- rota yardımcıları ---------- */
function icinde(x, y, n){ var ic = false; for(var i = 0, j = n.length - 1; i < n.length; j = i++){ var a = n[i], b = n[j]; if(((a[1] > y) !== (b[1] > y)) && (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])) ic = !ic; } return ic; }
function yolHazirla(r){ if(r._L) return r; var L = [0]; for(var i = 1; i < r.n.length; i++) L.push(L[i - 1] + Math.hypot(r.n[i][0] - r.n[i - 1][0], r.n[i][1] - r.n[i - 1][1])); r._L = L; r._top = L[L.length - 1]; return r; }
function yolNokta(r, s){ yolHazirla(r); var L = r._L, n = r.n; s = sinir(s, 0, r._top); for(var i = 1; i < n.length; i++) if(L[i] >= s){ var u = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return { x:n[i - 1][0] + (n[i][0] - n[i - 1][0]) * u, y:n[i - 1][1] + (n[i][1] - n[i - 1][1]) * u }; } return { x:n[n.length - 1][0], y:n[n.length - 1][1] }; }
function yolEnYakin(r, x, y){
  yolHazirla(r); var en = { d:1e9, s:0, x:r.n[0][0], y:r.n[0][1] }, n = r.n;
  for(var i = 1; i < n.length; i++){ var ax = n[i - 1][0], ay = n[i - 1][1], bx = n[i][0] - ax, by = n[i][1] - ay, l2 = bx * bx + by * by || 1, u = sinir(((x - ax) * bx + (y - ay) * by) / l2, 0, 1), px = ax + bx * u, py = ay + by * u, d = Math.hypot(px - x, py - y);
    if(d < en.d) en = { d:d, s:r._L[i - 1] + u * Math.sqrt(l2), x:px, y:py }; }
  return en;
}
function alanRastgele(n, x0, y0, yar){
  var bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; n.forEach(function(p){ bx0 = Math.min(bx0, p[0]); by0 = Math.min(by0, p[1]); bx1 = Math.max(bx1, p[0]); by1 = Math.max(by1, p[1]); });
  for(var i = 0; i < 60; i++){ var x, y;
    if(x0 != null && i < 30){ x = x0 + (Math.random() * 2 - 1) * yar; y = y0 + (Math.random() * 2 - 1) * yar; } else { x = bx0 + Math.random() * (bx1 - bx0); y = by0 + Math.random() * (by1 - by0); }
    if(icinde(x, y, n) && bosYer(x, y)) return { x:x, y:y }; }
  var cx = 0, cy = 0; n.forEach(function(p){ cx += p[0]; cy += p[1]; }); return { x:cx / n.length, y:cy / n.length };
}
/* rotaya uyan nokta: (x,y) verilirse oraya en yakın */
function rotaUygun(o, x, y, yar){
  var r = o.rota;
  if(r && r.tip === "alan") return alanRastgele(r.n, x, y, yar || .8);
  return rastgeleYer(x, y, yar || .8, { x:o.x, y:o.y });
}

/* ---------- ilişkiler ---------- */
var TURLER = [
  { k:"arkadas", ad:"Arkadaş", e:"🤝", sel:"👋", renk:"#4fe0a0", dav:"yakin", p:.3 },
  { k:"enyakin", ad:"En yakın", e:"⭐", sel:"🤗", renk:"#7fd4ff", dav:"yakin", p:.5 },
  { k:"sevgili", ad:"Sevgili", e:"💕", sel:"💕", renk:"#ff7eb6", dav:"yakin", p:.7 },
  { k:"aile", ad:"Aile / Kardeş", e:"🏠", sel:"🙂", renk:"#ffc83d", dav:"ziyaret", p:.15 },
  { k:"kus", ad:"Küs", e:"😤", sel:"😤", renk:"#ff8a5c", dav:"uzak", p:0 }
];
var DAV = { yakin:{ ad:"Yakın gezsinler", p:.4 }, ziyaret:{ ad:"Ara sıra ziyaret", p:.15 }, uzak:{ ad:"Uzak dursunlar", p:0 } };
function turBul(k){ var l = TURLER.concat(dunya.turler || []); for(var i = 0; i < l.length; i++) if(l[i].k === k) return l[i]; return { k:k, ad:k, e:"🔗", sel:"🙂", renk:"#aab0d6", dav:"yakin", p:.2 }; }
function karBul(id){ for(var i = 0; i < dunya.kar.length; i++) if(dunya.kar[i].id === id) return dunya.kar[i]; return null; }
function iliskiler(o){ return (o.iliski || []).map(function(r){ return { b:karBul(r.id), t:turBul(r.k) }; }).filter(function(z){ return z.b; }); }
function hedefSec(o){
  if(rotaDegistir(o)) return { x:o.x, y:o.y };
  var r = o.rota;
  if(r && r.tip === "alan" && !icinde(o.x, o.y, r.n)){ o.donus = true; return alanRastgele(r.n); }
  var il = iliskiler(o), kus = il.filter(function(z){ return z.t.dav === "uzak"; });
  for(var i0 = 0; i0 < il.length; i0++){ var z0 = il[i0];
    if(z0.t.k === "sevgili" && Math.random() < .35){ var rr = Math.random(); if(beraberBasla(o, z0.b, rr < .55 ? "yuru" : rr < .85 ? "otur" : "sohbet", 40000 + Math.random() * 30000)) return { x:o.x, y:o.y }; }
    if((z0.t.k === "enyakin" || z0.t.k === "arkadas") && Math.random() < .12){ if(beraberBasla(o, z0.b, Math.random() < .7 ? "sohbet" : "yuru", 25000 + Math.random() * 20000)) return { x:o.x, y:o.y }; } }
  for(var i = 0; i < il.length; i++){ var z = il[i], p = z.t.p != null ? z.t.p : (DAV[z.t.dav] || {}).p || 0;
    if(z.t.dav !== "uzak" && Math.random() < p && !uyuyorMu(z.b)) return rotaUygun(o, z.b.x + (Math.random() - .5) * 1.4, z.b.y + (Math.random() - .5) * 1.4, .9); }
  var en = null;
  for(var j = 0; j < 8; j++){ var q = r && r.tip === "alan" ? alanRastgele(r.n, o.x, o.y, 3) : rastgeleYer(o.x, o.y, 3, { x:o.x, y:o.y });
    if(!kus.some(function(z){ return Math.hypot(z.b.x - q.x, z.b.y - q.y) < 3; })) return q; en = q; }
  return en;
}
function yolGuncelle(o, dt){
  var r = yolHazirla(o.rota), now = performance.now();
  if(o.ys == null){   // rotaya geri yürü (engellere takılmadan)
    var e = yolEnYakin(r, o.x, o.y), dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy);
    if(d < .06){ o.ys = e.s; o.yhs = null; o.yuruyor = false; return; }
    var st = Math.min(.75 * dt, d); o.x += dx / d * st; o.y += dy / d * st; if(Math.abs(dx - dy) > .01) o.yon = (dx - dy) > 0 ? 1 : -1; o.yuruyor = true; return;
  }
  if(o.yhs == null || Math.abs(o.yhs - o.ys) < .03){
    if(o.yuruyor){ o.yuruyor = false; konumYaz(o); }
    o.bek -= dt; if(o.bek > 0) return;
    if(bosta(o)) return;
    if(rotaDegistir(o)) return;
    o.yhs = null;
    iliskiler(o).some(function(z){ var p = z.t.p != null ? z.t.p : (DAV[z.t.dav] || {}).p || 0; if(z.t.dav !== "uzak" && Math.random() < p){ o.yhs = yolEnYakin(r, z.b.x, z.b.y).s; return true; } return false; });
    if(o.yhs == null) o.yhs = sinir(o.ys + (Math.random() * 2 - 1) * 5, 0, r._top);
    o.bek = 2 + Math.random() * 4; return;
  }
  var ds = o.yhs - o.ys, adim = Math.min(.75 * dt, Math.abs(ds)) * Math.sign(ds), p0 = yolNokta(r, o.ys);
  o.ys += adim; var p1 = yolNokta(r, o.ys); o.x = p1.x; o.y = p1.y;
  var sx = (p1.x - p0.x) - (p1.y - p0.y); if(Math.abs(sx) > .001) o.yon = sx > 0 ? 1 : -1; o.yuruyor = true;
}
/* karşılaşmalar: yakına gelince selam / küsler kaçar */
function karsilasma(){
  var now = performance.now();
  dunya.kar.forEach(function(o){
    if((dunya.tut && dunya.tut.k === o) || o.icerde || o.gorev) return; o._k = o._k || {};
    iliskiler(o).forEach(function(z){
      var b = z.b, d = Math.hypot(b.x - o.x, b.y - o.y);
      if(z.t.dav === "uzak"){
        if(d < 1.6 && !(o._kac > now) && !uyuyorMu(o)){
          o._kac = now + 3000; tepki(o, z.t.sel || "😤", 1500);
          var ax = o.x - b.x, ay = o.y - b.y, al = Math.hypot(ax, ay) || 1;
          if(o.rota && o.rota.tip === "yol"){ if(o.ys != null){ var sb = yolEnYakin(o.rota, b.x, b.y).s; o.yhs = sinir(o.ys + (o.ys >= sb ? 3 : -3), 0, yolHazirla(o.rota)._top); o.bek = 2; } }
          else { var q = rotaUygun(o, o.x + ax / al * 2.6, o.y + ay / al * 2.6, 1.2); o.hx = q.x; o.hy = q.y; o.bek = 2; }
        }
        return;
      }
      if(d < 1.2 && now - (o._k[b.id] || 0) > 12000 && !uyuyorMu(o)){
        o._k[b.id] = now; b._k = b._k || {}; b._k[o.id] = now;
        if((z.t.k === "sevgili" || z.t.k === "enyakin" || z.t.k === "aile") && !o.beraber && !b.beraber && Math.random() < .6 && beraberBasla(o, b, "saril", 3500)) return;
        tepki(o, z.t.sel || z.t.e, 1800); setTimeout(function(){ if(dunya) tepki(b, z.t.sel || z.t.e, 1600); }, 350);
      }
    });
  });
}
/* iki yönlü ilişki kur / kaldır (k boşsa kaldırır) */
function iliskiKur(a, b, k){
  a.iliski = (a.iliski || []).filter(function(r){ return r.id !== b.id; });
  b.iliski = (b.iliski || []).filter(function(r){ return r.id !== a.id; });
  if(k){ a.iliski.push({ id:b.id, k:k }); b.iliski.push({ id:a.id, k:k }); }
  return Promise.all([karakterKaydet(a), karakterKaydet(b)]);
}
function olcu(o){ var im = o._img, oran = im && im.naturalWidth ? im.naturalWidth / im.naturalHeight : .6; return { w:KAR_Y * oran, h:KAR_Y }; }
function karakterCiz(x, o, t, zorla){
  if(o.icerde && !zorla) return;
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
    var sal = yuru ? Math.sin(adim) * .07 : o.sarilma ? o.yon * .16 : 0;
    if(o.oturuyor){ ez *= .86; }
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

/* ---------- kokoreççi, fabrika, üzüm tarlası ---------- */
function yukari(p, h){ return { x:p.x, y:p.y - h }; }
function cokgen(x, l, renk){ x.fillStyle = renk; x.beginPath(); x.moveTo(l[0].x, l[0].y); for(var i = 1; i < l.length; i++) x.lineTo(l[i].x, l[i].y); x.closePath(); x.fill(); }
function duvarYazi(x, a, b, h, yazi, renk, boy){   // duvar yönünde eğik yazı
  var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
  x.save(); x.transform(dx / L, dy / L, 0, 1, a.x, a.y); x.font = "bold " + (boy || 11) + "px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = renk; x.fillText(yazi, L / 2, -h); x.restore();
}
function kokorecCiz(x, b, t, on){
  var x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h, H = 62, A = izo(x0, y0), B = izo(x1, y0), C = izo(x1, y1), D = izo(x0, y1);
  if(!on){
    cokgen(x, [A, B, C, D], "#e8e1d3");   // zemin karoları
    x.strokeStyle = "rgba(0,0,0,.08)"; x.lineWidth = 1; x.beginPath();
    for(var i = 1; i < b.w * 2; i++){ var p1 = izo(x0 + i / 2, y0), p2 = izo(x0 + i / 2, y1); x.moveTo(p1.x, p1.y); x.lineTo(p2.x, p2.y); }
    for(var j = 1; j < b.h * 2; j++){ var q1 = izo(x0, y0 + j / 2), q2 = izo(x1, y0 + j / 2); x.moveTo(q1.x, q1.y); x.lineTo(q2.x, q2.y); } x.stroke();
    cokgen(x, [A, D, yukari(D, H), yukari(A, H)], "#efe4d0");   // sol arka duvar
    cokgen(x, [A, B, yukari(B, H), yukari(A, H)], "#f6eddc");   // sağ arka duvar
    cokgen(x, [A, B, yukari(B, 26), yukari(A, 26)], "#bfe0e4");   // fayans
    x.strokeStyle = "rgba(255,255,255,.6)"; x.beginPath(); for(var f = 1; f < 9; f++){ var fp = { x:A.x + (B.x - A.x) * f / 9, y:A.y + (B.y - A.y) * f / 9 }; x.moveTo(fp.x, fp.y); x.lineTo(fp.x, fp.y - 26); } x.stroke();
    // menü tahtası
    var m0 = { x:A.x + (D.x - A.x) * .2, y:A.y + (D.y - A.y) * .2 }, m1 = { x:A.x + (D.x - A.x) * .85, y:A.y + (D.y - A.y) * .85 };
    cokgen(x, [yukari(m0, 30), yukari(m1, 30), yukari(m1, 54), yukari(m0, 54)], "#2f4a3a");
    duvarYazi(x, m1, m0, 47, "MENÜ", "#ffe08a", 8); duvarYazi(x, m1, m0, 37, "Çeyrek · Yarım · Tam", "#ffffff", 6.5);
    // ızgara ve dönen kokoreç
    var g0 = izo(x0 + .55, y0 + .45), g1 = izo(x0 + 2.2, y0 + .45), g0b = izo(x0 + .55, y0 + .8), g1b = izo(x0 + 2.2, y0 + .8);
    cokgen(x, [g0b, g1b, yukari(g1b, 20), yukari(g0b, 20)], "#5d6470"); cokgen(x, [yukari(g0, 20), yukari(g1, 20), yukari(g1b, 20), yukari(g0b, 20)], "#3a3f48");
    for(var k = 0; k < 7; k++){ var u = (k + .5) / 7, fx = g0.x + (g1.x - g0.x) * u, fy = g0.y + (g1.y - g0.y) * u + 6, al = 5 + Math.sin(t * 13 + k * 2) * 2.5;
      x.fillStyle = k % 2 ? "#ff9a3c" : "#ffd25a"; x.beginPath(); x.moveTo(fx - 3, fy - 20); x.lineTo(fx, fy - 20 - al); x.lineTo(fx + 3, fy - 20); x.closePath(); x.fill(); }
    if(karanlik() > 0) isikEkle((g0.x + g1.x) / 2, (g0.y + g1.y) / 2 - 10, 85, "255,140,60");
    var s0 = yukari({ x:(g0.x + g0b.x) / 2, y:(g0.y + g0b.y) / 2 }, 31), s1 = yukari({ x:(g1.x + g1b.x) / 2, y:(g1.y + g1b.y) / 2 }, 31);
    x.lineCap = "round"; x.strokeStyle = "#7b3f22"; x.lineWidth = 11; x.beginPath(); x.moveTo(s0.x, s0.y); x.lineTo(s1.x, s1.y); x.stroke();
    x.strokeStyle = "#b8683c"; x.lineWidth = 2.5; x.beginPath();
    for(var c = 0; c < 9; c++){ var uu = ((c / 9) + t * .12) % 1, cx = s0.x + (s1.x - s0.x) * uu, cy = s0.y + (s1.y - s0.y) * uu; x.moveTo(cx - 1, cy - 5); x.lineTo(cx + 2, cy + 5); } x.stroke();
    x.strokeStyle = "#aab0b8"; x.lineWidth = 2; x.beginPath(); x.moveTo(s0.x - 8, s0.y + 4); x.lineTo(s1.x + 8, s1.y - 4); x.stroke(); x.lineCap = "butt";
    // davlumbaz + duman
    var h0 = izo(x0 + .45, y0 + .1), h1 = izo(x0 + 2.3, y0 + .1);
    cokgen(x, [yukari(h0, 52), yukari(h1, 52), yukari(h1, 64), yukari(h0, 64)], "#9aa2ad");
    var bac = yukari(izo(x0 + 1.4, y0 + .1), 64); x.fillStyle = "#8a929c"; x.fillRect(bac.x - 5, bac.y - 30, 10, 30);
    for(var d = 0; d < 5; d++){ var ph = (t * .35 + d / 5) % 1; x.fillStyle = "rgba(235,235,235," + (.55 * (1 - ph)) + ")"; x.beginPath(); x.arc(bac.x + Math.sin(ph * 6 + d) * 6, bac.y - 34 - ph * 50, 5 + ph * 10, 0, 7); x.fill(); }
    // raf ve kavanozlar
    var r0 = { x:A.x + (B.x - A.x) * .78, y:A.y + (B.y - A.y) * .78 };
    x.fillStyle = "#8a6045"; x.fillRect(r0.x - 10, r0.y - 40, 26, 3);
    ["#e05a4f", "#ffd25a", "#7fc86a"].forEach(function(rk, i){ x.fillStyle = rk; x.fillRect(r0.x - 8 + i * 8, r0.y - 48 + i * 2.5, 6, 8); });
    // tabela
    var t0 = yukari(A, H), t1 = yukari(B, H);
    cokgen(x, [yukari(t0, 2), yukari(t1, 2), yukari(t1, 24), yukari(t0, 24)], "#c0392b");
    duvarYazi(x, A, B, H + 13, "🔥 KOKOREÇÇİ", "#ffffff", 12);
    return;
  }
  // ön katman: sağ yan duvar, tezgâh, direkler
  cokgen(x, [B, C, yukari(C, H), yukari(B, H)], "#e4d6bf");
  var w0 = { x:B.x + (C.x - B.x) * .3, y:B.y + (C.y - B.y) * .3 }, w1 = { x:B.x + (C.x - B.x) * .7, y:B.y + (C.y - B.y) * .7 };
  cokgen(x, [yukari(w0, 24), yukari(w1, 24), yukari(w1, 46), yukari(w0, 46)], "#9fd0ee");
  var Dc = izo(x0, y1 - .28), Cc = izo(x1, y1 - .28), TZ = 22;
  cokgen(x, [yukari(Dc, TZ), yukari(Cc, TZ), yukari(C, TZ), yukari(D, TZ)], "#d9b98c");
  cokgen(x, [D, C, yukari(C, TZ), yukari(D, TZ)], "#b5523b");
  duvarYazi(x, D, C, 11, "KOKOREÇ · AYRAN · TURŞU", "#ffe9c2", 8);
  x.fillStyle = "rgba(200,235,255,.28)"; x.beginPath(); var gD = yukari(D, TZ), gC = yukari(C, TZ); x.moveTo(gD.x, gD.y); x.lineTo(gC.x, gC.y); x.lineTo(gC.x, gC.y - 16); x.lineTo(gD.x, gD.y - 16); x.closePath(); x.fill();
  for(var e = 0; e < 3; e++){ var ep = izo(x0 + .6 + e * .85, y1 - .14); x.fillStyle = "#ffffff"; x.beginPath(); x.ellipse(ep.x, ep.y - TZ - 2, 7, 3, 0, 0, 7); x.fill(); x.fillStyle = "#d8a15a"; x.beginPath(); x.ellipse(ep.x, ep.y - TZ - 4, 5, 2.2, 0, 0, 7); x.fill(); }
  x.fillStyle = "#7a5a3c"; [D, C].forEach(function(p){ x.fillRect(p.x - 2.5, p.y - H, 5, H); });
  for(var a = 0; a < 8; a++){ var p0 = { x:D.x + (C.x - D.x) * a / 8, y:D.y + (C.y - D.y) * a / 8 }, p1 = { x:D.x + (C.x - D.x) * (a + 1) / 8, y:D.y + (C.y - D.y) * (a + 1) / 8 };
    cokgen(x, [yukari(p0, H), yukari(p1, H), yukari(p1, H - 12), { x:(p0.x + p1.x) / 2, y:(p0.y + p1.y) / 2 - H + 16 }, yukari(p0, H - 12)], a % 2 ? "#ffffff" : "#e05a4f"); }
}
function kutu(x, xa, ya, xb, yb, e, h, ust, sol, sag){
  var T = izo(xa, ya), P1 = izo(xa, yb), P2 = izo(xb, yb), P3 = izo(xb, ya);
  cokgen(x, [yukari(P1, e), yukari(P2, e), yukari(P2, e + h), yukari(P1, e + h)], sol);
  cokgen(x, [yukari(P2, e), yukari(P3, e), yukari(P3, e + h), yukari(P2, e + h)], sag);
  cokgen(x, [yukari(T, e + h), yukari(P3, e + h), yukari(P2, e + h), yukari(P1, e + h)], ust);
}
function fabrikaCiz(x, b, t, on){
  var x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h, H = 64, A = izo(x0, y0), B = izo(x1, y0), C = izo(x1, y1), D = izo(x0, y1);
  var acik = calisanlar(b).some(function(o){ return o.mekanda; });
  if(!on){
    if(!acik) return;
    cokgen(x, [A, B, C, D], "#c3c7ce");
    cokgen(x, [A, D, yukari(D, H), yukari(A, H)], "#d9dde3"); cokgen(x, [A, B, yukari(B, H), yukari(A, H)], "#e6e9ee");
    var sr = [izo(x0, y0 + 1.95), izo(x1, y0 + 1.95)]; x.strokeStyle = "#f2c94c"; x.lineWidth = 3; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(sr[0].x, sr[0].y); x.lineTo(sr[1].x, sr[1].y); x.stroke(); x.setLineDash([]);
    kutu(x, x0 + .25, y0 + .25, x0 + 1.1, y0 + 1.1, 0, 42, "#8f98a6", "#6d7684", "#5b6370");   // makine
    for(var l = 0; l < 3; l++){ var lp = izo(x0 + .45 + l * .25, y0 + 1.1); x.fillStyle = (Math.floor(t * 3) + l) % 3 === 0 ? "#4fe07a" : l === 2 && Math.floor(t * 2) % 2 ? "#ff5a5a" : "#334"; x.beginPath(); x.arc(lp.x, lp.y - 30, 2.6, 0, 7); x.fill(); }
    var g = { x:A.x + (B.x - A.x) * .72, y:A.y + (B.y - A.y) * .72 - 40 }; x.save(); x.translate(g.x, g.y); x.scale(1, .8); x.rotate(-t * 1.5); x.fillStyle = "#9aa3ae"; for(var d0 = 0; d0 < 8; d0++){ x.rotate(Math.PI / 4); x.fillRect(-3, -15, 6, 6); } x.beginPath(); x.arc(0, 0, 11, 0, 7); x.fill(); x.fillStyle = "#e6e9ee"; x.beginPath(); x.arc(0, 0, 4, 0, 7); x.fill(); x.restore();
    kutu(x, x0 + .3, y0 + 1.3, x1 - .3, y0 + 1.75, 0, 14, "#3a3f48", "#5d6470", "#4a505a");   // bant
    x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 1; x.beginPath(); for(var c0 = 0; c0 < 12; c0++){ var u0 = ((c0 / 12) + t * .15) % 1, bx = x0 + .3 + u0 * (b.w - .6), q1 = yukari(izo(bx, y0 + 1.3), 14), q2 = yukari(izo(bx, y0 + 1.75), 14); x.moveTo(q1.x, q1.y); x.lineTo(q2.x, q2.y); } x.stroke();
    for(var k = 0; k < 4; k++){ var u = ((k / 4) + t * .15) % 1, kx = x0 + .4 + u * (b.w - .9); kutu(x, kx, y0 + 1.38, kx + .3, y0 + 1.67, 14, 10, "#e3b877", "#c89a5b", "#b0844a"); }
    return;
  }
  var bc = yukari(izo(x0 + .6, y0 + .6), H); x.fillStyle = "#8b5a4a"; x.fillRect(bc.x - 8, bc.y - 70, 16, 70); x.fillStyle = "#6f4638"; x.fillRect(bc.x - 9, bc.y - 74, 18, 6);
  var fm = izo(x0 + b.w / 2, y0 + b.h / 2), mm = izo(MERKEZ, MERKEZ), ux = fm.x - mm.x, uy = fm.y - mm.y, ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;   // duman şehirden uzağa savrulur
  for(var d = 0; d < 6; d++){ var ph = (t * .22 + d / 6) % 1; x.fillStyle = "rgba(200,200,205," + (.6 * (1 - ph)) + ")"; x.beginPath(); x.arc(bc.x + ux * ph * 60 + Math.sin(ph * 5 + d) * 5, bc.y - 78 - ph * 60 + uy * ph * 40, 7 + ph * 16, 0, 7); x.fill(); }
  if(acik) x.globalAlpha = .3;   // içeride biri varken duvar ve çatı saydam
  cokgen(x, [D, C, yukari(C, H), yukari(D, H)], "#b9bec6");
  cokgen(x, [B, C, yukari(C, H), yukari(B, H)], "#a3a9b2");
  if(acik) x.globalAlpha = .18;
  for(var i = 0; i < 3; i++){   // testere çatı
    var a0 = izo(x0 + i, y0), a1 = izo(x0 + i + 1, y0), d0 = izo(x0 + i, y1), d1 = izo(x0 + i + 1, y1);
    cokgen(x, [yukari(a0, H), yukari(d0, H), yukari(d1, H + 22), yukari(a1, H + 22)], "#7e8794");
    cokgen(x, [yukari(a1, H + 22), yukari(d1, H + 22), yukari(d1, H), yukari(a1, H)], "#9fd0ee");
  }
  cokgen(x, [yukari(D, H), yukari(C, H), yukari(C, H + 22), yukari(D, H + 22)], "#8a929e");
  if(acik) x.globalAlpha = .35;
  for(var w = 0; w < 5; w++){ var p0 = { x:D.x + (C.x - D.x) * (w + .25) / 5, y:D.y + (C.y - D.y) * (w + .25) / 5 }, p1 = { x:D.x + (C.x - D.x) * (w + .75) / 5, y:D.y + (C.y - D.y) * (w + .75) / 5 };
    cokgen(x, [yukari(p0, 34), yukari(p1, 34), yukari(p1, 50), yukari(p0, 50)], (Math.floor(t * .5) + w) % 7 === 0 ? "#ffe08a" : "#cfe6f5"); }
  var k0 = { x:B.x + (C.x - B.x) * .3, y:B.y + (C.y - B.y) * .3 }, k1 = { x:B.x + (C.x - B.x) * .7, y:B.y + (C.y - B.y) * .7 };
  cokgen(x, [k0, k1, yukari(k1, 40), yukari(k0, 40)], "#5b6573");
  x.strokeStyle = "rgba(255,255,255,.25)"; x.lineWidth = 1.5; x.beginPath(); for(var c = 1; c < 6; c++){ var cp = { x:k0.x, y:k0.y - c * 7 }, cq = { x:k1.x, y:k1.y - c * 7 }; x.moveTo(cp.x, cp.y); x.lineTo(cq.x, cq.y); } x.stroke();
  x.globalAlpha = 1;
  duvarYazi(x, D, C, H - 9, "🏭 FABRİKA", "#2a3140", 12);
  var di = izo(x1 - .2, y1 + .1); x.save(); x.translate(di.x, di.y - 2); x.rotate(t * 2); x.fillStyle = "#e0a93c"; for(var g = 0; g < 6; g++){ x.rotate(Math.PI / 3); x.fillRect(-2, -9, 4, 6); } x.beginPath(); x.arc(0, 0, 6, 0, 7); x.fill(); x.restore();
}
function mevsim(){ var m = new Date().getMonth(); return m === 11 || m < 2 ? "kis" : m < 4 ? "bahar" : m < 6 ? "yaz" : m < 8 ? "olgun" : m < 10 ? "hasat" : "guz"; }
var MEVSIM_AD = { kis:"Kış · asmalar dinleniyor", bahar:"İlkbahar · tomurcuklar çıkıyor", yaz:"Yaz · yapraklar yemyeşil", olgun:"Yaz sonu · üzümler büyüyor", hasat:"Hasat zamanı · üzümler mor", guz:"Sonbahar · yapraklar sararıyor" };
function asmaCiz(x, n, t){
  var p = izo(n.x, n.y), m = mevsim(), sal = Math.sin(t * 1.4 + n.x * 2) * 1.2;
  x.fillStyle = "#6b4a33"; x.fillRect(p.x - 1.5, p.y - 26, 3, 26);
  x.strokeStyle = "#5a3d2a"; x.lineWidth = 2; x.beginPath(); x.moveTo(p.x, p.y - 8); x.quadraticCurveTo(p.x - 10, p.y - 18, p.x - 6 + sal, p.y - 26); x.moveTo(p.x, p.y - 10); x.quadraticCurveTo(p.x + 10, p.y - 18, p.x + 7 + sal, p.y - 27); x.stroke();
  if(m === "kis") return;
  var renk = m === "bahar" ? ["#a8dd7c", "#bfe89a"] : m === "guz" ? ["#e0a93c", "#d27a3a"] : ["#3f9b4f", "#56b866"], adet = m === "bahar" ? 3 : 6;
  for(var i = 0; i < adet; i++){ var a = i / adet * Math.PI * 2 + n.v * 3; x.fillStyle = renk[i % 2]; x.beginPath(); x.arc(p.x + Math.cos(a) * 8 + sal, p.y - 26 + Math.sin(a) * 4, m === "bahar" ? 3 : 6, 0, 7); x.fill(); }
  if(m === "olgun" || m === "hasat"){ x.fillStyle = m === "hasat" ? "#6b2d7a" : "#9ccf5a";
    [[-6, -16], [6, -15]].forEach(function(o){ for(var k = 0; k < 6; k++){ x.beginPath(); x.arc(p.x + o[0] + (k % 3 - 1) * 2.4, p.y + o[1] + Math.floor(k / 3) * 2.6 + (k > 4 ? 2 : 0), 1.9, 0, 7); x.fill(); } }); }
}

/* ---------- gece ışıkları ---------- */
function karanlik(){ var h = saat(); if(h >= 22 || h < 5) return .62; if(h >= 20) return (h - 20) / 2 * .62; if(h < 7) return (7 - h) / 2 * .62; return 0; }
function isikOrani(b){   // pencerelerin ne kadarı yanık
  var h = saat(); if(h >= 7 && h < 18.5) return 0;
  if(h >= 18.5 && h < 23.5) return .8; if(h >= 23.5 || h < 1) return .45; if(h < 5.5) return .12; return .35;
}
function isikEkle(x, y, r, renk){ if(AYNA) x = 2 * AYNA.sx - x; if(dunya && dunya.isik && karanlik() > 0) dunya.isik.push({ x:x, y:y, r:r, c:renk || "255,220,140" }); }
function evEtiket(x, b, t, ex, ly){
  if(!sahipler(b).length) return;
  var et = evAdi(b); x.font = "bold 11px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; var tw2 = x.measureText(et).width + 16;
  x.fillStyle = "rgba(20,26,60,.78)"; x.beginPath(); if(x.roundRect) x.roundRect(ex - tw2 / 2, ly - 9, tw2, 18, 9); else x.rect(ex - tw2 / 2, ly - 9, tw2, 18); x.fill(); x.fillStyle = "#ffe08a"; x.fillText(b.e + " " + et, ex, ly + .5);
  if(sahipler(b).some(function(o){ return o.icerde; })){ x.font = "15px system-ui"; x.fillText("💤", ex + tw2 / 2 + 6, ly - 8 + Math.sin(t * 2) * 2); }
}
function lambaCiz(x, n, t){
  var p = izo(n.x, n.y), k = karanlik();
  x.fillStyle = "#3d4450"; x.fillRect(p.x - 1.5, p.y - 40, 3, 40); x.fillRect(p.x - 1.5, p.y - 40, 9, 2.5);
  x.fillStyle = k > 0 ? "#fff2b8" : "#c9d3de"; x.beginPath(); x.ellipse(p.x + 7, p.y - 36, 4, 2.6, 0, 0, 7); x.fill();
  if(k > 0){ isikEkle(p.x + 7, p.y - 6, 62, "255,225,150"); x.fillStyle = "rgba(255,240,180," + (k * .9) + ")"; x.beginPath(); x.arc(p.x + 7, p.y - 36, 6, 0, 7); x.fill(); }
}
function villaCiz(x, b, t){
  var x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h;
  var hv = { tur:"ev", renk:b.renk, kat:2, x:x0, y:y0, w:2, h:2, arka:b.arka }, havuz = new Path2D();   // havuz: ön sol köşe
  karo(havuz, izo(x0 + .2, y0 + 2.15)); var hp = [izo(x0 + .15, y0 + 2.1), izo(x0 + 1.85, y0 + 2.1), izo(x0 + 1.85, y0 + 2.85), izo(x0 + .15, y0 + 2.85)];
  cokgen(x, hp, "#e8e1d3"); cokgen(x, [izo(x0 + .3, y0 + 2.2), izo(x0 + 1.7, y0 + 2.2), izo(x0 + 1.7, y0 + 2.75), izo(x0 + .3, y0 + 2.75)], "#5cc6e8");
  x.fillStyle = "rgba(255,255,255,.6)"; var hm = izo(x0 + 1, y0 + 2.48); x.fillRect(hm.x - 8 + Math.sin(t * 1.5) * 4, hm.y - 1, 16, 1.5);
  var sp = evSprite(hv), q = izo(x0 + 1, y0 + 1), icv = icGoster(x, b, t); if(icv) x.globalAlpha = .42; x.drawImage(sp, q.x - 75, q.y + TH / 2 - 150 + 16); x.globalAlpha = 1; if(icv) icUst(x, b, t);
  var pi = SP.pencere2; x.save(); x.translate(q.x - 75, q.y + TH / 2 - 150 + 16); pencereler(x, pi.cx, pi.by, 2, isikOrani(b) > .3); x.restore();
  var ag = izo(x0 + 2.5, y0 + .8); x.fillStyle = "#6b4a33"; x.fillRect(ag.x - 2, ag.y - 16, 4, 16); x.fillStyle = "#3f9b6b"; x.beginPath(); x.arc(ag.x, ag.y - 22, 11, 0, 7); x.fill(); x.fillStyle = "#e86a8a"; x.beginPath(); x.arc(ag.x - 4, ag.y - 24, 2, 0, 7); x.arc(ag.x + 5, ag.y - 20, 2, 0, 7); x.fill();
  x.strokeStyle = "#f4efe6"; x.lineWidth = 2;   // beyaz bahçe çiti (ön iki kenar)
  [[izo(x0, y1), izo(x1, y1)], [izo(x1, y1), izo(x1, y0)]].forEach(function(e){ var a = e[0], c = e[1]; x.beginPath(); x.moveTo(a.x, a.y - 9); x.lineTo(c.x, c.y - 9); x.moveTo(a.x, a.y - 4); x.lineTo(c.x, c.y - 4); x.stroke(); for(var i = 0; i <= 8; i++){ var u = i / 8; x.fillStyle = "#f4efe6"; x.fillRect(a.x + (c.x - a.x) * u - 1, a.y + (c.y - a.y) * u - 12, 2.5, 12); } });
  if(isikOrani(b) > 0) isikEkle(q.x, q.y - 20, 80, "255,205,120");
  if(isikOrani(b) > 0) isikEkle(izo(x0 + 1, y0 + 2.5).x, izo(x0 + 1, y0 + 2.5).y, 40, "120,220,255");
  evEtiket(x, b, t, q.x, q.y - 150);
}
/* ---------- spor alanları ---------- */
function elips(cx, cy, rx, ry, n){ var l = []; for(var i = 0; i < n; i++){ var a = i / n * Math.PI * 2; l.push(izo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry)); } return l; }
function sahaCiz(x, b, t){
  var x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h, cx = x0 + b.w / 2, cy = y0 + b.h / 2;
  if(b.tur === "lunapark" || b.tur === "kaykay" || b.tur === "caybahcesi" || b.tur === "hobi"){
    var zr = { lunapark:"#e8dcc2", kaykay:"#b9bcc2", caybahcesi:"#cfe6b8", hobi:"#8a6045" }[b.tur];
    cokgen(x, [izo(x0, y0), izo(x1, y0), izo(x1, y1), izo(x0, y1)], zr);
    if(b.tur === "kaykay"){ x.strokeStyle = "rgba(0,0,0,.12)"; x.lineWidth = 1; x.beginPath(); for(var i = 1; i < b.w; i++){ var a1 = izo(x0 + i, y0), a2 = izo(x0 + i, y1); x.moveTo(a1.x, a1.y); x.lineTo(a2.x, a2.y); } x.stroke(); var gr = izo(cx, cy); x.fillStyle = "rgba(230,60,140,.5)"; x.font = "bold 14px system-ui"; x.textAlign = "center"; x.fillText("SK8", gr.x, gr.y + 5); }
    if(b.tur === "lunapark"){ for(var j = 0; j < 8; j++){ var u = (j + .5) / 8; var lp = izo(x0 + u * b.w, y1 - .1); x.fillStyle = ["#e05a4f", "#ffd25a", "#4fa3e0", "#7fc86a"][j % 4]; x.beginPath(); x.arc(lp.x, lp.y - 2, 2.2, 0, 7); x.fill(); } }
    if(b.tur === "caybahcesi"){ x.strokeStyle = "#7a5233"; x.lineWidth = 1.5; [[izo(x0, y1), izo(x1, y1)], [izo(x1, y1), izo(x1, y0)]].forEach(function(e){ x.beginPath(); x.moveTo(e[0].x, e[0].y - 6); x.lineTo(e[1].x, e[1].y - 6); x.stroke(); }); }
    if(karanlik() > 0 && b.tur !== "hobi") isikEkle(izo(cx, cy).x, izo(cx, cy).y, 40 + b.w * 20, "255,230,170");
    return;
  }
  if(b.tur === "pist"){
    cokgen(x, [izo(x0, y0), izo(x1, y0), izo(x1, y1), izo(x0, y1)], "#6cc25b");
    cokgen(x, elips(cx, cy, b.w / 2 - .05, b.h / 2 - .05, 48), "#c8553d");
    x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 1.2;
    [.3, .55, .8].forEach(function(d){ var l = elips(cx, cy, b.w / 2 - .05 - d, b.h / 2 - .05 - d, 48); x.beginPath(); l.forEach(function(p, i){ if(i) x.lineTo(p.x, p.y); else x.moveTo(p.x, p.y); }); x.closePath(); x.stroke(); });
    cokgen(x, elips(cx, cy, b.w / 2 - 1.1, b.h / 2 - 1.1, 48), "#5fae4e");
    for(var s2 = 0; s2 < 4; s2++){ var a0 = izo(x0 + 1.4 + s2 * (b.w - 2.8) / 4, y0 + 1.2), a1 = izo(x0 + 1.4 + (s2 + .5) * (b.w - 2.8) / 4, y0 + 1.2), a2 = izo(x0 + 1.4 + (s2 + .5) * (b.w - 2.8) / 4, y1 - 1.2), a3 = izo(x0 + 1.4 + s2 * (b.w - 2.8) / 4, y1 - 1.2); cokgen(x, [a0, a1, a2, a3], "rgba(255,255,255,.07)"); }
    var st0 = izo(cx, y1 - 1.05), st1 = izo(cx, y1 - .05); x.strokeStyle = "#fff"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(st0.x, st0.y); x.lineTo(st1.x, st1.y); x.stroke();
    return;
  }
  var ic = .25, A = izo(x0 + ic, y0 + ic), B = izo(x1 - ic, y0 + ic), C = izo(x1 - ic, y1 - ic), D = izo(x0 + ic, y1 - ic);
  if(b.tur === "futbol"){
    cokgen(x, [izo(x0, y0), izo(x1, y0), izo(x1, y1), izo(x0, y1)], "#62b552");
    for(var i = 0; i < b.w * 2; i += 2) cokgen(x, [izo(x0 + i / 2, y0), izo(x0 + (i + 1) / 2, y0), izo(x0 + (i + 1) / 2, y1), izo(x0 + i / 2, y1)], "#6cc25b");
    x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(A.x, A.y); x.lineTo(B.x, B.y); x.lineTo(C.x, C.y); x.lineTo(D.x, D.y); x.closePath();
    var m0 = izo(cx, y0 + ic), m1 = izo(cx, y1 - ic); x.moveTo(m0.x, m0.y); x.lineTo(m1.x, m1.y); x.stroke();
    var ce = elips(cx, cy, .7, .7, 32); x.beginPath(); ce.forEach(function(p, i){ if(i) x.lineTo(p.x, p.y); else x.moveTo(p.x, p.y); }); x.closePath(); x.stroke();
    [[x0 + ic, 1], [x1 - ic, -1]].forEach(function(g){ var p0 = izo(g[0], cy - 1), p1 = izo(g[0] + g[1] * 1, cy - 1), p2 = izo(g[0] + g[1] * 1, cy + 1), p3 = izo(g[0], cy + 1); x.beginPath(); x.moveTo(p0.x, p0.y); x.lineTo(p1.x, p1.y); x.lineTo(p2.x, p2.y); x.lineTo(p3.x, p3.y); x.stroke(); });
  } else {
    cokgen(x, [izo(x0, y0), izo(x1, y0), izo(x1, y1), izo(x0, y1)], "#3f7fb8");
    cokgen(x, [A, B, C, D], "#d98b4a");
    x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 1.3; x.beginPath(); x.moveTo(A.x, A.y); x.lineTo(B.x, B.y); x.lineTo(C.x, C.y); x.lineTo(D.x, D.y); x.closePath();
    var n0 = izo(cx, y0 + ic), n1 = izo(cx, y1 - ic); x.moveTo(n0.x, n0.y); x.lineTo(n1.x, n1.y); x.stroke();
    [[x0 + ic, 1], [x1 - ic, -1]].forEach(function(g){ var l = []; for(var i = 0; i <= 16; i++){ var a = -Math.PI / 2 + i / 16 * Math.PI; l.push(izo(g[0] + g[1] * Math.cos(a) * .7, cy + Math.sin(a) * .6)); } x.beginPath(); l.forEach(function(p, i){ if(i) x.lineTo(p.x, p.y); else x.moveTo(p.x, p.y); }); x.stroke(); });
  }
  if(karanlik() > 0){ isikEkle(izo(cx, cy).x, izo(cx, cy).y, 30 + b.w * 22, "255,250,230"); }
}
function sporNesne(b, nesne){
  var cy = b.y + b.h / 2;
  if(b.tur === "lunapark"){ nesne.push({ tur:"dolap", x:b.x + 1.6, y:b.y + 1.6, b:b }); nesne.push({ tur:"atli", x:b.x + 3.6, y:b.y + 3.4, b:b }); [[b.x + .3, b.y + .3], [b.x + b.w - .2, b.y + b.h - .2]].forEach(function(p){ nesne.push({ tur:"lamba", x:p[0], y:p[1] }); }); return; }
  if(b.tur === "kaykay"){ nesne.push({ tur:"rampa", x:b.x + .6, y:b.y + b.h / 2, b:b, yon:1 }); nesne.push({ tur:"rampa", x:b.x + b.w - .6, y:b.y + b.h / 2, b:b, yon:-1 }); return; }
  if(b.tur === "caybahcesi"){ for(var my = 0; my < b.h; my++) for(var mx = 0; mx < b.w; mx++) if((mx + my) % 2 === 0) nesne.push({ tur:"masa", x:b.x + mx + .5, y:b.y + my + .5, b:b, c:(mx + my * 3) % 4 }); return; }
  if(b.tur === "hobi"){ for(var hy = 0; hy < b.h; hy++) for(var hx = 0; hx < b.w; hx += 2) nesne.push({ tur:"bostan", x:b.x + hx + 1, y:b.y + hy + .5, b:b, c:(hx + hy) % 4 }); return; }
  if(b.tur === "futbol"){ nesne.push({ tur:"kale", x:b.x + .3, y:cy + .02, b:b, yon:1 }); nesne.push({ tur:"kale", x:b.x + b.w - .3, y:cy + .02, b:b, yon:-1 }); }
  if(b.tur === "basket"){ nesne.push({ tur:"pota", x:b.x + .12, y:cy + .02, b:b, yon:1 }); nesne.push({ tur:"pota", x:b.x + b.w - .12, y:cy + .02, b:b, yon:-1 }); }
  if(b.tur === "futbol" || b.tur === "pist"){ [[b.x - .2, b.y - .2], [b.x + b.w + .1, b.y - .2], [b.x - .2, b.y + b.h + .1], [b.x + b.w + .1, b.y + b.h + .1]].forEach(function(p){ nesne.push({ tur:"lamba", x:p[0], y:p[1], buyuk:1 }); }); }
}
function sporDikCiz(x, n, t){
  if(n.tur === "kale"){ var a = izo(n.x, n.y - 1), c = izo(n.x, n.y + 1), H = 18; x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 1; for(var i = 1; i < 6; i++){ var u = i / 6; x.beginPath(); x.moveTo(a.x + (c.x - a.x) * u, a.y + (c.y - a.y) * u); x.lineTo(a.x + (c.x - a.x) * u, a.y + (c.y - a.y) * u - H); x.stroke(); }
    x.strokeStyle = "#ffffff"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(a.x, a.y - H); x.lineTo(c.x, c.y - H); x.lineTo(c.x, c.y); x.stroke(); return; }
  var p = izo(n.x, n.y); x.fillStyle = "#8a929e"; x.fillRect(p.x - 1.5, p.y - 34, 3, 34);
  var d = n.yon * 6; cokgen(x, [{ x:p.x - 7, y:p.y - 44 }, { x:p.x + 7, y:p.y - 44 + 7 }, { x:p.x + 7, y:p.y - 30 + 7 }, { x:p.x - 7, y:p.y - 30 }], "#f4f6f8");
  x.strokeStyle = "#e05a2a"; x.lineWidth = 1.8; x.beginPath(); x.ellipse(p.x + d, p.y - 33 + n.yon * 3, 4.5, 2, 0, 0, 7); x.stroke();
}

function parkDikCiz(x, n, t){
  var p = izo(n.x, n.y);
  if(n.tur === "dolap"){   // dönme dolap
    var cx = p.x, cy = p.y - 58, R = 40, a0 = t * .35;
    x.strokeStyle = "#8f98a6"; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 22, p.y); x.lineTo(cx, cy); x.lineTo(cx + 22, p.y); x.stroke();
    x.strokeStyle = "#e05a4f"; x.lineWidth = 2.5; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); x.lineWidth = 1;
    for(var i = 0; i < 10; i++){ var a = a0 + i / 10 * Math.PI * 2, ex = cx + Math.cos(a) * R, ey = cy + Math.sin(a) * R; x.strokeStyle = "rgba(255,255,255,.6)"; x.beginPath(); x.moveTo(cx, cy); x.lineTo(ex, ey); x.stroke();
      x.fillStyle = ["#ffd25a", "#4fa3e0", "#7fc86a", "#ff8fb0", "#b39bff"][i % 5]; x.beginPath(); if(x.roundRect) x.roundRect(ex - 5, ey, 10, 8, 2); else x.rect(ex - 5, ey, 10, 8); x.fill(); if(karanlik() > 0) isikEkle(ex, ey, 18, "255,220,150"); }
    x.fillStyle = "#ffd25a"; x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill(); return; }
  if(n.tur === "atli"){   // atlıkarınca
    var dn = t * 1.2; x.fillStyle = "#c9a227"; x.beginPath(); x.ellipse(p.x, p.y, 24, 11, 0, 0, 7); x.fill();
    for(var k = 0; k < 6; k++){ var ak = dn + k / 6 * Math.PI * 2, hx = p.x + Math.cos(ak) * 18, hy = p.y + Math.sin(ak) * 8 - 6 - Math.abs(Math.sin(t * 3 + k)) * 4; x.fillStyle = "#fff"; x.fillRect(hx - 1, hy - 12, 2, 18); x.fillStyle = ["#ff8fb0", "#7fd4ff", "#ffd25a"][k % 3]; x.beginPath(); x.ellipse(hx, hy, 5, 3, 0, 0, 7); x.fill(); }
    x.fillStyle = "#e05a4f"; x.beginPath(); x.moveTo(p.x - 28, p.y - 30); x.lineTo(p.x, p.y - 50); x.lineTo(p.x + 28, p.y - 30); x.closePath(); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.moveTo(p.x - 10, p.y - 37); x.lineTo(p.x, p.y - 50); x.lineTo(p.x + 10, p.y - 37); x.closePath(); x.fill();
    x.fillStyle = "#c9a227"; x.fillRect(p.x - 1.5, p.y - 32, 3, 32); if(karanlik() > 0) isikEkle(p.x, p.y - 20, 50, "255,200,120"); return; }
  if(n.tur === "rampa"){ var a = izo(n.x, n.y - .9), c = izo(n.x, n.y + .9); x.fillStyle = "#9aa0a8"; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(c.x, c.y); x.lineTo(c.x + n.yon * 14, c.y - 16); x.lineTo(a.x + n.yon * 14, a.y - 16); x.closePath(); x.fill(); x.strokeStyle = "#5b6370"; x.lineWidth = 2; x.beginPath(); x.moveTo(a.x + n.yon * 14, a.y - 16); x.lineTo(c.x + n.yon * 14, c.y - 16); x.stroke(); return; }
  if(n.tur === "masa"){ x.fillStyle = "#a0714a"; x.beginPath(); x.ellipse(p.x, p.y - 8, 8, 4, 0, 0, 7); x.fill(); x.fillRect(p.x - 1, p.y - 8, 2, 8); x.fillStyle = "#fff"; x.fillRect(p.x - 2, p.y - 13, 3, 4); x.fillStyle = "#c0392b"; x.fillRect(p.x - 2, p.y - 11, 3, 1.5);
    x.fillStyle = "#e9e3d6"; x.fillRect(p.x - .7, p.y - 30, 1.4, 22); x.fillStyle = ["#e05a4f", "#2f9e5b", "#4fa3e0", "#ffd25a"][n.c]; x.beginPath(); x.ellipse(p.x, p.y - 30, 14, 6, 0, Math.PI, 0); x.fill(); return; }
  if(n.tur === "bostan"){ var renk = ["#e05a4f", "#ffb02e", "#7fc86a", "#b39bff"][n.c]; for(var j = 0; j < 4; j++){ var bp = izo(n.x - .7 + j * .45, n.y); x.fillStyle = "#3f9b4f"; x.beginPath(); x.arc(bp.x, bp.y - 5, 4, 0, 7); x.fill(); x.fillStyle = renk; x.beginPath(); x.arc(bp.x + 1, bp.y - 4, 2, 0, 7); x.fill(); } }
}
function durakCiz(x, b, t){
  if(b.tur === "otobus"){
    var p = izo(b.x + .5, b.y + .5); x.fillStyle = "#5b6370"; x.fillRect(p.x - 14, p.y - 26, 2, 26); x.fillRect(p.x + 12, p.y - 26, 2, 26);
    x.fillStyle = "rgba(160,210,240,.55)"; x.fillRect(p.x - 14, p.y - 26, 28, 20); x.fillStyle = "#2f6db5"; x.fillRect(p.x - 16, p.y - 29, 32, 4); x.fillStyle = "#a0714a"; x.fillRect(p.x - 11, p.y - 10, 22, 3);
    x.fillStyle = "#2f6db5"; x.fillRect(p.x + 18, p.y - 36, 2, 36); x.beginPath(); x.arc(p.x + 19, p.y - 38, 6, 0, 7); x.fill(); x.fillStyle = "#fff"; x.font = "8px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("🚌", p.x + 19, p.y - 38);
    var dongu = (Date.now() / 1000) % 120; if(dongu < 18){   // otobüs gelir, bekler, gider
      var gx = dongu < 4 ? (4 - dongu) * 2.2 : dongu > 14 ? -(dongu - 14) * 2.2 : 0, bp = izo(b.x + 1.3 + gx, b.y + .6);
      x.save(); x.translate(bp.x, bp.y); x.fillStyle = "#2f6db5"; x.beginPath(); x.moveTo(-34, -6); x.lineTo(30, 26); x.lineTo(30, 6); x.lineTo(-34, -26); x.closePath(); x.fill(); x.fillStyle = "#1f4f8a"; x.beginPath(); x.moveTo(30, 26); x.lineTo(42, 20); x.lineTo(42, 0); x.lineTo(30, 6); x.closePath(); x.fill();
      x.fillStyle = "#9fd0ee"; for(var w = 0; w < 5; w++){ x.beginPath(); x.moveTo(-28 + w * 11, -21 + w * 5.5); x.lineTo(-20 + w * 11, -17 + w * 5.5); x.lineTo(-20 + w * 11, -10 + w * 5.5); x.lineTo(-28 + w * 11, -14 + w * 5.5); x.closePath(); x.fill(); }
      x.fillStyle = "#222"; x.beginPath(); x.ellipse(-20, -4, 4, 3, 0, 0, 7); x.ellipse(18, 15, 4, 3, 0, 0, 7); x.fill(); x.restore(); }
    return; }
  var a = izo(b.x, b.y), c2 = izo(b.x + 2, b.y + 1), m = izo(b.x + 1, b.y + .5);   // metro girişi
  cokgen(x, [izo(b.x + .2, b.y + .2), izo(b.x + 1.8, b.y + .2), izo(b.x + 1.8, b.y + .8), izo(b.x + .2, b.y + .8)], "#3a3f48");
  for(var s1 = 0; s1 < 4; s1++){ var s0 = izo(b.x + .3 + s1 * .1, b.y + .3), s2 = izo(b.x + 1.7 - s1 * .1, b.y + .3); x.strokeStyle = "rgba(255,255,255,.25)"; x.beginPath(); x.moveTo(s0.x, s0.y + 4 + s1 * 3); x.lineTo(s2.x, s2.y + 4 + s1 * 3); x.stroke(); }
  x.fillStyle = "#5b6370"; [izo(b.x + .2, b.y + .8), izo(b.x + 1.8, b.y + .8)].forEach(function(q){ x.fillRect(q.x - 1, q.y - 14, 2, 14); });
  var sp = izo(b.x + 1.9, b.y + .1); x.fillStyle = "#5b6370"; x.fillRect(sp.x - 1.5, sp.y - 34, 3, 34); x.fillStyle = "#e03a3a"; x.beginPath(); if(x.roundRect) x.roundRect(sp.x - 9, sp.y - 46, 18, 16, 3); else x.rect(sp.x - 9, sp.y - 46, 18, 16); x.fill(); x.fillStyle = "#fff"; x.font = "bold 12px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("M", sp.x, sp.y - 37.5);
  if(karanlik() > 0) isikEkle(sp.x, sp.y - 30, 30, "255,120,120");
}
function kampusCiz(x, b, t){
  var x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h;
  cokgen(x, [izo(x0, y0), izo(x1, y0), izo(x1, y1), izo(x0, y1)], "#6cc25b");
  var yolR = "#e3cc96"; cokgen(x, [izo(x0 + 3.2, y0), izo(x0 + 3.8, y0), izo(x0 + 3.8, y1), izo(x0 + 3.2, y1)], yolR); cokgen(x, [izo(x0, y0 + 3.2), izo(x1, y0 + 3.2), izo(x1, y0 + 3.8), izo(x0, y0 + 3.8)], yolR);
  var fp = izo(x0 + 3.5, y0 + 3.5); x.fillStyle = "#cfe6f5"; x.beginPath(); x.ellipse(fp.x, fp.y, 14, 7, 0, 0, 7); x.fill(); x.fillStyle = "rgba(255,255,255,.8)"; x.fillRect(fp.x - 1, fp.y - 10 - Math.abs(Math.sin(t * 4)) * 3, 2, 10);
  var bin = [[x0 + .3, y0 + .3, x0 + 3, y0 + 2.8, 54, "#efe6d2", "#ddd1b8", "#c9bb9c"], [x0 + 4, y0 + .3, x0 + 6.7, y0 + 2.8, 46, "#e09a73", "#c9805a", "#b06a48"], [x0 + .3, y0 + 4, x0 + 3, y0 + 5.7, 40, "#dfeaf2", "#c6d6e2", "#a8bccc"]];
  var ic = icGoster(x, b, t); if(ic) x.globalAlpha = .45;
  bin.forEach(function(q){ kutu(x, q[0], q[1], q[2], q[3], 0, q[4], q[7], q[5], q[6]); var D = izo(q[0], q[3]), C = izo(q[2], q[3]); var pen = isikOrani(b) > 0 ? "#ffd97a" : "#9fd0ee";
    for(var k = 0; k < 2; k++) for(var i = 0; i < 6; i++){ var u0 = (i + .2) / 6, u1 = (i + .7) / 6, p0 = { x:D.x + (C.x - D.x) * u0, y:D.y + (C.y - D.y) * u0 }, p1 = { x:D.x + (C.x - D.x) * u1, y:D.y + (C.y - D.y) * u1 }; cokgen(x, [yukari(p0, 10 + k * 20), yukari(p1, 10 + k * 20), yukari(p1, 20 + k * 20), yukari(p0, 20 + k * 20)], pen); } });
  x.globalAlpha = 1; if(ic) icUst(x, b, t);
  var kt = izo(x0 + 6, y0 + 4.6); kutu(x, x0 + 5.6, y0 + 4.2, x0 + 6.3, y0 + 4.9, 0, 80, "#c9bb9c", "#efe6d2", "#ddd1b8"); var sa = yukari(kt, 66); x.fillStyle = "#fff"; x.beginPath(); x.arc(sa.x - 6, sa.y, 7, 0, 7); x.fill(); x.strokeStyle = "#333"; x.lineWidth = 1.2; var h = new Date(); x.beginPath(); x.moveTo(sa.x - 6, sa.y); x.lineTo(sa.x - 6 + Math.sin(h.getHours() / 12 * Math.PI * 2) * 4, sa.y - Math.cos(h.getHours() / 12 * Math.PI * 2) * 4); x.moveTo(sa.x - 6, sa.y); x.lineTo(sa.x - 6 + Math.sin(h.getMinutes() / 60 * Math.PI * 2) * 6, sa.y - Math.cos(h.getMinutes() / 60 * Math.PI * 2) * 6); x.stroke();
  cokgen(x, [yukari(izo(x0 + 5.5, y0 + 4.1), 80), yukari(izo(x0 + 6.4, y0 + 5), 80), { x:kt.x, y:kt.y - 104 }], "#3c4a6b");
  var tb = izo(x0 + 1.6, y0 + 2.9); x.font = "bold 10px system-ui"; x.fillStyle = "#3c4a6b"; x.textAlign = "center"; x.fillText("🏛️ KAMPÜS", tb.x, tb.y - 60);
  if(isikOrani(b) > 0) isikEkle(izo(x0 + 3.5, y0 + 3).x, izo(x0 + 3.5, y0 + 3).y, 120, "255,210,120");
}
function kopruCiz(x, tx, ty, z){
  var A = izo(tx, ty), B = izo(tx + 1, ty), C = izo(tx + 1, ty + 1), D = izo(tx, ty + 1);
  x.strokeStyle = "rgba(60,35,20,.45)"; x.lineWidth = 1.2; x.beginPath(); for(var i = 1; i < 5; i++){ var u = i / 5; x.moveTo(A.x + (D.x - A.x) * u, A.y + (D.y - A.y) * u); x.lineTo(B.x + (C.x - B.x) * u, B.y + (C.y - B.y) * u); } x.stroke();
  function ray(p, q){ x.strokeStyle = "#6b4a33"; x.lineWidth = 2; x.beginPath(); x.moveTo(p.x, p.y - 10); x.lineTo(q.x, q.y - 10); x.stroke(); x.fillStyle = "#6b4a33"; x.fillRect(p.x - 1.5, p.y - 11, 3, 11); x.fillRect(q.x - 1.5, q.y - 11, 3, 11); }
  var ust = z[ty - 1] && z[ty - 1][tx], alt = z[ty + 1] && z[ty + 1][tx], sol = z[ty][tx - 1], sag = z[ty][tx + 1];
  function acik(k){ return !k || k.t === "su" || k.t === "bos"; }
  if(acik(ust) && acik(alt) && !(acik(sol) && acik(sag))){ ray(A, B); ray(D, C); }
  else if(acik(sol) && acik(sag)){ ray(A, D); ray(B, C); }
  if(z[ty + 1] && z[ty + 1][tx] && z[ty + 1][tx].t === "bos"){ x.fillStyle = "#7a5233"; cokgen(x, [D, C, { x:C.x, y:C.y + 14 }, { x:D.x, y:D.y + 14 }], "#7a5233"); }
}
function semsiyeCiz(x, n, t){
  var p = izo(n.x, n.y), renk = ["#e05a4f", "#ffd25a", "#4fa3e0", "#ff8fb0"][n.c];
  x.fillStyle = ["#ffffff", "#ffe08a", "#7fd4ff", "#ffc2d1"][n.c]; x.save(); x.translate(p.x + 6, p.y + 4); x.transform(1, .5, 0, 1, 0, 0); x.fillRect(-6, -3, 12, 6); x.restore();
  x.fillStyle = "#e9e3d6"; x.fillRect(p.x - .8, p.y - 24, 1.6, 24);
  x.fillStyle = renk; x.beginPath(); x.ellipse(p.x, p.y - 24, 13, 6, 0, Math.PI, 0); x.fill(); x.fillStyle = "rgba(255,255,255,.6)"; x.beginPath(); x.moveTo(p.x, p.y - 30); x.lineTo(p.x - 5, p.y - 24); x.lineTo(p.x + 5, p.y - 24); x.closePath(); x.fill();
}

/* ---------- kamu binaları ---------- */
var KAMU = {
  market:{ sol:"#f7f5ef", sag:"#e4e1d8", ust:"#d6d3ca", H:46, yazi:"MARKET", yr:"#ffffff", bant:"#2f9e5b" },
  gym:{ sol:"#3b4252", sag:"#2e3440", ust:"#4c566a", H:50, yazi:"GYM 🏋️", yr:"#ffd666", bant:"#1f232b" },
  banka:{ sol:"#e3e6e8", sag:"#cfd3d6", ust:"#b9bec2", H:56, yazi:"BANKA", yr:"#1e3a5f", bant:"#c9a227" },
  lise:{ sol:"#e09a73", sag:"#c9805a", ust:"#b06a48", H:58, yazi:"LİSE", yr:"#ffffff", bant:"#8f3d2b" },
  hastane:{ sol:"#f6f8fa", sag:"#e1e6eb", ust:"#cfd6dd", H:84, yazi:"HASTANE", yr:"#e03a3a", bant:"#ffffff" },
  universite:{ sol:"#efe6d2", sag:"#ddd1b8", ust:"#c9bb9c", H:66, yazi:"ÜNİVERSİTE", yr:"#3c4a6b", bant:"#efe6d2" },
  donerci:{ sol:"#f4e3c3", sag:"#e2cfa8", ust:"#c9b48f", H:46, yazi:"DÖNER", yr:"#fff", bant:"#c0392b", tente:["#c0392b", "#fff"], ozel:"doner" },
  kebapci:{ sol:"#f0dcc0", sag:"#dcc5a3", ust:"#c4ad8b", H:46, yazi:"KEBAP", yr:"#ffe08a", bant:"#6b2d1f", tente:["#6b2d1f", "#e3b877"], ozel:"izgara" },
  pizzaci:{ sol:"#fbf3e6", sag:"#e9dcc5", ust:"#d6c7ad", H:46, yazi:"PİZZA", yr:"#fff", bant:"#2f9e5b", tente:["#e05a4f", "#fff"], ozel:"firin" },
  waffle:{ sol:"#fde3ea", sag:"#f3cbd6", ust:"#e5b3c0", H:46, yazi:"WAFFLE", yr:"#7a3a20", bant:"#ffd6a5", tente:["#ff8fb0", "#fff"] },
  susici:{ sol:"#3b2a24", sag:"#2c1f1a", ust:"#4a352d", H:48, yazi:"SUSHI 🍣", yr:"#ffe08a", bant:"#8f2a22", ozel:"fener" },
  corbaci:{ sol:"#f2e6cf", sag:"#ddcfb3", ust:"#c7b996", H:46, yazi:"🌙 ÇORBA", yr:"#fff", bant:"#1f3a5f", tente:["#1f3a5f", "#ffd25a"] },
  manav:{ sol:"#f7f5ef", sag:"#e4e1d8", ust:"#d6d3ca", H:42, yazi:"MANAV", yr:"#fff", bant:"#4f9b55", tente:["#4f9b55", "#fff"], ozel:"kasa" },
  cicekci:{ sol:"#fff5f8", sag:"#f0dde3", ust:"#e2c9d1", H:42, yazi:"ÇİÇEKÇİ", yr:"#fff", bant:"#d86a92", tente:["#d86a92", "#fff"], ozel:"cicek" },
  petshop:{ sol:"#e8f4ff", sag:"#d2e4f2", ust:"#bcd2e3", H:44, yazi:"PET SHOP 🐾", yr:"#fff", bant:"#2f7fd0" },
  kuafor:{ sol:"#fde9f3", sag:"#f1d3e2", ust:"#e2bcd0", H:44, yazi:"KUAFÖR", yr:"#fff", bant:"#b04a8a" },
  berber:{ sol:"#f2f2f2", sag:"#dedede", ust:"#c9c9c9", H:44, yazi:"BERBER", yr:"#fff", bant:"#2f3a5a", ozel:"direk" },
  karakol:{ sol:"#e6ecf3", sag:"#cfd8e3", ust:"#b8c3d1", H:52, yazi:"POLİS", yr:"#fff", bant:"#1f4f8a", ozel:"siren" },
  kutuphane:{ sol:"#efe6d2", sag:"#ddd1b8", ust:"#c9bb9c", H:60, yazi:"KÜTÜPHANE", yr:"#3c4a6b", bant:"#efe6d2", sutun:5 },
  avm:{ sol:"#dfe8ef", sag:"#c9d6e1", ust:"#b2c1ce", H:70, yazi:"AVM", yr:"#fff", bant:"#e05a4f", cam:true },
  apartman:{ sol:"#ecd8c6", sag:"#d8c0ab", ust:"#c2aa95", H:106, yazi:"", yr:"#fff", bant:"#b9a08a", balkon:true }
};
function kamuCiz(x, b, t, hayalet){
  var st = KAMU[b.tur]; if(!st) return;
  if(!hayalet && icGoster(x, b, t)){ x.save(); x.globalAlpha = .4; kamuCiz(x, b, t, true); x.restore(); icUst(x, b, t); var et = evMi(b) ? null : null; if(b.tur === "apartman") evEtiket(x, b, t, izo(b.x + 1, b.y + 1).x, izo(b.x + 1, b.y + 1).y - st.H - 30); return; }
  var x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h, H = st.H, A = izo(x0, y0), B = izo(x1, y0), C = izo(x1, y1), D = izo(x0, y1);
  cokgen(x, [D, C, yukari(C, H), yukari(D, H)], st.sol);
  cokgen(x, [B, C, yukari(C, H), yukari(B, H)], st.sag);
  cokgen(x, [yukari(A, H), yukari(B, H), yukari(C, H), yukari(D, H)], st.ust);
  var katSay = Math.max(1, Math.floor((H - 18) / 22)), oran = isikOrani(b);
  function pen(i, k){ return hash(b.x * 13 + i, b.y * 13 + k, 9) < oran ? "#ffd97a" : "#9fd0ee"; }
  for(var k = 0; k < katSay; k++) for(var i = 0; i < b.w * 2; i++){ var u0 = (i + .25) / (b.w * 2), u1 = (i + .75) / (b.w * 2), p0 = { x:D.x + (C.x - D.x) * u0, y:D.y + (C.y - D.y) * u0 }, p1 = { x:D.x + (C.x - D.x) * u1, y:D.y + (C.y - D.y) * u1 };
    if(k === 0 && Math.abs((i + .5) / (b.w * 2) - .5) < .2) continue; cokgen(x, [yukari(p0, 12 + k * 22), yukari(p1, 12 + k * 22), yukari(p1, 24 + k * 22), yukari(p0, 24 + k * 22)], pen(i, k));
    if(st.balkon && k > 0){ cokgen(x, [yukari(p0, 10 + k * 22), yukari(p1, 10 + k * 22), { x:p1.x - 6, y:p1.y - 10 - k * 22 + 4 }, { x:p0.x - 6, y:p0.y - 10 - k * 22 + 4 }], "#a8927e"); x.strokeStyle = "#6b5d52"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(p0.x - 6, p0.y - 10 - k * 22 + 4 - 7); x.lineTo(p1.x - 6, p1.y - 10 - k * 22 + 4 - 7); x.stroke(); } }
  for(var k2 = 0; k2 < katSay; k2++) for(var j = 0; j < b.h * 2; j++){ var v0 = (j + .25) / (b.h * 2), v1 = (j + .75) / (b.h * 2), q0 = { x:B.x + (C.x - B.x) * v0, y:B.y + (C.y - B.y) * v0 }, q1 = { x:B.x + (C.x - B.x) * v1, y:B.y + (C.y - B.y) * v1 };
    cokgen(x, [yukari(q0, 12 + k2 * 22), yukari(q1, 12 + k2 * 22), yukari(q1, 24 + k2 * 22), yukari(q0, 24 + k2 * 22)], pen(20 + j, k2)); }
  if(oran > 0) isikEkle(izo(x0 + b.w / 2, y0 + b.h / 2).x, izo(x0 + b.w / 2, y0 + b.h / 2).y - 10, 50 + b.w * 22, "255,210,120");
  var m0 = { x:D.x + (C.x - D.x) * .4, y:D.y + (C.y - D.y) * .4 }, m1 = { x:D.x + (C.x - D.x) * .6, y:D.y + (C.y - D.y) * .6 };
  var arka = b.arka;
  if(!arka) cokgen(x, [m0, m1, yukari(m1, 20), yukari(m0, 20)], b.tur === "hastane" ? "#7fc8e8" : "#6b4a33");   // kapı
  if(arka){ cokgen(x, [yukari(C, H - 4), yukari(B, H - 4), yukari(B, H + 12), yukari(C, H + 12)], st.bant); if(st.yazi) duvarYazi(x, C, B, H + 4, st.yazi, st.yr, b.tur === "universite" ? 10 : 12); }   // arkadan: tabela yan yüzde
  else { cokgen(x, [yukari(D, H - 4), yukari(C, H - 4), yukari(C, H + 12), yukari(D, H + 12)], st.bant);
  if(st.yazi) duvarYazi(x, D, C, H + 4, st.yazi, st.yr, b.tur === "universite" ? 10 : 12); }
  if(b.tur === "apartman"){ var su = yukari(izo(x0 + .5, y0 + .5), H + 12); x.fillStyle = "#9aa3ae"; x.fillRect(su.x - 7, su.y - 14, 14, 14); x.fillStyle = "#b8c0ca"; x.beginPath(); x.ellipse(su.x, su.y - 14, 7, 3, 0, 0, 7); x.fill(); if(!hayalet) evEtiket(x, b, t, izo(x0 + 1, y0 + 1).x, izo(x0 + 1, y0 + 1).y - H - 30); }
  if(b.tur === "hastane" && karanlik() > 0) isikEkle(yukari(izo(x0 + b.w / 2, y0 + b.h / 2), H).x, yukari(izo(x0 + b.w / 2, y0 + b.h / 2), H).y - 12, 40, "255,80,80");
  if(b.tur === "gym" && karanlik() > 0){ var gl = yukari({ x:(D.x + C.x) / 2, y:(D.y + C.y) / 2 }, H + 20); isikEkle(gl.x, gl.y, 45, "255,214,102"); }
  if(b.tur === "hastane"){ var hc = yukari(izo(x0 + b.w / 2, y0 + b.h / 2), H); x.fillStyle = "#e03a3a"; x.fillRect(hc.x - 4, hc.y - 22, 8, 22); x.fillRect(hc.x - 11, hc.y - 15, 22, 8); }
  if(b.tur === "lise"){ var fp = yukari(izo(x0 + .4, y0 + .4), H); x.fillStyle = "#888"; x.fillRect(fp.x - 1, fp.y - 40, 2, 40); var dal = Math.sin(t * 3) * 2; x.fillStyle = "#e30a17"; x.beginPath(); x.moveTo(fp.x + 1, fp.y - 40); x.lineTo(fp.x + 24, fp.y - 38 + dal); x.lineTo(fp.x + 24, fp.y - 26 + dal); x.lineTo(fp.x + 1, fp.y - 28); x.closePath(); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(fp.x + 10, fp.y - 33 + dal / 2, 3.2, 0, 7); x.fill(); x.fillStyle = "#e30a17"; x.beginPath(); x.arc(fp.x + 11, fp.y - 33 + dal / 2, 2.5, 0, 7); x.fill(); }
  if(!arka && st.cam){ for(var g = 0; g < b.w * 3; g++){ var gu = (g + .1) / (b.w * 3), gv = (g + .9) / (b.w * 3), g0 = { x:D.x + (C.x - D.x) * gu, y:D.y + (C.y - D.y) * gu }, g1 = { x:D.x + (C.x - D.x) * gv, y:D.y + (C.y - D.y) * gv }; cokgen(x, [yukari(g0, 4), yukari(g1, 4), yukari(g1, H - 10), yukari(g0, H - 10)], "rgba(140,200,235,.55)"); } }
  if(!arka && st.tente){ for(var ta = 0; ta < 6; ta++){ var tp0 = { x:D.x + (C.x - D.x) * ta / 6, y:D.y + (C.y - D.y) * ta / 6 }, tp1 = { x:D.x + (C.x - D.x) * (ta + 1) / 6, y:D.y + (C.y - D.y) * (ta + 1) / 6 }; cokgen(x, [yukari(tp0, 30), yukari(tp1, 30), { x:tp1.x - 4, y:tp1.y - 21 }, { x:tp0.x - 4, y:tp0.y - 21 }], st.tente[ta % 2]); } }
  if(!arka && st.sutun){ x.fillStyle = "#fbf7ee"; for(var su2 = 0; su2 < st.sutun; su2++){ var sv = (su2 + .5) / st.sutun, sp2 = { x:D.x + (C.x - D.x) * sv, y:D.y + (C.y - D.y) * sv }; x.fillRect(sp2.x - 2.5, sp2.y - H + 6, 5, H - 6); } }
  if(!arka && st.ozel === "doner"){ var dp = { x:D.x + (C.x - D.x) * .22, y:D.y + (C.y - D.y) * .22 - 10 }; x.fillStyle = "#8a4b2a"; x.beginPath(); x.moveTo(dp.x - 4, dp.y); x.lineTo(dp.x + 4, dp.y); x.lineTo(dp.x + 6, dp.y - 18); x.lineTo(dp.x - 6, dp.y - 18); x.closePath(); x.fill(); x.strokeStyle = "#b8683c"; x.lineWidth = 1.5; for(var dl = 0; dl < 5; dl++){ var yy2 = dp.y - 3 - dl * 3.5; var off = ((t * 8 + dl * 3) % 8) - 4; x.beginPath(); x.moveTo(dp.x - 4 + off * .5, yy2); x.lineTo(dp.x + off * .5, yy2 - 2); x.stroke(); } x.fillStyle = "#aaa"; x.fillRect(dp.x - .5, dp.y - 22, 1, 24); }
  if(!arka && st.ozel === "izgara" || st.ozel === "firin"){ var ip = { x:D.x + (C.x - D.x) * .78, y:D.y + (C.y - D.y) * .78 - 8 }; x.fillStyle = st.ozel === "firin" ? "#b5523b" : "#333"; x.beginPath(); x.arc(ip.x, ip.y - 6, 7, Math.PI, 0); x.fill(); x.fillStyle = "#ff9a3c"; x.beginPath(); x.arc(ip.x, ip.y - 5, 3.5 + Math.sin(t * 9) * .8, 0, 7); x.fill(); if(karanlik() > 0) isikEkle(ip.x, ip.y, 30, "255,140,60"); }
  if(!arka && st.ozel === "fener"){ [.25, .75].forEach(function(u){ var fp2 = yukari({ x:D.x + (C.x - D.x) * u, y:D.y + (C.y - D.y) * u }, H - 14); x.fillStyle = "#e0402f"; x.beginPath(); x.ellipse(fp2.x, fp2.y + Math.sin(t * 2 + u * 5), 4, 5.5, 0, 0, 7); x.fill(); x.fillStyle = "#222"; x.fillRect(fp2.x - 2, fp2.y - 7, 4, 2); if(karanlik() > 0) isikEkle(fp2.x, fp2.y, 24, "255,90,60"); }); }
  if(!arka && st.ozel === "kasa" || st.ozel === "cicek"){ [.18, .42, .82].forEach(function(u, i){ var kp = izo(x0 + b.w * u, y1 + .25); x.fillStyle = "#a0714a"; x.fillRect(kp.x - 7, kp.y - 8, 14, 8); var renkl = st.ozel === "kasa" ? ["#e05a4f", "#ffb02e", "#7fc86a"] : ["#ff8fb0", "#ffd25a", "#b39bff"]; for(var q = 0; q < 4; q++){ x.fillStyle = renkl[(i + q) % 3]; x.beginPath(); x.arc(kp.x - 4.5 + q * 3, kp.y - 9 - (st.ozel === "cicek" ? (q % 2) * 3 : 0), 2.4, 0, 7); x.fill(); } if(st.ozel === "cicek"){ x.strokeStyle = "#3f9b4f"; x.lineWidth = 1; x.beginPath(); for(var q2 = 0; q2 < 4; q2++){ x.moveTo(kp.x - 4.5 + q2 * 3, kp.y - 8); x.lineTo(kp.x - 4.5 + q2 * 3, kp.y - 4); } x.stroke(); } }); }
  if(!arka && st.ozel === "direk"){ var bp = { x:D.x + (C.x - D.x) * .85, y:D.y + (C.y - D.y) * .85 }; x.save(); x.beginPath(); x.rect(bp.x - 3, bp.y - 30, 6, 22); x.clip(); x.fillStyle = "#fff"; x.fillRect(bp.x - 3, bp.y - 30, 6, 22); x.strokeStyle = "#e03a3a"; x.lineWidth = 2; for(var d2 = -4; d2 < 8; d2++){ var oy2 = bp.y - 30 + d2 * 5 + (t * 10 % 5); x.beginPath(); x.moveTo(bp.x - 3, oy2); x.lineTo(bp.x + 3, oy2 - 4); x.stroke(); } x.strokeStyle = "#2f6db5"; for(var d3 = -4; d3 < 8; d3++){ var oy3 = bp.y - 27.5 + d3 * 5 + (t * 10 % 5); x.beginPath(); x.moveTo(bp.x - 3, oy3); x.lineTo(bp.x + 3, oy3 - 4); x.stroke(); } x.restore(); x.fillStyle = "#c9a227"; x.fillRect(bp.x - 4, bp.y - 32, 8, 2.5); x.fillRect(bp.x - 4, bp.y - 9, 8, 2.5); }
  if(st.ozel === "siren"){ var sr = yukari(izo(x0 + b.w / 2, y0 + b.h / 2), H), yan = Math.floor(t * 3) % 2; x.fillStyle = yan ? "#e03a3a" : "#7a1a1a"; x.fillRect(sr.x - 10, sr.y - 6, 9, 5); x.fillStyle = yan ? "#1a2f7a" : "#3a6dff"; x.fillRect(sr.x + 1, sr.y - 6, 9, 5); if(karanlik() > 0) isikEkle(sr.x + (yan ? -6 : 6), sr.y, 45, yan ? "255,60,60" : "60,110,255"); }
  if(!arka && b.tur === "universite" || b.tur === "banka"){ var sut = b.tur === "banka" ? 4 : 6; x.fillStyle = b.tur === "banka" ? "#f2f3f4" : "#fbf7ee"; for(var c = 0; c < sut; c++){ var cu = (c + .5) / sut, cp = { x:D.x + (C.x - D.x) * cu, y:D.y + (C.y - D.y) * cu }; x.fillRect(cp.x - 2.5, cp.y - H + 6, 5, H - 6); }
    if(b.tur === "universite"){ var tp0 = yukari(D, H + 12), tp1 = yukari(C, H + 12), tm = { x:(tp0.x + tp1.x) / 2, y:(tp0.y + tp1.y) / 2 - 22 }; cokgen(x, [tp0, tp1, tm], "#e2d6bc"); } }
  if(!arka && b.tur === "market"){ for(var a = 0; a < 6; a++){ var p0 = { x:D.x + (C.x - D.x) * a / 6, y:D.y + (C.y - D.y) * a / 6 }, p1 = { x:D.x + (C.x - D.x) * (a + 1) / 6, y:D.y + (C.y - D.y) * (a + 1) / 6 }; cokgen(x, [yukari(p0, 30), yukari(p1, 30), { x:p1.x - 4, y:p1.y - 20 }, { x:p0.x - 4, y:p0.y - 20 }], a % 2 ? "#ffffff" : "#2f9e5b"); }
    [["#e05a4f", .15], ["#ffb02e", .3], ["#7fc86a", .75]].forEach(function(f){ var fp2 = izo(x0 + b.w * f[1], y1 + .2); x.fillStyle = "#a0714a"; x.fillRect(fp2.x - 6, fp2.y - 7, 12, 7); x.fillStyle = f[0]; for(var q = 0; q < 3; q++){ x.beginPath(); x.arc(fp2.x - 3 + q * 3, fp2.y - 8, 2.4, 0, 7); x.fill(); } }); }
  if(b.tur === "gym"){ var gp = yukari({ x:(D.x + C.x) / 2, y:(D.y + C.y) / 2 }, H + 26); x.strokeStyle = "#ffd666"; x.lineWidth = 3; x.beginPath(); x.moveTo(gp.x - 10, gp.y); x.lineTo(gp.x + 10, gp.y); x.stroke(); x.fillStyle = "#ffd666"; x.fillRect(gp.x - 14, gp.y - 5, 4, 10); x.fillRect(gp.x + 10, gp.y - 5, 4, 10); }
}

/* ---------- şehir düzenleme (inşa modu) ---------- */
function haritaYenile(){
  if(!dunya) return; dunya.ozet = null;
  dunya.h = haritaKur(dunya.sehir);
  dunya.kar.forEach(function(o){ if(o.ev && !yerBul(o.ev)) delete o.ev; if(o.is && !yerBul(o.is.yer)) delete o.is; if(o.okul && !yerBul(o.okul.yer)) delete o.okul; o._gk = 0;
    if(o.gorev && o.gorev.yer){ var yb = yerBul(o.gorev.yer.k); if(yb) o.gorev.yer = yb; } if(!o.icerde && !o.mekanda && !o.gorev && !bosYer(o.x, o.y)){ var p = rastgeleYer(o.x, o.y, 2); o.x = p.x; o.y = p.y; o.hx = o.x; o.hy = o.y; } });
}
function sehirGoc(o){   // v47 öncesi küçük harita → büyük harita ortası
  o.binalar.forEach(function(b){ b.x += OFF; b.y += OFF; });
  o.yollar = (o.yollar || []).map(function(k){ var p = k.split(","); return (+p[0] + OFF) + "," + (+p[1] + OFF); });
  var a = {}; Object.keys(o.agac || {}).forEach(function(k){ var p = k.split(","); a[(+p[0] + OFF) + "," + (+p[1] + OFF)] = o.agac[k]; }); o.agac = a; o.v = 2;
}
var sehirZ = null;
function sehirKaydet(){ clearTimeout(sehirZ); sehirZ = setTimeout(function(){ belgeYaz(belgeAd("_sehir"), dunya.sehir).catch(function(){ toast("Şehir kaydedilemedi"); }); }, 700); }
function yerlesebilir(tur, x, y, haric, yon){
  if(!KATALOG[tur]) return false; var k = yonOlcu(tur, yon);
  function har(v){ return Array.isArray(haric) ? haric.indexOf(v) >= 0 : v === haric; }
  for(var yy = y; yy < y + k.h; yy++) for(var xx = x; xx < x + k.w; xx++){
    if(xx < K0 + 1 || yy < K0 + 1 || xx >= K1 - 1 || yy >= K1 - 1) return false;
    if(uzak(xx + .5, yy + .5) > dunya.r - 1) return false;
    var z = dunya.h.z[yy][xx]; if(z.t === "su" || z.t === "bos" || z.t === "kopru") return false; if(z.saha && !har(z.saha)) return false; if(z.dolu && z.dolu !== 1 && !har(z.dolu)) return false; if(z.dolu === 1 && !z.agac) return false;
  }
  return true;
}
function insaBasla(){
  kartKapat(); rotaCizBitir(); dunya.insa = { mod:"ekle", tur:null, hayalet:null, secili:null };
  document.getElementById("dwInsa").textContent = "✓ Bitti";
  var el = document.createElement("div"); el.className = "dwCiz dwInsaP"; el.id = "dwInsaP"; dunya.el.appendChild(el); insaPanel();
}
function insaBitir(){ var el = document.getElementById("dwInsaP"); if(el) el.remove(); dunya.insa = null; var b = document.getElementById("dwInsa"); if(b) b.textContent = "🛠 Şehri düzenle"; }
function insaPanel(){
  var I = dunya.insa, el = document.getElementById("dwInsaP"); if(!el) return;
  var sekme = '<div class="dwSec dwSekme">' + [["ekle", "🏗 Ekle"], ["tasi", "✋ Taşı"], ["yol", "🛣 Yol"], ["agac", "🌳 Ağaç"], ["arazi", "🧱 Arazi"]].map(function(s){ return '<button type="button" data-m="' + s[0] + '" class="' + (I.mod === s[0] ? "on" : "") + '">' + s[1] + '</button>'; }).join("") + '</div>';
  var ic = "";
  if(I.mod === "ekle"){
    if(I.hayalet){ var ok = yerlesebilir(I.hayalet.tur, I.hayalet.x, I.hayalet.y, I.tasinan, I.hayalet.yon);
      ic = '<small>' + (ok ? "Yeri uygun ✓ · başka yere dokunarak kaydırabilirsin" : "Buraya sığmıyor ✕ · başka bir yere dokun") + ' · yön: ' + YON_AD[yonOl(I.hayalet.tur, I.hayalet.yon)] + '</small><div class="dwAniB"><button id="dwIVaz">Vazgeç</button><button id="dwIHDon">🔄 Döndür</button><button class="dwCizOk" id="dwIKoy"' + (ok ? "" : " disabled") + '>✓ ' + (I.tasinan ? "Buraya taşı" : "Buraya koy") + '</button></div>'; }
    else ic = '<small>' + (I.tur ? KATALOG[I.tur].e + " " + KATALOG[I.tur].ad + " seçili · haritada koymak istediğin yere dokun" : "Ne eklemek istiyorsun?") + '</small><div class="dwKatalog">' + KAT_SIRA.concat(KAT_SIRA_YENI, KAT_SIRA_YUVA).map(function(k){ var c = KATALOG[k]; return '<button type="button" data-t="' + k + '" class="' + (I.tur === k ? "on" : "") + '"><span>' + c.e + '</span>' + c.ad + '</button>'; }).join("") + '</div>';
  } else if(I.mod === "tasi"){
    var sb = I.secili; I.tasiArac = I.tasiArac || "tek";
    var arac = I.grup ? "" : '<div class="dwSec" id="dwTArac">' + [["tek", "👆 Tek seç"], ["cember", "⭕ Çemberle seç"]].map(function(a){ return '<button type="button" data-a="' + a[0] + '" class="' + (I.tasiArac === a[0] ? "on" : "") + '">' + a[1] + '</button>'; }).join("") + '</div>';
    if(I.grup){ var gok = grupUygun(); ic = '<small>' + (gok ? "Yeri uygun ✓ · başka yere dokunarak kaydırabilirsin" : "Hepsi buraya sığmıyor ✕ · başka bir yere dokun") + '</small><div class="dwAniB"><button id="dwGVaz">Vazgeç</button><button class="dwCizOk" id="dwGKoy"' + (gok ? "" : " disabled") + '>✓ Hepsini buraya taşı</button></div>'; }
    else if(I.tasiArac === "cember") ic = arac + (I.coklu && I.coklu.length ? '<small>' + I.coklu.length + ' yer seçili · binaya dokunarak ekle/çıkar · yeni çember çizersen seçim değişir</small><div class="dwAniB"><button id="dwGTasi">✋ Hepsini taşı</button><button id="dwGSil">🗑 Hepsini sil</button><button id="dwGBirak">✕ Bırak</button></div>' : '<small>Parmağınla binaların etrafına çember çiz · iki parmak: kaydır</small>');
    else ic = arac + (sb ? '<small>' + sb.e + ' ' + esc(evMi(sb) ? evAdi(sb) : sb.ad) + ' seçili</small><div class="dwAniB"><button id="dwITasi">✋ Taşı</button>' + (evMi(sb) ? '<button id="dwITip">🏘 Tip</button>' : '') + (sb.tur === "ev" || sb.tur === "villa" ? '<button id="dwIRenk">🎨 Renk</button>' : '') + (sb.tur === "ev" ? '<button id="dwIKat">🏢 Kat</button>' : '') + '<button id="dwIDon">🔄 Döndür</button><button id="dwISil">🗑 Sil</button></div><small>Yön: ' + YON_AD[sb.yon || 0] + '</small>' : '<small>Taşımak ya da silmek istediğin binaya dokun</small>');
  } else if(I.mod === "yol") ic = '<small>Parmağını sürükleyerek yol çiz. Yolun üstünden geçersen siler. İki parmak: kaydır / yakınlaştır</small>';
  else if(I.mod === "arazi"){ I.araziTip = I.araziTip || "cim"; I.agacArac = I.agacArac === "tek" ? "firca" : (I.agacArac || "firca"); I.firca = I.firca || 2;
    ic = '<div class="dwSec" id="dwArT">' + [["cim", "🟩 Çim"], ["kum", "🟨 Kum"], ["su", "💧 Göl suyu"], ["deniz", "🌊 Deniz"], ["kopru", "🌉 Köprü"], ["bos", "⬛ Sil"]].map(function(a){ return '<button type="button" data-a="' + a[0] + '" class="' + (I.araziTip === a[0] ? "on" : "") + '">' + a[1] + '</button>'; }).join("") + '</div>' +
      '<div class="dwSec" id="dwAArac" style="margin-top:6px">' + [["firca", "🖌 Fırça"], ["cember", "⭕ Çember"]].map(function(a){ return '<button type="button" data-a="' + a[0] + '" class="' + (I.agacArac === a[0] ? "on" : "") + '">' + a[1] + '</button>'; }).join("") +
      (I.agacArac === "firca" ? '<span id="dwAEy" style="display:contents">' + [[1, "Küçük"], [2, "Orta"], [3.5, "Büyük"]].map(function(a){ return '<button type="button" data-f="' + a[0] + '" class="' + (I.firca === a[0] ? "on" : "") + '">' + a[1] + '</button>'; }).join("") + '</span>' : '') + '</div>' +
      '<small>' + (I.araziTip === "kopru" ? "Köprü sadece suyun ya da boşluğun üstüne kurulur; karakterler üstünden yürür." : I.araziTip === "bos" ? "Seçtiğin toprak boşluğa döner (binaların altı silinmez)." : "Haritanın dışındaki boşluğa sürükleyerek dünyayı büyütebilirsin.") + ' · iki parmak: kaydır</small>'; }
  else { I.agacArac = I.agacArac || "cember"; I.agacEylem = I.agacEylem || "kes"; I.firca = I.firca || 2;
    ic = '<div class="dwSec" id="dwAArac">' + [["cember", "⭕ Çemberle seç"], ["firca", "🖌 Fırça"], ["tek", "👆 Tek tek"]].map(function(a){ return '<button type="button" data-a="' + a[0] + '" class="' + (I.agacArac === a[0] ? "on" : "") + '">' + a[1] + '</button>'; }).join("") + '</div>' +
      (I.agacArac !== "tek" ? '<div class="dwSec" id="dwAEy" style="margin-top:6px">' + [["kes", "🪓 Kes"], ["dik", "🌱 Ağaç dik"]].map(function(a){ return '<button type="button" data-e="' + a[0] + '" class="' + (I.agacEylem === a[0] ? "on" : "") + '">' + a[1] + '</button>'; }).join("") +
        (I.agacArac === "firca" ? [[1, "Küçük"], [2, "Orta"], [3.5, "Büyük"]].map(function(a){ return '<button type="button" data-f="' + a[0] + '" class="' + (I.firca === a[0] ? "on" : "") + '">' + a[1] + '</button>'; }).join("") : '') + '</div>' : '') +
      '<small>' + (I.agacArac === "cember" ? "Parmağınla bir alanı çevir; içindeki her yer " + (I.agacEylem === "kes" ? "kesilir" : "ağaçlanır") : I.agacArac === "firca" ? "Parmağını sürükle; geçtiğin yerler " + (I.agacEylem === "kes" ? "kesilir" : "ağaçlanır") : "Boş çimene dokun: ağaç diker · ağaca dokun: keser") + ' · iki parmak: kaydır</small>'; }
  el.innerHTML = sekme + ic; tutamakBagla();
  [].forEach.call(el.querySelectorAll(".dwSekme button"), function(b){ b.onclick = function(){ I.mod = b.getAttribute("data-m"); I.hayalet = null; I.secili = null; I.tasinan = null; I.coklu = null; I.grup = null; insaPanel(); }; });
  [].forEach.call(el.querySelectorAll("#dwTArac button"), function(b){ b.onclick = function(){ I.tasiArac = b.getAttribute("data-a"); I.secili = null; I.coklu = null; insaPanel(); }; });
  [].forEach.call(el.querySelectorAll("#dwArT button"), function(b){ b.onclick = function(){ I.araziTip = b.getAttribute("data-a"); insaPanel(); }; });
  [].forEach.call(el.querySelectorAll("#dwAArac button"), function(b){ b.onclick = function(){ I.agacArac = b.getAttribute("data-a"); insaPanel(); }; });
  [].forEach.call(el.querySelectorAll("#dwAEy button[data-e]"), function(b){ b.onclick = function(){ I.agacEylem = b.getAttribute("data-e"); insaPanel(); }; });
  [].forEach.call(el.querySelectorAll("#dwAEy button[data-f]"), function(b){ b.onclick = function(){ I.firca = +b.getAttribute("data-f"); insaPanel(); }; });
  [].forEach.call(el.querySelectorAll(".dwKatalog button"), function(b){ b.onclick = function(){ I.tur = b.getAttribute("data-t"); insaPanel(); }; });
  var v = document.getElementById("dwIVaz"); if(v) v.onclick = function(){ I.hayalet = null; if(I.tasinan){ I.mod = "tasi"; I.secili = I.tasinan; I.tasinan = null; } insaPanel(); };
  var koy = document.getElementById("dwIKoy"); if(koy) koy.onclick = function(){
    var hg = I.hayalet; if(!yerlesebilir(hg.tur, hg.x, hg.y, I.tasinan, hg.yon)) return;
    var l = dunya.sehir.binalar;
    if(I.tasinan){ var ham = l.filter(function(q){ return q.k === I.tasinan.k; })[0]; if(ham){ ham.x = hg.x; ham.y = hg.y; if(hg.yon) ham.yon = hg.yon; else delete ham.yon; } toast("Taşındı"); }
    else { var yeni = { k:hg.tur + Date.now().toString(36), tur:hg.tur, x:hg.x, y:hg.y }; if(yonOl(hg.tur, hg.yon)) yeni.yon = yonOl(hg.tur, hg.yon); if(hg.tur === "ev" || hg.tur === "kafe" || hg.tur === "villa"){ yeni.renk = Math.floor(Math.random() * RENKLER.length); yeni.kat = Math.random() < .5 ? 1 : 2; } l.push(yeni); toast(KATALOG[hg.tur].e + " " + KATALOG[hg.tur].ad + " eklendi"); }
    // binanın altındaki ağaçlar kesilir
    altTemizle(hg.tur, hg.x, hg.y, hg.yon);
    I.hayalet = null; I.tasinan = null; haritaYenile(); sehirKaydet(); titre(15); insaPanel();
  };
  var ts = document.getElementById("dwITasi"); if(ts) ts.onclick = function(){ I.tasinan = I.secili; I.mod = "ekle"; I.hayalet = { tur:I.secili.tur, x:I.secili.x, y:I.secili.y, renk:I.secili.renk, kat:I.secili.kat, yon:I.secili.yon }; insaPanel(); };
  var hd = document.getElementById("dwIHDon"); if(hd) hd.onclick = function(){ var h = I.hayalet, n = dortYon(h.tur) ? 4 : 2; h.yon = (yonOl(h.tur, h.yon) + 1) % n; insaPanel(); titre(8); };
  var dn = document.getElementById("dwIDon"); if(dn) dn.onclick = function(){ var h = hamBul(); if(!h) return; var n = dortYon(h.tur) ? 4 : 2, ny = (yonOl(h.tur, h.yon) + 1) % n;
    if(!yerlesebilir(h.tur, h.x, h.y, I.secili, ny)){ toast("Burada dönemez · yanında yer yok"); return; }
    if(ny) h.yon = ny; else delete h.yon; altTemizle(h.tur, h.x, h.y, ny); haritaYenile(); I.secili = yerBul(h.k); sehirKaydet(); titre(10); toast("🔄 " + YON_AD[ny]); insaPanel(); };
  var gt = document.getElementById("dwGTasi"); if(gt) gt.onclick = function(){ I.grup = { dx:0, dy:0 }; insaPanel(); };
  var gb = document.getElementById("dwGBirak"); if(gb) gb.onclick = function(){ I.coklu = null; insaPanel(); };
  var gv = document.getElementById("dwGVaz"); if(gv) gv.onclick = function(){ I.grup = null; insaPanel(); };
  var gk = document.getElementById("dwGKoy"); if(gk) gk.onclick = function(){ if(!grupUygun()) return; var g = I.grup;
    grupHam().forEach(function(h){ h.x += g.dx; h.y += g.dy; altTemizle(h.tur, h.x, h.y, h.yon); });
    I.grup = null; haritaYenile(); sehirKaydet(); titre(15); toast("✋ " + I.coklu.length + " yer taşındı"); insaPanel(); };
  var gs = document.getElementById("dwGSil"); if(gs) gs.onclick = function(){
    if(!gs.dataset.emin){ var kisi = dunya.kar.filter(function(o){ return I.coklu.some(function(k){ return o.ev === k || (o.is && o.is.yer === k) || (o.okul && o.okul.yer === k); }); }).length; gs.dataset.emin = "1"; gs.textContent = kisi ? "Emin misin? " + kisi + " kişinin evi/işi gider" : "Emin misin? Tekrar bas"; return; }
    var n = I.coklu.length; I.coklu.forEach(binaSil); I.coklu = null; haritaYenile(); sehirKaydet(); toast("🗑 " + n + " yer silindi"); insaPanel(); };
  function hamBul(){ return dunya.sehir.binalar.filter(function(q){ return q.k === I.secili.k; })[0]; }
  var rk = document.getElementById("dwIRenk"); if(rk) rk.onclick = function(){ var h = hamBul(); h.renk = ((h.renk || 0) + 1) % RENKLER.length; haritaYenile(); I.secili = yerBul(h.k); sehirKaydet(); insaPanel(); };
  var tp = document.getElementById("dwITip"); if(tp) tp.onclick = function(){ var h = hamBul(), sira = ["ev", "villa", "apartman"], yeni = sira[(sira.indexOf(h.tur) + 1) % 3], dene = [yeni, sira[(sira.indexOf(yeni) + 1) % 3]];
    for(var i = 0; i < dene.length; i++){ if(dene[i] !== h.tur && yerlesebilir(dene[i], h.x, h.y, I.secili, h.yon)){ h.tur = dene[i]; if(h.renk == null) h.renk = 0; haritaYenile(); I.secili = yerBul(h.k); sehirKaydet(); toast(KATALOG[h.tur].e + " " + KATALOG[h.tur].ad); insaPanel(); return; } }
    toast("Villa 3x3 yer ister, buraya sığmıyor"); };
  var kt = document.getElementById("dwIKat"); if(kt) kt.onclick = function(){ var h = hamBul(); h.kat = (h.kat || 1) === 1 ? 2 : 1; haritaYenile(); I.secili = yerBul(h.k); sehirKaydet(); insaPanel(); };
  var sl = document.getElementById("dwISil"); if(sl) sl.onclick = function(){
    var ic2 = dunya.kar.filter(function(o){ return o.ev === I.secili.k || (o.is && o.is.yer === I.secili.k) || (o.okul && o.okul.yer === I.secili.k); });
    if(!sl.dataset.emin){ sl.dataset.emin = "1"; sl.textContent = ic2.length ? "Emin misin? " + ic2.length + " kişinin evi/işi gider" : "Emin misin? Tekrar bas"; return; }
    binaSil(I.secili.k);
    I.secili = null; haritaYenile(); sehirKaydet(); toast("Silindi"); insaPanel();
  };
}
function binaSil(key){
  if(dunya.toplar) delete dunya.toplar[key]; var hd = false; (dunya.hayvanlar || []).forEach(function(a){ if(a.yuva === key){ a.yuva = null; hd = true; } }); if(hd) hayvanKaydet(); dunya.sehir.binalar = dunya.sehir.binalar.filter(function(q){ return q.k !== key; });
  dunya.kar.filter(function(o){ return o.ev === key || (o.is && o.is.yer === key) || (o.okul && o.okul.yer === key); }).forEach(function(o){ if(o.ev === key) delete o.ev; if(o.is && o.is.yer === key) delete o.is; if(o.okul && o.okul.yer === key) delete o.okul; o.icerde = false; o.mekanda = false; o.gorev = null; o._gk = 0; karakterKaydet(o).catch(function(){}); });
}
function altTemizle(tur, x, y, yon){   // binanın altındaki ağaç ve yollar kalkar
  var k = yonOlcu(tur, yon); dunya.sehir.agac = dunya.sehir.agac || {}; for(var yy = y; yy < y + k.h; yy++) for(var xx = x; xx < x + k.w; xx++) delete dunya.sehir.agac[xx + "," + yy];
  dunya.sehir.yollar = dunya.sehir.yollar.filter(function(q){ var p = q.split(","); return !(+p[0] >= x && +p[0] < x + k.w && +p[1] >= y && +p[1] < y + k.h); });
}
/* toplu seçim */
function grupHam(){ var I = dunya.insa; return dunya.sehir.binalar.filter(function(q){ return (I.coklu || []).indexOf(q.k) >= 0; }); }
function grupUygun(){ var I = dunya.insa, g = I.grup; if(!g) return false; var bl = (I.coklu || []).map(yerBul).filter(Boolean);
  return grupHam().every(function(h){ return yerlesebilir(h.tur, h.x + g.dx, h.y + g.dy, bl, h.yon); }); }
function cokluSec(l){
  var I = dunya.insa; if(!l || l.length < 4) return;
  var sec = dunya.h.binalar.filter(function(b){ for(var yy = b.y; yy < b.y + b.h; yy++) for(var xx = b.x; xx < b.x + b.w; xx++) if(icinde(xx + .5, yy + .5, l)) return true; return false; }).map(function(b){ return b.k; });
  I.coklu = sec; I.secili = null; titre(sec.length ? 20 : 8); toast(sec.length ? "✨ " + sec.length + " yer seçildi" : "Çemberin içinde bina yok"); insaPanel();
}
/* inşa modunda dokunuşlar */
function insaDokun(sx, sy){
  var I = dunya.insa, w = ekranDunya(sx, sy), g = tersIzo(w.x, w.y), tx = Math.floor(g.x), ty = Math.floor(g.y);
  if(I.mod === "ekle"){
    var tur = I.hayalet ? I.hayalet.tur : I.tur; if(!tur){ toast("Önce aşağıdan ne ekleyeceğini seç"); return; }
    var yon = I.hayalet ? I.hayalet.yon : I.tasinan ? I.tasinan.yon : 0, k = yonOlcu(tur, yon); I.hayalet = { tur:tur, x:tx - Math.floor(k.w / 2), y:ty - Math.floor(k.h / 2), renk:I.tasinan ? I.tasinan.renk : 0, kat:I.tasinan ? I.tasinan.kat : 1, yon:yon }; insaPanel();
  } else if(I.mod === "tasi"){
    if(I.grup){ var gl = (I.coklu || []).map(yerBul).filter(Boolean); if(!gl.length) return; var gx0 = 1e9, gy0 = 1e9, gx1 = -1e9, gy1 = -1e9; gl.forEach(function(b){ gx0 = Math.min(gx0, b.x); gy0 = Math.min(gy0, b.y); gx1 = Math.max(gx1, b.x + b.w); gy1 = Math.max(gy1, b.y + b.h); });
      I.grup.dx = tx - Math.floor((gx0 + gx1) / 2); I.grup.dy = ty - Math.floor((gy0 + gy1) / 2); insaPanel(); return; }
    var b = yerDokun(sx, sy); if(!b && dunya.h.z[ty] && dunya.h.z[ty][tx] && dunya.h.z[ty][tx].dolu && dunya.h.z[ty][tx].dolu.k) b = dunya.h.z[ty][tx].dolu;
    if(!b && dunya.h.z[ty] && dunya.h.z[ty][tx] && dunya.h.z[ty][tx].saha) b = dunya.h.z[ty][tx].saha;
    if(I.tasiArac === "cember"){ if(!b) return; I.coklu = I.coklu || []; var ix = I.coklu.indexOf(b.k); if(ix >= 0) I.coklu.splice(ix, 1); else I.coklu.push(b.k); titre(8); insaPanel(); return; }
    I.secili = b || null; insaPanel(); }
  else if(I.mod === "agac"){
    if(tx < K0 + 1 || ty < K0 + 1 || tx >= K1 - 1 || ty >= K1 - 1) return;
    var z = dunya.h.z[ty][tx], key = tx + "," + ty; dunya.sehir.agac = dunya.sehir.agac || {};
    if(z.agac) dunya.sehir.agac[key] = 0; else if(z.t === "cim" && !z.dolu && !dunya.kar.some(function(o){ return Math.floor(o.x) === tx && Math.floor(o.y) === ty; })) dunya.sehir.agac[key] = 1; else return;
    haritaYenile(); sehirKaydet(); titre(8);
  }
}
function yolBoya(sx, sy, ilk){
  var w = ekranDunya(sx, sy), g = tersIzo(w.x, w.y), tx = Math.floor(g.x), ty = Math.floor(g.y), I = dunya.insa;
  if(tx < K0 + 1 || ty < K0 + 1 || tx >= K1 - 1 || ty >= K1 - 1) return;
  var z = dunya.h.z[ty][tx], key = tx + "," + ty; if(z.t === "su" || z.t === "bos" || z.t === "kopru" || z.saha || (z.dolu && z.dolu !== 1) ) return;
  if(ilk) I.yolSil = z.t === "yol";
  if(I.yolSon === key) return; I.yolSon = key;
  var l = dunya.sehir.yollar, var_ = l.indexOf(key) >= 0;
  if(I.yolSil){ if(!var_) return; dunya.sehir.yollar = l.filter(function(q){ return q !== key; }); }
  else { if(var_) return; l.push(key); if(z.agac){ dunya.sehir.agac = dunya.sehir.agac || {}; dunya.sehir.agac[key] = 0; } }
  haritaYenile(); I.yolDegisti = true;
}
function agacKare(tx, ty, eylem){
  if(tx < K0 + 1 || ty < K0 + 1 || tx >= K1 - 1 || ty >= K1 - 1) return false;
  var z = dunya.h.z[ty][tx], key = tx + "," + ty, a = dunya.sehir.agac || (dunya.sehir.agac = {});
  if(eylem === "kes"){ if(!z.agac) return false; a[key] = 0; z.agac = 0; z.dolu = null; return true; }
  if(z.t !== "cim" || z.dolu || z.saha || a[key] === 1) return false;
  if(dunya.kar.some(function(o){ return Math.floor(o.x) === tx && Math.floor(o.y) === ty; })) return false;
  a[key] = 1; z.dolu = 1; z.agac = 1; return true;
}
function araziKare(tx, ty, tip){
  if(tx < K0 + 1 || ty < K0 + 1 || tx >= K1 - 1 || ty >= K1 - 1) return false;
  var z = dunya.h.z[ty][tx], key = tx + "," + ty, ar = dunya.sehir.arazi || (dunya.sehir.arazi = {});
  if((z.dolu && z.dolu !== 1) || z.saha) return false;
  var simdi = z.deniz ? "deniz" : z.t; if(simdi === tip) return false;
  if(tip === "kopru" && simdi !== "su" && simdi !== "deniz" && simdi !== "bos") return false;
  if(tip !== "cim" && tip !== "kum" && dunya.kar.some(function(o){ return Math.floor(o.x) === tx && Math.floor(o.y) === ty; })) return false;
  ar[key] = tip; if(z.agac){ dunya.sehir.agac = dunya.sehir.agac || {}; dunya.sehir.agac[key] = 0; }
  if(tip !== "cim" && tip !== "kum") dunya.sehir.yollar = dunya.sehir.yollar.filter(function(q){ return q !== key; });
  z.t = tip === "deniz" ? "su" : tip; z.deniz = tip === "deniz" ? 1 : 0; return true;
}
function topluKare(tx, ty){ var I = dunya.insa; return I.mod === "arazi" ? araziKare(tx, ty, I.araziTip) : agacKare(tx, ty, I.agacEylem); }
function agacYenile(son){ var I = dunya.insa, now = performance.now(); if(son || !I.agacZ || now - I.agacZ > 160){ I.agacZ = now; haritaYenile(); } }
function fircaUygula(sx, sy){
  var I = dunya.insa, w = ekranDunya(sx, sy), g = tersIzo(w.x, w.y), r = I.firca, n = 0; I.fircaYer = g;
  for(var ty = Math.floor(g.y - r); ty <= Math.ceil(g.y + r); ty++) for(var tx = Math.floor(g.x - r); tx <= Math.ceil(g.x + r); tx++) if(Math.hypot(tx + .5 - g.x, ty + .5 - g.y) <= r && topluKare(tx, ty)) n++;
  if(n){ I.agacDegisti = true; agacYenile(false); }
}
function cemberNokta(sx, sy){ var w = ekranDunya(sx, sy), g = tersIzo(w.x, w.y), l = dunya.insa.cember, son = l[l.length - 1]; if(son && Math.hypot(son[0] - g.x, son[1] - g.y) < .4) return; l.push([g.x, g.y]); }
function cemberUygula(){
  var I = dunya.insa, l = I.cember; I.cember = null; if(!l || l.length < 4) return;
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; l.forEach(function(p){ x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
  var n = 0; for(var ty = Math.floor(y0); ty <= Math.ceil(y1); ty++) for(var tx = Math.floor(x0); tx <= Math.ceil(x1); tx++) if(icinde(tx + .5, ty + .5, l) && topluKare(tx, ty)) n++;
  if(I.mod === "arazi"){ if(n){ haritaYenile(); sehirKaydet(); toast("🧱 " + n + " kare değişti"); titre(20); } else toast("Değişecek kare yok"); return; }
  if(n){ haritaYenile(); sehirKaydet(); toast((I.agacEylem === "kes" ? "🪓 " + n + " ağaç kesildi" : "🌱 " + n + " ağaç dikildi")); titre(20); } else toast(I.agacEylem === "kes" ? "Bu alanda ağaç yok" : "Bu alanda boş çimen yok");
}
function insaCiz(x, t){
  var I = dunya.insa; if(!I) return;
  if(I.cember && I.cember.length > 1){ x.save(); x.beginPath(); I.cember.forEach(function(p, i){ var q = izo(p[0], p[1]); if(i) x.lineTo(q.x, q.y); else x.moveTo(q.x, q.y); }); x.closePath(); x.fillStyle = I.mod === "tasi" ? "rgba(232,255,58,.2)" : I.agacEylem === "kes" ? "rgba(255,120,90,.22)" : "rgba(79,224,160,.22)"; x.fill(); x.setLineDash([8, 6]); x.lineDashOffset = -t * 20; x.lineWidth = 3; x.strokeStyle = I.mod === "tasi" ? "#e8ff3a" : "#fff"; x.stroke(); x.restore(); }
  if(I.fircaAktif != null && I.fircaYer){ var g = I.fircaYer, l = elips(g.x, g.y, I.firca, I.firca, 32); x.save(); x.beginPath(); l.forEach(function(p, i){ if(i) x.lineTo(p.x, p.y); else x.moveTo(p.x, p.y); }); x.closePath(); x.fillStyle = "rgba(255,255,255,.18)"; x.fill(); x.lineWidth = 2; x.strokeStyle = "#fff"; x.stroke(); x.restore(); }
  neonSecim(x, t, false);
  if(I.grup){ var g = I.grup, bl = (I.coklu || []).map(yerBul).filter(Boolean);
    grupHam().forEach(function(h){ var o = yonOlcu(h.tur, h.yon), ok2 = yerlesebilir(h.tur, h.x + g.dx, h.y + g.dy, bl, h.yon), pg = new Path2D(); for(var yy = 0; yy < o.h; yy++) for(var xx = 0; xx < o.w; xx++) karo(pg, izo(h.x + g.dx + xx, h.y + g.dy + yy)); x.fillStyle = ok2 ? "rgba(79,224,160,.45)" : "rgba(255,90,90,.45)"; x.fill(pg); x.save(); x.setLineDash([6, 5]); x.lineDashOffset = -t * 20; x.lineWidth = 2; x.strokeStyle = "#fff"; x.stroke(pg); x.restore(); }); }
  var hg = I.hayalet; if(!hg) return;
  var k = yonOlcu(hg.tur, hg.yon), ok = yerlesebilir(hg.tur, hg.x, hg.y, I.tasinan, hg.yon), p2 = new Path2D();
  for(var y2 = hg.y; y2 < hg.y + k.h; y2++) for(var x2 = hg.x; x2 < hg.x + k.w; x2++) karo(p2, izo(x2, y2));
  x.fillStyle = ok ? "rgba(79,224,160,.45)" : "rgba(255,90,90,.45)"; x.fill(p2);
  x.save(); x.setLineDash([6, 5]); x.lineDashOffset = -t * 20; x.lineWidth = 2; x.strokeStyle = "#fff"; x.stroke(p2); x.restore();
}
/* seçili binalar: fosforlu sarı parıltı */
function neonSecim(x, t, ust){
  var I = dunya.insa; if(!I || I.mod !== "tasi") return;
  var l = (I.coklu || []).map(yerBul).filter(Boolean); if(I.secili && l.indexOf(I.secili) < 0) l.push(I.secili); if(!l.length) return;
  var nab = .55 + Math.sin(t * 5) * .3;
  l.forEach(function(b){
    var A = izo(b.x, b.y), B = izo(b.x + b.w, b.y), C = izo(b.x + b.w, b.y + b.h), D = izo(b.x, b.y + b.h);
    x.save(); x.shadowColor = "#e8ff3a"; x.lineJoin = "round";
    if(!ust){ x.shadowBlur = 18; x.fillStyle = "rgba(232,255,58," + (.18 + nab * .22) + ")"; cokgen(x, [A, B, C, D], x.fillStyle); x.lineWidth = 3; x.strokeStyle = "#e8ff3a"; x.beginPath(); x.moveTo(A.x, A.y); x.lineTo(B.x, B.y); x.lineTo(C.x, C.y); x.lineTo(D.x, D.y); x.closePath(); x.stroke(); }
    else { var H = b.duz || b.tur === "golet" || b.tur === "tarla" ? 0 : KAMU[b.tur] ? KAMU[b.tur].H : b.tur === "ev" || b.tur === "kafe" ? (b.kat === 2 ? 86 : 64) : b.tur === "villa" ? 86 : b.tur === "fabrika" ? 80 : b.tur === "kampus" ? 90 : 40;
      if(H){ x.globalAlpha = .35 + nab * .5; x.shadowBlur = 14; x.lineWidth = 2.5; x.strokeStyle = "#f4ff8a"; x.beginPath();
        [B, C, D].forEach(function(q){ x.moveTo(q.x, q.y); x.lineTo(q.x, q.y - H); }); x.moveTo(B.x, B.y - H); x.lineTo(C.x, C.y - H); x.lineTo(D.x, D.y - H); x.lineTo(A.x, A.y - H); x.closePath(); x.stroke(); }
      x.globalAlpha = 1; x.shadowBlur = 10; x.font = "bold 13px system-ui"; x.textAlign = "center"; x.fillStyle = "#e8ff3a"; var u = izo(b.x + b.w / 2, b.y + b.h / 2); x.fillText("✦", u.x, u.y - H - 14 - Math.sin(t * 4) * 3); }
    x.restore(); });
}
function hayaletCiz(x, t){
  var I = dunya.insa; if(!I) return;
  if(I.grup){ var g = I.grup; grupHam().forEach(function(h){ hayaletBir(x, t, Object.assign({}, h, { x:h.x + g.dx, y:h.y + g.dy, k:null })); }); return; }
  if(I.hayalet) hayaletBir(x, t, I.hayalet);
}
function hayaletBir(x, t, r){
  var b = binaHazirla(r); x.save(); x.globalAlpha = .6;
  if(b.yon % 2){ var b0 = cizKopya(b); aynaCiz(x, b.x, b.y, function(){ hayaletTek(x, t, b0); }); } else hayaletTek(x, t, b);
  x.restore();
}
function hayaletTek(x, t, b){
  if(b.tur === "ev" || b.tur === "kafe"){ var sp = evSprite(b), q = izo(b.x + b.w / 2, b.y + b.h / 2); x.drawImage(sp, q.x - 75, q.y + TH / 2 - 150 + 16); }
  else if(b.tur === "villa") villaCiz(x, b, t);
  else if(b.tur === "kampus") kampusCiz(x, b, t);
  else if(b.bilgi) durakCiz(x, b, t);
  else if(b.tur === "kapi") kapiCiz(x, b, t);
  else if(b.tur === "golet"){ var pg = new Path2D(); for(var gy = b.y; gy < b.y + b.h; gy++) for(var gx = b.x; gx < b.x + b.w; gx++) karo(pg, izo(gx, gy)); x.fillStyle = "#5bb2d9"; x.fill(pg); }
  else if(b.yuva) yuvaCiz(x, b, t);
  else if(b.duz){ sahaCiz(x, b, t); var sn = []; sporNesne(b, sn); sn.forEach(function(n){ if(n.tur !== "lamba") sporDikCiz(x, n, t); }); }
  else if(b.tur === "kokorec"){ kokorecCiz(x, b, t, false); kokorecCiz(x, b, t, true); }
  else if(b.tur === "fabrika") fabrikaCiz(x, b, t, true);
  else if(b.tur === "tarla"){ var pt = new Path2D(); for(var yy = b.y; yy < b.y + b.h; yy++) for(var xx = b.x; xx < b.x + b.w; xx++) karo(pt, izo(xx, yy)); x.fillStyle = "#9a6b45"; x.fill(pt); for(var y3 = b.y; y3 < b.y + b.h; y3++) for(var x3 = b.x; x3 < b.x + b.w; x3++) asmaCiz(x, { x:x3 + .5, y:y3 + .3, v:.5 }, t); }
  else kamuCiz(x, b, t);
}

/* gece: karanlık katman, ışık kaynaklarında delik + sıcak parıltı */
var GECE_T = null;
function geceKatmani(x, c, kar, d, k){
  var h = saat(), ton = null;
  if(h >= 17.5 && h < 20.5) ton = "rgba(255,130,60," + (.14 * Math.sin((h - 17.5) / 3 * Math.PI)) + ")";
  else if(h >= 5 && h < 7.5) ton = "rgba(140,160,255," + (.12 * Math.sin((h - 5) / 2.5 * Math.PI)) + ")";
  if(ton){ x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = ton; x.fillRect(0, 0, c.width, c.height); }
  if(kar <= 0) return;
  if(!GECE_T || GECE_T.width !== c.width || GECE_T.height !== c.height) GECE_T = tuval(c.width, c.height);
  var g = GECE_T.getContext("2d"), dn = dunya.isik;
  g.globalCompositeOperation = "source-over"; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = "rgba(8,12,42," + kar + ")"; g.fillRect(0, 0, c.width, c.height);
  g.setTransform(d * k.z, 0, 0, d * k.z, c.width / 2 - k.x * d * k.z, c.height / 2 - k.y * d * k.z);
  g.globalCompositeOperation = "destination-out";
  dn.forEach(function(l){ var gr = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r); gr.addColorStop(0, "rgba(0,0,0,.85)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); });
  x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(GECE_T, 0, 0);
  x.setTransform(d * k.z, 0, 0, d * k.z, c.width / 2 - k.x * d * k.z, c.height / 2 - k.y * d * k.z);
  x.globalCompositeOperation = "lighter";
  dn.forEach(function(l){ var gr = x.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * .8); gr.addColorStop(0, "rgba(" + l.c + "," + (.22 * kar / .62) + ")"); gr.addColorStop(1, "rgba(" + l.c + ",0)"); x.fillStyle = gr; x.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); });
  x.globalCompositeOperation = "source-over";
}

/* ---------- uzaktan görünüm: özet harita (1/4 ölçek, büyütünce keskin çizilir) ---------- */
var OZ = 4;
var OZET_R = { kopru:"#a0714a", cim:"#78c466", kum:"#e6d6a2", yol:"#e3cc96", su:"#5bb2d9", tarla:"#9a6b45" }, OZET_B = { ev:"#d9825b", villa:"#e09a73", apartman:"#c2aa95", kafe:"#e05a4f", market:"#2f9e5b", gym:"#3b4252", banka:"#cfd3d6", kokorec:"#c0392b", lise:"#c9805a", hastane:"#f6f8fa", universite:"#e2d6bc", fabrika:"#8a929e", tarla:"#6b2d7a", pist:"#c8553d", futbol:"#4fa843", basket:"#d98b4a" };
function ozetKur(){
  var OZX = izo(K0, K1).x - 40, OZY = izo(K0, K0).y - 40, W = Math.ceil((izo(K1, K0).x + 40 - OZX) / OZ), H = Math.ceil((izo(K1, K1).y + 40 - OZY) / OZ), c = tuval(W, H), x = c.getContext("2d"), z = dunya.h.z;
  c.ozx = OZX; c.ozy = OZY;
  function kare(tx, ty, renk){ var p = izo(tx, ty); p = { x:p.x - OZX, y:p.y - OZY }; x.fillStyle = renk; x.beginPath(); x.moveTo(p.x / OZ, p.y / OZ - .5); x.lineTo((p.x + 32) / OZ + .7, (p.y + 16) / OZ); x.lineTo(p.x / OZ, (p.y + 32) / OZ + .5); x.lineTo((p.x - 32) / OZ - .7, (p.y + 16) / OZ); x.closePath(); x.fill(); }
  for(var ty = K0; ty < K1; ty++) for(var tx = K0; tx < K1; tx++){ var k = z[ty][tx]; if(k.t === "bos") continue; kare(tx, ty, k.deniz ? "#3b8fc4" : k.agac ? (hash(tx, ty, 2) < .55 ? "#2f7d55" : "#3f9b6b") : OZET_R[k.t] || "#78c466"); }
  dunya.h.binalar.forEach(function(b){ for(var yy = b.y; yy < b.y + b.h; yy++) for(var xx = b.x; xx < b.x + b.w; xx++) kare(xx, yy, OZET_B[b.tur] || "#888"); });
  return c;
}
function tonla(h, f){ var n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return "rgb(" + Math.round(Math.min(255, r * f)) + "," + Math.round(Math.min(255, g * f)) + "," + Math.round(Math.min(255, b * f)) + ")"; }
var OZET_CATI = { ev:"#b5533c", villa:"#a8473a", kafe:"#8f2f2a", market:"#1f6e40", kokorec:"#7f241b" };
function ozetBinalar(x){   // uzaktan: binalar küçük 3B blok olarak (düz kare değil)
  var l = (dunya.h.binalar || []).filter(function(b){ return !b.duz && b.tur !== "tarla" && b.tur !== "golet"; })
    .map(function(b){ var W = b.yon % 2 ? b.h : b.w, H = b.yon % 2 ? b.w : b.h; return { b:b, W:W, H:H, d:b.x + b.y + W + H }; })
    .sort(function(a, c){ return a.d - c.d; });
  l.forEach(function(q){
    var b = q.b, n = izo(b.x, b.y), e = izo(b.x + q.W, b.y), s = izo(b.x + q.W, b.y + q.H), w = izo(b.x, b.y + q.H), h = binaBoy(b) * .85, c = OZET_B[b.tur] || "#9aa0a8";
    function yuz(a, renk){ x.fillStyle = renk; x.beginPath(); x.moveTo(a[0][0], a[0][1]); for(var i = 1; i < a.length; i++) x.lineTo(a[i][0], a[i][1]); x.closePath(); x.fill(); }
    yuz([[w.x, w.y], [s.x, s.y], [s.x, s.y - h], [w.x, w.y - h]], tonla(c, .72));
    yuz([[s.x, s.y], [e.x, e.y], [e.x, e.y - h], [s.x, s.y - h]], tonla(c, .88));
    yuz([[n.x, n.y - h], [e.x, e.y - h], [s.x, s.y - h], [w.x, w.y - h]], OZET_CATI[b.tur] ? OZET_CATI[b.tur] : tonla(c, 1.12));
  });
}
function ozetRotalar(x, t){
  if(dunya.cizim){ var c = dunya.cizim; (c.o.rotalar || []).forEach(function(z){ rotaGoster(x, z, t, false, true); }); if(c.n.length > 1) rotaGoster(x, { tip:c.tip, n:c.n }, t, true); return; }
  var o = dunya.secili; if(o && dunya.kar.indexOf(o) >= 0) (o.rotalar || []).forEach(function(z){ rotaGoster(x, z, t, z === o.rota, z !== o.rota); });
}
function ozetCiz(x, k, d, c, alfa){
  if(!dunya.ozet) dunya.ozet = ozetKur();
  x.save(); x.globalAlpha = alfa; x.imageSmoothingEnabled = k.z * d * OZ < 1.6; x.drawImage(dunya.ozet, dunya.ozet.ozx, dunya.ozet.ozy, dunya.ozet.width * OZ, dunya.ozet.height * OZ); x.imageSmoothingEnabled = true; ozetBinalar(x);
  dunya.kar.forEach(function(o){ if(o.icerde) return; var p = izo(o.x, o.y), r = 5 / k.z; x.fillStyle = "#ffd666"; x.strokeStyle = "#141a3d"; x.lineWidth = 2 / k.z; x.beginPath(); x.arc(p.x, p.y - r, r, 0, 7); x.fill(); x.stroke();
    if(o.ad && k.z > .09){ x.font = "bold " + (11 / k.z) + "px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "bottom"; x.lineWidth = 3 / k.z; x.strokeStyle = "rgba(20,26,60,.8)"; x.strokeText(o.ad, p.x, p.y - r * 2.4); x.fillStyle = "#fff"; x.fillText(o.ad, p.x, p.y - r * 2.4); } });
  x.restore();
}

/* ---------- çizim döngüsü ---------- */
function nesneCiz(x, n, t){
    var p = izo(n.x, n.y), zy = p.y;
    if(n.tur === "agac" || n.tur === "cam"){ var s = SP[n.tur], sc = n.s * .8, sal = Math.sin(t * 1.3 + n.x) * .02; x.save(); x.translate(p.x, zy + 4); x.rotate(sal); x.drawImage(s, -32 * sc, -s.height * sc, 64 * sc, s.height * sc); x.restore(); }
    else if(n.tur === "bina"){ var b = n.b, sp = evSprite(b), q = izo(b.x + b.w / 2, b.y + b.h / 2), ox = q.x - 75, oy = q.y + TH / 2 - 150 + 16, icv = icGoster(x, b, t); if(icv) x.globalAlpha = .42; x.drawImage(sp, ox, oy); x.globalAlpha = 1; if(icv) icUst(x, b, t); var pi = SP["pencere" + b.kat]; x.save(); x.translate(ox, oy); pencereler(x, pi.cx, pi.by, b.kat, isikOrani(b) > .5 || (isikOrani(b) > 0 && hash(b.x, b.y, 12) < isikOrani(b) * 1.6)); x.restore(); if(b.tur === "kafe"){ x.font = "bold 12px system-ui"; x.fillStyle = "#5a2f22"; x.textAlign = "center"; x.fillText("☕ Kafe", q.x, q.y - 92); }
      if(b.tur === "ev") evEtiket(x, b, t, q.x, q.y - (b.kat === 2 ? 150 : 128));
      if(isikOrani(b) > 0) isikEkle(q.x, q.y - 20, 70, "255,205,120"); }
    else if(n.tur === "villa") villaCiz(x, n.b, t);
    else if(n.tur === "lamba") lambaCiz(x, n, t);
    else if(n.tur === "kale" || n.tur === "pota") sporDikCiz(x, n, t);
    else if(n.tur === "bank"){ x.fillStyle = "#8a6045"; x.save(); x.translate(p.x, zy); x.transform(1, .5, 0, 1, 0, 0); x.fillRect(-14, -10, 28, 5); x.fillRect(-14, -18, 28, 4); x.fillStyle = "#6b4a33"; x.fillRect(-12, -5, 3, 7); x.fillRect(9, -5, 3, 7); x.restore(); }
    else if(n.tur === "cicek"){ x.fillStyle = ["#ff8fb0", "#ffe26b", "#ffffff"][n.c]; x.beginPath(); x.arc(p.x - 4, zy - 2, 2.5, 0, 7); x.arc(p.x + 3, zy, 2.5, 0, 7); x.arc(p.x, zy - 5, 2.5, 0, 7); x.fill(); }
    else if(n.tur === "kokorecArka") kokorecCiz(x, n.b, t, false);
    else if(n.tur === "kokorec") kokorecCiz(x, n.b, t, true);
    else if(n.tur === "fabrikaArka") fabrikaCiz(x, n.b, t, false);
    else if(n.tur === "fabrika") fabrikaCiz(x, n.b, t, true);
    else if(n.tur === "asma") asmaCiz(x, n, t);
    else if(n.tur === "cit"){ x.fillStyle = "#7a5233"; x.fillRect(p.x - 2, zy - 16, 4, 16); x.fillStyle = "#946640"; x.fillRect(p.x - 2, zy - 17, 4, 3); }
    else if(n.tur === "tarlaArka"){}
    else if(n.tur === "kamu") kamuCiz(x, n.b, t);
    else if(n.tur === "yuva") yuvaCiz(x, n.b, t);
    else if(n.tur === "semsiye") semsiyeCiz(x, n, t);
    else if(n.tur === "durak") durakCiz(x, n.b, t);
    else if(n.tur === "kapiK") kapiCiz(x, n.b, t);
    else if(n.tur === "kampus") kampusCiz(x, n.b, t);
    else if(n.tur === "saz"){ x.strokeStyle = "#4f8a3a"; x.lineWidth = 1.5; for(var sz = 0; sz < 5; sz++){ x.beginPath(); x.moveTo(p.x - 6 + sz * 3, zy); x.quadraticCurveTo(p.x - 6 + sz * 3 + Math.sin(t + sz) * 2, zy - 10, p.x - 7 + sz * 3.4, zy - 18 - (sz % 2) * 4); x.stroke(); } x.fillStyle = "#6b4a33"; x.fillRect(p.x - 2, zy - 20, 3, 6); }
    else if(n.tur === "nilufer"){ [[0, 0], [10, 4], [-8, 6]].forEach(function(q, i){ x.fillStyle = "#4fae5b"; x.beginPath(); x.ellipse(p.x + q[0], zy + q[1], 5, 2.5, 0, .3, 6.1); x.fill(); if(!i){ x.fillStyle = "#ff9ec2"; x.beginPath(); x.arc(p.x + q[0], zy + q[1] - 1.5, 2, 0, 7); x.fill(); } }); }
    else if(n.tur === "dolap" || n.tur === "atli" || n.tur === "rampa" || n.tur === "masa" || n.tur === "bostan") parkDikCiz(x, n, t);
    else if(n.tur === "tas"){ x.fillStyle = "#a7a39a"; x.beginPath(); x.ellipse(p.x, zy - 3, 7, 4.5, 0, 0, 7); x.fill(); x.fillStyle = "#c4c0b6"; x.beginPath(); x.ellipse(p.x - 2, zy - 5, 3, 2, 0, 0, 7); x.fill(); }
}
function cizDongu(now){
  if(!dunya) return;
  var dt = Math.min(.05, (now - dunya.son) / 1000); dunya.son = now; var t = now / 1000;
  dunya.kar.forEach(function(o){ karakterGuncelle(o, dt); });
  karsilasma(); topGuncelle(dt); (dunya.hayvanlar || []).forEach(function(a){ hayvanGuncelle(a, dt, t); });
  kenarKaydir(dt);
  if(dunya.kamHedef){ var kh = dunya.kamHedef, f = 1 - Math.pow(.004, dt); dunya.kam.x += (kh.x - dunya.kam.x) * f; dunya.kam.y += (kh.y - dunya.kam.y) * f; kameraSinir(); if(Math.abs(kh.x - dunya.kam.x) + Math.abs(kh.y - dunya.kam.y) < 1) dunya.kamHedef = null; }
  var c = dunya.el.querySelector("#dwTuval"), x = c.getContext("2d"), k = dunya.kam, d = dunya.dpr || 1;
  var kar = karanlik(); dunya.isik = [];
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = kar > .25 ? "#0f1533" : SIS; x.fillRect(0, 0, c.width, c.height);
  if(kar > .25){ for(var yi = 0; yi < 90; yi++){ var sxx = hash(yi, 1, 31) * c.width, syy = hash(yi, 2, 31) * c.height, par = .4 + .6 * Math.abs(Math.sin(t * (.5 + hash(yi, 3, 31)) + yi)); x.fillStyle = "rgba(255,255,255," + (par * kar) + ")"; x.fillRect(sxx, syy, 1.6 * d, 1.6 * d); } }
  if(dunya.zoomHedef){ var zh = dunya.zoomHedef, fz = 1 - Math.pow(.01, dt); k.z += (zh - k.z) * fz; if(Math.abs(zh - k.z) < .005){ k.z = zh; dunya.zoomHedef = null; } }
  x.setTransform(d * k.z, 0, 0, d * k.z, c.width / 2 - k.x * d * k.z, c.height / 2 - k.y * d * k.z);
  if(k.z < .36){   // uzaktan: sadece özet harita
    ozetCiz(x, k, d, c, 1); ozetRotalar(x, t);
    if(kar > 0){ x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "rgba(8,12,42," + (kar * .75) + ")"; x.fillRect(0, 0, c.width, c.height); }
    tersKatman(x, c, t);
    dunya.raf = requestAnimationFrame(cizDongu); return;
  }
  var v = gorunur();
  zeminCiz(x, v, t);
  if(tersMi()) damarCiz(x, v); yarikCiz(x, t);
  hedefCiz(x, t, false);
  seciliCiz(x, t, false);
  insaCiz(x, t);
  var aksam = geceMi() || saat() > 18.5, l = [], uzakZoom = k.z < .6;
  for(var py = Math.floor(v.ty0 / 12); py <= Math.floor(v.ty1 / 12); py++) for(var px = Math.floor(v.tx0 / 12); px <= Math.floor(v.tx1 / 12); px++){ var pl = dunya.h.parca[px + "," + py]; if(!pl) continue;
    for(var pi2 = 0; pi2 < pl.length; pi2++){ var n = pl[pi2]; if(uzakZoom && (n.tur === "cicek" || n.tur === "tas")) continue; var p = izo(n.x, n.y); if(p.x < v.x0 - 160 || p.x > v.x1 + 160 || p.y < v.y0 || p.y > v.y1 + 220) continue; l.push({ d:n.x + n.y, n:n }); } }
  dunya.kar.forEach(function(o){ l.push({ d:(dunya.tut && dunya.tut.k === o) ? 1e5 : o.x + o.y + .01, k:o }); });
  (dunya.hayvanlar || []).forEach(function(a){ if(!a.kafeste) l.push({ d:a.x + a.y + .005, hv:a }); });
  Object.keys(dunya.toplar || {}).forEach(function(k2){ var tp = dunya.toplar[k2]; l.push({ d:tp.x + tp.y + .02, top:tp }); });
  l.sort(function(a, b){ return a.d - b.d; });
  l.forEach(function(e){
    if(e.k) return karakterCiz(x, e.k, t);
    if(e.top) return topCiz(x, e.top);
    if(e.hv) return hayvanCiz(x, e.hv, t);
    var n = e.n; if(n.ayna){ var nx = n.x, ny = n.y; n.x = n.x0; n.y = n.y0; try{ aynaCiz(x, n.ayna[0], n.ayna[1], function(){ nesneCiz(x, n, t); }); } finally { n.x = nx; n.y = ny; } return; }
    nesneCiz(x, n, t);
  });
  elEleCiz(x); efektCiz(x);
  hedefCiz(x, t, true);
  seciliCiz(x, t, true);
  hayaletCiz(x, t);
  dunya.kar.forEach(function(o){ if(o.icerde || !arkadaMi(o)) return; x.save(); x.globalAlpha = .45; try{ karakterCiz(x, o, t); }catch(e){} x.restore(); });
  if(dunya.insa) neonSecim(x, t, true);
  sisCiz(x, v);
  if(k.z < .46) ozetCiz(x, k, d, c, (.46 - k.z) / .1);   // yumuşak geçiş
  geceKatmani(x, c, kar, d, k);
  havaCiz(x, c, t);
  tersKatman(x, c, t);
  dunya.raf = requestAnimationFrame(cizDongu);
}

/* ---------- dokunma: gez, yakınlaştır, dokun, tut ---------- */
function ekranDunya(sx, sy){ var k = dunya.kam; return { x:(sx - innerWidth / 2) / k.z + k.x, y:(sy - innerHeight / 2) / k.z + k.y }; }
function kameraSinir(){ var k = dunya.kam; k.x = sinir(k.x, izo(K0, K1).x, izo(K1, K0).x); k.y = sinir(k.y, izo(K0, K0).y, izo(K1, K1).y); }
function kenarKaydir(dt){   // tutarken ekran kenarına gelince harita kayar
  var tu = dunya.tut; if(!tu || tu.sx == null) return;
  var m = 60, vx = 0, vy = 0; if(tu.sx < m) vx = -1; else if(tu.sx > innerWidth - m) vx = 1; if(tu.sy < m + 60) vy = -1; else if(tu.sy > innerHeight - m) vy = 1;
  if(!vx && !vy) return; var h = 420 * dt / dunya.kam.z; dunya.kam.x += vx * h; dunya.kam.y += vy * h; kameraSinir();
  var w = ekranDunya(tu.sx, tu.sy); tu.wx = w.x; tu.wy = w.y;
}
function yerDokun(sx, sy){
  var w = ekranDunya(sx, sy), l = dunya.h.binalar.filter(function(b){ return uzak(b.x + b.w / 2, b.y + b.h / 2) < dunya.r + 1; }).sort(function(a, b){ return (b.x + b.y) - (a.x + a.y); });
  for(var i = 0; i < l.length; i++){ var b = l[i], A = izo(b.x, b.y), B = izo(b.x + b.w, b.y), C = izo(b.x + b.w, b.y + b.h), D = izo(b.x, b.y + b.h), ust = b.tur === "lunapark" ? 110 : b.duz ? 12 : b.tur === "golet" ? 10 : b.tur === "tarla" ? 30 : b.tur === "kampus" ? 120 : b.tur === "fabrika" ? 100 : b.tur === "apartman" ? 150 : 110;
    if(w.x > D.x && w.x < B.x && w.y > A.y - ust && w.y < C.y) return b; }
  return null;
}
function karakterBul(sx, sy){
  var w = ekranDunya(sx, sy), l = dunya.kar.slice().sort(function(a, b){ return (b.x + b.y) - (a.x + a.y); });
  for(var i = 0; i < l.length; i++){ var o = l[i], p = izo(o.x, o.y), ol = olcu(o); if(o.icerde) continue;
    if(w.x > p.x - ol.w / 2 - 6 && w.x < p.x + ol.w / 2 + 6 && w.y > p.y - o.yuk - ol.h - 6 && w.y < p.y + 10) return o; }
  return null;
}
function olaylar(){
  var c = dunya.el.querySelector("#dwTuval"), P = dunya.pt;
  c.addEventListener("contextmenu", function(e){ e.preventDefault(); });
  c.addEventListener("pointerdown", function(e){
    if(SES.ctx && SES.ctx.state !== "running") SES.ctx.resume().catch(function(){});
    try{ c.setPointerCapture(e.pointerId); }catch(er){} dunya.kamHedef = null;
    P[e.pointerId] = { x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY, t0:performance.now() };
    dunya.sonDok = Date.now();   // bu cihaz şu an kullanılıyor → konumlar buradan eşitlenir
    if(e.pointerType === "mouse" && (e.button === 2 || e.button === 1)){ P[e.pointerId].gez = true; return; }   // sağ/orta tuş: sadece haritada gezin
    var ids = Object.keys(P);
    if(ids.length === 2){ clearTimeout(dunya.tutZ); dunya.aday = null; if(dunya.cizim) dunya.cizim.aktif = null; if(dunya.insa){ dunya.insa.yolAktif = null; if(dunya.insa.fircaAktif != null){ dunya.insa.fircaAktif = null; agacYenile(true); sehirKaydet(); } if(dunya.insa.cemberAktif != null){ dunya.insa.cemberAktif = null; dunya.insa.cember = null; } } if(dunya.tut) return; var a = P[ids[0]], b = P[ids[1]]; dunya.pinch = { d:Math.hypot(a.x - b.x, a.y - b.y), z:dunya.kam.z, mx:(a.x + b.x) / 2, my:(a.y + b.y) / 2 }; return; }
    if(dunya.cizim){ if(ids.length === 1){ dunya.cizim.aktif = e.pointerId; dunya.cizim.n = []; cizNokta(e.clientX, e.clientY); } return; }
    if(dunya.insa){ var I0 = dunya.insa;
      if(I0.mod === "yol" && ids.length === 1){ I0.yolAktif = e.pointerId; I0.yolSon = null; yolBoya(e.clientX, e.clientY, true); }
      if((I0.mod === "agac" || I0.mod === "arazi") && ids.length === 1 && I0.agacArac === "firca"){ I0.fircaAktif = e.pointerId; fircaUygula(e.clientX, e.clientY); }
      if(I0.mod === "tasi" && ids.length === 1 && I0.tasiArac === "cember" && !I0.grup){ I0.cemberAktif = e.pointerId; I0.cember = []; cemberNokta(e.clientX, e.clientY); }
      if((I0.mod === "agac" || I0.mod === "arazi") && ids.length === 1 && I0.agacArac === "cember"){ I0.cemberAktif = e.pointerId; I0.cember = []; cemberNokta(e.clientX, e.clientY); }
      return; }
    var o = karakterBul(e.clientX, e.clientY); dunya.aday = o ? { k:o, id:e.pointerId } : null;
    if(o) dunya.tutZ = setTimeout(function(){ if(!dunya || !dunya.aday || dunya.aday.k !== o) return; var p = P[e.pointerId]; if(!p) return;
      var w = ekranDunya(p.x, p.y); dunya.tut = { k:o, id:e.pointerId, wx:w.x, wy:w.y, sx:p.x, sy:p.y, hiz:0, zt:performance.now() };
      o.vy = 0; o.yuk = 0; o.yuruyor = false; o.av = 0; tepki(o, "😲", 1e9); titre(18); ses("karakter_tut"); }, 250);
  });
  c.addEventListener("pointermove", function(e){
    var p = P[e.pointerId]; if(!p) return; var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if(p.gez){ dunya.kam.x -= dx / dunya.kam.z; dunya.kam.y -= dy / dunya.kam.z; kameraSinir(); return; }
    var ids = Object.keys(P), tu = dunya.tut;
    if(tu && tu.id === e.pointerId){ var now = performance.now(), dtm = Math.max(8, now - tu.zt); tu.zt = now; tu.hiz = tu.hiz * .6 + (dx / dtm * 1000) * .4; tu.sx = e.clientX; tu.sy = e.clientY; var w = ekranDunya(e.clientX, e.clientY); tu.wx = w.x; tu.wy = w.y; return; }
    if(dunya.pinch && ids.length === 2){ var a = P[ids[0]], b = P[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; dunya.kam.z = sinir(dunya.pinch.z * d / dunya.pinch.d, Math.min(innerWidth / ((K1 - K0) * TW), innerHeight / ((K1 - K0) * TH)) * .92, 2.4); dunya.zoomHedef = null; dunya.kam.x -= (mx - dunya.pinch.mx) / dunya.kam.z; dunya.kam.y -= (my - dunya.pinch.my) / dunya.kam.z; dunya.pinch.mx = mx; dunya.pinch.my = my; kameraSinir(); return; }
    if(dunya.cizim){ if(dunya.cizim.aktif === e.pointerId) cizNokta(e.clientX, e.clientY); return; }
    if(dunya.insa && dunya.insa.mod === "tasi" && dunya.insa.cemberAktif === e.pointerId){ cemberNokta(e.clientX, e.clientY); return; }
    if(dunya.insa && dunya.insa.mod === "yol"){ if(dunya.insa.yolAktif === e.pointerId) yolBoya(e.clientX, e.clientY, false); return; }
    if(dunya.insa && (dunya.insa.mod === "agac" || dunya.insa.mod === "arazi") && dunya.insa.agacArac !== "tek"){ var I1 = dunya.insa; if(I1.fircaAktif === e.pointerId) fircaUygula(e.clientX, e.clientY); else if(I1.cemberAktif === e.pointerId) cemberNokta(e.clientX, e.clientY); else if(!dunya.pinch){ dunya.kam.x -= dx / dunya.kam.z; dunya.kam.y -= dy / dunya.kam.z; kameraSinir(); } return; }
    if(Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 8){ clearTimeout(dunya.tutZ); dunya.aday = null; }
    dunya.kam.x -= dx / dunya.kam.z; dunya.kam.y -= dy / dunya.kam.z; kameraSinir();
  });
  function bit(e){
    var p = P[e.pointerId]; delete P[e.pointerId]; if(Object.keys(P).length < 2) dunya.pinch = null; if(!p) return;
    if(p.gez) return;
    clearTimeout(dunya.tutZ);
    if(dunya.cizim){ if(dunya.cizim.aktif === e.pointerId){ dunya.cizim.aktif = null; cizimDurum(); } return; }
    if(dunya.insa && dunya.insa.mod === "tasi" && dunya.insa.cemberAktif === e.pointerId){ var I3 = dunya.insa, cl = I3.cember; I3.cemberAktif = null; I3.cember = null;
      if(cl && cl.length >= 4) cokluSec(cl); else if(performance.now() - p.t0 < 350 && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 10) insaDokun(e.clientX, e.clientY); return; }
    if(dunya.insa && (dunya.insa.mod === "agac" || dunya.insa.mod === "arazi") && dunya.insa.agacArac !== "tek"){ var I2 = dunya.insa;
      if(I2.fircaAktif === e.pointerId){ I2.fircaAktif = null; if(I2.agacDegisti){ I2.agacDegisti = false; agacYenile(true); sehirKaydet(); } }
      if(I2.cemberAktif === e.pointerId){ I2.cemberAktif = null; cemberUygula(); }
      return; }
    if(dunya.insa){ var I = dunya.insa; if(I.mod === "yol"){ if(I.yolAktif === e.pointerId){ I.yolAktif = null; if(I.yolDegisti){ I.yolDegisti = false; sehirKaydet(); } } return; }
      if(performance.now() - p.t0 < 350 && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 10) insaDokun(e.clientX, e.clientY); return; }
    var tu = dunya.tut;
    if(tu && tu.id === e.pointerId){ birak(tu); dunya.tut = null; return; }
    var kisa = performance.now() - p.t0 < 300 && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 8;
    if(kisa && dunya.noktaSec){ var ns = dunya.noktaSec, wn = ekranDunya(e.clientX, e.clientY), gn = tersIzo(wn.x, wn.y); dunya.noktaSec = null; dunya.aday = null; ns(gn); return; }
    if(kisa && dunya.kam.z < .46){ var simdi = performance.now();
      if(dunya.sonDok && simdi - dunya.sonDok.t < 380 && Math.hypot(e.clientX - dunya.sonDok.x, e.clientY - dunya.sonDok.y) < 40){ var wz = ekranDunya(e.clientX, e.clientY); dunya.kamHedef = { x:wz.x, y:wz.y }; dunya.zoomHedef = 1; dunya.sonDok = null; dunya.aday = null; return; }
      dunya.sonDok = { t:simdi, x:e.clientX, y:e.clientY }; dunya.aday = null; return; }
    if(dunya.aday && dunya.aday.id === e.pointerId && kisa){ ses("karakter_dokun"); kartAc(dunya.aday.k); }
    else if(!dunya.aday && kisa && !dunya.insa && yarikDokundu(e.clientX, e.clientY)){ yarikKart(); }
    else if(!dunya.aday && kisa){ var hb = hayvanBul(e.clientX, e.clientY); if(hb){ hayvanKartAc(hb); } else { var yb = yerDokun(e.clientX, e.clientY); if(yb) yerKartAc(yb); } }
    dunya.aday = null;
  }
  c.addEventListener("pointerup", bit); c.addEventListener("pointercancel", bit);
  c.addEventListener("wheel", function(e){ e.preventDefault(); dunya.kam.z = sinir(dunya.kam.z * (e.deltaY < 0 ? 1.1 : .9), Math.min(innerWidth / ((K1 - K0) * TW), innerHeight / ((K1 - K0) * TH)) * .92, 2.4); }, { passive:false });
}
function birak(tu){
  var o = tu.k, son = tu.son || uygunYer(o.x, o.y, o);
  o.x = son.x; o.y = son.y; o.hx = o.x; o.hy = o.y; o.bek = 2 + Math.random() * 3;
  var zy = izo(o.x, o.y).y; o.yuk = sinir(zy - (tu.wy + KAR_Y * .88), 0, 160); o.vy = 0;
  if(o.yuk < 1 && son.kaydi) o.yuk = 30;
  tepki(o, o.yuk > 60 ? "😵‍💫" : "🙂", 1500); titre(12); ses(son.kaydi ? "karakter_kayma" : "karakter_birak");
  o.gorev = null; o.icerde = false; o.mekanda = false; o.yolum = null; o._gk = performance.now() - 500;
  if(o.rota){ if(o.rota.tip === "yol"){ var e = yolEnYakin(o.rota, o.x, o.y); if(e.d > .1){ o.ys = null; o.yhs = null; } else { o.ys = e.s; o.yhs = null; } } else if(!icinde(o.x, o.y, o.rota.n)) o.bek = .8; }
  konumYaz(o);
}

/* ---------- seçili karakterin rotası ve bağları ---------- */
function rotaYolu(x, r){
  if(!r || !r.n || r.n.length < 2) return;
  x.beginPath(); r.n.forEach(function(p, i){ var q = izo(p[0], p[1]); if(i) x.lineTo(q.x, q.y); else x.moveTo(q.x, q.y); }); if(r.tip === "alan") x.closePath();
}
function rotaGoster(x, r, t, canli, soluk){
  if(!r || !r.n || r.n.length < 2) return;
  x.save(); x.lineJoin = "round"; x.lineCap = "round"; if(soluk) x.globalAlpha = .75;
  var kz = Math.max(1, .6 / Math.max(.05, dunya.kam.z));   // uzaktayken çizgiler incelmesin
  rotaYolu(x, r);
  if(r.tip === "alan"){ x.fillStyle = canli ? "rgba(232,255,58,.2)" : "rgba(232,255,58,.12)"; x.fill(); }
  x.lineWidth = 11 * kz; x.strokeStyle = "rgba(232,255,58,.28)"; x.stroke();   // parıltı
  x.lineWidth = 5 * kz; x.strokeStyle = "rgba(232,255,58,.55)"; x.stroke();
  x.setLineDash([12 * kz, 7 * kz]); x.lineDashOffset = -t * 22 * kz; x.lineWidth = 2.6 * kz; x.strokeStyle = "#f4ff8a"; x.stroke();
  x.restore();
}
function seciliCiz(x, t, ust){
  if(dunya.cizim){ if(!ust){ var c = dunya.cizim; (c.o.rotalar || []).forEach(function(z){ rotaGoster(x, z, t, false, true); }); if(c.n.length > 1) rotaGoster(x, { tip:c.tip, n:c.n }, t, true); } return; }
  var o = dunya.secili; if(!o || dunya.kar.indexOf(o) < 0) return;
  if(!ust){ (o.rotalar || []).forEach(function(z){ rotaGoster(x, z, t, z === o.rota, z !== o.rota); }); return; }
  (o.rotalar || []).forEach(function(z, i){ var q = izo(z.n[0][0], z.n[0][1]); x.fillStyle = z === o.rota ? "#ffd666" : "rgba(20,26,60,.75)"; x.beginPath(); x.arc(q.x, q.y - 4, 10, 0, 7); x.fill(); x.fillStyle = z === o.rota ? "#2a1d00" : "#fff"; x.font = "bold 11px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(i + 1), q.x, q.y - 3.5); });
  var a = izo(o.x, o.y);
  iliskiler(o).forEach(function(z){
    if(z.b.icerde || o.icerde) return;
    var b = izo(z.b.x, z.b.y);
    x.save(); x.globalAlpha = .9; x.setLineDash(z.t.dav === "uzak" ? [4, 8] : [12, 6]); x.lineDashOffset = -t * 14; x.lineWidth = 3; x.strokeStyle = z.t.renk; x.lineCap = "round";
    x.beginPath(); x.moveTo(a.x, a.y - 30); x.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.y, b.y) - 70, b.x, b.y - 30); x.stroke(); x.restore();
    var mx = (a.x + b.x) / 2, my = (a.y - 30 + b.y - 30) / 4 + (Math.min(a.y, b.y) - 70) / 2;
    x.fillStyle = "#141a3d"; x.beginPath(); x.arc(mx, my, 14, 0, 7); x.fill(); x.lineWidth = 2; x.strokeStyle = z.t.renk; x.stroke();
    x.font = "15px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(z.t.e, mx, my + 1);
  });
}

/* ---------- rota çizme modu ---------- */
function cizNokta(sx, sy){
  var c = dunya.cizim, w = ekranDunya(sx, sy), g = tersIzo(w.x, w.y), d = uzak(g.x, g.y), lim = dunya.r - 1;
  if(d > lim){ g.x = MERKEZ + (g.x - MERKEZ) / d * lim; g.y = MERKEZ + (g.y - MERKEZ) / d * lim; }
  var son = c.n[c.n.length - 1]; if(son && Math.hypot(son[0] - g.x, son[1] - g.y) < .35) return;
  c.n.push([Math.round(g.x * 100) / 100, Math.round(g.y * 100) / 100]);
}
function cizimDurum(){ var b = document.getElementById("dwCizTam"); if(b) b.disabled = !rotaGecerli(dunya.cizim); }
function rotaGecerli(c){
  if(!c || c.n.length < 3) return false;
  if(c.tip === "yol"){ var L = 0; for(var i = 1; i < c.n.length; i++) L += Math.hypot(c.n[i][0] - c.n[i - 1][0], c.n[i][1] - c.n[i - 1][1]); return L >= 2; }
  var a = 0; for(var j = 0, k = c.n.length - 1; j < c.n.length; k = j++) a += (c.n[k][0] + c.n[j][0]) * (c.n[k][1] - c.n[j][1]); if(Math.abs(a / 2) < 2) return false;
  for(var m = 0; m < 80; m++){ var q = alanRastgele(c.n); if(icinde(q.x, q.y, c.n) && bosYer(q.x, q.y)) return true; } return false;
}
function sadelestir(n){ if(n.length <= 80) return n; var adim = n.length / 80, l = []; for(var i = 0; i < 80; i++) l.push(n[Math.floor(i * adim)]); l.push(n[n.length - 1]); return l; }
function rotaCizBasla(o, tip){
  kartKapat(); dunya.secili = o; dunya.cizim = { o:o, tip:tip, n:[], aktif:null };
  var el = document.createElement("div"); el.className = "dwCiz"; el.id = "dwCiz";
  el.innerHTML = '<div><b>' + (tip === "alan" ? "⭕ Gezeceği alanı çiz" : "〰️ Yürüyeceği yolu çiz") + '</b><small>' + (tip === "alan" ? "Parmağını kaldırmadan etrafını çevir" : "Tek çizgi çiz, üstünde ileri geri yürür") + ' · iki parmak: kaydır/yakınlaştır</small></div><div class="dwAniB"><button id="dwCizVaz">Vazgeç</button><button id="dwCizTam" class="dwCizOk" disabled>Tamam</button></div>';
  dunya.el.appendChild(el);
  document.getElementById("dwCizVaz").onclick = function(){ rotaCizBitir(); kartAc(o); };
  document.getElementById("dwCizTam").onclick = function(){
    var c = dunya.cizim; if(!rotaGecerli(c)) return;
    var yeni = { tip:c.tip, n:sadelestir(c.n) }, eski = o.rotalar || [];
    o.rotalar = eski.concat([yeni]); rotaGec(o, yeni); o._rk = performance.now();
    karakterKaydet(o).then(function(){ toast(c.tip === "alan" ? "Alan eklendi ⭕" : "Yol eklendi 〰️"); }).catch(function(){ o.rotalar = eski; rotaGec(o, null); toast("Kaydedilemedi"); });
    rotaCizBitir(); kartAc(o);
  };
}
function rotaCizBitir(){ dunya.cizim = null; var el = document.getElementById("dwCiz"); if(el) el.remove(); }

/* ---------- bilgi kutusu ---------- */
/* kartın üstündeki tutamak: dokun ya da aşağı çek → küçül, yukarı çek → aç */
function tutamakBagla(){
  var k = document.getElementById("dwKart") || document.getElementById("dwInsaP"); if(!k || k.querySelector(".dwTut")) return;
  var t = document.createElement("div"); t.className = "dwTut"; t.innerHTML = "<span></span>"; k.insertBefore(t, k.firstChild);
  var bayrak = k.id === "dwInsaP" ? "insaKucuk" : "kartKucuk"; if(dunya[bayrak]) k.classList.add("kucuk");
  var bas = null;
  t.addEventListener("pointerdown", function(e){ bas = { y:e.clientY, t:performance.now() }; try{ t.setPointerCapture(e.pointerId); }catch(er){} e.preventDefault(); });
  t.addEventListener("pointerup", function(e){ if(!bas) return; var dy = e.clientY - bas.y; bas = null;
    var kucuk = Math.abs(dy) < 12 ? !k.classList.contains("kucuk") : dy > 0; k.classList.toggle("kucuk", kucuk); dunya[bayrak] = kucuk; k.scrollTop = 0; });
}
var ANI_ACIK = {}, ANI_YANLIS = 0, ANI_BEKLE = 0;
function aniSifreSor(baslik){   // kötü anı şifresi: rüya şifresi, hiçbir yerde hatırlanmaz, her seferinde yazılır
  return new Promise(function(ok, no){
    if(typeof kilitli !== "function" || !kilitli()){ toast("Kötü anıları kilitlemek için önce Rüyalar → 🔒 Şifre ayarları'ndan şifre belirle"); return no(); }
    var f = document.getElementById("dwAniF"); if(!f) return no();
    f.innerHTML = '<div class="dwResF"><label>🔒 ' + esc(baslik) + '</label><input id="dwAniS" type="text" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" name="x' + Date.now() + '" placeholder="Rüya şifren" style="-webkit-text-security:disc;text-security:disc"><small id="dwAniSD" style="color:#ff8a5c"></small><div class="dwResB"><button id="dwAniSV">Vazgeç</button><button id="dwAniSK" class="dwCizOk">Aç</button></div></div>';
    var i = document.getElementById("dwAniS"), d = document.getElementById("dwAniSD"); setTimeout(function(){ i.focus(); }, 50);
    function kapat(){ f.innerHTML = ""; }
    document.getElementById("dwAniSV").onclick = function(){ kapat(); no(); };
    function dene(){
      var kalan = Math.ceil((ANI_BEKLE - Date.now()) / 1000); if(kalan > 0){ d.textContent = "Çok fazla yanlış deneme · " + kalan + " sn bekle"; return; }
      var v = i.value; if(!v) return; d.textContent = "Kontrol ediliyor…";
      anahtarTuret(v, R.kilit.salt, R.kilit.iter).then(function(k){ return coz(k, R.kilit.dog); }).then(function(o){ if(o !== "dolphsleep-ok") throw 0; ANI_YANLIS = 0; i.value = ""; kapat(); ok(); })
        .catch(function(){ i.value = ""; ANI_YANLIS++; if(ANI_YANLIS >= 5){ ANI_YANLIS = 0; ANI_BEKLE = Date.now() + 60000; d.textContent = "5 kez yanlış · 1 dakika bekle"; } else d.textContent = "Şifre yanlış"; titre && titre(30); });
    }
    document.getElementById("dwAniSK").onclick = dene; i.onkeydown = function(e){ if(e.key === "Enter") dene(); };
  });
}
/* arkadaş ara: ismini yaz, kamera o kişiye gitsin */
function sade(t){ return kucuk(t).replace(/[çğıöşü]/g, function(c){ return { ç:"c", ğ:"g", ı:"i", ö:"o", ş:"s", ü:"u" }[c]; }).replace(/\s+/g, " ").trim(); }
function araAc(){
  var y = document.getElementById("dwKartYer"); if(!y || !dunya) return; dunya.secili = null;
  y.innerHTML = '<div class="dwKart ac" id="dwKart"><div class="dwBas"><div class="bos"><h3>🔍 Arkadaş ara</h3><small>İsmini yaz, nerede olduğuna götüreyim</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    '<input id="dwAraG" type="search" autocomplete="off" placeholder="İsim yaz…" style="width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:inherit;font:inherit;font-size:16px;margin:4px 0 8px">' +
    '<div class="dwAniL" id="dwAraL"></div></div>';
  tutamakBagla(); document.getElementById("dwKap").onclick = kartKapat;
  var g = document.getElementById("dwAraG"), l = document.getElementById("dwAraL");
  function yer(o){ return o.icerde ? "🏠 evinde" : "🚶 dışarıda"; }
  function ciz(){
    var q = sade(g.value), kar = dunya.kar.filter(function(o){ if(!q) return true; return [o.ad].concat(o.takma ? String(o.takma).split(",") : []).some(function(n){ return sade(n).indexOf(q) >= 0; }); })
      .sort(function(a, b){ var x = sade(a.ad).indexOf(q) === 0 ? 0 : 1, z = sade(b.ad).indexOf(q) === 0 ? 0 : 1; return x - z || String(a.ad).localeCompare(String(b.ad), "tr"); }).slice(0, 30);
    l.innerHTML = kar.length ? kar.map(function(o){ return '<div style="border-left:3px solid ' + (o.renk || "#8a90b8") + ';cursor:pointer" data-git="' + esc(o.id) + '"><span>' + esc(o.ad || "İsimsiz") + '<small>' + yer(o) + '</small></span><b style="color:#ffe08a;font-weight:600">Git ›</b></div>'; }).join("")
      : '<span class="dwBosluk" style="font-size:13px">' + (q ? "Bu dünyada bu isimde kimse yok" : "Bu dünyada henüz kimse yok") + '</span>';
    [].forEach.call(l.querySelectorAll("[data-git]"), function(e){ e.onclick = function(){ var o = karBul(e.getAttribute("data-git")); if(!o) return; if(dunya.kam.z < .7) dunya.zoomHedef = 1; ses("karakter_dokun", .5); kartAc(o); }; });
  }
  g.oninput = ciz; g.onkeydown = function(e){ if(e.key === "Enter"){ var f = l.querySelector("[data-git]"); if(f) f.click(); } };
  ciz(); setTimeout(function(){ g.focus(); }, 60);
}
function kartKapat(){ ANI_ACIK = {}; if(document.getElementById("dwKart")) ses("balon_kapat", .55); var y = document.getElementById("dwKartYer"); if(y) y.innerHTML = ""; if(dunya) dunya.secili = null; }
function etiketler(l, sinif){ l = (l || []).filter(Boolean); return l.length ? l.map(function(t){ return '<span class="' + sinif + '">' + esc(t) + '</span>'; }).join("") : '<span class="dwBosluk">—</span>'; }
function bosOl(v){ return v ? esc(v) : '<span class="dwBosluk">—</span>'; }
function tarihYaz(ts){ try{ return new Date(ts).toLocaleDateString("tr-TR", { day:"numeric", month:"long", year:"numeric" }); }catch(e){ return ""; } }
function kartAc(o){
  if(!dunya.secili || dunya.secili !== o) ANI_ACIK = {};
  if(!document.getElementById("dwKart") && !(SES.son.karakter_dokun && performance.now() - SES.son.karakter_dokun < 200)) ses("balon_ac", .55);
  var y = document.getElementById("dwKartYer"); if(!y) return; dunya.secili = o;
  var fp = izo(o.x, o.y); dunya.kamHedef = { x:fp.x, y:fp.y - 40 + innerHeight * .27 / dunya.kam.z };   // karakter kartın üstünde görünsün
  var et = ETIKET.filter(function(e){ return (o.etiket || []).indexOf(e[0]) >= 0; }).map(function(e){ return e[1]; });
  var anilar = (o.anilar || []).slice().sort(function(a, b){ return b.t - a.t; });
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><img src="' + esc(o.img || VARSAYILAN) + '" alt=""><div class="bos"><h3>' + (o.ad ? esc(o.ad) : '<span class="dwBosluk">İsimsiz</span>') + '</h3><small>' + (o.yakinlik || o.yer ? esc([o.yakinlik, o.yer].filter(Boolean).join(" · ")) : "—") + '</small></div><button class="dwIk" id="dwDuz" aria-label="Düzenle">✏️</button><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    '<small>Tanıtım</small><p>' + bosOl(o.tanit) + '</p>' +
    '<small>Sevdiğim özellikleri</small><div class="dwEt">' + etiketler(o.sev, "dwYes") + '</div>' +
    '<small>Dikkat ettiğim özellikleri</small><div class="dwEt">' + etiketler(o.dikkat, "dwTur") + '</div>' +
    '<div class="dwIzgara"><div><small>Favori içecek</small><br>' + bosOl(o.icecek) + '</div><div><small>Favori yemek</small><br>' + bosOl(o.yemek) + '</div></div>' +
    (et.length ? '<div class="dwEt">' + etiketler(et, "dwNot") + '</div>' : '') +
    '<div class="dwBag" id="dwBag">Rüya ve gün kayıtlarına bakılıyor…</div>' +
    '<div class="dwAni"><small>İlişkiler</small><div class="dwAniL" id="dwIlL">' + (iliskiler(o).length ? iliskiler(o).map(function(z){ return '<div style="border-left:3px solid ' + z.t.renk + '">' + z.t.e + '<span>' + esc(z.t.ad) + ' · <b>' + esc(z.b.ad || "İsimsiz") + '</b></span><button data-il="' + esc(z.b.id) + '" aria-label="Kaldır">✕</button></div>'; }).join("") : '<span class="dwBosluk" style="font-size:13px">Henüz ilişki yok</span>') + '</div>' +
    '<div id="dwIlF"></div><button class="dwIkinci" id="dwIlEkle" style="margin-top:2px">＋ İlişki ekle</button></div>' +
    (o.emir ? '<div class="dwAni" style="border-color:rgba(255,214,102,.4)"><small>📋 Emir · ' + (o.emir.i + 1) + '/' + o.emir.l.length + '</small><p style="margin:4px 0 6px;font-size:14px">' + esc(adimYazi(o.emir.l[Math.min(o.emir.i, o.emir.l.length - 1)])) + '</p><button class="dwIkinci" id="dwEIptal" style="margin:0">✕ Emri iptal et</button></div>' : '') +
    '<div class="dwAniB" style="margin:8px 0 2px"><button id="dwEmir">📋 Emir ver</button><button id="dwGonder">🌀 Başka dünyaya</button></div>' +
    '<div class="dwAniB" style="margin:0 0 2px">' + (o.kus ? '<button id="dwKus">🤝 Barıştık</button>' : '<button id="dwKus">🌑 Ters Dünya\'ya gönder (küs)</button>') + '</div>' +
    '<div class="dwAni"><small>Ev ve iş</small><p style="margin:4px 0 0;font-size:14px;line-height:1.6">' + evIsYazi(o) + '</p><small>Atamak için haritada bir binaya dokun</small></div>' +
    '<div class="dwAni"><small>Alanlar ve yollar</small>' + rotaListe(o) + '<div id="dwRF"></div>' +
    ((o.rotalar || []).length < 6 ? '<div class="dwAniB"><button id="dwRAlan">＋ ⭕ Alan ekle</button><button id="dwRYol">＋ 〰️ Yol ekle</button></div>' : '<small>En fazla 6 alan/yol</small>') + '</div>' +
    '<div class="dwAni"><small>Anılar</small><div class="dwAniL" id="dwAniL">' + (anilar.length ? anilar.map(function(a){ var gz = !a.iyi && !ANI_ACIK[a.id]; return '<div class="' + (a.iyi ? "iyi" : "kotu") + '" data-aid="' + esc(a.id) + '">' + (a.iyi ? "😊" : "😕") + (gz ? '<span class="dwGizli" data-ac="' + esc(a.id) + '"><b>Bu anı gizli tutuluyor, okumak için dokun</b><em>🔒 Kötü anı · okumak için dokun</em><small>' + tarihYaz(a.t) + '</small></span>' : '<span>' + esc(a.metin) + '<small>' + tarihYaz(a.t) + '</small></span>') + '<button data-id="' + esc(a.id) + '" data-kotu="' + (a.iyi ? "" : "1") + '" aria-label="Sil">✕</button></div>'; }).join("") : '<span class="dwBosluk" style="font-size:13px">Henüz anı yok</span>') + '</div>' +
    '<div id="dwAniF"></div><div class="dwAniB" id="dwAniB"><button id="dwAniIyi">＋ 😊 İyi anı</button><button id="dwAniKotu">＋ 😕 Kötü anı</button></div></div></div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); });
  tutamakBagla();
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
  document.getElementById("dwGonder").onclick = function(){ gonderMenu(o); };
  var kb = document.getElementById("dwKus"); if(kb) kb.onclick = function(){
    if(!kb.dataset.emin){ kb.dataset.emin = "1"; kb.textContent = o.kus ? "Barıştınız mı? Tekrar bas 🤝" : "Emin misin? Tekrar bas"; return; }
    kusYap(o, !o.kus); };
  document.getElementById("dwEmir").onclick = function(){ emirFormu(o); };
  var ei = document.getElementById("dwEIptal"); if(ei) ei.onclick = function(){ emirBitir(o, true); toast("Emir iptal edildi"); kartAc(o); };
  var ra = document.getElementById("dwRAlan"); if(ra) ra.onclick = function(){ rotaCizBasla(o, "alan"); };
  var ry = document.getElementById("dwRYol"); if(ry) ry.onclick = function(){ rotaCizBasla(o, "yol"); };
  [].forEach.call(document.querySelectorAll("#dwRL button[data-sil]"), function(b){ b.onclick = function(){
    if(!b.dataset.emin){ b.dataset.emin = "1"; b.textContent = "Sil?"; b.style.color = "#ff8a5c"; return; }
    var i = +b.getAttribute("data-sil"), eski = o.rotalar, z = eski[i]; o.rotalar = eski.filter(function(q, j){ return j !== i; });
    if(z === o.rota) rotaGec(o, null); o._rk = 0;
    karakterKaydet(o).then(function(){ kartAc(o); }).catch(function(){ o.rotalar = eski; toast("Kaydedilemedi"); }); }; });
  [].forEach.call(document.querySelectorAll("#dwRL button[data-saat]"), function(b){ b.onclick = function(){ rotaSaatForm(o, +b.getAttribute("data-saat")); }; });
  [].forEach.call(document.querySelectorAll("#dwIlL button"), function(b){ b.onclick = function(){
    if(!b.dataset.emin){ b.dataset.emin = "1"; b.textContent = "Sil?"; b.style.color = "#ff8a5c"; return; }
    var d = karBul(b.getAttribute("data-il")); if(!d) return;
    iliskiKur(o, d, null).then(function(){ kartAc(o); }).catch(function(){ toast("Kaydedilemedi"); }); }; });
  document.getElementById("dwIlEkle").onclick = function(){ iliskiForm(o); };
  document.getElementById("dwAniIyi").onclick = function(){ aniForm(true); };
  document.getElementById("dwAniKotu").onclick = function(){ aniForm(false); };
  [].forEach.call(document.querySelectorAll("#dwAniL .dwGizli"), function(sp){ sp.onclick = function(){
    var id = sp.getAttribute("data-ac"), a = (o.anilar || []).filter(function(q){ return q.id === id; })[0]; if(!a) return;
    aniSifreSor("Kötü anıyı okumak için şifreni yaz").then(function(){ ANI_ACIK[id] = 1; sp.className = ""; sp.onclick = null; sp.innerHTML = esc(a.metin) + '<small>' + tarihYaz(a.t) + '</small>'; }, function(){});
  }; });
  [].forEach.call(document.querySelectorAll("#dwAniL button"), function(b){ b.onclick = function(){
    var bid = b.getAttribute("data-id"); if(b.dataset.kotu && !ANI_ACIK[bid]){ aniSifreSor("Kötü anıyı silmek için şifreni yaz").then(function(){ ANI_ACIK[bid] = 1; b.dataset.emin = "1"; b.textContent = "Sil?"; b.style.color = "#ff8a5c"; }, function(){}); return; }
    if(!b.dataset.emin){ b.dataset.emin = "1"; b.textContent = "Sil?"; b.style.color = "#ff8a5c"; return; }
    var id = b.getAttribute("data-id"), eski = o.anilar; o.anilar = (o.anilar || []).filter(function(a){ return a.id !== id; });
    karakterKaydet(o).then(function(){ kartAc(o); }).catch(function(){ o.anilar = eski; toast("Silinemedi"); });
  }; });
  bag(o).then(function(b){ var e = document.getElementById("dwBag"); if(!e) return;
    var s = [];
    if(b.ruya == null) s.push('💭 İsim yazınca rüya ve gün kayıtlarınla eşleşir');
    else if(b.kilit) s.push('🔒 Rüyaların kilitli · kaç rüyanda geçtiğini görmek için Rüyalar sekmesinden kilidi aç');
    else { s.push(b.top ? '<a href="#" id="dwRuyaL" style="color:inherit">💭 Bu ay ' + b.ruya + ' · toplam ' + b.top + ' rüyanda geçti ›</a>' : '💭 Henüz hiçbir rüyanda geçmedi'); s.push(b.ort != null ? '🙂 Onu yazdığın günlerde duygun ortalama ' + b.ort.toFixed(1).replace(".", ",") + '/10' : '<small>Gün kayıtlarında henüz adı geçmiyor</small>'); }
    if(b.iyi || b.kotu) s.push('😊 ' + b.iyi + ' iyi · 😕 ' + b.kotu + ' kötü anı');
    e.innerHTML = s.join("<br>");
    var rl = document.getElementById("dwRuyaL"); if(rl) rl.onclick = function(ev){ ev.preventDefault(); ruyaListesi(o, b.liste); }; });
}

function rotaAdi(o, i){ var l = o.rotalar, z = l[i], n = 0; for(var j = 0; j <= i; j++) if(l[j].tip === z.tip) n++; return (z.tip === "alan" ? "⭕ Alan " : "〰️ Yol ") + n; }
function rotaListe(o){
  var l = o.rotalar || [];
  if(!l.length) return '<p style="margin:4px 0 8px;font-size:14px">🌿 Serbest geziyor</p>';
  return '<div class="dwAniL" id="dwRL">' + l.map(function(z, i){ var ak = z === o.rota;
    return '<div style="border-left:3px solid ' + (ak ? "#ffd666" : "rgba(255,255,255,.2)") + '"><b style="min-width:18px">' + (i + 1) + '</b><span>' + rotaAdi(o, i) + '<small>' + (z.bas != null ? "🕐 " + saatYaz(z.bas) + "–" + saatYaz(z.bit) : "Her zaman") + (ak ? " · şu an burada" : "") + '</small></span><button data-saat="' + i + '" aria-label="Saat">🕐</button><button data-sil="' + i + '" aria-label="Sil">✕</button></div>'; }).join("") + '</div>';
}
function rotaSaatForm(o, i){
  var z = o.rotalar[i], f = document.getElementById("dwRF"), her = z.bas == null;
  f.innerHTML = '<label>' + rotaAdi(o, i) + ' ne zaman?</label><div class="dwSec" id="dwRSec"><button type="button" data-h="1" class="' + (her ? "on" : "") + '">Her zaman</button><button type="button" data-h="0" class="' + (her ? "" : "on") + '">Belli saatlerde</button></div>' +
    '<div class="dwResB" id="dwRSaat" style="margin-top:8px;' + (her ? "display:none" : "") + '"><input type="number" id="dwRB" min="0" max="23" value="' + (her ? 8 : z.bas) + '" style="flex:1"><span style="align-self:center">–</span><input type="number" id="dwRE" min="0" max="24" value="' + (her ? 17 : z.bit) + '" style="flex:1"></div>' +
    '<small>Saatli alan o saatte öncelikli olur; saatsizler arasında gidip gelir.</small><div class="dwResB"><button class="dwIkinci" id="dwRVaz">Vazgeç</button><button class="dwAna" id="dwRKay" style="margin:8px 0 0">Kaydet</button></div>';
  [].forEach.call(document.querySelectorAll("#dwRSec button"), function(b){ b.onclick = function(){ [].forEach.call(b.parentNode.querySelectorAll("button"), function(q){ q.classList.remove("on"); }); b.classList.add("on"); document.getElementById("dwRSaat").style.display = b.getAttribute("data-h") === "1" ? "none" : ""; }; });
  document.getElementById("dwRVaz").onclick = function(){ kartAc(o); };
  document.getElementById("dwRKay").onclick = function(){
    var hepsi = document.querySelector("#dwRSec button.on").getAttribute("data-h") === "1", eb = z.bas, ee = z.bit;
    if(hepsi){ delete z.bas; delete z.bit; } else { z.bas = sinir(parseInt(document.getElementById("dwRB").value, 10) || 0, 0, 23); z.bit = sinir(parseInt(document.getElementById("dwRE").value, 10) || 0, 0, 24); }
    o._rk = 0; var bt = this; bt.disabled = true;
    karakterKaydet(o).then(function(){ kartAc(o); }).catch(function(){ z.bas = eb; z.bit = ee; bt.disabled = false; toast("Kaydedilemedi"); });
  };
}
function saatYaz(h){ return (h < 10 ? "0" : "") + h + ":00"; }
function evIsYazi(o){
  var ev = o.ev && yerBul(o.ev), is = o.is && yerBul(o.is.yer), l = [];
  l.push(ev ? "🏠 " + esc(evAdi(ev)) + (o.icerde && o.gorev && o.gorev.tip === "ev" ? " · şu an evinde uyuyor 💤" : "") : '🏠 <span class="dwBosluk">Evi yok</span>');
  if(is){ var b = o.is.bas != null ? o.is.bas : is.bas, e = o.is.bit != null ? o.is.bit : is.bit; l.push(is.e + " " + esc(is.ad) + " · " + saatYaz(b) + "–" + saatYaz(e) + (o.gorev && o.gorev.tip === "is" ? " · şu an işte" : "")); }
  else l.push('💼 <span class="dwBosluk">İşi yok</span>');
  var ok = o.okul && yerBul(o.okul.yer); if(ok){ var ob = o.okul.bas != null ? o.okul.bas : ok.bas, oe = o.okul.bit != null ? o.okul.bit : ok.bit; l.push("🎓 " + esc(ok.ad) + " öğrencisi · " + saatYaz(ob) + "–" + saatYaz(oe) + (o.gorev && o.gorev.tip === "okul" ? " · şu an derste" : "")); }
  return l.join("<br>");
}
/* binaya dokununca: ev sahibi / çalışanlar */
function yerKartAc(b){
  var y = document.getElementById("dwKartYer"); if(!y) return; dunya.secili = null;
  var fp = izo(b.x + b.w / 2, b.y + b.h / 2); dunya.kamHedef = { x:fp.x, y:fp.y - 60 + innerHeight * .27 / dunya.kam.z };
  if(b.yuva) return yuvaKartAc(b);
  if(b.tur === "kapi") return kapiKartAc(b);
  if(b.bilgi){ var dk = Math.ceil((120 - (Date.now() / 1000) % 120) / 60 * 5); y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><div class="bos"><h3>' + b.e + ' ' + esc(b.ad) + '</h3><small>' + (b.tur === "otobus" ? "Sıradaki otobüs yaklaşık " + dk + " dk sonra 🚌" : "Metro her 4 dakikada bir 🚇") + '</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div></div>'; requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); }); tutamakBagla(); document.getElementById("dwKap").onclick = kartKapat; return; }
  var ev = evMi(b), okul = okulMu(b), roller = ev ? [["ev", "Kimin evi? (birden çok seçebilirsin)"]] : okul ? [["okul", "🎓 Kim okuyor?"], ["is", "💼 Kim çalışıyor?"]] : [["is", "Kim çalışıyor?"]];
  var baslik = ev ? b.e + " " + evAdi(b) : b.e + " " + b.ad;
  var aciklama = b.tur === "kokorec" ? "Mutfağı açık: çalışanlar mesai saatinde tezgâhın arkasında, ızgaranın başında olur." : b.tur === "tarla" ? "Şu an: " + MEVSIM_AD[mevsim()] + ". Çalışanlar mesaide asmaların arasında dolaşır." : b.tur === "pist" ? "Atadıkların bu saatlerde pistte tur atar. 🏃 Sabah koşucusu etiketliler her sabah 07–09 arası kendiliğinden gelir." : (b.tur === "futbol" || b.tur === "basket") ? "Atadıkların bu saatlerde sahada top oynar." : okul ? "Öğrenciler ders saatinde, çalışanlar mesaide içeride olur; içeride biri varken bina saydamlaşır." : !ev ? "Çalışanlar mesai saatinde içeri girer; içeride biri varken ne yaptıkları görünür." : "Ev sahipleri gece 23:00'te eve gider, sabah 07:00'de çıkar. 🦉 Gece kuşları dışarıda kalır.";
  function kisi(rol){ return dunya.kar.filter(function(o){ return rol === "ev" ? o.ev === b.k : o[rol] && o[rol].yer === b.k; }); }
  var uyuyan = ev ? sahipler(b).filter(function(o){ return o.icerde; }) : [];
  var html = '<div class="dwKart" id="dwKart"><div class="dwBas"><div class="bos"><h3>' + esc(baslik) + '</h3><small>' + esc(aciklama) + '</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>';
  if(uyuyan.length) html += '<button class="dwAna" id="dwKapi" style="margin:4px 0 6px">🚪 Kapıyı çal <small style="opacity:.7">(' + esc(uyuyan.map(function(o){ return o.ad || "İsimsiz"; }).join(", ")) + ' uyuyor)</small></button>';
  roller.forEach(function(rl){
    var rol = rl[0], sec = kisi(rol).map(function(o){ return o.id; }), ilk = kisi(rol)[0];
    var bas = rol === "okul" ? (b.obas != null ? b.obas : b.bas) : b.bas, bit = rol === "okul" ? (b.obit != null ? b.obit : b.bit) : b.bit;
    if(ilk && rol !== "ev" && ilk[rol].bas != null){ bas = ilk[rol].bas; bit = ilk[rol].bit; }
    html += '<label>' + rl[1] + '</label>' + (dunya.kar.length ? '<div class="dwSec" id="dwYK_' + rol + '">' + dunya.kar.map(function(o){
      var baska = rol === "ev" ? (o.ev && o.ev !== b.k ? " · başka evi var" : "") : (o[rol] && o[rol].yer !== b.k ? (rol === "okul" ? " · başka okulda" : " · başka işte") : "");
      return '<button type="button" data-k="' + esc(o.id) + '" class="' + (sec.indexOf(o.id) >= 0 ? "on" : "") + '">' + esc(o.ad || "İsimsiz") + '<small style="color:inherit;opacity:.6">' + esc(baska) + '</small></button>'; }).join("") + '</div>' : '<p class="dwBosluk">Önce karakter ekle</p>');
    if(rol !== "ev") html += '<div class="dwResB" style="margin-top:6px"><small style="align-self:center;min-width:64px">' + (rol === "okul" ? "Ders" : "Mesai") + '</small><input type="number" id="dwB_' + rol + '" min="0" max="23" value="' + bas + '" style="flex:1"><span style="align-self:center">–</span><input type="number" id="dwE_' + rol + '" min="0" max="24" value="' + bit + '" style="flex:1"></div>';
  });
  html += '<button class="dwAna" id="dwYerKay">Kaydet</button></div>';
  y.innerHTML = html;
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); });
  tutamakBagla();
  document.getElementById("dwKap").onclick = kartKapat;
  var kp = document.getElementById("dwKapi"); if(kp) kp.onclick = function(){ kapiCal(b); yerKartAc(b); };
  [].forEach.call(document.querySelectorAll("#dwKart .dwSec button"), function(bt){ bt.onclick = function(){ bt.classList.toggle("on"); }; });
  document.getElementById("dwYerKay").onclick = function(){
    var degisen = [];
    roller.forEach(function(rl){
      var rol = rl[0], sec = [].map.call(document.querySelectorAll("#dwYK_" + rol + " button.on"), function(z){ return z.getAttribute("data-k"); });
      var mb = rol === "ev" ? 0 : sinir(parseInt(document.getElementById("dwB_" + rol).value, 10) || 0, 0, 23), me = rol === "ev" ? 0 : sinir(parseInt(document.getElementById("dwE_" + rol).value, 10) || 0, 0, 24);
      dunya.kar.forEach(function(o){
        var ic = sec.indexOf(o.id) >= 0, d0 = false;
        if(rol === "ev"){ if(ic && o.ev !== b.k){ o.ev = b.k; d0 = true; } else if(!ic && o.ev === b.k){ delete o.ev; d0 = true; } }
        else { var simdi = o[rol] && o[rol].yer === b.k;
          if(ic){ if(!simdi || o[rol].bas !== mb || o[rol].bit !== me){ o[rol] = { yer:b.k, bas:mb, bit:me }; d0 = true; } }
          else if(simdi){ delete o[rol]; d0 = true; } }
        if(d0){ o._gk = 0; if(degisen.indexOf(o) < 0) degisen.push(o); }
      });
    });
    var bt = this; bt.disabled = true;
    Promise.all(degisen.map(karakterKaydet)).then(function(){ toast(degisen.length ? "Kaydedildi" : "Değişiklik yok"); yerKartAc(b); }).catch(function(){ bt.disabled = false; toast("Kaydedilemedi"); });
  };
}
function iliskiForm(o, secK, secT){
  var digerler = dunya.kar.filter(function(k){ return k !== o; });
  if(!digerler.length){ toast("Önce başka bir karakter ekle"); return; }
  document.getElementById("dwIlEkle").style.display = "none";
  var f = document.getElementById("dwIlF"), turler = TURLER.concat(dunya.turler || []);
  f.innerHTML = '<label>Kiminle?</label><div class="dwSec" id="dwIlK">' + digerler.map(function(k){ return '<button type="button" data-k="' + esc(k.id) + '" class="' + (k.id === secK ? "on" : "") + '">' + esc(k.ad || "İsimsiz") + '</button>'; }).join("") + '</div>' +
    '<label>Ne?</label><div class="dwSec" id="dwIlT">' + turler.map(function(t){ return '<button type="button" data-t="' + esc(t.k) + '" class="' + (t.k === secT ? "on" : "") + '">' + t.e + ' ' + esc(t.ad) + '</button>'; }).join("") + '<button type="button" id="dwYeniTur">＋ Yeni tür</button></div>' +
    '<div id="dwYeniTurF"></div><div class="dwResB"><button class="dwIkinci" id="dwIlVaz">Vazgeç</button><button class="dwAna" id="dwIlKay" style="margin:8px 0 0">Ekle</button></div>';
  function tekSec(id){ [].forEach.call(document.querySelectorAll("#" + id + " button[data-" + (id === "dwIlK" ? "k" : "t") + "]"), function(b){ b.onclick = function(){ [].forEach.call(b.parentNode.querySelectorAll("button"), function(z){ z.classList.remove("on"); }); b.classList.add("on"); }; }); }
  tekSec("dwIlK"); tekSec("dwIlT");
  document.getElementById("dwIlVaz").onclick = function(){ kartAc(o); };
  document.getElementById("dwYeniTur").onclick = function(){
    var yf = document.getElementById("dwYeniTurF"), dav = "yakin";
    yf.innerHTML = '<label>Tür adı</label><input type="text" id="dwTurAd" maxlength="24" placeholder="Oyun kankası"><label>Emoji</label><input type="text" id="dwTurE" maxlength="4" placeholder="🎮">' +
      '<label>Haritada</label><div class="dwSec" id="dwTurD">' + Object.keys(DAV).map(function(k){ return '<button type="button" data-d="' + k + '" class="' + (k === dav ? "on" : "") + '">' + DAV[k].ad + '</button>'; }).join("") + '</div><button class="dwIkinci" id="dwTurKay">Türü kaydet</button>';
    [].forEach.call(document.querySelectorAll("#dwTurD button"), function(b){ b.onclick = function(){ [].forEach.call(b.parentNode.querySelectorAll("button"), function(z){ z.classList.remove("on"); }); b.classList.add("on"); dav = b.getAttribute("data-d"); }; });
    document.getElementById("dwTurKay").onclick = function(){
      var ad = document.getElementById("dwTurAd").value.trim(), e = document.getElementById("dwTurE").value.trim() || "🔗"; if(!ad){ toast("Tür adını yaz"); return; }
      var renkler = ["#b39bff", "#7fe3d4", "#ffa3c7", "#c8e06b", "#9fb8ff"], k = "o" + Date.now().toString(36);
      var t = { k:k, ad:ad, e:e, sel:dav === "uzak" ? "😤" : e, renk:renkler[(dunya.turler || []).length % renkler.length], dav:dav, p:DAV[dav].p };
      dunya.turler = (dunya.turler || []).concat([t]);
      turlerKaydet().catch(function(){ toast("Tür kaydedilemedi"); });
      var kSec = document.querySelector("#dwIlK button.on"); iliskiForm(o, kSec && kSec.getAttribute("data-k"), k);
    };
  };
  document.getElementById("dwIlKay").onclick = function(){
    var kb = document.querySelector("#dwIlK button.on"), tb = document.querySelector("#dwIlT button.on[data-t]");
    if(!kb){ toast("Kiminle olduğunu seç"); return; } if(!tb){ toast("İlişki türünü seç"); return; }
    var d = karBul(kb.getAttribute("data-k")), k = tb.getAttribute("data-t"), b = this; b.disabled = true;
    iliskiKur(o, d, k).then(function(){ var t = turBul(k); tepki(o, t.e, 2000); tepki(d, t.e, 2000); kartAc(o); }).catch(function(){ b.disabled = false; toast("Kaydedilemedi"); });
  };
}

var ORNEK_AD = ["Deniz", "Kaan", "Zeynep", "Arda", "Ece", "Mert", "Defne", "Emir", "Selin", "Can", "Ada", "Yiğit", "Duru", "Kerem", "Nehir", "Barış", "İpek", "Onur", "Lara", "Tuna"];
var PROMPT = "Ekteki fotoğraftaki kişiyi sevimli anime chibi tarzında çiz. Tam boy, ayakta, öne bakan, hafif gülümseyen. Büyük kafa, küçük vücut (yaklaşık 1'e 2 oran). Kalın koyu dış çizgi, yumuşak düz renkler, hafif gölgelendirme. Saçını, yüzünü, gözlüğünü ve kıyafetini fotoğraftaki gibi koru. Arka plan TAMAMEN DÜZ BEYAZ olsun; zemin, gölge, yazı veya başka hiçbir nesne olmasın. Kişi resmin ortasında dursun, başı ve ayakları kesilmesin. Dikey 3:4 oranında tek bir karakter çiz.";
/* ---------- ekle / düzenle ---------- */
function duzenle(o){
  var yeni = !o; o = o || { id:"k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t:Date.now(), etiket:[] };
  var y = document.getElementById("dwKartYer"), img = o.img || "", is = null, gecmis = [];
  function alan(id, et, v, ph){ return '<label for="' + id + '">' + et + '</label><input type="text" id="' + id + '" value="' + esc(v || "") + '" placeholder="' + esc(ph || "") + '" maxlength="80">'; }
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><div class="bos"><h3>' + (yeni ? "Yeni karakter" : "Düzenle") + '</h3><small>Boş bıraktıkların boş görünür · rüya şifrenle şifrelenir</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    '<label>Resim</label><div class="dwOn" id="dwOn"><img src="' + esc(img || VARSAYILAN) + '" alt=""></div><small id="dwResNot">Düz arka planlı chibi resim en iyisi</small>' +
    '<div class="dwResB"><button class="dwIkinci" id="dwResSec">🖼 Resim seç</button><button class="dwIkinci" id="dwGeriAl" disabled>↩ Geri al</button></div><input type="file" id="dwDosya" accept="image/*" hidden>' +
    '<details class="dwRehber"' + (img ? '' : ' open') + '><summary>📸 Karakter resmini nasıl yapacağım?</summary><ol><li>Aşağıdaki talimatı <b>kopyala</b>.</li><li><b>Gemini</b>\'yi aç, kendi (ya da arkadaşının) fotoğrafını ekle, talimatı yapıştırıp gönder.</li><li>Çıkan resmi telefonuna <b>indir</b>.</li><li>Buraya dön, <b>🖼 Resim seç</b> ile yükle. Arka planı ben silerim; iz kalırsa üstüne dokun.</li></ol>' +
    '<div class="dwPrompt" id="dwPrompt">' + esc(PROMPT) + '</div><div class="dwResB"><button class="dwIkinci" id="dwKopya">📋 Talimatı kopyala</button><a class="dwIkinci" href="https://gemini.google.com/app" target="_blank" rel="noopener" style="text-align:center;text-decoration:none;box-sizing:border-box">✨ Gemini\'yi aç</a></div></details>' +
    alan("dwAd", "Adı", o.ad, ORNEK_AD[Math.floor(Math.random() * ORNEK_AD.length)]) + alan("dwTak", "Takma adları (virgülle, isteğe bağlı)", (o.takma || []).join(", "), "Hüso, Hüsocan") + alan("dwYak", "Yakınlığınız", o.yakinlik, "Yakın arkadaş") + alan("dwYer", "Nerede yaşıyor", o.yer, "Manisa") +
    '<label for="dwTan">Tanıtım · nerede tanıştınız</label><textarea id="dwTan" maxlength="400" placeholder="Lisede tanıştık…">' + esc(o.tanit || "") + '</textarea>' +
    alan("dwSev", "Sevdiğim özellikleri (virgülle)", (o.sev || []).join(", "), "Güler yüzlü, esprili") + alan("dwDik", "Dikkat ettiğim özellikleri (virgülle)", (o.dikkat || []).join(", "), "Geç uyur, dağınık") +
    alan("dwIc", "Favori içecek", o.icecek, "Soğuk latte") + alan("dwYe", "Favori yemek", o.yemek, "Mantı") +
    '<label>Etiketler</label><div class="dwSec" id="dwEtk">' + ETIKET.map(function(e){ return '<button type="button" data-e="' + e[0] + '" class="' + ((o.etiket || []).indexOf(e[0]) >= 0 ? "on" : "") + '">' + e[1] + '</button>'; }).join("") + '</div>' +
    '<button class="dwAna" id="dwKay">Kaydet</button>' + (yeni ? '' : '<button class="dwIkinci" id="dwSakla">🙈 Sakla · hiçbir dünyada görünmesin</button><button class="dwIkinci" id="dwSil">🗑 Karakteri sil</button>') + '</div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); });
  tutamakBagla();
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
  document.getElementById("dwKopya").onclick = function(){ var bt = this;
    function oldu(){ bt.textContent = "✓ Kopyalandı"; setTimeout(function(){ bt.textContent = "📋 Talimatı kopyala"; }, 2000); }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(PROMPT).then(oldu, eski); else eski();
    function eski(){ var ta = document.createElement("textarea"); ta.value = PROMPT; document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); oldu(); }catch(e){ toast("Kopyalanamadı, uzun basıp seç"); } ta.remove(); } };
  document.getElementById("dwResSec").onclick = function(){ document.getElementById("dwDosya").click(); };
  document.getElementById("dwDosya").onchange = function(){ var f = this.files && this.files[0]; if(!f) return; dosyaOku(f).then(function(u){ return isHazirla(u, true); }).catch(function(){ not.textContent = "Resim açılamadı"; }); };
  var sk = document.getElementById("dwSakla"); if(sk) sk.onclick = function(){
    if(!sk.dataset.emin){ sk.dataset.emin = "1"; sk.textContent = "Emin misin? Saklanınca hiçbir dünyada ve listede çıkmaz"; return; }
    o.sakli = 1; sk.disabled = true;
    karakterKaydet(o).then(function(){ dunya.kar = dunya.kar.filter(function(k){ return k.id !== o.id; }); SAKLI.push(o); if(dunya.hepsi) dunya.hepsi = dunya.hepsi.filter(function(k){ return k.id !== o.id; });
      if(dunya.secili === o) dunya.secili = null; kartKapat(); toast("🙈 Saklandı"); }).catch(function(){ o.sakli = 0; sk.disabled = false; toast("Kaydedilemedi"); }); };
  var sb = document.getElementById("dwSil"); if(sb) sb.onclick = function(){
    if(!sb.dataset.emin){ sb.dataset.emin = "1"; sb.textContent = "Emin misin? Tekrar bas"; return; }
    karakterSil(o.id).then(function(){ dunya.kar = dunya.kar.filter(function(k){ return k.id !== o.id; });
      dunya.kar.forEach(function(k){ if((k.iliski || []).some(function(r){ return r.id === o.id; })){ k.iliski = k.iliski.filter(function(r){ return r.id !== o.id; }); karakterKaydet(k).catch(function(){}); } }); try{ localStorage.removeItem("dolphsleep.dk3." + o.id); }catch(e){} kartKapat(); toast("Silindi"); }).catch(function(){ toast("Silinemedi"); }); };
  document.getElementById("dwKay").onclick = function(){
    function liste(id){ return document.getElementById(id).value.split(",").map(function(s){ return s.trim(); }).filter(Boolean).slice(0, 12); }
    var v = { id:o.id, t:o.t || Date.now(), ad:document.getElementById("dwAd").value.trim(), yakinlik:document.getElementById("dwYak").value.trim(), yer:document.getElementById("dwYer").value.trim(), tanit:document.getElementById("dwTan").value.trim(),
      sev:liste("dwSev"), dikkat:liste("dwDik"), icecek:document.getElementById("dwIc").value.trim(), yemek:document.getElementById("dwYe").value.trim(),
      etiket:[].map.call(document.querySelectorAll("#dwEtk button.on"), function(b){ return b.getAttribute("data-e"); }), hv:2, img:img, anilar:o.anilar || [], iliski:o.iliski || [], rotalar:o.rotalar || [], ev:o.ev, is:o.is, okul:o.okul,
      takma:document.getElementById("dwTak").value.split(",").map(function(x){ return x.trim(); }).filter(function(x){ return x.length > 1; }).slice(0, 6), kus:o.kus, uzakta:o.uzakta, sakli:o.sakli };
    if(!v.takma.length) delete v.takma; if(!v.kus) delete v.kus; if(!v.uzakta) delete v.uzakta;
    var b = this; b.disabled = true; b.textContent = "Kaydediliyor…";
    karakterKaydet(v).then(function(){
      var k;
      if(yeni){ karakterEkle(v); k = v; tepki(v, "👋", 2200); if(AKTIF !== "ana"){ v._ana = {}; var w0 = dunyaBul(AKTIF); if(w0){ w0.uyeler = (w0.uyeler || []).concat([v.id]); dunyalarKaydet().catch(function(){}); } } }
      else { k = dunya.kar.filter(function(z){ return z.id === o.id; })[0]; if(k){ Object.keys(v).forEach(function(key){ k[key] = v[key]; }); var im = new Image(); im.src = v.img || VARSAYILAN; k._img = im; } }
      if(k) kartAc(k); else kartKapat();
    }).catch(function(e){ console.warn(e); b.disabled = false; b.textContent = "Kaydet"; toast("Kaydedilemedi"); });
  };
}



/* ===================== BERABER: el ele yürü, bankta otur, sarıl, sohbet (Paket 4) ===================== */
var BER_EMOJI = { yuru:["💕", "😊", "🥰"], otur:["💕", "💗", "😌", "🥰"], saril:["🤗"], sohbet:["💬", "😂", "🤔", "😄", "👀"], top:["⚽", "🙌", "😆"], ye:["😋", "🍢", "🥙", "😋"] };
function bosMu(o){ return o && !o.icerde && !o.kapida && !o.gonder && !(dunya.tut && dunya.tut.k === o) && !o.beraber && !o.emir; }
function beraberBasla(a, b, tip, sure, zorla, nokta){
  if(!a || !b || a === b || dunya.kar.indexOf(b) < 0) return false;
  if(!zorla && (!bosMu(a) || !bosMu(b) || a.gorev || b.gorev || uyuyorMu(a) || uyuyorMu(b))) return false;
  if(zorla){ [a, b].forEach(function(o){ if(o.icerde || o.kapida){ var yb = o.gorev && o.gorev.yer; if(yb){ o.x = yb.kapi[0]; o.y = yb.kapi[1]; } o.icerde = false; o.kapida = 0; } o.gorev = null; o.mekanda = false; o.yolum = null; if(o.tepki && o.tepki.e === "💤") o.tepki = null; }); }
  var bit = performance.now() + sure, n = nokta || { x:(a.x + b.x) / 2, y:(a.y + b.y) / 2 }, bank = null;
  if(tip === "otur"){ var en = 12; dunya.h.nesne.forEach(function(q){ if(q.tur !== "bank") return; var d = Math.hypot(q.x - n.x, q.y - n.y); if(d < en){ en = d; bank = q; } }); if(!bank) tip = "yuru"; }
  if(bank) n = { x:bank.x, y:bank.y + .35 };
  if(tip !== "yuru"){ var q0 = rastgeleYer(n.x, n.y, .1, n); n = bank ? n : q0; }
  var ofs = tip === "otur" ? .28 : tip === "saril" ? .3 : tip === "top" ? 1.1 : .45;
  if(zorla || tip === "saril") ses("kalp_etkilesim", .6, 4000);
  a.beraber = { p:b, tip:tip, bit:bit, lider:true, n:{ x:n.x - ofs, y:n.y + ofs }, zorla:!!zorla };
  b.beraber = { p:a, tip:tip, bit:bit, lider:false, n:{ x:n.x + ofs, y:n.y - ofs }, zorla:!!zorla };
  [a, b].forEach(function(o){ o.hx = o.x; o.hy = o.y; o.ys = null; o.gecis = null; var d = Math.hypot(o.beraber.n.x - o.x, o.beraber.n.y - o.y); o._byol = tip === "yuru" && !o.beraber.lider ? null : d > 3 ? yolBul(o.x, o.y, o.beraber.n.x, o.beraber.n.y) : [[o.beraber.n.x, o.beraber.n.y]]; });
  return true;
}
function beraberBitir(o){ var B = o.beraber; o.beraber = null; o.oturuyor = false; o.sarilma = 0; o._byol = null; o.hx = o.x; o.hy = o.y; o.bek = 1 + Math.random() * 2; if(B && B.p && B.p.beraber && B.p.beraber.p === o) beraberBitir(B.p); }
function yuruYol(o, l, hiz, dt){ if(!l || !l.length) return true; var h = l[0], dx = h[0] - o.x, dy = h[1] - o.y, dd = Math.hypot(dx, dy), st = Math.min(hiz * dt, dd); if(dd > .001){ o.x += dx / dd * st; o.y += dy / dd * st; if(Math.abs(dx - dy) > .01) o.yon = (dx - dy) > 0 ? 1 : -1; } o.yuruyor = true; if(dd < .04) l.shift(); return !l.length; }
function beraberGuncelle(o, dt){
  var B = o.beraber, now = performance.now();
  if(!B || now > B.bit || !B.p || dunya.kar.indexOf(B.p) < 0 || !B.p.beraber || (!B.zorla && (B.p.gorev || B.p.icerde))){ beraberBitir(o); return false; }
  var p = B.p;
  if(B.tip === "yuru"){
    if(B.lider){
      if(!o._byol || !o._byol.length){ var d0 = Math.hypot(p.x - o.x, p.y - o.y); if(d0 > 1.2){ o.yuruyor = false; return true; } var q = rotaUygun(o, o.x + (Math.random() - .5) * 6, o.y + (Math.random() - .5) * 6, 1); o._byol = [[q.x, q.y]]; }
      yuruYol(o, o._byol, .55, dt); if(Math.random() < dt * .12) tepki(o, BER_EMOJI.yuru[Math.floor(Math.random() * 3)], 1300); return true; }
    var hx = p.x + .4, hy = p.y - .4, dx = hx - o.x, dy = hy - o.y, d = Math.hypot(dx, dy);
    if(d > .05){ var sp = Math.min((d > 1 ? 1.2 : .6) * dt, d); o.x += dx / d * sp; o.y += dy / d * sp; o.yuruyor = true; } else o.yuruyor = p.yuruyor;
    o.yon = d > 1 ? ((dx - dy) > 0 ? 1 : -1) : p.yon; return true;
  }
  if(o._byol && o._byol.length){ yuruYol(o, o._byol, .9, dt); return true; }
  o.yuruyor = false;
  var ikisiDe = !p._byol || !p._byol.length;
  o.yon = ((p.x - o.x) - (p.y - o.y)) > 0 ? 1 : -1;   // birbirine dön
  if(!ikisiDe) return true;
  if(B.tip === "otur"){ o.oturuyor = true; if(Math.random() < dt * .25) tepki(o, BER_EMOJI.otur[Math.floor(Math.random() * 4)], 1500); return true; }
  if(B.tip === "saril"){ o.sarilma = 1; if(!o.tepki || o.tepki.e !== "🤗") tepki(o, "🤗", 1500); return true; }
  var l = BER_EMOJI[B.tip] || ["🙂"]; if(B.lider ? Math.random() < dt * .5 : Math.random() < dt * .35) tepki(o, l[Math.floor(Math.random() * l.length)], 1300);
  if(B.tip === "top" && Math.random() < dt * .6){ o.vy = -180; o.yuk = .01; }
  return true;
}
function elEleCiz(x){   // yan yana yürüyen sevgililer: eller arasında pembe çizgi
  dunya.kar.forEach(function(o){ var B = o.beraber; if(!B || !B.lider || B.tip !== "yuru") return; var p = B.p; if(Math.hypot(p.x - o.x, p.y - o.y) > .8) return;
    var a = izo(o.x, o.y), b = izo(p.x, p.y); x.strokeStyle = "#ff7eb6"; x.lineWidth = 2.5; x.lineCap = "round"; x.beginPath(); x.moveTo(a.x + 8, a.y - 30 - (o.yuk || 0)); x.lineTo(b.x - 8, b.y - 30 - (p.yuk || 0)); x.stroke(); });
}

/* ===================== EMİR VER (Paket 4) ===================== */
var BIRLIKTE = [["yuru", "🚶 Yan yana yürü"], ["otur", "🪑 Bankta otur"], ["saril", "🤗 Sarıl"], ["sohbet", "💬 Sohbet et"], ["top", "⚽ Top oyna"], ["ye", "😋 Bir şey ye"]];
function adimYazi(s){
  if(s.t === "git"){ var b = yerBul(s.yer); return "🏃 Git: " + (b ? (evMi(b) ? evAdi(b) : b.ad) : "?"); }
  if(s.t === "nokta") return "📍 İşaretlediğin yere git";
  if(s.t === "kal") return "⏳ " + s.dk + " dk orada kal";
  if(s.t === "birlikte"){ var c = karBul(s.kim), n = BIRLIKTE.filter(function(q){ return q[0] === s.ne; })[0]; return "👥 " + (c ? c.ad || "İsimsiz" : "?") + " ile · " + (n ? n[1] : s.ne); }
  return "?";
}
function emirBitir(o, iptal){ if(o.icerde && o.gorev && o.gorev.k === "emir"){ var b = o.gorev.yer; o.x = b.kapi[0]; o.y = b.kapi[1]; o.icerde = false; } if(o.gorev && o.gorev.k === "emir") o.gorev = null; o.emir = null; o._es = null; o._gk = 0; o.hx = o.x; o.hy = o.y; if(o.beraber && o.beraber.zorla) beraberBitir(o); if(!iptal) tepki(o, "✅", 1600); }
function emirGuncelle(o, dt){
  var E = o.emir; if(!E) return false;
  var s = E.l[E.i]; if(!s){ emirBitir(o); return false; }
  var now = performance.now();
  function sonraki(){ o._es = null; E.i++; }
  if(!o._es){ o._es = { bas:now };
    if(o.icerde && o.gorev && o.gorev.k === "emir" && s.t !== "kal"){ var bb = o.gorev.yer; o.x = bb.kapi[0]; o.y = bb.kapi[1]; o.icerde = false; o.gorev = null; }
    if(s.t === "git"){ var b = yerBul(s.yer); if(!b){ sonraki(); return true; } o._es.b = b; o._es.yol = yolBul(o.x, o.y, b.kapi[0], b.kapi[1]); tepki(o, b.e, 1500); }
    if(s.t === "nokta") o._es.yol = yolBul(o.x, o.y, s.x, s.y);
    if(s.t === "birlikte"){ var c = karBul(s.kim); if(!c){ sonraki(); return true; } if(c.emir){ c.emir = null; c._es = null; } if(c.beraber) beraberBitir(c); if(o.beraber) beraberBitir(o);
      var sure = s.ne === "saril" ? 4000 : s.ne === "yuru" ? 60000 : 45000; beraberBasla(o, c, s.ne, sure, true, { x:o.x, y:o.y }); o._es.ber = true; tepki(c, "📩", 1500); }
  }
  if(s.t === "git" || s.t === "nokta"){
    if(yuruYol(o, o._es.yol, .95, dt)){ o.yuruyor = false;
      var n2 = E.l[E.i + 1], b2 = o._es.b;
      if(b2 && n2 && n2.t === "kal" && !b2.duz && !b2.bilgi && b2.tur !== "kapi" && !b2.yuva){ o.gorev = { k:"emir", yer:b2, tip:"misafir" }; iceriGir(o, b2); }
      sonraki(); }
    return true; }
  if(s.t === "kal"){
    if(now - o._es.bas > s.dk * 60000){ sonraki(); return true; }
    if(o.icerde && o.gorev && o.gorev.k === "emir") icHareket(o, o.gorev.yer, dt); else { o.yuruyor = false; if(Math.random() < dt * .05) tepki(o, ["⏳", "🙂", "🎵"][Math.floor(Math.random() * 3)], 1200); }
    return true; }
  if(s.t === "birlikte"){ if(!o.beraber){ sonraki(); return true; } beraberGuncelle(o, dt); return true; }
  sonraki(); return true;
}
function emirFormu(o, adimlar){
  var y = document.getElementById("dwKartYer"), l = adimlar || [], ek = null;
  function ciz(){
    var html = '<div class="dwKart ac" id="dwKart"><div class="dwBas"><div class="bos"><h3>📋 ' + esc(o.ad || "İsimsiz") + ' ne yapsın?</h3><small>Adımları sırayla ekle, sonra başlat</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>';
    html += '<div class="dwAniL">' + (l.length ? l.map(function(s, i){ return '<div><b style="min-width:18px">' + (i + 1) + '</b><span>' + esc(adimYazi(s)) + '</span><button data-sil="' + i + '" aria-label="Sil">✕</button></div>'; }).join("") : '<span class="dwBosluk" style="font-size:13px">Henüz adım yok</span>') + '</div>';
    if(ek === "git"){ html += '<label>Nereye gitsin?</label><div class="dwSec" id="dwEG"><button type="button" data-n="1">📍 Haritada seç</button>' + dunya.h.binalar.filter(function(b){ return b.tur !== "tarla" || true; }).map(function(b){ return '<button type="button" data-y="' + esc(b.k) + '">' + b.e + ' ' + esc(evMi(b) ? evAdi(b) : b.ad) + '</button>'; }).join("") + '</div>'; }
    else if(ek === "kal"){ html += '<label>Ne kadar kalsın?</label><div class="dwSec" id="dwEK">' + [1, 5, 10, 20, 30, 60].map(function(d){ return '<button type="button" data-d="' + d + '">' + d + ' dk</button>'; }).join("") + '</div>'; }
    else if(ek && ek.t === "kim"){ html += '<label>Kiminle?</label><div class="dwSec" id="dwEB">' + dunya.kar.filter(function(c){ return c !== o; }).map(function(c){ return '<button type="button" data-k="' + esc(c.id) + '">' + esc(c.ad || "İsimsiz") + '</button>'; }).join("") + '</div>'; }
    else if(ek && ek.t === "ne"){ html += '<label>Ne yapsınlar?</label><div class="dwSec" id="dwEN">' + BIRLIKTE.map(function(q){ return '<button type="button" data-e="' + q[0] + '">' + q[1] + '</button>'; }).join("") + '</div>'; }
    else html += '<div class="dwAniB" style="margin-top:8px"><button id="dwAG">＋ 🏃 Git</button><button id="dwAK">＋ ⏳ Kal</button><button id="dwAB">＋ 👥 Birlikte</button></div>';
    html += '<button class="dwAna" id="dwEBas"' + (l.length ? '' : ' disabled') + '>▶️ Başlat</button><button class="dwIkinci" id="dwEV">Vazgeç</button></div>';
    y.innerHTML = html; tutamakBagla();
    document.getElementById("dwKap").onclick = kartKapat; document.getElementById("dwEV").onclick = function(){ kartAc(o); };
    [].forEach.call(y.querySelectorAll("button[data-sil]"), function(b){ b.onclick = function(){ l.splice(+b.getAttribute("data-sil"), 1); ciz(); }; });
    function bag(id, fn){ var e = document.getElementById(id); if(e) e.onclick = fn; }
    bag("dwAG", function(){ ek = "git"; ciz(); }); bag("dwAK", function(){ ek = "kal"; ciz(); }); bag("dwAB", function(){ ek = { t:"kim" }; ciz(); });
    [].forEach.call(y.querySelectorAll("#dwEG button[data-y]"), function(b){ b.onclick = function(){ l.push({ t:"git", yer:b.getAttribute("data-y") }); ek = null; ses("balon_ac", .4); ciz(); }; });
    [].forEach.call(y.querySelectorAll("#dwEG button[data-n]"), function(b){ b.onclick = function(){ kartKapat(); toast("📍 Haritada bir yere dokun"); dunya.noktaSec = function(g){ l.push({ t:"nokta", x:g.x, y:g.y }); emirFormu(o, l); }; }; });
    [].forEach.call(y.querySelectorAll("#dwEK button"), function(b){ b.onclick = function(){ l.push({ t:"kal", dk:+b.getAttribute("data-d") }); ek = null; ciz(); }; });
    [].forEach.call(y.querySelectorAll("#dwEB button"), function(b){ b.onclick = function(){ ek = { t:"ne", kim:b.getAttribute("data-k") }; ciz(); }; });
    [].forEach.call(y.querySelectorAll("#dwEN button"), function(b){ b.onclick = function(){ l.push({ t:"birlikte", kim:ek.kim, ne:b.getAttribute("data-e") }); ek = null; ciz(); }; });
    bag("dwEBas", function(){ if(!l.length) return;
      if(o.icerde || o.kapida){ var yb = o.gorev && o.gorev.yer; if(yb){ o.x = yb.kapi[0]; o.y = yb.kapi[1]; } o.icerde = false; o.kapida = 0; }
      if(o.beraber) beraberBitir(o); o.gorev = null; o.mekanda = false; o.yolum = null; if(o.tepki && o.tepki.e === "💤") o.tepki = null;
      o.emir = { l:l.slice(), i:0 }; o._es = null; tepki(o, "👍", 1500); ses("komut_onay"); kartAc(o); });
  }
  ciz();
}

/* ===================== DÜNYALAR (Paket 4) ===================== */
function dunyaBaslik(){ var b = document.getElementById("dwDunyalar"); if(b) b.textContent = AKTIF === "ana" ? "🌍" : (dunyaBul(AKTIF) || {}).tip === "kisi" ? "🏡" : "👥"; var e = document.getElementById("dwDAd"); if(!e){ e = document.createElement("div"); e.id = "dwDAd"; e.className = "dwDAd"; dunya.el.appendChild(e); } e.textContent = dunyaAdi(AKTIF); }
function sakliListe(){
  var y = document.getElementById("dwKartYer"); if(!y) return;
  y.innerHTML = '<div class="dwKart ac" id="dwKart"><div class="dwBas"><div class="bos"><h3>🙈 Saklananlar</h3><small>Hiçbir dünyada ve listede görünmezler</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div><div class="dwAniL">' +
    SAKLI.map(function(o){ return '<div style="border-left:3px solid rgba(255,255,255,.2)"><span>' + esc(o.ad || "İsimsiz") + '</span><button data-geri="' + esc(o.id) + '" style="font-size:13px;color:#ffe08a">Geri getir</button></div>'; }).join("") +
    '</div><button class="dwIkinci" id="dwRGeri" style="width:100%;margin-top:6px">‹ Dünyalar</button></div>';
  tutamakBagla(); document.getElementById("dwKap").onclick = kartKapat; document.getElementById("dwRGeri").onclick = dunyaMenu;
  [].forEach.call(y.querySelectorAll("button[data-geri]"), function(b){ b.onclick = function(){
    var o = SAKLI.filter(function(q){ return q.id === b.getAttribute("data-geri"); })[0]; if(!o) return; b.disabled = true; delete o.sakli;
    karakterKaydet(o).then(function(){ SAKLI = SAKLI.filter(function(q){ return q !== o; }); toast("Geri geldi · dünyayı yeniden açınca görünür"); sakliListe(); }).catch(function(){ o.sakli = 1; b.disabled = false; toast("Kaydedilemedi"); }); }; });
}
function dunyaSil(id){
  var eski = DUNYALAR; DUNYALAR = (DUNYALAR || []).filter(function(q){ return q.id !== id; });
  dunyalarKaydet().then(function(){ ["_sehir_", "_durum_", "_hayvanlar_", "_wk_"].forEach(function(p){ FBS.F.deleteDoc(altRef("dunya", p === "_wk_" ? "_wk_" + id : p + id)).catch(function(){}); }); toast("🗑 Dünya silindi"); if(AKTIF === id) dunyaGec("ana"); else dunyaMenu(); })
    .catch(function(){ DUNYALAR = eski; toast("Silinemedi, internetini kontrol et"); });
}
function dunyaMenu(){
  var y = document.getElementById("dwKartYer"); if(!y) return; dunya.secili = null;
  var l = [{ id:"ana" }, { id:"ters" }].concat(DUNYALAR || []);
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><div class="bos"><h3>Dünyalar</h3><small>Şu an: ' + esc(dunyaAdi(AKTIF)) + '</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div><div class="dwAniL">' +
    l.map(function(w){ var uy = w.id === "ana" ? "Herkes" : w.id === "ters" ? (dunya.kusSay || 0) + " küs · karanlık yansıma" : (w.uyeler || []).length + " kişi"; return '<div style="border-left:3px solid ' + (w.id === AKTIF ? "#ffd666" : "rgba(255,255,255,.2)") + '"><span><b>' + esc(dunyaAdi(w.id)) + '</b><small>' + esc(uy) + '</small></span>' + (w.id === AKTIF ? '<small style="align-self:center">buradasın</small>' : '<button data-git="' + esc(w.id) + '" style="font-size:13px;color:#ffe08a">Git ›</button>') + (w.id !== "ana" && w.id !== "ters" ? '<button data-duz="' + esc(w.id) + '" aria-label="Düzenle">✏️</button><button data-wsil="' + esc(w.id) + '" aria-label="Sil">🗑</button>' : '') + '</div>'; }).join("") +
    '</div><div class="dwAniB"><button id="dwYK">＋ 🏡 Karakter dünyası</button><button id="dwYG">＋ 👥 Grup dünyası</button></div>' +
    (SAKLI.length ? '<button class="dwIkinci" id="dwSakliL" style="width:100%;margin-top:6px;opacity:.6;font-size:12.5px">🙈 Saklananlar</button>' : '') + '</div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); }); tutamakBagla();
  document.getElementById("dwKap").onclick = kartKapat;
  [].forEach.call(y.querySelectorAll("button[data-git]"), function(b){ b.onclick = function(){ dunyaGec(b.getAttribute("data-git")); }; });
  [].forEach.call(y.querySelectorAll("button[data-duz]"), function(b){ b.onclick = function(){ dunyaFormu(dunyaBul(b.getAttribute("data-duz"))); }; });
  [].forEach.call(y.querySelectorAll("button[data-wsil]"), function(b){ b.onclick = function(){
    if(!b.dataset.emin){ b.dataset.emin = "1"; b.textContent = "Sil?"; b.style.color = "#ff8a5c"; titre(15); return; }
    b.disabled = true; dunyaSil(b.getAttribute("data-wsil")); }; });
  document.getElementById("dwYK").onclick = function(){ dunyaFormu(null, "kisi"); };
  var sl = document.getElementById("dwSakliL"); if(sl) sl.onclick = sakliListe;
  document.getElementById("dwYG").onclick = function(){ dunyaFormu(null, "grup"); };
}
function tumKarakterler(){   // tüm dünyalardaki karakterler (menüde seçmek için)
  return FBS.F.getDocs(kolRef()).then(function(q){ return Promise.all(q.docs.filter(function(d){ return d.id.charAt(0) !== "_"; }).map(function(d){ var v = d.data() || {}; var oku = v.enc ? (KRIPTO.key ? coz(KRIPTO.key, v.enc).catch(function(){ return null; }) : Promise.resolve(null)) : Promise.resolve(v.acik ? JSON.parse(v.acik) : null); return oku.then(function(o){ if(o) o.id = d.id; return o; }); })); }).then(function(l){ return l.filter(function(o){ return o && !o.sakli; }); });
}
function dunyaFormu(w, tip){
  var y = document.getElementById("dwKartYer"), yeni = !w; w = w ? JSON.parse(JSON.stringify(w)) : { id:"w" + Date.now().toString(36), tip:tip, ad:"", uyeler:[], sahip:null, t:Date.now() };
  y.innerHTML = '<div class="dwKart ac" id="dwKart"><div class="dwBas"><div class="bos"><h3>Yükleniyor…</h3></div></div></div>';
  tumKarakterler().then(function(hepsi){
    function ciz(){
      y.innerHTML = '<div class="dwKart ac" id="dwKart"><div class="dwBas"><div class="bos"><h3>' + (yeni ? (w.tip === "kisi" ? "Yeni karakter dünyası" : "Yeni grup dünyası") : "Dünyayı düzenle") + '</h3><small>' + (w.tip === "kisi" ? "Bir karakterin kendi küçük dünyası; istersen başkalarını da ekle" : "Bir grubun hatıra dünyası (örn. Lise kankaları)") + '</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
        (w.tip === "kisi" ? '<label>Kimin dünyası?</label><div class="dwSec" id="dwWS">' + hepsi.map(function(o){ return '<button type="button" data-k="' + esc(o.id) + '" class="' + (w.sahip === o.id ? "on" : "") + '">' + esc(o.ad || "İsimsiz") + '</button>'; }).join("") + '</div>' : '<label for="dwWA">Dünyanın adı</label><input type="text" id="dwWA" maxlength="30" value="' + esc(w.ad || "") + '" placeholder="Lise kankaları">') +
        '<label>Bu dünyada kimler var?</label><div class="dwSec" id="dwWU">' + hepsi.map(function(o){ return '<button type="button" data-k="' + esc(o.id) + '" class="' + ((w.uyeler || []).indexOf(o.id) >= 0 ? "on" : "") + '">' + esc(o.ad || "İsimsiz") + '</button>'; }).join("") + '</div>' +
        '<small>Karakterler büyük dünyada da kalır; buradaki evleri, işleri ve alanları ayrıdır.</small><button class="dwAna" id="dwWK">' + (yeni ? "Oluştur ve git" : "Kaydet") + '</button>' + (yeni ? '' : '<button class="dwIkinci" id="dwWSil">🗑 Dünyayı sil</button>') + '</div>';
      tutamakBagla(); document.getElementById("dwKap").onclick = kartKapat;
      [].forEach.call(y.querySelectorAll("#dwWS button"), function(b){ b.onclick = function(){ w.sahip = b.getAttribute("data-k"); if((w.uyeler || []).indexOf(w.sahip) < 0) w.uyeler = (w.uyeler || []).concat([w.sahip]); ciz(); }; });
      [].forEach.call(y.querySelectorAll("#dwWU button"), function(b){ b.onclick = function(){ var id = b.getAttribute("data-k"), i = w.uyeler.indexOf(id); if(i >= 0) w.uyeler.splice(i, 1); else w.uyeler.push(id); b.classList.toggle("on"); }; });
      var sl = document.getElementById("dwWSil"); if(sl) sl.onclick = function(){ if(!sl.dataset.emin){ sl.dataset.emin = "1"; sl.textContent = "Emin misin? Bu dünyanın şehri silinir"; return; }
        dunyaSil(w.id); };
      document.getElementById("dwWK").onclick = function(){
        if(w.tip === "kisi"){ if(!w.sahip){ toast("Kimin dünyası olduğunu seç"); return; } var sa = hepsi.filter(function(o){ return o.id === w.sahip; })[0]; w.ad = (sa && sa.ad ? iyelik(sa.ad) : "İsimsiz") + " dünyası"; }
        else { w.ad = document.getElementById("dwWA").value.trim() || "Grup dünyası"; }
        DUNYALAR = (DUNYALAR || []).filter(function(q){ return q.id !== w.id; }).concat([w]);
        var bt = this; bt.disabled = true;
        dunyalarKaydet().then(function(){ if(yeni) dunyaGec(w.id); else if(w.id === AKTIF){ bulutGecis(function(){ sok(); acIcerik(); }); } else dunyaMenu(); }).catch(function(){ bt.disabled = false; toast("Kaydedilemedi"); });
      };
    }
    ciz();
  }).catch(function(){ toast("Karakterler okunamadı"); kartKapat(); });
}
/* kapı köprü: başka dünyaya geçit */
function kapiCiz(x, b, t){
  var p = izo(b.x + .5, b.y + .5), zk = dunya.h.z;
  var A = izo(b.x, b.y), B = izo(b.x + 1, b.y), C = izo(b.x + 1, b.y + 1), D = izo(b.x, b.y + 1);
  cokgen(x, [A, B, C, D], "#a8774b"); x.strokeStyle = "rgba(60,35,20,.4)"; x.lineWidth = 1; x.beginPath(); for(var i = 1; i < 5; i++){ var u = i / 5; x.moveTo(A.x + (D.x - A.x) * u, A.y + (D.y - A.y) * u); x.lineTo(B.x + (C.x - B.x) * u, B.y + (C.y - B.y) * u); } x.stroke();
  x.fillStyle = "#8a929e"; x.fillRect(p.x - 18, p.y - 46, 6, 46); x.fillRect(p.x + 12, p.y - 46, 6, 46);
  x.strokeStyle = "#8a929e"; x.lineWidth = 6; x.beginPath(); x.arc(p.x, p.y - 46, 15, Math.PI, 0); x.stroke();
  var g = x.createRadialGradient(p.x, p.y - 30, 2, p.x, p.y - 30, 18); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(.4, "rgba(180,140,255,.85)"); g.addColorStop(1, "rgba(90,60,220,.55)");
  x.fillStyle = g; x.beginPath(); x.ellipse(p.x, p.y - 30, 12, 16 + Math.sin(t * 2) * 1.5, 0, 0, 7); x.fill();
  x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 1.5; for(var k = 0; k < 3; k++){ x.beginPath(); x.ellipse(p.x, p.y - 30, 9 - k * 3, 12 - k * 4, t * (1 + k * .5), .3, 4.5); x.stroke(); }
  for(var s2 = 0; s2 < 5; s2++){ var a = t * 1.5 + s2 * 1.3; x.fillStyle = "rgba(220,200,255," + (.5 + .5 * Math.sin(a * 2)) + ")"; x.fillRect(p.x + Math.cos(a) * 20 - 1, p.y - 30 + Math.sin(a) * 22 - 1, 2, 2); }
  var hd = b.hedef ? dunyaAdi(b.hedef) : "Hedef seçilmedi"; x.font = "bold 10px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; var tw = x.measureText(hd).width + 14; x.fillStyle = "rgba(20,26,60,.78)"; x.beginPath(); if(x.roundRect) x.roundRect(p.x - tw / 2, p.y - 76, tw, 16, 8); else x.rect(p.x - tw / 2, p.y - 76, tw, 16); x.fill(); x.fillStyle = "#e0d4ff"; x.fillText(hd, p.x, p.y - 67.5);
  if(karanlik() > 0) isikEkle(p.x, p.y - 28, 60, "170,130,255");
}
function kapiKartAc(b){
  var y = document.getElementById("dwKartYer"); if(!y) return; dunya.secili = null;
  var l = [{ id:"ana" }].concat(DUNYALAR || []).filter(function(w){ return w.id !== AKTIF; });
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><div class="bos"><h3>🌀 Dünya kapısı</h3><small>' + (b.hedef ? "Açıldığı yer: " + esc(dunyaAdi(b.hedef)) : "Kapının hangi dünyaya açılacağını seç") + '</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    (b.hedef ? '<button class="dwAna" id="dwKGec" style="margin:4px 0 8px">🌀 Kapıdan geç</button>' : '') +
    '<label>Nereye açılsın?</label>' + (l.length ? '<div class="dwSec" id="dwKH">' + l.map(function(w){ return '<button type="button" data-w="' + esc(w.id) + '" class="' + (b.hedef === w.id ? "on" : "") + '">' + esc(dunyaAdi(w.id)) + '</button>'; }).join("") + '</div>' : '<p class="dwBosluk">Önce 🌍 menüsünden yeni bir dünya oluştur</p>') + '</div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); }); tutamakBagla();
  document.getElementById("dwKap").onclick = kartKapat;
  var g = document.getElementById("dwKGec"); if(g) g.onclick = function(){ dunyaGec(b.hedef); };
  [].forEach.call(y.querySelectorAll("#dwKH button"), function(bt){ bt.onclick = function(){ var ham = dunya.sehir.binalar.filter(function(q){ return q.k === b.k; })[0]; if(ham){ ham.hedef = bt.getAttribute("data-w"); haritaYenile(); sehirKaydet(); kapiKartAc(yerBul(b.k)); } }; });
}
/* karakteri kapıdan başka dünyaya gönder */
function gonderMenu(o){
  var y = document.getElementById("dwKartYer"), l = [{ id:"ana" }].concat(DUNYALAR || []).filter(function(w){ return w.id !== AKTIF; });
  y.innerHTML = '<div class="dwKart ac" id="dwKart"><div class="dwBas"><div class="bos"><h3>🌀 ' + esc(o.ad || "İsimsiz") + ' nereye gitsin?</h3><small>En yakın dünya kapısına yürür ve karşıya geçer</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    (l.length ? '<div class="dwSec" id="dwGM">' + l.map(function(w){ return '<button type="button" data-w="' + esc(w.id) + '">' + esc(dunyaAdi(w.id)) + '</button>'; }).join("") + '</div>' : '<p class="dwBosluk">Önce 🌍 menüsünden yeni bir dünya oluştur</p>') + '<button class="dwIkinci" id="dwGV">Vazgeç</button></div>';
  tutamakBagla(); document.getElementById("dwKap").onclick = kartKapat; document.getElementById("dwGV").onclick = function(){ kartAc(o); };
  [].forEach.call(y.querySelectorAll("#dwGM button"), function(bt){ bt.onclick = function(){
    var hedef = bt.getAttribute("data-w"), kapilar = dunya.h.binalar.filter(function(b){ return b.tur === "kapi"; });
    if(!kapilar.length){ toast("Bu dünyada kapı yok · Şehri düzenle → Ekle → 🌀 Dünya kapısı"); return; }
    var k = kapilar.filter(function(b){ return b.hedef === hedef; })[0] || kapilar.sort(function(a, c){ return Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(c.x - o.x, c.y - o.y); })[0];
    o.gonder = { hedef:hedef, kapi:k.k }; o.yolum = null; o.gorev = null; o.icerde = false; o.mekanda = false; o.gecisYol = yolBul(o.x, o.y, k.x + .5, k.y + 1.2); tepki(o, "🌀", 2000); kartKapat(); toast((o.ad || "İsimsiz") + " kapıya yürüyor");
  }; });
}
function gonderGuncelle(o, dt){
  if(!o.gonder) return false;
  var l = o.gecisYol;
  if(l && l.length){ var h = l[0], dx = h[0] - o.x, dy = h[1] - o.y, dd = Math.hypot(dx, dy), st = Math.min(.9 * dt, dd); if(dd > .001){ o.x += dx / dd * st; o.y += dy / dd * st; if(Math.abs(dx - dy) > .01) o.yon = (dx - dy) > 0 ? 1 : -1; } o.yuruyor = true; if(dd < .04) l.shift(); return true; }
  // kapıya vardı: karşıya geç
  var hedef = o.gonder.hedef; o.gonder = null; titre(20); toast("✨ " + (o.ad || "İsimsiz") + " kapıdan geçti → " + dunyaAdi(hedef));
  DUNYALAR = DUNYALAR || [];
  if(AKTIF !== "ana"){ var bu = dunyaBul(AKTIF); if(bu) bu.uyeler = (bu.uyeler || []).filter(function(id){ return id !== o.id; }); }
  if(hedef === "ana"){ o.uzakta = null; } else { var w = dunyaBul(hedef); if(w && (w.uyeler || []).indexOf(o.id) < 0) w.uyeler = (w.uyeler || []).concat([o.id]); if(AKTIF === "ana") o.uzakta = hedef; }
  dunyalarKaydet().catch(function(){}); karakterKaydet(o).catch(function(){});
  dunya.kar = dunya.kar.filter(function(z){ return z !== o; });
  return true;
}

/* ===================== TERS DÜNYA (küs olunan arkadaşlar) ===================== */
function kusYap(o, kus){
  kartKapat(); titre(25);
  dunya.efekt = dunya.efekt || []; dunya.efekt.push({ x:o.x, y:o.y, t0:performance.now(), ad:o.ad || "İsimsiz", bat:true });
  o.kus = kus || undefined; if(!kus) delete o.kus;
  if(kus){ o.uzakta = null; (DUNYALAR || []).forEach(function(w){ if(w.uyeler) w.uyeler = w.uyeler.filter(function(id){ return id !== o.id; }); }); dunyalarKaydet().catch(function(){}); }
  o.beraber = null; o.gorev = null; o.emir = null; o.icerde = false; o.mekanda = false;
  dunya.kar.forEach(function(z){ if(z.beraber && z.beraber.p === o) z.beraber = null; });
  karakterKaydet(o).catch(function(){ toast("Kaydedilemedi"); });
  dunya.kar = dunya.kar.filter(function(z){ return z !== o; });
  dunya.kusSay = Math.max(0, (dunya.kusSay || 0) + (kus ? 1 : -1));
  toast(kus ? "🌑 " + (o.ad || "İsimsiz") + " Ters Dünya'ya çekildi" : "🤝 " + (o.ad || "İsimsiz") + " barıştı, büyük dünyaya döndü");
}
function yarikYer(){   // yarığın yeri: merkeze yakın boş bir çim karesi (her açılışta aynı)
  if(!anaHarita()) return null;
  if(dunya.yarik !== undefined) return dunya.yarik;
  var z = dunya.h.z, cx = MERKEZ - 7, cy = MERKEZ + 10;
  for(var r = 0; r < 40; r++) for(var dy = -r; dy <= r; dy++) for(var dx = -r; dx <= r; dx++){
    if(Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; var x = cx + dx, y = cy + dy, k = z[y] && z[y][x];
    if(k && k.t === "cim" && !k.dolu && !k.saha && !k.bina && !k.golet && !(dunya.sehir.yollar || []).some(function(q){ return q === x + "," + y; }) && (function(){   // önü ve yanları da boş olsun (ağaç/bina örtmesin)
      for(var yy = y - 1; yy <= y + 3; yy++) for(var xx = x - 1; xx <= x + 3; xx++){ var q = z[yy] && z[yy][xx]; if(!q || q.dolu || q.bina || q.t === "su" || q.t === "bos") return false; } return true; })()){ dunya.yarik = { x:x, y:y }; return dunya.yarik; }
  }
  dunya.yarik = null; return null;
}
function yarikCiz(x, t){
  var y = yarikYer(); if(!y) return;
  var p = izo(y.x + .5, y.y + .5), n = .75 + Math.sin(t * 2.2) * .25, nk = [[-26, 2], [-15, -4], [-6, 3], [4, -5], [13, 2], [24, -2]];
  x.save(); x.lineCap = "round"; x.lineJoin = "round";
  x.shadowColor = "rgba(255,40,30," + n + ")"; x.shadowBlur = 16;
  x.strokeStyle = "rgba(255,70,55," + (.55 + n * .45) + ")"; x.lineWidth = 4; x.beginPath(); nk.forEach(function(q, i){ i ? x.lineTo(p.x + q[0], p.y + q[1]) : x.moveTo(p.x + q[0], p.y + q[1]); }); x.stroke();
  x.shadowBlur = 0; x.strokeStyle = "rgba(255,230,210,.85)"; x.lineWidth = 1.2; x.stroke();
  for(var i = 0; i < 6; i++){ var a = (t * .6 + i * .17) % 1; x.fillStyle = "rgba(255,120,90," + (1 - a) * .8 + ")"; x.fillRect(p.x - 20 + i * 8 + Math.sin(t + i) * 3, p.y - a * 34, 2, 2); }
  x.restore();
  if(karanlik() > 0) isikEkle(p.x, p.y - 6, 50, "255,60,40");
}
function yarikDokundu(sx, sy){ var y = yarikYer(); if(!y) return false; var w = ekranDunya(sx, sy), g = tersIzo(w.x, w.y); return Math.hypot(g.x - (y.x + .5), g.y - (y.y + .5)) < 1.3; }
function yarikKart(){
  var y = document.getElementById("dwKartYer"); if(!y) return; dunya.secili = null; var n = dunya.kusSay || 0;
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><div class="bos"><h3>' + (tersMi() ? '🌍 Yarık · büyük dünyaya açılıyor' : '🌑 Yarık · Ters Dünya') + '</h3><small>' + (tersMi() ? 'Buradan normal dünyaya dönebilirsin' : (n ? n + ' küs arkadaşın orada' : 'Şu an orada kimse yok')) + '</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    '<button class="dwAna" id="dwYG">' + (tersMi() ? '🌍 Büyük dünyaya dön' : '🌑 Ters Dünya\'ya geç') + '</button></div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); }); tutamakBagla();
  document.getElementById("dwKap").onclick = kartKapat;
  document.getElementById("dwYG").onclick = function(){ dunyaGec(tersMi() ? "ana" : "ters"); };
}
var DAMAR = null;
function damarHazirla(){   // Ters Dünya'nın yerdeki kara damarları (her açılışta aynı)
  var r = rng(777), l = [];
  function dal(x, y, a, u, w, k){ if(!k || w < .6) return; var x2 = x + Math.cos(a) * u, y2 = y + Math.sin(a) * u; l.push([x, y, x2, y2, w]); dal(x2, y2, a + (r() - .5) * 1.1, u * .8, w * .75, k - 1); if(r() < .5) dal(x2, y2, a + (r() < .5 ? -1 : 1) * (.6 + r() * .6), u * .6, w * .6, k - 1); }
  for(var i = 0; i < 70; i++){ var x = MERKEZ + (r() - .5) * 70, y = MERKEZ + (r() - .5) * 70; for(var j = 0; j < 3; j++) dal(x, y, r() * 6.28, .9 + r() * .6, 3.2, 6); }
  DAMAR = l;
}
function damarCiz(x, v){
  if(!DAMAR) damarHazirla();
  x.save(); x.lineCap = "round"; x.strokeStyle = "rgba(22,8,16,.62)";
  for(var i = 0; i < DAMAR.length; i++){ var d = DAMAR[i], a = izo(d[0], d[1]), b = izo(d[2], d[3]);
    if(Math.max(a.x, b.x) < v.x0 || Math.min(a.x, b.x) > v.x1 || Math.max(a.y, b.y) < v.y0 || Math.min(a.y, b.y) > v.y1) continue;
    x.lineWidth = d[4]; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
  x.restore();
}
function efektCiz(x){   // yarığa çekilme
  if(!dunya.efekt || !dunya.efekt.length) return; var n = performance.now();
  dunya.efekt = dunya.efekt.filter(function(e){ var a = (n - e.t0) / 1600; if(a > 1) return false;
    var p = izo(e.x, e.y); x.save(); x.lineCap = "round"; x.shadowColor = "rgba(255,40,30,.9)"; x.shadowBlur = 14; x.strokeStyle = "rgba(255,70,55," + (1 - a) + ")"; x.lineWidth = 4;
    x.beginPath(); x.moveTo(p.x - 22, p.y + 2); x.lineTo(p.x - 9, p.y - 3); x.lineTo(p.x + 2, p.y + 3); x.lineTo(p.x + 13, p.y - 2); x.lineTo(p.x + 22, p.y + 1); x.stroke();
    x.shadowBlur = 0; x.globalAlpha = Math.max(0, 1 - a * 1.4); x.fillStyle = "#1a0d14"; x.beginPath(); x.ellipse(p.x, p.y - 22 + a * 26, 9 * (1 - a * .6), 20 * (1 - a), 0, 0, 7); x.fill();
    x.globalAlpha = 1 - a; x.font = "bold 11px system-ui"; x.textAlign = "center"; x.fillStyle = "#ffd3cc"; x.fillText((e.bat ? "↓ " : "↑ ") + e.ad, p.x, p.y - 52 + a * 10);
    for(var i = 0; i < 8; i++){ var b = (a + i * .12) % 1; x.fillStyle = "rgba(255,110,80," + (1 - b) + ")"; x.fillRect(p.x - 16 + i * 4, p.y - b * 40, 2, 2); }
    x.restore(); return true; });
}
var TERS = { sim:0, simT:0, kul:null };
function tersKatman(x, c, t){   // Ters Dünya: soluk, soğuk, karanlık + kırmızı şimşek + kül
  if(!tersMi()) return;
  var W = c.width, H = c.height, s = dunya.dpr || 1; x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = "saturation"; x.fillStyle = "rgba(128,128,128,.78)"; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = "multiply"; x.fillStyle = "rgb(112,120,150)"; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = "source-over";
  var g = x.createLinearGradient(0, 0, 0, H * .45); g.addColorStop(0, "rgba(150,20,25,.28)"); g.addColorStop(1, "rgba(150,20,25,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H * .45);
  var vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(5,3,10,.55)"); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  // kül
  if(!TERS.kul){ var r = rng(31); TERS.kul = []; for(var i = 0; i < 90; i++) TERS.kul.push([r(), r(), .4 + r() * .8, 1 + r() * 2]); }
  x.fillStyle = "rgba(225,215,212,.75)"; x.beginPath();
  TERS.kul.forEach(function(k, i){ var px = ((k[0] * W + Math.sin(t * .4 + i) * 24 * s) % W + W) % W, py = ((k[1] * H - t * 14 * s * k[2]) % H + H) % H, rr = k[3] * s; x.moveTo(px + rr, py); x.arc(px, py, rr, 0, 7); });
  x.fill();
  // şimşek: 7–15 sn'de bir
  if(!TERS.simT) TERS.simT = t + 4;
  if(t > TERS.simT){ TERS.sim = t; TERS.simT = t + 7 + Math.random() * 8; TERS.yol = []; var sx = W * (.15 + Math.random() * .7), sy = 0; while(sy < H * (.2 + Math.random() * .15)){ TERS.yol.push([sx, sy]); sx += (Math.random() - .5) * 60 * s; sy += (18 + Math.random() * 18) * s; } TERS.yol.push([sx, sy]); }
  var ya = t - TERS.sim;
  if(TERS.yol && ya < .55){ var al = ya < .08 ? 1 : ya < .16 ? .35 : ya < .24 ? .9 : Math.max(0, 1 - (ya - .24) / .31);
    x.fillStyle = "rgba(255,40,40," + al * .14 + ")"; x.fillRect(0, 0, W, H);
    x.save(); x.lineJoin = "round"; x.lineCap = "round"; x.shadowColor = "rgba(255,50,40,1)"; x.shadowBlur = 22 * s; x.strokeStyle = "rgba(255,95,85," + al + ")"; x.lineWidth = 3.5 * s; x.beginPath();
    TERS.yol.forEach(function(q, i){ i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.stroke(); x.restore(); }
}

/* ===================== HAYVANLAR (Paket 2) ===================== */
var HAYVAN = {
  kedi:{ ad:"Kedi", e:"🐈", hiz:.8, cins:[["tekir", "Tekir", "#9a9a92", "#5d5d57"], ["sarman", "Sarman", "#f0a04b", "#c9762a"], ["siyah", "Siyah", "#2c2c34", "#18181e"], ["beyaz", "Beyaz", "#f6f4ef", "#d8d3c8"], ["van", "Van kedisi", "#fbfaf6", "#e8e2d4"], ["british", "British", "#8f9bab", "#6e7a8b"]], ses:["😺", "🐟", "💤", "Miyav"] },
  kopek:{ ad:"Köpek", e:"🐕", hiz:1.1, cins:[["golden", "Golden", "#e3b25e", "#c08a3a"], ["kangal", "Kangal", "#e2cfa4", "#3b2f26"], ["beagle", "Beagle", "#c98a4b", "#f4efe6"], ["labrador", "Labrador", "#2a2a2e", "#17171a"], ["pug", "Pug", "#e6cf9e", "#3b3330"], ["husky", "Husky", "#7f8792", "#f4f4f2"]], ses:["🐾", "🦴", "❤️", "Hav!"] },
  inek:{ ad:"İnek", e:"🐄", hiz:.3, cins:[["alaca", "Siyah-beyaz", "#f6f4ef", "#2a2a2e"], ["kahve", "Kahverengi", "#8a5a3b", "#5e3b25"], ["sari", "Sarı", "#d9a35c", "#b07a35"]], ses:["🌾", "Mööö"] },
  koyun:{ ad:"Koyun", e:"🐑", hiz:.35, cins:[["beyaz", "Beyaz", "#f4f1e8", "#2f2a28"], ["siyah", "Siyah", "#3b3638", "#1e1b1c"], ["krem", "Krem", "#ead9b8", "#4a3c30"]], ses:["🌿", "Meee"] },
  tavuk:{ ad:"Tavuk", e:"🐔", hiz:.5, cins:[["beyaz", "Beyaz", "#f7f5ef", "#e05a4f"], ["kizil", "Kızıl", "#b8582e", "#e05a4f"], ["horoz", "Horoz", "#8f3d2b", "#2f7d55"]], ses:["🌽", "Gıt gıdak"] },
  kus:{ ad:"Kuş", e:"🐦", hiz:2, ucar:true, cins:[["serce", "Serçe", "#a0714a", "#e3cba5"], ["marti", "Martı", "#f7f7f5", "#9aa3ae"], ["guvercin", "Güvercin", "#8f98a6", "#6b9a8a"], ["kanarya", "Kanarya", "#ffd84a", "#f0b81f"], ["mavi", "Muhabbet", "#5bb2d9", "#ffffff"]], ses:["🎵", "Cik cik"] },
  ordek:{ ad:"Ördek", e:"🦆", hiz:.5, yuzer:true, cins:[["yesilbas", "Yeşilbaş", "#8a6a4a", "#2f7d55"], ["beyaz", "Beyaz", "#f7f5ef", "#f0a020"], ["yavru", "Sarı yavru", "#ffd84a", "#f0a020"]], ses:["Vak vak", "💦"] },
  papagan:{ ad:"Papağan", e:"🦜", hiz:1.6, ucar:true, cins:[["yesil", "Yeşil", "#3fae4f", "#e05a4f"], ["ara", "Mavi-sarı", "#2f7fd0", "#ffd84a"], ["kirmizi", "Kırmızı", "#d8342f", "#2f7fd0"]], ses:["🎵", "Merhaba!", "Ateş! 🔥"] }
};
var MAX_HAYVAN = 40;
function cinsBul(a){ var c = HAYVAN[a.tur].cins; for(var i = 0; i < c.length; i++) if(c[i][0] === a.cins) return c[i]; return c[0]; }
function hayvanKaydet(){ return belgeYaz(belgeAd("_hayvanlar"), { liste:(dunya.hayvanlar || []).filter(function(a){ return !a.yabani; }).map(function(a){ return { id:a.id, tur:a.tur, cins:a.cins, ad:a.ad || "", yuva:a.yuva || null, sahip:a.sahip || null }; }) }).catch(function(){ toast("Hayvanlar kaydedilemedi"); }); }
function hayvanMerkez(a){
  var y = a.yuva && yerBul(a.yuva); if(y) return { x:y.kapi[0], y:y.kapi[1], yuva:y };
  var s = a.sahip && karBul(a.sahip); if(s) return { x:s.x, y:s.y };
  return { x:a.ox != null ? a.ox : MERKEZ + 1, y:a.oy != null ? a.oy : MERKEZ + 4 };
}
function hayvanEkle(v){
  var a = Object.assign({}, v); dunya.hayvanlar = dunya.hayvanlar || [];
  var m = hayvanMerkez(a), p = rastgeleYer(m.x, m.y, 1.5, { x:m.x, y:m.y }); a.x = p.x; a.y = p.y; a.ox = a.x; a.oy = a.y; a.hx = a.x; a.hy = a.y;
  a.bek = Math.random() * 2; a.yon = Math.random() < .5 ? 1 : -1; a.z = 0; a.faz = Math.random() * 6; a.tepki = null;
  dunya.hayvanlar.push(a); return a;
}
function hTepki(a, e, ms){ a.tepki = { e:e, bit:performance.now() + (ms || 1500) }; }
function hayvanGuncelle(a, dt, t){
  var T = HAYVAN[a.tur], m = hayvanMerkez(a), y = m.yuva, gece = geceMi();
  a.kafeste = y && y.tur === "kafes";
  if(a.kafeste){ a.x = y.x + .5; a.y = y.y + .5; a.yuruyor = false; if(Math.random() < dt * .08) hTepki(a, T.ses[Math.floor(Math.random() * T.ses.length)], 1400); return; }
  if(T.yuzer){   // ördek: sadece suda yüzer
    var zz = dunya.h.z, suMu = function(px, py){ var tx = Math.floor(px), ty = Math.floor(py); return zz[ty] && zz[ty][tx] && zz[ty][tx].t === "su"; };
    if(!suMu(a.x, a.y)){ var en = suBul(a.x, a.y, 8); if(en){ a.x = en.x; a.y = en.y; a.hx = a.x; a.hy = a.y; } }
    var ux = a.hx - a.x, uy = a.hy - a.y, ud = Math.hypot(ux, uy); a.yuruyor = false;
    if(ud < .05){ a.bek -= dt; if(a.bek <= 0){ if(Math.random() < .2) hTepki(a, T.ses[Math.floor(Math.random() * T.ses.length)], 1300); for(var tr = 0; tr < 12; tr++){ var cx2 = a.x + (Math.random() - .5) * 3, cy2 = a.y + (Math.random() - .5) * 3; if(suMu(cx2, cy2)){ a.hx = cx2; a.hy = cy2; break; } } a.bek = 1 + Math.random() * 3; } return; }
    var us = Math.min(T.hiz * dt, ud), nx2 = a.x + ux / ud * us, ny2 = a.y + uy / ud * us; if(suMu(nx2, ny2)){ a.x = nx2; a.y = ny2; if(Math.abs(ux - uy) > .01) a.yon = (ux - uy) > 0 ? 1 : -1; } else { a.hx = a.x; a.hy = a.y; } return;
  }
  if(T.ucar && !y && !gece){   // serbest kuş: uçar, ara sıra konar
    if(a.konmus > 0){ a.konmus -= dt; a.z = Math.max(0, a.z - dt * 60); a.yuruyor = false; if(a.konmus <= 0){ a.hx = m.x + (Math.random() - .5) * 16; a.hy = m.y + (Math.random() - .5) * 16; } return; }
    a.z = Math.min(60, a.z + dt * 40);
    var fx = a.hx - a.x, fy = a.hy - a.y, fd = Math.hypot(fx, fy);
    if(fd < .2){ if(Math.random() < .4){ a.konmus = 3 + Math.random() * 5; } else { a.hx = m.x + (Math.random() - .5) * 16; a.hy = m.y + (Math.random() - .5) * 16; } return; }
    var fs = Math.min(T.hiz * dt, fd); a.x += fx / fd * fs; a.y += fy / fd * fs; if(Math.abs(fx - fy) > .01) a.yon = (fx - fy) > 0 ? 1 : -1; a.yuruyor = true; return;
  }
  a.z = 0;
  var sahip = a.sahip && karBul(a.sahip), takip = sahip && !sahip.icerde && !gece && (a.tur !== "kedi" || hash(a.id.length, Math.floor(t / 20), 3) < .5);
  if(gece && y){   // gece yuvasının önünde uyur
    var gx = y.kapi[0] + (hash(a.id.length, 1, 2) - .5) * .8 - .3, gy = y.kapi[1] - .3, gd = Math.hypot(gx - a.x, gy - a.y);
    if(gd > .1){ var gs = Math.min(T.hiz * dt, gd); a.x += (gx - a.x) / gd * gs; a.y += (gy - a.y) / gd * gs; a.yuruyor = true; return; }
    a.yuruyor = false; if(!a.tepki || a.tepki.e !== "💤") hTepki(a, "💤", 1e9); return;
  }
  if(a.tepki && a.tepki.e === "💤") a.tepki = null;
  if(takip){ var td = Math.hypot(sahip.x - a.x, sahip.y - a.y); if(td > 1.3){ a.hx = sahip.x - .6 * sahip.yon; a.hy = sahip.y + .4; a.bek = 0; } }
  var dx = a.hx - a.x, dy = a.hy - a.y, d = Math.hypot(dx, dy);
  if(d < .05){ a.yuruyor = false; a.bek -= dt;
    if(a.bek <= 0){ if(Math.random() < .25) hTepki(a, T.ses[Math.floor(Math.random() * T.ses.length)], 1400);
      var r = a.tur === "inek" || a.tur === "koyun" ? 2.5 : 2, q = takip ? { x:sahip.x + (Math.random() - .5) * 1.4, y:sahip.y + (Math.random() - .5) * 1.4 } : rastgeleYer(m.x, m.y, r, { x:a.x, y:a.y });
      a.hx = q.x; a.hy = q.y; a.bek = (a.tur === "inek" || a.tur === "koyun" ? 4 : 1.5) + Math.random() * 4; }
    return; }
  var hz = T.hiz * (takip && d > 1.5 ? 1.8 : 1), st = Math.min(hz * dt, d), nx = a.x + dx / d * st, ny = a.y + dy / d * st;
  if(bosYer(nx, ny) || takip){ a.x = nx; a.y = ny; if(Math.abs(dx - dy) > .01) a.yon = (dx - dy) > 0 ? 1 : -1; a.yuruyor = true; } else { a.hx = a.x; a.hy = a.y; a.bek = .3; }
  if(sahip && takip && Math.hypot(sahip.x - a.x, sahip.y - a.y) < 1 && Math.random() < dt * .05) hTepki(a, "❤️", 1200);
}
function suBul(x0, y0, r){ var zz = dunya.h.z, en = null, ed = 1e9; for(var ty = Math.floor(y0 - r); ty <= Math.ceil(y0 + r); ty++) for(var tx = Math.floor(x0 - r); tx <= Math.ceil(x0 + r); tx++){ if(!zz[ty] || !zz[ty][tx] || zz[ty][tx].t !== "su") continue; var d = Math.hypot(tx + .5 - x0, ty + .5 - y0); if(d < ed){ ed = d; en = { x:tx + .5, y:ty + .5 }; } } return en; }
/* göllere yabani ördek, kıyıya martı (kaydedilmez) */
function yabaniKur(){
  dunya.hayvanlar = (dunya.hayvanlar || []).filter(function(a){ return !a.yabani; });
  var n = 0, zz = dunya.h.z;
  for(var ty = MERKEZ - 40; ty < MERKEZ + 40 && n < 14; ty += 3) for(var tx = MERKEZ - 40; tx < MERKEZ + 40 && n < 14; tx += 3){ var k = zz[ty] && zz[ty][tx]; if(!k || k.t !== "su" || k.deniz || hash(tx, ty, 41) > .12) continue;
    hayvanEkle({ id:"y" + n, tur:"ordek", cins:hash(tx, ty, 42) < .6 ? "yesilbas" : "beyaz", ad:"", yabani:true, ox:tx + .5, oy:ty + .5 }).x = tx + .5; n++; }
  dunya.hayvanlar.forEach(function(a){ if(a.yabani){ a.y = a.oy; a.x = a.ox; a.hx = a.x; a.hy = a.y; } });
  for(var m = 0; m < 4; m++) hayvanEkle({ id:"ym" + m, tur:"kus", cins:"marti", ad:"", yabani:true, ox:MERKEZ - 20 + m * 12, oy:N - 18 });
}
function hayvanBul(sx, sy){
  var w = ekranDunya(sx, sy), l = (dunya.hayvanlar || []).slice().sort(function(a, b){ return (b.x + b.y) - (a.x + a.y); });
  for(var i = 0; i < l.length; i++){ var a = l[i], p = izo(a.x, a.y), boy = a.tur === "inek" ? 34 : a.tur === "kus" || a.tur === "papagan" ? 16 : 22, gen = a.tur === "inek" ? 30 : 18, ust = a.kafeste ? 44 : a.z || 0;
    if(w.x > p.x - gen && w.x < p.x + gen && w.y > p.y - boy - ust - 6 && w.y < p.y + 6 - (a.kafeste ? 20 : 0)) return a; }
  return null;
}
/* hayvan çizimi: sağa bakan, ayaklar yerde (0,0) */
function hayvanCiz(x, a, t, kafesP){
  var p = kafesP || izo(a.x, a.y), c = cinsBul(a), r1 = c[2], r2 = c[3], adim = a.yuruyor ? Math.sin(t * 14 + a.faz) : 0, z = a.z || 0;
  if(!kafesP){ x.fillStyle = "rgba(0,0,0," + (z ? .1 : .18) + ")"; x.beginPath(); x.ellipse(p.x, p.y, a.tur === "inek" ? 18 : 10, a.tur === "inek" ? 5 : 3, 0, 0, 7); x.fill(); }
  var bs = kafesP ? 1 : 1.35; x.save(); x.translate(p.x, p.y - z); x.scale((a.yon || 1) * bs, bs);
  function el(cx, cy, rx, ry, renk){ x.fillStyle = renk; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); }
  function bacak(bx, uz, renk, fz){ x.fillStyle = renk; x.fillRect(bx - 1.3, -uz + (fz > 0 ? -1.5 * fz : 0), 2.6, uz); }
  function goz(gx, gy, r){ x.fillStyle = "#1a1210"; x.beginPath(); x.arc(gx, gy, r || 1.2, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(gx + .4, gy - .4, .45, 0, 7); x.fill(); }
  var T = a.tur;
  if(T === "kedi"){
    var kv = Math.sin(t * 3 + a.faz) * 3;
    x.strokeStyle = r1; x.lineWidth = 2.6; x.lineCap = "round"; x.beginPath(); x.moveTo(-7, -9); x.quadraticCurveTo(-14, -12, -12 + kv * .4, -20); x.stroke();
    bacak(-5, 6, r2, adim); bacak(5, 6, r2, -adim); el(0, -9, 9, 5, r1); bacak(-3, 6, r1, -adim); bacak(7, 6, r1, adim);
    if(a.cins === "tekir"){ x.strokeStyle = r2; x.lineWidth = 1.2; for(var s1 = -4; s1 <= 4; s1 += 3){ x.beginPath(); x.moveTo(s1, -13.5); x.lineTo(s1 + 1, -9); x.stroke(); } }
    el(8, -15, 5.5, 5, r1); x.fillStyle = r1; x.beginPath(); x.moveTo(4, -18); x.lineTo(5, -24); x.lineTo(8, -19); x.closePath(); x.fill(); x.beginPath(); x.moveTo(9, -19.5); x.lineTo(12, -24); x.lineTo(12.5, -18); x.closePath(); x.fill();
    if(a.cins === "van"){ x.fillStyle = "#4fa3e0"; x.beginPath(); x.arc(8, -15.5, 1.2, 0, 7); x.fill(); x.fillStyle = "#e0b84f"; x.beginPath(); x.arc(11.3, -15.5, 1.2, 0, 7); x.fill(); } else { goz(8, -15.5); goz(11.3, -15.5); }
    x.fillStyle = "#e8889a"; x.beginPath(); x.arc(10.2, -13.2, .8, 0, 7); x.fill();
  } else if(T === "kopek"){
    var kuyruk = Math.sin(t * 12 + a.faz) * 4, kucuk = a.cins === "pug" ? .8 : 1;
    x.scale(kucuk, kucuk);
    x.strokeStyle = r1; x.lineWidth = 3; x.lineCap = "round"; x.beginPath(); x.moveTo(-9, -13); x.lineTo(-14, -19 + kuyruk * .4); x.stroke();
    bacak(-6, 9, r1, adim); bacak(6, 9, r1, -adim); el(0, -12, 11, 6, r1);
    if(a.cins === "beagle"){ el(-2, -15, 6, 3.5, "#3b2f26"); el(3, -9, 6, 3, r2); }
    if(a.cins === "husky"){ el(1, -9.5, 8, 3, r2); }
    bacak(-3, 9, r1, -adim); bacak(8, 9, r1, adim);
    el(11, -19, 6.5, 6, r1); el(16, -17, 4, 3, a.cins === "pug" || a.cins === "kangal" ? r2 : a.cins === "husky" ? r2 : r1);
    if(a.cins === "husky") el(11, -17, 4, 3, r2);
    x.fillStyle = "#1a1210"; x.beginPath(); x.arc(19.5, -17.5, 1.4, 0, 7); x.fill();
    x.fillStyle = a.cins === "husky" || a.cins === "kangal" ? r2 : a.cins === "golden" ? "#c08a3a" : a.cins === "pug" ? r2 : r1 === "#2a2a2e" ? "#111" : r2;
    if(a.cins === "husky"){ x.fillStyle = r1; x.beginPath(); x.moveTo(7, -23); x.lineTo(8, -29); x.lineTo(11, -24); x.closePath(); x.fill(); }
    else { x.beginPath(); x.ellipse(8, -19, 2.6, 5, .3, 0, 7); x.fill(); }
    goz(12, -20.5);
    if(a.yuruyor || a.tepki){ x.fillStyle = "#e8889a"; x.fillRect(16.5, -15, 2, 3); }
  } else if(T === "inek"){
    bacak(-11, 12, r1, adim); bacak(9, 12, r1, -adim);
    x.fillStyle = r1; x.beginPath(); if(x.roundRect) x.roundRect(-17, -27, 32, 16, 6); else x.rect(-17, -27, 32, 16); x.fill();
    if(a.cins === "alaca"){ el(-8, -22, 5, 4, r2); el(4, -17, 4, 3, r2); el(9, -24, 3, 2.5, r2); }
    el(-2, -11.5, 4, 2, "#f2a7b4");
    bacak(-14, 12, r1, -adim); bacak(12, 12, r1, adim);
    x.strokeStyle = r1; x.lineWidth = 2; x.beginPath(); x.moveTo(-17, -24); x.quadraticCurveTo(-21, -18, -20, -12); x.stroke();
    var kb = Math.sin(t * 1.2 + a.faz) * (a.yuruyor ? 0 : 2);
    x.fillStyle = a.cins === "alaca" ? r1 : r1; x.beginPath(); if(x.roundRect) x.roundRect(12, -32 + kb, 10, 11, 4); else x.rect(12, -32 + kb, 10, 11); x.fill();
    el(19, -22 + kb, 5, 3.5, "#f2c4b8"); x.fillStyle = "#efe6d2"; x.fillRect(12.5, -35 + kb, 2, 4); x.fillRect(19, -35 + kb, 2, 4);
    goz(17, -28 + kb, 1.3);
  } else if(T === "koyun"){
    bacak(-6, 8, r2, adim); bacak(6, 8, r2, -adim);
    [[-6, -13, 6], [0, -15, 6.5], [6, -13, 6], [-3, -10, 6], [4, -10, 6], [0, -12, 6]].forEach(function(b){ el(b[0], b[1], b[2], b[2] * .85, r1); });
    bacak(-3, 8, r2, -adim); bacak(8, 8, r2, adim);
    var kb2 = Math.sin(t * 1.3 + a.faz) * (a.yuruyor ? 0 : 1.5); el(11, -15 + kb2, 4, 4.5, r2); el(9, -18 + kb2, 3, 2, r1); goz(12, -16 + kb2, 1);
  } else if(T === "tavuk"){
    var ga = !a.yuruyor && Math.sin(t * 6 + a.faz) > .7 ? 4 : 0;
    x.strokeStyle = "#e0a93c"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-1, -5); x.lineTo(-1 + adim, 0); x.moveTo(2, -5); x.lineTo(2 - adim, 0); x.stroke();
    if(a.cins === "horoz"){ ["#2f7d55", "#8f3d2b", "#1f4f8a"].forEach(function(r, i){ x.strokeStyle = r; x.lineWidth = 2.2; x.beginPath(); x.moveTo(-5, -10); x.quadraticCurveTo(-11, -16 - i * 2, -9 - i, -6 - i * 2); x.stroke(); }); }
    else { el(-6, -11, 3, 4, r1); }
    el(0, -9, 7, 5.5, r1); el(5, -15 + ga, 3.8, 3.8, r1);
    x.fillStyle = "#e05a4f"; x.beginPath(); x.arc(4.6, -19 + ga, 1.6, 0, 7); x.arc(6.4, -18.8 + ga, 1.4, 0, 7); x.fill(); el(6.5, -13 + ga, 1, 1.8, "#e05a4f");
    x.fillStyle = "#f0a020"; x.beginPath(); x.moveTo(8.5, -15.5 + ga); x.lineTo(11, -14.5 + ga); x.lineTo(8.5, -13.5 + ga); x.closePath(); x.fill(); goz(6, -15.8 + ga, .9);
  } else if(T === "ordek"){
    var sal = Math.sin(t * 2 + a.faz) * .8; x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 1; x.beginPath(); x.ellipse(0, 0, 11, 3.5, 0, 0, 7); x.stroke();
    el(-1, -3 + sal, 8, 4.5, r1); el(-4, -5 + sal, 4, 2.2, a.cins === "yesilbas" ? "#5b4a3a" : r1); x.fillStyle = r1; x.beginPath(); x.moveTo(-8, -4 + sal); x.lineTo(-12, -7 + sal); x.lineTo(-8, -2 + sal); x.closePath(); x.fill();
    el(6, -9 + sal, 3.6, 3.4, a.cins === "yesilbas" ? r2 : r1); x.fillStyle = "#f0a020"; x.beginPath(); x.moveTo(9, -9 + sal); x.lineTo(12.5, -8 + sal); x.lineTo(9, -7 + sal); x.closePath(); x.fill(); goz(7, -10 + sal, .8);
    if(a.cins === "yesilbas"){ x.fillStyle = "#fff"; x.fillRect(3.5, -6.5 + sal, 4, 1); }
  } else if(T === "kus" || T === "papagan"){
    var pb = T === "papagan" ? 1.35 : 1, kanat = z > 2 ? Math.sin(t * 22 + a.faz) * 5 : 0;
    x.scale(pb, pb);
    if(T === "papagan"){ x.fillStyle = r2; x.beginPath(); x.moveTo(-4, -6); x.lineTo(-12, -2); x.lineTo(-10, 0); x.closePath(); x.fill(); }
    else { x.fillStyle = r1; x.beginPath(); x.moveTo(-4, -6); x.lineTo(-9, -5); x.lineTo(-8, -3); x.closePath(); x.fill(); }
    if(!z){ x.strokeStyle = "#8a6a3a"; x.lineWidth = .8; x.beginPath(); x.moveTo(0, -3); x.lineTo(0, 0); x.moveTo(1.5, -3); x.lineTo(1.5, 0); x.stroke(); }
    el(0, -6, 5, 3.6, r1); el(1, -5, 3, 2, T === "kus" ? r2 : r1);
    x.fillStyle = T === "papagan" ? r2 : r1; x.beginPath(); x.ellipse(-1, -7 - kanat * .4, 4, 1.8 + Math.abs(kanat) * .25, -.3, 0, 7); x.fill();
    el(4, -9, 2.8, 2.8, r1); x.fillStyle = T === "papagan" ? "#2a2a2e" : "#f0a020"; x.beginPath(); x.moveTo(6.4, -9.6); x.lineTo(8.6, -8.6); x.lineTo(6.4, -8); x.closePath(); x.fill(); goz(4.8, -9.6, .7);
  }
  x.restore();
  var e = a.tepki, now = performance.now();
  if(e && now < e.bit){ var bx = p.x + 10, by = p.y - z - (a.tur === "inek" ? 42 : 30) - (kafesP ? 4 : 0); x.font = "bold 11px system-ui, sans-serif"; var uz = e.e.length > 2; var tw = uz ? x.measureText(e.e).width + 12 : 24;
    x.fillStyle = "rgba(255,255,255,.95)"; x.beginPath(); if(x.roundRect) x.roundRect(bx - tw / 2, by - 10, tw, 20, 10); else x.rect(bx - tw / 2, by - 10, tw, 20); x.fill();
    x.fillStyle = "#2a1d00"; x.font = uz ? "bold 10px system-ui, sans-serif" : "13px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(e.e, bx, by + .5); }
  else if(e) a.tepki = null;
  if(a.ad && !kafesP && dunya.kam.z > .7){ x.font = "bold 9.5px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; var nw = x.measureText(a.ad).width + 10; x.fillStyle = "rgba(20,26,60,.55)"; x.beginPath(); if(x.roundRect) x.roundRect(p.x - nw / 2, p.y + 3, nw, 13, 6.5); else x.rect(p.x - nw / 2, p.y + 3, nw, 13); x.fill(); x.fillStyle = "#fff"; x.fillText(a.ad, p.x, p.y + 10); }
}
/* yuvalar: kulübe, kedi evi, kafes, kümes, ahır */
function yuvaCiz(x, b, t){
  var x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h;
  if(b.tur === "kulube" || b.tur === "kediEvi"){
    var kedi = b.tur === "kediEvi", H = kedi ? 14 : 16, a0 = x0 + .18, a1 = x1 - .18, c0 = y0 + .18, c1 = y1 - .18;
    kutu(x, a0, c0, a1, c1, 0, H, kedi ? "#f3c6cf" : "#b07a4a", kedi ? "#f3c6cf" : "#a0714a", kedi ? "#e2aab6" : "#8a6045");
    var D = izo(a0, c1), C = izo(a1, c1), B = izo(a1, c0), A = izo(a0, c0), tepe = { x:(D.x + B.x) / 2, y:(D.y + B.y) / 2 - H - 14 };
    if(kedi){ el2(x, izo(x0 + .5, y0 + .5).x, izo(x0 + .5, y0 + .5).y - H - 3, 12, 6, "#e86a8a"); var hp = izo(x0 + .5, c1); x.fillStyle = "#4a2f3a"; x.beginPath(); x.arc(hp.x - 1, hp.y - 7, 4.5, 0, 7); x.fill(); }
    else { cokgen(x, [yukari(D, H), yukari(C, H), { x:tepe.x, y:tepe.y + 8 }, { x:(yukari(D, H).x + yukari(A, H).x) / 2, y:(yukari(D, H).y + yukari(A, H).y) / 2 - 14 }], "#c0392b"); cokgen(x, [yukari(C, H), yukari(B, H), { x:(yukari(C, H).x + yukari(B, H).x) / 2 + 0, y:(yukari(C, H).y + yukari(B, H).y) / 2 - 14 }, { x:tepe.x, y:tepe.y + 8 }], "#962d22");
      var kp = izo(x0 + .5, c1); x.fillStyle = "#3b2a1e"; x.beginPath(); x.moveTo(kp.x - 6, kp.y - 1); x.lineTo(kp.x - 6, kp.y - 7); x.arc(kp.x - 2, kp.y - 7, 4, Math.PI, 0); x.lineTo(kp.x + 2, kp.y + 1); x.closePath(); x.fill();
      var kk = izo(x0 + .9, y0 + .9); x.fillStyle = "#c0c6ce"; x.beginPath(); x.ellipse(kk.x, kk.y, 4, 2, 0, 0, 7); x.fill(); }
  } else if(b.tur === "kafes"){
    var kp2 = izo(x0 + .5, y0 + .5); x.fillStyle = "#6b4a33"; x.fillRect(kp2.x - 1.5, kp2.y - 26, 3, 26); x.fillRect(kp2.x - 8, kp2.y - 2, 16, 3);
    var kus = (dunya.hayvanlar || []).filter(function(a){ return a.yuva === b.k; });
    x.fillStyle = "rgba(255,255,255,.08)"; x.beginPath(); x.ellipse(kp2.x, kp2.y - 40, 15, 15, 0, Math.PI, 0); x.lineTo(kp2.x + 15, kp2.y - 26); x.lineTo(kp2.x - 15, kp2.y - 26); x.closePath(); x.fill();
    kus.forEach(function(a, i){ var hop = Math.abs(Math.sin(t * 3 + i)) * 2; hayvanCiz(x, a, t, { x:kp2.x - 5 + i * 8, y:kp2.y - 27 - hop }); });
    x.strokeStyle = "#d9b44a"; x.lineWidth = 1.2; for(var i = -4; i <= 4; i++){ var bx = kp2.x + i * 3.6; x.beginPath(); x.moveTo(bx, kp2.y - 26); x.lineTo(bx, kp2.y - 40 - Math.sqrt(Math.max(0, 225 - (i * 3.6) * (i * 3.6))) + 15); x.stroke(); }
    x.beginPath(); x.ellipse(kp2.x, kp2.y - 40, 15, 15, 0, Math.PI, 0); x.stroke(); x.fillStyle = "#d9b44a"; x.fillRect(kp2.x - 15, kp2.y - 27, 30, 2.5); x.beginPath(); x.arc(kp2.x, kp2.y - 56, 2.5, 0, 7); x.fill();
    if(karanlik() > 0) isikEkle(kp2.x, kp2.y - 30, 30, "255,220,150");
  } else if(b.tur === "kumes"){
    kutu(x, x0 + .15, y0 + .15, x0 + 1.1, y0 + 1.1, 10, 16, "#a0714a", "#c99a62", "#b5864f");
    [[x0 + .25, y0 + 1.0], [x0 + 1.0, y0 + 1.0], [x0 + 1.0, y0 + .25]].forEach(function(q){ var pp = izo(q[0], q[1]); x.fillStyle = "#6b4a33"; x.fillRect(pp.x - 1.5, pp.y - 10, 3, 10); });
    var tp = yukari(izo(x0 + .62, y0 + .62), 26); cokgen(x, [yukari(izo(x0 + .1, y0 + 1.15), 26), yukari(izo(x0 + 1.15, y0 + 1.15), 26), { x:tp.x, y:tp.y - 12 }], "#8f3d2b"); cokgen(x, [yukari(izo(x0 + 1.15, y0 + 1.15), 26), yukari(izo(x0 + 1.15, y0 + .1), 26), { x:tp.x, y:tp.y - 12 }], "#7a3324");
    var r0 = yukari(izo(x0 + .62, y0 + 1.1), 10), r1 = izo(x0 + .62, y0 + 1.6); x.strokeStyle = "#8a6045"; x.lineWidth = 3; x.beginPath(); x.moveTo(r0.x, r0.y); x.lineTo(r1.x, r1.y); x.stroke();
    x.strokeStyle = "rgba(240,235,225,.9)"; x.lineWidth = 1; [[izo(x0, y1), izo(x1, y1)], [izo(x1, y1), izo(x1, y0)]].forEach(function(e){ var a = e[0], c = e[1]; for(var k = 0; k <= 10; k++){ var u = k / 10; x.beginPath(); x.moveTo(a.x + (c.x - a.x) * u, a.y + (c.y - a.y) * u); x.lineTo(a.x + (c.x - a.x) * u, a.y + (c.y - a.y) * u - 9); x.stroke(); } x.beginPath(); x.moveTo(a.x, a.y - 9); x.lineTo(c.x, c.y - 9); x.stroke(); });
  } else if(b.tur === "ahir"){
    var H2 = 34, A2 = izo(x0, y0), B2 = izo(x1, y0), C2 = izo(x1, y1), D2 = izo(x0, y1);
    cokgen(x, [D2, C2, yukari(C2, H2), yukari(D2, H2)], "#b8432f"); cokgen(x, [C2, B2, yukari(B2, H2), yukari(C2, H2)], "#9e3725");
    var m0 = { x:D2.x + (C2.x - D2.x) * .35, y:D2.y + (C2.y - D2.y) * .35 }, m1 = { x:D2.x + (C2.x - D2.x) * .65, y:D2.y + (C2.y - D2.y) * .65 };
    cokgen(x, [m0, m1, yukari(m1, 24), yukari(m0, 24)], "#f4efe6"); cokgen(x, [{ x:m0.x + 2, y:m0.y - 2 }, { x:m1.x - 2, y:m1.y - 2 }, yukari({ x:m1.x - 2, y:m1.y }, 22), yukari({ x:m0.x + 2, y:m0.y }, 22)], "#8f3d2b");
    x.strokeStyle = "#f4efe6"; x.lineWidth = 2; x.beginPath(); x.moveTo(m0.x + 2, m0.y - 2); x.lineTo(m1.x - 2, m1.y - 22); x.moveTo(m1.x - 2, m1.y - 2); x.lineTo(m0.x + 2, m0.y - 22); x.stroke();
    var tA = yukari(A2, H2), tB = yukari(B2, H2), tC = yukari(C2, H2), tD = yukari(D2, H2), mid = function(p, q, h){ return { x:(p.x + q.x) / 2, y:(p.y + q.y) / 2 - h }; };
    cokgen(x, [tD, tC, mid(tC, tB, 22), mid(tD, tA, 22)], "#5a3d2a"); cokgen(x, [mid(tD, tA, 22), mid(tC, tB, 22), mid(tC, tB, 34), mid(tD, tA, 34)], "#4a3222");
    cokgen(x, [tC, tB, mid(tC, tB, 22)], "#b8432f");
    var sb = izo(x1 + .3, y1 - .4); x.fillStyle = "#e3c46a"; x.beginPath(); if(x.roundRect) x.roundRect(sb.x - 10, sb.y - 12, 20, 12, 4); else x.rect(sb.x - 10, sb.y - 12, 20, 12); x.fill(); x.strokeStyle = "#c9a54a"; x.lineWidth = 1; x.beginPath(); x.moveTo(sb.x - 10, sb.y - 6); x.lineTo(sb.x + 10, sb.y - 6); x.stroke();
  }
}
function el2(x, cx, cy, rx, ry, renk){ x.fillStyle = renk; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); }

/* ekleme seçici: karakter mi hayvan mı */
function ekleSecici(){
  var y = document.getElementById("dwKartYer"); if(!y) return; dunya.secili = null;
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><div class="bos"><h3>Ne eklemek istiyorsun?</h3></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div><div class="dwKatalog" style="grid-template-columns:1fr 1fr"><button type="button" id="dwEKar"><span>🧑</span>Karakter</button><button type="button" id="dwEHay"><span>🐾</span>Hayvan</button></div></div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); });
  document.getElementById("dwKap").onclick = kartKapat;
  document.getElementById("dwEKar").onclick = function(){ if(dunya.kar.length >= MAX_KAR){ toast("En fazla " + MAX_KAR + " karakter"); return; } duzenle(null); };
  document.getElementById("dwEHay").onclick = function(){ if((dunya.hayvanlar || []).filter(function(a){ return !a.yabani; }).length >= MAX_HAYVAN){ toast("En fazla " + MAX_HAYVAN + " hayvan"); return; } hayvanDuzenle(null); };
}
function yuvaAdi(k){ var y = k && yerBul(k); return y ? y.e + " " + y.ad : null; }
function hayvanKartAc(a){
  var y = document.getElementById("dwKartYer"); if(!y) return; dunya.secili = null;
  if(a.yabani){ hTepki(a, HAYVAN[a.tur].ses[0], 1500); toast(a.tur === "ordek" ? "🦆 Yabani ördek · gölde yüzüyor" : "🕊️ Martı · denizin üstünde süzülüyor"); return; }
  var T = HAYVAN[a.tur], c = cinsBul(a), sahip = a.sahip && karBul(a.sahip), fp = izo(a.x, a.y); dunya.kamHedef = { x:fp.x, y:fp.y - 40 + innerHeight * .27 / dunya.kam.z };
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><div style="font-size:40px;width:54px;text-align:center">' + T.e + '</div><div class="bos"><h3>' + (a.ad ? esc(a.ad) : '<span class="dwBosluk">İsimsiz</span>') + '</h3><small>' + esc(T.ad + " · " + c[1]) + '</small></div><button class="dwIk" id="dwDuz" aria-label="Düzenle">✏️</button><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    '<div class="dwIzgara"><div><small>Yuvası</small><br>' + (yuvaAdi(a.yuva) ? esc(yuvaAdi(a.yuva)) : '<span class="dwBosluk">Yok</span>') + '</div><div><small>Sahibi</small><br>' + (sahip ? esc(sahip.ad || "İsimsiz") : '<span class="dwBosluk">Yok</span>') + '</div></div>' +
    '<small>' + (sahip ? "Gündüz sahibinin peşinden gider. " : "") + (a.yuva ? (a.tur === "kus" || a.tur === "papagan") && yerBul(a.yuva) && yerBul(a.yuva).tur === "kafes" ? "Kafesinde yaşar." : "Gece yuvasının önünde uyur." : T.ucar ? "Şehrin üstünde uçar, ara sıra konar." : "Yuvası yok, dolaşır.") + '</small></div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); });
  tutamakBagla();
  document.getElementById("dwKap").onclick = kartKapat;
  document.getElementById("dwDuz").onclick = function(){ hayvanDuzenle(a); };
  hTepki(a, T.ses[Math.floor(Math.random() * T.ses.length)], 1500);
}
function hayvanDuzenle(a){
  var yeni = !a, v = a ? Object.assign({}, a) : { id:"h" + Date.now().toString(36), tur:"kedi", cins:"tekir", ad:"", yuva:null, sahip:null };
  var y = document.getElementById("dwKartYer");
  function ciz(){
    var T = HAYVAN[v.tur], yuvalar = dunya.h.binalar.filter(function(b){ return b.yuva && b.yuva.indexOf(v.tur) >= 0; });
    if(!T.cins.some(function(c){ return c[0] === v.cins; })) v.cins = T.cins[0][0];
    y.innerHTML = '<div class="dwKart ac" id="dwKart"><div class="dwBas"><div class="bos"><h3>' + (yeni ? "Yeni hayvan" : "Hayvanı düzenle") + '</h3><small>Boş bıraktıkların boş görünür</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
      '<label>Tür</label><div class="dwSec" id="dwHT">' + Object.keys(HAYVAN).map(function(k){ return '<button type="button" data-t="' + k + '" class="' + (v.tur === k ? "on" : "") + '">' + HAYVAN[k].e + ' ' + HAYVAN[k].ad + '</button>'; }).join("") + '</div>' +
      '<label>Cins / renk</label><div class="dwSec" id="dwHC">' + T.cins.map(function(c){ return '<button type="button" data-c="' + c[0] + '" class="' + (v.cins === c[0] ? "on" : "") + '"><span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:' + c[2] + ';border:2px solid ' + c[3] + ';vertical-align:-1px;margin-right:5px"></span>' + c[1] + '</button>'; }).join("") + '</div>' +
      '<label for="dwHAd">Adı</label><input type="text" id="dwHAd" maxlength="24" value="' + esc(v.ad || "") + '" placeholder="' + esc(["Pamuk", "Boncuk", "Duman", "Zeytin", "Fıstık", "Karamel", "Paşa", "Limon"][Math.floor(Math.random() * 8)]) + '">' +
      '<label>Yuvası</label><div class="dwSec" id="dwHY"><button type="button" data-y="" class="' + (!v.yuva ? "on" : "") + '">Yok</button>' + yuvalar.map(function(b){ return '<button type="button" data-y="' + esc(b.k) + '" class="' + (v.yuva === b.k ? "on" : "") + '">' + b.e + ' ' + esc(b.ad) + '</button>'; }).join("") + '</div>' +
      (yuvalar.length ? '' : '<small>' + esc(T.ad) + ' için yuva yok · Şehri düzenle → Ekle\'den ' + esc(Object.keys(KATALOG).filter(function(k){ return KATALOG[k].yuva && KATALOG[k].yuva.indexOf(v.tur) >= 0; }).map(function(k){ return KATALOG[k].ad.toLocaleLowerCase("tr"); }).join(" / ")) + ' ekleyebilirsin</small>') +
      '<label>Sahibi</label><div class="dwSec" id="dwHS"><button type="button" data-s="" class="' + (!v.sahip ? "on" : "") + '">Yok</button>' + dunya.kar.map(function(o){ return '<button type="button" data-s="' + esc(o.id) + '" class="' + (v.sahip === o.id ? "on" : "") + '">' + esc(o.ad || "İsimsiz") + '</button>'; }).join("") + '</div>' +
      '<button class="dwAna" id="dwHKay">Kaydet</button>' + (yeni ? '' : '<button class="dwIkinci" id="dwHSil">🗑 Hayvanı sil</button>') + '</div>';
    tutamakBagla();
    document.getElementById("dwKap").onclick = kartKapat;
    function tek(id, alan, at){ [].forEach.call(document.querySelectorAll("#" + id + " button"), function(b){ b.onclick = function(){ v.ad = document.getElementById("dwHAd").value; v[alan] = b.getAttribute(at) || null; if(alan === "tur") v.yuva = null; ciz(); }; }); }
    tek("dwHT", "tur", "data-t"); tek("dwHC", "cins", "data-c"); tek("dwHY", "yuva", "data-y"); tek("dwHS", "sahip", "data-s");
    var sb = document.getElementById("dwHSil"); if(sb) sb.onclick = function(){ if(!sb.dataset.emin){ sb.dataset.emin = "1"; sb.textContent = "Emin misin? Tekrar bas"; return; }
      dunya.hayvanlar = dunya.hayvanlar.filter(function(z){ return z.id !== a.id; }); hayvanKaydet(); kartKapat(); toast("Silindi"); };
    document.getElementById("dwHKay").onclick = function(){
      v.ad = document.getElementById("dwHAd").value.trim();
      if(yeni){ var h = hayvanEkle(v); hTepki(h, HAYVAN[h.tur].e, 2000); hayvanKaydet(); hayvanKartAc(h); }
      else { ["tur", "cins", "ad", "yuva", "sahip"].forEach(function(k){ a[k] = v[k]; }); a.hx = a.x; a.hy = a.y; a.bek = 0; hayvanKaydet(); hayvanKartAc(a); }
    };
  }
  ciz();
}
function yuvaKartAc(b){
  var y = document.getElementById("dwKartYer"); if(!y) return; dunya.secili = null;
  var fp = izo(b.x + b.w / 2, b.y + b.h / 2); dunya.kamHedef = { x:fp.x, y:fp.y - 40 + innerHeight * .27 / dunya.kam.z };
  var uygun = (dunya.hayvanlar || []).filter(function(a){ return b.yuva.indexOf(a.tur) >= 0; });
  y.innerHTML = '<div class="dwKart" id="dwKart"><div class="dwBas"><div class="bos"><h3>' + b.e + ' ' + esc(b.ad) + '</h3><small>Burada yaşayan hayvanları seç</small></div><button class="dwIk" id="dwKap" aria-label="Kapat">✕</button></div>' +
    (uygun.length ? '<div class="dwSec" id="dwYH">' + uygun.map(function(a){ return '<button type="button" data-h="' + esc(a.id) + '" class="' + (a.yuva === b.k ? "on" : "") + '">' + HAYVAN[a.tur].e + ' ' + esc(a.ad || "İsimsiz") + '</button>'; }).join("") + '</div><button class="dwAna" id="dwYHK">Kaydet</button>' : '<p class="dwBosluk">Buraya uygun hayvan yok · ＋ Ekle → Hayvan</p>') + '</div>';
  requestAnimationFrame(function(){ var k = document.getElementById("dwKart"); if(k) k.classList.add("ac"); });
  tutamakBagla();
  document.getElementById("dwKap").onclick = kartKapat;
  [].forEach.call(document.querySelectorAll("#dwYH button"), function(bt){ bt.onclick = function(){ bt.classList.toggle("on"); }; });
  var kb = document.getElementById("dwYHK"); if(kb) kb.onclick = function(){ var sec = [].map.call(document.querySelectorAll("#dwYH button.on"), function(z){ return z.getAttribute("data-h"); });
    uygun.forEach(function(a){ if(sec.indexOf(a.id) >= 0) a.yuva = b.k; else if(a.yuva === b.k) a.yuva = null; a.bek = 0; }); hayvanKaydet(); toast("Kaydedildi"); yuvaKartAc(b); };
}

window.dolphWorld = { ac:ac, kapat:kapat, acikMi:function(){ return !!dunya; }, _d:function(){ return dunya; }, _kart:function(o){ kartAc(o); }, _ses:function(){ return [SES.ctx && SES.ctx.state, SES.muzikAd, !!SES.muzik, Object.keys(SES.buf), HAVA.tip, SES.kapali]; } };
})();
