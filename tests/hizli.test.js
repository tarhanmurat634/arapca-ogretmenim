import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as HZL from '../www/js/hizli.js';

const words = JSON.parse(readFileSync(new URL('../www/data/words.json', import.meta.url), 'utf8'));
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

test('hızlı tur: oyunlar sırayla açılır', () => {
  const S = { lessons: {} };
  for (const g of HZL.GAMES) assert.equal(HZL.isOpen(S, g), false);
  for (let i = 0; i < 10; i++) S.lessons['l' + i] = { stars: 1 };
  assert.deepEqual(HZL.GAMES.map(g => HZL.isOpen(S, g)), [true, false, false]);
  assert.equal(HZL.left(S, HZL.byId('kulak')), 5);
  for (let i = 10; i < 20; i++) S.lessons['l' + i] = { stars: 2 };
  assert.ok(HZL.GAMES.every(g => HZL.isOpen(S, g)));
});

test('hızlı tur: sorular doğru kurulur', () => {
  const rnd = seeded(7);
  for (const kind of ['hiz', 'kulak']) for (let i = 0; i < 200; i++) {
    const q = HZL.question(kind, words, rnd);
    assert.equal(q.options.length, 4); assert.equal(new Set(q.options).size, 4);
    assert.equal(q.options.filter(o => o === q.answer).length, 1);
    assert.equal(q.answer, kind === 'kulak' ? q.w.img : q.w.tr);
  }
  let t = 0;
  for (let i = 0; i < 400; i++) {
    const q = HZL.question('dy', words, rnd);
    assert.equal(q.answer, q.shown === q.w.tr); if (q.answer) t++;
  }
  assert.ok(t > 120 && t < 280, 'doğru/yanlış dengeli değil: ' + t);
  const few = words.slice(0, 8);
  for (let i = 0; i < 50; i++) { const a = HZL.question('hiz', few, rnd), b = HZL.question('hiz', few, rnd, a.w.id); assert.notEqual(a.w.id, b.w.id); }
});

test('hızlı tur: yeterli kelime yoksa oynanmaz; puan ve rekor', () => {
  assert.equal(HZL.canPlay(words.slice(0, 5), 'hiz'), false);
  assert.equal(HZL.canPlay(words, 'hiz'), true);
  assert.equal(HZL.points(true, 1), 1); assert.equal(HZL.points(true, 5), 2); assert.equal(HZL.points(false, 5), 0);
  assert.equal(HZL.xpFor(0), 0); assert.equal(HZL.xpFor(7), 4); assert.equal(HZL.xpFor(40), 10);
  const S = {};
  assert.deepEqual(HZL.finish(S, 'hiz', 12, 'd1'), { rec: false, best: 12 });
  assert.deepEqual(HZL.finish(S, 'hiz', 9, 'd2'), { rec: false, best: 12 });
  assert.deepEqual(HZL.finish(S, 'hiz', 15, 'd3'), { rec: true, best: 15 });
  assert.equal(S.hiz.hiz.n, 3);
});
