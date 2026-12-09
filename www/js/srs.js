// Aralıklı tekrar (Leitner kutuları), tekrar takvimi ve haftalık rapor.
// DOM'a dokunmaz; Node testlerinde de kullanılır.
//
// Her kelime bir kutudadır. Doğru cevap kelimeyi bir üst kutuya taşır ve tekrarını uzatır;
// yanlış cevap 0. kutuya döndürür (ertesi gün tekrar). Kutu aralıkları (gün):
export const INT = [1, 3, 7, 14, 30, 60];
export const MAX_REVIEW = 15;   // Bir tekrar turunda en çok soru

/** 'YYYY-MM-DD' gününe n gün ekler (yerel saat). */
export function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number), t = new Date(y, m - 1, d + n);
  return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
}

/** Kelimeyi tekrar sistemine ekler (zaten varsa dokunmaz). İlk tekrar ertesi gün. */
export function enroll(S, id, today) {
  if (!S.srs[id]) S.srs[id] = { b: 0, due: addDays(today, INT[0]) };
}

/**
 * Bir cevabı işler. Vakti gelmiş kelimede doğru cevap kutuyu bir artırır;
 * vakti gelmemiş kelimede doğru cevap kutuyu değiştirmez (erken tekrar).
 * Yanlış cevap her zaman 0. kutuya ve ertesi güne döndürür.
 */
export function review(S, id, ok, today) {
  const c = S.srs[id];
  if (!c) { if (ok) enroll(S, id, today); else S.srs[id] = { b: 0, due: addDays(today, INT[0]) }; return S.srs[id]; }
  if (!ok) { c.b = 0; c.due = addDays(today, INT[0]); }
  else if (c.due <= today) { c.b = Math.min(c.b + 1, INT.length - 1); c.due = addDays(today, INT[c.b]); }
  return c;
}

/** Bugün (ya da daha önce) tekrar vakti gelmiş kelimeler, en gecikmiş önce. */
export const dueList = (S, today) => Object.entries(S.srs).filter(([, c]) => c.due <= today)
  .sort((a, b) => a[1].due.localeCompare(b[1].due) || a[1].b - b[1].b).map(([id]) => id);

/** Önümüzdeki günlerde kaç kelimenin tekrarı var. İlk gün gecikmişleri de sayar. */
export function forecast(S, today, days = 7) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(today, i);
    out.push({ d, n: Object.values(S.srs).filter(c => i === 0 ? c.due <= d : c.due === d).length });
  }
  return out;
}

/** Kutulara göre dağılım: yeni (0-1), öğreniliyor (2-3), kalıcı (4-5). */
export function boxes(S) {
  const r = { yeni: 0, ogreniliyor: 0, kalici: 0 };
  Object.values(S.srs).forEach(c => { r[c.b <= 1 ? 'yeni' : c.b <= 3 ? 'ogreniliyor' : 'kalici']++; });
  return r;
}

/** Günlük istatistik kaydı: a = cevap, ok = doğru, l = geçilen ders. */
export function stat(S, today, key, n = 1) {
  const s = S.stat[today] || (S.stat[today] = { a: 0, ok: 0, l: 0 });
  s[key] = (s[key] || 0) + n;
}

/** Son 7 günün raporu (bugün dahil). */
export function weekReport(S, today) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(today, -i), s = S.stat[d] || {};
    days.push({ d, xp: S.xp[d] || 0, a: s.a || 0, ok: s.ok || 0, l: s.l || 0, goal: (S.xp[d] || 0) >= S.goal });
  }
  const sum = k => days.reduce((n, x) => n + x[k], 0);
  const start = addDays(today, -6);
  const newWords = Object.values(S.learned).filter(d => typeof d === 'string' && d >= start && d <= today).length;
  return { days, xp: sum('xp'), a: sum('a'), ok: sum('ok'), l: sum('l'), active: days.filter(x => x.a || x.xp).length,
    goals: days.filter(x => x.goal).length, pct: sum('a') ? Math.round(sum('ok') / sum('a') * 100) : 0, newWords };
}
