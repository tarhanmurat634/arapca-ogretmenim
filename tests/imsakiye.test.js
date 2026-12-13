import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as IM from '../www/js/imsakiye.js';
import * as P from '../www/js/prayer.js';
const cities = JSON.parse(readFileSync(new URL('../www/data/cities.json', import.meta.url), 'utf8'));

test('imsakiye: Ramazan çizelgesi Umm al-Qura takvimiyle aynı, 29-30 gün', () => {
  const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' });
  const h = k => Object.fromEntries(f.formatToParts(new Date(k + 'T12:00:00Z')).map(x => [x.type, x.value]));
  for (const [hy, [s, b]] of Object.entries(IM.RAMAZAN)) {
    assert.deepEqual([h(s).month, h(s).day, parseInt(h(s).year)], ['9', '1', +hy], hy);
    assert.deepEqual([h(b).month, h(b).day], ['10', '1'], hy + ' bayram');
    const r = IM.ramazan({}, +hy); assert.ok(r.days === 29 || r.days === 30, hy);
  }
});

test('imsakiye: gösterilecek Ramazan, kaydırma, gün numarası', () => {
  const S = {};
  assert.equal(IM.current(S, '2026-12-13').hy, 1448);
  assert.equal(IM.current(S, '2027-02-20').hy, 1448); assert.equal(IM.dayNo(IM.ramazan(S, 1448), '2027-02-20'), 13);
  assert.equal(IM.current(S, '2027-03-09').hy, 1449, 'bayram günü sıradaki Ramazan');
  IM.setAdj(S, 1448, 1); const r = IM.ramazan(S, 1448);
  assert.equal(r.start, '2027-02-09'); assert.equal(r.bayram, '2027-03-10'); assert.equal(r.adj, 1);
  IM.setAdj(S, 1448, 5); assert.equal(IM.adj(S, 1448), 1, 'en fazla bir gün');
  IM.setAdj(S, 1448, 0); assert.deepEqual(S.imsakiye.adj, {});
  assert.equal(IM.dayNo(IM.ramazan(S, 1448), '2027-02-07'), 0);
});

test('imsakiye: vakitler ve sayaç (İstanbul)', () => {
  const ist = P.city(cities, cities.find(c => /stanbul/.test(c[1]))[0]), r = IM.ramazan({}, 1448), rows = IM.rows(ist, r);
  assert.equal(rows.length, r.days); assert.equal(rows[0].d, '2027-02-08'); assert.equal(rows[0].t.length, 6);
  for (const x of rows) { const ts = x.t.map(v => +v.at); assert.deepEqual([...ts].sort((a, b) => a - b), ts, 'vakitler sıralı ' + x.d); }
  const t0 = rows[0].t, at = d => P.hm(ist, d);
  assert.match(at(t0[0].at), /^0[5-6]:/, 'şubatta İstanbul imsakı 05-06 arası'); assert.match(at(t0[4].at), /^1[78]:/, 'iftar 17-18 arası');
  const before = IM.countdown(ist, r, new Date(+t0[0].at - 3600e3), '2027-02-08'); assert.equal(before.kind, 'sahur'); assert.equal(before.left, 60);
  const mid = IM.countdown(ist, r, new Date(+t0[4].at - 90 * 60e3), '2027-02-08'); assert.equal(mid.kind, 'iftar'); assert.equal(mid.left, 90);
  const after = IM.countdown(ist, r, new Date(+t0[4].at + 60e3), '2027-02-08'); assert.equal(after.kind, 'sahur'); assert.equal(after.n, 2);
  assert.deepEqual(IM.countdown(ist, r, new Date('2027-01-29T12:00:00Z'), '2027-01-29'), { kind: 'gun', days: 10 });
});
