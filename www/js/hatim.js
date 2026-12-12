// Hatim ve Kur'an okuma planı (DOM'suz, testli). Kur'an metni içermez; yalnızca okunan cüzler işaretlenir.
//   S.hatim = { start: 'YYYY-MM-DD', days: hedef gün, done: { cüz no: gün }, n: tamamlanan hatim sayısı, last: son bitiş günü }
export const CUZ = 30, SAYFA = 604;
export const PLANS = [7, 10, 15, 30, 60, 120];
const D = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
export const dayDiff = (a, b) => Math.round((D(b) - D(a)) / 864e5);

export function get(S) { const H = S.hatim && typeof S.hatim === 'object' ? S.hatim : (S.hatim = {}); H.done = H.done || {}; H.n = H.n || 0; return H; }
/** Yeni plan: ilerleme sıfırlanır (keep: süre değişince işaretler kalsın). */
export function start(S, days, today, keep = false) {
  const H = get(S); days = Math.max(1, Math.min(365, Math.floor(days) || 30));
  if (!keep) { H.done = {}; H.start = today; } else if (!H.start) H.start = today;
  H.days = days; return H;
}
export const active = S => !!(S.hatim && S.hatim.start && S.hatim.days);
/** Cüz işaretle / kaldır. Hepsi bitince hatim sayısı artar; true döner. */
export function toggle(S, k, today) {
  const H = get(S); if (k < 1 || k > CUZ) return false;
  if (H.done[k]) { delete H.done[k]; return false; }
  H.done[k] = today;
  if (Object.keys(H.done).length === CUZ) { H.n++; H.last = today; return true; }
  return false;
}
export const doneCount = S => Object.keys(get(S).done).length;
/** Günlük hedef metni */
export function perDay(days) {
  const c = CUZ / days;
  if (c >= 1) return Number.isInteger(c) ? `günde ${c} cüz` : `günde yaklaşık ${Math.round(c * 10) / 10} cüz`;
  return `günde yaklaşık ${Math.round(SAYFA / days)} sayfa`;
}
/** Durum: kaçıncı gün, bugüne kadar okunması gereken, okunan, fark (+ ileride, − geride) */
export function status(S, today) {
  const H = get(S), day = Math.max(1, dayDiff(H.start, today) + 1), expected = Math.min(CUZ, Math.ceil(day * CUZ / H.days)), done = doneCount(S);
  return { day, expected, done, diff: done - expected, left: Math.max(0, H.days - day), over: day > H.days && done < CUZ, finished: done === CUZ };
}
/** Sıradaki okunmamış cüz (yoksa 0) */
export const next = S => { const H = get(S); for (let k = 1; k <= CUZ; k++) if (!H.done[k]) return k; return 0; };
