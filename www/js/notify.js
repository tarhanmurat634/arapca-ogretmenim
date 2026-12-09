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
    await LN.schedule({ notifications: list.map(n => ({ id: n.id, title: n.title, body: n.body, schedule: { at: n.at, allowWhileIdle: true }, isExactNotification: false })) });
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
