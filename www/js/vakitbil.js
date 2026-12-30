// Kerahat vakitleri ve vakit bildirimi planı (yalnızca Deneme uygulaması). Saf hesap: telefonda, internetsiz.
import * as P from './prayer.js';

export const VAKIT_BASE = 3000;   // vakit bildirimleri: 3000 + gün*10 + vakit sırası (3000-3069)
export const GUN = 4;             // kaç günlük bildirim kurulur (uygulama her açılışta yeniler)
export const ONCE = [0, 10, 15, 30];
export const KEYS = P.NAMES.map(n => n[0]);
export const ids = () => Array.from({ length: 7 * 10 }, (_, i) => VAKIT_BASE + i);

/** Bugünün kerahat aralıkları: [{ id, ad, aciklama, bas, son }] */
export function kerahat(ct, K, now = new Date(), off = 0) {
  if (!ct || !K) return [];
  const t = Object.fromEntries(P.day(ct, now, off).map(v => [v.k, v.at]));
  return K.araliklar.filter(a => t[a.ref]).map(a => ({ id: a.id, ad: a.ad, aciklama: a.aciklama, bas: new Date(+t[a.ref] + a.bas * 60000), son: new Date(+t[a.ref] + a.son * 60000) }));
}
/** Şu an kerahat vakti mi? Öyleyse o aralık. */
export const aktif = (ct, K, now = new Date()) => kerahat(ct, K, now).find(a => now >= a.bas && now < a.son) || null;
/** Kerahat durumunun değişeceği bir sonraki an (ana sayfayı yenilemek için). */
export function sonraki(ct, K, now = new Date()) {
  const t = kerahat(ct, K, now).flatMap(a => [a.bas, a.son]).filter(d => d > now).sort((a, b) => a - b)[0];
  return t || null;
}

/** Bildirim listesi. vb = { on: { dhuhr: true, ... }, once: 10 } */
/** Camiye yürümenin fazileti (hadis özeti; hoca kontrolü bekliyor). Bildirimde kısa hâli, ekranda tamamı. */
export const CAMI = {
  kisa: '🚶 Camiye giden her adım bir günahı siler, bir derece yükseltir (Müslim).',
  hadisler: [
    ['Kim evinde abdest alır, sonra Allah’ın farzlarından birini eda etmek için Allah’ın evlerinden birine yürürse, attığı adımların biri bir günahını siler, diğeri derecesini yükseltir.', 'Müslim, Mesâcid 282'],
    ['Kim sabah ya da akşam mescide giderse, Allah ona her gidişinde cennette bir ziyafet hazırlar.', 'Buhârî, Ezân 37; Müslim, Mesâcid 285'],
  ],
};
export function plan(ct, vb, now = new Date(), gun = GUN) {
  if (!ct || !vb || !vb.on) return [];
  const once = ONCE.includes(+vb.once) ? +vb.once : 0, out = [];
  for (let g = 0; g < gun; g++) {
    P.day(ct, now, g).forEach((v, i) => {
      if (!vb.on[v.k]) return;
      const at = new Date(+v.at - once * 60000);
      if (at <= now) return;
      const saat = P.hm(ct, v.at), gunes = v.k === 'sunrise';
      const title = once ? `${gunes ? '☀️ Güneşin doğmasına' : '🕌 ' + v.label + ' vaktine'} ${once} dakika` : gunes ? '☀️ Güneş doğdu' : `🕌 ${v.label} vakti girdi`;
      const body = gunes ? `Güneş ${saat} (${ct.name}). ${once ? 'Sabah namazını geciktirmeyin.' : 'Kerahat vakti başladı.'}` : `${v.label} ${saat} (${ct.name})`;
      out.push({ id: VAKIT_BASE + g * 10 + i, at, title, body: vb.cami && !gunes ? body + '\n' + CAMI.kisa : body });
    });
  }
  return out;
}
