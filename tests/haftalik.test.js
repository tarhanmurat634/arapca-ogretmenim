import test from 'node:test';
import assert from 'node:assert/strict';
import * as HF from '../www/js/haftalik.js';

const mk = (o = {}) => Object.assign({ xp: {}, stat: {}, learned: {}, days: {}, goal: 20, hatim: {} }, o);

test('haftalık aile raporu: özet, sıralama, yıldız, metin', () => {
  const today = '2026-12-13';
  const A = mk({ xp: { '2026-12-13': 30, '2026-12-12': 20, '2026-12-01': 99 }, days: { '2026-12-13': 1, '2026-12-12': 1, '2026-12-11': 1 },
    stat: { '2026-12-13': { a: 10, ok: 8, l: 1 } }, learned: { a: '2026-12-10', b: '2026-12-01' }, hatim: { done: { 1: '2026-12-12', 2: '2026-11-30' } } });
  const B = mk({ xp: { '2026-12-09': 70 }, days: { '2026-12-09': 1 }, stat: { '2026-12-09': { a: 4, ok: 4, l: 2 } } });
  const C = mk();
  const s = HF.summary(A, today);
  assert.deepEqual(s, { xp: 50, days: 2, goals: 2, words: 1, lessons: 1, answers: 10, pct: 80, streak: 3, cuz: 1 });
  const r = HF.report([{ id: 'p1', name: 'Ali', icon: '👦', S: A }, { id: 'p2', name: 'Zeynep', icon: '👧', S: B }, { id: 'p3', name: 'Can', icon: '🧒', S: C }], today);
  assert.deepEqual(r.rows.map(x => x.name), ['Zeynep', 'Ali', 'Can']);
  assert.deepEqual(r.top, ['Zeynep']);
  assert.deepEqual(r.total, { xp: 120, words: 1, lessons: 3, cuz: 1 });
  assert.equal(HF.aralik(r), '7 Aralık – 13 Aralık');
  const t = HF.text(r);
  assert.match(t, /⭐ Zeynep: 70 puan, 1\/7 gün/); assert.match(t, /Ali: 50 puan.*1 cüz.*🔥 3 gün seri/); assert.match(t, /Haftanın yıldızı: Zeynep/);
  // Kimse çalışmadıysa yıldız yok
  assert.deepEqual(HF.report([{ id: 'p1', name: 'X', icon: '🧒', S: mk() }], today).top, []);
});
