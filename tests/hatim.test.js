import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../www/js/hatim.js';

test('hatim planı: başlat, işaretle, durum', () => {
  const S = {};
  assert.equal(H.active(S), false);
  H.start(S, 30, '2027-02-08'); assert.equal(H.active(S), true);
  let s = H.status(S, '2027-02-08'); assert.deepEqual([s.day, s.expected, s.done, s.diff], [1, 1, 0, -1]);
  H.toggle(S, 1, '2027-02-08'); H.toggle(S, 2, '2027-02-09');
  s = H.status(S, '2027-02-12'); assert.deepEqual([s.day, s.expected, s.done, s.diff], [5, 5, 2, -3]);
  assert.equal(H.next(S), 3);
  H.toggle(S, 2, '2027-02-12'); assert.equal(H.doneCount(S), 1, 'işaret kaldırılabilir');
  H.start(S, 15, '2027-02-12', true); assert.equal(H.doneCount(S), 1, 'süre değişince ilerleme kalır'); assert.equal(H.status(S, '2027-02-12').expected, 10);
  for (let k = 1; k <= 30; k++) if (!S.hatim.done[k]) { const fin = H.toggle(S, k, '2027-02-20'); assert.equal(fin, k === 30); }
  assert.equal(S.hatim.n, 1); assert.equal(H.status(S, '2027-02-20').finished, true); assert.equal(H.next(S), 0);
  H.start(S, 30, '2027-03-01'); assert.equal(H.doneCount(S), 0); assert.equal(S.hatim.n, 1, 'yeni hatimde sayaç korunur');
  assert.equal(H.toggle(S, 31, 'x'), false); assert.equal(H.toggle(S, 0, 'x'), false);
});

test('hatim planı: günlük hedef metni ve gecikme', () => {
  assert.equal(H.perDay(30), 'günde 1 cüz'); assert.equal(H.perDay(10), 'günde 3 cüz'); assert.equal(H.perDay(60), 'günde yaklaşık 10 sayfa');
  assert.equal(H.perDay(7), 'günde yaklaşık 4.3 cüz');
  const S = {}; H.start(S, 10, '2027-01-01'); const s = H.status(S, '2027-01-15'); assert.equal(s.over, true); assert.equal(s.expected, 30);
  assert.equal(H.dayDiff('2027-02-27', '2027-03-01'), 2);
});
