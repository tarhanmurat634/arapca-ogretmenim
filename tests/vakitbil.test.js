import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as VB from '../www/js/vakitbil.js';
import * as P from '../www/js/prayer.js';

const K = JSON.parse(readFileSync(new URL('../www/data/rehber/kerahat.json', import.meta.url), 'utf8'));
const ct = { id: 'adana', name: 'Adana', lat: 37.0, lon: 35.32, tz: 'Europe/Istanbul' };
const at = (h, m) => new Date(Date.UTC(2026, 11, 30, h - 3, m));

test('kerahat: üç aralık, güneş doğuşu/öğle/akşama göre; hoca kontrolü bekliyor', () => {
  assert.equal(K.reviewed, false);
  const L = VB.kerahat(ct, K, at(12, 0)), t = Object.fromEntries(P.day(ct, at(12, 0)).map(v => [v.k, +v.at]));
  assert.deepEqual(L.map(a => a.id), ['dogus', 'istiva', 'batis']);
  assert.equal(+L[0].bas, t.sunrise); assert.equal(+L[0].son, t.sunrise + 45 * 60000);
  assert.equal(+L[1].son, t.dhuhr); assert.equal(+L[2].son, t.maghrib);
});

test('kerahat: şu an içinde mi, sonraki değişim', () => {
  const t = Object.fromEntries(P.day(ct, at(12, 0)).map(v => [v.k, +v.at]));
  assert.equal(VB.aktif(ct, K, new Date(t.sunrise + 10 * 60000)).id, 'dogus');
  assert.equal(VB.aktif(ct, K, new Date(t.sunrise + 60 * 60000)), null);
  assert.equal(+VB.sonraki(ct, K, new Date(t.sunrise + 60 * 60000)), t.dhuhr - 45 * 60000);
});

test('vakit bildirimi: yalnızca seçilen vakitler, geçmiş olmayanlar, kimlikler aralıkta', () => {
  const now = at(13, 0), L = VB.plan(ct, { on: { dhuhr: true, asr: true }, once: 0 }, now);
  assert.ok(L.every(n => n.at > now));
  assert.equal(L.length, 2 * VB.GUN - 1);   // bugünün öğlesi geçti
  assert.ok(L.every(n => VB.ids().includes(n.id)));
  assert.equal(new Set(L.map(n => n.id)).size, L.length);
  assert.match(L[0].title, /İkindi vakti girdi/);
  const O = VB.plan(ct, { on: { asr: true }, once: 10 }, now);
  assert.match(O[0].title, /İkindi vaktine 10 dakika/);
  assert.deepEqual(VB.plan(ct, null, now), []);
  assert.deepEqual(VB.plan(ct, { on: {}, once: 0 }, now), []);
});

test('vakit bildirimi kimlikleri diğer bildirimlerle çakışmaz', async () => {
  const N = await import('../www/js/reminders.js'), IM = await import('../www/js/imsakiye.js');
  const ids = VB.ids();
  assert.ok(ids[0] > IM.SAHUR_LN + 100 && ids.at(-1) < 7000);
  assert.ok(N.ALARM_BASE + 99 * 10 + 6 < IM.IFTAR_LN);
});

test('tarih satırı: miladi ve hicri', () => {
  const t = P.tarih(ct, at(12, 0));
  assert.equal(t.miladi, '30 Aralık 2026 Çarşamba');
  assert.equal(t.hicri, '21 Recep 1448');
  assert.equal(P.HICRI_AY.length, 12);
});

test('vakit bildirimi: camiye yürüme hatırlatması yalnızca açıkken, güneş bildiriminde yok', () => {
  const now = at(5, 0);
  const A = VB.plan(ct, { on: { fajr: true, sunrise: true }, once: 0, cami: true }, now);
  assert.match(A.find(n => /İmsak/.test(n.title)).body, /Camiye giden her adım/);
  assert.doesNotMatch(A.find(n => /Güneş/.test(n.title)).body, /Camiye/);
  assert.ok(VB.plan(ct, { on: { fajr: true }, once: 0 }, now).every(n => !/Camiye/.test(n.body)));
  assert.ok(VB.CAMI.hadisler.every(([t, k]) => t && /Müslim|Buhârî/.test(k)));
});
