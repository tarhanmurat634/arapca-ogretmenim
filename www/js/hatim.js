// Hatim takibi: 30 cüz, hedef süre, günlük okuma miktarı, kaldığım sayfa, tamamlanan hatimler.
// Saf fonksiyonlar, testli. Tarih dışarıdan verilir ('YYYY-AA-GG').
// Sayfa numaraları 604 sayfalık Medine/Diyanet mushafına göredir: 1. cüz 1–21, sonraki her cüz 20 sayfa, 30. cüz 582–604.

import { addDays } from './srs.js';

export const JUZ = 30, PAGES = 604;
/** Hedef süre seçenekleri (gün). */
export const DURATIONS = [7, 15, 30, 40, 60, 90, 180, 365];

/** k. cüzün ilk ve son sayfası. */
export const juzPages = k => [k === 1 ? 1 : 2 + 20 * (k - 1), k === JUZ ? PAGES : 1 + 20 * k];
/** Sayfanın hangi cüzde olduğu. */
export const juzOf = p => Math.min(JUZ, Math.max(1, p <= 21 ? 1 : Math.floor((p - 2) / 20) + 1));

/** İki gün arasındaki gün farkı (b - a). */
export function daysBetween(a, b) {
  const t = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((t(b) - t(a)) / 864e5);
}

const valid = n => DURATIONS.includes(n) || (Number.isInteger(n) && n >= 1 && n <= 730);

/** Yeni hatim başlatır. days: hedef süre (gün). */
export function start(S, today, days) {
  if (!valid(days)) days = 30;
  S.hatim = { s: today, days, j: {}, p: 0 };
  return S.hatim;
}

/** Cüzü okundu / okunmadı yapar. */
export function toggle(S, k, today) {
  const H = S.hatim; if (!H || !(k >= 1 && k <= JUZ)) return;
  if (H.j[k]) delete H.j[k]; else H.j[k] = today;
}

/** Kaldığım sayfa (0 = yok). */
export function setPage(S, p) {
  const H = S.hatim; if (!H) return;
  p = Math.round(+p);
  H.p = p >= 1 && p <= PAGES ? p : 0;
}

/** Hedef süreyi değiştirir (başlangıç günü aynı kalır). */
export function setDays(S, days) { if (S.hatim && valid(days)) S.hatim.days = days; }

export const doneCount = H => (H ? Object.keys(H.j).length : 0);

/**
 * Hatim durumu.
 * done: okunan cüz, left: kalan, day: kaçıncı gün (1'den), end: hedef bitiş günü, daysLeft: bugün dahil kalan gün,
 * perDay: bugünden sonra günde kaç cüz, pages: günde yaklaşık kaç sayfa, expect: bugün sonuna kadar okunmuş olması gereken cüz,
 * diff: okunan - beklenen (eksi = geride), late: hedef süre geçti mi.
 */
export function stats(H, today) {
  const done = doneCount(H), left = JUZ - done;
  const day = Math.max(1, daysBetween(H.s, today) + 1), end = addDays(H.s, H.days - 1);
  const daysLeft = Math.max(0, H.days - day + 1), late = daysLeft === 0 && left > 0;
  const perDay = left === 0 ? 0 : left / Math.max(1, daysLeft);
  const expect = Math.min(JUZ, Math.ceil(JUZ * Math.min(day, H.days) / H.days));
  return { done, left, day, end, daysLeft, perDay, pages: Math.ceil(perDay * 20), expect, diff: done - expect, late, pct: Math.round(done / JUZ * 100) };
}

/** Sıradaki okunmamış cüz (yoksa 0). */
export const nextJuz = H => { for (let k = 1; k <= JUZ; k++) if (!H.j[k]) return k; return 0; };

/** Günlük miktarın okunuşu: "1 cüz (≈20 sayfa)", "4 sayfa". */
export function paceText(st) {
  if (!st.left) return '';
  if (st.perDay >= 1) { const c = Math.round(st.perDay * 10) / 10; return String(c).replace('.', ',') + ' cüz (≈' + st.pages + ' sayfa)'; }
  return st.pages + ' sayfa';
}

/** Hatmi bitirir: geçmişe eklenir, mevcut hatim kapanır. Bitmiş sayısını döndürür. */
export function finish(S, today) {
  const H = S.hatim; if (!H || doneCount(H) < JUZ) return 0;
  S.hatims = (S.hatims || []).concat({ s: H.s, e: today, days: daysBetween(H.s, today) + 1 });
  S.hatim = null;
  return S.hatims.length;
}

/** Hatmi yarıda bırakır (geçmişe eklenmez). */
export function abandon(S) { S.hatim = null; }
