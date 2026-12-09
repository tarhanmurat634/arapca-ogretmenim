// Sure ezberi: kelime gizleme, zincir yöntemi ve tekrar programı (yeni / yakın / uzak).
// Saf fonksiyonlar, testli.

import { INT, addDays } from './srs.js';

/** Gizleme seviyesi: 0 hiç, 1 üçte bir, 2 yarısı, 3 ilk kelime dışında, 4 hepsi. true = gizli. */
export const LEVELS = ['Hepsi görünsün', 'Biraz gizle', 'Yarısını gizle', 'İlk kelime kalsın', 'Hepsini gizle'];
export function hideMask(n, level) {
  return Array.from({ length: n }, (_, i) => level === 0 ? false : level === 1 ? i % 3 === 2 : level === 2 ? i % 2 === 1 : level === 3 ? i > 0 : true);
}

/** Zincir yöntemi: 1, 2, 1+2, 3, 1+2+3 ... Her adım ayet sıra numaralarının listesi. */
export function chain(n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push([i]);
    if (i > 0) out.push(Array.from({ length: i + 1 }, (_, k) => k));
  }
  return out;
}

/** Sure durumu: '' (başlanmadı), 'learn' (ezberleniyor), 'done' (ezberlendi, tekrar programında). */
export const st = (S, n) => (S.hifz && S.hifz[n]) || null;

export function start(S, n) { S.hifz = S.hifz || {}; if (!S.hifz[n]) S.hifz[n] = { s: 'learn' }; }

/** "Ezberledim": tekrar programına girer (yarın ilk tekrar). */
export function memorized(S, n, today) { S.hifz = S.hifz || {}; S.hifz[n] = { s: 'done', b: 0, due: addDays(today, INT[0]), d: today }; }

/** Tekrar sonucu: hatasızsa aralık uzar, zorlandıysa başa döner. */
export function review(S, n, ok, today) {
  const h = S.hifz[n]; if (!h || h.s !== 'done') return;
  h.b = ok ? Math.min(INT.length - 1, h.b + 1) : 0;
  h.due = addDays(today, INT[h.b]);
}

/** Bugün tekrar edilecek sureler. */
export const due = (S, today) => Object.entries(S.hifz || {}).filter(([, h]) => h.s === 'done' && h.due <= today).map(([n]) => (/^\d+$/.test(n) ? +n : n));

/** Tekrar aşaması adı (yeni / yakın / uzak). */
export const phase = h => !h ? '' : h.s === 'learn' ? 'Ezberleniyor' : h.b <= 1 ? 'Yeni ezber' : h.b <= 3 ? 'Yakın tekrar' : 'Uzak tekrar';
