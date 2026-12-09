import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../www/js/hatim.js';
import { DEFAULTS, migrate } from '../www/js/state.js';

test('cüz sayfaları 604 sayfalık mushafı boşluksuz kaplar', () => {
  assert.deepEqual(H.juzPages(1), [1, 21]);
  assert.deepEqual(H.juzPages(2), [22, 41]);
  assert.deepEqual(H.juzPages(30), [582, 604]);
  for (let k = 2; k <= 30; k++) assert.equal(H.juzPages(k)[0], H.juzPages(k - 1)[1] + 1);
  for (let p = 1; p <= 604; p++) { const k = H.juzOf(p), [a, b] = H.juzPages(k); assert.ok(p >= a && p <= b, 'sayfa ' + p); }
});

test('gün farkı ay ve yıl geçişinde doğru', () => {
  assert.equal(H.daysBetween('2026-12-30', '2027-01-02'), 3);
  assert.equal(H.daysBetween('2026-03-28', '2026-03-30'), 2);  // yaz saati geçişi
});

test('30 günlük hatim: günde 1 cüz, plan takibi', () => {
  const S = DEFAULTS();
  H.start(S, '2026-12-01', 30);
  let st = H.stats(S.hatim, '2026-12-01');
  assert.equal(st.day, 1); assert.equal(st.end, '2026-12-30'); assert.equal(st.perDay, 1); assert.equal(st.pages, 20);
  assert.equal(H.paceText(st), '1 cüz (≈20 sayfa)');
  assert.equal(st.expect, 1); assert.equal(st.diff, -1);
  H.toggle(S, 1, '2026-12-01'); H.toggle(S, 2, '2026-12-01');
  st = H.stats(S.hatim, '2026-12-01'); assert.equal(st.diff, 1); assert.equal(H.nextJuz(S.hatim), 3);
  H.toggle(S, 2, '2026-12-01'); assert.equal(H.doneCount(S.hatim), 1);  // geri alma
  H.toggle(S, 31, '2026-12-01'); assert.equal(H.doneCount(S.hatim), 1);  // geçersiz cüz
  st = H.stats(S.hatim, '2026-12-11');  // 11. gün, 1 cüz okunmuş: 29 cüz / 20 gün
  assert.equal(st.daysLeft, 20); assert.equal(st.diff, -10); assert.equal(H.paceText(st), '1,5 cüz (≈29 sayfa)');
  st = H.stats(S.hatim, '2027-01-05'); assert.equal(st.late, true); assert.equal(st.daysLeft, 0);
});

test('uzun hatim sayfa olarak gösterilir, süre değişir', () => {
  const S = DEFAULTS();
  H.start(S, '2026-12-01', 365);
  assert.equal(H.paceText(H.stats(S.hatim, '2026-12-01')), '2 sayfa');
  H.setDays(S, 60); assert.equal(S.hatim.days, 60);
  H.setDays(S, 0); assert.equal(S.hatim.days, 60);
  H.setPage(S, '125'); assert.equal(S.hatim.p, 125); assert.equal(H.juzOf(125), 7);
  H.setPage(S, '900'); assert.equal(S.hatim.p, 0);
});

test('hatim bitirme geçmişe eklenir; yarım hatim bitirilemez', () => {
  const S = DEFAULTS();
  H.start(S, '2026-12-01', 30);
  assert.equal(H.finish(S, '2026-12-20'), 0); assert.ok(S.hatim);
  for (let k = 1; k <= 30; k++) H.toggle(S, k, '2026-12-20');
  assert.equal(H.stats(S.hatim, '2026-12-20').left, 0);
  assert.equal(H.finish(S, '2026-12-20'), 1);
  assert.equal(S.hatim, null);
  assert.deepEqual(S.hatims, [{ s: '2026-12-01', e: '2026-12-20', days: 20 }]);
  H.start(S, '2026-12-21', 40); H.abandon(S); assert.equal(S.hatim, null); assert.equal(S.hatims.length, 1);
});

test('eski kayıtta hatim alanları varsayılanla gelir', () => {
  const s = migrate({ schema: 5, learned: { a: '2026-01-01' } });
  assert.equal(s.hatim, null); assert.deepEqual(s.hatims, []);
});
