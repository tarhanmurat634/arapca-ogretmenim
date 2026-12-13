// İmsakiye: Ramazan ayının 29-30 günlük vakit çizelgesi (DOM'suz, testli). Vakitler prayer.js ile telefonda hesaplanır.
// Ramazan'ın 1. günü ve bayram günü Umm al-Qura hicri takviminden alınmıştır (aşağıdaki çizelge, Intl ile üretildi).
// Diyanet'in ilan ettiği gün bir gün farklı olabilir: kullanıcı başlangıcı ±1 gün kaydırabilir (S.imsakiye.adj).
import * as P from './prayer.js';

/** hicri yıl -> [Ramazan 1. gün, Ramazan Bayramı 1. gün] */
export const RAMAZAN = {
  1447: ['2026-02-18', '2026-03-20'], 1448: ['2027-02-08', '2027-03-09'], 1449: ['2028-01-28', '2028-02-26'],
  1450: ['2029-01-16', '2029-02-14'], 1451: ['2030-01-05', '2030-02-04'], 1452: ['2030-12-26', '2031-01-24'],
  1453: ['2031-12-16', '2032-01-14'], 1454: ['2032-12-04', '2033-01-03'], 1455: ['2033-11-23', '2033-12-23'],
  1456: ['2034-11-12', '2034-12-12'],
};
const DAY = 864e5;
const ms = k => Date.parse(k + 'T12:00:00Z');
export const addDays = (k, n) => new Date(ms(k) + n * DAY).toISOString().slice(0, 10);
export const diff = (a, b) => Math.round((ms(b) - ms(a)) / DAY);

export function adj(S, hy) { const a = S.imsakiye && S.imsakiye.adj && S.imsakiye.adj[hy]; return a === 1 || a === -1 ? a : 0; }
export function setAdj(S, hy, a) {
  if (!S.imsakiye || typeof S.imsakiye !== 'object') S.imsakiye = {};
  if (!S.imsakiye.adj || typeof S.imsakiye.adj !== 'object') S.imsakiye.adj = {};
  a = Math.max(-1, Math.min(1, a | 0)); if (a) S.imsakiye.adj[hy] = a; else delete S.imsakiye.adj[hy];
}
/** Ramazan bilgisi: { hy, start, bayram, days } (kullanıcı ayarıyla). */
export function ramazan(S, hy) {
  const r = RAMAZAN[hy]; if (!r) return null;
  const a = adj(S, hy), start = addDays(r[0], a), bayram = addDays(r[1], a);
  return { hy, start, bayram, days: diff(start, bayram), adj: a };
}
/** Gösterilecek Ramazan: bugün Ramazan'daysa o, değilse sıradaki. */
export function current(S, today) {
  for (const hy of Object.keys(RAMAZAN).map(Number).sort((a, b) => a - b)) {
    const r = ramazan(S, hy);
    if (today < r.bayram) return r;
  }
  return null;
}
/** Ramazan'ın kaçıncı günü (1..days) ya da 0 (Ramazan dışı). */
export function dayNo(r, today) { const n = diff(r.start, today) + 1; return n >= 1 && n <= r.days ? n : 0; }

/** Şehir ve gün için vakitler (şehrin takvim günü). */
export const times = (c, k) => P.day(c, new Date(ms(k)), 0);
/** Çizelge: [{ n, d, t: [6 vakit {k,label,at}] }] */
export function rows(c, r) { return Array.from({ length: r.days }, (_, i) => { const d = addDays(r.start, i); return { n: i + 1, d, t: times(c, d) }; }); }

/** Üstteki sayaç: Ramazan'da iftara ya da sahura (imsak) kalan; dışında Ramazan'a kalan gün. */
export function countdown(c, r, now = new Date(), today) {
  const n = dayNo(r, today);
  if (!n) { const g = diff(today, r.start); return g > 0 ? { kind: 'gun', days: g } : null; }
  const t = times(c, today), imsak = t[0].at, iftar = t[4].at;
  if (now < imsak) return { kind: 'sahur', at: imsak, left: Math.round((imsak - now) / 60000), n };
  if (now < iftar) return { kind: 'iftar', at: iftar, left: Math.round((iftar - now) / 60000), n };
  if (n < r.days) { const t2 = times(c, addDays(today, 1)); return { kind: 'sahur', at: t2[0].at, left: Math.round((t2[0].at - now) / 60000), n: n + 1 }; }
  return { kind: 'bayram' };
}
/** Tarih yazısı: "8 Şubat Pzt" */
export const tarih = (k, opt = { day: 'numeric', month: 'long', weekday: 'short' }) => new Date(ms(k)).toLocaleDateString('tr-TR', { ...opt, timeZone: 'UTC' });

/* ---------- Sahur alarmı ve iftar bildirimi (S.imsakiye.al) ---------- */
export const DK = [15, 30, 45, 60, 90];
export const SAHUR_ID = 300;   // çalan alarm kimliği: 300 + gün (AlarmStore bildirimi 7000 + id)
export const IFTAR_LN = 2000;  // iftar bildirimi: 2000 + gün
export const SAHUR_LN = 2100;  // çalan alarm yoksa sahur bildirimi: 2100 + gün
export function al(S) {
  if (!S.imsakiye || typeof S.imsakiye !== 'object') S.imsakiye = {};
  const a = S.imsakiye.al && typeof S.imsakiye.al === 'object' ? S.imsakiye.al : (S.imsakiye.al = {});
  a.on = !!a.on; a.iftar = a.iftar !== false; if (!DK.includes(a.dk)) a.dk = 45;
  return a;
}
/** Kurulacak sahur alarmları ve iftar bildirimleri: yalnızca gelecekteki anlar. */
export function plan(S, c, now = new Date(), today) {
  const a = al(S), out = { sahur: [], iftar: [] };
  if (!a.on || !c) return out;
  const r = current(S, today); if (!r) return out;
  for (let i = 0; i < r.days; i++) {
    const d = addDays(r.start, i), n = i + 1, t = times(c, d), imsak = t[0].at, iftar = t[4].at;
    const sa = new Date(imsak.getTime() - a.dk * 60000);
    if (sa > now) out.sahur.push({ id: SAHUR_ID + n, ln: SAHUR_LN + n, n, at: sa, title: `🌙 Sahur vakti · ${n}. gün`, body: `İmsak ${P.hm(c, imsak)} (${c.name}). Sahurun bitmesine ${a.dk} dakika var.` });
    if (a.iftar && iftar > now) out.iftar.push({ id: IFTAR_LN + n, n, at: iftar, title: `🌅 İftar vakti · ${n}. gün`, body: `Akşam ezanı ${P.hm(c, iftar)} (${c.name}). Allah kabul etsin.` });
  }
  return out;
}
export const planIds = () => Array.from({ length: 30 }, (_, i) => [IFTAR_LN + i + 1, SAHUR_LN + i + 1]).flat();

/* ---------- Oruç işaretleme: Kaza takibindeki Ramazan takvimiyle aynı kayıt (kaza.js, miladi yıl) ---------- */
export const kazaYil = r => +r.start.slice(0, 4);
