// Hafız sesi: surelerin ayet ayet hafız kaydı. Bir kez indirilir, telefonda saklanır, sonra internetsiz dinlenir.
// KULLANIM İZNİ ALINANA KADAR PLAY SÜRÜMÜNDE KAPALIDIR. Her okuyucunun izni ayrıdır (RECITERS izin; Mahir için ACIK).
// İzin gelen okuyucuda yalnızca o bayrak true yapılır; Play sürümünde yalnızca izni olanlar görünür.
// Test APK'sında açıktır: android/app/src/debug/assets/public/deneme.json yalnızca debug derlemesine girer, Play AAB'sinde yoktur.
// Deneme için (sanal telefon testi): localStorage 'ao.hafizdeneme' = '1'.
import { NATIVE, plugin } from './speech.js';
import { logError } from './state.js';
import { ABDULLAH_KAPSAM, ABDULLAH_MB } from './hafiz-kapsam.js';   // Abdullah Çalışkan kaydının kapsamı (ses deposundan üretilir)

export const ACIK = false;   // Mahir el-Muaykılî kaydı için kullanım izni (everyayah.com)
export const HAFIZ = { name: 'Mahir el-Muaykılî', ar: 'ماهر المعيقلي', source: 'everyayah.com' };
export const BASE = 'https://everyayah.com/data/Maher_AlMuaiqly_64kbps/';
export const SIZE_MB = 26;

/**
 * Seçilebilen okuyucular. Her birinin izni ayrıdır (izin: false iken Play sürümünde görünmez, yalnızca test APK'sında görünür).
 * dir: telefondaki klasör (Mahir'in eski klasörü korunur, daha önce inenler yeniden inmesin).
 */
export const RECITERS = [
  { id: 'maher', ...HAFIZ, base: BASE, dir: 'hafiz/maher64', sizeMB: SIZE_MB, izin: ACIK },
  { id: 'minsavi', name: 'Muhammed Sıddîk el-Minşâvî (mürettel)', ar: 'محمد صديق المنشاوي', source: 'everyayah.com',
    base: 'https://everyayah.com/data/Minshawy_Murattal_128kbps/', dir: 'hafiz/minsavi', sizeMB: 78, short: 'Minşâvî · mürettel', izin: false },
  { id: 'minsavi-muallim', name: 'Muhammed Sıddîk el-Minşâvî (muallim)', ar: 'محمد صديق المنشاوي', source: 'everyayah.com',
    base: 'https://everyayah.com/data/Minshawy_Teacher_128kbps/', dir: 'hafiz/minsavi-muallim', sizeMB: 143, short: 'Minşâvî · muallim (öğretim)', izin: false,
    note: 'Öğretim kaydı: her ayetten sonra çocuklar tekrar eder, ayeti ardından siz de okuyabilirsiniz.' },
  // Hafız Abdullah Çalışkan: hocanın kendi kayıtlarından ayet ayet ayrıldı, yazılı izni var. Hoca onaylayana kadar yalnızca test APK'sında.
  { id: 'abdullah', name: 'Hafız Abdullah Çalışkan', ar: '', source: 'hocanın kendi kaydı (izinli)',
    base: 'https://raw.githubusercontent.com/tarhanmurat634/arapca-ogretmenim-ses/main/abdullah/', dir: 'hafiz/abdullah', sizeMB: ABDULLAH_MB,
    short: 'Abdullah Çalışkan', izin: false, kapsam: ABDULLAH_KAPSAM, guncel: true },
];
let CUR = 'maher';
/** Okuyucunun kaydı bu dosyayı içeriyor mu? kapsam: [sure, ilk ayet, son ayet] listesi (yoksa bütün Kur'an). */
export function kapsamda(kapsam, f) {
  if (!kapsam) return true;
  const n = +f.slice(0, 3), a = +f.slice(3, 6);
  return kapsam.some(([s, i, j]) => s === n && a >= i && a <= j);
}
/** Seçili okuyucuda bu ayetin kaydı var mı? */
export const mevcut = f => kapsamda(cur().kapsam, f);
/** Bu sürümde seçilebilen okuyucular: izni olanlar; test APK'sında hepsi. */
export const list = () => RECITERS.filter(r => r.izin || DENEME || yerelDeneme());
/** Seçili okuyucu (seçilen bu sürümde yoksa listedeki ilk okuyucu). */
export const cur = () => { const l = list(); return l.find(r => r.id === CUR) || l[0] || RECITERS[0]; };
/** Okuyucuyu değiştirir (çalan ses durdurulur). Kaydedilecek kimliği döndürür. */
export function setReciter(id) {
  if (!RECITERS.some(r => r.id === id) || id === CUR) return CUR;
  stop(); CUR = id; return CUR;
}
const DIR_OF = id => (RECITERS.find(r => r.id === id) || cur()).dir;

