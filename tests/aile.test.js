import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A from '../www/js/aile.js';

const D = JSON.parse(readFileSync(new URL('../www/data/dini.json', import.meta.url)));
let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;

test('aile yarışması: adlar', () => {
  assert.deepEqual(A.names(['  Ayşe  ', '', 'Ayşe', 'Mehmet Ali   Kaya Uzun Soyadı']), ['Ayşe', '2. oyuncu', 'Ayşe (2)', 'Mehmet Ali Kaya']);
});

test('aile yarışması: soru havuzu ve oyun akışı', () => {
  const P = A.pool(D);
  assert.equal(P.length, D.bilgi.length + D.yarisma.length + D.dy.length);
  assert.equal(new Set(P.map(x => x.id)).size, P.length, 'soru kimlikleri tek');
  assert.ok(P.length >= A.MAX * Math.max(...A.TURLAR), 'en büyük oyuna yetecek soru var');
  const z = A.start(['Ali', 'Zehra', 'Can'], 3, P, {}, rnd);
  assert.equal(z.ids.length, 9); assert.equal(new Set(z.ids).size, 9);
  const it = id => P.find(x => x.id === id);
  let played = 0;
  while (true) {
    const x = it(z.ids[z.i]); z.q = A.ask(x, rnd);
    if (x.dy) assert.deepEqual(z.q.opts, ['Doğru', 'Yanlış']); else assert.equal(z.q.opts[z.q.right], x.o[0]);
    assert.equal(A.turnOf(z), played % 3); assert.equal(A.roundOf(z), Math.floor(played / 3) + 1);
    const who = A.turnOf(z), want = who === 1 ? z.q.right : (z.q.right + 1) % z.q.opts.length;   // Zehra hep bilir
    assert.equal(A.answer(z, want), who === 1);
    assert.equal(A.answer(z, z.q.right), false, 'ikinci cevap sayılmaz');
    played++;
    if (A.next(z)) break;
  }
  assert.equal(played, 9); assert.equal(z.end, true);
  assert.deepEqual(z.players.map(p => p.score), [0, 3, 0]);
  assert.deepEqual(A.winners(z.players), ['Zehra']);
  assert.deepEqual(A.ranking(z.players).map(p => [p.name, p.rank]), [['Zehra', 1], ['Ali', 2], ['Can', 2]]);
  const S = {}; A.finish(S, z);
  assert.deepEqual(S.aile.names, ['Ali', 'Zehra', 'Can']); assert.equal(S.aile.n, 1); assert.equal(Object.keys(S.aile.seen).length, 9);
  const z2 = A.start(S.aile.names, 3, P, S.aile.seen, rnd);
  assert.ok(z2.ids.every(id => !S.aile.seen[id]), 'sorulmamış sorular önce gelir');
});

test('aile yarışması: eşitlik ve sıfır puan', () => {
  assert.deepEqual(A.winners([{ name: 'A', score: 2 }, { name: 'B', score: 2 }]), ['A', 'B']);
  assert.deepEqual(A.winners([{ name: 'A', score: 0 }, { name: 'B', score: 0 }]), []);
  assert.deepEqual(A.ranking([{ name: 'A', score: 1 }, { name: 'B', score: 3 }, { name: 'C', score: 3 }]).map(p => p.rank), [1, 1, 3]);
});
