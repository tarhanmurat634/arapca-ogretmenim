// Telefonun bildirim takvimi (yalnızca Android uygulamasında). Liste reminders.js'te hazırlanır.
// Hata olursa uygulama durmaz; hata kaydına yazılır.

import { NATIVE, plugin } from './speech.js';
import { logError } from './state.js';
import * as N from './reminders.js';

const LN = NATIVE ? plugin('LocalNotifications') : null;
const RA = NATIVE ? plugin('AoAlarm') : null;   // susturana kadar çalan alarm (uygulamanın kendi Android kodu)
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
    let alarms = pend.filter(n => n.id >= N.ALARM_BASE).length, ring = false;
    if (RA) try { alarms += (await RA.status()).count; ring = true; } catch (e) { }
    return { perm, exact, ring, study: pend.filter(n => n.id >= N.STUDY_BASE && n.id < N.STUDY_BASE + 7).length, alarms };
  } catch (e) { logError('Bildirim durumu: ' + e.message); return null; }
}

/** Hemen bir bildirim gösterir (bildirimlerin telefonda görünüp görünmediğini anlamak için). */
export async function now(name) {
  if (!LN) return false;
  try {
    await LN.schedule({ notifications: [{ id: 98, title: 'Arapça Öğretmenim', body: (name ? name + ', ' : '') + 'bildirimler çalışıyor ✓' }] });
    return true;
  } catch (e) { logError('Anında bildirim: ' + e.message); return false; }
}

/** 1 dakika sonra deneme bildirimi (zamanlı bildirimlerin çalışıp çalışmadığını anlamak için). */
export async function test(name) {
  if (!LN) return false;
  if (!(await ask())) return false;
  try {
    await now(name);
    await LN.schedule({ notifications: [{ id: 99, title: 'Arapça Öğretmenim', body: (name ? name + ', ' : '') + 'zamanlı bildirim de çalışıyor ✓ (1 dakika)', schedule: { at: new Date(Date.now() + 60000), allowWhileIdle: true }, isExactNotification: await exactOk() }] });
    return true;
  } catch (e) { logError('Deneme bildirimi: ' + e.message); return false; }
}

/** Deneme: alarm hemen çalar, "Sustur"a basınca durur. */
export async function ringTest() {
  if (!RA || !(await ask())) return false;
  try { await RA.ring({}); return true; } catch (e) { logError('Alarm denemesi: ' + e.message); return false; }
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
// oruc: imsakiye.js plan() sonucu { sahur: [{id,n,at,title,body}], iftar: [...] }; oIds: iptal edilecek eski bildirimler.
export async function syncAlarms(S, removed = [], oruc = { sahur: [], iftar: [] }, oIds = []) {
  if (!LN) return;
  try {
    await cancel(N.alarmIds(S.alarms.concat(removed)).concat(oIds));
    const once = n => ({ id: n.id, title: n.title, body: n.body, schedule: { at: n.at, allowWhileIdle: true } });
    let sahurLN = [];
    // Önce susturana kadar çalan alarm; telefon tarafı yoksa ya da hata verirse eski yöntem (tek bildirim).
    let rang = false;
    if (RA) try {
      const sahur = oruc.sahur.map(n => ({ id: n.id, at: n.at.getTime(), title: n.title, body: n.body + ' · Susturmak için dokunun' }));
      await RA.set({ alarms: N.ringList(S.alarms).concat(sahur) }); rang = true;
    } catch (e) { logError('Çalan alarm kurulamadı: ' + e.message); }
    if (!rang) sahurLN = oruc.sahur.map(n => once({ ...n, id: n.ln }));
    const list = rang ? [] : N.alarmNotifs(S.alarms), extra = sahurLN.concat(oruc.iftar.map(once));
    if (!list.length && !extra.length) return;
    if ((await LN.checkPermissions()).display !== 'granted') return;
    // Tam saat izni yoksa eklenti her seferinde ayar ekranını açmasın: izin varsa tam, yoksa esnek kurulur.
    const exact = await exactOk();
    await LN.schedule({ notifications: list.map(n => ({ id: n.id, title: n.title, body: n.body, schedule: { on: { weekday: n.weekday, hour: n.hour, minute: n.minute }, allowWhileIdle: true }, isExactNotification: exact }))
      .concat(extra.map(n => ({ ...n, isExactNotification: exact }))) });
  } catch (e) { logError('Alarm kurulamadı: ' + e.message); }
}

/** Vakit bildirimlerini yeniden kurar (deneme). list: vakitbil.plan() sonucu; all: iptal edilecek kimlikler. */
export async function syncVakit(list, all) {
  if (!LN) return;
  try {
    await cancel(all);
    if (!list.length || (await LN.checkPermissions()).display !== 'granted') return;
    const exact = await exactOk();
    await LN.schedule({ notifications: list.map(n => ({ id: n.id, title: n.title, body: n.body, schedule: { at: n.at, allowWhileIdle: true }, isExactNotification: exact })) });
  } catch (e) { logError('Vakit bildirimi kurulamadı: ' + e.message); }
}