let DENEME = false;
/** Test APK'sında mıyız? (deneme.json yalnızca debug derlemesinde bulunur) */
export async function init() {
  if (!NATIVE) return;
  try { const r = await fetch('deneme.json', { cache: 'no-store' }); if (r.ok) DENEME = (await r.json()).hafiz === true; } catch (e) { /* Play sürümü: dosya yok */ }
}
const yerelDeneme = () => { try { return localStorage.getItem('ao.hafizdeneme') === '1'; } catch (e) { return false; } };
/** Test sürümü notu: seçili okuyucunun izni yokken gösterilir. */
export const deneme = () => DENEME && !cur().izin;
/** Test APK'sı mı? (Play sürümünde false) */
export const testApk = () => DENEME;
export const acik = () => NATIVE && (RECITERS.some(r => r.izin) || DENEME || yerelDeneme());

/** Ayet dosyasının adı: 001001.mp3 (sure ve ayet üç haneli) */
export const file = (n, a) => String(n).padStart(3, '0') + String(a).padStart(3, '0') + '.mp3';
/** Uygulamadaki surelerin bütün ayet dosyaları */
export const files = surahs => surahs.flatMap(s => s.ayahs.map((_, i) => file(s.n, i + 1)));
/** Bir surenin dinlenme sırası: tekrar sayısınca her ayet (ayet ayet tekrar) */
export function playlist(n, count, rep = 1, from = 1) {
  const out = [];
  for (let a = from; a <= count; a++) for (let r = 0; r < rep; r++) out.push(file(n, a));
  return out;
}

const FS = () => plugin('Filesystem');

/** Telefonda bulunan ses dosyaları (verilmezse seçili okuyucunun) */
export async function have(id) {
  if (!acik() || !FS()) return new Set();
  try { return new Set((await FS().readdir({ path: DIR_OF(id), directory: 'DATA' })).files.map(f => typeof f === 'string' ? f : f.name).filter(n => /^\d{6}\.mp3$/.test(n))); }
  catch (e) { return new Set(); }
}

/** Eksik dosyaları indirir. onStep(bitti, toplam, inen dosya). İnternet yoksa yarıda kalır; tekrar basınca kaldığı yerden sürer. */
export async function download(names, onStep) {
  const fs = FS(); if (!fs) throw new Error('Dosya eklentisi yok');
  const r = cur(), DIR = r.dir;   // indirme sürerken okuyucu değişse de aynı klasöre iner
  try { await fs.mkdir({ path: DIR, directory: 'DATA', recursive: true }); } catch (e) { /* zaten var */ }
  names = names.filter(f => kapsamda(r.kapsam, f));   // okuyucunun kaydında olmayan ayetler indirilmez
  const got = await have(r.id), todo = names.filter(f => !got.has(f));
  const bas = r.guncel && got.size === 0 ? guncelListe(r).catch(() => null) : null;   // sıfırdan inen ses en son sürümdür
  let done = names.length - todo.length; onStep && onStep(done, names.length);
  for (const f of todo) {
    await withRetry(() => one(fs, f, r), 3, CFG.wait);
    onStep && onStep(++done, names.length, f);
  }
  if (bas) { const j = await bas; if (j && j.surum) surumYaz(r.id, j.surum); }
  return done;
}

