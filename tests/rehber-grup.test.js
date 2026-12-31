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
  assert.match(v, /const ust = c\.yeniGiris \? vakitHome\(c\) \+ kisaSureler\(c\) : ''/);
  assert.match(v, /return c\.yeniGiris \? rehberGrup\(c, html\) : html;/);
});

test('son 7 gün özeti: zikir ve günler doğru toplanır', () => {
  const S = { stat: {}, xp: { '2026-12-30': 20, '2026-12-28': 5 }, learned: { a: '2026-12-30', b: '2026-12-01' }, goal: 10, days: {}, lessons: {},
    zikir: { gun: { '2026-12-30': 33, '2026-12-25': 100, '2026-12-20': 999 } }, hatim: { done: { 1: '2026-12-29' } } };
  const h = V.haftaSay(S, '2026-12-30');
  assert.equal(h.zikir, 133); assert.equal(h.kelime, 1); assert.equal(h.cuz, 1); assert.equal(h.gun, 2);
});

test("deneme alt menü: Dersler · Kur'an · [Arapça Öğretmenim] · Çevir · Rehber; Play'de eski menü", () => {
  assert.deepEqual(V.sekmeler(true).map(t => t[0]), ['ogren', 'kuran', 'home', 'cevir', 'rehber']);
  assert.deepEqual(V.sekmeler(false).map(t => t[0]), ['home', 'ogren', 'alistirma', 'cevir', 'rehber']);
  assert.equal(V.sekmeOf('sure', null, true), 'kuran'); assert.equal(V.sekmeOf('hatim', null, true), 'kuran');
  assert.equal(V.sekmeOf('alistirma', null, true), 'ogren'); assert.equal(V.sekmeOf('alistirma', null, false), 'alistirma');
  assert.equal(V.sekmeOf('sure', null, false), 'rehber');
});
