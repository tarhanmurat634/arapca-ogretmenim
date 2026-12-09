// Çevir bölümü: Türkçe (ya da Arapça) yazılan ifadeyi sözlükte ve cümlelerde arar.
// DOM'a dokunmaz; Node testlerinde de kullanılır.

import { normAr } from './util.js';

const TR_MAP = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'İ': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };

/** Türkçe metni karşılaştırma için sadeleştirir: küçük harf, Türkçe karakterler, noktalama. */
export const normTr = s => String(s).toLocaleLowerCase('tr')
  .replace(/[çğıİöşüâîû]/g, c => TR_MAP[c] || c)
  .replace(/\(.*?\)/g, ' ')
  .replace(/[^a-z0-9\s]/g, ' ')
  .replace(/\s+/g, ' ').trim();

const isArabic = s => /[؀-ۿ]/.test(s);

function scoreText(q, qTokens, text) {
  if (!text) return 0;
  if (text === q) return 100;
  if (text.startsWith(q + ' ') || text.startsWith(q)) return 80;
  if ((' ' + text + ' ').includes(' ' + q + ' ')) return 70;
  if (text.includes(q)) return 55;
  const words = text.split(' ');
  const hits = qTokens.filter(t => words.some(w => w.startsWith(t) || (t.length >= 4 && w.includes(t))));
  if (hits.length === qTokens.length) return 40 + hits.length;
  return hits.filter(t => t.length >= 3).length * 10;
}

/**
 * Sözlükte ve cümlelerde arar.
 * Dönüş: { words: [...], sentences: [...] } en iyi eşleşenler önce.
 */
export function search(query, data, limit = 8) {
  const raw = String(query || '').trim();
  if (!raw) return { words: [], sentences: [] };
  const sentences = data.topics.flatMap(t => t.items.map(s => Object.assign({ topic: t.title }, s)));
  let scoreOf;
  if (isArabic(raw)) {
    const q = normAr(raw).join(' ');
    const qt = q.split(' ');
    scoreOf = it => Math.max(...['fasih', 'eg', 'lev'].map(k => scoreText(q, qt, normAr(it[k].ar).join(' '))));
  } else {
    const q = normTr(raw);
    if (!q) return { words: [], sentences: [] };
    const qt = q.split(' ').filter(Boolean);
    scoreOf = it => scoreText(q, qt, normTr(it.tr));
  }
  const rank = list => list.map(it => ({ it, s: scoreOf(it) })).filter(x => x.s > 0)
    .sort((a, b) => b.s - a.s || a.it.tr.length - b.it.tr.length).slice(0, limit).map(x => x.it);
  return { words: rank(data.words), sentences: rank(sentences) };
}
