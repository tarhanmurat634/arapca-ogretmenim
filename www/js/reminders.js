// Hatırlatmalar ve alarmlar: telefonun bildirim takvimine gidecek listeyi hazırlar.
// Saf fonksiyonlar: tarih dışarıdan verilir, testlerde de kullanılır. Bildirimi kuran kod main.js'tedir.

import { dayKey } from './util.js';

export const STUDY_BASE = 100;   // çalışma hatırlatmaları: 100-106
export const ALARM_BASE = 1000;  // alarmlar: 1000 + id*10 + gün
export const MAX_ALARMS = 20;
export const DAY_NAMES = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

/** 'SS:DD' -> [saat, dakika]; geçersizse null. */
export function parseTime(t) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || ''));
  if (!m || +m[1] > 23 || +m[2] > 59) return null;
  return [+m[1], +m[2]];
}

const BODIES = [
  n => `${n}bugünkü Arapça dersiniz sizi bekliyor. 5 dakika yeter!`,
  n => `${n}serinizi bozmayın, kısa bir tekrar yapalım mı?`,
  n => `${n}bugün bir kelime daha öğrenmeye ne dersiniz?`,
  n => `${n}tekrar zamanı geldi. Öğrendikleriniz unutulmasın.`
];

/**
 * Önümüzdeki günler için çalışma hatırlatmaları.
 * Bugün çalışıldıysa ya da saati geçtiyse bugüne kurulmaz.
 */
export function studyPlan(S, now = new Date(), days = 7) {
  const r = S.remind || {}, hm = parseTime(r.time);
  if (!r.on || !hm) return [];
  const name = S.name ? S.name + ', ' : '', out = [];
  for (let i = 0; i < days; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hm[0], hm[1], 0, 0);
    if (at <= now) continue;
    if (i === 0 && S.days && S.days[dayKey(now)]) continue;
    const k = +dayKey(at).replace(/-/g, '');
    const body = BODIES[k % BODIES.length](name);
    out.push({ id: STUDY_BASE + i, title: 'Arapça Öğretmenim', body: body.charAt(0).toUpperCase() + body.slice(1), at });
  }
  return out;
}

/** Pazartesi=0 ... Pazar=6 -> bildirim eklentisinin gün numarası (Pazar=1 ... Cumartesi=7). */
export const capWeekday = d => (d + 1) % 7 + 1;

/** Açık alarmlar için haftalık tekrarlanan bildirimler. */
export function alarmNotifs(alarms) {
  const out = [];
  (alarms || []).forEach(a => {
    const hm = parseTime(a.time);
    if (!a.on || !hm) return;
    (a.days || []).forEach(d => out.push({
      id: ALARM_BASE + a.id * 10 + d,
      title: '⏰ ' + (a.label || 'Alarm'),
      body: a.label ? 'Alarm: ' + a.label : 'Arapça Öğretmenim alarmı',
      weekday: capWeekday(d), hour: hm[0], minute: hm[1]
    }));
  });
  return out;
}

/** Bütün alarm bildirim kimlikleri (iptal için). */
/** Susturana kadar çalan alarm için liste (Android tarafı). days: 0 = Pazar ... 6 = Cumartesi. */
export function ringList(alarms) {
  return (alarms || []).filter(a => a.on && parseTime(a.time) && (a.days || []).length).map(a => {
    const hm = parseTime(a.time);
    return { id: a.id, h: hm[0], m: hm[1], days: a.days.map(d => (d + 1) % 7), title: '⏰ ' + (a.label || 'Alarm'), body: a.label ? 'Alarm: ' + a.label + ' · Susturmak için dokunun' : 'Arapça Öğretmenim alarmı · Susturmak için dokunun' };
  });
}
export const alarmIds = alarms => (alarms || []).flatMap(a => [0, 1, 2, 3, 4, 5, 6].map(d => ALARM_BASE + a.id * 10 + d));

/** Yeni alarm. id: kullanılmayan en küçük sayı. */
export function newAlarm(alarms, label, time, days) {
  if ((alarms || []).length >= MAX_ALARMS || !parseTime(time)) return null;
  let id = 1; while (alarms.some(a => a.id === id)) id++;
  const ds = [...new Set(days)].filter(d => d >= 0 && d <= 6).sort();
  return { id, label: String(label || '').trim().slice(0, 40), time, days: ds.length ? ds : [0, 1, 2, 3, 4, 5, 6], on: true };
}
