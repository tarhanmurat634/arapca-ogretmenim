import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as W from '../www/js/rewards.js';
import * as C from '../www/js/course.js';
import { DEFAULTS, migrate, SCHEMA } from '../www/js/state.js';

const course = JSON.parse(readFileSync(new URL('../www/data/lessons.json', import.meta.url)));

test('Ad temizlenir ve tebrikte kullanılır', () => {
  assert.equal(W.cleanName('  Ayşe   Nur  '), 'Ayşe Nur');
  assert.equal(W.cleanName('x'.repeat(50)).length, W.NAME_MAX);
  assert.equal(W.cheer({ name: 'Murat' }), 'Tebrikler Murat!');
  assert.equal(W.cheer({ name: '' }), 'Tebrikler!');
  assert.ok(W.reasonLine({ reason: 'umre' }).includes('Umre'));
});

test('Seri: sabah henüz çalışılmadıysa dünkü seri görünür; koruma hakkı bir günlük boşluğu kapatır', () => {
  const S = DEFAULTS();
  S.days = { '2026-12-06': 1, '2026-12-07': 1, '2026-12-08': 1 };
  assert.equal(W.streak(S, '2026-12-09'), 3, 'bugün henüz çalışılmadı');
  W.markDay(S, '2026-12-09'); assert.equal(W.streak(S, '2026-12-09'), 4);
  const S2 = DEFAULTS(); S2.days = { '2026-12-07': 1 }; S2.freeze = 1;
  assert.equal(W.applyFreeze(S2, '2026-12-09'), true);
  assert.equal(S2.freeze, 0); assert.equal(W.streak(S2, '2026-12-09'), 2);
  assert.equal(W.applyFreeze(S2, '2026-12-09'), false, 'aynı gün iki kez kullanılmaz');
  const S3 = DEFAULTS(); S3.days = { '2026-12-07': 1 };
  assert.equal(W.applyFreeze(S3, '2026-12-09'), false, 'hak yoksa kullanılmaz');
});

test('Haftalık hedef: pazartesi başlar, bir kez ödül verir, en çok 2 koruma hakkı', () => {
  assert.equal(W.weekKey('2026-12-09'), '2026-12-07');   // çarşamba -> pazartesi
  assert.equal(W.weekKey('2026-12-13'), '2026-12-07');   // pazar -> aynı hafta
  const S = DEFAULTS(); S.weekDays = 3; S.freeze = 2;
  S.days = { '2026-12-06': 1, '2026-12-07': 1, '2026-12-08': 1 };   // 6'sı önceki hafta
  assert.equal(W.checkWeek(S, '2026-12-09'), false);
  W.markDay(S, '2026-12-09');
  assert.equal(W.checkWeek(S, '2026-12-09'), true);
  assert.equal(S.freeze, W.MAX_FREEZE); assert.equal(S.xp['2026-12-09'], W.WEEK_XP);
  assert.equal(W.checkWeek(S, '2026-12-09'), false, 'aynı hafta ikinci kez ödül yok');
  const S2 = DEFAULTS(); S2.weekDays = 3; S2.days = { '2026-12-07': 'f', '2026-12-08': 1, '2026-12-09': 1 };
  assert.equal(W.weekProgress(S2, '2026-12-09').done, 2, 'korunan gün çalışılmış sayılmaz');
});

test('Rozetler bir kez kazanılır', () => {
  const S = DEFAULTS();
  assert.deepEqual(W.evaluate(S, course, '2026-12-09').map(b => b.id), []);
  C.recordLesson(S, 'd01', 10, 10, 'g');
  assert.deepEqual(W.evaluate(S, course, '2026-12-09').map(b => b.id).sort(), ['hatasiz', 'ilk-ders']);
  assert.deepEqual(W.evaluate(S, course, '2026-12-10'), []);
  course.lessons.filter(l => l.level === 'bas').forEach(l => C.recordLesson(S, l.id, 9, 10, 'g'));
  const ids = W.evaluate(S, course, '2026-12-11').map(b => b.id);
  assert.ok(ids.includes('seviye-bas') && ids.includes('bes-ders') && ids.includes('on-bes-ders'));
  assert.ok(W.BADGES.every(b => b.icon && b.title && b.hint));
  assert.equal(new Set(W.BADGES.map(b => b.id)).size, W.BADGES.length);
});

test('Çevir bakma hakkı: günde 3, hedef tutunca +2, aynı kelime hak yemez, ertesi gün yenilenir', () => {
  const S = DEFAULTS(), t = '2026-12-09';
  assert.equal(W.peeksLeft(S, t, false), 3);
  ['a', 'b', 'c'].forEach(id => assert.equal(W.usePeek(S, id, t, false), true));
  assert.equal(W.usePeek(S, 'a', t, false), true, 'bakılan kelime yine görünür');
  assert.equal(W.usePeek(S, 'd', t, false), false);
  assert.equal(W.peeksLeft(S, t, true), 2);
  assert.equal(W.usePeek(S, 'd', t, true), true);
  assert.equal(W.peeked(S, 'a', '2026-12-10'), false);
  assert.equal(W.peeksLeft(S, '2026-12-10', false), 3);
});

test('Oyun 5 dersten sonra açılır; 4 → 5 dönüşümü eski kullanıcıyı tanıtıma sokmaz', () => {
  const S = DEFAULTS(); assert.equal(W.gameOpen(S), false);
  ['d01', 'd02', 'd03', 'd04', 'd05'].forEach(id => C.recordLesson(S, id, 10, 10, 'g'));
  assert.equal(W.gameOpen(S), true);
  const old = migrate({ schema: 4, placed: '2026-12-01', learned: {}, wrong: {}, days: {}, tests: [], lessons: {}, xp: {}, srs: {}, stat: {} });
  assert.equal(old.schema, SCHEMA); assert.equal(old.onboarded, true); assert.equal(old.name, ''); assert.equal(old.weekDays, 5);
  assert.equal(migrate({ schema: 4, placed: '' }).onboarded, false);
  assert.equal(DEFAULTS().onboarded, false);
});
