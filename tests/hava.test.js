import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as HV from '../www/js/hava.js';

test('hava: WMO kodları doğru türe gider', () => {
  assert.equal(HV.tur(0), 'acik'); assert.equal(HV.tur(3), 'bulut'); assert.equal(HV.tur(45), 'sis');
  assert.equal(HV.tur(61), 'yagmur'); assert.equal(HV.tur(81), 'yagmur'); assert.equal(HV.tur(53), 'yagmur');
  assert.equal(HV.tur(73), 'kar'); assert.equal(HV.tur(86), 'kar'); assert.equal(HV.tur(95), 'firtina');
});

test('hava: cevap çözülür, gece açık hava ay olur, bozuk cevap null', () => {
  assert.deepEqual(HV.coz({ current: { temperature_2m: 11.6, weather_code: 63, is_day: 1 } }), { t: 'yagmur', gece: false, k: 'yagmur', derece: 12 });
  assert.equal(HV.coz({ current: { temperature_2m: 5, weather_code: 0, is_day: 0 } }).k, 'gece');
  assert.equal(HV.coz({}), null); assert.equal(HV.coz(null), null);
  for (const k of ['acik', 'gece', 'bulut', 'sis', 'yagmur', 'kar', 'firtina']) assert.equal(HV.KELIME[k].length, 4, k);
});

// Gizlilik: yalnızca şehir merkezinin koordinatı gider; ad, kimlik vb. gitmez.
test('hava: istek adresi yalnızca koordinat ve hava alanlarını içerir', () => {
  const u = new URL(HV.url(37.0017, 35.3289));
  assert.equal(u.host, 'api.open-meteo.com');
  assert.deepEqual([...u.searchParams.keys()].sort(), ['current', 'latitude', 'longitude', 'timezone']);
  assert.equal(u.searchParams.get('latitude'), '37.00');
});

test('hava: çizim yağmurda damla, karda tane üretir; bilgi yoksa boş', () => {
  assert.equal(HV.cizim(null), '');
  assert.match(HV.cizim({ t: 'yagmur' }), /class="dmla"/);
  assert.match(HV.cizim({ t: 'kar' }), /class="kar"/);
  assert.match(HV.cizim({ t: 'acik', gece: false }), /gunes/);
});

test('hava: yalnızca deneme sürümünde ve kaynak yazısıyla', () => {
  const m = readFileSync(new URL('../www/js/main.js', import.meta.url), 'utf8');
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');
  assert.match(m, /const havaAcik = \(\) => yeniGiris\(\) && S\.hava !== false/);
  assert.match(v, /HV\.KAYNAK/);
});

test('kart rengi: günün bölümü namaz vakitlerine göre', async () => {
  const P = await import('../www/js/prayer.js');
  const ct = { id: 'adana', lat: 37.0, lon: 35.32, tz: 'Europe/Istanbul' };
  const at = (h, m) => new Date(Date.UTC(2026, 11, 30, h - 3, m));   // Türkiye saati
  assert.equal(P.zaman(ct, at(3, 0)), 'gece');
  assert.equal(P.zaman(ct, at(7, 0)), 'safak');
  assert.equal(P.zaman(ct, at(12, 0)), 'gunduz');
  assert.equal(P.zaman(ct, at(18, 0)), 'aksam');
  assert.equal(P.zaman(ct, at(22, 0)), 'gece');
});
