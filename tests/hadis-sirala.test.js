import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as H from '../www/js/hadis.js';
const D = JSON.parse(readFileSync(new URL('../www/data/rehber/hadis.json', import.meta.url), 'utf8'));
const words = t => t.split(/\s+/).filter(x => x && !/^[".،,]+$/.test(x));   // tek başına duran noktalama (" . ،) kelime sayılmaz
let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('hadis sıralama: parçalar metni birebir verir (değiştirilmez), 3-8 kelime', () => {
  for (const it of D.items) for (const m of ['soz', 'tam']) {
    const z = H.sirala(it, m, r), txt = m === 'soz' ? H.soz(it.ar) : it.ar;
    assert.deepEqual(z.parts.flat(), words(txt), it.n + ' ' + m);
    assert.ok(z.parts.every((p, i) => p.length <= 8 && (p.length >= 3 || z.parts.length === 1)), it.n + ' ' + m + ': ' + z.parts.map(p => p.length));
  }
  for (const it of D.items) {
    const z = H.soz(it.ar);
    assert.ok(it.ar.startsWith(z), it.n + ': kesilir, değiştirilmez'); assert.ok(z.length > it.ar.length * 0.25, it.n);
    assert.ok(!/رَوَاهُ|رَوَيْنَاهُ|حَدِيثٌ\s+حَسَنٌ|حديث\s+حسن/.test(z.slice(Math.floor(it.ar.length * 0.25))), it.n + ': sonda kaynak notu kalmaz');
  }
  assert.ok(H.soz(D.items[0].ar).endsWith('فَهِجْرَتُهُ إلَى مَا هَاجَرَ إلَيْهِ".'), '1. hadis kaynak notundan önce biter');
});

test('hadis sıralama: doğru sırayla biter, yanlış sayılır, aynı yazılan kelimeler birbirinin yerine geçer', () => {
  const it = D.items[0], z = H.sirala(it, 'soz', r);
  const yanlis = z.pool.find(i => z.parts[0][i] !== z.parts[0][0]);
  assert.equal(H.sec(z, yanlis).ok, false); assert.equal(z.miss, 1); assert.equal(z.built, 0);
  let n = 0; while (!z.bitti) { assert.ok(H.sec(z, H.siradaki(z)).ok); n++; }
  assert.equal(n, z.parts.flat().length); assert.equal(z.miss, 1);
  // aynı kelime iki kez: sonraki kopyaya basmak da doğru sayılır
  const y = { ar: 'وَمَنْ كَانَ وَمَنْ كَانَ يُؤْمِنُ' }, q = H.sirala(y, 'tam', () => 0.3);
  const P = q.parts[0]; assert.ok(P.length >= 5);
  assert.equal(H.sec(q, 2).ok, true, 'ikinci "وَمَنْ"'); assert.equal(q.built, 1);
  assert.ok(!q.pool.includes(0) && q.pool.includes(2), 'ekrandan aynı yazılan ilk kopya kalkar, basılan yerinde kalır (görünüm aynı)');
  assert.equal(H.sec(q, 3).ok, true); assert.equal(H.sec(q, 2).ok, true); assert.equal(H.sec(q, 3).ok, true);
  assert.deepEqual(q.pool.map(i => P[i]), [P[4]]); assert.equal(H.sec(q, 4).ok, true); assert.ok(q.bitti); assert.equal(q.miss, 0);
});

test('hadis sıralama: ekran bağlantısı', () => {
  const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8'), m = readFileSync(new URL('../www/js/main.js', import.meta.url), 'utf8');
  assert.match(v, /if \(it && z\.sr\) return hdSirala\(it, z\.sr, rec\) \+ warn;/);
  assert.match(m, /if \(ui\.cur === 'hadis' && ui\.hd\.sr\) \{ ui\.hd\.sr = null;/, 'geri tuşu sıralamadan çıkar');
  assert.ok(!/speak\(/.test(v.slice(v.indexOf('function hdSirala'), v.indexOf('/* ---------- Peygamberler'))), 'telefon sesi yok');
});
