import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../www/js/tur.js';

test('Tur sayacı 0 ile 7 arasında kalır', () => {
  let t = { k: 'tavaf', n: 0 };
  t = R.step(t, -1); assert.equal(t.n, 0);
  for (let i = 0; i < 10; i++) t = R.step(t, 1);
  assert.equal(t.n, 7); assert.ok(R.info(t).done);
  assert.equal(R.step({ k: 'bozuk', n: 2 }, 1).k, 'tavaf');
});

test("Sa'y yönleri: Safa'dan başlar, Merve'de biter", () => {
  assert.equal(R.dir(1), 'Safa → Merve');
  assert.equal(R.dir(2), 'Merve → Safa');
  assert.equal(R.dir(7), 'Safa → Merve');
  assert.match(R.info({ k: 'say', n: 7 }).line, /Merve/);
  assert.match(R.info({ k: 'say', n: 0 }).line, /^1\. tur: Safa → Merve/);
});

test('Tavafta remel ipucu yalnızca ilk üç turda', () => {
  assert.match(R.info({ k: 'tavaf', n: 2 }).hint, /remel/);
  assert.doesNotMatch(R.info({ k: 'tavaf', n: 3 }).hint, /remel/);
});

test('Şeytan taşlama: 1. gün yalnızca Akabe, 7 taş', () => {
  let t = { k: 'tas', d: 1, n: 0 };
  assert.equal(R.total(t), 7);
  assert.match(R.info(t).hint, /telbiye/);
  assert.match(R.info(t).line, /Akabe.*1\. taş/);
  for (let i = 0; i < 9; i++) t = R.step(t, 1);
  assert.equal(t.n, 7); assert.equal(t.d, 1);
  assert.ok(R.info(t).done); assert.match(R.info(t).hint, /kurban, sonra tıraş/);
});

test('Şeytan taşlama: sonraki günler küçük, orta, büyük cemre; 21 taş', () => {
  let t = { k: 'tas', d: 2, n: 0 };
  assert.equal(R.total(t), 21);
  assert.match(R.info(t).line, /^Küçük cemre: 1\. taş/);
  t = R.step({ k: 'tas', d: 2, n: 6 }, 1);
  const f = R.info(t);
  assert.equal(f.inC, 0); assert.match(f.line, /^Orta cemre: 1\. taş/); assert.match(f.hint, /Küçük cemre bitti.*kıbleye/);
  assert.deepEqual(f.per.map(c => c.n), [7, 0, 0]);
  t = R.step({ k: 'tas', d: 3, n: 14 }, 1);
  assert.match(R.info(t).line, /^Büyük cemre \(Akabe\): 2\. taş/);
  t = R.step({ k: 'tas', d: 3, n: 20 }, 5);
  assert.equal(t.n, 21); assert.ok(R.info(t).done); assert.equal(R.info(t).inC, 7);
  assert.match(R.info(t).hint, /fecri/);
  assert.equal(R.step({ k: 'tas', n: 3 }, 0).d, 1, 'gün yoksa 1. gün');
  assert.equal(R.step({ k: 'tas', d: 9, n: 3 }, 0).d, 1);
});
