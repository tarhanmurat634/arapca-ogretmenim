import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as E from '../www/js/ezber.js';

const require = createRequire(import.meta.url);
const quran = require('quran-json/dist/quran.json');
const d = JSON.parse(readFileSync(new URL('../www/data/rehber/sureler.json', import.meta.url)));

test("Kur'an metni kaynakla birebir aynı (tek harf değişmemiş)", () => {
  d.surahs.forEach(s => {
    const q = quran[s.n - 1];
    assert.equal(s.name, q.name);
    assert.equal(s.ayahs.length, q.verses.length, s.tr);
    s.ayahs.forEach((a, i) => assert.equal(a.ar, q.verses[i].text, s.tr + ' ' + (i + 1)));
  });
});

test('her surenin inişi (Mekkî/Medenî) kaynaktan', () => {
  d.surahs.forEach(s => assert.equal(s.type, { meccan: 'Mekkî', medinan: 'Medenî' }[quran[s.n - 1].type], s.tr));
});

test('her kelimenin bir anlamı ve her ayetin okunuşu var; meal alanı yok', () => {
  d.surahs.forEach(s => s.ayahs.forEach((a, i) => {
    assert.equal(a.w.length, a.ar.split(' ').length, s.tr + ' ' + (i + 1));
    assert.ok(a.w.every(x => x.trim()), s.tr + ' boş anlam');
    assert.ok(a.tl.trim());
    assert.deepEqual(Object.keys(a).sort(), ['ar', 'tl', 'w']);
  }));
});

test('gizleme seviyeleri', () => {
  assert.deepEqual(E.hideMask(4, 0), [false, false, false, false]);
  assert.deepEqual(E.hideMask(6, 1), [false, false, true, false, false, true]);
  assert.deepEqual(E.hideMask(4, 2), [false, true, false, true]);
  assert.deepEqual(E.hideMask(3, 3), [false, true, true]);
  assert.deepEqual(E.hideMask(2, 4), [true, true]);
});

test('zincir yöntemi: 1, 2, 1+2, 3, 1+2+3', () => {
  assert.deepEqual(E.chain(3), [[0], [1], [0, 1], [2], [0, 1, 2]]);
  assert.deepEqual(E.chain(1), [[0]]);
});

test('ezber tekrar programı: yeni, yakın, uzak', () => {
  const S = {};
  E.start(S, 112); assert.equal(E.phase(E.st(S, 112)), 'Ezberleniyor');
  E.memorized(S, 112, '2026-12-09');
  assert.deepEqual(E.due(S, '2026-12-09'), []);
  assert.deepEqual(E.due(S, '2026-12-10'), [112]);
  E.review(S, 112, true, '2026-12-10'); assert.equal(S.hifz[112].due, '2026-12-13');  // 3 gün sonra
  assert.equal(E.phase(S.hifz[112]), 'Yeni ezber');
  E.review(S, 112, true, '2026-12-13'); assert.equal(E.phase(S.hifz[112]), 'Yakın tekrar');
  E.review(S, 112, true, '2026-12-20'); E.review(S, 112, true, '2027-01-03');
  assert.equal(E.phase(S.hifz[112]), 'Uzak tekrar');
  E.review(S, 112, false, '2027-01-30'); assert.equal(S.hifz[112].b, 0);
});

test('dualar: ayet parçaları kaynakta birebir var, ayet içeren duada anlam yok', () => {
  const du = JSON.parse(readFileSync(new URL('../www/data/rehber/dualar.json', import.meta.url)));
  const ids = du.cats.flatMap(c => c.items.map(i => i.id));
  assert.equal(new Set(ids).size, ids.length);
  du.cats.forEach(c => c.items.forEach(it => {
    assert.ok(it.title && it.when && it.tl && it.parts.length, it.id);
    it.parts.forEach(p => {
      if (!p.q) return assert.ok(/[؀-ۿ]/.test(p.ar), it.id);
      const [s, a] = p.q.split(':').map(Number);
      assert.ok(quran[s - 1].verses[a - 1].text.endsWith(p.ar), it.id + ' ayet metni kaynakla aynı değil');
    });
    if (it.parts.some(p => p.q)) assert.equal(it.tr, undefined, it.id + ': ayet içeren duada anlam olmamalı');
  }));
});

test('ezber programı dua anahtarlarıyla da çalışır', () => {
  const S = {}; E.memorized(S, 'd:salli', '2026-12-09');
  assert.deepEqual(E.due(S, '2026-12-10'), ['d:salli']);
});
