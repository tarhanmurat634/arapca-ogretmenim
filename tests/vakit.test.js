import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as P from '../www/js/prayer.js';

const cities = JSON.parse(readFileSync(new URL('../www/data/cities.json', import.meta.url)));

test('şehir listesi: 81 il + Mekke, Medine; id tekil, koordinat geçerli', () => {
  assert.equal(cities.length, 83);
  assert.equal(new Set(cities.map(c => c[0])).size, 83);
  cities.forEach(c => { assert.ok(c[2] > 20 && c[2] < 43 && c[3] > 25 && c[3] < 45, c[1]); assert.ok(c[4]); });
});

test('İstanbul 9 Aralık 2026 (Diyanet yöntemi, Türkiye saati)', () => {
  const c = P.city(cities, 'istanbul'), now = new Date('2026-12-09T09:00:00Z');
  const t = P.day(c, now).map(v => P.hm(c, v.at));
  assert.deepEqual(t, ['06:38', '08:10', '13:01', '15:21', '17:43', '19:09']);
});

test('sıradaki vakit ve kalan süre; gece yarısından sonra yarının imsakı', () => {
  const c = P.city(cities, 'istanbul');
  const s = P.status(c, new Date('2026-12-09T13:00:00Z')); // 16:00 TR
  assert.equal(s.cur.label, 'İkindi');
  assert.equal(s.next.label, 'Akşam');
  assert.equal(P.leftText(s.left), '1 sa 43 dk');
  const n = P.status(c, new Date('2026-12-09T19:00:00Z')); // 22:00 TR
  assert.equal(n.next.label, 'İmsak');
});

test('Mekke kendi saatine göre gösterilir', () => {
  const c = P.city(cities, 'mekke'), t = P.day(c, new Date('2026-12-09T09:00:00Z'));
  const h = +P.hm(c, t[2].at).slice(0, 2);
  assert.ok(h === 12, 'Mekke öğle 12 civarı: ' + P.hm(c, t[2].at));
});
