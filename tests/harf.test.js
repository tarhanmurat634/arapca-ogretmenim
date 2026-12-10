import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as H from '../www/js/harf.js';

const letters = JSON.parse(readFileSync(new URL('../www/data/letters.json', import.meta.url)));
const words = JSON.parse(readFileSync(new URL('../www/data/words.json', import.meta.url)));

test('okunuş: ince harfte e/i/u, kalın harfte a/ı/u, uzunda â/î/û', () => {
  assert.equal(H.read('ب', 'e'), 'be');
  assert.equal(H.read('ص', 'e'), 'sa');
  assert.equal(H.read('ق', 'i'), 'kı');
  assert.equal(H.read('ك', 'i'), 'ki');
  assert.equal(H.read('ر', 'e'), 'ra');
  assert.equal(H.read('ب', 'e', { uzun: true }), 'bâ');
  assert.equal(H.read('ب', 'u', { ten: true }), 'bun');
});

test('her harfin hece tablosu var; elifte tenvin yok', () => {
  for (const l of letters) {
    const s = H.syllables(l.ch);
    assert.equal(s.length, l.ch === 'ا' ? 6 : 9, l.ch);
    assert.equal(new Set(s.map(x => x.tl)).size, s.length, l.ch + ' okunuşları ayrı olmalı');
  }
  assert.deepEqual(H.syllables('ب').map(x => x.tl), ['be', 'bi', 'bu', 'bâ', 'bî', 'bû', 'ben', 'bin', 'bun']);
});

test('kelimeyi harflerine ayırır', () => {
  assert.deepEqual(H.split('مَرْحَبًا', letters).map(x => x.name), ['mim', 'ra', 'ha', 'be', 'elif']);
  assert.deepEqual(H.split('غُرْفَة', letters).map(x => x.name), ['ğayn', 'ra', 'fe', 'yuvarlak te']);
});

test('duruşta son hareke okunmaz, şedde kalır', () => {
  assert.equal(H.pause('بَيْتٌ'), 'بَيْت');
  assert.equal(H.pause('أَرُزٌّ'), 'أَرُزّ');
});

test('okuma kelimeleri: harekeli, kısa ve okunuşu tekil', () => {
  const R = H.readable(words);
  assert.ok(R.length >= 100, 'en az 100 kelime: ' + R.length);
  assert.equal(new Set(R.map(x => x.tl)).size, R.length);
  for (const w of R) assert.ok(/[\u064B-\u0652]/.test(w.ar) && !/\s/.test(w.ar), w.ar);
});

test('soru: doğru cevap seçenekler arasında, seçenekler tekrarsız', () => {
  const R = H.readable(words);
  for (let i = 0; i < 300; i++) {
    for (const k of ['hece', 'kelime']) {
      const q = H.question(k, { letters, words: R });
      assert.ok(q.options.includes(q.answer));
      assert.equal(new Set(q.options).size, q.options.length);
      assert.ok(q.options.length >= 3);
    }
  }
});

test('birleşik yazılış: harflerin kelimedeki biçimi', () => {
  const L = JSON.parse(readFileSync(new URL('../www/data/letters.json', import.meta.url)));
  const f = w => H.joinSteps(w, L).map(s => s.form).join(',');
  assert.equal(f('كِتَاب'), 'Başta,Ortada,Sonda,Tek');
  assert.equal(f('دَرْس'), 'Tek,Tek,Tek');
  assert.equal(f('قَلَم'), 'Başta,Ortada,Sonda');
  assert.equal(f('وَرْد'), 'Tek,Tek,Tek');
  assert.equal(H.joinSteps('بَيْت', L)[1].glyph, 'ـيـ');
  L.forEach(l => assert.ok(H.joinSteps(l.ex.ar, L).length >= 2, l.ex.ar));
});
