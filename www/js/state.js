// Kullanıcı verisi: ayarlar ve ilerleme. Telefonda (localStorage) saklanır.
//
// KURAL: Kayıt biçimi değişirse SCHEMA bir artırılır ve MIGRATIONS'a dönüştürme eklenir.
// Böylece güncelleme sonrası eski kullanıcıların ilerlemesi kaybolmaz.
// Göçten önce eski veri 'ao.yedek.sema<N>' anahtarına kopyalanır.

import { APP_VERSION } from './version.js';
import { dayKey } from './util.js';

export const KEY = 'ao.v1';           // Ana kayıt anahtarı (değiştirmeyin)
export const SCHEMA = 5;
const SNAP_KEY = 'ao.otoyedek';        // Son 3 günün otomatik yedekleri
const ERR_KEY = 'ao.hatalar';          // Son 20 hata kaydı

export const DEFAULTS = () => ({
  schema: SCHEMA,
  style: 'fasih', gender: 'f', rate: 0.85, voice: '',
  learned: {},   // kelime id -> öğrenildiği gün
  wrong: {},     // kelime id -> kalan tekrar sayısı
  days: {},      // çalışılan günler
  tests: [],     // {d, m, ok, n}
  lessons: {},   // ders id -> {stars, d}
  xp: {},        // gün -> puan
  goal: 20,      // günlük puan hedefi
  level: 'bas',  // başlangıç seviyesi (bas, orta, ileri)
  placed: '',    // seviye sınavının yapıldığı gün ('' = yapılmadı)
  srs: {},       // kelime id -> {b: kutu 0-5, due: tekrar günü}
  stat: {},      // gün -> {a: cevap, ok: doğru, l: geçilen ders}
  name: '',      // tebriklerde kullanılan ad (yalnızca telefonda kalır)
  reason: '',    // ilk öğrenme amacı (eski sürümlerle uyum için)
  reasons: [],   // seçilen öğrenme amaçları (birden fazla olabilir)
  weekDays: 5,   // haftalık hedef: kaç gün çalışılacak
  weekDone: {},  // hafta başı -> 1 (haftalık hedef tuttu)
  freeze: 0,     // seri koruma hakkı
  badges: {},    // rozet id -> kazanıldığı gün
  peek: { d: '', ids: [] },  // Çevir'de bugün bakılan kilitli kelimeler
  games: 0,      // bitirilen oyun sayısı
  draws: 0,      // yaz-boz tahtasında bitirilen yazılar
  gram: {},     // Dilbilgisi: konu id -> en iyi alıştırma sonucu {ok, n, d}
  dia: {},      // Diyaloglar: id -> en iyi rol yapma sonucu {pct, d}
  hik: {},      // Kısa hikâyeler: id -> en iyi anlama sonucu {ok, n, d}
  hiz: {},      // Hızlı tur oyunları: id -> {best, n, d}
  mezhep: 'hanefi',   // Namaz rehberinde seçili mezhep
  dini: {},     // Dini eğitim etkinlikleri: id -> {best, n, d, seen}
  etkinlik: {}, // El işi ve etkinlik: id -> yapıldığı gün
  anlam: {},    // Namazda ne diyorum?: söz id -> { best, n }
  aile: {},     // Aile yarışması (aile.js): { names, n, seen }
  hatim: {},    // Hatim planı (hatim.js): { start, days, done: { cüz: gün }, n, last }
  kaza: {},     // Kaza takibi (kaza.js): { n: vakit -> borç, oruc, gun, ram, ramEk }
  defter: [],    // Defterim: çeviriden kaydedilen cümleler {id, from, to, src, out, d, b, due} (yalnızca telefonda)
  onboarded: false,
  fx: { snd: true, vib: true },  // ses efekti, titreşim
  fs: 'm',       // yazı boyutu: m, l, xl
  theme: '',     // '' otomatik, light, dark
  lastBackup: '', // son elle yedek günü (hatırlatma için)
  city: '',
  zk: {},
  card: {},
  tur: { k: 'tavaf', n: 0 },  // tavaf / sa'y tur sayacı (biten tur sayısı)
  uchk: {},      // Umre hazırlık listesinde işaretlenenler: madde id -> 1 (yalnızca telefonda)
  hifz: {},      // sure ezberi: sure no -> {s: 'learn'|'done', b: kutu, due: tekrar günü}      // Umre/Hac "Benim kartım": ad, otel, oda, kafile, telefonlar (yalnızca telefonda)        // zekât hesaplayıcısına girilen değerler (yalnızca telefonda)      // namaz vakitleri için seçilen şehir
  remind: { on: false, time: '20:00' },  // günlük çalışma hatırlatması
  alarms: []     // kullanıcının kurduğu alarmlar: {id, label, time, days:[0..6 Pzt..Paz], on}
});

// Sürüm 1'de kelimeler sıra numarasıyla saklanıyordu. Bu liste o sırayı kalıcı id'lere çevirir.
const V1_WORD_ORDER = ['merhaba', 'nasilsin', 'tesekkurler', 'rica-ederim', 'lutfen', 'evet', 'hayir', 'ne', 'nerede', 'ne-zaman', 'neden', 'kac-para', 'simdi', 'bugun', 'yarin', 'istiyorum', 'anlamiyorum', 'konusuyorum', 'git', 'gel', 'bak', 'su', 'ekmek', 'cay', 'kahve', 'ev', 'anne', 'baba', 'arkadas', 'araba', 'para', 'okul', 'guzel', 'iyi', 'buyuk', 'kucuk', 'cok', 'biraz'];

