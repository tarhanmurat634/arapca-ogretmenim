// Kısa hikâyeler: kilit ve ilerleme. DOM'suz, testli.
// Hikâye: { id, topic, icon, title, desc, lines: [{ar, tl, tr}], quiz: [{q, options, answer}] }
// Hikâyeler her zaman Fasih Arapçadır; bir konuşma konusu açılınca açılır (diyaloglar gibi).

export { isOpen } from './diyalog.js';

/** Anlama sorularında geçme sınırı: 3 sorudan en az 2 doğru. */
export const passed = (ok, n) => n > 0 && ok / n >= 0.66;

/** Sonuç: en iyi doğru sayısı saklanır. S.hik = { id: { ok, n, d } } */
export function finish(S, id, ok, n, today) {
  if (!S.hik || typeof S.hik !== 'object') S.hik = {};
  const old = S.hik[id];
  S.hik[id] = { ok: Math.max(ok, old ? old.ok : 0), n, d: today };
  return S.hik[id];
}
/** Bu hikâye daha önce geçildi mi? (Puan bir kez verilir.) */
export const done = (S, id) => { const r = S.hik && S.hik[id]; return !!(r && passed(r.ok, r.n)); };
