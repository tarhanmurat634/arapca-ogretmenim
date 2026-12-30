// Namaz vakitleri: internetsiz hesap (adhan kütüphanesi, Diyanet/Türkiye yöntemi).
// Saf fonksiyonlar: şehir ve tarih dışarıdan verilir, testlerde de kullanılır.

import { CalculationMethod, Coordinates, PrayerTimes } from './vendor/adhan.js';

export const NAMES = [['fajr', 'İmsak'], ['sunrise', 'Güneş'], ['dhuhr', 'Öğle'], ['asr', 'İkindi'], ['maghrib', 'Akşam'], ['isha', 'Yatsı']];

/** Şehir kaydı: [id, ad, enlem, boylam, saat dilimi]. */
export const city = (list, id) => { const c = list.find(x => x[0] === id); return c && { id: c[0], name: c[1], lat: c[2], lon: c[3], tz: c[4] }; };

/** Şehrin saat dilimine göre o anın takvim günü: [yıl, ay, gün]. */
export function cityDay(c, now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: c.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now).map(x => [x.type, x.value]));
  return [+p.year, +p.month, +p.day];
}

/** Bir günün vakitleri. off: o günden kaç gün sonra. */
export function day(c, now = new Date(), off = 0) {
  const [y, m, d] = cityDay(c, now);
  const t = new PrayerTimes(new Coordinates(c.lat, c.lon), new Date(y, m - 1, d + off), CalculationMethod.Turkey());
  return NAMES.map(([k, label]) => ({ k, label, at: t[k] }));
}

/** Saat metni (şehrin saatine göre). */
export const hm = (c, d) => d.toLocaleTimeString('tr-TR', { timeZone: c.tz, hour: '2-digit', minute: '2-digit', hour12: false });

/** Şu anki vakit ve sıradaki vakit (yarının imsakı dahil). */
export function status(c, now = new Date()) {
  const today = day(c, now), all = today.concat(day(c, now, 1));
  const next = all.find(v => v.at > now);
  const cur = [...today].reverse().find(v => v.at <= now) || null;
  return { today, cur, next, left: next ? Math.round((next.at - now) / 60000) : 0 };
}

export const HICRI_AY = ['Muharrem', 'Safer', 'Rebîülevvel', 'Rebîülâhir', 'Cemâziyelevvel', 'Cemâziyelâhir', 'Recep', 'Şâban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'];
/** Kartın tarih satırı: miladi ("30 Aralık 2026 Çarşamba") ve hicri ("21 Recep 1448"; Umm al-Qura, Diyanet'le 1 gün fark olabilir). Hicri desteklenmezse ''. */
export function tarih(c, now = new Date()) {
  const miladi = now.toLocaleDateString('tr-TR', { timeZone: c.tz, day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' });
  let hicri = '';
  try {
    // Ay adı telefona bırakılmaz: bazı Android telefonlar hicri ayı miladi adla yazıyor ("22 Temmuz 1448"). Ay numarası alınır, adı listeden yazılır.
    const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: c.tz, day: 'numeric', month: 'numeric', year: 'numeric' });
    if (/islamic/.test(f.resolvedOptions().calendar)) {
      const p = Object.fromEntries(f.formatToParts(now).map(x => [x.type, x.value]));
      const g = parseInt(p.day, 10), a = parseInt(p.month, 10), y = parseInt(p.year, 10);
      if (g >= 1 && g <= 30 && a >= 1 && a <= 12 && y > 1400 && y < 1600) hicri = `${g} ${HICRI_AY[a - 1]} ${y}`;
    }
  } catch (e) { /* telefon hicri takvimi desteklemiyor */ }
  return { miladi, hicri };
}

/** Günün bölümü (kart rengi için): imsak-güneş şafak, akşam-yatsı akşam, yatsıdan imsaka gece, kalanı gündüz. */
export function zaman(c, now = new Date()) {
  const k = (status(c, now).cur || {}).k;
  return !k || k === 'isha' ? 'gece' : k === 'fajr' ? 'safak' : k === 'maghrib' ? 'aksam' : 'gunduz';
}

/** 75 -> "1 sa 15 dk" */
export const leftText = n => (n >= 60 ? Math.floor(n / 60) + ' sa ' : '') + (n % 60) + ' dk';

/** Geri sayım: ms -> ["01:55", "08"] (saat:dakika, saniye). Negatifse sıfır. */
export function countdown(ms) {
  const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60, z = n => String(n).padStart(2, '0');
  return [z(h) + ':' + z(m), z(s)];
}

/** Ana sayfa vakit kartı için: sıradaki vakit, kalan süre ve önceki vakitten bu yana geçen oran (0-1). */
export function homeInfo(c, now = new Date()) {
  const s = status(c, now);
  if (!s.next) return null;
  const prev = s.cur ? s.cur.at : day(c, now, -1)[5].at;
  const span = s.next.at - prev, frac = span > 0 ? Math.min(1, Math.max(0, (now - prev) / span)) : 0;
  return { today: s.today, next: s.next, frac, title: s.next.k === 'sunrise' ? 'Güneşin doğmasına kalan' : s.next.label + ' vaktine kalan' };
}
