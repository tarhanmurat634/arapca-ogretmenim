import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../www/js/views.js';
import { DEFAULTS, SHARED } from '../www/js/state.js';
const src = f => readFileSync(new URL('../www/' + f, import.meta.url), 'utf8');

test('kolay mod: varsayılan kapalı, profil başına (ortak ayar değil)', () => {
  assert.equal(DEFAULTS().kolay, false);
  assert.ok(!SHARED.includes('kolay'));
});

test('kolay mod: 8 büyük düğme, her biri var olan bir sayfaya gider', () => {
  assert.equal(V.KOLAY.length, 8);
  for (const [k] of V.KOLAY) assert.equal(typeof V[k], 'function', k + ' sayfası var');
  const v = src('js/views.js');
  assert.match(v, /if \(S\.kolay\) return pchip\(\) \+ kolayHome\(c\)|S\.kolay\)[^\n]*kolayHome/);
  assert.match(v, /id="kolayCik"/);
  assert.match(v, /data-kolay=/, 'Ayarlar’da aç/kapat');
});

test('kolay mod: ayar, çıkış ve görünüm bağlı', () => {
  const m = src('js/main.js'), css = src('css/app.css');
  assert.match(m, /else if \(d\.kolay\) \{ S\.kolay = d\.kolay === '1'; save\(\);/);
  assert.match(m, /kolayCik\(\) \{ confirmBox\(/);
  assert.match(m, /if \(S\.kolay\) root\.dataset\.kolay = '1'; else delete root\.dataset\.kolay;/);
  assert.match(css, /:root\[data-kolay\]:not\(\[data-fs\]\) #view\{zoom:1\.15\}/);
  assert.match(css, /\.card\.kvakit/);
});
