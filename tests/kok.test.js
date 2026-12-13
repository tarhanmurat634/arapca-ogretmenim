import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as KK from '../www/js/kok.js';
import * as AN from '../www/js/anlam.js';
const j = f => JSON.parse(readFileSync(new URL('../www/data/' + f, import.meta.url), 'utf8'));
const K = j('kokler.json'), A = j('rehber/anlam.json');

test('kök ağacı verisi: kontrol notu, 3 harfli kökler, Arapça ve Türkçe kelimeler', () => {
  assert.equal(K.reviewed, false); assert.ok(K.note);
  const ids = new Set(), trw = new Set();
  for (const k of K.items) {
    assert.ok(!ids.has(k.id), k.id); ids.add(k.id);
    assert.equal(k.harf.length, 3, k.id); k.harf.forEach(h => assert.match(h, /^[ء-ي]$/, k.id));
    assert.ok(k.tl && k.anlam && k.ar.length >= 2 && k.tr.length >= 3, k.id);
    for (const a of k.ar) { assert.ok(a.tl && a.tr, k.id); assert.match(a.ar, /^[؀-ۿ]+$/, k.id); }
    for (const w of k.tr) { assert.ok(w.w && w.a, k.id); const n = KK.norm(w.w); assert.ok(!trw.has(n), 'aynı Türkçe kelime iki kökte: ' + w.w); trw.add(n); }
  }
  assert.ok(K.items.length >= 30);
});

test('kök ağacı: kök harfleri kelimede bulunur (en az ilk iki harf)', () => {
  for (const k of K.items) for (const a of k.ar) {
    const m = KK.marks(a.ar, k.harf), found = m.filter(x => x.k).length;
    assert.ok(found >= 2, k.id + ' ' + a.ar);
    assert.equal(m.map(x => x.t).join(''), a.ar, 'parçalar kelimeyi aynen verir');
  }
  const m = KK.marks('مَكْتُوب', ['ك', 'ت', 'ب']); assert.deepEqual(m.filter(x => x.k).map(x => x.t), ['كْ', 'تُ', 'ب']);
  assert.equal(KK.marks('قَرَأَ', ['ق', 'ر', 'ء']).filter(x => x.k).length, 3, 'hemze biçimleri eşleşir');
});

test('kök ağacı: arama, soru, kayıt', () => {
  assert.equal(KK.find(K.items, 'Mektup')[0].k.id, 'ktb');
  assert.equal(KK.find(K.items, 'kâtip')[0].k.id, 'ktb');
  assert.equal(KK.find(K.items, 'misa')[0].k.id, 'sfr');
  assert.deepEqual(KK.find(K.items, 'xyzq'), []); assert.deepEqual(KK.find(K.items, ''), []);
  for (let i = 0; i < 50; i++) { const q = KK.question(K.items); assert.equal(q.opts.length, 3); assert.equal(new Set(q.opts).size, 3); assert.ok(q.opts.includes(q.right)); assert.ok(K.items.find(k => k.id === q.right).tr.includes(q.w)); }
  const q = KK.question(K.items, Math.random, K.items.flatMap(k => k.tr.map(w => w.w)).filter(w => w !== 'kitap')); assert.equal(q.w.w, 'kitap', 'sorulmuş kelimeler tekrar sorulmaz');
  const S = {}; assert.equal(KK.see(S, 'ktb'), true); assert.equal(KK.see(S, 'ktb'), false);
  const st = KK.stats(S, K.items); assert.equal(st.roots, 1); assert.equal(st.words, 5); assert.equal(st.total, K.items.length);
  assert.equal(KK.finish(S, 5, 8), true); assert.equal(KK.finish(S, 3, 8), false); assert.equal(S.kok.best, 5);
});

test('namazda ne kadar anlıyorum: doğru bilinen kelime sayılır, yanlış bilinen düşer', () => {
  const N = AN.namazItems(A); assert.equal(N.length, AN.NAMAZ.length, 'namaz sözlerinin hepsi veride var');
  assert.ok(!N.some(t => t.id === 'ezan' || t.id.startsWith('tsb')));
  const S = {}; assert.deepEqual(AN.cover(S, N).pct, 0);
  const T = A.items.find(x => x.id === 'tekbir').words;
  AN.mark(S, T, 0, true);   // Allâhu
  const c = AN.cover(S, N); assert.ok(c.ok > 1, 'Allah kelimesi her geçtiği yerde sayılır'); assert.ok(c.pct > 0 && c.pct < 100);
  assert.ok(AN.knows(S, { ar: 'اللّٰهِ' }) || AN.key('اللّٰهِ') !== AN.key('اللّٰهُ'));
  assert.equal(AN.key('اللّٰهُ'), AN.key('اللّٰهِ'), 'hareke farkı aynı kelime');
  AN.mark(S, T, 0, false); assert.equal(AN.cover(S, N).ok, 0);
  for (const t of N) t.words.forEach((w, k) => AN.mark(S, t.words, k, true));
  assert.equal(AN.cover(S, N).pct, 100);
});
