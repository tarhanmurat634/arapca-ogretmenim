import test from 'node:test';
import assert from 'node:assert/strict';
import * as DF from '../www/js/defter.js';

test('defter: ekleme, aynısını ikinci kez eklememe, silme', () => {
  const S = {};
  assert.equal(DF.add(S, { from: 'tr', to: 'ar', src: 'Su istiyorum', out: 'أريد ماء' }, '2026-12-10'), true);
  assert.equal(DF.add(S, { from: 'tr', to: 'ar', src: ' Su istiyorum ', out: 'أريد ماء' }, '2026-12-10'), false);
  assert.equal(DF.add(S, { from: 'tr', to: 'ar', src: '', out: 'x' }, '2026-12-10'), false);
  assert.equal(S.defter.length, 1);
  assert.equal(S.defter[0].due, '2026-12-11');
  DF.remove(S, S.defter[0].id);
  assert.equal(S.defter.length, 0);
});

test('defter: tekrar aralıkları ve sorulacak taraf', () => {
  const S = {};
  DF.add(S, { from: 'ar', to: 'tr', src: 'شكرا', out: 'Teşekkürler' }, '2026-12-10');
  const e = S.defter[0];
  assert.equal(DF.due(S, '2026-12-10').length, 0);
  assert.equal(DF.due(S, '2026-12-11').length, 1);
  DF.review(S, e.id, true, '2026-12-11');
  assert.equal(e.b, 1); assert.equal(e.due, '2026-12-14');
  DF.review(S, e.id, false, '2026-12-14');
  assert.equal(e.b, 0); assert.equal(e.due, '2026-12-15');
  assert.deepEqual(DF.sides(e), { ask: 'Teşekkürler', askL: 'tr', ans: 'شكرا', ansL: 'ar' });
});
