import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as HK from '../www/js/hikaye.js';

const j = f => JSON.parse(readFileSync(new URL('../www/data/' + f, import.meta.url), 'utf8'));
const H = j('hikayeler.json'), topics = j('topics.json');
const HAREKE = /[ً-ْ]/, AR = /[؀-ۿ]/;

test('hikâyeler: metinler eksiksiz ve harekeli, sorular tutarlı', () => {
  assert.ok(H.stories.length >= 9);
  assert.equal(new Set(H.stories.map(h => h.id)).size, H.stories.length);
  for (const h of H.stories) {
    assert.ok(topics.some(t => t.id === h.topic), h.id + ': konu yok');
    assert.ok(h.icon && h.title && h.desc);
    assert.ok(h.lines.length >= 5, h.id);
    for (const l of h.lines) {
      assert.ok(l.ar && l.tl && l.tr, h.id + ' ' + JSON.stringify(l));
      for (const w of l.ar.split(/[\s،؟.!:]+/).filter(x => AR.test(x))) assert.ok(HAREKE.test(w), h.id + ': harekesiz ' + w);
    }
    assert.equal(h.quiz.length, 3, h.id);
    for (const q of h.quiz) {
      assert.ok(q.q && q.options.length === 3, h.id + ' ' + q.q);
      assert.equal(new Set(q.options).size, 3, h.id + ' ' + q.q);
      assert.equal(q.options.filter(o => o === q.answer).length, 1, h.id + ' ' + q.q);
    }
  }
});

test('hikâyeler: kilit, geçme ve ilerleme', () => {
  const h = H.stories.find(x => x.topic === 'aile');
  assert.equal(HK.isOpen(h, topics, new Set()), false);
  assert.equal(HK.isOpen(h, topics, new Set([topics.find(t => t.id === 'aile').items[0].id])), true);
  assert.equal(HK.passed(2, 3), true); assert.equal(HK.passed(1, 3), false); assert.equal(HK.passed(0, 0), false);
  const S = {};
  assert.equal(HK.done(S, 'x'), false);
  HK.finish(S, 'x', 1, 3, '2026-12-11'); assert.equal(HK.done(S, 'x'), false);
  HK.finish(S, 'x', 3, 3, '2026-12-12'); HK.finish(S, 'x', 2, 3, '2026-12-13');
  assert.deepEqual(S.hik.x, { ok: 3, n: 3, d: '2026-12-13' });
  assert.equal(HK.done(S, 'x'), true);
});
