// Kök ağacı: Türkçedeki Arapça kökenli kelimeler ve Arapça kökleri (DOM'suz, testli). Veri: data/kokler.json
const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Türkçe arama için sadeleştirme: küçük harf, şapkasız, kesme ve boşluksuz. */
export const norm = s => String(s || '').toLocaleLowerCase('tr').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u').replace(/[^a-zçğıöşü]/g, '');

/** Türkçe kelimeye göre kökleri bulur: tam eşleşme önce, 3+ harfte baş eşleşme de. [{k, w}] */
export function find(K, q) {
  const n = norm(q); if (!n) return [];
  const out = [];
  for (const k of K) for (const w of k.tr) { const m = norm(w.w); if (m === n || (n.length >= 3 && m.startsWith(n))) out.push({ k, w, exact: m === n }); }
  return out.sort((a, b) => b.exact - a.exact).slice(0, 8);
}

const WEAK = /[وي]/, HAMZA = /[أإآءؤئٱ]/, MARK = /[\u064B-\u065F\u0670\u0640]/;
const same = (a, b) => a === b || (HAMZA.test(a) && HAMZA.test(b));
/** Arapça kelimede kök harflerini sırayla işaretler: [{t, k}] (harekeler harfiyle birlikte). Bulunamayan zayıf harf atlanır. */
export function marks(ar, harf) {
  const segs = []; let j = 0;
  for (const ch of String(ar)) {
    if (MARK.test(ch) && segs.length) { segs[segs.length - 1].t += ch; continue; }
    if (j + 1 < harf.length && !same(ch, harf[j]) && WEAK.test(harf[j]) && same(ch, harf[j + 1])) j++;   // zayıf harf (و ي) kelimede değişmişse atlanır
    const k = j < harf.length && same(ch, harf[j]); if (k) j++;
    const last = segs[segs.length - 1];
    if (last && last.k === k && !k) last.t += ch; else segs.push({ t: ch, k });
  }
  return segs;
}

/** Kendini dene: Türkçe bir kelime gösterilir, hangi kökten geldiği sorulur (3 şık). */
export function question(K, rnd = Math.random, avoid = []) {
  const all = K.flatMap(k => k.tr.map(w => ({ k, w })));
  const pool = all.filter(x => !avoid.includes(x.w.w)), x = (pool.length ? pool : all)[Math.floor(rnd() * (pool.length ? pool : all).length)];
  const wrong = shuffle(K.filter(k => k.id !== x.k.id), rnd).slice(0, 2);
  return { w: x.w, right: x.k.id, opts: shuffle([x.k, ...wrong], rnd).map(k => k.id) };
}

/** Kayıt: S.kok = { seen: {id: 1}, best, n }. */
export function get(S) { if (!S.kok || typeof S.kok !== 'object') S.kok = {}; if (!S.kok.seen || typeof S.kok.seen !== 'object') S.kok.seen = {}; return S.kok; }
export function see(S, id) { const z = get(S), yeni = !z.seen[id]; z.seen[id] = 1; return yeni; }
/** Turu bitirir, yeni rekor mu döndürür. */
export function finish(S, ok, n) { const z = get(S), rec = ok > (z.best || 0); z.best = Math.max(ok, z.best || 0); z.n = n; return rec; }
/** Açılan köklerden kaç Türkçe kelimeyi "zaten bildiği" ortaya çıktı. */
export function stats(S, K) {
  const seen = get(S).seen, open = K.filter(k => seen[k.id]);
  return { roots: open.length, total: K.length, words: open.reduce((t, k) => t + k.tr.length, 0), all: K.reduce((t, k) => t + k.tr.length, 0) };
}
