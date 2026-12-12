import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as Z from '../www/js/zekat.js';

test('sayı okuma (Türkçe biçim)', () => {
  assert.equal(Z.num('1.250,50'), 1250.5);
  assert.equal(Z.num('1250.5'), 1250.5);
  assert.equal(Z.num('3.000'), 3000);
  assert.equal(Z.num('4 500 TL'), 4500);
  assert.equal(Z.num(''), 0);
  assert.equal(Z.num('-5'), 0);
  assert.equal(Z.num('abc'), 0);
});

test('nisap altı: zekât düşmez', () => {
  const r = Z.calc({ price: '3000', cash: '200000' });
  assert.equal(r.nisap, 80.18 * 3000);
  assert.equal(r.due, false);
  assert.equal(r.amount, 0);
});

test('nisap üstü: kırkta bir, borç düşülür, ayar çevrilir', () => {
  const r = Z.calc({ price: '3000', cash: '300000', g22: '100', debt: '50000' });
  assert.ok(Math.abs(r.goldGr - 91.6) < 1e-9);
  assert.ok(Math.abs(r.net - (300000 + 91.6 * 3000 - 50000)) < 1e-6);
  assert.equal(r.due, true);
  assert.ok(Math.abs(r.amount - r.net * 0.025) < 1e-9);
});

test('çeyrek altın adedi gram altına çevrilir', () => {
  const r = Z.calc({ price: '1', q: '10' });
  assert.ok(Math.abs(r.goldGr - 10 * 1.754 * 0.916) < 1e-9);
});

test('altın fiyatı yoksa hesap yapılmaz', () => {
  assert.equal(Z.calc({ cash: '1000000' }).due, false);
});

test('zekât bilgi dosyası düzgün', () => {
  const d = JSON.parse(readFileSync(new URL('../www/data/rehber/zekat.json', import.meta.url)));
  assert.equal(typeof d.reviewed, 'boolean');
  assert.ok(d.sections.length >= 6);
  d.sections.forEach(s => { assert.ok(s.id && s.title && s.items.length); });
});

test('Umre ve Hac dosyası düzgün: her cümlede Arapça ve Türkçe var', () => {
  const d = JSON.parse(readFileSync(new URL('../www/data/rehber/umre.json', import.meta.url)));
  assert.equal(typeof d.reviewed, 'boolean');
  const ids = d.sections.map(s => s.id);
  assert.equal(new Set(ids).size, ids.length);
  d.sections.forEach(s => {
    assert.ok(['phrases', 'signs', 'info', 'steps', 'check', 'dialogs'].includes(s.kind), s.id);
    if (s.kind === 'dialogs') return assert.ok(s.items.length && s.items.every(x => typeof x === 'string'), s.id);   // ayrıntısı anlam.test.js
    if (s.kind === 'steps') (s.flow || []).forEach(f => assert.ok(f[0] && f[1], s.id + ': flow'));
    if (s.kind === 'steps') return s.items.forEach(st => {
      assert.ok(st.t && st.p.length && st.p.every(x => typeof x === 'string' && x), s.id + ': ' + st.t);
      (st.dua || []).forEach(x => assert.ok(/[؀-ۿ]/.test(x.ar) && x.tl && x.tr, st.t + ': ' + JSON.stringify(x)));
    });
    if (s.kind === 'check') {
      const cids = s.items.map(x => x.id);
      assert.equal(new Set(cids).size, cids.length, 'hazırlık listesinde tekrarlanan id');
      return s.items.forEach(x => assert.ok(x.id && x.g && x.t, JSON.stringify(x)));
    }
    s.items.forEach(x => {
      if (s.kind === 'info') return assert.equal(typeof x, 'string');
      assert.ok(/[؀-ۿ]/.test(x.ar) && x.tr, s.id + ': ' + JSON.stringify(x));
      if (s.kind === 'phrases') assert.ok(x.tl, s.id + ': okunuş yok');
    });
  });
});
