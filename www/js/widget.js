// Ana ekran kutucuğu (Android widget) için veri: sıradaki namaz vakti ve günün kelimesi.
// Kutucuk JavaScript çalıştıramaz; uygulama açılınca önümüzdeki GUN günün vakitleri ve
// kelimeleri hazırlanıp Android'e verilir (AoWidget.set). Kutucuk saate bakıp sıradakini seçer.
// DOM'suz, testli. İnternet kullanılmaz.

import * as P from './prayer.js';
import { seeded, shuffle } from './util.js';
import { NATIVE, plugin } from './speech.js';
import { logError } from './state.js';

export const GUN = 7;

const pad = n => String(n).padStart(2, '0');
const key = ([y, m, d]) => `${y}-${pad(m)}-${pad(d)}`;
const addDay = (k, n) => { const [y, m, d] = k.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; };

/** O günün kelimesi: ana sayfadaki "Günün kelimeleri"nin ilki (aynı tohum). */
export function wordOf(words, dayKey, style) {
  if (!words.length) return null;
  const id = shuffle(words.map(w => w.id), seeded(+dayKey.replace(/-/g, '')))[0], w = words.find(x => x.id === id);
  const v = w[style] || w.fasih;
  return { ar: v.ar, tl: v.tl, tr: w.tr };
}

/**
 * Kutucuk verisi. city: P.city(...) ya da null; words: açılmış kelimeler.
 * { v: 1, city, made, days: [{ d: 'YYYY-MM-DD', t: [[ad, 'SS:DD', ms], ...], w: { ar, tl, tr } }] }
 */
export function snapshot(city, words, style, now = new Date()) {
  const first = city ? key(P.cityDay(city, now)) : `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const days = [];
  for (let i = 0; i < GUN; i++) {
    const d = addDay(first, i);
    days.push({ d, t: city ? P.day(city, now, i).map(v => [v.label, P.hm(city, v.at), v.at.getTime()]) : [], w: wordOf(words, d, style) });
  }
  return { v: 1, city: city ? city.name : '', made: now.getTime(), days };
}

/** Kutucuğun göstereceği (Android'deki seçimle aynı kural; testte doğrulanır). */
export function pick(snap, now = Date.now(), today) {
  const all = snap.days.flatMap(x => x.t), next = all.find(t => t[2] > now) || null;
  const day = snap.days.find(x => x.d === today) || null;
  return { next, word: day ? day.w : null };
}

const AW = NATIVE ? plugin('AoWidget') : null;
let last = '';
/** Sürekli vakit bildirimini açar/kapatır (Android). { on, izin } ya da web'de null. */
export async function surekli(on) {
  if (!AW) return null;
  try { return await AW.surekli({ on: !!on }); } catch (e) { logError('Vakit bildirimi: ' + e.message); return null; }
}
/** Bildirimden zikir (Android): düğmeyi ve gösterilecek zikri ayarlar; bildirimde basılan, henüz eklenmemiş sayıyı döndürür. */
export async function zikir(z) {
  if (!AW) return 0;
  try { return (await AW.zikir(z)).ek | 0; } catch (e) { logError('Bildirim zikri: ' + e.message); return 0; }
}
/** Veriyi Android'e verir (değişmediyse göndermez). */
export async function sync(city, words, style) {
  if (!AW) return false;
  try {
    const s = JSON.stringify(snapshot(city, words, style)), body = s.replace(/"made":\d+,/, '');
    if (body === last) return true;
    await AW.set({ data: s }); last = body; return true;
  } catch (e) { logError('Kutucuk: ' + e.message); return false; }
}
