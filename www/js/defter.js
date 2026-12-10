// Defterim: kullanıcının çeviriden kaydettiği cümleler ve aralıklı tekrar.
// Kayıtlar yalnızca telefonda (S.defter) tutulur. Kelime tekrarından (S.srs) ayrıdır.
import { INT, addDays } from './srs.js';

export const MAX = 300;   // Defterde en çok kayıt

/** Kayıt: {id, from, to, src, out, d: eklendiği gün, b: kutu, due: tekrar günü} */
const same = (e, x) => e.from === x.from && e.to === x.to && e.src.trim() === x.src.trim() && e.out.trim() === x.out.trim();

export const has = (S, x) => (S.defter || []).some(e => same(e, x));

/** Deftere ekler. Aynısı varsa ya da metin boşsa false döner. */
export function add(S, x, today) {
  S.defter = S.defter || [];
  const src = String(x.src || '').trim(), out = String(x.out || '').trim();
  if (!src || !out || has(S, { ...x, src, out })) return false;
  const id = 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  S.defter.unshift({ id, from: x.from, to: x.to, src: src.slice(0, 500), out: out.slice(0, 500), d: today, b: 0, due: addDays(today, INT[0]) });
  if (S.defter.length > MAX) S.defter.length = MAX;
  return true;
}

export function remove(S, id) { S.defter = (S.defter || []).filter(e => e.id !== id); }

export const due = (S, today) => (S.defter || []).filter(e => e.due <= today);

/** Tekrar sonucu: bildiyse sonraki kutuya, bilemediyse başa (yarın yeniden sorulur). */
export function review(S, id, ok, today) {
  const e = (S.defter || []).find(x => x.id === id);
  if (!e) return;
  e.b = ok ? Math.min(e.b + 1, INT.length - 1) : 0;
  e.due = addDays(today, INT[e.b]);
}

/** Tekrarda önce Arapça olmayan taraf sorulur, Arapçası hatırlanır. */
export function sides(e) {
  return e.to === 'ar' || e.from !== 'ar'
    ? { ask: e.src, askL: e.from, ans: e.out, ansL: e.to }
    : { ask: e.out, askL: e.to, ans: e.src, ansL: e.from };
}
