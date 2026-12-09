// Alıştırma ve test soruları. DOM'a dokunmaz; Node testlerinde de kullanılır.
//
// Soru türleri:
//   ar-tr       Arapçayı gör, Türkçesini seç
//   tr-ar       Türkçeyi gör, Arapçasını seç
//   listen-tr   Sesi dinle, Türkçesini seç
//   img-ar      Resme bak, Arapçasını seç (yalnızca resimli kelimeler)
//   write       Türkçeyi gör, Arapçasını ekran klavyesiyle yaz
//   sent-listen Cümleyi dinle, anlamını seç
//   sent-tr-ar  Türkçe cümleyi gör, Arapçasını seç

import { shuffle, normAr, lev } from './util.js';

export const KINDS = {
  'listen-tr': { title: 'Dinle, Türkçesini seç', hint: 'Sesi dinleyin, anlamını işaretleyin.', src: 'words' },
  'tr-ar': { title: 'Türkçeyi gör, Arapçasını seç', hint: 'Türkçe kelimenin Arapçasını işaretleyin.', src: 'words' },
  'ar-tr': { title: 'Arapçayı gör, Türkçesini seç', hint: 'Arapça kelimenin anlamını işaretleyin.', src: 'words' },
  'img-ar': { title: 'Resme bak, Arapçasını seç', hint: 'Resimdeki şeyin Arapçasını işaretleyin.', src: 'words' },
  'write': { title: 'Yaz', hint: 'Türkçe kelimenin Arapçasını ekran klavyesiyle yazın.', src: 'words' },
  'sent-listen': { title: 'Cümle dinle, anlamını seç', hint: 'Cümleyi dinleyin, anlamını işaretleyin.', src: 'sentences' },
  'sent-tr-ar': { title: 'Türkçe cümle, Arapçasını seç', hint: 'Türkçe cümlenin Arapçasını işaretleyin.', src: 'sentences' }
};
export const MIXED = ['ar-tr', 'listen-tr', 'tr-ar', 'img-ar'];

/**
 * Soru listesi üretir.
 * items: aday kelimeler/cümleler (hedefler); pool: yanlış şıklar için aynı türden tüm öğeler.
 * kinds: tek tür ya da karışık tür listesi. n: soru sayısı.
 */
export function buildQuiz(items, pool, kinds, n = 10, rnd = Math.random) {
  kinds = [].concat(kinds);
  const qs = [];
  const targets = shuffle(items, rnd);
  for (const it of targets) {
    if (qs.length >= n) break;
    const okKinds = kinds.filter(k => k !== 'img-ar' || it.img);
    if (!okKinds.length) continue;
    const kind = okKinds[qs.length % okKinds.length];
    // Yanlış şıklar: aynı Türkçe ya da aynı resme sahip olmayanlar; mümkünse aynı kategoriden.
    const bad = x => x.id === it.id || x.tr === it.tr || (kind === 'img-ar' && x.img && x.img === it.img) || (it.fasih && x.fasih && x.fasih.ar === it.fasih.ar);
    const same = shuffle(pool.filter(x => !bad(x) && x.cat && x.cat === it.cat), rnd);
    const other = shuffle(pool.filter(x => !bad(x) && !(x.cat && x.cat === it.cat)), rnd);
    const wrong = same.slice(0, 2).concat(other).slice(0, 3);
    qs.push({ kind, id: it.id, options: kind === 'write' ? [] : shuffle([it.id, ...wrong.map(x => x.id)], rnd) });
  }
  return qs;
}

/**
 * Yazılan cevabı kontrol eder. Harekeler, hemze biçimleri ve noktalama önemsizdir.
 * targets: kabul edilen doğru yazımlar (ör. seçili lehçe ve fasih).
 * Dönüş: 'ok' | 'near' (bir harf farkı) | 'bad'
 */
export function checkTyped(input, targets) {
  const a = normAr(input || '').join(' ');
  if (!a) return 'bad';
  let best = 'bad';
  for (const t of [].concat(targets)) {
    const b = normAr(t).join(' ');
    if (a === b) return 'ok';
    if (b.length > 3 && lev(a, b) <= 1) best = 'near';
  }
  return best;
}