/** Bir dosyayı süre sınırıyla indirir. Her denemede ayrı geçici ad: asılı kalan eski indirme yenisini bozmasın. */
async function one(fs, f, r) {
  const DIR = r.dir, part = DIR + '/' + f + '.' + Date.now() + '.part';
  await timeout(fs.downloadFile({ url: r.base + f, path: part, directory: 'DATA' }), CFG.timeout, f);
  try { await fs.deleteFile({ path: DIR + '/' + f, directory: 'DATA' }); } catch (e) { /* yoksa sorun değil (düzeltilen dosyanın eskisi silinir) */ }
  await fs.rename({ from: part, to: DIR + '/' + f, directory: 'DATA', toDirectory: 'DATA' });
}
/** Bir dosya için en uzun bekleme (ms); testte kısaltılabilir. */
export const CFG = { timeout: 30000, wait: 1500 };
/** Söz verilen iş ms içinde bitmezse hata verir (bağlantı asılı kalırsa indirme sonsuza dek beklemesin). */
export function timeout(pr, ms, what = '') {
  let t; const stop = new Promise((_, no) => { t = setTimeout(() => no(new Error('Zaman aşımı: ' + what)), ms); });
  return Promise.race([pr, stop]).finally(() => clearTimeout(t));
}
/** Hata olursa birkaç kez daha dener (kısa bekleyerek). */
export async function withRetry(fn, tries = 3, wait = 1500) {
  for (let i = 1; ; i++) {
    try { return await fn(); }
    catch (e) { if (i >= tries) throw e; await new Promise(r => setTimeout(r, wait * i)); }
  }
}
/** Bir surenin dinlenmesi için gereken dosyalar (sure başında besmele: Fâtiha'nın 1. ayeti). */
export const surahFiles = s => [...(s.n !== 1 && s.n !== 9 ? [file(1, 1)] : []), ...s.ayahs.map((_, i) => file(s.n, i + 1))];

/** Bir okuyucunun (verilmezse seçili okuyucunun) bütün seslerini siler */
export async function remove(id) {
  try { await FS().rmdir({ path: DIR_OF(id), directory: 'DATA', recursive: true }); } catch (e) { logError('Hafız sesi silinemedi: ' + e.message); }
}

/* ---------- Ses düzeltmeleri ----------
 * Ses deposundaki guncelleme.json: { surum, degisen: { "2": [dosyalar], ... } }.
 * Telefondaki sürümden sonra değişen ve telefonda bulunan dosyalar yeniden indirilir; kullanıcı sesi silmek zorunda kalmaz. */
const SURUM_KEY = id => 'ao.hzsurum.' + id;
export const yerelSurum = id => { try { return +(localStorage.getItem(SURUM_KEY(id)) || 1); } catch (e) { return 1; } };
function surumYaz(id, v) { try { localStorage.setItem(SURUM_KEY(id), String(v)); } catch (e) { } }
/** Saf hesap: yerel sürümden sonra değişen, telefonda olan dosyalar. */
export function degisenler(j, yerel, have) {
  if (!j || !(j.surum > yerel)) return [];
  const set = new Set();
  for (const [v, L] of Object.entries(j.degisen || {})) if (+v > yerel) L.forEach(f => set.add(f));
  return [...set].filter(f => have.has(f)).sort();
}
async function guncelListe(r) {
  const res = await timeout(fetch(r.base + 'guncelleme.json', { cache: 'no-store' }), 10000, 'guncelleme.json');
  if (!res.ok) throw new Error('guncelleme.json ' + res.status);
  return res.json();
}
/** Seçili okuyucu için düzeltme var mı? {id, surum, files} ya da null. İnternet yoksa sessizce null. */
export async function guncellemeVar(have) {
  const r = cur(); if (!r.guncel || !have || !have.size) return null;
  try {
    const j = await guncelListe(r), files = degisenler(j, yerelSurum(r.id), have);
    if (!files.length) { if (j.surum > yerelSurum(r.id)) surumYaz(r.id, j.surum); return null; }
    return { id: r.id, surum: j.surum, files };
  } catch (e) { return null; }
}
/** Düzeltilen dosyaları yeniden indirir. onStep(bitti, toplam). */
export async function guncelle(g, onStep) {
  const fs = FS(), r = list().find(x => x.id === g.id) || cur(); if (!fs) throw new Error('Dosya eklentisi yok');
  let done = 0; onStep && onStep(0, g.files.length);
  for (const f of g.files) { await withRetry(() => one(fs, f, r), 3, CFG.wait); onStep && onStep(++done, g.files.length); }
  surumYaz(r.id, g.surum);
}

