// Telefonun bildirim takvimi (yalnızca Android uygulamasında). Liste reminders.js'te hazırlanır.
// Hata olursa uygulama durmaz; hata kaydına yazılır.

import { NATIVE, plugin } from './speech.js';
import { logError } from './state.js';
import * as N from './reminders.js';

const LN = NATIVE ? plugin('LocalNotifications') : null;
export const available = () => !!LN;

/** Bildirim izni: yoksa ister. true = izin var. */
export async function ask() {
  if (!LN) return false;
  try {
    let p = await LN.checkPermissions();
    if (p.display !== 'granted') p = await LN.requestPermissions();
    return p.display === 'granted';
  } catch (e) { logError('Bildirim izni: ' + e.message); return false; }
}

/** Tam saat izni (Android 12+ "Alarmlar ve hatırlatıcılar") var mı? Yoksa bildirim birkaç dakika gecikebilir. */
async function exactOk() {
  try { return (await LN.checkExactNotificationSetting()).exact_alarm === 'granted'; } catch (e) { return false; }
}

/** Ekranda gösterilecek durum: izinler ve kurulu bildirim sayısı. */
export async function status() {
  if (!LN) return null;
  try {
    const perm = (await LN.checkPermissions()).display === 'granted', exact = await exactOk();
    const pend = (await LN.getPending()).notifications || [];
    return { perm, exact, study: pend.filter(n => n.id >= N.STUDY_BASE && n.id < N.STUDY_BASE + 7).length, alarms: pend.filter(n => n.id >= N.ALARM_BASE).length };
  } catch (e) { logError('Bildirim durumu: ' + e.message); return null; }
}

/** 10 saniye sonra deneme bildirimi. */
export async function test(name) {
  if (!LN) return false;
  if (!(await ask())) return false;
  try {
    await LN.schedule({ notifications: [{ id: 99, title: 'Arapça Öğretmenim', body: (name ? name + ', ' : '') + 'bildirimler çalışıyor ✓', schedule: { at: new Date(Date.now() + 10000), allowWhileIdle: true }, isExactNotification: await exactOk() }] });
    return true;
  } catch (e) { logError('Deneme bildirimi: ' + e.message); return false; }
}

/** Tam saat iznini açmak için telefonun ayar ekranını açar. */
export async function openExact() {
  if (!LN) return;
  try { await LN.changeExactNotificationSetting(); } catch (e) { logError('Tam saat ayarı: ' + e.message); }
}

async function cancel(ids) {
  if (ids.length) await LN.cancel({ notifications: ids.map(id => ({ id })) });
}

/** Çalışma hatırlatmalarını yeniden kurar (uygulama açılışında ve her ilerlemeden sonra). */
export async function syncStudy(S) {
  if (!LN) return;
  try {
    await cancel([0, 1, 2, 3, 4, 5, 6].map(i => N.STUDY_BASE + i));
    const list = N.studyPlan(S);
    if (!list.length) return;
    if ((await LN.checkPermissions()).display !== 'granted') return;
    const exact = await exactOk();  // izin varsa tam saatinde, yoksa telefon birkaç dakika geciktirebilir (ayar ekranı açılmaz)
    await LN.schedule({ notifications: list.map(n => ({ id: n.id, title: n.title, body: n.body, schedule: { at: n.at, allowWhileIdle: true }, isExactNotification: exact })) });
  } catch (e) { logError('Hatırlatma kurulamadı: ' + e.message); }
}

/** Alarmları yeniden kurar. Tam saatte çalması için telefon "Alarmlar ve hatırlatıcılar" iznini sorabilir. */
export async function syncAlarms(S, removed = []) {
  if (!LN) return;
  try {
    await cancel(N.alarmIds(S.alarms.concat(removed)));
    const list = N.alarmNotifs(S.alarms);
    if (!list.length) return;
    if ((await LN.checkPermissions()).display !== 'granted') return;
    await LN.schedule({ notifications: list.map(n => ({ id: n.id, title: n.title, body: n.body, schedule: { on: { weekday: n.weekday, hour: n.hour, minute: n.minute }, allowWhileIdle: true } })) });
  } catch (e) { logError('Alarm kurulamadı: ' + e.message); }
}
