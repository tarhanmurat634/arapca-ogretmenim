import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../www/js/views.js';

const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');

test('rehber grupları: her bölüm tam bir grupta, eski listede olmayan bölüm yok', () => {
  const body = v.slice(v.indexOf('export function rehber'), v.indexOf('return c.yeniGiris ? rehberGrup'));
  const eski = [...body.matchAll(/<button class="mode" data-go="([a-z]+)">/g)].map(m => m[1]).filter(x => x !== 'hatirlat');
  assert.deepEqual([...V.REHBER_IDS].sort(), [...eski].sort());
  assert.equal(new Set(V.REHBER_IDS).size, V.REHBER_IDS.length);
  assert.ok(V.REHBER_GRUP.every(g => g[2].length <= 6));
});

test('sık kullanılanlar: en az 2 kez açılanlardan en çok 4 tane, çoktan aza', () => {
  assert.deepEqual(V.sikKullanilan({ rsay: { zikir: 9, vakit: 5, kible: 1, esma: 3, dualar: 4, hadis: 2, yok: 50 } }), ['zikir', 'vakit', 'dualar', 'esma']);
  assert.deepEqual(V.sikKullanilan({}), []);
});

test('kısa sureler şeridi yalnızca deneme sürümünde', () => {
  assert.match(v, /\$\{c\.yeniGiris \? kisaSureler\(c\) : ''\}/);
  assert.match(v, /return c\.yeniGiris \? rehberGrup\(c, html\) : html;/);
});
