// Kıble yönü: seçilen şehrin koordinatından Kâbe'ye yön ve uzaklık (internet ve konum izni gerekmez).
// Pusula, telefonun yön algılayıcısıyla (deviceorientationabsolute) çalışır. Hesaplar DOM'suz ve testli.

import { isIOS } from './ios.js';

export const KABE = { lat: 21.4225, lon: 39.8262 };
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
export const norm = a => ((a % 360) + 360) % 360;

/** Kuzeyden saat yönünde Kâbe'nin açısı (büyük daire başlangıç yönü). */
export function bearing(lat, lon) {
  const f1 = rad(lat), f2 = rad(KABE.lat), dl = rad(KABE.lon - lon);
  return norm(deg(Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl))));
}
/** Kâbe'ye kuş uçuşu uzaklık (km). */
export function distance(lat, lon) {
  const f1 = rad(lat), f2 = rad(KABE.lat), a = Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(rad(KABE.lon - lon) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}
/** Telefonun yönünden kıbleye dönmek için gereken açı: + sağa, - sola (-180..180). */
export const turn = (heading, qibla) => { const d = norm(qibla - heading); return d > 180 ? d - 360 : d; };
/** Kıbleye dönük sayılma sınırı (derece). */
export const TOLERANS = 5;
export const aligned = (heading, qibla) => Math.abs(turn(heading, qibla)) <= TOLERANS;

/** Yön algılayıcı olayından pusula yönü (kuzey = 0). Göreli (pusula olmayan) ölçümde null. */
export function headingOf(e, screenAngle = 0) {
  if (e && typeof e.webkitCompassHeading === 'number') return norm(e.webkitCompassHeading + screenAngle);
  if (!e || e.alpha == null || !(e.absolute || e.type === 'deviceorientationabsolute')) return null;
  return norm(360 - e.alpha + screenAngle);
}
/** Titremeyi azaltmak için açılar arasında yumuşak geçiş (0..1). */
export const smooth = (prev, next, k = 0.25) => prev == null ? next : norm(prev + turn(prev, next) * k);

/* ---------- iPhone/iPad: pusula izni ---------- */
// iOS 13 ve sonrası Safari'de yön algılayıcısı, kullanıcı bir düğmeye bastığında
// DeviceOrientationEvent.requestPermission() ile izin istenmeden hiç olay göndermez.
// Yeni Chrome sürümlerinde (Android dahil) de bu işlev var, ama orada izin gerekmeden çalışır;
// Android'deki davranış değişmesin diye izin yalnızca iPhone/iPad'de istenir.
const DOE = () => typeof DeviceOrientationEvent !== 'undefined' ? DeviceOrientationEvent : null;
const onIOS = () => typeof navigator !== 'undefined' && isIOS(navigator.userAgent, navigator.platform, navigator.maxTouchPoints);
/** Pusula için önce izin istenmeli mi? (yalnızca iPhone/iPad; doe ve ios testte verilebilir) */
export const needsPermission = (doe = DOE(), ios = onIOS()) => !!ios && !!doe && typeof doe.requestPermission === 'function';
/** İzni ister (düğmeye basınca çağrılmalı). Dönüş: 'granted' | 'denied' | 'error' */
export async function askPermission(doe = DOE(), ios = onIOS()) {
  if (!needsPermission(doe, ios)) return 'granted';
  try { return (await doe.requestPermission()) === 'granted' ? 'granted' : 'denied'; } catch (e) { return 'error'; }
}

/* ---------- Pusulayı dinleme ---------- */
let stopFn = null;
/** Algılayıcıyı başlatır; onHeading(yön) çağrılır. Algılayıcı yoksa birkaç saniye sonra onNone(). */
export function start(onHeading, onNone) {
  stop();
  let h = null, got = false;
  const on = e => { const v = headingOf(e, (screen.orientation && screen.orientation.angle) || 0); if (v == null) return; got = true; h = smooth(h, v); onHeading(h); };
  window.addEventListener('deviceorientationabsolute', on);
  window.addEventListener('deviceorientation', on);
  const t = setTimeout(() => { if (!got) onNone(); }, 3000);
  stopFn = () => { clearTimeout(t); window.removeEventListener('deviceorientationabsolute', on); window.removeEventListener('deviceorientation', on); };
}
export function stop() { if (stopFn) stopFn(); stopFn = null; }
