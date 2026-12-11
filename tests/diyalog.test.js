import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as DY from '../www/js/diyalog.js';

const j = f => JSON.parse(readFileSync(new URL('../www/data/' + f, import.meta.url), 'utf8'));
const D = j('diyaloglar.json'), topics = j('topics.json');
const sById = Object.fromEntries(topics.flatMap(t => t.items).map(s => [s.id, s]));
const HAREKE = /[ً-ْ]/, AR = /[؀-ۿ]/;

test('diyaloglar: her satır çözülür, metinler eksiksiz ve harekeli', () => {
  assert.ok(D.dialogs.length >= 8);
  assert.equal(new Set(D.dialogs.map(d => d.id)).size, D.dialogs.length);
  for (const d of D.dialogs) {
    assert.ok(topics.some(t => t.id === d.topic), d.id + ': konu yok');
    assert.ok(d.roles.a && d.roles.b);
    const L = DY.lines(d, sById);
    assert.ok(L.some(l => l.who === 'a') && L.some(l => l.who === 'b'), d.id);
    for (const l of L) {
      assert.ok(['a', 'b'].includes(l.who));
      assert.ok(l.ar && l.tl && l.tr, d.id + ' ' + JSON.stringify(l));
      for (const w of l.ar.split(/[\s،؟.!]+/).filter(x => AR.test(x))) assert.ok(HAREKE.test(w), d.id + ': harekesiz ' + w);
    }
  }
});

test('diyaloglar: kilit ve ilerleme', () => {
  const d = D.dialogs.find(x => x.topic === 'tanisma');
  assert.equal(DY.isOpen(d, topics, new Set()), false);
  assert.equal(DY.isOpen(d, topics, new Set(['tanisma-1'])), true);
  const S = {};
  DY.finish(S, 'x', 60, '2026-12-11'); DY.finish(S, 'x', 40, '2026-12-12');
  assert.deepEqual(S.dia.x, { pct: 60, d: '2026-12-12' });
  assert.equal(DY.average({ 0: 100, 2: 50 }, 3), 50);
  assert.equal(DY.average({}, 0), 0);
});