/* ---------- Çalma ---------- */
// İki ses çalar kullanılır: biri çalarken sıradaki ayet ötekine önceden yüklenir, böylece ayet geçişinde bekleme olmaz.
const P = { audio: null, yedek: null, hazir: null, list: [], i: 0, onChange: null };
const h_playing = () => P.audio && !P.audio.paused ? P.list[P.i] : null;

async function src(f) {
  const u = await FS().getUri({ path: cur().dir + '/' + f, directory: 'DATA' });
  return window.Capacitor.convertFileSrc(u.uri);
}

/**
 * Bir dosya bitince sıradaki adım: aynı dosyayı tekrar mı, sonrakine mi geçilir, yoksa bitti mi (null).
 * i: dosya sırası, r: bu dosyanın kaçıncı tekrarı bitti (0'dan), rep: şu anki tekrar sayısı (okurken değişebilir),
 * once: listenin başındaki tekrar edilmeyecek dosya sayısı (ör. sure başındaki besmele).
 */
export function step(i, r, rep, len, once = 0) {
  if (i >= once && r + 1 < Math.max(1, rep)) return { i, r: r + 1 };
  return i + 1 < len ? { i: i + 1, r: 0 } : null;
}

const repNow = () => typeof P.rep === 'function' ? P.rep() : P.rep;
function yeniCalar() {
  const a = new Audio(); a.preload = 'auto';
  a.addEventListener('ended', () => { if (a === P.audio) bitti(); });
  a.addEventListener('error', () => {
    if (a === P.audio) { logError('Hafız sesi çalınamadı: ' + P.list[P.i]); stop(); }
    else if (P.hazir && P.hazir.a === a) P.hazir = null; // önceden yükleme olmadıysa geçişte normal yoldan açılır
  });
  return a;
}
function bitti() {
  const nx = step(P.i, P.r, repNow(), P.list.length, P.once);
  if (!nx) { P.onChange && P.onChange(null); return; }
  const f = P.list[nx.i], same = f === P.list[P.i];
  P.i = nx.i; P.r = nx.r;
  if (same) { P.audio.currentTime = 0; P.audio.play().then(haber, hata); onceYukle(); return; }
  const h = P.hazir;
  if (h && h.f === f && h.a.src) {
    const eski = P.audio; P.audio = h.a; P.yedek = eski; P.hazir = null;
    eski.pause(); P.audio.currentTime = 0;
    P.audio.play().then(haber, hata); onceYukle(); return;
  }
  next();
}
const haber = () => { P.onChange && P.onChange(P.list[P.i]); };
const hata = e => { logError('Hafız sesi: ' + (e && e.message)); stop(); };
/** Sıradaki (farklı) dosyayı yedek çalara önceden yükler. */
async function onceYukle() {
  P.hazir = null;
  let i = P.i, r = P.r, nx;
  while ((nx = step(i, r, repNow(), P.list.length, P.once)) && P.list[nx.i] === P.list[P.i]) { i = nx.i; r = nx.r; }
  if (!nx) return;
  const f = P.list[nx.i], liste = P.list;
  try {
    const u = await src(f);
    if (P.list !== liste) return; // bu arada durduruldu ya da başka liste başladı
    if (!P.yedek) P.yedek = yeniCalar();
    P.yedek.src = u; P.yedek.load(); P.hazir = { f, a: P.yedek };
  } catch (e) { P.hazir = null; }
}

/** Listeyi sırayla çalar. onChange(o anki dosya ya da null). rep: tekrar sayısı ya da onu veren fonksiyon (okurken değiştirilebilir). */
async function h_play(list, onChange, rep = 1, once = 0) {
  P.list = list; P.i = 0; P.r = 0; P.onChange = onChange; P.rep = rep; P.once = once;
  if (!P.audio) P.audio = yeniCalar();
  await next();
}
async function next() {
  try { P.audio.src = await src(P.list[P.i]); await P.audio.play(); haber(); onceYukle(); }
  catch (e) { hata(e); }
}
/** Duraklat / devam et: sıra ve tekrar sayısı korunur, aynı yerden sürer. */
const h_duraklatildi = () => !!(P.audio && P.list.length && P.audio.paused);
function h_duraklat() { if (P.audio && P.list.length) P.audio.pause(); }
function h_devam() { if (P.audio && P.list.length && P.audio.paused) P.audio.play().catch(hata); }
function h_stop() {
  if (P.audio) { P.audio.pause(); P.audio.removeAttribute('src'); }
  if (P.yedek) { P.yedek.pause(); P.yedek.removeAttribute('src'); }
  P.hazir = null;
}

