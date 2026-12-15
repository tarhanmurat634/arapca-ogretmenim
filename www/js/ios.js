// iPhone/iPad'de web sürümü (Safari): ana ekrana ekleme ve yedek uyarısı.
// iPhone, ana ekrana eklenmemiş sitelerin kayıtlarını bir süre açılmazsa silebilir;
// ana ekrandan açılan web uygulaması bu silmeden korunur. Hesaplar DOM'suz ve testli.
import { addDays } from './srs.js';

/** iPhone, iPad ya da iPod mu? (iPadOS kendini Mac gibi tanıtır; dokunmatik ekranından anlaşılır.) */
export const isIOS = (ua = '', platform = '', touch = 0) =>
  /iPhone|iPad|iPod/.test(ua) || (platform === 'MacIntel' && touch > 1);

/** Ana ekrandaki simgeden mi açıldı? (Safari sekmesinde false) */
export const standalone = (nav = {}, mm = null) =>
  nav.standalone === true || !!(mm && mm('(display-mode: standalone)').matches);

/** Bu sefer kart gösterilsin mi? Kapatıldıktan 30 gün sonra yeniden hatırlatır. */
export const showNote = (S, today, env) =>
  !env.native && env.ios && !env.standalone && (!S.iosNote || S.iosNote <= addDays(today, -30));

/** Tarayıcıdan ortamı okur (testlerde env doğrudan verilir). */
export const env = native => {
  const n = typeof navigator !== 'undefined' ? navigator : {};
  const mm = typeof matchMedia === 'function' ? q => matchMedia(q) : null;
  return { native: !!native, ios: isIOS(n.userAgent, n.platform, n.maxTouchPoints), standalone: standalone(n, mm) };
};
