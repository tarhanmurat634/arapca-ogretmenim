// Hava durumu çizimi (yalnızca Deneme uygulaması): seçili şehrin MERKEZ koordinatı Open-Meteo'ya sorulur.
// Konum izni yok, kişisel bilgi gönderilmez. Saatte en fazla bir istek; internet yoksa hiçbir şey gösterilmez.
// Open-Meteo ücretsiz planı ticari olmayan kullanım içindir; atıf: "Hava durumu: Open-Meteo.com".
import { logError } from './state.js';

export const HOST = 'api.open-meteo.com';
export const KAYNAK = 'Hava durumu: Open-Meteo.com';
const KEY = 'ao.hava', SURE = 60 * 60 * 1000;

/** İstek adresi: yalnızca enlem/boylam (2 hane, şehir merkezi) ve istenen alanlar. */
export const url = (lat, lon) => `https://${HOST}/v1/forecast?latitude=${(+lat).toFixed(2)}&longitude=${(+lon).toFixed(2)}&current=temperature_2m,weather_code,is_day&timezone=auto`;

/** WMO hava kodu -> tür. */
export function tur(code) {
  const c = +code;
  if (c === 0 || c === 1) return 'acik';
  if (c === 2 || c === 3) return 'bulut';
  if (c === 45 || c === 48) return 'sis';
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'yagmur';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'kar';
  if (c >= 95 && c <= 99) return 'firtina';
  return 'bulut';
}

/** Türün simgesi ve Arapça kelimesi: [simge, Arapça, okunuş, Türkçe] */
export const KELIME = {
  acik: ['☀️', 'شَمْسٌ', 'şems', 'güneş'],
  gece: ['🌙', 'قَمَرٌ', 'kamer', 'ay'],
  bulut: ['☁️', 'غَيْمٌ', 'gaym', 'bulut'],
  sis: ['🌫️', 'ضَبَابٌ', 'dabâb', 'sis'],
  yagmur: ['🌧️', 'مَطَرٌ', 'matar', 'yağmur'],
  kar: ['❄️', 'ثَلْجٌ', 'selc', 'kar'],
  firtina: ['⛈️', 'رَعْدٌ', "ra'd", 'gök gürültüsü'],
};

/** API cevabını sade bilgiye çevirir; bozuksa null. */
export function coz(j) {
  const c = j && j.current;
  if (!c || typeof c.temperature_2m !== 'number' || c.weather_code == null) return null;
  let t = tur(c.weather_code);
  const gece = c.is_day === 0;
  return { t, gece, k: t === 'acik' && gece ? 'gece' : t, derece: Math.round(c.temperature_2m) };
}

const oku = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
/** Önbellekteki bilgi (aynı şehir ve 1 saatten yeni ise). */
export function hazir(city, now = Date.now()) { const x = oku(); return x && x.city === city && now - x.at < SURE ? x.w : null; }

let bekliyor = false;
/** Gerekirse yeni bilgi ister. Yeni bilgi gelirse true döner. */
export async function yenile(ct, now = Date.now()) {
  if (!ct || bekliyor || hazir(ct.id, now) || typeof fetch !== 'function') return false;
  const x = oku();
  if (x && x.city === ct.id && x.fail && now - x.fail < 15 * 60 * 1000) return false;   // hata sonrası 15 dk bekle
  bekliyor = true;
  try {
    const ac = typeof AbortController === 'function' ? new AbortController() : null, tm = ac && setTimeout(() => ac.abort(), 8000);
    const r = await fetch(url(ct.lat, ct.lon), ac ? { signal: ac.signal } : {});
    if (tm) clearTimeout(tm);
    const w = r.ok ? coz(await r.json()) : null;
    if (!w) throw new Error('cevap ' + r.status);
    localStorage.setItem(KEY, JSON.stringify({ city: ct.id, at: now, w }));
    return true;
  } catch (e) {
    try { localStorage.setItem(KEY, JSON.stringify({ ...(x && x.city === ct.id ? x : { city: ct.id, at: 0 }), fail: now })); } catch (e2) { }
    if (e.name !== 'AbortError' && !/Failed to fetch|NetworkError|network/i.test(e.message)) logError('Hava durumu: ' + e.message);
    return false;
  } finally { bekliyor = false; }
}

/** Kartın arka planındaki canlandırma (aria-hidden). */
export function cizim(w) {
  if (!w) return '';
  const n = { yagmur: 18, firtina: 18, kar: 14 }[w.t] || 0, parca = cls => Array.from({ length: n }, (_, i) => `<i class="${cls}" style="left:${(i * 37) % 100}%;animation-delay:-${((i * 0.53) % 1.6).toFixed(2)}s;animation-duration:${(w.t === 'kar' ? 5 : 1) + (i % 5) * (w.t === 'kar' ? 0.6 : 0.12)}s"></i>`).join('');
  const ic = w.t === 'yagmur' || w.t === 'firtina' ? parca('dmla') : w.t === 'kar' ? parca('kar') : w.t === 'acik' ? `<i class="${w.gece ? 'ay' : 'gunes'}"></i>` : w.t === 'bulut' || w.t === 'sis' ? '<i class="blt b1"></i><i class="blt b2"></i>' : '';
  return `<span class="hvfx hv-${w.t}${w.t === 'firtina' ? ' hv-simsek' : ''}" aria-hidden="true">${ic}</span>`;
}
