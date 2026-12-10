import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../www/js/gram.js';

const D = JSON.parse(readFileSync(new URL('../www/data/dilbilgisi.json', import.meta.url), 'utf8'));
const HAREKE = /[ً-ْ]/, AR = /[؀-ۿ]/;

test('dilbilgisi: her konu eksiksiz, id tekil', () => {
  assert.ok(D.topics.length >= 8);
  assert.equal(new Set(D.topics.map(t => t.id)).size, D.topics.length);
  for (const t of D.topics) {
    assert.ok(t.title && t.desc && t.intro.length && t.sections.length, t.id);
    for (const s of t.sections) for (const r of s.rows) {
      assert.ok(r.ar && r.tl && r.tr, t.id + ' ' + JSON.stringify(r));
      // Her Arapça kelime harekeli olmalı (öğrenci doğru okuyabilsin)
      for (const w of r.ar.split(/[\s←؟،.]+/).filter(x => AR.test(x))) assert.ok(HAREKE.test(w), t.id + ': harekesiz kelime ' + w);
    }
  }
});

test('dilbilgisi: alıştırma soruları doğru kurulmuş', () => {
  for (const t of D.topics) {
    assert.ok(t.quiz.length >= 5, t.id);
    for (const q of t.quiz) {
      assert.ok(q.options.includes(q.answer), t.id + ': cevap seçeneklerde yok: ' + q.q);
      assert.equal(new Set(q.options).size, q.options.length, t.id + ': aynı seçenek iki kez: ' + q.q);
      if (q.oar) assert.ok(q.options.every(o => AR.test(o)), t.id + ': Arapça seçenek bekleniyordu');
      if (q.ar) assert.ok(HAREKE.test(q.ar));
    }
  }
});

test('dilbilgisi: en iyi sonuç saklanır, %80 ile tamamlanır', () => {
  const S = {};
  G.finish(S, 'zamir', 3, 5, '2026-12-10');
  assert.equal(G.done(S, 'zamir'), false);
  G.finish(S, 'zamir', 5, 5, '2026-12-11');
  assert.equal(G.done(S, 'zamir'), true);
  G.finish(S, 'zamir', 2, 5, '2026-12-12');   // kötü sonuç en iyiyi silmez
  assert.deepEqual(S.gram.zamir, { ok: 5, n: 5, d: '2026-12-12' });
  assert.equal(G.done(S, 'yok'), false);
  assert.equal(G.sayText('كِتَابٌ ← كُتُبٌ'), 'كِتَابٌ، كُتُبٌ');
});