export const MIGRATIONS = {
  // 1 -> 2: kelime sıra numaraları kalıcı id'lere çevrilir.
  1: s => {
    const map = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [/^\d+$/.test(k) ? V1_WORD_ORDER[+k] : k, v]).filter(([k]) => k));
    s.learned = map(s.learned);
    s.wrong = map(s.wrong);
    s.schema = 2;
    return s;
  },
  // 2 -> 3: dersler, puan ve seviye eklendi. Eski kullanıcılar sınavı sonradan yapabilir.
  2: s => {
    Object.assign(s, { lessons: s.lessons || {}, xp: s.xp || {}, goal: s.goal || 20, level: s.level || 'bas', placed: s.placed || '' });
    s.schema = 3;
    return s;
  },
  // 3 -> 4: aralıklı tekrar. Daha önce öğrenilen kelimeler bugünden itibaren tekrara girer.
  3: s => {
    const today = dayKey();
    s.srs = s.srs || {};
    Object.keys(s.learned || {}).forEach(id => { if (!s.srs[id]) s.srs[id] = { b: 0, due: today }; });
    s.stat = s.stat || {};
    s.schema = 4;
    return s;
  },
  // 4 -> 5: ad, amaç, haftalık hedef, rozetler, seri koruma. Eski kullanıcı tanıtım ekranını görmez.
  4: s => {
    Object.assign(s, { name: s.name || '', reason: s.reason || '', weekDays: s.weekDays || 5, weekDone: s.weekDone || {}, freeze: s.freeze || 0,
      badges: s.badges || {}, peek: s.peek || { d: '', ids: [] }, games: s.games || 0, onboarded: s.onboarded != null ? s.onboarded : !!s.placed });
    s.schema = 5;
    return s;
  }
};

/** Ham kaydı güncel biçime getirir. Saf fonksiyon: testlerde de kullanılır. */
export function migrate(raw, onBeforeStep) {
  const s = Object.assign({}, raw);
  if (!s.schema) s.schema = 1;
  if (s.schema > SCHEMA) throw new Error('Bu kayıt uygulamanın daha yeni bir sürümünden geliyor (biçim ' + s.schema + ').');
  while (s.schema < SCHEMA) {
    const step = MIGRATIONS[s.schema];
    if (!step) throw new Error('Kayıt biçimi ' + s.schema + ' için dönüştürme yok.');
    onBeforeStep && onBeforeStep(s.schema, JSON.parse(JSON.stringify(s)));
    step(s);
  }
  return Object.assign(DEFAULTS(), s);
}

const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
};

export function load() {
  let raw = null;
  try { raw = JSON.parse(ls.get(KEY) || 'null'); } catch (e) { logError('Kayıt okunamadı: ' + e.message); }
  if (!raw) return DEFAULTS();
  try {
    return migrate(raw, (n, copy) => ls.set('ao.yedek.sema' + n, JSON.stringify(copy)));
  } catch (e) {
    logError('Kayıt dönüştürülemedi: ' + e.message);
    ls.set('ao.yedek.bozuk', JSON.stringify(raw));
    return DEFAULTS();
  }
}

export function save(S) {
  ls.set(KEY, JSON.stringify(S));
  autoSnapshot(S);
}

/** Günde bir kez yerel otomatik yedek; son 3 gün tutulur. */
function autoSnapshot(S) {
  let list = [];
  try { list = JSON.parse(ls.get(SNAP_KEY) || '[]'); } catch (e) { }
  const d = dayKey();
  list = list.filter(x => x.d !== d);
  list.unshift({ d, data: S });
  ls.set(SNAP_KEY, JSON.stringify(list.slice(0, 3)));
}
export function snapshots() {
  try { return JSON.parse(ls.get(SNAP_KEY) || '[]'); } catch (e) { return []; }
}

/** Kullanıcının saklayabileceği yedek metni. */
export function exportBackup(S) {
  return JSON.stringify({ app: 'arapca-ogretmenim', version: APP_VERSION, exported: new Date().toISOString(), data: S }, null, 1);
}

/** Yedek metnini doğrular ve güncel biçime çevirir. Hata varsa açıklayıcı Error fırlatır. */
export function parseBackup(text) {
  let o;
  try { o = JSON.parse(text); } catch (e) { throw new Error('Yedek metni okunamadı. Tamamını kopyaladığınızdan emin olun.'); }
  if (!o || o.app !== 'arapca-ogretmenim' || typeof o.data !== 'object') throw new Error('Bu metin bir Arapça Öğretmenim yedeği değil.');
  return migrate(o.data);
}

/* ---------- Hata kaydı ---------- */
export function logError(msg, extra = '') {
  let list = [];
  try { list = JSON.parse(ls.get(ERR_KEY) || '[]'); } catch (e) { }
  list.unshift({ t: new Date().toISOString(), v: APP_VERSION, msg: String(msg).slice(0, 300), extra: String(extra).slice(0, 300) });
  ls.set(ERR_KEY, JSON.stringify(list.slice(0, 20)));
}
export function errors() {
  try { return JSON.parse(ls.get(ERR_KEY) || '[]'); } catch (e) { return []; }
}
export function clearErrors() { ls.set(ERR_KEY, '[]'); }
