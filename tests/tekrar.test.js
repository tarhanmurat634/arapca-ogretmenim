import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../www/js/srs.js';
import { DEFAULTS, migrate, SCHEMA } from '../www/js/state.js';
import { dayKey } from '../www/js/util.js';

test('addDays ay ve yıl geçişlerinde doğru', () => {
  assert.equal(R.addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(R.addDays('2027-03-01', -1), '2027-02-28');
  assert.equal(R.addDays('2028-03-01', -1), '2028-02-29');
});

test('Doğru cevap kutuyu artırır, yanlış sıfırlar, erken tekrar ilerletmez', () => {
  const S = DEFAULTS(), t = '2026-12-09';
  R.enroll(S, 'su', t);
  assert.deepEqual(S.srs.su, { b: 0, due: '2026-12-10' });
  R.review(S, 'su', true, t);                 // vakti gelmedi: değişmez
  assert.deepEqual(S.srs.su, { b: 0, due: '2026-12-10' });
  R.review(S, 'su', true, '2026-12-10');      // 1. kutu: 3 gün
  assert.deepEqual(S.srs.su, { b: 1, due: '2026-12-13' });
  R.review(S, 'su', true, '2026-12-14');      // 2. kutu: 7 gün
  assert.deepEqual(S.srs.su, { b: 2, due: '2026-12-21' });
  R.review(S, 'su', false, '2026-12-15');     // yanlış: başa
  assert.deepEqual(S.srs.su, { b: 0, due: '2026-12-16' });
  for (let i = 0; i < 10; i++) R.review(S, 'su', true, S.srs.su.due);
  assert.equal(S.srs.su.b, R.INT.length - 1, 'kutu en üstte durur');
  R.review(S, 'yeni', false, t);
  assert.deepEqual(S.srs.yeni, { b: 0, due: '2026-12-10' });
});

test('Vakti gelenler listesi, takvim ve kutu dağılımı', () => {
  const S = DEFAULTS();
  S.srs = { a: { b: 0, due: '2026-12-01' }, b: { b: 3, due: '2026-12-09' }, c: { b: 5, due: '2026-12-10' }, d: { b: 1, due: '2026-12-12' } };
  assert.deepEqual(R.dueList(S, '2026-12-09'), ['a', 'b']);
  assert.deepEqual(R.forecast(S, '2026-12-09', 4).map(x => x.n), [2, 1, 0, 1]);
  assert.deepEqual(R.boxes(S), { yeni: 2, ogreniliyor: 1, kalici: 1 });
});

test('Haftalık rapor son 7 günü toplar', () => {
  const S = DEFAULTS(); S.goal = 10;
  S.xp = { '2026-12-09': 12, '2026-12-05': 4, '2026-12-02': 50 };  // 2 Aralık 7 günün dışında
  R.stat(S, '2026-12-09', 'a', 10); R.stat(S, '2026-12-09', 'ok', 8); R.stat(S, '2026-12-05', 'a', 2); R.stat(S, '2026-12-09', 'l');
  S.learned = { x: '2026-12-08', y: '2026-11-01' };
  const w = R.weekReport(S, '2026-12-09');
  assert.equal(w.days.length, 7); assert.equal(w.days[0].d, '2026-12-03');
  assert.deepEqual([w.xp, w.a, w.ok, w.l, w.active, w.goals, w.pct, w.newWords], [16, 12, 8, 1, 2, 1, 67, 1]);
});

test('3 → 4 dönüşümü: öğrenilen kelimeler bugünden tekrara girer', () => {
  const S = migrate({ schema: 3, learned: { su: '2026-12-01', ev: '2026-12-02' }, wrong: {}, days: {}, tests: [], lessons: {}, xp: {}, goal: 20, level: 'bas', placed: '' });
  assert.equal(S.schema, SCHEMA);
  assert.deepEqual(Object.keys(S.srs).sort(), ['ev', 'su']);
  assert.equal(S.srs.su.due, dayKey());
  assert.deepEqual(S.stat, {});
});
