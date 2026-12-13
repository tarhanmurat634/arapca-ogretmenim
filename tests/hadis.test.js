import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as HD from '../www/js/hadis.js';
const H = JSON.parse(readFileSync(new URL('../www/data/rehber/hadis.json', import.meta.url), 'utf8'));
const v = readFileSync(new URL('../www/js/views.js', import.meta.url), 'utf8');

test('kırk hadis verisi: 42 hadis, kaynak ve kontrol notu, temiz metin', () => {
  assert.equal(H.reviewed, false); assert.ok(H.note);
  assert.match(H.source.url, /fawazahmed0\/hadith-api/); assert.match(H.source.license, /Unlicense/);
  assert.equal(H.items.length, 42);
  H.items.forEach((x, i) => {
    assert.equal(x.n, i + 1);
    assert.ok(x.ar.length > 100 && x.tr.length > 100, x.n);
    assert.match(x.ar, /[؀-ۿ]/); assert.doesNotMatch(x.ar + x.tr, /<[a-z/]|[‪-‮]/i, 'html ve yön işareti yok: ' + x.n);
    assert.ok(HD.kaynak(x.tr), 'kaynak: ' + x.n);
  });
  assert.match(H.items[0].ar, /إنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ/);
});

test('kırk hadis: önizleme, günün hadisi, okuma ve ezber kaydı', () => {
  assert.equal(HD.preview('Ömer anlatıyor: "Kısa söz." [Müslim]'), 'Kısa söz.');
  const p = HD.preview('"' + 'kelime '.repeat(30) + '"'); assert.ok(p.length <= 91 && p.endsWith('…') && !p.includes('kelim…'));
  assert.equal(HD.preview(H.items[1].tr), 'Ey Muhammed! Bana İslam hakkında bilgi ver');
  assert.equal(HD.kaynak(H.items[0].tr), 'Buhari ve Müslim');
  const g1 = HD.gunun(H.items, '2026-12-13'), g2 = HD.gunun(H.items, '2026-12-14');
  assert.ok(g1 && g2); assert.equal(g2.n, g1.n % 42 + 1, 'her gün bir sonraki');
  assert.equal(HD.gunun(H.items, '2026-12-13').n, g1.n, 'aynı gün aynı hadis');
  const S = {};
  assert.equal(HD.toggle(S, 'ezb', 3, '2026-12-13'), true);
  assert.deepEqual(HD.counts(S, H.items), { oku: 1, ezb: 1, total: 42 }, 'ezberlenen okunmuş da sayılır');
  assert.equal(HD.toggle(S, 'ezb', 3, '2026-12-13'), false); assert.deepEqual(HD.counts(S, H.items), { oku: 1, ezb: 0, total: 42 });
  HD.toggle(S, 'oku', 3, 'x'); assert.equal(HD.counts(S, H.items).oku, 0);
});

test('kırk hadis: telefon sesi yok', () => {
  const f = v.slice(v.indexOf('export function hadis('), v.indexOf('/* ---------- Peygamberler soy ağacı'));
  assert.ok(f.length > 500); assert.doesNotMatch(f, /data-say=|data-slow=/);
  const m = readFileSync(new URL('../www/js/main.js', import.meta.url), 'utf8');
  assert.match(m, /hdBig\(\) \{[^\n]*bigShow\([^\n]*, ''\)/, 'büyük gösterimde Dinle düğmesi yok');
});
