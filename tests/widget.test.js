import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as WG from '../www/js/widget.js';
import * as P from '../www/js/prayer.js';

const J = f => JSON.parse(readFileSync(new URL('../www/data/' + f, import.meta.url)));
const cities = J('cities.json'), words = J('words.json');

test('kutucuk: 7 günlük vakit ve kelime, sıradaki vakit', () => {
  const ist = P.city(cities, cities.find(c => /stanbul/.test(c[1]))[0]);
  const now = new Date('2026-12-12T11:00:00Z');   // İstanbul 14:00 (öğleden sonra)
  const s = WG.snapshot(ist, words.slice(0, 40), 'fasih', now);
  assert.equal(s.days.length, WG.GUN); assert.equal(s.days[0].d, '2026-12-12'); assert.equal(s.days[6].d, '2026-12-18');
  assert.equal(s.city, ist.name);
  for (const d of s.days) { assert.equal(d.t.length, 6); assert.ok(d.w && d.w.ar && d.w.tr); assert.match(d.t[0][1], /^\d\d:\d\d$/); }
  const r = WG.pick(s, now.getTime(), '2026-12-12');
  assert.equal(r.next[0], 'İkindi'); assert.deepEqual(r.word, s.days[0].w);
  // Yatsıdan sonra sıradaki: ertesi günün imsakı
  const late = s.days[0].t[5][2] + 60000;
  assert.equal(WG.pick(s, late, '2026-12-12').next[0], 'İmsak');
  assert.equal(WG.pick(s, late, '2026-12-12').next[2], s.days[1].t[0][2]);
  // Son günden sonrası: veri biter (uygulama açılınca yenilenir)
  assert.equal(WG.pick(s, s.days[6].t[5][2] + 1, '2026-12-19').next, null);
  // Günün kelimesi ana sayfayla aynı tohumdan, tarza göre
  assert.deepEqual(WG.wordOf(words.slice(0, 40), '2026-12-12', 'eg').tr, s.days[0].w.tr);
});

test('kutucuk: şehir seçilmemişse yalnızca kelime', () => {
  const s = WG.snapshot(null, words.slice(0, 10), 'fasih', new Date(2026, 11, 12, 9));
  assert.equal(s.city, ''); assert.equal(s.days[0].t.length, 0); assert.ok(s.days[0].w);
  assert.equal(WG.pick(s, Date.now(), s.days[0].d).next, null);
});