/* ---------- Dikişsiz çalma (Web Audio) ----------
 * Ayetler önceden çözülüp ses saatine art arda yerleştirilir: bağlı okunan yerlerde (ör. Kadir 4-5) dosya geçişi duyulmaz.
 * Bir sonraki ayet, çalan ayet başlarken hazırlanır. Web Audio yoksa iki ses çalarlı eski yol kullanılır. */
const W = { ctx: null, gen: 0, nodes: [], son: 0, aktif: false };
const AC = () => (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) || null;
async function tampon(f) {
  const res = await fetch(await src(f)); if (!res.ok) throw new Error('Ses okunamadı: ' + f);
  return W.ctx.decodeAudioData(await res.arrayBuffer());
}
async function waPlay(list, onChange, rep, once) {
  if (!W.ctx) W.ctx = new (AC())();
  const g = ++W.gen; W.aktif = true; W.nodes = [];
  P.list = list; P.i = 0; P.r = 0; P.onChange = onChange; P.rep = rep; P.once = once;
  if (W.ctx.state === 'suspended') await W.ctx.resume();
  W.son = W.ctx.currentTime + 0.08;
  W.sonNode = null;
  // Her ayet çalmaya başlayınca bir sonrakini hazırlar; önceki bitince yenisi zaten ses saatinde sırada bekler.
  const yerlestir = async (i, r) => {
    let b; try { b = await tampon(list[i]); } catch (e) { if (g === W.gen) hata(e); return; }
    if (g !== W.gen) return;
    const n = W.ctx.createBufferSource(); n.buffer = b; n.connect(W.ctx.destination);
    const t = Math.max(W.son, W.ctx.currentTime + 0.02); n.start(t); W.son = t + b.duration; W.nodes.push(n);
    const onceki = W.sonNode; W.sonNode = n;
    const basla = () => { if (g !== W.gen) return; P.i = i; P.r = r; haber(); const nx = step(i, r, repNow(), list.length, once); if (nx) yerlestir(nx.i, nx.r); };
    n.onended = () => {
      n.bitti = true; W.nodes = W.nodes.filter(x => x !== n); if (g !== W.gen) return;
      if (n.sonra) n.sonra();
      else if (!step(i, r, repNow(), list.length, once)) { W.aktif = false; P.list = []; const cb = P.onChange; P.onChange = null; cb && cb(null); }
    };
    if (!onceki || onceki.bitti) basla(); else onceki.sonra = basla;
  };
  await yerlestir(0, 0);
}
function waStop() {
  W.gen++; W.aktif = false;
  for (const n of W.nodes) { n.onended = null; try { n.stop(); } catch (e) { } }
  W.nodes = [];
  if (W.ctx && W.ctx.state === 'suspended') W.ctx.resume().catch(() => { });
}

/** Listeyi sırayla çalar. onChange(o anki dosya ya da null). rep: tekrar sayısı ya da onu veren fonksiyon (okurken değiştirilebilir). */
export async function play(list, onChange, rep = 1, once = 0) {
  stop();
  if (AC()) { try { return await waPlay(list, onChange, rep, once); } catch (e) { logError('Dikişsiz çalma açılamadı: ' + (e && e.message)); waStop(); } }
  return h_play(list, onChange, rep, once);
}
export const playing = () => W.aktif ? (W.ctx && W.ctx.state === 'running' ? P.list[P.i] : null) : h_playing();
export const duraklatildi = () => W.aktif ? !!(W.ctx && W.ctx.state === 'suspended' && P.list.length) : h_duraklatildi();
export async function duraklat() { if (W.aktif) await W.ctx.suspend(); else h_duraklat(); }
export async function devam() { if (W.aktif) await W.ctx.resume(); else h_devam(); }
export function stop() {
  waStop(); h_stop();
  const cb = P.onChange; P.list = []; P.i = 0; P.r = 0; P.onChange = null; cb && cb(null);
}
