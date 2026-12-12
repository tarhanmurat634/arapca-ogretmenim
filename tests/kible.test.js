import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as KB from '../www/js/kible.js';

test('kıble: bilinen şehirlerde yön ve uzaklık', () => {
  assert.equal(Math.round(KB.bearing(36.9866, 35.3025)), 165);   // Adana
  assert.equal(Math.round(KB.distance(36.9866, 35.3025)), 1785);
  assert.ok(Math.abs(KB.bearing(41.0082, 28.9784) - 151.6) < 0.5);   // İstanbul
  assert.ok(Math.abs(KB.bearing(39.9334, 32.8597) - 159.8) < 1);   // Ankara
  assert.ok(Math.abs(KB.bearing(51.5074, -0.1278) - 119) < 1);   // Londra
  assert.ok(KB.distance(KB.KABE.lat, KB.KABE.lon) < 0.01);
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');
  assert.match(v, /km < 25/, 'Mekke içinde pusula yerine Kâbe\'yi görerek yönelme notu');
  const cities = JSON.parse(readFileSync(new URL('../www/data/cities.json', import.meta.url), 'utf8'));
  for (const c of cities.filter(c => c[4] === 'Europe/Istanbul')) { const b = KB.bearing(c[2], c[3]); assert.ok(b > 100 && b < 200, c[1] + ': ' + b); }
});

test('kıble: dönüş yönü, pusula ölçümü, yumuşatma', () => {
  assert.equal(KB.turn(167, 165), -2); assert.ok(KB.aligned(167, 165));
  assert.equal(KB.turn(350, 10), 20); assert.equal(KB.turn(10, 350), -20);
  assert.ok(!KB.aligned(140, 165));
  assert.equal(KB.headingOf({ type: 'deviceorientationabsolute', alpha: 90 }), 270);
  assert.equal(KB.headingOf({ type: 'deviceorientation', alpha: 90, absolute: false }), null, 'göreli ölçüm pusula değildir');
  assert.equal(KB.headingOf({ webkitCompassHeading: 45 }), 45);
  assert.equal(KB.smooth(null, 30), 30);
  assert.ok(Math.abs(KB.smooth(350, 10, 0.5) - 0) < 1e-9, '350 ile 10 arası 0 olmalı, 180 değil');
});
