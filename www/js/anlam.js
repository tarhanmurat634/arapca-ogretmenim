// "Namazda ne diyorum?": namaz sözleri kelime kelime (DOM'suz, testli). Veri: data/rehber/anlam.json
const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Kendini dene: sorulacak parçaların sırası (aynı anlamlı tekrarlar bir kez sorulur). */
export function order(words, rnd = Math.random) {
  const seen = new Set(), ks = [];
  words.forEach((w, k) => { if (!seen.has(w.tr)) { seen.add(w.tr); ks.push(k); } });
  return shuffle(ks, rnd);
}
/** Üç şık: doğru anlam + aynı metinden (yetmezse bütün metinlerden) iki farklı anlam, karışık. */
export function options(words, k, pool = [], rnd = Math.random) {
  const right = words[k].tr, other = [...new Set(words.map(w => w.tr).filter(t => t !== right))];
  let wrong = shuffle(other, rnd).slice(0, 2);
  if (wrong.length < 2) wrong = wrong.concat(shuffle([...new Set(pool.filter(t => t !== right && !wrong.includes(t)))], rnd).slice(0, 2 - wrong.length));
  return shuffle([right, ...wrong], rnd);
}
/** Sonucu kaydeder: S.anlam[id] = { best, n } (n: soru sayısı). Yeni rekor mu döndürür. */
export function finish(S, id, ok, n) {
  if (!S.anlam || typeof S.anlam !== 'object') S.anlam = {};
  const B = S.anlam[id] || {}, rec = ok > (B.best || 0);
  S.anlam[id] = { best: Math.max(ok, B.best || 0), n };
  return rec;
}
