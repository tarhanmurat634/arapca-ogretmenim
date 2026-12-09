import test from 'node:test';
import assert from 'node:assert/strict';
import * as N from '../www/js/reminders.js';

test('saat ayrıştırma', () => {
  assert.deepEqual(N.parseTime('08:05'), [8, 5]);
  assert.equal(N.parseTime('24:00'), null);
  assert.equal(N.parseTime('abc'), null);
});

test('çalışma hatırlatması: kapalıysa boş, bugünü atlama kuralları', () => {
  const now = new Date(2026, 11, 9, 10, 0);
  assert.deepEqual(N.studyPlan({ remind: { on: false, time: '20:00' } }, now), []);
  const p = N.studyPlan({ name: 'Ayşe', days: {}, remind: { on: true, time: '20:00' } }, now);
  assert.equal(p.length, 7);
  assert.equal(p[0].id, 100);
  assert.equal(p[0].at.getHours(), 20);
  assert.match(p[0].body, /^Ayşe, /);
  // bugün çalışıldı -> bugüne kurulmaz
  const q = N.studyPlan({ days: { '2026-12-09': 1 }, remind: { on: true, time: '20:00' } }, now);
  assert.equal(q.length, 6);
  assert.equal(q[0].id, 101);
  assert.match(q[0].body, /^[A-ZÇĞİÖŞÜ]/);
  // saat geçti -> bugüne kurulmaz
  assert.equal(N.studyPlan({ days: {}, remind: { on: true, time: '09:00' } }, now)[0].id, 101);
});

test('alarmlar: gün numarası ve kimlikler', () => {
  assert.equal(N.capWeekday(0), 2);  // Pazartesi
  assert.equal(N.capWeekday(5), 7);  // Cumartesi
  assert.equal(N.capWeekday(6), 1);  // Pazar
  const a = N.newAlarm([], 'Kelime tekrarı', '07:30', [6, 0, 0]);
  assert.deepEqual(a.days, [0, 6]);
  assert.equal(a.id, 1);
  const n = N.alarmNotifs([a, { ...N.newAlarm([a], 'x', '09:00', [1]), on: false }]);
  assert.equal(n.length, 2);
  assert.deepEqual(n.map(x => x.id), [1010, 1016]);
  assert.equal(n[1].weekday, 1);
  assert.equal(N.newAlarm([], 'x', '99:00', []), null);
  assert.equal(N.newAlarm([a], '', '06:00', []).id, 2);
  assert.equal(N.alarmIds([a]).length, 7);
});

test('çalan alarm listesi: kapalılar yok, günler Pazar = 0 düzenine çevrilir', () => {
  const l = N.ringList([
    { id: 1, label: 'Sabah', time: '06:30', days: [0, 6], on: true },   // Pazartesi, Pazar
    { id: 2, label: '', time: '07:00', days: [0], on: false },
    { id: 3, label: '', time: 'xx', days: [0], on: true }
  ]);
  assert.equal(l.length, 1);
  assert.deepEqual(l[0].days, [1, 0]);
  assert.equal(l[0].h, 6); assert.equal(l[0].m, 30);
  assert.equal(l[0].title, '⏰ Sabah');
});
