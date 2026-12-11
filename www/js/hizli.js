// Hızlı tur oyunları: 60 saniyede olabildiğince çok doğru. Ders geçtikçe ödül olarak açılır. DOM'suz, testli.
// Sorular yalnızca açılmış kelimelerden gelir. Sonuç: S.hiz = { oyunId: { best, n, d } }

export const SURE = 60;          // saniye
export const MIN_WORDS = 8;      // oyun için gereken en az açık kelime
export const GAMES = [
  { id: 'hiz', icon: '⚡', title: 'Hızlı tur', hint: 'Arapça kelimenin Türkçesini 60 saniyede olabildiğince çok bulun.', unlock: 10 },
  { id: 'kulak', icon: '👂', title: 'Kulak turu', hint: 'Duyduğunuz kelimenin resmini bulun.', unlock: 15 },
  { id: 'dy', icon: '✅', title: 'Doğru mu?', hint: 'Kelime ile anlamı eşleşiyor mu? Hızla karar verin.', unlock: 20 },
];
export const byId = id => GAMES.find(g => g.id === id);

const lessonsDone = S => Object.values(S.lessons || {}).filter(l => l.stars > 0).length;
export const isOpen = (S, g) => lessonsDone(S) >= g.unlock;
export const left = (S, g) => Math.max(0, g.unlock - lessonsDone(S));

/** Oyuna uygun kelimeler: Türkçesi (kulak turunda resmi) birbirinden farklı olanlar. */
export function pool(words, kind) {
  const key = kind === 'kulak' ? 'img' : 'tr', seen = new Set();
  return words.filter(w => w[key] && !seen.has(w[key]) && seen.add(w[key]));
}
export const canPlay = (words, kind) => pool(words, kind).length >= (kind === 'kulak' ? 4 : MIN_WORDS) && words.length >= MIN_WORDS;

const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/**
 * Yeni soru. last: bir önceki sorunun kelime id'si (arka arkaya aynı kelime gelmesin).
 * hiz:   { w, options: [tr x4], answer: tr }
 * kulak: { w, options: [img x4], answer: img }
 * dy:    { w, shown: tr, answer: true|false }
 */
export function question(kind, words, rnd = Math.random, last = null) {
  const P = pool(words, kind), cand = P.length > 1 ? P.filter(w => w.id !== last) : P, w = pick(cand, rnd);
  if (kind === 'dy') {
    const truth = rnd() < 0.5;
    return { w, shown: truth ? w.tr : pick(P.filter(x => x.tr !== w.tr), rnd).tr, answer: truth };
  }
  const key = kind === 'kulak' ? 'img' : 'tr';
  const wrong = shuffle(P.filter(x => x[key] !== w[key]), rnd).slice(0, 3).map(x => x[key]);
  return { w, options: shuffle([w[key], ...wrong], rnd), answer: w[key] };
}

/** Puan: doğru başına 1; üst üste her 5 doğruda +1 artı. */
export const points = (ok, streak) => ok ? 1 + (streak > 0 && streak % 5 === 0 ? 1 : 0) : 0;
/** Kazanılan günlük puan (XP): skorun yarısı, en çok 10. */
export const xpFor = score => Math.min(10, Math.ceil(score / 2));

/** Sonucu kaydeder; yeni rekor mu döndürür. */
export function finish(S, id, score, today) {
  if (!S.hiz || typeof S.hiz !== 'object') S.hiz = {};
  const old = S.hiz[id] || { best: 0, n: 0 }, rec = score > old.best;
  S.hiz[id] = { best: Math.max(score, old.best), n: old.n + 1, d: today };
  return { rec: rec && old.n > 0, best: S.hiz[id].best };
}
