// Dini eğitim etkinlikleri (DOM'suz, testli). İçerik data/dini.json'da, kontrol aşamasında.
//  - Bilgi yarışması: üç şıktan doğrusunu seçmek.
//  - Doğru mu, yanlış mı?: cümleye karar vermek.
//  - Bulmaca: soruyu okuyup karışık harflere dokunarak cevabı kurmak.
//  - Sıralama: maddeleri doğru sıraya dokunarak dizmek.
//  - Hafıza oyunu: kapalı kartları ikişer çevirip eşlerini bulmak.
//  - Eşleştirme: soldakini seçip sağdaki eşine dokunmak.
//  - Yarışma: zorlaşan 10 soru, puan basamakları, baraj, 2 joker, çekilme.
// Sonuç: S.dini = { bilgi|dy|bul|sir: { best, n, d, seen: { id: kaç kez } } }

export const GAMES = [
  { id: 'bilgi', icon: '🏆', title: 'Bilgi yarışması', hint: 'Üç şıktan doğrusunu seçin.', key: 'bilgi' },
  { id: 'dy', icon: '✅', title: 'Doğru mu, yanlış mı?', hint: 'Cümle doğru mu, yanlış mı? Karar verin.', key: 'dy' },
  { id: 'bul', icon: '🧩', title: 'Bulmaca', hint: 'Harflere sırayla dokunup cevabı tamamlayın.', key: 'items' },
  { id: 'sir', icon: '🔢', title: 'Sıralama', hint: 'Maddelere doğru sırayla dokunun.', key: 'sirala' },
  { id: 'haf', icon: '🃏', title: 'Hafıza oyunu', hint: 'Kartları ikişer çevirip eşlerini bulun.', key: 'hafiza' },
  { id: 'esl', icon: '🔗', title: 'Eşleştirme', hint: 'Soldan birini seçin, sonra sağdaki eşine dokunun.', key: 'eslesme' },
  { id: 'yar', icon: '🎤', title: 'Yarışma', hint: 'Sorular gittikçe zorlaşır; 2 joker hakkınız var, istediğinizde çekilebilirsiniz.', key: 'yarisma' },
];
export const byId = id => GAMES.find(g => g.id === id);
export const TUR = { bilgi: 10, dy: 10, bul: 10, sir: 5, haf: 6, esl: 5, yar: 10 };   // hafıza oyununda: çift sayısı   // bir turdaki soru / etkinlik sayısı
/** Etkinliğin soruları (dini.json içinden) */
export const itemsOf = (D, id) => (D && D[byId(id).key]) || [];
export const EKSTRA = 0;   // cevaba eklenen şaşırtmaca harf sayısı (basit kalsın diye yok)
const ABC = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';

/** Cevabın harfleri (Türkçe büyük harf) */
export const letters = a => [...String(a).toLocaleUpperCase('tr')].filter(ch => ABC.includes(ch));

const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Seçilecek harfler: cevabın harfleri + birkaç şaşırtmaca, karışık. */
export function tiles(a, rnd = Math.random, extra = EKSTRA) {
  const L = letters(a), pool = [...ABC].filter(ch => !L.includes(ch));
  const more = shuffle(pool, rnd).slice(0, extra);
  let t = shuffle([...L, ...more], rnd);
  // Harfler cevapla aynı sırada çıkmasın
  for (let k = 0; k < 5 && t.slice(0, L.length).join('') === L.join(''); k++) t = shuffle(t, rnd);
  return t;
}

/** Şıkları karıştırır; doğru cevap her zaman ilk sıradaki (o[0]). */
export const options = (o, rnd = Math.random) => shuffle(o, rnd);

/** Tur soruları: en az sorulanlar önce, aynı sayıdakiler karışık. */
export function round(items, seen = {}, rnd = Math.random, n = TUR.bul) {
  return shuffle(items, rnd).sort((x, y) => (seen[x.id] || 0) - (seen[y.id] || 0)).slice(0, n).map(x => x.id);
}

/** Kutulara dizilen harfler (seçilen taş sıraları) cevaba eşit mi? */
export const word = (fill, t) => fill.map(i => t[i]).join('');
export const isRight = (fill, t, a) => word(fill, t) === letters(a).join('');

/**
 * İpucu: doğru giden baştaki harfler kalır, gerisi boşalır, sıradaki doğru harf konur.
 * Yeni fill dizisini döndürür (cevap tamsa aynısını).
 */
export function hint(fill, t, a) {
  const L = letters(a);
  let k = 0; while (k < fill.length && k < L.length && t[fill[k]] === L[k]) k++;
  const keep = fill.slice(0, k);
  if (k >= L.length) return keep;
  const i = t.findIndex((ch, j) => ch === L[k] && !keep.includes(j));
  return i < 0 ? keep : [...keep, i];
}

