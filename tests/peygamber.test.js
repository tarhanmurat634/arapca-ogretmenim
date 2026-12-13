import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const P = JSON.parse(readFileSync(new URL('../www/data/rehber/peygamber.json', import.meta.url), 'utf8'));
const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');

test('peygamberler soy ağacı: 25 peygamber, kontrol notu, kaynak etiketi', () => {
  assert.equal(P.reviewed, false); assert.ok(P.note);
  assert.equal(P.items.length, 25); assert.equal(new Set(P.items.map(x => x.id)).size, 25);
  for (const x of P.items) {
    assert.ok(x.ar && x.tr && x.kisa && (x.rel || x.id === 'adem'), x.id); assert.match(x.ar, /^[؀-ۿ\s]+$/, x.id);
    assert.ok(['k', 'r', undefined].includes(x.rs), x.id);
  }
});

test('peygamberler soy ağacı: her peygamber ağaçta bir kez, telefon sesi ve resim yok', () => {
  const f = v.slice(v.indexOf('export function peygamber'), v.indexOf('export function pgDetail'));
  const shown = [...f.matchAll(/[^a-zA-Z]n\('([a-z]+)'/g)].map(m => m[1]).concat(f.match(/\[('[a-z]+'(, )?)+\]/)[0].match(/[a-z]+/g));
  assert.deepEqual([...shown].sort(), P.items.map(x => x.id).sort());
  const all = v.slice(v.indexOf('export function peygamber'), v.indexOf('export function kelimeler'));
  assert.doesNotMatch(all, /data-say=|data-slow=|<img/);
});
