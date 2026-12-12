// Aile yarışması: aynı telefonda 2-6 kişi sırayla soru cevaplar (DOM'suz, testli).
// Sorular dini.json'daki bilgi, yarışma (üç şık) ve doğru-yanlış sorularından gelir.
// Her turda herkes birer soru alır; doğru cevap 1 puan. Sonda sıralama gösterilir.
// Kayıt: S.aile = { names: [son oyuncular], n: oynanan oyun, seen: { soruId: kaç kez } }

export const MIN = 2, MAX = 6, TURLAR = [3, 5, 10], AD = 16;

const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Ad temizliği: boşluklar sadeleşir, en fazla AD harf; boşsa "k. oyuncu". */
export const cleanName = (s, k) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, AD).trim() || `${k + 1}. oyuncu`;

/** Aynı ad iki kez yazılırsa ayırt edilsin diye sonuna (2), (3) eklenir. */
export function names(list) {
  const out = [];
  list.forEach((s, k) => { const b = cleanName(s, k); let n = b, i = 2; while (out.includes(n)) n = `${b} (${i++})`; out.push(n); });
  return out;
}

/** Soru havuzu: { id, q, opts, right, info } (right: doğru şıkkın sırası, karıştırılmadan önce o[0]). */
export function pool(D) {
  if (!D) return [];
  const three = [...(D.bilgi || []), ...(D.yarisma || [])].map(x => ({ id: x.id, q: x.q, o: x.o }));
  const dy = (D.dy || []).map(x => ({ id: x.id, q: x.q, dy: true, a: x.a, info: x.info }));
  return [...three, ...dy];
}

/** Oyunun soruları: en az sorulanlar önce, aynı olanlar karışık; kişi × tur kadar. */
export function pick(items, seen = {}, n, rnd = Math.random) {
  return shuffle(items, rnd).sort((x, y) => (seen[x.id] || 0) - (seen[y.id] || 0)).slice(0, n).map(x => x.id);
}

/** Yeni oyun durumu */
export function start(list, tur, items, seen = {}, rnd = Math.random) {
  const P = names(list).slice(0, MAX);
  return { players: P.map(name => ({ name, score: 0 })), tur, ids: pick(items, seen, P.length * tur, rnd), i: 0, q: null, end: false };
}

/** Şu anki sorunun sahibi (sırayla: 1., 2., ... oyuncu, sonra yine 1.) */
export const turnOf = z => z.i % z.players.length;
/** Kaçıncı tur */
export const roundOf = z => Math.floor(z.i / z.players.length) + 1;

/** Soruyu ekrana hazırlar: şıklar (doğru-yanlışta sabit sıra) ve doğru şıkkın yeri. */
export function ask(it, rnd = Math.random) {
  if (it.dy) return { opts: ['Doğru', 'Yanlış'], right: it.a ? 0 : 1, pick: null };
  const opts = shuffle(it.o, rnd);
  return { opts, right: opts.indexOf(it.o[0]), pick: null };
}

/** Cevap: doğruysa sıradaki oyuncuya 1 puan. Cevaplanmış soruya ikinci cevap sayılmaz. */
export function answer(z, k) {
  if (!z.q || z.q.pick != null || z.end) return false;
  z.q.pick = k;
  const ok = k === z.q.right;
  if (ok) z.players[turnOf(z)].score++;
  return ok;
}

/** Sonraki soruya geçer; sorular bittiyse oyunu bitirir. true: oyun bitti. */
export function next(z) {
  if (z.i + 1 >= z.ids.length) { z.end = true; return true; }
  z.i++; z.q = null; return false;
}

/** Sıralama: puana göre, eşitlerde aynı derece (1, 1, 3 gibi). */
export function ranking(players) {
  const L = players.map((p, k) => ({ ...p, k })).sort((a, b) => b.score - a.score || a.k - b.k);
  L.forEach((p, j) => { p.rank = j && p.score === L[j - 1].score ? L[j - 1].rank : j + 1; });
  return L;
}

/** Kazananlar (herkes 0 puandaysa kimse kazanmaz) */
export const winners = players => { const m = Math.max(...players.map(p => p.score)); return m > 0 ? players.filter(p => p.score === m).map(p => p.name) : []; };

/** Oyun bitince kayıt: adlar, oyun sayısı, sorulan sorular. */
export function finish(S, z) {
  const a = S.aile = S.aile || {};
  a.names = z.players.map(p => p.name);
  a.n = (a.n || 0) + 1;
  a.seen = a.seen || {};
  z.ids.forEach(id => { a.seen[id] = (a.seen[id] || 0) + 1; });
  return a;
}