/* ---------- Hafıza oyunu ---------- */
/** Kart destesi: her kavramdan iki kart, karışık (kavram kimlikleri). */
export const deck = (ids, rnd = Math.random) => shuffle([...ids, ...ids], rnd);
/** Puan: hamle azaldıkça artar (en iyi oyun: çift sayısı kadar hamle). */
export const hafScore = (moves, pairs = TUR.haf) => Math.max(1, pairs * 3 - Math.max(0, moves - pairs));

/* ---------- Eşleştirme ---------- */
/** Sol ve sağ sütun sırası (birbirinden bağımsız karışık). */
export const sides = (ids, rnd = Math.random) => ({ L: shuffle(ids, rnd), R: shuffle(ids, rnd) });
/** Puan: her çift 2, her yanlış eşleştirme 1 eksik (en az 1). */
export const eslScore = (miss, pairs = TUR.esl) => Math.max(1, pairs * 2 - miss);
/** Çiftli oyunlar (tur tek ekranda biter) */
export const PAIRS = ['haf', 'esl'];

/* ---------- Yarışma ---------- */
/** Puan basamakları: n. soruyu bilince kazanılan toplam puan */
export const LADDER = [1, 2, 3, 5, 10, 15, 20, 30, 40, 50];
/** Baraj: bu kadar soru bilinince puan güvenceye alınır (yanlışta kaybolmaz). */
export const BARAJ = [5, 8];
/** Kaç soru (lv 1, 2, 3) */
export const YAR_LV = [4, 3, 3];
/** Bilinen soru sayısına göre puan */
export const prize = c => c > 0 ? LADDER[Math.min(c, LADDER.length) - 1] : 0;
/** Yanlış cevapta kalan puan: geçilen son barajın puanı */
export const kept = c => { const b = BARAJ.filter(x => x <= c).pop(); return b ? prize(b) : 0; };
/** Tur: her zorluktan en az sorulanlar, kolaydan zora. */
export function yarRound(items, seen = {}, rnd = Math.random) {
  return YAR_LV.flatMap((n, k) => round(items.filter(x => x.lv === k + 1), seen, rnd, n));
}
/** Pas jokeri: aynı zorlukta, turda olmayan yeni soru (yoksa null). */
export function swap(items, ids, id, seen = {}, rnd = Math.random) {
  const lv = (items.find(x => x.id === id) || {}).lv, pool = items.filter(x => x.lv === lv && !ids.includes(x.id));
  return pool.length ? round(pool, seen, rnd, 1)[0] : null;
}
/** Yarı yarıya jokeri: gizlenecek yanlış şıkkın sırası (opts karışık şıklar, right doğru cevap). */
export function half(opts, right, rnd = Math.random) {
  const w = opts.map((o, i) => o === right ? -1 : i).filter(i => i >= 0);
  return w[Math.floor(rnd() * w.length)];
}

/* ---------- Sıralama ---------- */
/** Maddeleri karıştırır (doğru sırada çıkmasın). Madde sıra numaralarını döndürür. */
export function mix(n, rnd = Math.random) {
  const ids = [...Array(n).keys()];
  let t = shuffle(ids, rnd);
  for (let k = 0; k < 5 && n > 1 && t.every((x, i) => x === i); k++) t = shuffle(ids, rnd);
  return t;
}
/** Dizilen sıra (madde numaraları) için her yerin doğru mu olduğu */
export const marks = order => order.map((x, i) => x === i);
export const ordered = (order, n) => order.length === n && order.every((x, i) => x === i);

/** Bulmaca ve sıralamada puan: ipucusuz / ilk denemede 2, ipuçlu / tekrar denemede 1, cevabı görüp geçince 0. Yarışma ve doğru-yanlışta doğru başına 1. */
export const points = (ok, hints) => !ok ? 0 : hints ? 1 : 2;
/** Günlük puan: tur puanının yarısı, en çok 10. */
export const xpFor = score => Math.min(10, Math.ceil(score / 2));

/** Turu kaydeder (kind: etkinlik id); yeni rekor mu döndürür. */
export function finish(S, kind, ids, score, today) {
  if (!S.dini || typeof S.dini !== 'object') S.dini = {};
  const B = S.dini[kind] = S.dini[kind] || {}, rec = (B.n || 0) > 0 && score > (B.best || 0);
  B.seen = B.seen || {}; ids.forEach(id => { B.seen[id] = (B.seen[id] || 0) + 1; });
  B.best = Math.max(score, B.best || 0); B.n = (B.n || 0) + 1; B.d = today;
  return { rec, best: B.best };
}
