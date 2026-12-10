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
